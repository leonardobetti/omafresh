# /// script
# requires-python = ">=3.11,<3.15"
# dependencies = ["pillow>=11"]
# ///
"""Run `python3 scripts/export.py` or `uv run scripts/export.py` from the project root."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent

DEFAULT_COLLECTION = [
    {
        'id': 'tycho',
        'name': 'Tycho',
        'background': '#1e2125',
        'works': [
            {
                'id': 'tycho-horizon',
                'source': '/home/leonardobetti/code/omarchy-tycho/backgrounds/wallpaper-tycho1.jpg',
                'focus': 50,
            },
            {
                'id': 'tycho-iso50',
                'source': '/home/leonardobetti/code/omarchy-tycho/backgrounds/wallpaper-tycho2.jpeg',
                'focus': 50,
            },
            {
                'id': 'tycho-epoch',
                'source': '/home/leonardobetti/code/omarchy-tycho/backgrounds/wallpaper-tycho3.jpeg',
                'focus': 50,
            },
        ],
    },
    {
        'id': 'blade-runner-2099',
        'name': 'Blade Runner 2099',
        'background': '#141A28',
        'works': [
            {
                'id': 'br-rainy-city',
                'source': '/home/leonardobetti/code/omarchy-blade-runner-2099/backgrounds/01-rainy-city.jpg',
                'focus': 50,
            },
            {
                'id': 'br-megacity-aerial',
                'source': '/home/leonardobetti/code/omarchy-blade-runner-2099/backgrounds/02-megacity-aerial.png',
                'focus': 50,
            },
        ],
    },
]


def load_fsrcnn():
    """Load optional OpenCV FSRCNN_x3 super-resolution network if available locally."""
    model_candidates = [
        ROOT / '.cache' / 'FSRCNN_x3.pb',
        ROOT.parent / 'pristine' / '.cache' / 'FSRCNN_x3.pb',
    ]
    model_path = next((p for p in model_candidates if p.is_file()), None)
    if model_path is None:
        return None
    try:
        import cv2  # type: ignore
        import numpy as np  # type: ignore
    except ImportError:
        return None

    cv2.setNumThreads(8)
    network = cv2.dnn_superres.DnnSuperResImpl_create()
    network.readModel(str(model_path))
    network.setModel('fsrcnn', 3)
    return cv2, np, network


def upscale_fsrcnn(source: Image.Image, fsrcnn) -> Image.Image:
    cv2, np, network = fsrcnn
    pixels = np.array(source.convert('RGB'))[:, :, ::-1]
    height, width = pixels.shape[:2]
    output = np.empty((height * 3, width * 3, 3), dtype=np.uint8)
    for start in range(0, height, 192):
        stop = min(start + 192, height)
        top = max(0, start - 12)
        strip = network.upsample(pixels[top:stop + 12])
        output[start * 3:stop * 3] = strip[(start - top) * 3:(stop - top) * 3]
    return Image.fromarray(cv2.cvtColor(output, cv2.COLOR_BGR2RGB))


def load_collection() -> list[dict]:
    collection_path = ROOT / 'src' / 'data' / 'collection.json'
    if collection_path.is_file():
        return json.loads(collection_path.read_text(encoding='utf-8'))
    return DEFAULT_COLLECTION


def build_desktop(source_path: Path, fsrcnn) -> Image.Image:
    with Image.open(source_path) as img:
        original = img.convert('RGB')
    if fsrcnn is not None and max(original.width, original.height) <= 2048:
        upscaled = upscale_fsrcnn(original, fsrcnn)
        return ImageOps.fit(upscaled, (6144, 3456), Image.Resampling.LANCZOS)
    return ImageOps.fit(original, (6144, 3456), Image.Resampling.LANCZOS)


def build_mobile(desktop: Image.Image, focus: float) -> Image.Image:
    target_w, target_h = 1620, 3456
    center_x = round(desktop.width * focus / 100)
    left = max(0, min(desktop.width - target_w, center_x - target_w // 2))
    return desktop.crop((left, 0, left + target_w, target_h))


def export_work(work: dict, wallpapers_dir: Path, previews_dir: Path, missing_only: bool, fsrcnn) -> None:
    work_id = work['id']
    outputs = (
        wallpapers_dir / f'{work_id}-6k.jpg',
        wallpapers_dir / f'{work_id}-mobile.jpg',
        previews_dir / f'{work_id}.webp',
        previews_dir / f'{work_id}-mobile.webp',
        previews_dir / f'{work_id}-small.webp',
    )
    if missing_only and all(p.is_file() for p in outputs):
        return

    source_path = Path(work['source'])
    if not source_path.is_absolute():
        source_path = ROOT / source_path

    desktop = build_desktop(source_path, fsrcnn)
    mobile = build_mobile(desktop, float(work.get('focus', 50)))

    desktop.save(wallpapers_dir / f'{work_id}-6k.jpg', quality=94, subsampling=0, optimize=True)
    mobile.save(wallpapers_dir / f'{work_id}-mobile.jpg', quality=94, subsampling=0, optimize=True)

    desktop.resize((2048, 1152), Image.Resampling.LANCZOS).save(
        previews_dir / f'{work_id}.webp', quality=90
    )
    mobile.resize((810, 1728), Image.Resampling.LANCZOS).save(
        previews_dir / f'{work_id}-mobile.webp', quality=88
    )
    desktop.resize((544, 306), Image.Resampling.LANCZOS).save(
        previews_dir / f'{work_id}-small.webp', quality=85
    )
    print(f'exported {work_id}', flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--missing', action='store_true', help='Export only incomplete wallpaper sets.')
    args = parser.parse_args()

    wallpapers_dir = ROOT / 'public' / 'wallpapers'
    previews_dir = ROOT / 'public' / 'previews'
    wallpapers_dir.mkdir(parents=True, exist_ok=True)
    previews_dir.mkdir(parents=True, exist_ok=True)

    fsrcnn = load_fsrcnn()
    for scheme in load_collection():
        for work in scheme['works']:
            export_work(work, wallpapers_dir, previews_dir, args.missing, fsrcnn)


if __name__ == '__main__':
    main()
