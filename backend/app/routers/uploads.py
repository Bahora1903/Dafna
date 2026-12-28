from fastapi import APIRouter, Depends, File, UploadFile, status

from app.core.deps import require_staff
from app.models.user import User
from app.schemas.commerce import UploadResponse
from app.services.upload_service import save_image_upload

router = APIRouter(prefix="/uploads", tags=["Uploads"])


@router.post("/image", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_product_image(
    file: UploadFile = File(...),
    _staff: User = Depends(require_staff),
):
    url, filename = await save_image_upload(file, subdir="products")
    return UploadResponse(url=url, filename=filename)
