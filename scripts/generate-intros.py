# /// script
# requires-python = ">=3.11,<3.15"
# ///
"""Run `python3 scripts/generate-intros.py` from the project root to build 3.5s MP4 intros."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess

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

FPS = 30
DURATION_SECONDS = 3.5
TOTAL_FRAMES = round(FPS * DURATION_SECONDS)  # 105 frames
FADE_IN_SECONDS = 0.9


def load_collection() -> list[dict]:
    collection_path = ROOT / 'src' / 'data' / 'collection.json'
    if collection_path.is_file():
        return json.loads(collection_path.read_text(encoding='utf-8'))
    return DEFAULT_COLLECTION


def normalize_hex_color(hex_color: str) -> str:
    clean = hex_color.strip().lstrip('#')
    if len(clean) != 6:
        return '0x111110'
    return f'0x{clean}'


def generate_intro(work: dict, background: str, intros_dir: Path, missing_only: bool) -> None:
    work_id = work['id']
    output_path = intros_dir / f'{work_id}.mp4'
    if missing_only and output_path.is_file():
        return

    source_path = Path(work['source'])
    if not source_path.is_absolute():
        source_path = ROOT / source_path

    fade_color = normalize_hex_color(background)
    last_frame = TOTAL_FRAMES - 1
    vf = ','.join([
        'scale=3840:2160:force_original_aspect_ratio=increase:flags=lanczos',
        'crop=3840:2160',
        'setsar=1',
        (
            f"zoompan=z='1.06-0.06*(1-pow(1-min(on/{last_frame},1),3))'"
            ":x='iw/2-(iw/zoom/2)'"
            ":y='ih/2-(ih/zoom/2)'"
            f':d={TOTAL_FRAMES}:s=1920x1080:fps={FPS}'
        ),
        f'fade=t=in:st=0:d={FADE_IN_SECONDS}:color={fade_color}',
        'scale=1920:1080:out_color_matrix=bt709:out_range=tv',
        'format=yuv420p',
    ])

    cmd = [
        'ffmpeg',
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        str(source_path),
        '-vf',
        vf,
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        '-t',
        str(DURATION_SECONDS),
        str(output_path),
    ]
    subprocess.run(cmd, check=True)
    print(f'generated intro {work_id}', flush=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--missing', action='store_true', help='Generate only missing intro videos.')
    args = parser.parse_args()

    intros_dir = ROOT / 'public' / 'intros'
    intros_dir.mkdir(parents=True, exist_ok=True)

    for scheme in load_collection():
        background = scheme.get('background', '#111110')
        for work in scheme['works']:
            generate_intro(work, background, intros_dir, args.missing)


if __name__ == '__main__':
    main()
