const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const CHARS_DIR = path.join(ROOT, 'characters');
const SOUNDS_DIR = path.join(ROOT, 'sounds');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
};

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

function scanCharacters() {
  if (!fs.existsSync(CHARS_DIR)) return [];
  const entries = fs.readdirSync(CHARS_DIR, { withFileTypes: true });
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
      // Subfolder style: characters/<CharacterName>/<Khubi>.png
      const subDir = path.join(CHARS_DIR, entry.name);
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

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/characters') {
    try {
      const characters = scanCharacters();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      return res.end(JSON.stringify({ characters }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ error: err.message, characters: [] }));
    }
  }

  if (urlPath === '/api/select-sounds') {
    try {
      const files = fs.existsSync(SOUNDS_DIR)
        ? fs.readdirSync(SOUNDS_DIR).filter((f) => /\.(mp3|wav|ogg)$/i.test(f))
        : [];
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      return res.end(JSON.stringify({ files }));
    } catch {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ files: [] }));
    }
  }

  const rel = decodeURIComponent(urlPath === '/' ? '/index.html' : urlPath);
  const full = path.normalize(path.join(ROOT, rel));
  if (!full.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(full, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`MasterCuter running at http://localhost:${PORT}`);
});
