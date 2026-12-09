import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile, rename, rm } from 'node:fs/promises';
import { URL } from 'node:url';

const source = new URL('../docs/submission/AegisPay-finals-backup.mp4', import.meta.url);
const directory = new URL('../apps/web/public/media/', import.meta.url);
const target = new URL('aegispay-finals.mp4', directory);
await mkdir(directory, { recursive: true });
const existing = await readFile(target).catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
if (!existing || !existing.equals(await readFile(source))) {
  const temporary = new URL(`recording-${randomUUID()}.tmp`, directory);
  try {
    await copyFile(source, temporary);
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
}
