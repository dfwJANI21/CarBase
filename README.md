# CarBase

A single-screen automotive showcase with the original WebGL clouds, GSAP
transitions, a canvas cursor trail, and a React Three Fiber detail effect.

Run `npm install` and `npm run dev` to start the site. Use
`npm run build` to generate the static site in `dist/`, and
`npm run preview` to serve that build locally.

A wheel gesture, swipe, arrow key, or category link changes cars. Click or
focus and activate a car to open its details. Use Escape or Back to showcase
to return. The category links stay available while details are open. Reduced
motion disables the cursor trail and 3D detail effect and shortens the transitions.

The car content is in `index.html`, the transitions in
`js/page-animations.js`, and the clouds in `js/cloud-shader.js`.
The cursor trail adapts Ksenia Kondrashova's canvas demo. See
[CURSOR-LICENSE.txt](CURSOR-LICENSE.txt).
