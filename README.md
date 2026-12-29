# Islet

The download site for Islet, an app that puts your music, lyrics, files, timers and calls into the MacBook notch.

**[Open the site](https://aliinprod.github.io/islet/)** · [O‘zbekcha](https://aliinprod.github.io/islet/uz/) · [Русский](https://aliinprod.github.io/islet/ru/)

![Islet open in the notch](img/share.jpg)

## Download

[Islet-1.7.dmg](https://github.com/aliinprod/islet/releases/download/v1.7/Islet-1.7.dmg) (5.2 MB). It needs a Mac with Apple silicon and macOS 14 or later.

This version isn't notarized by Apple, so macOS stops it the first time. The [install steps](https://aliinprod.github.io/islet/#install) show how to allow it.

SHA-256:

```
e4a4d1f3b102c3cf551d6dcea9e9efc6c1037e176e770da51ae47de37b1d791c
```

## What's in this repository

Plain HTML, CSS and JavaScript, with no build step. The app is under [Releases](https://github.com/aliinprod/islet/releases), and its source code isn't here.

| Path | Contents |
| --- | --- |
| `index.html` | English page |
| `uz/`, `ru/` | Uzbek and Russian pages |
| `style.css`, `site.js` | Styles, and the live notch at the top of the page |
| `img/` | Pictures of the app, with a made-up song and sample files |
| `admin/` | Usage statistics, for the makers. Needs a password |
| `appcast.xml` | Tells Islet about new versions |

To see it on your computer, run this in the folder and open `http://localhost:8000`:

```bash
python3 -m http.server
```

Islet is an independent app and isn't affiliated with Apple.
