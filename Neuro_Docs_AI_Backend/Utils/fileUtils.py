from pathlib import Path

from fastapi import HTTPException, UploadFile

from Configuration.config import settings     
from Configuration.chunking import SUPPORTED_EXTENSIONS


def validateFile(file: UploadFile) -> None:
    if not file.filename or not file.filename.strip():
        raise HTTPException(status_code=400, detail="Empty filename")

    ext = Path(file.filename).suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
               f"File Format is not supported."
            ),
        )


def validateFileSize(contents: bytes) -> None:
    size = len(contents)
    limit = settings.max_file_size_bytes     

    if size > limit:
        raise HTTPException(
            status_code=413,
            detail=(
                f"Your file is {size / 1024 / 1024:.2f} MB, but the maximum allowed size is {limit / 1024 / 1024:.2f} MB. Please upload a smaller file to continue."
            ),
        )