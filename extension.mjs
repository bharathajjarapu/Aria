import { copyFile, writeFile } from 'node:fs/promises'
import { build } from 'astro'
import manifest from './chrome/manifest.json' with { type: 'json' }

const firefox = process.argv[2] === 'firefox'
const folder = firefox ? 'firefox/' : 'extension/'

await build({
  mode: 'extension',
  publicDir: './chrome',
  outDir: folder,
  build: { assets: 'assets' },
})

for (const file of ['favicon.svg', 'OFL.txt']) {
  await copyFile('public/' + file, folder + file)
}

if (firefox) {
  const gecko = {
    id: 'aria@bharathajjarapu.github.io',
    strict_min_version: '140.0',
    data_collection_permissions: { required: ['none'], optional: ['searchTerms'] },
  }
  const { minimum_chrome_version, key, ...base } = manifest
  const gecko_android = { strict_min_version: '142.0' }
  const addon = { ...base, browser_specific_settings: { gecko, gecko_android } }
  await writeFile(folder + 'manifest.json', JSON.stringify(addon, null, 2) + '\n')
}
