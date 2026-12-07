# PromptCut — 12.12 Facebook ads

| File | Size | Use |
|---|---|---|
| `out/promptcut-1212-4x5.png` | 1080×1350 | Facebook/IG feed (4:5) |
| `out/promptcut-1212-1x1.png` | 1080×1080 | Facebook/IG feed (1:1) |
| `out/*@2x.png` | 2160×2700 / 2160×2160 | Hi-res masters |

## Edit & re-render
Copy and layout live in `src/ad-4x5.html` and `src/ad-1x1.html`. Shared brand styles are in `src/brand.css`.
Offer copy to confirm: **ลด 50%**, code **PC1212**, **12 ธ.ค.**, and the fine print. Each one appears in both HTML files.

```bash
node render.js          # both sizes
node render.js 4x5      # one size
```
The renderer uses Playwright with Chromium. The fonts (Prompt, OFL) are in `assets/fonts`.
`assets/qr-dark-on-light.png` is the supplied QR with its colours inverted so more phone cameras can read it. It still points to http://promptcut.getworkdone.space.
