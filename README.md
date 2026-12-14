# PromptAds

An in-browser poster editor for Thai and English campaigns. The app starts with an editable Phuket travel promotion and includes 70 editable campaigns. Use the **Create** panel for the brief, format and scene, then **Ad copy → Suggest copy** to compare three variations. Select a text layer to edit its typography or drag it on the canvas. **Image** accepts products, logos and replacement backgrounds.

- PNG and JPG use the selected pixel size. A4 uses 2480 × 3508 pixels. PDF embeds a raster image on one page.
- ZIP contains six native-resolution PNGs for social formats. Check each crop, especially for manually positioned logos or product uploads.
- Projects autosave in IndexedDB on the current browser and origin. Export before clearing site data or moving between the preview and your domain.
- All template brands, prices, and offers are examples. Confirm facts, claims, image rights and legal copy before publishing.

## Creative controls

- Browse or search in English or Thai. The 70 campaigns span travel, beauty, food and restaurants, fashion, electronics, vehicles, retail, industry, property, education, health, finance, services, sports, events, home and pets. The original twelve IDs remain available to existing projects.
- **Goals** sets the business name, audience and conversion action. **Style** offers Auto, Elegant, Bold, Playful, Minimal and Professional. Auto uses cues from the brief. Set a specific style to override it. The local generator uses a curated photo library, keyword matching, preset copy and offer parsing. Use quotation marks for a specific headline or add selling points separated with •.
- **Character** and **Props** accept multiple selections. Suggestions vary with the template. Select **Apply selection** to create draggable layers. There are 30 cast options including children, teens, adults, older adults and pets, 33 props, 22 locations and 25 wardrobe looks. The first three looks work with Mina, Krit and Zuri. The other 22 include the model pictured. Changing a look can replace the selected model. Use an appropriate role and outfit for each campaign.
- The photo generator accepts up to 16 selected references including the location. When enabled, it renders the chosen scene into one photograph. Changing a scene selection restores the separate local layers. Review image details, text, offer terms and crops in each format before publication. The print layout exports at the specified dimensions and uses raster photos, some of which are upscaled.

### Design references

The designs use original studio assets. The creative direction draws on the supplied Thai campaign examples, [Behance advertising on Pinterest](https://www.pinterest.com/behance/advertising/), [Canva templates on Pinterest](https://www.pinterest.com/canva/templates-spotlight/), the [Watsons Thailand campaign case study on Meta](https://www.facebook.com/business/success/watsons-thailand), [MK restaurant promotions on Instagram](https://www.instagram.com/p/DcOB8HWj8r_/), [Sansiri Thailand](https://www.sansiri.com/thai/) and [Bangkok Hospital](https://www.bangkokhospital.com/). The references informed offer hierarchy, seasonal copy, service-specific calls to action and the balance between people and product images.

## Deploy from GitHub to Cloudflare

1. In [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages), choose **Create application** and import the existing GitHub repository `nutkhun/promptads`.
2. Select **main** for the production branch. Use Worker name **promptads**, the repository root, and Node 22.12+ or Node 24. Use `npm ci` if a dependency installation command is requested. Leave the build command blank and set the deploy command to `npx wrangler deploy`. Wrangler runs `npm run build` from [wrangler.toml](./wrangler.toml).
3. Deploy with an account that can publish Workers and manage custom domains for `getworkdone.space`. The Worker declares `promptads.getworkdone.space` as its custom domain. Cloudflare provisions DNS and TLS during deployment. Check **Settings → Domains & Routes** and wait for the certificate to activate.
4. Visit [the studio](https://promptads.getworkdone.space) and [the provider status endpoint](https://promptads.getworkdone.space/api/status). A new installation without shared provider keys returns both flags as false. Template editing, local suggestions and all exports work in this state.

Alternatively, run `npm ci`, `npx wrangler login` and `npm run deploy` from an authorized workstation. The Worker serves only the production build and the two API routes. The existing campaign folders are excluded from the hosted files.

## AI settings

Use **Auto model** under the scene controls. Auto uses OpenAI first, then Anthropic when configured. With no credentials the studio matches template keywords, selects preset artwork, and writes rule-based copy locally. In this mode changing the character, wardrobe, location or props composites pre-rendered photos. Quoting a headline in a brief preserves the words in local suggestions.

For individual use, add a personal API key in **AI settings** on a trusted HTTPS installation. The app keeps it in tab memory and sends it to the same-origin Worker for paid requests. Reload to clear it. The operator of the Worker must be trusted. OpenAI API billing is separate from a ChatGPT subscription.

For shared use, set the following as encrypted secrets in Cloudflare **Settings → Variables and Secrets**. Deploy after editing them.

| Secret | Use |
| --- | --- |
| `STUDIO_ACCESS_CODE` | Long, random private code required to unlock shared credentials. Enter it in AI settings. |
| `OPENAI_API_KEY` | OpenAI Responses API for copy and optional GPT Image generation. |
| `ANTHROPIC_API_KEY` | Anthropic Messages API for Claude copy. |

A provider key is optional. Shared keys cannot be used without an access code. Before inviting a wider audience, configure provider spending limits and a Cloudflare rate limit on `POST /api/generate`. Manage access to the shared code like a password.

Default model identifiers are `gpt-6.3-astra`, `claude-sonnet-5-5` and `gpt-image-2.6-flare`. Override them with the Worker variables `GPT_MODEL`, `CLAUDE_MODEL` and `IMAGE_MODEL` if your provider account has a different model available.

**Generate a new photo with GPT Image** is opt-in and uses an OpenAI key even if Claude writes the copy. The app sends brief text and selected preset photos to the providers needed for the request. Uploaded images remain local layers. A model may vary likenesses and product details. Text remains editable after generation.

## Local development and checks

With Node 22.12+ or 24, run the following commands at the repository root.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production checks use `npm run build` and `npx wrangler deploy --dry-run`. To exercise the Worker locally, run `npx wrangler dev`.

- `npm test` runs deterministic tests of language selection, offers, credentials and mocked provider requests. These tests do not incur provider charges.
- `node tests/campaigns.mjs` checks text bounds for all 490 campaign and size combinations on the Vite development server. Set `PROMPTADS_URL` if you changed the development port.
- With the server running, `npm run test:studio` runs the Playwright workflow against localhost. Override `PROMPTADS_URL` to test another local server. Use `CHROMIUM_PATH` or `npx playwright install chromium` if Chromium is unavailable. The tests generate sample downloads and screenshots in temporary storage.
- `web/` contains the React editor, local copy suggestions, canvas renderer and export logic. `api/worker.mjs` runs the provider requests. `public/images/` holds the original studio assets.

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
