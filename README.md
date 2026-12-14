# PromptAds

[PromptAds](https://promptads.getworkdone.space/) turns a Thai or English brief and visual references into a new advertising scene. It works on desktop and mobile.

## Creating a campaign

1. Choose any combination of templates, people or pets, outfits, places, props and personal reference photos. You can also start from the prompt alone. Templates supply design cues. The contents, brands and pricing of example ads stay out of your copy.
2. Select **Review** to check the subjects, set the role of each upload and choose an individual image type where needed. Wardrobes pair with people in selection order. Name the people and clothes in the brief to specify different pairings. Choose **Photorealistic**, **Graphic** or both.
3. Describe the product, interaction, offer and target audience. Put a specific headline in double quotation marks. **Art direction** accepts several styles and campaign goals, an audience, brand, offer and call to action. The first output size guides composition. Other sizes adapt the same scene. Language defaults to Thai for Thai prompts and English otherwise.
4. Select **Generate poster**. The AI plans the copy, translates visual instructions and generates a single image. The browser typesets the resulting ad. The scene can take a minute or more. Errors keep the original selections and offer a retry. Cancelling an in-flight request may still consume a generation.
5. Edit the wording, design, image framing, accent color and output sizes without calling the model again. Check all crops, prices, spelling, claims, rights and likenesses. Additional references, mixed styles and crowded compositions can introduce extra or missing subjects. Regeneration creates a separate saved poster.

The reference library contains 70 campaign templates, 30 cast members, 25 outfits, 22 locations and 33 props. You can use up to 16 subject and scene references in one brief, in addition to design inspirations. Use a small set for better fidelity. PNG, JPG and single-page raster PDF export at the chosen dimensions. A ZIP includes the selected sizes as PNG files. A4 is 2480 × 3508 pixels. Exporting large sizes scales the source image.

The current brief and generated posters are saved in IndexedDB in this browser. Clearing site data removes them. Earlier designs remain available for PNG export under **My posters**. The live workflow needs an internet connection.

## AI and cost controls

**Studio AI** uses Cloudflare Workers AI with GPT-OSS 120B and FLUX.2 Klein 4B. The browser downsizes reference photos and groups related selections into at most four visual inputs. These are only sent on generation. The poster renderer uses the generated image and ad copy, with no separate character, outfit, prop or product layers.

The public service allows 24 Studio AI generation attempts per UTC day across this deployment and at least 12 seconds between attempts from the same IP. The quota resets at 07:00 Bangkok time. The Durable Object only tracks the current day's request count and recent timestamps by date-scoped IP digest. Check Cloudflare usage and plan terms before raising the cap. The account's own Workers AI limits also apply.

**GPT** and **Astra 6.3** use OpenAI Responses for direction. **Claude** uses Anthropic Messages. All three use the OpenAI Images API to generate or edit images, sending up to 16 separate reference images. These optional modes require the appropriate provider API access and have separate billing. A ChatGPT subscription alone does not provide API credits. Model IDs are configured with GPT_MODEL, ASTRA_MODEL, CLAUDE_MODEL and IMAGE_MODEL. Defaults are gpt-4.1-mini, gpt-6.3-astra, claude-sonnet-4-6 and gpt-image-1.5. Confirm actual model availability with the account owner. The Astra identifier is configurable and unverified.

Personal API keys stay in tab memory and pass to the same-origin Worker only when needed. Use only on a trusted HTTPS deployment. For shared paid access set Worker secrets STUDIO_ACCESS_CODE, OPENAI_API_KEY and optionally ANTHROPIC_API_KEY via Wrangler or the Cloudflare dashboard. The built-in limit only applies to Studio AI. Never store keys in Git or frontend variables. Inference providers receive the selected images and brief. Use photos you have permission to process.

## Development and deployment

Use Node 22.12+ or Node 24. Run `npm ci`, `npm run dev` and `npm run build`. Local Vite serves the API with environment variables for personal providers. Studio AI requires hosted Cloudflare bindings. The production Worker serves dist, /api/status, /api/create and the previous /api/generate endpoint for existing clients.

Deploy the main branch of `nutkhun/promptads` with `npx wrangler deploy` from a signed-in workstation. Cloudflare Workers Builds can also use this command at the repository root. The Worker name, build command, AI binding, SQLite Durable Object and custom domain are in wrangler.toml. The public [status endpoint](https://promptads.getworkdone.space/api/status) exposes availability flags for the built-in AI and shared keys.

- `npm test` runs catalog, provider, validation and quota unit tests.
- Run `npm run test:studio` and `npm run test:layout` against a running build for browser workflows, exports, error recovery, responsive layout and image checks. The studio integration test stubs inference and does not consume the hosted quota.
- `node tests/campaigns.mjs` uses Vite development modules to check 490 poster layouts for text overlap and clipping. Set PROMPTADS_URL to change the test target and CHROMIUM_PATH to select Chromium.

## Design references

The supplied Thai ads guided the relationship between people, products and offers. The redesigned price treatments use smaller currency and qualifiers, prominent numerals and aligned action text. Campaign references include [Sansiri Thailand](https://www.sansiri.com/thai/), [King Power](https://www.kingpower.com/), [Apple Thailand](https://www.apple.com/th/) and [Mandarin Oriental Bangkok](https://www.mandarinoriental.com/en/bangkok/chao-phraya-river/offers). The studio uses its own image assets.

---

The earlier campaign and its rendering instructions follow.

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
