const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'gioi-thieu/index.html'), 'utf8');
const setup = fs.readFileSync(path.join(root, 'download-setup/index.html'), 'utf8');
const portable = fs.readFileSync(path.join(root, 'download/index.html'), 'utf8');

const STAFF_RE = /\/\^NV-\[A-Z0-9\]\{3,24\}\$\//;

test('affiliate landing page keeps the two canonical conversion targets', () => {
  assert.equal((page.match(/href="\.\.\/download-setup\/"/g) || []).length, 2, 'two setup CTAs');
  assert.equal((page.match(/href="\.\.\/download\/"/g) || []).length, 2, 'two portable CTAs');
  assert.match(page, /<meta\b[^>]*\brobots\b[^>]*\bnoindex\b/i, 'landing page stays out of the index');
});

test('affiliate landing page forwards the staff code exactly like the download pages', () => {
  assert.match(page, STAFF_RE, 'landing page validates the staff code');
  assert.match(setup, STAFF_RE, 'download-setup validates the same staff code');
  assert.match(portable, STAFF_RE, 'download validates the same staff code');
  assert.ok(page.includes("params.getAll('staff').length === 1"), 'duplicate staff params are rejected');
  assert.ok(page.includes("'/download-setup/' + qs") || page.includes("'../download-setup/' + qs"),
    'setup CTA carries the staff query');
  assert.ok(page.includes("'../download/' + qs"), 'portable CTA carries the staff query');
});

test('affiliate landing page loads only local assets that exist', () => {
  const files = [
    'assets/css/style.css',
    'assets/img/app-icon.png',
    'assets/img/favicon.svg',
    'assets/img/demo/tong-quan.png'
  ];
  for (const file of files) {
    assert.ok(fs.existsSync(path.join(root, file)), `${file} exists`);
    assert.ok(page.includes(file.replace('assets/', '../assets/')), `${file} is referenced`);
  }
  const remote = [...page.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map(([, url]) => url);
  assert.deepEqual(remote, [], 'no remote images, scripts or styles');
});

test('short staff link redirects to the landing page and keeps the code', () => {
  const body = fs.readFileSync(path.join(root, 'gt/index.html'), 'utf8');
  assert.ok(body.includes("location.replace('../gioi-thieu/' + location.search)"),
    'the short path forwards the whole query string, staff included');
  assert.match(body, /<meta\b[^>]*\brobots\b[^>]*\bnoindex\b/i, 'short path stays out of the index');
  assert.ok(body.includes('href="../gioi-thieu/"'), 'the short path works without JavaScript');
});

test('affiliate landing page keeps the shared stylesheet version in sync', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const versionOf = body => (/style\.css\?v=([^"']+)/.exec(body) || [])[1];
  assert.equal(versionOf(page), versionOf(home), 'same cache-busting version as the homepage');
});
