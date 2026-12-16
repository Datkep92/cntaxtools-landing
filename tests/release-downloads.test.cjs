const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const version = /var VERSION = 'v([^']+)'/.exec(script)[1];

function readOptionalPage(relativePath) {
  const filePath = path.join(root, relativePath);
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
}

test('current HTML and JavaScript downloads agree, including no-script fallbacks', () => {
  assert.equal(version, '1.9.23', 'homepage fallback stays on v1.9.23');
  const current = html.replace(/<article class="release-entry">[\s\S]*?<\/article>/g, '');
  const links = [...current.matchAll(/https:\/\/github\.com\/Datkep92\/HoaDonNhe\/releases\/download\/([^"\s<>]+)/g)];
  assert.ok(links.length >= 8);
  for (const [, target] of links) {
    assert.match(target, new RegExp(`^v${version.replaceAll('.', '\\.')}\/`));
    assert.ok(target.endsWith(`v${version}.exe`));
  }
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, raw]) => JSON.parse(raw)['@graph'] || []);
  const software = data.find(item => item['@type'] === 'SoftwareApplication');
  assert.ok(software, 'SoftwareApplication structured data exists');
  assert.equal(software.softwareVersion, version);
  assert.ok(software.downloadUrl.includes(`/v${version}/`));
  assert.ok(html.includes('<h3>v1.9.3 <small>11/11/2026</small>'), 'previous release history remains');
});

test('latest release source loads before the homepage script', () => {
  const latestAt = html.indexOf('src="assets/js/latest-download.js');
  const mainAt = html.indexOf('src="assets/js/main.js');
  assert.ok(latestAt >= 0, 'latest-download.js is loaded');
  assert.ok(mainAt >= 0, 'main.js is loaded');
  assert.ok(latestAt < mainAt, 'latest-download.js must load before main.js');
  assert.ok(html.includes('assets/js/latest-download.js?v=20261215-v1923g'));
  assert.ok(html.includes('assets/js/main.js?v=20261217-mobile1'));
  assert.ok(html.includes('assets/js/admin.js?v=20261215-v1923g'));
});

test('canonical download pages use the shared loader without a fallback timer', () => {
  for (const page of ['download/index.html', 'download-setup/index.html']) {
    const body = readOptionalPage(page);
    assert.ok(body !== null, `${page} exists`);
    assert.match(body, /<meta\b[^>]*\brobots\b[^>]*\bnoindex\b/i, `${page} is noindex`);
    assert.ok(body.includes('../assets/js/latest-download.js'), `${page} loads the shared script`);
    assert.ok(body.includes('CNTaxLatestDownload.ready'), `${page} uses the shared ready API`);
    assert.doesNotMatch(body, /\b2500\b/, `${page} has no 2500ms fallback timer`);
  }
});

test('legacy download paths redirect to the canonical pages', () => {
  for (const [page, target] of [
    ['dowload/index.html', '../download/'],
    ['dowload-setup/index.html', '../download-setup/']
  ]) {
    const body = readOptionalPage(page);
    assert.ok(body !== null, `${page} exists`);
    assert.ok(body.includes(target), `${page} points to ${target}`);
    assert.match(body, /http-equiv=["']refresh["']|location\.(?:href|replace|assign)|location\s*=/i, `${page} redirects`);
  }
});

test('404 page points to the canonical download, not the old pinned release', () => {
  const body = fs.readFileSync(path.join(root, '404.html'), 'utf8');
  const hrefs = [...body.matchAll(/href=["']([^"']+)["']/gi)].map(([, value]) => value);
  assert.ok(!hrefs.some(href => href.includes('v1.9.0')), 'no link still names v1.9.0');
  assert.ok(hrefs.includes('/download/'), '404 page links to /download/');
});
