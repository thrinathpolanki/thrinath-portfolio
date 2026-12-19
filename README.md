# Thrinath Polanki portfolio
1. `npm install` then `npm run dev` (tsconfig.json is included, it defines the @/ import alias).
2. Copy `.env.example` to `.env.local`; add a Resend key for the contact form (set the same vars in Vercel).
3. All text lives in `src/content/site.ts`. Add Trimitha products there; use `status: "upcoming"` for upcoming ones.
4. Gaze portraits live in `public/gaze/` (center, up, down, left, right, up-right). Add `public/trimitha/logo.png`.
5. Replace the CV by overwriting `public/resume/Thrinath_Polanki_Resume.pdf`, then push; Vercel redeploys.

## Files you add
- `public/video/idle.mp4`: plays full-screen on the desktop after 30 seconds without mouse, touch or keyboard activity; any activity stops it. Use a muted-friendly MP4 (H.264), landscape, under ~20 MB.
- `public/cutout/about.png` and `public/cutout/links.png` are included (your cut-outs).
- `public/trimitha/logo.png` (the nine gaze portraits in `public/gaze/` and `favicon.svg` are already included).

## Project photos
Put each project's photos in `public/projects/` as `<id>-1.jpg` (large, portrait, shown on the card and at the left of the popup) and `<id>-2.jpg` (small tilted photo in the popup). Ids: `network`, `defect`, `resume`, `chatbot`, `rxplain`, `fraud`. Until a photo exists, a coloured placeholder with the project's initials is shown.

## Smoothness
`npm run dev` runs a slower development build (React strict mode runs everything twice). For the real feel run `npm run build && npm start`, or open the deployed Vercel site.
