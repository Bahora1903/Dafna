import os
import tempfile
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session, sessionmaker

# Ensure predictable test config before importing app modules
os.environ.setdefault("TELEGRAM_BOT_TOKEN", "")
os.environ.setdefault("TELEGRAM_CHAT_ID", "")
os.environ.setdefault("TELEGRAM_WEBHOOK_SECRET", "test-webhook-secret")

from app.core.config import settings
from app.core.database import Base, get_db
from app.main import app
from app.seed import seed_database


@pytest.fixture()
def test_db_session(tmp_path: Path) -> Generator[Session, None, None]:
    db_file = tmp_path / "test_dafna.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )

    @event.listens_for(engine, "connect")
    def _set_pragma(dbapi_connection, _record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    db = TestingSessionLocal()
    try:
        seed_database(db)
        yield db
    finally:
        db.close()
        engine.dispose()


@pytest.fixture()
def client(test_db_session: Session, monkeypatch: pytest.MonkeyPatch) -> Generator[TestClient, None, None]:
    def _override_get_db():
        try:
            yield test_db_session
        finally:
            pass

    app.dependency_overrides[get_db] = _override_get_db

    # Also point WebSocket session factory to the test DB bind
    test_sf = sessionmaker(autocommit=False, autoflush=False, bind=test_db_session.get_bind())
    monkeypatch.setattr("app.routers.ws.SessionLocal", test_sf)

    with TestClient(app) as tc:
        yield tc

    app.dependency_overrides.clear()


def _login(client: TestClient, email: str, password: str) -> dict:
    resp = client.post(
        f"{settings.API_V1_PREFIX}/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200, resp.text
    return resp.json()


@pytest.fixture()
def admin_tokens(client: TestClient) -> dict:
    return _login(client, settings.SEED_ADMIN_EMAIL, settings.SEED_ADMIN_PASSWORD)


@pytest.fixture()
def user_tokens(client: TestClient) -> dict:
    return _login(client, settings.SEED_DEMO_EMAIL, settings.SEED_DEMO_PASSWORD)


@pytest.fixture()
def admin_headers(admin_tokens: dict) -> dict[str, str]:
    return {"Authorization": f"Bearer {admin_tokens['access_token']}"}


@pytest.fixture()
def user_headers(user_tokens: dict) -> dict[str, str]:
    return {"Authorization": f"Bearer {user_tokens['access_token']}"}
