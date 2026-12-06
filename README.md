# CarBase

A single-screen automotive showcase with the original WebGL clouds, GSAP
transitions, a canvas cursor trail, and a React Three Fiber detail effect.

Run `npm install` and `npm run dev` to start the site. Use
`npm run build` to generate the static site in `dist/`, and
`npm run preview` to serve that build locally.

### VS Code Live Server

Open the CarBase folder in VS Code. Run `npm install` once, then run
`npm run build:watch` in the terminal and leave it running. Once the first
build finishes, click **Go Live**. The workspace setting serves `dist/` and
Vite rebuilds that folder when source files change. If Live Server was already
running, stop it and start it again to pick up the new root.

Live Server serves static files. Vite compiles JSX and bundles npm imports
like GSAP and Lenis before the browser loads them. For a single build, use
`npm run build` instead of the watch command.

A wheel gesture, swipe, arrow key, or category link changes cars. Click or
focus and activate a car to open its details. Use Escape or Back to showcase
to return. The category links stay available while details are open. Reduced
motion disables the cursor trail and 3D detail effect and shortens the transitions.

The car content is in `index.html`, the transitions in
`js/page-animations.js`, and the clouds in `js/cloud-shader.js`.
The cursor trail adapts Ksenia Kondrashova's canvas demo. See
[CURSOR-LICENSE.txt](CURSOR-LICENSE.txt).

### Porsche 911 3D model

The optional Carrera 4S viewer uses the model by
[Karol Miklas / Lionsharp Studios](https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf),
licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
The Draco-compressed GLB comes from [PlayCanvas](https://developer.playcanvas.com/user-manual/web-components/loading-models/).
CarBase leaves the asset file intact and hides its display plane when rendering.
