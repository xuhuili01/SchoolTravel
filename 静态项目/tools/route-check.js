/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const APP_JSON = path.join(PROJECT_ROOT, 'app.json');

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      // skip common noise
      if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'tools') continue;
      out.push(...walk(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function normalizeUrl(u) {
  if (!u) return null;
  const raw = String(u).trim();
  // ignore mini program special / plugin urls etc
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return null;
  if (/^wss?:\/\//i.test(raw)) return null;
  // strip query/hash
  const base = raw.split('?')[0].split('#')[0];
  return base;
}

function buildValidPages(app) {
  const valid = new Set();
  for (const p of app.pages || []) {
    valid.add('/' + p);
  }
  for (const sp of app.subpackages || app.subPackages || []) {
    const root = sp.root;
    for (const p of sp.pages || []) {
      valid.add('/' + path.posix.join(root, p));
    }
  }
  return valid;
}

function suggest(valid, base) {
  // if user wrote /pages/x/y but should be /package-xx/pages/x/y
  const suffix = base.replace(/^\//, '');
  const bySuffix = [];
  for (const v of valid) {
    if (v.replace(/^\//, '').endsWith(suffix)) bySuffix.push(v);
  }
  if (bySuffix.length === 1) return bySuffix[0];
  return null;
}

function extractRefs(text) {
  const refs = [];
  // wx.navigateTo({ url: '...' }) etc
  const urlProp = /url\s*:\s*(['"`])([^'"`]+)\1/g;
  let m;
  while ((m = urlProp.exec(text))) refs.push({ kind: 'url:', value: m[2] });

  // navigator url="..."
  const navUrl = /<navigator\b[^>]*\burl\s*=\s*(['"])([^'"]+)\1/gi;
  while ((m = navUrl.exec(text))) refs.push({ kind: '<navigator url>', value: m[2] });

  // share path: '/pages/...'
  const pathProp = /\bpath\s*:\s*(['"`])([^'"`]+)\1/g;
  while ((m = pathProp.exec(text))) refs.push({ kind: 'path:', value: m[2] });

  // app.json tabBar pagePath etc sometimes appear in other json
  const pagePathProp = /\bpagePath\s*"\s*:\s*"([^"]+)"/g;
  while ((m = pagePathProp.exec(text))) refs.push({ kind: 'pagePath:', value: m[1] });

  return refs;
}

function guessPageRouteFromFile(relFile) {
  // relFile uses forward slashes
  const m = relFile.match(/^(pages\/.+)\.(js|wxml)$/i);
  if (!m) return null;
  return '/' + m[1];
}

function resolveRelative(fromRoute, relUrl) {
  // fromRoute like "/pages/home/introduction/introduction"
  const baseDir = path.posix.dirname(fromRoute);
  const normalized = path.posix.normalize(path.posix.join(baseDir, relUrl));
  return normalized.startsWith('/') ? normalized : '/' + normalized;
}

function main() {
  const app = readJson(APP_JSON);
  const valid = buildValidPages(app);
  const tabBar = new Set(((app.tabBar && app.tabBar.list) || []).map(i => '/' + i.pagePath));

  const files = walk(PROJECT_ROOT).filter(p => /\.(js|wxml|json)$/i.test(p));
  const problems = [];

  for (const f of files) {
    const rel = path.relative(PROJECT_ROOT, f).replace(/\\/g, '/');
    const text = fs.readFileSync(f, 'utf8');
    const refs = extractRefs(text);
    const fromRoute = guessPageRouteFromFile(rel);
    for (const r of refs) {
      const base = normalizeUrl(r.value);
      if (!base) continue;
      let resolved = base;
      if (!base.startsWith('/')) {
        // try resolve relative when we know the page route
        if (!fromRoute) continue;
        resolved = resolveRelative(fromRoute, base);
      }
      // ignore external links
      if (resolved.startsWith('/__plugin') || resolved.startsWith('/plugin')) continue;

      if (!valid.has(resolved)) {
        problems.push({
          file: rel,
          kind: r.kind,
          value: r.value,
          base: resolved,
          suggestion: suggest(valid, resolved),
        });
      }
    }

    // special check: wx.switchTab target must be tabBar page
    if (fromRoute && /wx\.switchTab\s*\(/.test(text)) {
      const re = /wx\.switchTab\s*\(\s*\{\s*[\s\S]*?\burl\s*:\s*(['"`])([^'"`]+)\1[\s\S]*?\}\s*\)/g;
      let m;
      while ((m = re.exec(text))) {
        const rawUrl = m[2];
        const rawBase = normalizeUrl(rawUrl);
        if (!rawBase) continue;
        const target = rawBase.startsWith('/') ? rawBase : resolveRelative(fromRoute, rawBase);
        if (!tabBar.has(target)) {
          problems.push({
            file: rel,
            kind: 'wx.switchTab url (must be tabBar)',
            value: rawUrl,
            base: target,
            suggestion: null,
          });
        }
      }
    }

    // special check: wx.navigateTo / wx.redirectTo should not target tabBar pages
    if (fromRoute && (/\bwx\.navigateTo\s*\(/.test(text) || /\bwx\.redirectTo\s*\(/.test(text))) {
      const checks = [
        {
          name: 'wx.navigateTo',
          re: /\bwx\.navigateTo\s*\(\s*\{\s*[\s\S]*?\burl\s*:\s*(['"`])([^'"`]+)\1[\s\S]*?\}\s*\)/g,
        },
        {
          name: 'wx.redirectTo',
          re: /\bwx\.redirectTo\s*\(\s*\{\s*[\s\S]*?\burl\s*:\s*(['"`])([^'"`]+)\1[\s\S]*?\}\s*\)/g,
        },
      ];
      for (const c of checks) {
        let m;
        while ((m = c.re.exec(text))) {
          const rawUrl = m[2];
          const rawBase = normalizeUrl(rawUrl);
          if (!rawBase) continue;
          const target = rawBase.startsWith('/') ? rawBase : resolveRelative(fromRoute, rawBase);
          if (tabBar.has(target)) {
            problems.push({
              file: rel,
              kind: `${c.name} url (tabBar should use wx.switchTab)`,
              value: rawUrl,
              base: target,
              suggestion: null,
            });
          }
        }
      }
    }
  }

  if (problems.length === 0) {
    console.log('OK: no invalid absolute page refs found.');
    process.exit(0);
  }

  console.log(`Found ${problems.length} invalid absolute page refs:\n`);
  for (const p of problems) {
    console.log(`- ${p.file}`);
    console.log(`  ${p.kind} ${p.value}`);
    console.log(`  base: ${p.base}`);
    if (p.suggestion) console.log(`  suggest: ${p.suggestion}`);
    console.log('');
  }

  process.exitCode = 2;
}

main();
