import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const VIRTUAL_MODULE_ID = 'virtual:magical-assets';
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_MODULE_ID;
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function discoverAssets(rootDir) {
  const assetsDir = path.resolve(rootDir, 'public', 'assets');
  const flowerPath = path.join(assetsDir, 'flower.png');
  const flowerUrl = fs.existsSync(flowerPath) ? '/assets/flower.png' : null;

  const framesDir = path.join(assetsDir, 'frames');
  let frameUrls = [];
  if (fs.existsSync(framesDir)) {
    frameUrls = fs
      .readdirSync(framesDir)
      .filter((name) => IMAGE_EXTENSIONS.has(path.extname(name).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => `/assets/frames/${name}`);
  }

  return { flowerUrl, frameUrls };
}

function magicalAssetsPlugin() {
  let rootDir = process.cwd();
  return {
    name: 'magical-assets',
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID;
      }
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const assets = discoverAssets(rootDir);
        return `export const discoveredAssets = ${JSON.stringify(assets)};`;
      }
      return null;
    }
  };
}

export default defineConfig({
  plugins: [magicalAssetsPlugin()],
  server: {
    host: '127.0.0.1',
    port: Number(process.env.PORT) || 8080,
    strictPort: true
  },
  build: {
    target: 'es2020',
    sourcemap: false
  }
});
