
import asyncio
import re
from urllib.parse import urlparse, parse_qs

import httpx
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import (
    TranscriptsDisabled,
    NoTranscriptFound,
    VideoUnavailable,
)


# CONFIG
MIN_CONTENT_CHARS = 500

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)


# STEP 1 — Extract video ID from any YouTube URL form
def _extractVideoId(url: str) -> str | None:
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()

    if host in ("youtu.be", "www.youtu.be"):
        return parsed.path.lstrip("/").split("/")[0] or None

    if host in ("youtube.com", "www.youtube.com", "m.youtube.com"):
        qs = parse_qs(parsed.query)
        if "v" in qs:
            return qs["v"][0]

        m = re.match(r"^/(embed|shorts|v)/([^/?#]+)", parsed.path)
        if m:
            return m.group(2)

    return None


# STEP 2 — Fetch title via oEmbed
async def _fetchTitle(videoId: str) -> str:
    oembed = (
        "https://www.youtube.com/oembed"
        f"?url=https://www.youtube.com/watch?v={videoId}&format=json"
    )
    try:
        async with httpx.AsyncClient(
            timeout=10,
            headers={"User-Agent": USER_AGENT},
        ) as c:
            r = await c.get(oembed)
            r.raise_for_status()
            return (r.json().get("title") or "").strip()
    except Exception:
        return f"YouTube Video {videoId}"


# STEP 3 — Fetch transcript (waterfall)
def _fetchTranscriptSync(videoId: str) -> tuple[str, str]:
  
    api = YouTubeTranscriptApi()

    # ── 3a. Try original English ──
    try:
        fetched = api.fetch(videoId, languages=["en"])
        text = " ".join(s.text for s in fetched.snippets).strip()
        if text:
            return text, "en"
    except (NoTranscriptFound, TranscriptsDisabled):
        pass
    except Exception as e:
        raise RuntimeError(f"YouTube fetch failed: {e}")

    # ── 3b. List all available transcripts ──
    try:
        transcript_list = api.list(videoId)
        available = list(transcript_list)
    except VideoUnavailable:
        raise ValueError("YouTube video is unavailable (private / removed).")
    except Exception as e:
        raise RuntimeError(f"YouTube fetch failed: {e}")

    if not available:
        raise ValueError("This video has no transcripts or captions available.")

    # ── 3c. Prefer manual English ──
    for t in available:
        if t.language_code == "en" and not t.is_generated:
            fetched = t.fetch()
            return " ".join(s.text for s in fetched.snippets).strip(), "en"

    # ── 3d. Try auto-generated English ──
    for t in available:
        if t.language_code == "en":
            fetched = t.fetch()
            return " ".join(s.text for s in fetched.snippets).strip(), "en"

    # ── 3e. Translate any transcript → English ──
    ordered = sorted(available, key=lambda t: t.is_generated)
    for t in ordered:
        if not t.is_translatable:
            continue
        try:
            translated = t.translate("en")
            fetched = translated.fetch()
            text = " ".join(s.text for s in fetched.snippets).strip()
            if text:
                return text, f"{t.language_code}->en"
        except Exception:
            continue

    # ── 3f. Last resort: original language untranslated ──
    picked = ordered[0]
    fetched = picked.fetch()
    text = " ".join(s.text for s in fetched.snippets).strip()
    return text, picked.language_code


async def _fetchTranscript(videoId: str) -> tuple[str, str]:
    return await asyncio.to_thread(_fetchTranscriptSync, videoId)


# PUBLIC — youtubeFetcher
async def youtubeFetcher(url: str) -> dict:
 
    videoId = _extractVideoId(url)
    if not videoId:
        raise ValueError("Invalid YouTube URL.")

    title = await _fetchTitle(videoId)
    text, language = await _fetchTranscript(videoId)

    if not text or len(text) < MIN_CONTENT_CHARS:
        raise ValueError("This Youtube video doesn't have enough content to process.")

    return {
        "videoId": videoId,
        "title": title,
        "text": text,
        "language": language,
    }