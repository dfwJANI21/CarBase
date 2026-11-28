# CarBase web (Next.js)

Run: `npm install` then `npm run dev` (http://localhost:3000). Check: `npm run build`.

## Structure
- `app/` page order (`page.tsx`), layout + nav (`layout.tsx`), styles (`globals.css`)
- `components/` one component per file, each owns its animation
- `data/classes.ts` car class content (edit text here)
- `lib/gsap.ts` registers GSAP plugins once; import gsap from here

## Who owns which animation
- `SmoothScroll.tsx` Lenis smooth scroll synced to GSAP
- `ClassesSection.tsx` pinned, scrubbed card stack (desktop only)
- `SplitHeading.tsx` word-by-word heading reveal
- `MagneticButton.tsx` cursor-pull button (hover devices only)
- `Hero.tsx` placeholder, to be ported later

All motion respects `prefers-reduced-motion`.
