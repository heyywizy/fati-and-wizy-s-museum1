# OUR LOVE MUSEUM

A full-stack starter for a private, browser-based 3D memory museum. The project contains a React + TypeScript + React Three Fiber client and an Express + Socket.IO server.

## Features in this starter

- Museum creation dashboard with dedication fields, 6–45 image uploads, previews, reordering and removal.
- First uploaded image is treated as the centrepiece; remaining images are arranged through the gallery.
- Optional video and music uploads, with in-museum audio controls.
- Configurable question panel with a celebratory heart animation and a respectful No response.
- Navigable 3D gallery with keyboard movement, desktop pointer-lock look, touch-drag camera look and mobile movement buttons.
- Frame selection opens an enlarged photograph view.
- Private room IDs, JSON-backed museum records, uploaded media storage, up to four connected visitors, synchronized player positions and room chat through Socket.IO.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The API runs on `http://localhost:4000`.

## Deploy as one Render Web Service

The server serves the built frontend and API from the same origin. This avoids needing separate frontend/backend services and keeps Socket.IO on the same domain.

In Render, create a **Web Service** connected to the GitHub repository. Keep **Root Directory** blank (repository root), then use:

- Runtime: Node
- Build Command: `npm install --include=dev && npm run build`
- Start Command: `npm start`
- Health Check Path: `/api/health` (optional)
- Instance: Free for initial testing

Do not set `VITE_SERVER_URL` for this single-service deployment. In production the client automatically uses the current site origin. For local development it uses `http://localhost:4000`.

## Storage note for Render Free

The free web service filesystem is ephemeral. Museum JSON records and uploaded media are stored under `server/data` and `server/uploads`; they can be lost when the free service restarts, redeploys, or sleeps. For persistent use, attach a persistent disk and set `DATA_DIR` and `UPLOADS_DIR` to directories on that disk, or migrate the records/media to a managed database and object storage. Render persistent disks may require a paid plan. Do not treat this starter as durable private storage until that is configured.

## Scope and limitations

This is a working starter, not a production-verified release. The full character animation suite, consent-request workflow, sitting interaction, QR-code generation, advanced collision physics, adaptive graphics-quality profiling, image transcoding, and synchronized shared question state are not implemented. Position/chat multiplayer works when the service is deployed. The gallery uses boundary-based movement constraints rather than a full physics collision engine. Test on both phones before sharing the link.
