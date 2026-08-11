# monkefy-landing

Landing page for [Monkefy](https://github.com/raritilabs/monkefy-web) — agent-native stablecoin money, by Rariti.

A standalone, dependency-free static site: one `index.html`, one `styles.css`, one `script.js`. No build step, no framework, no packages. Deploy the repo root to GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static host as-is.

## Meet Tally

The hero stars **Tally**, the Monkefy mark brought to life — five ledger bars that read as a bar chart at a glance and a primate face on second look. On the landing page he:

- **boots up as an equalizer** — bars spring from the baseline with a staggered overshoot, then his eyes pop in and flip the read from chart to face;
- **lives as a breathing ledger** — payment pulses fire from orbiting rail chips (Card, x402, MPP, Transfer) into his bars, which bounce on impact while a settled line item ticks into the live mini-ledger below him;
- **watches you** — his pupils track the cursor, and he blinks on his own schedule;
- **celebrates** — click him for a happy hop, a citrus confetti burst, and a banana on the ledger.

All animation is hand-rolled CSS + Web Animations API driving the brand `MonkefyMark` geometry. Colors follow the brand kit exactly: citrus `#b5db00` on ink `#05050a`, amber `#ff9900` for in-flight state. `prefers-reduced-motion` is respected throughout.

## Develop

```bash
python3 -m http.server 8080   # or any static server
# open http://localhost:8080
```

## Publish (GitHub Pages from `prod`)

Production publishes from the **`prod`** branch via [GitHub Pages](https://pages.github.com/).

1. Keep `main` as the integration branch.
2. Merge `main` → `prod` when you want to ship.
3. In the repo **Settings → Pages**:
   - **Source:** GitHub Actions  
     (preferred — uses [`.github/workflows/pages.yml`](.github/workflows/pages.yml) on pushes to `prod`)  
   - **or** Deploy from a branch → Branch: `prod` / folder: `/` (root)
4. Site URL will be `https://raritilabs.github.io/monkefy-landing/` (or a custom domain once configured).

> Note: this repo is private. GitHub Pages on private repositories requires a plan that includes private Pages.

## Structure

| File | Purpose |
| ---- | ------- |
| `index.html` | All markup, including the inline SVG mark used by Tally |
| `styles.css` | Brand tokens, layout, boot/idle animations, responsive rules |
| `script.js`  | Bar spring physics, eye tracking, payment pulses, mini-ledger, confetti, terminal typing |
| `favicon.svg` | Squircle app icon (citrus mark on ink) |
| `.nojekyll` | Disable Jekyll processing on GitHub Pages |
| `.github/workflows/pages.yml` | Deploy `prod` to GitHub Pages |

© Rariti.
