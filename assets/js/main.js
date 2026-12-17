/* ==========================================================================
   CN Tax Tools — Landing 2026 · main.js
   Không phụ thuộc thư viện ngoài. Tôn trọng prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yr = $('#yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------------------
     1. Header dính + thanh tiến độ + dock
     ---------------------------------------------------------------------- */
  var hdr = $('#hdr'), pbar = $('#pbar'), dock = $('#dock');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    if (hdr) hdr.classList.toggle('is-stuck', y > 8);
    if (pbar) {
      var pct = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;
      pbar.style.width = (pct * 100).toFixed(2) + '%';
    }
    if (dock) dock.classList.toggle('is-on', y > 380);
    ticking = false;
  }
  function requestScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------------
     2. Menu trượt — đóng bằng 4 cách: ✕ · burger · bấm ngoài · ESC
     ---------------------------------------------------------------------- */
  var burger = $('#burger'), nav = $('#nav'), scrim = $('#scrim'), sheetClose = $('#sheet-close');
  var menuOpen = false;

  function lockScroll(on) {
    var b = document.body;
    if (on) {
      var pad = window.innerWidth - document.documentElement.clientWidth;
      if (pad > 0) b.style.paddingRight = pad + 'px';
      b.style.overflow = 'hidden';
    } else { b.style.overflow = ''; b.style.paddingRight = ''; }
  }
  function focusables() {
    return $$('a[href], button:not([disabled])', nav).filter(function (el) { return el.offsetParent !== null; });
  }
  function setMenu(open) {
    if (!nav || !burger) return;
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    if (open) {
      lockScroll(true);
      if (scrim) { scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('is-open'); }
      nav.classList.add('is-open');
      var f = focusables();
      if (f.length) f[0].focus();
    } else {
      lockScroll(false);
      if (scrim) {
        scrim.classList.remove('is-open');
        window.setTimeout(function () { if (!menuOpen) scrim.hidden = true; }, 300);
      }
      nav.classList.remove('is-open');
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menuOpen); });
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  if (sheetClose) sheetClose.addEventListener('click', function () { setMenu(false); burger && burger.focus(); });
  if (nav) {
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    nav.addEventListener('keydown', function (e) {
      if (!menuOpen || e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); burger && burger.focus(); }
  });
  var wide = window.matchMedia('(min-width: 1280px)');
  (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(function (e) {
    if ((e.matches !== undefined ? e.matches : e) && menuOpen) setMenu(false);
  });

  /* ----------------------------------------------------------------------
     3. Slide demo giao diện
     ---------------------------------------------------------------------- */
  var vp = $('#deco-vp');
  if (vp) {
    var slides = $$('[data-slide]', vp);
    var pipsBox = $('#pips');
    var capT = $('#cap-t'), capD = $('#cap-d');
    var cur = 0, timer = null;
    var AUTO = 6500;

    var CAPS = [
      ['Quản lý nhiều MST', 'Chọn hồ sơ cần làm việc; dữ liệu và phiên đăng nhập được quản lý theo từng MST.'],
      ['Tải hóa đơn theo kỳ', 'Chọn mua vào, bán ra hoặc cả hai; theo dõi tiến độ, ngưng và tiếp tục khi cần.'],
      ['Tra cứu hàng hóa & xuất Excel', 'Tổng hợp dòng hàng từ hóa đơn, lọc theo kỳ và xuất dữ liệu để kiểm tra.'],
      ['Sao kê, dòng tiền & công nợ', 'Nạp sao kê ngân hàng, app tự khớp từng dòng và chỉ ra dòng nào lệch cần xem lại.']
    ];

    // Dựng nút chuyển slide
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pip';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'slide-' + i);
      b.setAttribute('aria-label', (i + 1) + '. ' + CAPS[i][0]);
      b.addEventListener('click', function () { go(i); restart(); });
      pipsBox && pipsBox.appendChild(b);
      s.id = 'slide-' + i;
    });
    var pips = $$('.pip', pipsBox);

    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === cur;
        s.hidden = !on;
        s.classList.toggle('is-on', on);
      });
      pips.forEach(function (p, k) {
        p.setAttribute('aria-current', String(k === cur));
        p.setAttribute('aria-selected', String(k === cur));
        p.tabIndex = k === cur ? 0 : -1;
      });
      if (capT) capT.textContent = CAPS[cur][0];
      if (capD) capD.textContent = CAPS[cur][1];
    }

    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function start() { if (!REDUCED && !timer) timer = window.setInterval(function () { go(cur + 1); }, AUTO); }
    function restart() { stop(); start(); }

    var next = $('#next'), prev = $('#prev');
    if (next) next.addEventListener('click', function () { go(cur + 1); restart(); });
    if (prev) prev.addEventListener('click', function () { go(cur - 1); restart(); });

    // Phím mũi tên khi khung slide có tiêu điểm
    vp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); restart(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); restart(); }
    });

    // Vuốt ngang trên cảm ứng
    var sx = 0, sy = 0, swiping = false;
    vp.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; swiping = true; stop();
    }, { passive: true });
    vp.addEventListener('touchend', function (e) {
      if (!swiping) return;
      swiping = false;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? cur + 1 : cur - 1);
      start();
    }, { passive: true });

    // Dừng tự chạy khi rê chuột / tab ẩn
    ['mouseenter', 'focusin'].forEach(function (ev) { vp.addEventListener(ev, stop); });
    ['mouseleave', 'focusout'].forEach(function (ev) { vp.addEventListener(ev, start); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

    go(0);
    start();
  }

  /* ----------------------------------------------------------------------
     4. NÚT TẢI — lấy bản mới nhất do latest-download.js cung cấp.
     Chưa có kết quả API thì dùng bản dự phòng ngay trong trang, không làm
     mất lượt tải; khi API về, mọi link/copy sẽ theo phiên bản mới. */
  var dl = { url: null, resolve: null, wait: 3000 };
  var VERSION = 'v1.9.24';
  var state = window.CNTaxLatestDownload || null;

  function portableUrl() {
    return (state && state.portableUrl) ||
      'https://github.com/Datkep92/HoaDonNhe/releases/download/v1.9.24/CN-Tax-Tools-v1.9.24.exe';
  }
  function setupUrl() {
    return (state && state.setupUrl) ||
      'https://github.com/Datkep92/HoaDonNhe/releases/download/v1.9.24/CN-Tax-Tools-Setup-v1.9.24.exe';
  }
  function portableName() {
    return (state && state.portableName) || 'CN-Tax-Tools-v1.9.24.exe';
  }
  function resolveLatest() {
    if (!state || !state.ready) return Promise.resolve(portableUrl());
    return state.ready.then(function () { return portableUrl(); },
                            function () { return portableUrl(); });
  }

  /* Đi tới link tải, chờ tối đa `dl.wait` ms cho lời gọi API về rồi mới chuyển
     trang. Quá hạn thì thả theo `fallback` (href dự phòng trong HTML) — không
     mất lượt tải vì chậm một chút. */
  function startDownload(fallback) {
    var settled = false;
    var wait = window.setTimeout(function () { go(fallback); }, dl.wait);

    function go(target) {
      if (settled) return;
      settled = true;
      window.clearTimeout(wait);
      window.location.href = target;
    }

    if (dl.resolve) dl.resolve().then(function (value) { go(value || fallback); });
    else go(fallback);
  }

  (function downloadLinks() {
    // latest-download.js đã gắn bản dự phòng; chỉ cập nhật lại từ dữ liệu hiện
    // tại để không ghi đè bản mới nếu API đã trả lời trước khi script này chạy.
    var url = portableUrl();
    dl.url = url;
    dl.resolve = resolveLatest;
    $$('[data-dl]').forEach(function (button) {
      if (!button.hasAttribute('data-dl-kind')) button.setAttribute('href', url);
    });
    $$('[data-dl-ver]').forEach(function (label) {
      label.textContent = (state && state.version) || VERSION;
    });
    $$('[data-install-filename]').forEach(function (label) { label.textContent = portableName(); });

    var setupLink = document.getElementById('ver-setup');
    var portableLink = document.getElementById('ver-portable');
    if (setupLink) setupLink.setAttribute('href', setupUrl());
    if (portableLink) portableLink.setAttribute('href', url);

    var input = document.getElementById('install-download-link');
    if (input) input.value = url;
  })();

  /* ----------------------------------------------------------------------
     5. CẢNH BÁO TRƯỚC KHI TẢI — đổi nội dung theo thiết bị đang dùng
     ----------------------------------------------------------------------
     Mọi lượt bấm nút `data-dl` đều mở hộp thoại này, không có ngoại lệ:
     người dùng Windows cần chỉ đường qua bảng cảnh báo SmartScreen và cần
     tin rằng đây không phải virus; người dùng điện thoại thì phải biết ngay
     là ứng dụng không chạy được trên máy của họ — nút chính đổi sang Zalo.

     Nội dung viết sẵn trong HTML, mỗi thiết bị một khối `[data-dlm-pane]`, JS
     chỉ chọn khối cần hiện. Muốn đổi câu chữ thì sửa thẳng trong index.html.

     Click chuột phải, Ctrl+click hay mở tab mới thì KHÔNG chặn: người dùng
     đang chủ động làm việc khác, chặn cả thì chỉ gây khó chịu chứ không thêm
     được thông tin nào cho họ. */
  (function downloadNotice() {
    var box = $('#dlm');
    if (!box) return;

    var GATEWAY = 'https://hoadon-support-gateway.linhnhaxac10.workers.dev/v1/landing/download';

    // `box` là lớp phủ, `dlg` là hộp thoại có tabindex="-1" — chỉ hộp thoại mới
    // nhận được focus, đưa focus nhầm vào lớp phủ thì không có tác dụng gì.
    var dlg = $('.dlm__box', box);
    var panes = $$('[data-dlm-pane]', box);
    var badgeEl = $('#dlm-badge'), titleEl = $('#dlm-t'), descEl = $('#dlm-d');
    var useEl = $('#dlm-ic').querySelector('use');
    var goBtn = $('#dlm-go'), goTxt = $('#dlm-go-t');
    var zaloBtn = $('#dlm-zalo'), zaloTxt = $('#dlm-zalo-t');
    var lastFocus = null, target = null, isOpen = false;

    /* Câu chữ theo từng trường hợp. `zaloFirst: true` nghĩa là trên máy này nút
       Zalo mới là hành động chính (điện thoại), nút tải lùi xuống nút phụ. */
    var COPY = {
      win: {
        badge: 'Máy tính Windows',
        icon: '#i-win',
        title: 'Tải CNTaxTools, mở là dùng',
        desc: 'Tải file EXE rồi mở, không cần cài đặt. Lần đầu ứng dụng cần chuẩn bị thành phần đi kèm.',
        go: 'Tải EXE không cần cài đặt',
        zalo: 'Mở không được? Nhắn Zalo'
      },
      mobile: {
        badge: '',   // lấy theo hệ điều hành, xem mobileBadge()
        icon: '#i-info',
        title: 'Ứng dụng này chỉ chạy trên máy tính Windows',
        desc: 'Bạn đang xem trên điện thoại hoặc máy tính bảng. Tệp .exe tải về máy này cũng không mở được.',
        go: 'Tải tệp .exe về',
        zalo: 'Nhắn Zalo hỗ trợ',
        zaloFirst: true
      },
      other: {
        badge: 'Không phải máy tính Windows',
        icon: '#i-info',
        title: 'Máy này không chạy được ứng dụng Windows',
        desc: 'CN Tax Tools chỉ chạy trên Windows 10 / 11 – 64-bit. Tệp .exe không mở được trên máy này.',
        go: 'Tải tệp .exe về',
        zalo: 'Nhắn Zalo hỗ trợ'
      }
    };

    /* Nhận diện thiết bị → 'win' | 'mobile' | 'other'.

       Thứ tự có chủ đích:
       · Di động xét trước, và xét bằng UA — UA-CH (`navigator.userAgentData`)
         không có giá trị cho iPhone/iPad nên chỉ dựa vào nó sẽ bỏ sót.
       · Hệ điều hành thì ưu tiên UA-CH, thiếu mới đọc UA: Chrome trên Windows
         báo platform = "Windows" chính xác, còn UA thì dài dòng và hay bị rút gọn.
       · iPadOS từ 13 tự khai là "Macintosh", nên phải tính là iPad khi có chạm
         (maxTouchPoints > 1) — nếu không, khách xem bằng iPad sẽ nhận hướng
         dẫn cài Windows.
       · `pointer: coarse` làm chốt chặn cuối cho máy cảm ứng mà UA không nói
         rõ (điện thoại Android rút gọn UA, Windows Tablet...). */
    function detect() {
      var ua = (navigator.userAgent || '').toLowerCase();
      var data = navigator.userAgentData;
      var plat = String((data && data.platform) || navigator.platform || '').toLowerCase();
      var both = ua + ' ' + plat;
      var touch = (navigator.maxTouchPoints || 0) > 1;

      if ((touch && /macintosh/.test(ua)) ||
          /android|iphone|ipod|ipad|iemobile|blackberry|opera mini|windows phone|webos|kindle/.test(both)) return 'mobile';
      if (/windows/.test(plat)) return 'win';
      if (/mac/.test(plat)) return 'other';
      if (/windows|win32|win64/.test(ua)) return 'win';
      if (/macintosh|mac os x|macos/.test(ua)) return 'other';
      if (window.matchMedia('(pointer: coarse)').matches) return 'mobile';
      return 'other';
    }

    function mobileBadge() {
      var data = navigator.userAgentData;
      var s = ((navigator.userAgent || '') + ' ' +
               ((data && data.platform) || navigator.platform || '')).toLowerCase();
      if (/android/.test(s)) return 'Điện thoại / máy tính bảng Android';
      if (/iphone|ipod|ipad/.test(s)) return 'iPhone hoặc iPad';
      return 'Điện thoại hoặc máy tính bảng';
    }

    function focusables() {
      return $$('a[href], button:not([disabled])', box).filter(function (el) {
        return el.offsetParent !== null;   // khối panel đang ẩn thì nút bên trong không tính
      });
    }

    function open(kind, href) {
      var cfg = COPY[kind] || COPY.other;
      target = href || portableUrl();

      panes.forEach(function (pane) {
        pane.hidden = pane.getAttribute('data-dlm-pane') !== kind;
      });

      badgeEl.textContent = kind === 'mobile' ? mobileBadge() : cfg.badge;
      useEl.setAttribute('href', cfg.icon);
      titleEl.textContent = cfg.title;
      descEl.textContent = cfg.desc;
      goTxt.textContent = cfg.go;
      zaloTxt.textContent = cfg.zalo;
      goBtn.className = 'btn ' + (cfg.zaloFirst ? 'btn--ghost' : 'btn--primary');
      zaloBtn.className = 'btn ' + (cfg.zaloFirst ? 'btn--primary' : 'btn--ghost');

      lastFocus = document.activeElement;
      if (menuOpen) setMenu(false);     // không để menu trượt nằm đè lên hộp thoại
      isOpen = true;
      box.hidden = false;
      lockScroll(true);
      void box.offsetWidth;             // ép vẽ trạng thái mở để có hiệu ứng vào
      box.classList.add('is-open');
      // Đưa focus vào hộp thoại. Gọi thẳng, và gọi lại một nhịp sau: có trường
      // hợp trình duyệt trả focus về nút đã bấm (nút vốn đang có focus, ví dụ bấm
      // bằng bàn phím) và người dùng đọc hộp thoại bằng mắt trong khi screen
      // reader im lặng. Dùng setTimeout chứ không rAF — rAF bị treo khi tab ẩn.
      dlg.focus();
      window.setTimeout(function () { if (isOpen) dlg.focus(); }, 0);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      box.classList.remove('is-open');
      lockScroll(false);
      window.setTimeout(function () { if (!isOpen) box.hidden = true; }, REDUCED ? 0 : 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
    }

    /* Báo chủ trang biết có người tải thật. sendBeacon không chặn, không dính
       CORS preflight nên không làm mất lượt tải; Worker tự đọc quốc gia và thiết
       bị từ header của Cloudflare. Chỉ báo khi tải, không báo mỗi lần mở hộp
       thoại — nếu không thì số tin Telegram thành số lần bấm chứ không phải số
       lượt tải. */
    function report() {
      if (!navigator.sendBeacon) return;
      try {
        navigator.sendBeacon(GATEWAY, new Blob(
          [JSON.stringify({ page: window.location.pathname + window.location.hash })],
          { type: 'text/plain' }
        ));
      } catch (error) { /* im lặng — báo cáo hỏng không được phép làm hỏng lượt tải */ }
    }

    /* Bất cứ lần bấm nào cũng hiện cảnh báo: bắt ở thẻ gốc nên không phụ thuộc
       thứ tự đăng ký, và `data-install` (nút "Xem cách cài đặt" ở hero) cũng mở
       chung một hộp thoại. */
    document.addEventListener('click', function (event) {
      var el = event.target.closest ? event.target.closest('[data-dl], [data-install]') : null;
      if (!el) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      open(detect(), el.getAttribute('href') || portableUrl());
    });

    box.addEventListener('click', function (event) {
      if (event.target.closest('[data-dlm-close]')) close();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) { close(); return; }
      if (event.key !== 'Tab' || !isOpen) return;
      var list = focusables();
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      // Focus còn ở ngoài hộp thoại (nút đã bấm chưa nhường focus) thì kéo vào
      // luôn, không cho Tab lọt sang phần tử của trang.
      if (!box.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      // Tab hết vòng về phần tử đầu/cuối thì quay lại đầu/cuối — không bao giờ
      // đọc tràn ra ngoài hộp thoại.
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    goBtn.addEventListener('click', function () {
      report();
      close();
      startDownload(target);
    });
  })();

  /* ----------------------------------------------------------------------
     5b. Chọn phiên bản tải: setup hoặc không cần cài đặt
     ---------------------------------------------------------------------- */
  (function versionPicker() {
    var box = $('#ver-modal');
    if (!box) return;
    var dlg = $('.dlm__box', box);
    var lastFocus = null;
    var isOpen = false;
    var GATEWAY = 'https://hoadon-support-gateway.linhnhaxac10.workers.dev/v1/landing/download';
    var IS_EDGE = /Windows.*Edg\//.test(navigator.userAgent || '');

    function report() {
      if (!navigator.sendBeacon) return;
      try {
        navigator.sendBeacon(GATEWAY, new Blob(
          [JSON.stringify({ page: window.location.pathname + window.location.hash })],
          { type: 'text/plain' }
        ));
      } catch (error) { /* ignore */ }
    }

    var edgeView = box.querySelector('[data-ver-edge]');
    var choices = box.querySelector('[data-ver-choices]');
    var title = box.querySelector('#ver-modal-t');

    var help = box.querySelector('[data-ver-help]');

    /* Hướng dẫn có hình cho khách tải bằng Edge — dựng khi cần đến. */
    var EDGE_HELP = [
      '<p class="ver-why">File đang được tải bằng <strong>Edge</strong>. Nếu Edge hoặc Windows chặn, hãy làm theo hình. Bấm vào hình để xem lớn.</p>',
      '<ol class="ver-steps">',
      '<li>',
      '<b>Edge báo “không thường được tải xuống”</b>',
      '<span>Đưa chuột vào tên file, bấm dấu <strong>…</strong> rồi chọn <strong>Giữ lại (Keep)</strong>.</span>',
      '<a class="ver-shot" href="assets/images/install/edge-keep.svg" target="_blank" rel="noopener"><img src="assets/images/install/edge-keep.svg" width="720" height="380" loading="lazy" alt="Minh họa Edge: bấm dấu ba chấm cạnh file rồi chọn Giữ lại"></a>',
      '</li>',
      '<li>',
      '<b>Edge hỏi lại lần nữa</b>',
      '<span>Bấm <strong>Hiển thị thêm (Show more)</strong>, rồi chọn <strong>Vẫn giữ (Keep anyway)</strong>.</span>',
      '<a class="ver-shot" href="assets/images/install/edge-keep-anyway.svg" target="_blank" rel="noopener"><img src="assets/images/install/edge-keep-anyway.svg" width="720" height="380" loading="lazy" alt="Minh họa Edge: chọn Vẫn giữ"></a>',
      '</li>',
      '<li>',
      '<b>Mở file, Windows hiện bảng cảnh báo</b>',
      '<span>Bấm chữ <strong>More info</strong>.</span>',
      '<a class="ver-shot" href="assets/images/install/windows-more-info.png" target="_blank" rel="noopener"><img src="assets/images/install/windows-more-info.png" width="538" height="514" loading="lazy" alt="Bảng Windows protected your PC, mũi tên chỉ vào More info"></a>',
      '</li>',
      '<li>',
      '<b>Cho phép chạy</b>',
      '<span>Bấm <strong>Run anyway</strong>.</span>',
      '<a class="ver-shot" href="assets/images/install/windows-run-anyway.svg" target="_blank" rel="noopener"><img src="assets/images/install/windows-run-anyway.svg" width="720" height="450" loading="lazy" alt="Minh họa nút Run anyway"></a>',
      '</li>',
      '</ol>',
      '<button type="button" class="btn btn--primary btn--lg" data-ver-edge-back>Làm không được? Tải bằng Chrome</button>',
      '<button type="button" class="btn btn--ghost btn--lg" data-ver-edge-skip>Tải lại file</button>'
    ].join('');

    /* Khách mở trang bằng điện thoại: giới thiệu bằng ảnh, nói rõ chỉ cài được
       trên máy tính. Ảnh chụp dùng dữ liệu mẫu. */
    var IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
      (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
    var MOBILE_VIEW = [
      '<p class="ver-why"><strong>CNTaxTools là ứng dụng cho máy tính Windows.</strong> Điện thoại không cài và không chạy được. Mời bạn xem trước, rồi mở trang này trên máy tính để tải.</p>',
      '<figure><figcaption>Danh sách nhiều mã số thuế</figcaption><a class="ver-shot" href="assets/img/demo/tong-quan.png" target="_blank" rel="noopener"><img src="assets/img/demo/tong-quan.png" width="1440" height="900" loading="lazy" alt="Danh sách MST và màn hình tổng quan (dữ liệu mẫu)"></a></figure>',
      '<figure><figcaption>Tra cứu và tải hóa đơn điện tử</figcaption><a class="ver-shot" href="assets/img/demo/tra-cuu-va-tai.png" target="_blank" rel="noopener"><img src="assets/img/demo/tra-cuu-va-tai.png" width="1440" height="900" loading="lazy" alt="Màn hình tra cứu và tải hóa đơn điện tử (dữ liệu mẫu)"></a></figure>',
      '<figure><figcaption>Dữ liệu hóa đơn gốc</figcaption><a class="ver-shot" href="assets/img/demo/du-lieu.png" target="_blank" rel="noopener"><img src="assets/img/demo/du-lieu.png" width="1440" height="900" loading="lazy" alt="Tab Dữ liệu hóa đơn gốc (dữ liệu mẫu)"></a></figure>',
      '<figure><figcaption>Quản lý tờ khai thuế</figcaption><a class="ver-shot" href="assets/img/demo/to-khai-thue.png" target="_blank" rel="noopener"><img src="assets/img/demo/to-khai-thue.png" width="1440" height="900" loading="lazy" alt="Màn hình quản lý tờ khai thuế (dữ liệu mẫu)"></a></figure>',
      '<p class="ver-why">Chạm vào ảnh để xem lớn. Ảnh dùng dữ liệu mẫu.</p>',
      '<button type="button" class="btn btn--primary btn--lg" data-ver-send>Gửi link sang máy tính</button>',
      '<span class="ver-copy-status" data-ver-send-status role="status" aria-live="polite"></span>',
      '<a class="btn btn--ghost btn--lg" data-ver-mobile-dl>Tải file cài đặt (.exe)</a>',
      '<p class="ver-why">File .exe <strong>chỉ cài được trên máy tính Windows</strong>. Tải về điện thoại thì chỉ để chuyển sang máy tính.</p>'
    ].join('');

    function sendToComputer() {
      var url = 'https://cntaxtools.com/';
      var status = box.querySelector('[data-ver-send-status]');
      function say(text) { if (status) status.textContent = text; }
      function manual() { say('Trên máy tính, hãy mở: cntaxtools.com'); }
      if (navigator.share) {
        navigator.share({ title: 'CNTaxTools (mở trên máy tính)', url: url }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { say('Đã sao chép link. Gửi cho chính bạn qua Zalo rồi mở trên máy tính.'); }, manual);
      } else manual();
    }

    /* Bốn màn: 'edge' (hướng dẫn tải bằng Chrome), 'choices' (hai nút tải),
       'edgehelp' (đang tải bằng Edge), 'help' (đã tải 2 lần). */
    function showView(name) {
      var edgeHelp = box.querySelector('[data-ver-edgehelp]');
      if (!edgeView || !choices || !help || !edgeHelp) return;
      if (name === 'edgehelp' && !edgeHelp.firstChild) edgeHelp.innerHTML = EDGE_HELP;
      edgeHelp.hidden = name !== 'edgehelp';
      var mobile = box.querySelector('[data-ver-mobile]');
      if (mobile) {
        if (name === 'mobile') {
          if (!mobile.firstChild) mobile.innerHTML = MOBILE_VIEW;
          var setup = box.querySelector('#ver-setup');
          mobile.querySelector('[data-ver-mobile-dl]').href = setup.getAttribute('href');
        }
        mobile.hidden = name !== 'mobile';
      }
      var note = box.querySelector('.dlm__bd > p.dlm-note');
      if (note) note.hidden = name === 'mobile' || name === 'edge';
      var support = box.querySelector('.ver-support');
      if (support) support.hidden = name === 'edge';
      dlg.classList.toggle('is-simple', name === 'edge');
      edgeView.hidden = name !== 'edge';
      choices.hidden = name !== 'choices';
      help.hidden = name !== 'help';
      var back = box.querySelector('[data-ver-edge-back]');
      if (back) back.hidden = !IS_EDGE;
      var sub = box.querySelector('[data-ver-sub]');
      if (sub) sub.hidden = name !== 'choices';
      if (title) title.textContent = name === 'mobile' ? 'Ứng dụng dành cho máy tính' : name === 'edge' ? 'Hãy tải bằng Google Chrome'
        : name === 'edgehelp' ? 'Đang tải bằng Edge? Làm theo hình'
        : name === 'help' ? 'Tải chưa được? Làm theo đây' : 'Chọn phiên bản để tải';
      var body = box.querySelector('.dlm__bd');
      if (body) body.scrollTop = 0;
      dlg.scrollTop = 0;
    }

    /* Đếm lượt bấm tải trong 30 phút gần nhất (nhớ trên máy khách, kể cả khi
       tải lại trang). Trình duyệt chặn localStorage thì đếm trong phiên. */
    var TRIES_KEY = 'cnt-dl-tries', memoryTries = [];
    function recentTries() {
      var list = memoryTries;
      try { list = JSON.parse(window.localStorage.getItem(TRIES_KEY)) || []; } catch (error) { /* dùng bộ nhớ tạm */ }
      var since = Date.now() - 30 * 60 * 1000;
      return Array.isArray(list) ? list.filter(function (t) { return t > since; }) : [];
    }
    function addTry() {
      memoryTries = recentTries().concat(Date.now());
      try { window.localStorage.setItem(TRIES_KEY, JSON.stringify(memoryTries)); } catch (error) { /* bỏ qua */ }
      return memoryTries.length;
    }

    function open() {
      showView(IS_MOBILE ? 'mobile' : IS_EDGE ? 'edge' : recentTries().length >= 2 ? 'help' : 'choices');
      $$('[data-ver-copy-status]', box).forEach(function (el) { el.textContent = ''; });
      lastFocus = document.activeElement;
      isOpen = true;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      void box.offsetWidth;
      box.classList.add('is-open');
      dlg.focus();
      window.setTimeout(function () { if (isOpen) dlg.focus(); }, 0);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      box.classList.remove('is-open');
      document.body.style.overflow = '';
      window.setTimeout(function () { if (!isOpen) box.hidden = true; }, 300);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      lastFocus = null;
    }

    box.addEventListener('click', function (event) {
      if (event.target.closest('[data-ver-close]')) close();
      if (event.target.closest('[data-ver-send]')) sendToComputer();
      if (event.target.closest('[data-ver-mobile-dl]')) report();
      if (event.target.closest('[data-ver-edge-skip]')) { showView('choices'); dlg.focus(); }
      if (event.target.closest('[data-ver-edge-back]')) { showView('edge'); dlg.focus(); }
    });

    $$('#ver-modal [data-ver]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        report();
        var tries = addTry();
        if (IS_EDGE) showView(tries >= 2 ? 'edge' : 'edgehelp');
        else if (tries >= 2) showView('help');
        else close();
        var target = link.getAttribute('href');
        if (target) window.location.href = target;
      });
    });

    document.addEventListener('click', function (event) {
      var el = event.target.closest ? event.target.closest('[data-dl]') : null;
      if (!el) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      open();
    }, true);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen) close();
    });

    (function copyButtons() {
      var statuses = $$('[data-ver-copy-status]', box);
      function setStatus(text) {
        statuses.forEach(function (el) { el.textContent = text || ''; });
      }
      function copy(url) {
        var done = function () { setStatus('✓ Đã sao chép. Mở Chrome, dán vào thanh địa chỉ rồi nhấn Enter.'); };
        var fail = function () { setStatus('Không sao chép được. Hãy gõ vào Chrome: ' + url); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, fail);
          return;
        }
        try {
          var textarea = document.createElement('textarea');
          textarea.value = url;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.left = '-9999px';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
          done();
        } catch (error) { fail(); }
      }
      $$('#ver-modal [data-ver-copy]').forEach(function (button) {
        button.addEventListener('click', function (event) {
          event.preventDefault();
          var kind = button.getAttribute('data-ver-copy');
          var link = document.getElementById('ver-' + kind);
          var url = kind === 'page' ? 'https://cntaxtools.com/' : link.getAttribute('href');
          copy(url);
        });
      });
    })();
  })();

  /* ----------------------------------------------------------------------
     6. Cuộn mượt tới anchor + đưa focus về đích
     ---------------------------------------------------------------------- */
  function headerOffset() { return (hdr ? hdr.offsetHeight : 0) + 14; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id === '#') return;
    var target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: REDUCED ? 'auto' : 'smooth' });
    target.setAttribute('tabindex', '-1');
    window.setTimeout(function () { target.focus({ preventScroll: true }); }, REDUCED ? 0 : 620);
    if (history.replaceState) history.replaceState(null, '', id);
  });

  /* ----------------------------------------------------------------------
     7. Reveal — luôn có lưới an toàn, không bao giờ ẩn vĩnh viễn
     ---------------------------------------------------------------------- */
  var revealables = $$('[data-rv]');
  function revealAll() { revealables.forEach(function (el) { el.classList.add('is-in'); }); }
  if (revealables.length) {
    if (REDUCED || !('IntersectionObserver' in window) || document.visibilityState === 'hidden') {
      revealAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealables.forEach(function (el) { io.observe(el); });
    }
    window.setTimeout(revealAll, 5000);
  }

  /* ----------------------------------------------------------------------
     8. Đánh dấu mục đang xem
     ---------------------------------------------------------------------- */
  var sections = $$('main section[id]');
  var navLinks = $$('.nav a[href^="#"]');
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { sio.observe(s); });
  }
  (function installDownloadHelp() {
    var button = document.getElementById('install-copy-link');
    var input = document.getElementById('install-download-link');
    var status = document.getElementById('install-copy-status');
    if (!button || !input || !status) return;
    button.addEventListener('click', async function () {
      button.disabled = true;
      try {
        var url = dl.resolve ? await dl.resolve() : portableUrl();
        input.value = url || input.value;
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(input.value);
        status.textContent = 'Đã sao chép. Mở Chrome, dán vào thanh địa chỉ rồi nhấn Enter.';
      } catch (_) {
        input.focus(); input.select();
        status.textContent = 'Hãy nhấn Ctrl + C để sao chép link đã chọn, rồi dán vào Chrome.';
      } finally { button.disabled = false; }
    });
  })();

  /* Chia sẻ trang */
  (function sharePage() {
    var buttons = $$('[data-share]');
    var copyBtn = document.getElementById('share-copy');
    var status = document.getElementById('share-status');
    if (!buttons.length && !copyBtn) return;

    var canonical = document.querySelector('link[rel="canonical"]');
    var url = canonical ? canonical.href : location.href.split('#')[0];
    var text = 'CN Tax Tools (CNTaxTools) — công cụ hỗ trợ kế toán: tải hóa đơn điện tử, quản lý MST, đối chiếu sao kê.';

    function note(message) { if (status) status.textContent = message; }

    async function copyLink() {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url);
        note('Đã sao chép liên kết. Cảm ơn bạn đã chia sẻ!');
      } catch (_) {
        note('Hãy sao chép địa chỉ trên thanh trình duyệt để chia sẻ: ' + url);
      }
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', async function () {
        if (navigator.share) {
          try {
            await navigator.share({ title: 'CN Tax Tools (CNTaxTools)', text: text, url: url });
            note('Cảm ơn bạn đã chia sẻ!');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        copyLink();
      });
    });

    if (copyBtn) copyBtn.addEventListener('click', copyLink);
  })();
})();