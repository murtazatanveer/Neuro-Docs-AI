
import asyncio
import re
import sys
from pathlib import Path
from urllib.parse import urlparse, parse_qs

import httpx
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import (
    TranscriptsDisabled,
    NoTranscriptFound,
    VideoUnavailable,
)


# ═══════════════════════════════════════════════════════════════
# CONFIG
# ═══════════════════════════════════════════════════════════════
MIN_CONTENT_CHARS = 500        # ~80 words minimum for meaningful RAG content

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)


# ═══════════════════════════════════════════════════════════════
# STEP 1 — Extract video ID from any YouTube URL form
# ═══════════════════════════════════════════════════════════════
def extractVideoId(url: str) -> str | None:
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


# ═══════════════════════════════════════════════════════════════
# STEP 2 — Fetch title via oEmbed
# ═══════════════════════════════════════════════════════════════
async def fetchTitle(videoId: str) -> str:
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
    except Exception as e:
        print(f"⚠️  oEmbed failed ({e}); using videoId as title")
        return f"YouTube Video {videoId}"


# ═══════════════════════════════════════════════════════════════
# STEP 3 — Fetch transcript (with forced English translation)
#           Compatible with youtube-transcript-api v1.x+
# ═══════════════════════════════════════════════════════════════
def _fetchTranscriptSync(videoId: str) -> tuple[str, str]:
    """
    Runs in a worker thread; returns (text, language_code).
    Includes detailed logging for each waterfall step.
    """
    api = YouTubeTranscriptApi()

    # ── 3a. Try original English ──
    print("   [3a] Trying original English transcript...")
    try:
        fetched = api.fetch(videoId, languages=["en"])
        text = " ".join(s.text for s in fetched.snippets).strip()
        if text:
            print("   [3a] ✅ Success: Found English transcript.")
            return text, "en"
        else:
            print("   [3a] ⚠️  English fetch returned empty text.")
    except NoTranscriptFound:
        print("   [3a] ❌ Failed: No English transcript found.")
    except TranscriptsDisabled:
        print("   [3a] ❌ Failed: Transcripts are disabled.")
        raise
    except Exception as e:
        print(f"   [3a] ❌ Failed: {type(e).__name__} - {e}")
        raise

    # ── 3b. List all available transcripts ──
    print("   [3b] Listing all available transcripts...")
    try:
        transcript_list = api.list(videoId)
        available = list(transcript_list)
    except VideoUnavailable:
        print("   [3b] ❌ Failed: Video is unavailable.")
        raise
    except Exception as e:
        print(f"   [3b] ❌ Failed: {type(e).__name__} - {e}")
        raise

    if not available:
        print("   [3b] ❌ Failed: List is empty (no subtitles at all).")
        raise NoTranscriptFound(videoId, ["en"], [])
    
    print(f"   [3b] ✅ Success: Found {len(available)} transcript(s):")
    for t in available:
        gen_str = "auto" if t.is_generated else "manual"
        print(f"        - {t.language_code} ({gen_str}) | Translatable: {t.is_translatable}")

    # ── 3c. Prefer manual English ──
    print("   [3c] Searching for manual English...")
    for t in available:
        if t.language_code == "en" and not t.is_generated:
            print("   [3c] ✅ Success: Found manual English.")
            fetched = t.fetch()
            return " ".join(s.text for s in fetched.snippets).strip(), "en"
    print("   [3c] ❌ Failed: No manual English found.")

    # ── 3d. Any auto-generated English ──
    print("   [3d] Searching for auto-generated English...")
    for t in available:
        if t.language_code == "en":
            print("   [3d] ✅ Success: Found auto-generated English.")
            fetched = t.fetch()
            return " ".join(s.text for s in fetched.snippets).strip(), "en"
    print("   [3d] ❌ Failed: No auto-generated English found.")

    # ── 3e. Translate ANY transcript → English ──
    print("   [3e] Attempting to translate foreign transcript to English...")
    # Sort: manual first (False), then auto (True)
    ordered = sorted(available, key=lambda t: t.is_generated)
    
    found_translatable = False
    for t in ordered:
        if not t.is_translatable:
            continue
        
        found_translatable = True
        print(f"        Trying to translate {t.language_code} -> en...")
        try:
            translated = t.translate("en")
            fetched = translated.fetch()
            text = " ".join(s.text for s in fetched.snippets).strip()
            if text:
                print(f"   [3e] ✅ Success: Translated {t.language_code} to English.")
                return text, f"{t.language_code}->en"
            else:
                print(f"        ⚠️ Translation for {t.language_code} returned empty.")
        except Exception as e:
            print(f"        ❌ Translation failed for {t.language_code}: {e}")
            continue

    if not found_translatable:
        print("   [3e] ❌ Failed: No translatable transcripts found.")
    else:
        print("   [3e] ❌ Failed: All translation attempts errored or returned empty.")

    # ── 3f. Last resort: original language, untranslated ──
    print("   [3f] Falling back to original language untranslated...")
    try:
        picked = ordered[0]
        fetched = picked.fetch()
        text = " ".join(s.text for s in fetched.snippets).strip()
        print(f"   [3f] ✅ Success: Using original {picked.language_code} untranslated.")
        return text, picked.language_code
    except Exception as e:
        print(f"   [3f] ❌ Failed to fetch original: {e}")
        raise


async def fetchTranscript(videoId: str) -> tuple[str, str]:
    return await asyncio.to_thread(_fetchTranscriptSync, videoId)


# ═══════════════════════════════════════════════════════════════
# STEP 4 — Fallback: fetch description from the watch page
# ═══════════════════════════════════════════════════════════════
async def fetchDescription(videoId: str) -> str:
    url = f"https://www.youtube.com/watch?v={videoId}"
    try:
        async with httpx.AsyncClient(
            timeout=15,
            headers={"User-Agent": USER_AGENT, "Accept-Language": "en-US,en;q=0.9"},
            follow_redirects=True,
        ) as c:
            r = await c.get(url)
            r.raise_for_status()
            html = r.text

        m = re.search(
            r'<meta\s+name="description"\s+content="([^"]+)"',
            html, re.IGNORECASE,
        )
        if m:
            return m.group(1).strip()

        m = re.search(
            r'<meta\s+property="og:description"\s+content="([^"]+)"',
            html, re.IGNORECASE,
        )
        if m:
            return m.group(1).strip()

        return ""
    except Exception as e:
        print(f"⚠️  Description fetch failed: {e}")
        return ""


# ═══════════════════════════════════════════════════════════════
# ORCHESTRATION
# ═══════════════════════════════════════════════════════════════
async def fetchYoutubeContent(url: str) -> dict:
    videoId = extractVideoId(url)
    if not videoId:
        raise ValueError("Invalid YouTube URL.")

    print(f"🔎 Video ID: {videoId}")

    title = await fetchTitle(videoId)
    print(f"📺 Title:    {title}")

    text = ""
    source = ""
    language = ""

    # ── Try transcript ──
    try:
        print("📝 Fetching transcript...")
        text, language = await fetchTranscript(videoId)
        if text:
            source = "transcript"
            print(f"   ✅ Final Transcript Result [{language}]: {len(text):,} chars")
    except TranscriptsDisabled:
        print("   ⚠️  Transcripts are disabled for this video.")
    except NoTranscriptFound:
        print("   ⚠️  No transcript found.")
    except VideoUnavailable:
        raise ValueError("YouTube video is unavailable (private / removed).")
    except Exception as e:
        print(f"   ⚠️  Transcript fetch failed: {type(e).__name__}: {e}")

    # ── Fallback: description ──
    if not text:
        print("🔁 Falling back to description...")
        text = await fetchDescription(videoId)
        if text:
            source = "description"
            language = "en"
            print(f"   ✅ Description: {len(text):,} chars")

    enough = len(text) >= MIN_CONTENT_CHARS

    return {
        "videoId": videoId,
        "title": title,
        "text": text,
        "source": source,
        "language": language,
        "enough": enough,
    }


# ═══════════════════════════════════════════════════════════════
# SAVE
# ═══════════════════════════════════════════════════════════════
def sanitizeFilename(name: str) -> str:
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", name)
    name = re.sub(r"\s+", " ", name).strip()
    return name[:120] or "youtube"


def saveTxt(title: str, text: str) -> Path:
    filename = sanitizeFilename(title) + ".txt"
    path = Path(filename)
    path.write_text(text, encoding="utf-8")
    return path.resolve()


# ═══════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════
async def main(url: str):
    print("=" * 60)
    print(f"URL: {url}")
    print("=" * 60)

    try:
        result = await fetchYoutubeContent(url)
    except ValueError as e:
        print(f"\n❌ {e}")
        return
    except Exception as e:
        print(f"\n❌ Unexpected error: {type(e).__name__}: {e}")
        return

    print("\n" + "=" * 60)
    print("RESULT")
    print("=" * 60)
    print(f"Title:       {result['title']}")
    print(f"Video ID:    {result['videoId']}")
    print(f"Source:      {result['source'] or 'NONE'}")
    print(f"Language:    {result['language'] or 'N/A'}")
    print(f"Text length: {len(result['text']):,} chars")
    print(f"Word count:  {len(result['text'].split()):,} words")
    print(f"Enough:      {'✅ yes' if result['enough'] else '❌ NO'}")

    if not result["text"]:
        print("\n❌ No content available (no transcript, no description).")
        return

    if not result["enough"]:
        print(
            f"\n⚠️  Not enough content: only {len(result['text'])} chars "
            f"(minimum {MIN_CONTENT_CHARS})."
        )

    saved = saveTxt(result["title"], result["text"])
    print(f"\n💾 Saved: {saved}")


# ═══════════════════════════════════════════════════════════════
# ENTRY  — runs exactly ONCE per process
# ═══════════════════════════════════════════════════════════════
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python test_youtube_fetch.py <YOUTUBE_URL>")
        sys.exit(1)

    asyncio.run(main(sys.argv[1]))