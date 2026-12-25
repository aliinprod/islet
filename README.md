# Islet

The download site for Islet, an app that puts your music, lyrics, files, timers and calls into the MacBook notch.

**[Open the site](https://aliinprod.github.io/islet/)** · [O‘zbekcha](https://aliinprod.github.io/islet/uz/) · [Русский](https://aliinprod.github.io/islet/ru/)

![Islet open in the notch](img/share.jpg)

## Download

[Islet-1.3.dmg](https://aliinprod.github.io/islet/download/Islet-1.3.dmg) (4.3 MB). It needs a Mac with Apple silicon and macOS 14 or later.

This version isn't notarized by Apple, so macOS stops it the first time. The [install steps](https://aliinprod.github.io/islet/#install) show how to allow it.

SHA-256:

```
a5ffea99279d89a00dd87803dcaa8546949aa1dbb14e2b48beffe6da6c730099
```

## What's in this repository

Plain HTML, CSS and JavaScript, with no build step. The app's own source code isn't here.

| Path | Contents |
| --- | --- |
| `index.html` | English page |
| `uz/`, `ru/` | Uzbek and Russian pages |
| `style.css`, `site.js` | Styles, and the live notch at the top of the page |
| `img/` | Pictures of the app, with a made-up song and sample files |
| `download/` | The app |

To see it on your computer, run this in the folder and open `http://localhost:8000`:

```bash
python3 -m http.server
```

Islet is an independent app and isn't affiliated with Apple.
