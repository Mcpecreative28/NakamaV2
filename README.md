# Nakama

> Anime, donghua, manga, manhwa, manhua — and a community to enjoy them with.

Nakama is a media discovery, streaming, and reading platform that brings anime, donghua, manga, manhwa, and manhua into one place. It combines content discovery, video playback, comic reading, personal libraries, and community features in a localized application.

<p align="center">
  <a href="https://gitdiagram.com/mcpecreative28/nakamav2?utm_source=readme&utm_medium=badge">
    <img src="https://gitdiagram.com/diagram-badge.svg" alt="Explore the Nakama architecture" />
  </a>
</p>

---

## Project overview

The current application foundation includes:

- **Catalog:** 20 initial titles with programmatically generated covers, backdrops, and comic pages.
- **Homepage:** Featured spotlight, continue-watching row, popular titles by type, latest updates, top-rated titles, and genre collections.
- **Browse:** URL-persisted filters for type, genre, status, year, and sorting, with incremental loading.
- **Title details:** Metadata, ratings, episode and chapter navigation, local reviews, discussions, and information tabs.
- **Video player:** HLS playback with quality and speed controls, picture-in-picture, fullscreen, keyboard shortcuts, resume progress, and next-episode autoplay.
- **Comic reader:** Webtoon, single-page, double-page, and double-page RTL layouts, plus zoom, fit, brightness, preloading, marathon mode, and per-page progress.
- **Library:** Bookmarks and locally stored reading and watching progress.
- **Community:** Chat rooms with reactions, replies, message editing and deletion, mentions, guest identity, and rate limiting.
- **Localization:** Indonesian (/) and English (/en).
- **Artwork:** SVG-based cover, backdrop, and comic-page generation without bundled third-party artwork.

## Architecture

Nakama is organized into three main areas:

| Area | Responsibility |
| --- | --- |
| **Localized App** | Locale middleware, layouts, route pages, and locale provider |
| **Catalog & Playback** | Catalog data, title presentation, video player, comic reader, library, community UI, and browser-side state |
| **Artwork & Sources** | SVG artwork generation, artwork API routes, source adapters, and controlled external fetching |

### Architecture diagram

Generated from the repository by [GitDiagram](https://gitdiagram.com/mcpecreative28/nakamav2).

<p align="center">
  <a href="https://gitdiagram.com/mcpecreative28/nakamav2?utm_source=readme&utm_medium=picture">
    <img src="https://gitdiagram.com/mcpecreative28/nakamav2/diagram.png" alt="NakamaV2 architecture diagram" width="100%" />
  </a>
</p>

<p align="center">
  <sub>Select the diagram to open the interactive version on GitDiagram.</sub>
</p>

### Main application areas

**Localized App**
- Locale middleware and locale-aware layouts.
- Home, Browse, Title, Watch, and Reader routes.
- Library, Community, Chat Room, and Settings routes.
- Shared locale provider.

**Catalog & Playback**
- Title catalog, title cards, and hero spotlight.
- Continue-watching and library components.
- HLS video player and comic reader.
- Community chat and settings clients.
- Local browser state and date/time formatting utilities.

**Artwork & Sources**
- Anichin source adapter.
- Safe fetch utility.
- SVG artwork generator.
- Cover, backdrop, and comic-page API routes.

## Features

### Discovery and catalog

- Featured content and spotlight sections.
- Popular titles grouped by media type.
- Latest releases and top-rated collections.
- Genre-based discovery.
- Browse filters persisted in the URL.

### Video playback

The watch experience uses [hls.js](https://github.com/video-dev/hls.js/) for HLS playback.

- Stream quality selection.
- Playback speed adjustment.
- Picture-in-picture and fullscreen.
- Keyboard shortcuts.
- Resume playback progress.
- Automatic next-episode playback.

A public demo stream is used for playback testing: [Mux test streams](https://test-streams.mux.dev/).

### Comic reader

| Reading mode | Behavior |
| --- | --- |
| Webtoon | Continuous vertical reading |
| Single | One page at a time |
| Double | Two-page spread |
| Double RTL | Right-to-left two-page spread |

Reader controls include zoom, fit, brightness, three-page preloading, marathon reading mode, and per-page progress tracking.

### Community

The current chat implementation synchronizes browser sessions using BroadcastChannel and localStorage.

Available interactions include:
- Guest identity.
- Reactions and replies.
- Message editing and deletion within 15 minutes.
- Rate limiting.
- Mentions.
- Locale-aware interface.

This is browser-side synchronization; it is not persistent, server-backed real-time chat.

### Generated artwork

The initial catalog artwork is generated programmatically as SVG.

| Route | Purpose |
| --- | --- |
| /api/cover/[slug] | Generate a title cover |
| /api/backdrop/[slug] | Generate a title backdrop |
| /api/page/[slug]/[ch]/[page] | Generate a comic page |

## Source integration and request safety

The source layer separates provider-specific extraction from the application's content and playback interfaces.

### Safe fetch

The safeFetch utility is designed with the following controls:

- Host allowlisting.
- Private IP address blocking.
- Redirect limits.
- Request timeouts.
- Response body size limits.
- Token-bucket rate limiting.
- Semaphore-based concurrency control.
- Circuit breaker.
- Retry handling.

### Provider adapter

The initial provider integration is an Anichin adapter. It uses configurable source settings and an m3u8 extractor. Parser behavior is covered by unit tests.

## Localization

| Language | Route | Role |
| --- | --- | --- |
| Indonesian | / | Default locale |
| English | /en | English locale |

Locale routing is handled by middleware and a shared locale provider.

## Database foundation

The repository includes a Drizzle ORM schema foundation for application domains planned across Phase 1:

- Authentication.
- Social features.
- Administration.
- Audit records.

A schema definition does not necessarily mean that every related feature is already connected to persistent database operations.

## Technology

| Area | Technology |
| --- | --- |
| Framework | Next.js App Router |
| Language | TypeScript |
| Package manager | pnpm |
| Video playback | hls.js |
| Artwork | SVG |
| Database schema | Drizzle ORM |
| Localization | Middleware and shared locale provider |
| Browser-side chat synchronization | BroadcastChannel and localStorage |
| Deployment target | Vercel |

## Getting started

### Requirements

- Node.js
- pnpm
- Git

### Install

\`\`\`bash
git clone https://github.com/Mcpecreative28/NakamaV2.git
cd NakamaV2
pnpm install
\`\`\`

### Run locally

\`\`\`bash
pnpm dev
\`\`\`

Open http://localhost:3000.

## Deployment

Nakama is intended to be deployable on [Vercel](https://vercel.com/).

1. Import the GitHub repository into Vercel.
2. Use the repository's detected Next.js build settings.
3. Add the environment variables required by the application, if any.
4. Deploy and verify the localized routes and API endpoints.

Refer to the [Vercel documentation](https://vercel.com/docs) for platform-specific configuration.

## Repository layout

The following is a high-level map of the main source areas represented in the architecture:

\`\`\`text
src/
├── app/
│   ├── [locale]/
│   │   ├── browse/
│   │   ├── community/
│   │   │   └── [room]/
│   │   ├── library/
│   │   ├── read/
│   │   │   └── [slug]/[ch]/
│   │   ├── settings/
│   │   ├── title/
│   │   ├── watch/
│   │   │   └── [slug]/[ep]/
│   │   └── page.tsx
│   └── api/
│       ├── backdrop/
│       ├── cover/
│       └── page/
├── components/
├── data/
│   └── catalog.ts
├── lib/
│   ├── art.ts
│   ├── format.ts
│   ├── local.ts
│   └── sources/
│       ├── safe-fetch.ts
│       └── providers/
│           └── anichin.ts
└── middleware.ts
\`\`\`

This is an architectural overview, not an exhaustive file listing. See the repository for the complete source tree.

## Development status

Nakama is under active development. The current codebase combines implemented client-side experiences with foundations for future server-backed functionality.

Reviews, browser chat synchronization, bookmarks, and playback or reading progress currently rely on local browser-side behavior where described above. The initial catalog and generated artwork provide a foundation for expanding the content and provider layers.

## Links

- [Source repository](https://github.com/Mcpecreative28/NakamaV2)
- [Interactive architecture diagram](https://gitdiagram.com/mcpecreative28/nakamav2)
- [Vercel](https://vercel.com/)

---

<p align="center">
  <strong>Nakama</strong><br />
  <sub>One platform. Multiple worlds. One community.</sub>
</p>
