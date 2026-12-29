# FileSure CIN & LLPIN Checker

A small, frontend-only React and TypeScript app for checking the structure of Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).

## What it does

- Checks one identifier per line, including mixed CIN and LLPIN lists.
- Normalizes case and whitespace, skips blank lines, and marks duplicate entries.
- Decodes the fields encoded in a structurally valid CIN: listing status, industry code, state, incorporation year, company type, and registration number.
- Checks LLPIN structure separately. LLPINs do not encode those CIN fields.
- Copies results and exports them as CSV.

This is a local format checker. It does not query MCA, confirm that an identifier is registered, or provide a company’s current registry information.

## Requirements

- Node.js 22.6 or later (the test command uses Node’s built-in TypeScript stripping support)
- npm

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Tests and production build

```sh
npm test
npm run build
npm run preview
```

The production output is written to `dist/`.

## Deploy to Vercel

This Vite app uses Vercel’s standard Vite detection. No `vercel.json` or environment variables are required. After pushing the repository to GitHub, import it in Vercel and deploy with the detected Vite settings. The build command is `npm run build` and the output directory is `dist`.
