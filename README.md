# NORTHLINE — Automotive Motion Concept

An original automotive editorial website built with semantic HTML, CSS and vanilla JavaScript. GSAP, ScrollTrigger and Lenis power the cinematic hero, synchronized smooth scrolling, image reveals, pinned engineering chapter, horizontal archive, parallax and micro-interactions.

This is a fictional design concept, not a vehicle manufacturer, dealership or product catalogue. It is not affiliated with Porsche, Lamborghini, Nissan or any other manufacturer.

## Run locally

1. Clone or download the repository.
2. Open index.html in a modern browser, or use VS Code with Live Server.
3. Keep an internet connection available for GSAP, ScrollTrigger, Lenis, Google Fonts and the Unsplash image CDN.

No build step, package manager or framework is required.

## Files

- index.html — page structure, navigation, image content and GSAP script imports.
- style.css — design tokens, layouts, responsive breakpoints, image treatments and reduced-motion styles.
- script.js — mobile navigation, gallery filters, GSAP timelines, ScrollTrigger scenes, ticker and magnetic CTA.

## Motion and interaction map

| Effect | Implementation | Where |
|---|---|---|
| Smooth scrolling | Lenis + GSAP ticker | Desktop wheel/trackpad scroll; touch remains native |
| Hero intro + exit | gsap.timeline() + ScrollTrigger | Layered headline entrance and multi-speed camera drift |
| Image aperture | clip-path + GSAP timeline | Feature car image reveal |
| Horizontal archive | ScrollTrigger pin + scrub | Three automotive studies travel across the viewport |
| Card response | Pointer events + GSAP | Subtle 3D tilt and image zoom on desktop |
| Scroll reveal | gsap.from() + ScrollTrigger | Editorial headings and image sections |
| Image parallax | gsap.fromTo() + scrub | Machine photo and closing image |
| Pinned storytelling | gsap.timeline() + pinned ScrollTrigger | Three-stage engineering story on desktop |
| Marquee | Repeating gsap.to() | Motion ticker |
| Gallery filters | Vanilla JavaScript + GSAP transition | All / Road / Track / Cockpit |
| Magnetic CTA | Pointer events + GSAP | Closing action |
| Mobile menu | Vanilla JavaScript | Responsive navigation |

## Responsive and accessibility behaviour

- The navigation becomes a keyboard-operable mobile menu and closes with Escape.
- The engineering story and horizontal archive pin only on wider screens; on small screens the story and archive return to a natural vertical layout.
- Lenis is synchronized to GSAP's ticker for desktop wheel/trackpad motion. Touch scrolling stays native, and Lenis respects reduced-motion preferences.
- The site respects prefers-reduced-motion and leaves content readable when motion is disabled.
- Images include descriptive alt text, intrinsic dimensions and lazy loading where appropriate.
- Focus-visible styles and a skip link are included.

## Image credits

All photographs below are served from the Unsplash CDN. Their source pages identify them as free to use under the Unsplash License; source links are also present beside the relevant images in the page.

- Mountain-road sports car — Zieben VH: https://unsplash.com/photos/a-black-sports-car-driving-down-a-mountain-road-NDXM7GMtsk8
- Studio sports car render (Nissan Skyline GT-R R34 concept render) — Cash Macanaya: https://unsplash.com/photos/a-black-sports-car-is-posing-in-the-studio-CJ4zmQnIQ5s
- Racing car at Silverstone — Grant Sams: https://unsplash.com/photos/race-car-speeds-across-the-track-with-motion-blur-cxCGzRIK-uk
- Supercar cockpit — Michael Pointner: https://unsplash.com/photos/the-interior-of-a-car-with-a-steering-wheel-and-dashboard-mNnBfTUkzek

## Notes

- Vehicle descriptions and headings are editorial concept copy, not manufacturer specifications.
- No pricing, performance figures, inventory or sales functionality is represented.
- If an external image or CDN is unavailable, the text content remains present; replace remote images with locally licensed assets before production use.
- This is a frontend demonstration, not a production automotive commerce platform.
