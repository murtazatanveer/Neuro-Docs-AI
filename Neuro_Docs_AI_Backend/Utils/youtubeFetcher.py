import asyncio
import logging
import re
from urllib.parse import urlparse, parse_qs

import httpx
from youtube_transcript_api import (
    YouTubeTranscriptApi,
    TranscriptsDisabled,
    NoTranscriptFound,
    VideoUnavailable,
)

logger = logging.getLogger(__name__)

# CONFIG
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)
VIDEO_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{6,20}$")


# ═══════════════════════════════════════════════════════════════
# STEP 1 — EXTRACT VIDEO ID
# ═══════════════════════════════════════════════════════════════
def _extractVideoId(url: str) -> str | None:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return None

    host = (parsed.hostname or "").lower()
    candidate: str | None = None

    if host in ("youtu.be", "www.youtu.be"):
        candidate = parsed.path.lstrip("/").split("/")[0] or None
    elif host in ("youtube.com", "www.youtube.com", "m.youtube.com"):
        qs = parse_qs(parsed.query)
        if "v" in qs and qs["v"]:
            candidate = qs["v"][0]
        else:
            m = re.match(r"^/(embed|shorts|v)/([^/?#]+)", parsed.path)
            if m:
                candidate = m.group(2)

    if candidate and VIDEO_ID_PATTERN.match(candidate):
        return candidate
    return None


# ═══════════════════════════════════════════════════════════════
# STEP 2 — FETCH TITLE (oEmbed)
# ═══════════════════════════════════════════════════════════════
async def _fetchTitle(videoId: str) -> str:
    oembed = (
        "https://www.youtube.com/oembed"
        f"?url=https://www.youtube.com/watch?v={videoId}&format=json"
    )
    try:
        async with httpx.AsyncClient(
            timeout=10,
            headers={"User-Agent": USER_AGENT},
        ) as client:
            r = await client.get(oembed)
            r.raise_for_status()
            title = (r.json().get("title") or "").strip()
            return title or f"YouTube Video {videoId}"
    except Exception:
        logger.warning("oEmbed title fetch failed for videoId=%s; using fallback", videoId)
        return f"YouTube Video {videoId}"


# ═══════════════════════════════════════════════════════════════
# STEP 3 — FETCH TRANSCRIPT (Waterfall 3a → 3f)
# ═══════════════════════════════════════════════════════════════
def _fetchTranscriptSync(videoId: str) -> tuple[str, str]:
    api = YouTubeTranscriptApi()

    # ── 3a. Try original English ──
    try:
        fetched = api.fetch(videoId, languages=["en"])
        text = " ".join(s.text for s in fetched.snippets).strip()
        if text:
            return text, "en"
    except NoTranscriptFound:
        pass
    except TranscriptsDisabled:
        raise
    except VideoUnavailable:
        raise

    # ── 3b. List all available transcripts ──
    transcript_list = api.list(videoId)
    available = list(transcript_list)
    if not available:
        raise NoTranscriptFound(videoId, ["en"], [])

    # ── 3c. Prefer manual English ──
    for t in available:
        if t.language_code == "en" and not t.is_generated:
            fetched = t.fetch()
            text = " ".join(s.text for s in fetched.snippets).strip()
            if text:
                return text, "en"

    # ── 3d. Try auto-generated English ──
    for t in available:
        if t.language_code == "en":
            fetched = t.fetch()
            text = " ".join(s.text for s in fetched.snippets).strip()
            if text:
                return text, "en"

    # ── 3e. Translate any transcript → English (manual first) ──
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


# ═══════════════════════════════════════════════════════════════
# STEP 4 — FALLBACK: FETCH DESCRIPTION
# ═══════════════════════════════════════════════════════════════
async def _fetchDescription(videoId: str) -> str:
    watchUrl = f"https://www.youtube.com/watch?v={videoId}"
    try:
        async with httpx.AsyncClient(
            timeout=15,
            headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9"},
            follow_redirects=True,
        ) as client:
            r = await client.get(watchUrl)
            r.raise_for_status()
            html = r.text

        m = re.search(
            r'<meta\s+name="description"\s+content="([^"]+)"',
            html,
            re.IGNORECASE,
        )
        if m:
            return m.group(1).strip()

        m = re.search(
            r'<meta\s+property="og:description"\s+content="([^"]+)"',
            html,
            re.IGNORECASE,
        )
        if m:
            return m.group(1).strip()

        return ""
    except Exception:
        logger.warning("Description fallback failed for videoId=%s", videoId)
        return ""


# ═══════════════════════════════════════════════════════════════
# STEP 6 — SANITIZE FILENAME
# ═══════════════════════════════════════════════════════════════
def sanitizeFilename(name: str) -> str:
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", name)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned[:120] or "youtube"


# ═══════════════════════════════════════════════════════════════
# PUBLIC — FULL PIPELINE
# ═══════════════════════════════════════════════════════════════
async def fetchYoutubeContent(url: str) -> dict:
    videoId = _extractVideoId(url)
    if not videoId:
        raise ValueError("That doesn't look like a valid YouTube link. Please paste a valid YouTube video URL and try again.")

    title = await _fetchTitle(videoId)

    text = ""
    source = ""
    language = ""

    # ── Try transcript waterfall ──
    try:
        text, language = await _fetchTranscript(videoId)
        if text:
            source = "transcript"
    except VideoUnavailable:
        raise ValueError("YouTube video is unavailable (private or removed).")
    except (TranscriptsDisabled, NoTranscriptFound):
        pass
    except Exception:
        logger.warning("Transcript fetch failed for videoId=%s; trying description fallback", videoId)

    # ── Fallback: description ──
    if not text:
        text = await _fetchDescription(videoId)
        if text:
            source = "description"
            language = "en"

    if not text:
        raise ValueError("We couldn't find any captions or readable text for this YouTube video. Please try another video that has captions or a description.")

    return {
        "videoId": videoId,
        "title": title,
        "safeTitle": sanitizeFilename(title),
        "text": text,
        "source": source,
        "language": language,
    }
