# Hosting

The authenticated application uses two Render web services and a PostgreSQL database. The web service runs Next.js. The worker consumes durable jobs and exposes its health and authenticated wake endpoints. Both run Node 24.22.1. Their configured release commit must match the commit Render checks out. [Build](render/build.mjs) · [Start](render/start.mjs)

The build command on the existing services enters through `docs/evidence/demo-readiness-2026-11-14/hosted/build.mjs`. The start command enters through `deployment/finals/demo-release/start.mjs`. These short compatibility modules import the implementation under `deployment/render/`.

The Vercel viewer is a separate build containing the public payment records and video. Its generated `/login` entry forwards visitors to the authenticated Render application. The package allowlist excludes the private API, session form, database and payment worker. Run `node scripts/package-public-viewer.mjs` to create its source directory, then build the web workspace there. Use `apps/web` as the Vercel project root. [Public package](../scripts/package-public-viewer.mjs) · [Vercel build settings](../apps/web/vercel.json)

The earlier authenticated preview uses its own pinned revision. Its historical build manifest and one-time provisioning scripts are available at the deployed revision. [Preview deployment source](https://github.com/slvdrvncntjvr/AegisPay/tree/7411e9d1f7eba0e947f6b72d90523f9f5ca75985/deployment/finals/preview)
