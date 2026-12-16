/* ==========================================================================
   CNTaxTools — nền vũ trụ, hiệu ứng theo con trỏ (khối mở đầu)
   Vẽ bằng canvas 2D ở devicePixelRatio nên nét, không mờ.

   Bản này sửa ba lỗi của bản trước:
   - Sao sáng có "tia" mảnh như ảnh chụp thiên văn, KHÔNG còn quầng nhoè thành
     đốm bokeh.
   - Vệt sao chỉ hiện khi con trỏ thật sự đang di chuyển và chỉ quanh con trỏ,
     nên nền đứng yên thì sạch.
   - Thêm dải Ngân Hà mờ chạy chéo, tinh vân to hơn nhưng nhạt hơn: có chiều
     sâu thay vì một màu teal phẳng.

   Dùng: <div data-cosmos><canvas></canvas></div>
   ========================================================================== */
(function () {
  'use strict';

  var hosts = document.querySelectorAll('[data-cosmos]');
  if (!hosts.length) return;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Điện thoại / máy không có chuột chỉ vẽ một khung tĩnh: vẽ liên tục làm
  // trang đơ và tốn pin mà không có con trỏ để đi theo.
  var STILL = REDUCED || !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var woke = false;

  Array.prototype.forEach.call(hosts, boot);

  function boot(host) {
    var canvas = host.querySelector('canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 1, H = 1;

    var far = [];      // sao nền: nhỏ, rất nhạt, nhiều
    var near = [];     // sao nổi: có tia
    var shooting = [];
    var nextShot = 3 + Math.random() * 4;

    var ptr = {
      x: 0.5, y: 0.5, tx: 0.5, ty: 0.5,
      speed: 0, lastX: 0.5, lastY: 0.5
    };

    /* ---------------------------------------------------------------- build */
    function build() {
      far = []; near = [];
      var area = W * H;
      var farCount = Math.round(Math.min(620, Math.max(160, area / 1900)));
      var nearCount = Math.round(Math.min(70, Math.max(16, area / 22000)));

      var i;
      for (i = 0; i < farCount; i++) {
        far.push({
          x: Math.random(), y: Math.random(),
          z: 0.3 + Math.random() * 0.7,
          r: 0.35 + Math.random() * 0.55,
          a: 0.14 + Math.random() * 0.4,
          tw: Math.random() * Math.PI * 2,
          sp: 0.3 + Math.random() * 0.9
        });
      }
      for (i = 0; i < nearCount; i++) {
        var z = Math.random();
        near.push({
          x: Math.random(), y: Math.random(),
          z: 0.45 + z * 0.55,
          r: 0.9 + z * 1.15,
          tw: Math.random() * Math.PI * 2,
          sp: 0.5 + Math.random() * 1.2,
          warm: Math.random() < 0.22,
          tia: 0.6 + Math.random() * 0.9   // độ dài tia
        });
      }
    }

    /* ------------------------------------------------------------ tương tác */
    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      ptr.tx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      ptr.ty = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      var d = Math.abs(ptr.tx - ptr.lastX) + Math.abs(ptr.ty - ptr.lastY);
      ptr.speed = Math.min(1, ptr.speed + d * 12);
      ptr.lastX = ptr.tx; ptr.lastY = ptr.ty;
    }, { passive: true });

    host.addEventListener('pointerleave', function () {
      ptr.tx = 0.5; ptr.ty = 0.5;
    }, { passive: true });

    /* ----------------------------------------------------------------- vẽ */
    function render(t, still) {
      var ox = (ptr.x - 0.5) * 2;
      var oy = (ptr.y - 0.5) * 2;
      var pgx = ptr.x * W;
      var pgy = ptr.y * H;

      // Nền sâu
      var bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 0, W * 0.5, H * 0.44, Math.max(W, H) * 0.9);
      bg.addColorStop(0, '#0a2a31');
      bg.addColorStop(0.38, '#061c25');
      bg.addColorStop(0.72, '#04101a');
      bg.addColorStop(1, '#02060b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';

      // --- Dải Ngân Hà: một vệt sáng chéo, rất mờ
      ctx.save();
      ctx.translate(W * 0.5, H * 0.46);
      ctx.rotate(-0.42);
      var bandW = Math.max(W, H) * 1.5;
      var bandH = Math.min(W, H) * 0.42;
      var band = ctx.createLinearGradient(0, -bandH / 2, 0, bandH / 2);
      band.addColorStop(0, 'rgba(150,190,235,0)');
      band.addColorStop(0.36, 'rgba(150,190,235,0.055)');
      band.addColorStop(0.5, 'rgba(196,222,255,0.085)');
      band.addColorStop(0.64, 'rgba(150,190,235,0.055)');
      band.addColorStop(1, 'rgba(150,190,235,0)');
      ctx.fillStyle = band;
      ctx.fillRect(-bandW / 2, -bandH / 2, bandW, bandH);
      ctx.restore();

      // --- Tinh vân: thưa, to, nhạt
      var blobs = [
        { x: 0.2 + Math.sin(t * 0.043) * 0.04, y: 0.32 + Math.cos(t * 0.035) * 0.04, r: 0.85, c: '26,168,158', a: 0.11 },
        { x: 0.8 + Math.cos(t * 0.031) * 0.05, y: 0.66 + Math.sin(t * 0.027) * 0.04, r: 0.7, c: '58,72,158', a: 0.10 },
        { x: 0.62 + Math.sin(t * 0.023 + 1.4) * 0.06, y: 0.14 + Math.cos(t * 0.038) * 0.04, r: 0.5, c: '150,104,54', a: 0.06 }
      ];
      for (var b = 0; b < blobs.length; b++) {
        var bl = blobs[b];
        var cx = (bl.x + ox * (0.012 + b * 0.005)) * W;
        var cy = (bl.y + oy * (0.010 + b * 0.004)) * H;
        var rr = bl.r * Math.max(W, H);
        var g1 = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        g1.addColorStop(0, 'rgba(' + bl.c + ',' + bl.a + ')');
        g1.addColorStop(0.5, 'rgba(' + bl.c + ',' + (bl.a * 0.36) + ')');
        g1.addColorStop(1, 'rgba(' + bl.c + ',0)');
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- Quầng con trỏ: hẹp, chỉ đủ thấy
      var pgr = Math.min(W, H) * 0.3;
      var pg = ctx.createRadialGradient(pgx, pgy, 0, pgx, pgy, pgr);
      pg.addColorStop(0, 'rgba(64,236,210,0.10)');
      pg.addColorStop(0.5, 'rgba(64,236,210,0.032)');
      pg.addColorStop(1, 'rgba(64,236,210,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, W, H);

      // --- Sao nền
      var i, s;
      for (i = 0; i < far.length; i++) {
        s = far[i];
        var depth = 0.3 + s.z;
        var sx = s.x * W + ox * 16 * depth;
        var sy = s.y * H + oy * 12 * depth;
        if (!still) {
          sx += Math.sin(t * 0.05 + s.tw) * 1.1 * s.z;
          sy += Math.cos(t * 0.043 + s.tw * 0.7) * 0.9 * s.z;
        }
        var a = s.a * (still ? 1 : 0.72 + 0.28 * Math.sin(t * s.sp + s.tw));
        ctx.fillStyle = 'rgba(232,242,255,' + a.toFixed(3) + ')';
        ctx.fillRect(sx, sy, s.r, s.r);
      }

      // --- Sao nổi: lõi nét + tia mảnh, không đuôi
      var reach = Math.min(W, H) * 0.3;

      for (i = 0; i < near.length; i++) {
        s = near[i];
        var d2 = 0.4 + s.z;
        var nx = s.x * W + ox * 40 * d2;
        var ny = s.y * H + oy * 30 * d2;
        if (!still) {
          nx += Math.sin(t * 0.07 + s.tw) * 2.2 * s.z;
          ny += Math.cos(t * 0.061 + s.tw * 0.8) * 1.7 * s.z;
        }

        var dx = nx - pgx, dy = ny - pgy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var near01 = dist < reach ? 1 - dist / reach : 0;

        // Thấu kính: sao gần con trỏ bị hút nhẹ vào, không vẽ đuôi
        if (near01 > 0) {
          var pull = 7.5 * near01 * near01 * (0.45 + ptr.speed);
          nx -= (dx / (dist || 1)) * pull;
          ny -= (dy / (dist || 1)) * pull;
        }

        var tw = still ? 1 : 0.82 + 0.18 * Math.sin(t * s.sp + s.tw);
        var base = s.warm ? '255,226,190' : '228,242,255';
        var rr = s.r * (1 + near01 * 0.35);
        var alpha = Math.min(1, (0.55 + 0.45 * tw) * (1 + near01 * 0.55));

        // tia chữ thập, mảnh và ngắn
        if (s.z > 0.62) {
          var tl = s.r * 5.2 * s.tia * (1 + near01 * 0.5);
          var tiaA = 0.18 * alpha;
          var hg = ctx.createLinearGradient(nx - tl, ny, nx + tl, ny);
          hg.addColorStop(0, 'rgba(' + base + ',0)');
          hg.addColorStop(0.5, 'rgba(' + base + ',' + tiaA.toFixed(3) + ')');
          hg.addColorStop(1, 'rgba(' + base + ',0)');
          ctx.strokeStyle = hg; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(nx - tl, ny); ctx.lineTo(nx + tl, ny); ctx.stroke();

          var vg2 = ctx.createLinearGradient(nx, ny - tl, nx, ny + tl);
          vg2.addColorStop(0, 'rgba(' + base + ',0)');
          vg2.addColorStop(0.5, 'rgba(' + base + ',' + tiaA.toFixed(3) + ')');
          vg2.addColorStop(1, 'rgba(' + base + ',0)');
          ctx.strokeStyle = vg2; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(nx, ny - tl); ctx.lineTo(nx, ny + tl); ctx.stroke();
        }

        // lõi: tròn, gọn
        var core = ctx.createRadialGradient(nx, ny, 0, nx, ny, rr * 1.7);
        core.addColorStop(0, 'rgba(255,255,255,' + alpha.toFixed(3) + ')');
        core.addColorStop(0.55, 'rgba(' + base + ',' + (alpha * 0.55).toFixed(3) + ')');
        core.addColorStop(1, 'rgba(' + base + ',0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(nx, ny, rr * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- Sao băng
      if (!still) {
        if (t > nextShot) {
          nextShot = t + 4 + Math.random() * 6;
          shooting.push({
            x: W * (0.15 + Math.random() * 0.7),
            y: H * (0.05 + Math.random() * 0.3),
            vx: (Math.random() < 0.5 ? 1 : -1) * (0.75 + Math.random() * 0.4),
            vy: 0.5 + Math.random() * 0.35,
            life: 0,
            max: 40 + Math.random() * 26,
            len: 120 + Math.random() * 110
          });
        }
        for (var k = shooting.length - 1; k >= 0; k--) {
          var sh = shooting[k];
          sh.life += 1;
          sh.x += sh.vx * 9;
          sh.y += sh.vy * 9;
          var fade = 1 - sh.life / sh.max;
          if (fade <= 0) { shooting.splice(k, 1); continue; }
          var txx = sh.x - sh.vx * sh.len, tyy = sh.y - sh.vy * sh.len;
          var sgg = ctx.createLinearGradient(sh.x, sh.y, txx, tyy);
          sgg.addColorStop(0, 'rgba(235,255,252,' + (0.6 * fade).toFixed(3) + ')');
          sgg.addColorStop(1, 'rgba(235,255,252,0)');
          ctx.strokeStyle = sgg;
          ctx.lineWidth = 1.3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(txx, tyy);
          ctx.stroke();
        }
      }

      ctx.globalCompositeOperation = 'source-over';

      // Tối bốn mép cho chữ đọc rõ
      var vgv = ctx.createRadialGradient(W * 0.5, H * 0.46, Math.min(W, H) * 0.3, W * 0.5, H * 0.46, Math.max(W, H) * 0.8);
      vgv.addColorStop(0, 'rgba(2,7,11,0)');
      vgv.addColorStop(1, 'rgba(2,7,11,0.7)');
      ctx.fillStyle = vgv;
      ctx.fillRect(0, 0, W, H);
    }

    /* -------------------------------------------------------------- vòng lặp */
    var raf = 0, running = true, visible = false, t0 = 0;

    function frame(now) {
      raf = 0;
      if (!running) return;
      if (!t0) t0 = now;
      var t = (now - t0) / 1000;
      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      ptr.speed *= 0.9;
      render(t, false);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && woke && running && visible && !document.hidden) raf = requestAnimationFrame(frame); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    function resize() {
      W = host.clientWidth || 1;
      H = host.clientHeight || 1;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      if (!woke) render(8, true);
    }

    if (STILL) {
      resize();
      if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); }).observe(host);
    } else {
      host.addEventListener('pointermove', function () { woke = true; start(); }, { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          visible = en[0].isIntersecting;
          if (visible) start(); else stop();
        }, { rootMargin: '120px' }).observe(host);
      } else { visible = true; start(); }

      document.addEventListener('visibilitychange', function () {
        running = !document.hidden;
        if (running) start(); else stop();
      });

      if ('ResizeObserver' in window) {
        var rt = 0;
        new ResizeObserver(function () {
          if (rt) return;
          rt = window.setTimeout(function () { rt = 0; resize(); }, 160);
        }).observe(host);
      } else {
        window.addEventListener('resize', resize, { passive: true });
      }
      resize();
    }

    host.classList.add('is-live');
  }
})();
