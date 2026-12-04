import { readdir, readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  }));
  return groups.flat();
}

for (const directory of ['dist/client', 'dist/server']) {
  let total = 0;
  let compressed = 0;
  const entries = await files(directory);
  for (const path of entries.sort()) {
    const bytes = await readFile(path);
    const gzip = gzipSync(bytes).length;
    total += bytes.length;
    compressed += gzip;
    console.log(`${path}  ${bytes.length} bytes  ${gzip} gzip`);
  }
  console.log(`${directory} total  ${total} bytes  ${compressed} gzip`);
}
