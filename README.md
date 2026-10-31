# Crunch Cult — GSAP scrolling website demo

An original, one-page snack-brand concept inspired by expressive editorial food websites. The site uses GSAP for the entrance sequence, scroll reveals, staggered product cards, parallax-style movement and the moving ticker. It is not a copy of Henrietta Said.

## Run it

1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. Keep an internet connection available so the GSAP CDN and Google Fonts can load.

No build tools or package installation are required. If GSAP cannot load, the page content remains visible and the mobile navigation still works; GSAP effects simply won't run.

## Files

- `index.html` — semantic page structure and GSAP CDN scripts.
- `style.css` — layout, colour system, responsive design and CSS-made snack packaging.
- `script.js` — mobile navigation and GSAP animations.

## GSAP techniques used

| Technique | Where it appears | What it does |
|---|---|---|
| `gsap.timeline()` | Hero and manifesto | Sequences multiple animations. |
| `gsap.from()` | Hero, cards and scroll reveals | Animates elements from an initial state into their natural layout. |
| `gsap.to()` | Floating snack bags and ticker | Animates elements toward a target state. |
| `gsap.fromTo()` | Closing headline and scribble | Defines both the starting and ending states. |
| `stagger` | Hero snack packs, flavour cards and manifesto | Delays items slightly so they enter in sequence. |
| `ScrollTrigger` | Flavour cards, manifesto and closing section | Starts animations or links their progress to page scrolling. |
| `scrub` | Closing headline and scribble | Connects animation progress to scroll position. |

## Reduced motion and fallback

The animations are skipped when the visitor has enabled `prefers-reduced-motion`. GSAP is loaded from jsDelivr. If the CDN is unavailable, the content remains visible rather than being hidden behind an animation state.

## Notes

- The snack packs are original CSS illustrations, not real products.
- This is a frontend animation demo, not a shop or nutrition product.
- GSAP and ScrollTrigger are loaded from the official GSAP distribution on jsDelivr. See the [GSAP installation guide](https://gsap.com/docs/v3/Installation/) and [ScrollTrigger documentation](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).
