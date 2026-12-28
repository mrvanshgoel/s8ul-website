import json
import os
import re
import urllib.request

INPUT_JSON = "archive-updated-v2.json"
OUTPUT_JSON = "archive-local.json"
OUT_DIR = os.path.join("public", "img", "creators")

os.makedirs(OUT_DIR, exist_ok=True)

def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

def fetch_youtube_avatar_url(yt_url: str) -> str | None:
    req = urllib.request.Request(
        yt_url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        html = resp.read().decode("utf-8", errors="ignore")
    # Grab og:image meta tag (direct yt3.googleusercontent.com avatar)
    match = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', html)
    return match.group(1) if match else None

def download_file(url: str, dest: str) -> bool:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    if len(data) < 1000:
        return False
    with open(dest, "wb") as f:
        f.write(data)
    return True

with open(INPUT_JSON, "r", encoding="utf-8") as f:
    archive = json.load(f)

for creator in archive.get("creators", []):
    img = creator.get("image", "")
    # Skip creators that already have a local path
    if img.startswith("public/"):
        continue

    name = creator["name"]
    slug = slugify(name)
    local_rel = f"public/img/creators/{slug}.jpg"
    local_path = os.path.join(OUT_DIR, f"{slug}.jpg")

    yt_link = next((l["url"] for l in creator.get("links", []) if l.get("label") == "YouTube"), None)
    downloaded = False

    # 1. Try direct YouTube og:image first (no rate limits)
    if yt_link:
        try:
            direct_url = fetch_youtube_avatar_url(yt_link)
            if direct_url and download_file(direct_url, local_path):
                creator["image"] = local_rel
                downloaded = True
                print(f"[YT]   Saved {name} -> {local_rel}")
        except Exception as e:
            print(f"[YT]   Failed {name}: {e}")

    # 2. Fallback to existing unavatar URL (e.g., Instagram-only creators)
    if not downloaded and img.startswith("http"):
        try:
            if download_file(img, local_path):
                creator["image"] = local_rel
                downloaded = True
                print(f"[URL]  Saved {name} -> {local_rel}")
        except Exception as e:
            print(f"[URL]  Failed {name}: {e}")

with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
    json.dump(archive, f, indent=2, ensure_ascii=False)

print(f"\nDone! Updated JSON saved to {OUTPUT_JSON}")
