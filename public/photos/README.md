# Swapping in Your Personal Photos

Drop your high-resolution photos into this folder (`public/photos/`) and update the matching paths in `src/data/storyData.ts`.

Recommended aspect ratios:
- **Act II Timeline spreads:** `4:5` (portrait, e.g., `1200×1500`) or `4:3` (landscape, e.g., `1600×1200`).
- **Act III Locked Memories:** `4:5` (portrait, e.g., `1000×1250`).
- **Act IV Calendar Lightbox:** `4:3` or `16:10` (landscape, e.g., `1400×1050`).

Example edit inside `src/data/storyData.ts`:
```ts
// Before (placeholder):
image: 'https://images.unsplash.com/photo-...',

// After (local file placed in public/photos/amalfi-sunset.jpg):
image: '/photos/amalfi-sunset.jpg',
```

Files placed in `public/photos/` are served directly at `/photos/<filename>` by Vite in both development and production builds.

