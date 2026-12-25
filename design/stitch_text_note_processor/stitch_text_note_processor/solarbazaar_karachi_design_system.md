---
name: "SolarBazaar Karachi"
description: "High-trust fintech and solar marketplace design system for certified residential and commercial solar power plants in Karachi, Pakistan."
---

## Overview

SolarBazaar Karachi is a high-trust fintech and marketplace web application built for homeowners, commercial facility managers, certified solar EPCs, and platform administrators in Karachi, Pakistan. The interface pairs the clarity of modern fintech with the transparency of a regulated escrow marketplace.

The design style is **Corporate / Modern** with crisp white (`#FFFFFF`) card surfaces resting on a cool off-white (`#F8FAFC`) canvas, deep slate navy (`#0F172A`) headings, solar amber (`#F59E0B`) primary calls to action, and emerald trust accents (`#059669`) reserved strictly for PEC/AEDB certification and escrow protection signals.

## Colors

The palette anchors on Solar Amber (`#F59E0B`) for primary buyer actions, Deep Slate Navy (`#0F172A`) for high-contrast typography, and Emerald Trust (`#059669`) for verification and escrow milestones. Crisp white cards (`#FFFFFF`) sit on an off-white canvas (`#F8FAFC`) separated by subtle slate borders (`#E2E8F0`).

- **Primary (Solar Amber `#F59E0B`):** Used for primary marketplace and requirement-posting CTAs, paired with deep slate navy (`#0F172A`) text for crisp legibility.
- **Secondary (Emerald Trust `#059669` / `#006C4A`):** Reserved for PEC/AEDB Certified badges, Escrow Protected indicators, verified hardware serials, and escrow-release actions.
- **Error (`#DC2626`):** Reserved exclusively for theft/mismanagement freeze actions, open protection claims, and suspended seller states.

```yaml
colors:
  solar-amber: "#F59E0B"
  solar-amber-hover: "#D97706"
  on-solar-amber: "#0F172A"
  emerald-trust: "#059669"
  slate-border: "#E2E8F0"
  light:
    primary: "#F59E0B"
    on-primary: "#0F172A"
    primary-container: "#FFEEDE"
    on-primary-container: "#472A00"
    secondary: "#006C4A"
    on-secondary: "#FFFFFF"
    secondary-container: "#ECFDF5"
    on-secondary-container: "#005137"
    surface: "#F8FAFC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#E2E8F0"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    outline: "#94A3B8"
    outline-variant: "#E2E8F0"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEF2F2"
    on-error-container: "#93000B"
```

## Typography

The typography system pairs **Plus Jakarta Sans** for geometric, authoritative display and section headings with **Inter** for dense marketplace specs, forms, and financial breakdowns. **JetBrains Mono** is used for order IDs, CNIC digits, PEC/AEDB license numbers, and inverter/panel serial numbers. All PKR currency figures and metrics use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop-first responsive grid with a `1280px` max-width container centered on the `#F8FAFC` canvas, `24px` outer page padding (`32px` on wide viewports), and `24px` grid gutters. A strict `4px`/`8px` spatial scale governs all component padding and section rhythm. Multi-column desktop grids (such as the 3-column marketplace grid or 40/60 requirements split) collapse cleanly to single-column stacks on smaller viewports.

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

Hierarchy relies on **tonal surface contrast** and **crisp 1px slate borders (`#E2E8F0`)** rather than heavy drop shadows. Primary cards sit in crisp `#FFFFFF` over the `#F8FAFC` canvas with a subtle 1px border and minimal ambient shadow (`0 1px 2px rgba(15, 23, 42, 0.04)`) on interactive cards. Sticky top navigation uses a solid `#FFFFFF` surface with a bottom `1px` border (`#E2E8F0`) and no backdrop blur.

## Shapes

Cards and primary containers use `rounded-xl` (`12px`) for a friendly yet structured fintech feel. Inputs, buttons, and filter controls use `rounded-lg` (`8px`), while trust badges and role switchers use `rounded-full` (`9999px`) pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and functional: button hover states, role switcher toggles, and filter selections respond within `120ms` using `ease-out`. Nothing loops or bounces, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, transparent, and trustworthy — written for Karachi homeowners and commercial buyers making high-value infrastructure purchases. No marketing fluff.
- **Capitalisation:** Title Case for navigation items, KPI labels, and primary CTA buttons; Sentence case for descriptions, proposals, and status messages.
- **Numbers & currency:** Always format prices as `PKR X,XXX,XXX` with comma separators and `tabular-nums`. Always display CNICs masked (`****-4821`) and fees explicitly (`+2.5% Buyer Protection Fee`).
- **Action labels:** Verb-led outcomes (`Order with Escrow Protection`, `Post Requirement to Certified Sellers`, `Accept Proposal & Fund Escrow`, `Confirm Handover & Release Final Payment`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
