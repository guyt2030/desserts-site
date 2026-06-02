# Guy From The Lane's Dessert Recipes For DA CUT

High protein cutting dessert recipes. Navy/blue dark theme. Three recipes with macros, micros, serving sliders, typewriter ingredient/method reveal, and equipment modal.

## Stack
- React 18 + Vite
- Tailwind CSS
- No external dependencies beyond React

## Local dev

```bash
npm install
npm run dev
```

## Deploy to Vercel

### Option 1 — Vercel CLI (fastest)
```bash
npm install -g vercel
vercel
```
Follow the prompts. Framework preset: **Vite**. Build command: `npm run build`. Output dir: `dist`.

### Option 2 — GitHub + Vercel dashboard
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import repo
3. Framework: Vite (auto-detected)
4. Hit Deploy

That's it. No env vars needed.

## Adding photos
Replace the emoji placeholders in `src/App.jsx` — the photo div is the `w-20 h-20` block in `RecipeCard`. Drop your images in `public/` and reference them as `<img src="/your-photo.jpg" ... />`.

## Modifying recipes
All recipe data lives in `src/data/recipes.js`. Edit ingredients, method steps, macros, micros, and equipment there.
