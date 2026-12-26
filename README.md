# VISH AI — Public Demo

> **Sanitized demonstration only.** This repository contains UI and mock workflows for
> portfolio review. It has no live payment, customer, order, inventory, or Base44 backend
> connection. Do not enter real customer or payment data.

Mobile-first retail ordering demo built with React and Vite. The original private application
uses Base44; this public demo excludes backend integrations and credentials.

## Status

Private prototype. This repository is synced with the Base44 Builder — changes pushed here are reflected in Base44, and Base44 edits land here as commits by `base44-builder[bot]`. Do not rename this repository without checking Base44 sync first.

## Stack

- React 18 + Vite
- Tailwind CSS + Radix UI components
- React Router, TanStack Query, React Hook Form + Zod
- Base44 SDK (`@base44/sdk`) for backend/data
- Stripe JS for payments, Leaflet for maps, Recharts for charts

## Run locally

Prerequisites: Node.js

```bash
npm install
```

Create `.env.local` with your Base44 app values (never commit real values):

```
VITE_BASE44_APP_ID=your_app_id
VITE_BASE44_APP_BASE_URL=your_backend_url
```

```bash
npm run dev     # local development
npm run build   # production build
npm run lint    # lint
```

## Publish

Open [Base44](https://base44.com) and click **Publish**. Docs: https://docs.base44.com/Integrations/Using-GitHub

## Owner

Srinivasulu Duddu — Head of Information Systems, UAE retail group, Dubai.
