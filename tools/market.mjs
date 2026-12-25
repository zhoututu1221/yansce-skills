// Both release repositories use this same validator. Never run code from a submission.
import { readFile, readdir, mkdir, writeFile, cp, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  describePackage,
  normalizeFile,
  catalogSchema,
  filePath,
} from '../src/lib/market-format.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2] || 'check';
if (!['build', 'check', 'pack'].includes(mode)) throw new Error('Use build, check or pack');
const standalone = await readFile(join(root, 'market-kind'), 'utf8').then(
  (v) => v.trim(),
  () => null,
);

function checkEsmSyntax(code, file) {
  const result = spawnSync(process.execPath, ['--input-type=module', '--check'], {
    input: code,
    encoding: 'utf8',
    timeout: 5000,
  });
  if (result.status !== 0) {
    throw new Error(file + ' 语法错误: ' + (result.error?.message || result.stderr));
  }
}

async function collect(dir, prefix = '', result = {}) {
  for (const file of await readdir(dir, { withFileTypes: true })) {
    const path = prefix + file.name;
    filePath.parse(path);
    if (file.isDirectory()) await collect(join(dir, file.name), path + '/', result);
    else if (file.isFile()) {
      if (!/\.(m?js|svg|css|d\.ts|md|json|txt|csv|ya?ml)$/i.test(path))
        throw new Error('Unsupported file ' + path);
      result[path] = normalizeFile(
        new TextDecoder('utf-8', { fatal: true }).decode(await readFile(join(dir, file.name))),
      );
    } else throw new Error('Links are not allowed: ' + path);
  }
  return result;
}

async function build(kind, dir) {
  const entries = [];
  const providers = new Set();
  for (const channel of ['official', 'community']) {
    const folders = await readdir(join(dir, channel), { withFileTypes: true });
    for (const folder of folders.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (folder.isFile() && folder.name === 'README.md') continue;
      if (!folder.isDirectory()) throw new Error('Invalid package folder: ' + folder.name);
      const files = await collect(join(dir, channel, folder.name));
      try {
        const entry = await describePackage(kind, channel, files);
        if (entry.id !== folder.name || !entry.author || !entry.description)
          throw new Error('ID must match folder. Missing author/description?');
        for (const preset of entry.presets) {
          if (providers.has(preset.id)) throw new Error('Conflicting provider preset ' + preset.id);
          providers.add(preset.id);
        }
        if (entry.main) checkEsmSyntax(files[entry.main], entry.main);
        entries.push(entry);
      } catch (error) {
        console.error('Invalid package: ' + kind + '/' + channel + '/' + folder.name);
        throw error;
      }
    }
  }
  const catalog = catalogSchema.parse({ schemaVersion: 1, kind, entries });
  const target = join(dir, 'catalog.json');
  const serialized = JSON.stringify(catalog, null, 2) + '\n';
  if (mode === 'build') await writeFile(target, serialized);
  else if (normalizeFile(await readFile(target, 'utf8')) !== serialized)
    throw new Error('Catalog is stale. Regenerate it with node tools/market.mjs build');
  console.log(kind + ': ' + entries.length + ' packages / ' + providers.size + ' presets verified');
}

for (const kind of standalone ? [standalone] : ['plugins', 'skills']) {
  const dir = standalone ? root : join(root, 'marketplace', kind);
  await build(kind, dir);
  if (mode !== 'pack' || standalone) continue;
  const dist = join(root, 'releases', 'markets', 'yansce-' + kind);
  if (
    await access(join(dist, '.git')).then(
      () => true,
      () => false,
    )
  )
    throw new Error('Refusing to overwrite a checkout at ' + dist);
  await mkdir(dist, { recursive: true });
  for (const file of ['official', 'community', 'catalog.json', 'templates', 'README.md'])
    await cp(join(dir, file), join(dist, file), { recursive: true });
  for (const path of ['tools/market.mjs', 'src/lib/market-format.ts'])
    await cp(join(root, path), join(dist, path));
  await cp(join(root, 'marketplace', 'validate.yml'), join(dist, '.github/workflows/validate.yml'));
  await writeFile(join(dist, 'market-kind'), kind + '\n');
  await writeFile(join(dist, '.gitattributes'), '* text=auto eol=lf\n');
  await writeFile(join(dist, '.gitignore'), 'node_modules/\n');
  const {
    dependencies: { yaml, zod },
  } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  await writeFile(
    join(dist, 'package.json'),
    JSON.stringify(
      {
        name: 'yansce-' + kind,
        private: true,
        type: 'module',
        scripts: {
          build: 'node tools/market.mjs build',
          test: 'node tools/market.mjs check',
        },
        dependencies: { yaml, zod },
      },
      null,
      2,
    ) + '\n',
  );
  await build(kind, dist);
  console.log('Ready: ' + dist);
}
