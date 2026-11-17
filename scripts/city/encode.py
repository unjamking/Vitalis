"""Blender PNG frames -> the website's WebP frames and label positions.

    python3 scripts/city/encode.py <render_dir>      (needs Pillow)

Writes the hero's looping video (apps/landing/public/city/loop-*.mp4, poster.webp), the labels' positions
(apps/landing/src/home/city-labels.json) and the console's sign-in loop. Needs ffmpeg on PATH.
"""
import json, shutil, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PAGE = '#073F3A'   # = page in apps/landing/tailwind.config.ts
src = Path(sys.argv[1])
frames = sorted(src.glob('frame-*.png'))
assert frames, f'no frames in {src}'
shutil.copy(src / 'labels.json', ROOT / 'apps/landing/src/home/city-labels.json')


def loop(width, crf, to):
    """The rendered loop (24 fps, one full turn, last frame running into the first) as H.264 on the page
    colour. Tagged BT.709 so browsers show the same green the page uses."""
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-framerate', '24', '-i', str(src / 'frame-%04d.png'),
                    '-f', 'lavfi', '-i', f'color=c=0x{PAGE[1:]}:s={width}x{width * 10 // 16}:r=24',
                    '-filter_complex', f'[0:v]scale={width}:-2:flags=lanczos[c];[1:v][c]overlay=shortest=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]',
                    '-map', '[v]', '-c:v', 'libx264', '-preset', 'slower', '-crf', str(crf),
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', str(to)], check=True)


# The website's hero: the loop in two sizes, and its first frame as the poster.
city = ROOT / 'apps/landing/public/city'
shutil.rmtree(city, ignore_errors=True); city.mkdir(parents=True)
loop(1920, 23, city / 'loop-1920.mp4')
loop(1280, 25, city / 'loop-1280.mp4')
first = Image.open(frames[0]).convert('RGBA')
first = Image.alpha_composite(Image.new('RGBA', first.size, PAGE), first).convert('RGB')
first.save(city / 'poster.webp', 'WEBP', quality=80, method=6)
# The console's sign-in screen (apps/desktop) plays the same loop, smaller and lighter.
assets = ROOT / 'apps/desktop/src/assets'
first.resize((960, 600), Image.LANCZOS).save(assets / 'login-city.webp', 'WEBP', quality=60, method=6)
loop(1280, 31, assets / 'login-city.mp4')
print(f'{len(frames)} frames; hero loop {sum(f.stat().st_size for f in city.glob("*.mp4")) / 1e6:.1f} MB in two sizes')

# Section backdrops (scene.py --stills): the same city from other cameras, on the page colour.
stills = src.parent / 'stills'
if stills.is_dir():
    (ROOT / 'apps/landing/public/scenes').mkdir(parents=True, exist_ok=True)
    for png in sorted(stills.glob('*.png')):
        im = Image.open(png).convert('RGBA')
        im = Image.alpha_composite(Image.new('RGBA', im.size, PAGE), im).convert('RGB')
        for width, quality in ((2560, 80), (1280, 74)):
            small = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS) if im.width > width else im
            small.save(ROOT / f'apps/landing/public/scenes/{png.stem}-{width}.webp', 'WEBP', quality=quality, method=6)
    print('section backdrops converted')

# Product renders (devices.py): keep real contact shadows, drop the shadow catcher's faint haze.
renders = src.parent / 'devices'
if renders.is_dir():
    (ROOT / 'apps/landing/public/renders').mkdir(parents=True, exist_ok=True)
    for png in sorted(renders.glob('*.png')):
        if png.stem == 'preview': continue
        im = Image.open(png).convert('RGBA')
        im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 250 else max(0, int((v - 40) * 255 / 210))))
        im.save(ROOT / f'apps/landing/public/renders/{png.stem}.webp', 'WEBP', quality=88, method=6)
    print('product renders converted')
