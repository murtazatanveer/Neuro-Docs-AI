
import io
import re
from pathlib import Path

from langchain_text_splitters import RecursiveCharacterTextSplitter


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}


# STAGE 1: LOAD
def _load(file_obj, filename: str) -> str:
    ext = Path(filename).suffix.lower()

    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(
           "File Format is not Supported"
        )

    try:
        file_obj.seek(0)
    except (AttributeError, io.UnsupportedOperation):
        pass

    if ext == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(file_obj)
        return "\n\n".join(page.extract_text() or "" for page in reader.pages)

    if ext == ".docx":
        import docx2txt
        return docx2txt.process(file_obj)

    data = file_obj.read()
    if isinstance(data, bytes):
        return data.decode("utf-8", errors="ignore")
    return data


# ═══════════════════════════════════════════════════════════════
# STAGE 2: NORMALIZE
# ═══════════════════════════════════════════════════════════════
def _normalize(text: str) -> str:
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    lines = [line.rstrip() for line in text.split("\n")]
    return "\n".join(lines).strip()


# ═══════════════════════════════════════════════════════════════
# STAGE 3: MERGE HEADINGS
# ═══════════════════════════════════════════════════════════════
def _merge_headings(text: str, max_heading_words: int = 8) -> str:
    lines = text.split("\n")
    merged = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if not line:
            if merged and merged[-1] != "":
                merged.append("")
            i += 1
            continue
        if 0 < len(line.split()) <= max_heading_words and i + 1 < len(lines):
            next_line = lines[i + 1].strip()
            if next_line:
                merged.append(f"{line}\n{next_line}")
                i += 2
                continue
        merged.append(line)
        i += 1
    return "\n\n".join(m for m in merged if m)


# STAGE 4: SPLIT
def _split(
    text: str,
    words_per_chunk: int = 300,
    overlap_words: int = 45,
) -> list[str]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=words_per_chunk,
        chunk_overlap=overlap_words,
        length_function=lambda x: len(x.split()),
        separators=["\n\n", "\n", ". ", "! ", "? ", " ", ""],
    )
    return splitter.split_text(text)


# ═══════════════════════════════════════════════════════════════
# STAGE 5: CLEAN
# ═══════════════════════════════════════════════════════════════
def _clean(chunks: list[str], min_words: int = 40) -> list[str]:
    if not chunks:
        return []

    # Single-chunk document → keep it
    if len(chunks) == 1:
        c = chunks[0].strip()
        c = re.sub(r"^[.,;:!?\-\s]+", "", c)
        c = re.sub(r"[ \t]+", " ", c)
        return [c] if c else []

    cleaned = []
    for c in chunks:
        c = c.strip()
        c = re.sub(r"^[.,;:!?\-\s]+", "", c)
        c = re.sub(r"[ \t]+", " ", c)
        if len(c.split()) >= min_words:
            cleaned.append(c)

    if not cleaned:
        largest = max(chunks, key=lambda x: len(x.split()))
        cleaned = [largest.strip()]

    return cleaned


# STAGE 6: STRUCTURE
def _structure(chunks: list[str], source: str) -> list[dict]:
    total = len(chunks)
    return [
        {
            "chunk_index": i,
            "text": chunk,
            "word_count": len(chunk.split()),
            "char_count": len(chunk),
            "source": source,
            "total_chunks": total,
        }
        for i, chunk in enumerate(chunks)
    ]


# MASTER
def process_document(
    file_obj,
    filename: str,
    words_per_chunk: int = 300,
    overlap_words: int = 45,
    min_words: int = 40,
) -> dict:
    
    raw = _load(file_obj, filename)
    if not raw:
        return {"chunks": [], "total_words": 0, "total_chunks": 0}

    clean = _normalize(raw)
    clean = _merge_headings(clean)
    total_words = len(clean.split())

    chunks = _split(clean, words_per_chunk, overlap_words)
    effective_min = min(min_words, max(10, total_words // 5))
    chunks = _clean(chunks, effective_min)
    structured = _structure(chunks, source=filename)

    return {
        "chunks": structured,
        "total_words": total_words,
        "total_chunks": len(structured),
    }