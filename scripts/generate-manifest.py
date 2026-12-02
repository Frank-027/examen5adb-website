import json
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent.parent

IMAGE_DIR = PROJECT_DIR / "files" / "images"
AUDIO_DIR = PROJECT_DIR / "files" / "audio"
TEXT_DIR = PROJECT_DIR / "files" / "texts"

OUTPUT_FILE = PROJECT_DIR / "html" / "data" / "files.json"


def format_size(size):
    """Zet bytes om naar KB of MB."""
    if size < 1024 * 1024:
        return f"{size / 1024:.1f} KB"

    return f"{size / (1024 * 1024):.1f} MB"


def scan_files(folder, category, extensions):
    results = []

    for file in sorted(folder.iterdir()):
        if file.is_file() and file.suffix.lower() in extensions:
            size = file.stat().st_size

            results.append({
                "name": file.name,
                "url": f"/bestanden/{category}/{file.name}",
                "type": category,
                "size": size,
                "formattedSize": format_size(size)
            })

    return results


def main():
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEXT_DIR.mkdir(parents=True, exist_ok=True)

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    images = scan_files(
        IMAGE_DIR,
        "images",
        {".jpg", ".jpeg", ".png", ".webp"}
    )

    audio = scan_files(
        AUDIO_DIR,
        "audio",
        {".mp3", ".wav", ".ogg"}
    )

    texts = scan_files(
        TEXT_DIR,
        "texts",
        {".txt"}
    )

    manifest = {
        "images": images,
        "audio": audio,
        "texts": texts
    }

    OUTPUT_FILE.write_text(
        json.dumps(manifest, indent=4, ensure_ascii=False),
        encoding="utf-8"
    )

    print(f"Manifest aangemaakt: {OUTPUT_FILE}")
    print(f"Aantal afbeeldingen: {len(images)}")
    print(f"Aantal geluidsbestanden: {len(audio)}")
    print(f"Aantal tekstbestanden: {len(texts)}")


if __name__ == "__main__":
    main()