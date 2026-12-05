# CarBase

A motion-heavy, single-page car site built with plain HTML, CSS and JavaScript.
No framework and no build step: open `index.html` through any static server.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

GSAP (+ ScrollTrigger, SplitText, Flip) and Lenis are loaded from CDNs in `index.html`.

## Project structure

```
index.html
assets/
  porscheeee.jpg_326fca31_2K.png

css/
  base.css                  reset, global tokens and document defaults
  hero.css                  hero layout, car image and cloud canvas
  header.css                fixed header, navigation and scroll progress
  preloader.css             loading screen
  cursor.css                custom cursor and pointer states
  motion-links.css          shared animated links and CTAs
  marquee.css               editorial marquee
  car-categories.css        category cards, themes and the full-screen reader
  about.css                 About section
  contact.css               Contact section and footer

js/
  car-class-data.js         single source of truth for class content
  car-categories.js         category index, shared-image motion and lineups
  page-animations.js        headings, hero intro/scroll and marquee
  header.js                 smart navigation header
  smooth-scroll.js          Lenis + ScrollTrigger sync
  cursor.js                 custom cursor and magnetic links
  cloud-shader.js           WebGL cloud background
```

Each CSS file owns one visible component. JavaScript data, markup rendering
and animation remain separate so each feature has one clear home.

## Car categories

Select a category image to center it, then scroll to expand it into a full-screen
hero and see the featured cars. Close, Escape, and browser Back return to the
category index. Each category has a shareable hash such as `#class-sports-cars`.

To add a category, copy an entry in `js/car-class-data.js` and give it a unique
slug, theme colors, photograph, and featured models. The index and reader share
that data. Reduced-motion preferences show the hero and lineup immediately.

## Header

`js/header.js` + `css/header.css`. It is fixed, stays transparent over the sky at the
top, and becomes a frosted dark bar after ~40px of scrolling. It hides while you
scroll down and returns on the first scroll up. It stays visible near the top,
while a nav link is scrolling the page, and while keyboard focus is inside it.
The link of the section you are in gets an underline, and a thin lime line at the
top of the screen shows page progress.

## Photos

Photos come from Unsplash; credits are in `js/car-class-data.js`. Each photo is
served as a responsive `srcset` and falls back to a coloured panel if it fails to load.
