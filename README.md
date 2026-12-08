# EpicProducts

A clean, zero-login storefront template for showcasing and selling original inventions, hardware prototypes, and product concepts. Designed as a static site for GitHub Pages with no build step or backend dependencies.

## Features

- **Zero-Login Architecture**: No accounts, sign-ups, or authentication walls.
- **Skeletal Concept Slots**: Pre-wired `Featured Slot // 00` and `Invention Slot 01`–`06` with custom wireframe SVG schematics.
- **Interactive Catalog**: Category filter pills (`All Slots`, `Hardware`, `Everyday Carry`, `Desk & Studio`, `Software`) and live search.
- **Quick-View Modal**: Click `Inspect` or any card schematic to inspect placeholder specs (`Stage`, `Category`, `Materials / Stack`, `Est. Price`).
- **Shopping Bag Drawer**: Client-side preview drawer with quantity controls and live subtotal, ready to connect to Stripe, Shopify Buy Buttons, or Gumroad when launching.
- **Keyboard & Mobile Ready**: `Escape` closes active modals, drawers, and mobile menus; responsive layout for desktop, tablet, and mobile.

## Project Structure

```text
EpicProducts/
├── index.html   # Semantic layout, hero, pipeline strip, modal & bag drawer markup
├── styles.css   # Industrial hardware-lab theme tokens, dot-grid canvas, responsive styles
├── main.js      # Concept slot data (PRODUCT_SLOTS), SVG schematics, filters, modal & bag state
└── README.md    # Template documentation
```

## How to Populate With Real Inventions

1. **Edit `main.js`**:
   - Update `FEATURED_SLOT` to showcase your primary flagship invention.
   - Replace entries in `PRODUCT_SLOTS` with your real product names, categories, stages (`Concept`, `Prototype`, `In Queue`), materials/tech stack, numeric `price` + `priceLabel`, and descriptions.
   - Replace `buildSchematicSvg(slot)` (or swap it for `<img>` renders) when real CAD/product photography is ready.
2. **Edit `index.html`**:
   - Update the hero headline, description, and featured SVG card if needed.
   - Update `About` copy or footer links as your catalog grows.
3. **Connect Checkout (Optional)**:
   - Wire the bag drawer or modal actions to Stripe Payment Links, Gumroad overlays, or Shopify Buy Buttons when an invention moves to `Limited Drop`.

## Preview Locally

Open `index.html` directly in a browser, or run any static file server from the repository root:

```bash
python -m http.server 8080
```

## GitHub Pages Deployment

Serve directly from the `main` branch root (`/`). No build step is required.

- Repository: <https://github.com/YaBoiPolygon/EpicProducts>
- Portal: <https://yaboipolygon.github.io/Portal/>
