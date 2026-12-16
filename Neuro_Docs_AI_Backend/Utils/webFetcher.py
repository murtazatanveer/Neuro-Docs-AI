import asyncio
import ipaddress
import socket
from urllib.parse import urljoin, urlparse

import html2text
from bs4 import BeautifulSoup
from curl_cffi.requests import AsyncSession
from curl_cffi.requests.errors import RequestsError


# ═══════════════════════════════════════════════════════════════
# CONFIG
# ═══════════════════════════════════════════════════════════════
DEFAULT_TIMEOUT = 15
MAX_REDIRECTS = 5
MAX_RESPONSE_BYTES = 5 * 1024 * 1024  # 5 MB

NOISY_TAGS = [
    "script", "style", "noscript",
    "meta", "link", "iframe",
    "header", "footer", "nav", "aside",
    "form", "input", "button", "svg",
]


# ═══════════════════════════════════════════════════════════════
# STEP 0 — SSRF URL VALIDATION
# ═══════════════════════════════════════════════════════════════
async def _validateUrl(url: str) -> None:
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Please provide a valid HTTP or HTTPS URL.")

    host = parsed.hostname
    port = parsed.port or (443 if parsed.scheme == "https" else 80)

    try:
        addr_infos = await asyncio.to_thread(
            socket.getaddrinfo, host, port, type=socket.SOCK_STREAM
        )
    except socket.gaierror:
        raise ValueError("We couldn’t resolve this website’s address. Please check the URL.")

    if not addr_infos:
        raise ValueError("We couldn’t resolve this website’s address. Please check the URL.")

    for info in addr_infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global:
            raise ValueError("Access to private or internal network addresses is not allowed.")


# ═══════════════════════════════════════════════════════════════
# STEP 1 — FETCH RAW HTML
# ═══════════════════════════════════════════════════════════════
async def _fetchHtml(url: str, timeout: int = DEFAULT_TIMEOUT) -> str:
    current_url = url
    try:
        async with AsyncSession() as session:
            for _ in range(MAX_REDIRECTS + 1):
                await _validateUrl(current_url)
                response = await session.get(
                    current_url,
                    impersonate="chrome",       # ← the key — Chrome TLS + HTTP/2 fingerprint
                    timeout=timeout,
                    allow_redirects=False,
                )

                if response.status_code in (301, 302, 303, 307, 308):
                    location = response.headers.get("location")
                    if not location:
                        raise ValueError("Website returned an invalid redirect.")
                    current_url = urljoin(current_url, location)
                    continue

                response.raise_for_status()

                content_length = response.headers.get("content-length")
                if content_length and content_length.isdigit() and int(content_length) > MAX_RESPONSE_BYTES:
                    raise ValueError("This webpage is too large to process.")
                if len(response.content) > MAX_RESPONSE_BYTES:
                    raise ValueError("This webpage is too large to process.")

                return response.text

            raise ValueError("Too many redirects while loading this website.")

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


def _parseHtml(html: str, url: str) -> tuple[str, str]:
    soup = BeautifulSoup(html, "html.parser")
    title = _extractTitle(soup, fallback=url)
    _stripNoise(soup)
    text = _toMarkdown(soup)
    return title, text


# ═══════════════════════════════════════════════════════════════
# PUBLIC — FULL PIPELINE
# ═══════════════════════════════════════════════════════════════
async def webFetcher(url: str, timeout: int = DEFAULT_TIMEOUT) -> dict:

    html = await _fetchHtml(url, timeout=timeout)
    title, text = await asyncio.to_thread(_parseHtml, html, url)

    if not text or len(text) < 500:
        raise ValueError("This website doesn’t have enough content to process.")

    return {
        "title": title,
        "text": text,
    }