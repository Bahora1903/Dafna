from fastapi.testclient import TestClient

from app.core.config import settings

API = settings.API_V1_PREFIX


def test_seeded_catalog_filters_sort_and_pagination(client: TestClient):
    resp = client.get(f"{API}/products?limit=10&offset=0&lang=ru")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 26
    assert len(data["items"]) == 10

    # Price filter and sort_by
    filtered = client.get(f"{API}/products?min_price=300&max_price=600&sort_by=price_asc&limit=50")
    assert filtered.status_code == 200
    items = filtered.json()["items"]
    assert len(items) > 0
    prices = [i["price"] for i in items]
    assert all(300 <= p <= 600 for p in prices)
    assert prices == sorted(prices)

    # Search by localized text
    searched = client.get(f"{API}/products?search=Nordic&lang=en")
    assert searched.status_code == 200
    assert searched.json()["total"] >= 1

    # Compare endpoint
    comp = client.get(f"{API}/products/compare?ids=nordic-armchair,velvet-sofa")
    assert comp.status_code == 200
    assert len(comp.json()) == 2


def test_category_brand_and_product_crud_rbac(
    client: TestClient, user_headers: dict[str, str], admin_headers: dict[str, str]
):
    # Guest / user cannot create category or product
    assert client.post(f"{API}/categories", json={"key": "kids", "name": "Kids"}).status_code == 401
    assert (
        client.post(f"{API}/categories", json={"key": "kids", "name": "Kids"}, headers=user_headers).status_code
        == 403
    )

    # Admin creates category & brand
    cat = client.post(f"{API}/categories", json={"key": "kids", "name": "Kids"}, headers=admin_headers)
    assert cat.status_code == 201
    cat_id = cat.json()["id"]

    brand = client.post(f"{API}/brands", json={"name": "Test Brand"}, headers=admin_headers)
    assert brand.status_code == 201
    brand_id = brand.json()["id"]

    # Validation: price must be > 0
    bad_prod = client.post(
        f"{API}/products",
        headers=admin_headers,
        json={
            "id": "invalid-price-item",
            "category_id": cat_id,
            "brand_id": brand_id,
            "name": "Bad Chair",
            "price": -10,
            "image": "/images/nordic_armchair.jpg",
        },
    )
    assert bad_prod.status_code == 422

    # Admin creates product
    created = client.post(
        f"{API}/products",
        headers=admin_headers,
        json={
            "id": "kids-test-chair",
            "category_id": cat_id,
            "brand_id": brand_id,
            "name": "Kids Test Chair",
            "desc": "Safe birch chair",
            "price": 120.5,
            "image": "/images/kids_bookshelf.jpg",
            "colors": ["White"],
            "color_hex": ["#FFFFFF"],
            "specs": {"warranty": "2 Years"},
        },
    )
    assert created.status_code == 201
    assert created.json()["category_key"] == "kids"

    # Admin updates product
    upd = client.patch(
        f"{API}/products/kids-test-chair",
        headers=admin_headers,
        json={"price": 149.0, "status": "out_of_stock"},
    )
    assert upd.status_code == 200
    assert upd.json()["price"] == 149.0
    assert upd.json()["status"] == "out_of_stock"

    # User cannot delete product
    assert client.delete(f"{API}/products/kids-test-chair", headers=user_headers).status_code == 403

    # Admin deletes product, category, and brand
    assert client.delete(f"{API}/products/kids-test-chair", headers=admin_headers).status_code == 204
    assert client.get(f"{API}/products/kids-test-chair").status_code == 404
    assert client.delete(f"{API}/categories/{cat_id}", headers=admin_headers).status_code == 204
    assert client.delete(f"{API}/brands/{brand_id}", headers=admin_headers).status_code == 204
