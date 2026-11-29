# CarBase

A motion-heavy, single-page car site built with plain HTML, CSS and JavaScript.
No framework and no build step: open `index.html` through any static server.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

GSAP (+ ScrollTrigger, SplitText) and Lenis are loaded from CDNs in `index.html`.

## Structure

```
index.html            page markup and script/style wiring
style.css             base layout, hero, about, contact
header.css            fixed header (transparent at the top, frosted bar once scrolled)
motion.css            preloader, custom cursor, marquee, motion helpers
car-sections.css      car class stories + side rail
js/
  cloud-shader.js     WebGL cloud background (hero)
  smooth-scroll.js    Lenis smooth scrolling, synced with ScrollTrigger
  header.js           smart header: hide on scroll down, show on scroll up, active link, progress line
  car-classes.js      CONTENT for the car classes (edit this to change cards)
  cards.js            builds the story sections and side rail from that content
  cursor.js           custom cursor
  stories.js          all motion for the car class stories
  animations.js       hero, headings, marquee and page setup
```

## Car class stories

The stories are a stack of full-width sections that slide over each other.

**Add or edit a class:** change `js/car-classes.js`. Copy an object, set its
text, `bg` / `accent` colours, photo, three `facts` and three 1-5 `traits`, and the
section, the rail dot and the motion all appear automatically.

**Motion (`js/stories.js`)**, one function per scene:

| Scene | What it does | Where |
| --- | --- | --- |
| Iris reveal | photo opens from a rounded window to full bleed, scrubbed | all sizes |
| Copy reveal | title lines rise from masks, text fades up, footer line draws in | all sizes |
| Photo parallax | photo drifts inside its frame | all sizes |
| 3D stack | the covered story tips back, blurs and dims | desktop |
| Progress rail | odometer, scroll-filled line, accent colour shift, click-to-jump dots | desktop |
| Velocity skew | photos and titles lean with scroll speed | desktop |

`gsap.matchMedia()` switches between desktop, mobile and reduced-motion. With
`prefers-reduced-motion` nothing animates and everything is visible. Every start
state is set by GSAP, never in CSS, so the content also shows if scripts fail.

Stories use `position: sticky`, so each one has a zero-height marker element
before it (created in `cards.js`). ScrollTrigger measures those markers instead
of the sticky boxes, which keeps positions correct after resizes.

## Header

`js/header.js` + `header.css`. It is fixed, stays transparent over the sky at the
top, and becomes a frosted dark bar after ~40px of scrolling. It hides while you
scroll down and returns on the first scroll up. It stays visible near the top,
while a nav link is scrolling the page, and while keyboard focus is inside it.
The link of the section you are in gets an underline, and a thin lime line at the
top of the screen shows page progress.

## Photos

Photos come from Unsplash; credits are in `js/car-classes.js`. Each photo is
served as a responsive `srcset` and falls back to a coloured panel if it fails to load.
