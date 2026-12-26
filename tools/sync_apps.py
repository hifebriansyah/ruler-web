#!/usr/bin/env python3
"""Copies the page into both apps. Run it after every change here, then build the apps."""
import shutil
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent
for app, folder in (('ruler-ios', 'Web'), ('ruler-android', 'assets')):
    out = WEB.parent / app / folder
    shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True)
    for p in ('index.html', 'styles.css', 'icon.png', 'js'):
        (shutil.copytree if (WEB / p).is_dir() else shutil.copy)(WEB / p, out / p)
    print(out)
