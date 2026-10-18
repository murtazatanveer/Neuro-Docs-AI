from fastapi import HTTPException
from Configuration.config import settings     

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