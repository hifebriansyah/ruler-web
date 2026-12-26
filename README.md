# Ruler

A ruler in real size on your screen, in centimetres and inches. Two red lines measure the space between them.
There are three versions with the same features: this web page, [iOS](../ruler-ios) and [Android](../ruler-android). The apps carry a copy of this page.
No server, no internet, no build step.

- Try it: http://localhost/for-fun/ruler-web/

## How it knows the real size

| Where | How | Exact? |
|---|---|---|
| iOS app | The real pixels of the screen, and Apple's published ppi for that screen | Yes, for all screens in the list in `RulerApp.swift` |
| Android app | `xdpi` / `ydpi`, which the maker of the phone fills in | Usually. If the value looks fake, the app says it is a guess |
| iPhone and iPad in Safari | The screen size, looked up in `js/scale.js` | Yes, except sizes that two models share (iPhone X and 13 mini, iPad and iPad mini) |
| MacBook | The screen size, looked up in `js/scale.js` | A guess, because another monitor can have the same size |
| Other computers and Android browsers | A browser does not tell the real size | A guess |

When the scale is a guess, the page says so. **Check the scale** fixes it with a bank card (every card is 85.60 x 53.98 mm), or on a computer
with the screen size in inches. The scale is saved on the device, one for each screen size. It stays right when you zoom the page, but not in Safari on
a Mac: Safari does not tell the page about zoom, so use 100% there. Two monitors with the same size in points share one saved scale.

## Files

| File | What it does |
|---|---|
| `js/scale.js` | Finds and saves the scale |
| `js/main.js` | Draws the ruler, moves the lines, the card check |
| `tools/test_scale.js` | `node tools/test_scale.js` checks the list of screens |
| `tools/sync_apps.py` | Copies the page into both apps; run it after every change here |
| `tools/make_icon.py` | Draws the icon for all three (needs Pillow) |

Keys: arrows move a line by 1 mm, with Shift 10 mm, with Alt 0.1 mm.
