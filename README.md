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

## Structure

| File | Purpose |
| ---- | ------- |
| `index.html` | All markup, including the inline SVG mark used by Tally |
| `styles.css` | Brand tokens, layout, boot/idle animations, responsive rules |
| `script.js`  | Bar spring physics, eye tracking, payment pulses, mini-ledger, confetti, terminal typing |
| `favicon.svg` | Squircle app icon (citrus mark on ink) |

© Rariti.
