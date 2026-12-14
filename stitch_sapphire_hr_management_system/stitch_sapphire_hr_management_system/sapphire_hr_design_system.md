---
name: "Sapphire HR Design System"
description: "Crisp, high-trust enterprise HR and employee management system for Sapphire Technologies, anchored in deep sapphire blue and clean neutral surfaces."
---

## Overview

Sapphire HR is designed for Sapphire Technologies' internal workforce and HR administrators. The interface balances structured, data-dense clarity with approachable warmth—evoking competence, precision, and transparency across employee profiles, geo-fenced attendance, leave policies, and company events.

The design style is **Corporate / Modern**, pairing tonal surface layering (`surface-container-low` canvas with crisp `surface-container-lowest` white cards) and subtle hairline outlines rather than heavy drop shadows. Role-based access control (RBAC) is built into the architecture: HR Admins and Employees share the exact same shell and screens, with admin-only policy controls and navigation items cleanly hidden for standard employees.

## Colors

The palette is anchored in Sapphire Technologies' brand blue (`#0B2CA8`) and derived into a contrast-compliant light-first Material 3 token set. Cool slate-tinted neutral surfaces keep dense employee records, attendance logs, and policy tables comfortable to scan, while semantic status tokens (`success`, `warning`, `error`, `info`) communicate attendance verification, leave approval states, and policy alerts—always paired with icons and text labels.

```yaml
colors:
  brand-sapphire: "#0B2CA8"
  success: "#137333"
  on-success: "#FFFFFF"
  success-container: "#E6F4EA"
  on-success-container: "#0D5224"
  warning: "#B06000"
  on-warning: "#FFFFFF"
  warning-container: "#FEF7E0"
  on-warning-container: "#7A4100"
  info: "#1967D2"
  on-info: "#FFFFFF"
  info-container: "#E8F0FE"
  on-info-container: "#104A9E"
  light:
    primary: "#001978"
    on-primary: "#FFFFFF"
    primary-container: "#0B2CA8"
    on-primary-container: "#FFFFFF"
    secondary: "#545B8A"
    on-secondary: "#FFFFFF"
    secondary-container: "#DEE0FF"
    on-secondary-container: "#252D58"
    tertiary: "#510E00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#781900"
    on-tertiary-container: "#FFDBD2"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F4F2FD"
    on-background: "#1A1B22"
    surface: "#F4F2FD"
    surface-dim: "#DAD9E3"
    surface-bright: "#FBF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8F7FC"
    surface-container: "#EEEDF7"
    surface-container-high: "#E9E7F1"
    surface-container-highest: "#E3E1EC"
    on-surface: "#1A1B22"
    surface-variant: "#E1E1F2"
    on-surface-variant: "#444654"
    outline: "#757685"
    outline-variant: "#C5C5D6"
    inverse-surface: "#2F3038"
    inverse-on-surface: "#F1EFFA"
    inverse-primary: "#BAC3FF"
  dark:
    primary: "#BAC3FF"
    on-primary: "#00208E"
    primary-container: "#0B2CA8"
    on-primary-container: "#FFFFFF"
    secondary: "#BCC3F8"
    on-secondary: "#252D58"
    secondary-container: "#3E4673"
    on-secondary-container: "#DEE0FF"
    tertiary: "#FFB4A2"
    on-tertiary: "#611200"
    tertiary-container: "#781900"
    on-tertiary-container: "#FFDBD2"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#12131A"
    on-background: "#E3E1EC"
    surface: "#12131A"
    surface-dim: "#12131A"
    surface-bright: "#383941"
    surface-container-lowest: "#0D0E15"
    surface-container-low: "#1A1B22"
    surface-container: "#1E1F27"
    surface-container-high: "#292931"
    surface-container-highest: "#34343C"
    on-surface: "#E3E1EC"
    surface-variant: "#444654"
    on-surface-variant: "#C5C5D6"
    outline: "#8F909F"
    outline-variant: "#444654"
    inverse-surface: "#E3E1EC"
    inverse-on-surface: "#2F3038"
    inverse-primary: "#3A52CA"
```

## Typography

**Afacad Flux** is used for display and section headings, bringing geometric clarity to page titles and metric callouts. **Instrument Sans** handles all body copy, form labels, and table cells for high legibility at small sizes. **Source Code Pro** is reserved for employee codes, GPS coordinates, geofence radii, and timestamps (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Afacad Flux"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Afacad Flux"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop web application uses a fixed 240px left navigation rail paired with a fluid main workspace (max-width 1440px, 24px outer padding, 16px–24px grid gutters). Multi-column detail views—such as the Employee Profile—follow a structured 12-column CSS grid. All spacing follows a strict 4px/8px base rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface layering** and **low-contrast hairline outlines** (`outline-variant` at 1px) rather than heavy shadows. The page canvas sits on `surface` (`#F4F2FD`), primary cards sit on `surface-container-lowest` (`#FFFFFF`) with subtle `1px` borders, and nested summary panels or table headers use `surface-container-low` (`#F8F7FC`) or `surface-container` (`#EEEDF7`).

## Shapes

Corners are crisp and structured: `rounded-md` (12px) for primary cards and panels, `rounded-DEFAULT` (8px) for buttons, inputs, and interactive tabs, `rounded-sm` (4px) for compact status tags, and `rounded-full` for avatars and pill badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and functional. Interactive state changes (hover, tab switch, role toggle) resolve in 120ms with `ease-out`. Drawers, modals, and panel reveals decelerate over 220ms. Nothing loops or animates purely for decoration, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, factual, and supportive. Avoid corporate buzzwords.
- **Capitalisation:** Sentence case for headings, field labels, and table headers; Title Case only for proper nouns (Sapphire Technologies, department names) and primary navigation items.
- **Button Labels:** Action-oriented verb + noun (`Register Employee`, `Check In Now`, `Request Leave`, `Save Policy`).
- **Numbers & Dates:** Use `tabular-nums` for all dates (`DD/MM/YYYY`), times (`09:04 AM`), leave balances, and geofence coordinates (`31.5204° N, 74.3587° E · 150m radius`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
