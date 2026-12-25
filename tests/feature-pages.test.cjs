'use strict';
// Kiểm chốt cho hệ thống trang con theo từng tab của EXE.
// Chạy: sh -c "node --test tests/feature-pages.test.cjs"
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ORIGIN = 'https://cntaxtools.com';

const featurePages = [
  { slug: 'tong-quan', title: 'Tổng quan hóa đơn và doanh thu', image: 'tong-quan.png' },
  { slug: 'tra-cuu-va-tai', title: 'Tra cứu và tải hóa đơn điện tử', image: 'tai-hoa-don.png' },
  { slug: 'du-lieu', title: 'Quản lý và xuất dữ liệu hóa đơn', image: 'du-lieu.png' },
  { slug: 'sao-ke-ngan-hang', title: 'Đối chiếu sao kê ngân hàng và công nợ', image: 'sao-ke.png' },
  { slug: 'tra-cuu-mst', title: 'Tra cứu mã số thuế, CCCD và NNT', image: 'tra-cuu-mst.png' },
  { slug: 'to-khai-thue', title: 'Tải tờ khai thuế từ DVC và Thuế điện tử', image: 'to-khai.png' },
  { slug: 'cong-cu-ho-tro', title: 'Tải PDF gốc, sổ tay và nhắc việc', image: 'cong-cu-mo-rong.png' },
  { slug: 'ung-dung-tich-hop', title: 'Tiện ích Chrome hỗ trợ tờ khai hàng loạt', image: 'ung-dung-tich-hop.png' },
  { slug: 'tong-hop-gtgt', title: 'Tổng hợp thuế GTGT theo kỳ', image: 'thue.png' }
];
const supportPages = ['dieu-khoan', 'cau-hoi-thuong-gap', 'lien-he'];
const allPages = [...featurePages.map(p => p.slug), ...supportPages];

function readPage(slug) {
  const file = path.join(root, slug, 'index.html');
  assert.ok(fs.existsSync(file), `Thiếu trang /${slug}/`);
  return fs.readFileSync(file, 'utf8');
}
function meta(html, attr, value) {
  const re = attr === 'property'
    ? new RegExp(`<meta property="${value}" content="([^"]+)"`)
    : new RegExp(`<meta name="${value}" content="([^"]+)"`);
  const found = re.exec(html);
  assert.ok(found, `Thiếu meta ${value}`);
  return found[1];
}

for (const { slug, title, image } of featurePages) {
  test(`/${slug}/ có SEO và ảnh demo chức năng`, () => {
    const html = readPage(slug);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'Mỗi trang chỉ có một H1');
    assert.match(html, new RegExp(`<h1[^>]*>${title}`));
    const pageTitle = /<title>([^<]+)<\/title>/.exec(html);
    assert.ok(pageTitle && pageTitle[1].length >= 30, 'Title đủ mô tả');
    assert.ok(pageTitle[1].includes('CNTaxTools'));
    assert.ok(meta(html, 'name', 'description').length >= 80, 'Meta description đủ dài');
    assert.ok(meta(html, 'name', 'keywords').length >= 20);
    assert.match(html, new RegExp(`<link rel="canonical" href="${ORIGIN}/${slug}/">`));
    assert.match(html, new RegExp(`<link rel="alternate" hreflang="vi-VN" href="${ORIGIN}/${slug}/">`));
    assert.equal(meta(html, 'property', 'og:url'), `${ORIGIN}/${slug}/`);
    assert.ok(meta(html, 'property', 'og:title').length >= 20);
    assert.ok(meta(html, 'property', 'og:description').length >= 80);
    assert.ok(meta(html, 'property', 'og:image').startsWith(ORIGIN + '/'));
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
    const json = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const types = json.flatMap(item => item['@graph'] || [item]).map(item => item['@type']);
    assert.ok(types.includes('WebPage'), 'Có WebPage schema');
    assert.ok(types.includes('BreadcrumbList'), 'Có BreadcrumbList schema');
    assert.ok(JSON.stringify(json).includes(`${ORIGIN}/${slug}/`), 'Schema trỏ đúng URL trang');
    assert.match(html, new RegExp(`<img[^>]+src="../assets/img/demo/${slug}\\.png"[^>]+alt="[^"]{10,}"`), 'Ảnh demo thật có chú thích');
    assert.match(html, /<section class="fx-section fx-demo">[\s\S]*?<table>/, 'Có bảng dữ liệu mẫu');
    const table = html.match(/<section class="fx-section fx-demo">[\s\S]*?<\/table>/)[0];
    const rows = (table.match(/<tr>/g) || []).length - 1;
    assert.ok(slug === 'ung-dung-tich-hop' || rows >= 5, 'Bảng có ít nhất 5 công ty mẫu');
    assert.match(html, /<nav class="fx-topics"[^>]*>[\s\S]*?<\/nav>/, 'Có điều hướng tab gọn');
    assert.ok((html.match(/<nav class="fx-topics"[\s\S]*?<\/nav>/)[0].match(/<a /g) || []).length >= 9, 'Đủ 9 tab trong điều hướng');
    assert.match(html, /<nav class="fx-head__nav"[^>]*>[\s\S]*?<\/nav>/, 'Header dùng điều hướng rút gọn');
    assert.match(html, /href="\.\.\/"/, 'Có liên kết về trang chủ');
    assert.ok((html.match(/href="\.\.\/[a-z-]+\/"/g) || []).length >= 8, 'Có điều hướng tới các trang con khác');
    assert.match(html, /data-dl/, 'Có nút tải chính thức');
    assert.match(html, /<script src="\.\.\/assets\/js\/latest-download\.js\?v=20261225-v1927" defer><\/script>/, 'Nạp script cập nhật bản tải mới nhất');
    assert.match(html, /data-dl-kind="setup"/, 'Liên kết bản cài đặt được script cập nhật');
    assert.match(html, /<span data-dl-ver>v1\.9\.27<\/span>/, 'Có nhãn phiên bản dự phòng');
    const zalo = /<a class="zalo-float"[\s\S]*?<\/a>/.exec(html);
    assert.ok(zalo && zalo[0].includes('https://zalo.me/0932155035'), 'Có nút Zalo hỗ trợ nổi');
    assert.ok(!zalo[0].includes('<b>'), 'Không hiển thị số điện thoại trên nút nổi');
    if (slug === 'cong-cu-ho-tro') {
      assert.match(html, /src="\.\.\/huong-dan\/images\/so-tay\.png"[^>]+alt="[^"]{10,}"/, 'Có ảnh demo sổ tay phụ');
    }
  });
}

for (const slug of supportPages) {
  test(`/${slug}/ có SEO cơ bản`, () => {
    const html = readPage(slug);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.match(html, new RegExp(`<link rel="canonical" href="${ORIGIN}/${slug}/">`));
    assert.ok(meta(html, 'name', 'description').length >= 80);
    assert.match(html, /BreadcrumbList/);
    assert.match(html, /href="\.\.\/"/);
  });
}

test('sitemap đưa toàn bộ trang con vào danh mục công cụ tìm kiếm', () => {
  const xml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  for (const slug of allPages) {
    assert.ok(xml.includes(`<loc>${ORIGIN}/${slug}/</loc>`), `Thiếu ${slug} trong sitemap`);
  }
  assert.ok(xml.includes('<loc>https://cntaxtools.com/</loc>'));
  assert.ok(xml.includes('<loc>https://cntaxtools.com/huong-dan/</loc>'));
});

test('header đồng nhất trên mọi trang con', () => {
  const headers = allPages.map(slug => {
    const html = readPage(slug);
    return /<header class="fx-head">[\s\S]*?<\/header>/.exec(html);
  });
  for (const header of headers) assert.ok(header, 'Có header dùng chung');
  const first = headers[0][0];
  for (const header of headers.slice(1)) assert.equal(header[0], first, 'Header phải giống hệt nhau');
});

test('trang chủ chỉ giới thiệu ngắn, tải và lịch sử; chi tiết nằm ở trang riêng', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="gioi-thieu"/);
  assert.match(html, /id="release-history"/);
  assert.match(html, /id="huong-dan-tai"/);
  assert.match(html, /id="huong-dan-cai-dat"/);
  assert.match(html, /assets\/images\/install\/windows-more-info\.png/);
  assert.match(html, /assets\/images\/install\/windows-run-anyway\.svg/);
  const zalo = /<a class="zalo-float"[\s\S]*?<\/a>/.exec(html);
  assert.ok(zalo && zalo[0].includes('https://zalo.me/0932155035'));
  assert.ok(!zalo[0].includes('<b>'), 'Nút Zalo nổi không hiện số điện thoại');
  for (const id of ['feature-link-grid', 'cong-cu-hoa-don', 'install-help', 'demo', 'faq', 'guide-160', 'roadmap', 'chia-se']) {
    assert.ok(!html.includes(`id="${id}"`), `Trang chủ không còn phần ${id}`);
  }
  // Release history grows with each version; keep the main introduction compact.
  const introduction = html.replace(/<article class="release-entry">[\s\S]*?<\/article>/g, '');
  assert.ok(introduction.length < 80000, 'Trang chủ gọn ngoài lịch sử phiên bản');
  for (const slug of ['tong-quan', 'tra-cuu-va-tai', 'huong-dan', 'dieu-khoan']) {
    assert.match(html, new RegExp(`href="${slug}/"`), `Vẫn có liên kết tới /${slug}/`);
  }
  const header = /<header class="hdr"[\s\S]*?<\/header>/.exec(html);
  assert.ok(header, 'Có header');
  assert.equal((header[0].match(/Nhóm Zalo/g) || []).length, 1, 'Header chỉ có một nút Nhóm Zalo');
  assert.equal((header[0].match(/Tất cả hướng dẫn/g) || []).length, 0, 'Không có liên kết hướng dẫn trùng');
  const features = /<nav class="hdr-feature-list"[\s\S]*?<\/nav>/.exec(header[0]);
  assert.ok(features, 'Danh sách tính năng nằm thẳng trong header');
  assert.ok((features[0].match(/<a /g) || []).length >= 10, 'Danh sách tính năng đủ liên kết');
  assert.ok(!html.includes('hdr-features'), 'Không còn dạng nút mở ra');
  assert.ok(!html.includes('hdr-feature-strip'), 'Không còn dãy tính năng trùng');
  assert.ok((html.match(/class="nav-feature-only"/g) || []).length >= 10, 'Danh sách tính năng cũng có trong menu bên phải');
});

test('phiên bản tải trên toàn bộ trang con khớp bản đã phát hành', () => {
  const builder = fs.readFileSync(path.join(root, 'tools/build-feature-pages.cjs'), 'utf8');
  const version = /const VERSION = '([^']+)'/.exec(builder)[1];
  assert.equal(version, '1.9.27');
  for (const slug of allPages) {
    const html = readPage(slug);
    assert.ok(!html.includes('1.9.14'), `${slug} còn nhắc bản cũ`);
    assert.ok(!html.includes('CN-Tax-Tools-v1.9.16.exe'), `${slug} còn link EXE bản cũ`);
    assert.ok(!html.includes('CN-Tax-Tools-Setup-v1.9.16.exe'), `${slug} còn link cài bản cũ`);
    assert.ok(html.includes(`CN-Tax-Tools-v${version}.exe`), `${slug} chưa trỏ tới bản hiện tại`);
  }
});
