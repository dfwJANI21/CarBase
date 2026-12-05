# CarBase

A single-screen automotive showcase built with HTML, CSS, WebGL, and JavaScript.
Serve the repository with `python -m http.server 8000` and open
`http://localhost:8000`.

Each short scroll advances through the four cars. The category links jump
directly to a car. The same cloud shader runs behind every composition.
GSAP, ScrollTrigger, and Lenis load from CDNs. With reduced motion or without
the motion libraries, the car scenes are displayed in a vertical list.

The car markup lives in `index.html`, the layout in `css/hero.css`, the
transitions in `js/page-animations.js`, and the cloud rendering in
`js/cloud-shader.js`. The transparent WebP artwork is bundled with the site.
