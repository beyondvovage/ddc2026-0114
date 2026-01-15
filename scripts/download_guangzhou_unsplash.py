import os
from pathlib import Path
from urllib.parse import quote_plus
from urllib.request import urlopen


def ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def download(url: str, dest: Path) -> None:
    with urlopen(url) as resp, dest.open("wb") as f:
        f.write(resp.read())


def main() -> None:
    images_dir = Path(__file__).resolve().parent.parent / "public" / "images" / "posts"
    ensure_dir(images_dir)

    # 10 Guangzhou posts, two images each
    articles = {
        "2025-12-01-yum-cha-etiquette": [
            "guangzhou dim sum yum cha",
            "guangzhou tea house bamboo steamers",
        ],
        "2025-12-07-dongshankou-fashion": [
            "guangzhou dongshankou red brick villa",
            "guangzhou dongshankou fashion street",
        ],
        "2025-12-12-shamian-island": [
            "guangzhou shamian island colonial architecture",
            "guangzhou shamian banyan riverfront",
        ],
        "2025-12-17-liwan-mansions": [
            "guangzhou liwan xiguan mansion arcade",
            "guangzhou enning road qilou",
        ],
        "2025-12-22-haizhu-wetlands": [
            "guangzhou haizhu wetland park",
            "guangzhou haizhu birdwatching wetlands",
        ],
        "2025-12-27-chen-clan-folk-art": [
            "guangzhou chen clan ancestral hall roof",
            "guangzhou chen clan lingnan carvings",
        ],
        "2026-01-01-guangzhou-opera-house": [
            "guangzhou opera house zaha hadid",
            "guangzhou zhujiang new town skyline",
        ],
        "2026-01-06-herbal-tea-culture": [
            "guangzhou herbal tea shop liangcha",
            "guangzhou wenming road liangcha",
        ],
        "2026-01-11-pearl-river-night": [
            "guangzhou pearl river night skyline",
            "guangzhou canton tower night",
        ],
        "2026-01-16-wholesale-market-anthropology": [
            "guangzhou wholesale market baima",
            "guangzhou yide road market stalls",
        ],
    }

    base = "https://source.unsplash.com/1600x900/?"

    for filename, prompts in articles.items():
        for idx, prompt in enumerate(prompts, start=1):
            target = images_dir / f"{filename}-{idx}.jpg"
            url = base + quote_plus(prompt)
            print(f"Downloading {prompt} -> {target}")
            download(url, target)


if __name__ == "__main__":
    main()
