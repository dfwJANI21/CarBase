# CarBase

A single-screen automotive showcase with a color palette for each car class, GSAP
transitions, a canvas cursor trail, and CSS accents in the detail view.

Run `npm install` and `npm run dev` to start the site. Use
`npm run build` to generate the static site in `dist/`, and
`npm run preview` to serve that build locally.

### VS Code Live Server and Five Server

Open the CarBase folder in VS Code. Run `npm install` once, then run
`npm run build:watch` and leave it running. Once the first build finishes,
start your server from the status bar. The Live Server workspace setting and
the separate Five Server config both serve `dist/`.

Restart the extension server if it was already running. If an older server
still serves the project root, open `http://127.0.0.1:5500/dist/` directly.
The root source files depend on Vite to resolve npm imports like GSAP and Lenis.
A wheel gesture, swipe, arrow key, or category link changes cars. Click or
focus and activate a car to open its details. Use Escape or Back to showcase
to return. The category links stay available while details are open. Reduced
motion disables the cursor trail and decorative outlines and shortens the transitions.

The car content is in `index.html`, the transitions in
`js/page-animations.js`, and the color palettes in `css/hero.css`.
The cursor trail adapts Ksenia Kondrashova's canvas demo. See
[CURSOR-LICENSE.txt](CURSOR-LICENSE.txt).
