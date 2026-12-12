<!--
Sync Impact Report
- Version: template -> 1.0.0 (initial ratification)
- Principles added: I Single File, Zero Runtime Dependencies; II Offline-First PWA;
  III Untrusted Input Is Hostile; IV Mobile-First and Accessible;
  V Private and Local by Default; VI Tested Behavior
- Sections added: Development Workflow, Governance
- Templates: plan/spec/tasks templates are generic and need no changes
- Follow-ups: none
-->

# V60 Brew Guide Constitution

## Core Principles

### I. Single File, Zero Runtime Dependencies

The app MUST remain a static site whose entire UI lives in `index.html` with
inline CSS and JavaScript, served as-is with no build step, bundler, framework
or backend. The only other runtime files are `sw.js`, `manifest.json` and
static assets such as `icons/`. No third-party JavaScript may be loaded. The
Inter stylesheet from Google Fonts is the only external resource; any new
external origin MUST be justified in the plan and degrade gracefully when
unreachable. Development tooling (jest, Playwright, html-validate, axe-core)
stays in `devDependencies` and never ships to the browser.

### II. Offline-First PWA

The guide MUST stay fully usable offline once cached, and every feature that
reaches the network MUST fall back cleanly when the request fails. Caching
follows the strategy in `ARCHITECTURE.md`: network-first for navigation/HTML
and `manifest.json`, stale-while-revalidate for same-origin static assets,
cache-first for Google Fonts, network-only for everything else. `CACHE_NAME`
in `sw.js` is a cache-schema version: bump it only when cache keys, buckets or
the caching model change, never for ordinary asset updates. Changes to `sw.js`
MUST keep the PWA contract tests passing.

### III. Untrusted Input Is Hostile (NON-NEGOTIABLE)

URL query parameters, `localStorage` contents and any fetched data are
untrusted. Code MUST parse them defensively, validate numbers against the
app's real ranges (for example the 1:14 to 1:18 ratio and the 100 to 500 g
brew range), ignore malformed values and fall back to normal behavior instead
of failing. Untrusted text MUST reach the DOM via `textContent` or equivalent
DOM APIs; it MUST NOT be interpolated into `innerHTML` unless passed through
`escapeHtml`. Outbound links built from app state MUST encode every value with
`URLSearchParams` or `encodeURIComponent`. Malformed stored data MUST NOT stop
the app from starting.

### IV. Mobile-First and Accessible

The guide is used on a phone next to a kettle. Layouts MUST work at narrow
widths (including the 480 px breakpoint) with touch-sized controls, and MUST
be operable by keyboard and screen reader: semantic HTML, labelled controls,
visible focus, sufficient contrast and announced status changes. New UI MUST
match the existing visual language and CSS custom properties, and MUST pass
the axe accessibility tests.

### V. Private and Local by Default

The app collects nothing: no analytics, tracking, cookies or accounts.
History, favorites and preferences stay in this browser's local storage and do
not sync. Integrations with other sites MUST be user-initiated (a link the
user follows or data the app reads), MUST NOT send brew data anywhere without
an explicit user action, and MUST NOT require the other site to be available.

### VI. Tested Behavior

Every behavior change MUST come with focused tests in the existing suites:
`tests/unit` (Jest + JSDOM) for logic, `tests/html-validation` for markup,
`tests/accessibility` for axe checks, `tests/pwa` for service-worker and iOS
PWA contracts, and `tests/e2e` (Playwright, WebKit iPhone preset) for brewing
journeys. `npm run test:unit`, `test:html`, `test:a11y` and `test:e2e` MUST
pass before merge, as they do in the Pages workflow.

## Development Workflow

- Follow the GitHub Spec Kit flow: constitution, specify, clarify, plan,
  tasks, analyze, implement. Each feature keeps its `specs/NNN-*` artifacts in
  the pull request that implements it.
- Pull request titles follow Conventional Commits; PRs are squash-merged and
  each links an issue.
- Tooling is pinned in `.mise.toml` and `package.json` and kept current by
  Renovate. Lint runs through the shared `DevSecNinja/.github` lint workflow.
- Update `README.md` and `ARCHITECTURE.md` in the same PR as the behavior they
  describe.

## Governance

This constitution supersedes ad-hoc practice. Amendments are made by pull
request that updates this file, explains the rationale and bumps the version
using semantic versioning. Relaxing Principle I, II or III requires explicit
maintainer approval and a written impact assessment in the PR. Every plan and
review MUST check compliance with these principles.

**Version**: 1.0.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-12
