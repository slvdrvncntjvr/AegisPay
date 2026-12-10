import console from 'node:console';
import { copyFile, mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
await mkdir(dist, { recursive: true });
const output = await mkdtemp(join(dist, 'public-viewer-'));

// The public deployment has no sessions, protected reports, wallet or worker.
const files = [
  '.node-version', '.npmrc', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json',
  'apps/web/package.json', 'apps/server/package.json', 'packages/agent/package.json',
  'packages/shared/package.json', 'packages/shared/src/index.ts',
  'apps/web/next.config.ts', 'apps/web/tsconfig.json', 'apps/web/vercel.json',
  'apps/web/src/app/layout.tsx', 'apps/web/src/app/page.tsx', 'apps/web/src/app/console.tsx',
  'apps/web/src/components/purchase-page.tsx', 'apps/web/src/components/site-chrome.tsx',
  'apps/web/src/app/not-found.tsx', 'apps/web/src/app/proof/[scenario]/page.tsx',
  'apps/web/src/app/globals.css', 'apps/web/src/app/proof.css', 'apps/web/src/app/watch/page.tsx',
  'apps/web/src/app/media/aegispay-finals.en.vtt/route.ts', 'apps/web/src/lib/finals-recording.ts',
  'apps/web/src/app/api/health/route.ts', 'apps/web/src/runtime.ts',
  'apps/web/src/components/visual.tsx', 'apps/web/src/lib/public-proof.ts', 'apps/web/src/lib/proof-navigation.ts',
  'apps/web/public/icon.svg', 'apps/web/public/fonts/bricolage-grotesque.woff2',
  'apps/web/public/fonts/bricolage-latin.woff2',
  'apps/web/public/fonts/OFL-Bricolage-Grotesque.txt', 'apps/web/public/fonts/README.txt',
  'apps/web/public/media/aegispay-finals-poster.jpg', 'scripts/prepare-web-media.mjs',
  'docs/submission/AegisPay-finals-backup.mp4',
];
for (const file of files) {
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(root, file), target);
}
// Relative sign-in links stay on the full application. This public-only build
// forwards the same entry point to the account host without packaging its form.
const signIn = join(output, 'apps/web/src/app/login/page.tsx');
await mkdir(dirname(signIn), { recursive: true });
await writeFile(signIn, [
  "import { redirect } from 'next/navigation';",
  "export default function Login() { redirect('https://aegispay-finals-app.onrender.com/login'); }",
  '',
].join('\n'));
await writeFile(join(output, '.vercelignore'), [
  'node_modules', '**/node_modules', '**/.next', '.git', '.env*', '**/.env*', '.vercel',
  'apps/web/public/media/aegispay-finals.mp4', '',
].join('\n'));
console.log(output);
