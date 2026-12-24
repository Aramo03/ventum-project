# Ventum — the selvedge

## Baseline → acceptance checks

Inventory against `origin/dev` at `3db016e`, before editing. The running app and
its serializers take precedence over older wave briefs. Both Figma links in
the README were identified; the seat quota prevented fresh frame inspection.

- `/`: two stacked logo panels push Baby below the first mobile screen. Keep
  both destinations, category shortcuts and optional translated `hero` block.
  Put both entrances in reach without a carousel, intro or hover requirement.
- Shared chrome: keep `useShop`, store-scoped suggestions, `q`, `category`,
  section hashes, language persistence, account/cart access, newsletter and
  the two wholesale forms (Textile includes company in the message).
- `/textile`, `/baby`: retain SKU/name search, category aliases, retry,
  loading and no-match states. Stop repeating interactive products in moving
  slider clones. Use real catalog media; Baby's guide exists in translations
  but isn't mounted. Keep quick view, the custom slider and the grid.
- `/product/:sku`: preserve ordered photos, zoom, SKU/share, local save,
  optional sizes, guide, panels and editorial copy. The API exposes publication,
  not a stock count. Sizes aren't order variants. No invented colors or sizes.
- `/cart`: JWT, `cart-updated`, POST one, PATCH quantity, DELETE by encoded SKU.
  The server resets a second add to one. Keep `cart.total` and contact, address
  and terms validation. The only checkout fields are `language`, `payment`,
  `fulfillment`; delivery details are not persisted by this backend. The original
  UI forces cash. Django accepts card for delivery and forces cash for pickup.
  Preserve the HTML POST handoff and never accept card details.
- `/account`: keep token/Google services, registration, return path, logout,
  list/detail, cancellation and cash confirmation. The latter hides the order
  and removes matching cart items, not a payment. Profile/password handlers
  exist without rendered settings. Orders come in pages, not a flat array.
- `/checkout/success` and `/checkout/fail`: look up `?bill=`. Only the actual
  `paid` status on the corresponding order confirms payment. Keep `/404`,
  wildcard and `/design`. No new backend, schema, token store or payment URL.
- Existing problems seen in Edge: 390px Textile was 11,888px tall; repeated
  card reads, hidden offscreen sections, three rows of navigation, ineffective
  slider `onSelectStart`, remote type, and competing global/component rules.

## Direction and references

Use a seam as the point of contact between a deep pine, straight-edged
material study and a clay, curved portrait. A shared serif masthead, restrained
UI type, fine rules and the same reading grid carry into receipts and forms.
On small screens turn the seam horizontally. Focus, touch and reduced motion
must lead to the same places. Only images and details move at scroll boundaries;
no content depends on an observer firing.

- [ETRO Textile](https://www.awwwards.com/sites/etro-textile): a spare frame
  gives the moving material visual priority. Let a fabric crop lead into
  discovery without loading a 3D film.
- [Collage / Locomotive](https://www.awwwards.com/case-study-a-minimalistic-shopping-experience-for-the-art-of-collage.html):
  product-first menu and collection-specific type motion. Use typographic
  contrast at the entrance, not random letter movement in translated controls.
- [Moooi / Build in Amsterdam](https://www.awwwards.com/case-study-moooi-a-life-extraordinary.html):
  lighting differentiates rooms; transitions borrow shapes from objects.
  Translate a sewn edge into navigation, not hidden hotspots or forced delays.
- [Cowboy / BASIC/DEPT](https://www.basicagency.com/case-studies/cowboy):
  gallery framing shifts between whole product and detail; movement follows
  the subject. Use reversible zoom with honest images, not a simulated configurator.

## Materials

Editorial photography comes from this repository's `src/assets/product-details`
and `public/baby`. No editorial photo substitutes for a missing SKU image.
The seam and monogram are original vector work. Local WOFF2 subsets are
unmodified Fontsource variable releases: Cormorant Garamond, Noto Serif
Armenian and Noto Sans Armenian 5.3.1, Manrope 5.3.2. SIL OFL texts accompany
them in `public/fonts`. These are assets, not package dependencies.
