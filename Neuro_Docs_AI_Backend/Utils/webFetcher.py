import html2text
from bs4 import BeautifulSoup
from curl_cffi.requests import AsyncSession
from curl_cffi.requests.errors import RequestsError


# ═══════════════════════════════════════════════════════════════
# CONFIG
# ═══════════════════════════════════════════════════════════════
DEFAULT_TIMEOUT = 15

NOISY_TAGS = [
    "script", "style", "noscript",
    "meta", "link", "iframe",
    "header", "footer", "nav", "aside",
    "form", "input", "button", "svg",
]


# ═══════════════════════════════════════════════════════════════
# STEP 1 — FETCH RAW HTML
# ═══════════════════════════════════════════════════════════════
async def _fetchHtml(url: str, timeout: int = DEFAULT_TIMEOUT) -> str:
    try:
        async with AsyncSession() as session:
            response = await session.get(
                url,
                impersonate="chrome",       # ← the key — Chrome TLS + HTTP/2 fingerprint
                timeout=timeout,
                allow_redirects=True,
            )
            response.raise_for_status()
            return response.text

    except RequestsError as e:
        # curl_cffi bundles HTTP errors + connection errors
        status = getattr(getattr(e, "response", None), "status_code", None)

        if status == 403:
            raise ValueError(
                "We couldn’t access this website. Please try a different URL."
            )
        if status == 404:
            raise ValueError("We couldn’t find this page. Please check the URL and try again.")
        
        if status==429 or (status and status >= 500):
            raise ValueError(
                "This website is temporarily unavailable. Please try again in a few moments."
            )
        if "timeout" in str(e).lower():
            raise ValueError("We couldn’t load this website. Please try again.")

        raise RuntimeError(f"Failed to fetch URL: {e}")


# ═══════════════════════════════════════════════════════════════
# STEP 2 — EXTRACT TITLE
# ═══════════════════════════════════════════════════════════════
def _extractTitle(soup: BeautifulSoup, fallback: str) -> str:
    """Extract the page title from <title> → <h1> → fallback."""
    if soup.title and soup.title.string:
        title = soup.title.string.strip()
        if title:
            return title

    h1 = soup.find("h1")
    if h1:
        title = h1.get_text(strip=True)
        if title:
            return title

    return fallback or "Untitled"


# ═══════════════════════════════════════════════════════════════
# STEP 3 — REMOVE NOISE TAGS
# ═══════════════════════════════════════════════════════════════
def _stripNoise(soup: BeautifulSoup) -> None:
    """Remove tags that carry no meaningful content."""
    for tag in soup(NOISY_TAGS):
        tag.decompose()


# ═══════════════════════════════════════════════════════════════
# STEP 4 — CONVERT TO MARKDOWN
# ═══════════════════════════════════════════════════════════════
def _toMarkdown(soup: BeautifulSoup) -> str:
    """Convert cleaned soup to markdown (preserves tables, lists, code)."""
    converter = html2text.HTML2Text()
    converter.ignore_links = False
    converter.ignore_images = True
    converter.body_width = 0
    converter.ignore_emphasis = False
    converter.protect_links = True

    md = converter.handle(str(soup))

    lines = [line.rstrip() for line in md.split("\n")]
    cleaned: list[str] = []
    blank_run = 0
    for line in lines:
        if line == "":
            blank_run += 1
            if blank_run <= 1:
                cleaned.append(line)
        else:
            blank_run = 0
            cleaned.append(line)

    return "\n".join(cleaned).strip()


# ═══════════════════════════════════════════════════════════════
# PUBLIC — FULL PIPELINE
# ═══════════════════════════════════════════════════════════════
async def webFetcher(url: str, timeout: int = DEFAULT_TIMEOUT) -> dict:
    
    html = await _fetchHtml(url, timeout=timeout)

    soup = BeautifulSoup(html, "html.parser")
    title = _extractTitle(soup, fallback=url)
    _stripNoise(soup)
    text = _toMarkdown(soup)

    if not text or len(text.split()) < 20:
        raise ValueError("This website doesn’t have enough content to process.")

    return {
        "title": title,
        "text": text,
    }