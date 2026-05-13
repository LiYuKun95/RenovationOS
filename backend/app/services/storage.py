import io
from typing import Optional, List
from datetime import datetime
from minio import Minio
from minio.error import S3Error
from app.config import settings


class StorageService:
    def __init__(self):
        self.client: Optional[Minio] = None
        self.bucket: str = settings.MINIO_BUCKET
    
    def connect(self):
        self.client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_SECURE
        )
        self._ensure_bucket()
    
    def _ensure_bucket(self):
        try:
            if not self.client.bucket_exists(self.bucket):
                self.client.make_bucket(self.bucket)
        except S3Error as e:
            print(f"Error creating bucket: {e}")
    
    def upload_photo(
        self,
        project_id: int,
        filename: str,
        file_data: bytes,
        content_type: str = "image/jpeg"
    ) -> str:
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        object_name = f"projects/{project_id}/photos/{timestamp}_{filename}"
        
        try:
            self.client.put_object(
                self.bucket,
                object_name,
                io.BytesIO(file_data),
                len(file_data),
                content_type
            )
            return object_name
        except S3Error as e:
            raise Exception(f"Failed to upload photo: {e}")
    
    def get_photo(self, object_name: str) -> bytes:
        try:
            response = self.client.get_object(self.bucket, object_name)
            return response.read()
        except S3Error as e:
            raise Exception(f"Failed to get photo: {e}")
    
    def get_photo_url(self, object_name: str, expires: int = 3600) -> str:
        try:
            from datetime import timedelta
            url = self.client.presigned_get_object(
                self.bucket,
                object_name,
                expires=timedelta(seconds=expires)
            )
            return url
        except S3Error as e:
            raise Exception(f"Failed to get photo URL: {e}")
    
    def delete_photo(self, object_name: str) -> bool:
        try:
            self.client.remove_object(self.bucket, object_name)
            return True
        except S3Error as e:
            print(f"Failed to delete photo: {e}")
            return False
    
    def list_project_photos(self, project_id: int) -> List[str]:
        prefix = f"projects/{project_id}/photos/"
        try:
            objects = self.client.list_objects(self.bucket, prefix=prefix)
            return [obj.object_name for obj in objects]
        except S3Error as e:
            print(f"Failed to list photos: {e}")
            return []


storage_service = StorageService()
