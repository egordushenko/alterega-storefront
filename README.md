# Alterega Storefront — Frontend Showcase

Live site: [https://alterega.ru](https://alterega.ru)

Frontend-only showcase. Backend, payments, licensing, and analytics are intentionally not included.

This repository contains the presentation frontend of the real commercial Alterega storefront. It keeps the multilingual landing page, product catalog, product modals, motion system, Three.js hero scene, and locale-aware SEO surface for a portfolio-friendly public codebase.

The checkout, delivery, provider integrations, analytics, private infrastructure, and operational documents are outside this repository. Purchase, support, review, and download actions are represented by local showcase placeholders only.

## Features

- Next.js App Router storefront surface.
- React 19 client islands for product modals, language switching, motion, and 3D visuals.
- `ru`, `en`, and `de` locale routing with `next-intl`.
- Product catalog, filters, modals, term selectors, and disabled checkout placeholders.
- Framer Motion transitions and a Three.js / React Three Fiber hero block.
- Locale-aware metadata, sitemap, and robots configuration.

## Tech Stack

- Next.js 16
- React 19
- TypeScript 5.9
- Tailwind CSS v4
- Framer Motion
- Three.js, React Three Fiber, Drei
- next-intl

## Run Locally

Local runs are optional and only for inspecting or modifying this showcase.

```bash
npm install
npm run dev
npm run build
```

The live site remains [https://alterega.ru](https://alterega.ru). This repository is only a local-run showcase.

## Component Map

```mermaid
flowchart TB
    App[App Router pages] --> Intl[next-intl routing]
    App --> Shell[SiteChrome]
    App --> Landing[Landing sections]
    Landing --> Hero[IntroHero]
    Landing --> Scripts[ScriptsShowcaseSection]
    Landing --> Reviews[ReviewsSection]
    Landing --> Catalog[CatalogSection]
    Catalog --> ProductModal[ProductModalProvider and ProductModal]
    ProductModal --> LocalPlaceholders[Local showcase placeholders]
    Hero --> Motion[Framer Motion]
    Hero --> Three[Three.js / R3F]
```

## License

This repository is source-available for portfolio review only. It is not open source.

See [LICENSE](./LICENSE).
