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

    articles = {
        "2025-12-01-central-axis-unesco": [
            "beijing central axis drum tower jing shan",
            "beijing yongdingmen gate central axis",
        ],
        "2025-12-05-hutong-cafes-zen": [
            "beijing hutong courtyard cafe",
            "beijing hutong rooftop grey tiles",
        ],
        "2025-12-12-wild-great-wall": [
            "beijing jiankou great wall sunrise",
            "beijing jiankou great wall ridge hiking",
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
