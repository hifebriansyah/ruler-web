#!/usr/bin/env python3
"""Draws the icon: a yellow ruler with a red line. Writes it for the page and both apps. Needs Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

WEB = Path(__file__).resolve().parent.parent
S = 1024
im = Image.new('RGB', (S, S), '#f7c928')
d = ImageDraw.Draw(im)
for i in range(11):
    y, long = 112 + i * 80, 560 if i % 5 == 0 else 330
    d.rectangle((0, y - 14, long, y + 14), fill='#1b1a17')
d.rectangle((0, 672 - 18, S, 672 + 18), fill='#b3122a')
d.ellipse((760 - 84, 672 - 84, 760 + 84, 672 + 84), fill='#b3122a')
for path, size in ((WEB / 'icon.png', 256), (WEB.parent / 'ruler-ios/Ruler/Assets.xcassets/AppIcon.appiconset/icon.png', 1024),
                   (WEB.parent / 'ruler-android/res/mipmap-xxhdpi/ic_launcher.png', 192)):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.resize((size, size), Image.LANCZOS).save(path)
    print(path)
