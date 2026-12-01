const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const ZIP_PATH = path.join(ROOT, 'Muth-Monsters-PWA.zip');
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

function parseNameAndKhubi(stem) {
  const delimiters = ['__', '--', ' - '];
  for (const sep of delimiters) {
    const idx = stem.indexOf(sep);
    if (idx !== -1) {
      return {
        name: stem.slice(0, idx).trim() || stem,
        khubi: stem.slice(idx + sep.length).trim() || 'Special Fighter',
      };
    }
  }
  const parenMatch = stem.match(/^(.+?)\s*\((.+)\)$/);
  if (parenMatch) {
    return {
      name: parenMatch[1].trim(),
      khubi: parenMatch[2].trim(),
    };
  }
  return {
    name: stem.trim(),
    khubi: 'Endless Stick Fighter',
  };
}

function scanCharacters(charsDir) {
  if (!fs.existsSync(charsDir)) return [];
  const entries = fs.readdirSync(charsDir, { withFileTypes: true });
  const list = [];

  for (const entry of entries) {
    if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!IMAGE_EXTS.has(ext)) continue;
      const stem = path.basename(entry.name, ext);
      if (stem.endsWith('_fire') || stem.endsWith('_crying')) continue;
      const { name, khubi } = parseNameAndKhubi(stem);
      list.push({
        id: stem,
        name,
        khubi,
        image: `./characters/${encodeURIComponent(entry.name)}`,
      });
    } else if (entry.isDirectory()) {
      const subDir = path.join(charsDir, entry.name);
      const subFiles = fs.readdirSync(subDir, { withFileTypes: true });
      for (const sf of subFiles) {
        if (!sf.isFile()) continue;
        const ext = path.extname(sf.name).toLowerCase();
        if (!IMAGE_EXTS.has(ext)) continue;
        const khubiStem = path.basename(sf.name, ext);
        list.push({
          id: `${entry.name}/${khubiStem}`,
          name: entry.name.trim(),
          khubi: khubiStem.trim() || 'Special Fighter',
          image: `./characters/${encodeURIComponent(entry.name)}/${encodeURIComponent(sf.name)}`,
        });
      }
    }
  }
  return list;
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function walkRelativeUrls(dir, baseDir = dir) {
  const urls = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      urls.push(...walkRelativeUrls(full, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep);
      const encoded = rel.map((seg) => encodeURIComponent(seg)).join('/');
      urls.push(`./${encoded}`);
    }
  }
  return urls;
}

function buildDist() {
  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST, { recursive: true });

  // Copy static assets & source modules
  for (const dirName of ['assets', 'characters', 'css', 'js', 'sounds']) {
    copyDir(path.join(ROOT, dirName), path.join(DIST, dirName));
  }
  fs.copyFileSync(path.join(ROOT, 'manifest.json'), path.join(DIST, 'manifest.json'));

  // Generate static character manifest so no Node API is required
  const characters = scanCharacters(path.join(ROOT, 'characters'));
  fs.mkdirSync(path.join(DIST, 'characters'), { recursive: true });
  fs.writeFileSync(
    path.join(DIST, 'characters', 'manifest.json'),
    JSON.stringify({ characters }, null, 2),
    'utf8'
  );

  // Inject static export flag and Service Worker registration into dist/index.html
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const staticScripts = `  <script>window.__MUTH_STATIC__ = true;</script>
  <script>
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  </script>
  <script type="module" src="./js/game.js"></script>`;
  html = html.replace('  <script type="module" src="./js/game.js"></script>', staticScripts);
  fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');

  // Collect precache URLs before creating sw.js
  const precacheUrls = Array.from(
    new Set(['./', './index.html', ...walkRelativeUrls(DIST)])
  ).sort();

  const cacheVersion = `muth-monsters-${Date.now()}`;
  const swSource = `const CACHE_NAME = ${JSON.stringify(cacheVersion)};
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    // External assets (e.g. Google Fonts): network-first, fallback to cache if offline
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Same-origin: cache-first with ignoreSearch so ?t=... busts don't break offline
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
`;
  fs.writeFileSync(path.join(DIST, 'sw.js'), swSource, 'utf8');

  // Build portable ZIP archive from dist/*
  if (fs.existsSync(ZIP_PATH)) {
    fs.unlinkSync(ZIP_PATH);
  }
  execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path "${DIST}\\*" -DestinationPath "${ZIP_PATH}" -Force`,
    ],
    { stdio: 'inherit' }
  );

  const zipSizeMB = (fs.statSync(ZIP_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`Exported ${characters.length} characters and ${precacheUrls.length} cached files.`);
  console.log(`Static folder: ${DIST}`);
  console.log(`ZIP archive:   ${ZIP_PATH} (${zipSizeMB} MB)`);
}

buildDist();
