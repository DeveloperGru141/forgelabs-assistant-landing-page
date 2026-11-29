# ForgeLabs Assistant Landing Page

Standalone, responsive landing page describing the ForgeLabs WhatsApp assistant, its capabilities, architecture, technology stack, and development milestones.

## Run locally

Requires Node.js 22.5 or later. There are no third-party runtime dependencies.

```sh
npm start
```

Then open `http://localhost:3000`. For file-watching during development, use `npm run dev`.

The server responds at `/health` for hosting-platform health checks. The landing page and assets are served from `public/`.

## Deploy separately

This folder is its own Git project. Connect it to a separate Git remote and deploy it as a Node web service with `npm install` as the build command and `npm start` as the start command. Set the hosting health-check path to `/health`.

## Photography

The three illustrative photos are by Vitaly Gariev on Unsplash. Their example chat messages are fictional; no private conversations are shown.
