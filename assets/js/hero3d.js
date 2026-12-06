/* ==========================================================================
   CNTaxTools — cảnh 3D khối mở đầu (trang chủ 2026)
   Ý tưởng lấy từ chính sản phẩm: một chồng hoá đơn điện tử lộn xộn, tự bay
   vào ngăn theo từng mã số thuế. Không dùng mạng, không phụ thuộc gì ngoài
   three.min.js nằm trong dự án.

   - Khung chứa: [data-hero3d] (một khung bất kỳ, CSS lo kích thước)
   - Không có WebGL, hoặc người dùng bật "giảm chuyển động": không dựng cảnh,
     khung nhận class is-off và bản tĩnh (ảnh + quầng sáng) hiện ra.
   ========================================================================== */
(function () {
  'use strict';

  var HOST_SEL = '[data-hero3d]';
  var hosts = document.querySelectorAll(HOST_SEL);
  if (!hosts.length || !window.THREE) return;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SMALL = window.matchMedia('(max-width: 640px)').matches;

  Array.prototype.forEach.call(hosts, boot);

  function boot(host) {
    var canvas = host.querySelector('canvas');
    if (!canvas) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !SMALL, alpha: true, powerPreference: 'low-power' });
    } catch (err) {
      host.classList.add('is-off');
      return;
    }
    if (!renderer || !renderer.getContext()) { host.classList.add('is-off'); return; }

    if (REDUCED) { host.classList.add('is-off'); renderer.dispose(); return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SMALL ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 1.15, 9.6);
    camera.lookAt(0, -0.2, 0);

    /* ---------------- Ánh sáng: 3 lớp, không cháy trắng ---------------- */
    scene.add(new THREE.AmbientLight(0x2a5560, 0.9));

    var key = new THREE.DirectionalLight(0xfff1dd, 1.55);
    key.position.set(3.2, 4.4, 5);
    scene.add(key);

    var rimTeal = new THREE.PointLight(0x37e8c8, 7, 24, 2);
    rimTeal.position.set(-4.6, 1.6, -2.4);
    scene.add(rimTeal);

    var rimWarm = new THREE.PointLight(0xffb877, 5.2, 24, 2);
    rimWarm.position.set(4.4, -1.8, -2.8);
    scene.add(rimWarm);

    var backRim = new THREE.DirectionalLight(0x9fd8ff, 0.55);
    backRim.position.set(-1.5, 2.2, -6);
    scene.add(backRim);

    /* ---------------- Quầng sáng nền ---------------- */
    var glowTex = radialTexture(256, 'rgba(55,232,200,0.62)', 'rgba(55,232,200,0)');
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.52, depthWrite: false }));
    glow.scale.set(9, 9, 1);
    glow.position.set(0.4, 0.2, -3.2);
    scene.add(glow);

    var glow2 = new THREE.Sprite(new THREE.SpriteMaterial({
      map: radialTexture(256, 'rgba(255,184,119,0.5)', 'rgba(255,184,119,0)'),
      transparent: true, opacity: 0.34, depthWrite: false
    }));
    glow2.scale.set(7, 7, 1);
    glow2.position.set(2.6, -1.4, -4);
    scene.add(glow2);

    /* ---------------- Hoá đơn: giấy thật, có vân, hơi cong ---------------- */
    var paperTex = invoiceTexture(512, 700);
    var paperMat = new THREE.MeshStandardMaterial({
      map: paperTex, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide
    });
    var paperGeo = new THREE.PlaneGeometry(2.1, 2.9, 14, 18);
    // Cong nhẹ theo chiều dọc + mép vênh, để không ra tấm thẻ phẳng
    (function curl() {
      var p = paperGeo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i);
        var u = x / 1.05, v = y / 1.45;
        p.setZ(i, 0.09 * (1 - u * u) * Math.cos(v * 0.7) + 0.02 * Math.sin(u * 3.1));
      }
      paperGeo.computeVertexNormals();
    })();

    var SHEETS = SMALL ? 4 : 5;
    var papers = [];
    var i;
    for (i = 0; i < SHEETS; i++) {
      var mesh = new THREE.Mesh(paperGeo, paperMat.clone());
      mesh.material.transparent = true;
      scene.add(mesh);
      papers.push({
        mesh: mesh,
        phase: i / SHEETS,                // lệch nhịp để luôn có tờ đang bay
        lift: 0,
        slot: i % 3,
        start: new THREE.Vector3(),
        end: new THREE.Vector3(),
        ctrl: new THREE.Vector3(),
        flying: false,
        spin: (Math.random() - 0.5) * 0.5
      });
    }

    /* ---------------- Hai ngăn đựng (theo MST) ---------------- */
    var trayMat = new THREE.MeshStandardMaterial({ color: 0x14333d, roughness: 0.62, metalness: 0.12 });
    var trayEdge = new THREE.MeshStandardMaterial({ color: 0x1f5f63, roughness: 0.48, metalness: 0.2 });
    var traySlots = [];
    var trayX = [2.35, 2.35];
    var trayZ = [-0.55, 0.95];
    var trayY = [-0.62, -0.62];

    for (i = 0; i < 2; i++) {
      var tray = new THREE.Group();
      var base = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.09, 1.32), trayMat);
      base.position.set(0, 0, 0);
      tray.add(base);

      var lip = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.22, 0.06), trayEdge);
      lip.position.set(0, 0.11, 0.66);
      tray.add(lip);

      var tab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.3), trayEdge);
      tab.position.set(-0.9, 0.07, -0.62);
      tray.add(tab);

      tray.position.set(trayX[i], trayY[i], trayZ[i]);
      tray.rotation.set(-0.06, i === 0 ? -0.16 : -0.09, 0);
      scene.add(tray);

      for (var s = 0; s < 3; s++) {
        traySlots.push(new THREE.Vector3(
          trayX[i] + (s - 1) * 0.74 + 0.06,
          trayY[i] + 0.1 + s * 0.012 + 0.02,
          trayZ[i] + (s - 1) * 0.16
        ));
      }
    }

    /* ---------------- Hạt sáng bay (bụi trên bàn) ---------------- */
    var COUNT = SMALL ? 90 : 170;
    var pos = new Float32Array(COUNT * 3);
    for (i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1.5;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0x8ff3e0, size: 0.045, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(dust);

    /* ---------------- Con trỏ + cuộn ---------------- */
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    var scrollP = 0;
    var running = true;
    var visible = true;

    function onPointer(e) {
      var r = host.getBoundingClientRect();
      var cx = (e.clientX - r.left) / r.width;
      var cy = (e.clientY - r.top) / r.height;
      ptr.tx = Math.max(-1, Math.min(1, (cx - 0.5) * 2));
      ptr.ty = Math.max(-1, Math.min(1, (cy - 0.5) * 2));
    }
    function onLeave() { ptr.tx = 0; ptr.ty = 0; }
    host.addEventListener('pointermove', onPointer, { passive: true });
    host.addEventListener('pointerleave', onLeave, { passive: true });
    host.addEventListener('pointercancel', onLeave, { passive: true });

    function onScroll() {
      var r = host.getBoundingClientRect();
      var h = Math.max(1, r.height);
      scrollP = Math.max(0, Math.min(1, -r.top / (h * 0.9)));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------------- Vòng lặp duy nhất ---------------- */
    var clock = new THREE.Clock();
    var tmp = new THREE.Vector3();
    var sortTargets = [4, 2];  // mỗi ngăn nhận mấy tờ trong một vòng
    var served = [0, 0];

    function pileWorld(out, phase, time) {
      var a = time * 0.62 + phase * Math.PI * 2;
      var radius = 0.10 + (phase * 0.5) * 0.16;
      out.set(-1.95 + Math.cos(a) * radius, -0.95 + phase * 0.05 + Math.sin(a * 1.5) * 0.03, 0.15 + Math.sin(a) * radius);
      return out;
    }

    function step(dt) {
      var t = clock.getElapsedTime();

      ptr.x += (ptr.tx - ptr.x) * 0.055;
      ptr.y += (ptr.ty - ptr.y) * 0.055;

      // Nhóm nghiêng theo con trỏ (parallax nhiều lớp: quầng sáng đi xa hơn)
      glow.position.x = 0.4 + ptr.x * 0.5;
      glow.position.y = 0.2 - ptr.y * 0.35;
      glow2.position.x = 2.6 + ptr.x * 0.85;
      glow2.position.y = -1.4 - ptr.y * 0.6;

      camera.position.x = ptr.x * 0.42;
      camera.position.y = 1.15 - ptr.y * 0.3 - scrollP * 0.35;
      camera.lookAt(ptr.x * 0.18, -0.2 + scrollP * 0.3, 0);

      var scale = 1 - 0.22 * scrollP;
      var gy = scrollP * 0.55;
      if (dust.parent) dust.rotation.y = t * 0.02;

      for (var k = 0; k < papers.length; k++) {
        var p = papers[k];
        var cyc = 8.4;
        var ph = ((t + p.phase * cyc) % cyc) / cyc;   // 0..1

        if (ph < 0.12) {
          // Nằm trong chồng, chờ tới lượt
          pileWorld(p.mesh.position, p.phase, t);
          p.mesh.rotation.set(-0.35 + Math.sin(t * 0.8 + p.phase * 6) * 0.02, t * 0.22, Math.sin(t * 0.6 + k) * 0.05);
          p.mesh.scale.setScalar(0.92 * scale);
          p.mesh.position.multiplyScalar(scale);
          p.mesh.position.y += gy;
          p.mesh.material.opacity = 0.95;
          p.flying = false;
        } else if (ph < 0.5) {
          // Bay từ chồng vào ngăn: chọn ngăn theo lượt
          if (!p.flying) {
            p.flying = true;
            p.start.copy(p.mesh.position);
            var trayIdx = (k % 2);
            if (served[trayIdx] >= sortTargets[trayIdx]) served[trayIdx] = 0;
            var slotIdx = served[trayIdx]++;
            var slotPos = traySlots[trayIdx * 3 + slotIdx % 3];
            p.end.copy(slotPos);
            p.ctrl.copy(p.start).add(p.end).multiplyScalar(0.5);
            p.ctrl.y += 1.5;
            p.ctrl.x += 0.35;
            p.spin = (Math.random() - 0.5) * 0.6;
          }
          var u = (ph - 0.12) / 0.38;
          var e = u * u * (3 - 2 * u);
          var a1 = (1 - e) * (1 - e), b1 = 2 * (1 - e) * e, c1 = e * e;
          tmp.set(
            a1 * p.start.x + b1 * p.ctrl.x + c1 * p.end.x,
            a1 * p.start.y + b1 * p.ctrl.y + c1 * p.end.y,
            a1 * p.start.z + b1 * p.ctrl.z + c1 * p.end.z
          );
          p.mesh.position.copy(tmp).multiplyScalar(scale);
          p.mesh.position.y += gy;
          p.mesh.rotation.set(
            -0.35 + e * 0.42,
            (1 - e) * (t * 0.22) + e * -0.1,
            0.05 + Math.sin(e * Math.PI) * p.spin + e * 0.03
          );
          p.mesh.scale.setScalar(scale);
          p.mesh.material.opacity = 0.95;
        } else if (ph < 0.92) {
          // Nằm gọn trong ngăn, rung nhẹ rồi nằm yên
          tmp.copy(p.end).multiplyScalar(scale);
          tmp.y += gy + Math.sin(Math.min(1, (ph - 0.5) * 12) * Math.PI) * 0.03;
          p.mesh.position.lerp(tmp, 0.16);
          p.mesh.rotation.set(-0.35 + 0.07, p.mesh.rotation.y * 0.8, p.mesh.rotation.z * 0.85);
          p.mesh.scale.setScalar(scale);
          p.mesh.material.opacity = 0.95;
        } else {
          // Tan đi rồi về chồng
          var f = 1 - (ph - 0.92) / 0.08;
          tmp.copy(p.end).multiplyScalar(scale);
          tmp.y += gy;
          p.mesh.position.lerp(tmp, 0.3);
          p.mesh.material.opacity = Math.max(0, f) * 0.95;
          p.mesh.rotation.set(-0.35 + 0.07, 0, 0);
          if (f <= 0.02) { p.flying = false; served[0] = served[1] = 0; }
        }
      }

      renderer.render(scene, camera);
    }

    /* ---------------- Vòng lặp có cửa sổ kiểm soát ---------------- */
    var raf = 0;
    function loop() {
      raf = 0;
      if (!running) return;
      step(1 / 60);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) start(); else stop();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { rootMargin: '120px' }).observe(host);
    } else {
      start();
    }

    /* ---------------- Kích thước ---------------- */
    function resize() {
      var w = host.clientWidth || 1;
      var h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
    else window.addEventListener('resize', resize, { passive: true });
    resize();
    start();

    window.addEventListener('pagehide', function () {
      stop();
      renderer.dispose();
    });

    host.classList.add('is-live');
  }

  /* ---------------- Kết cấu hoá đơn vẽ bằng canvas ---------------- */
  function invoiceTexture(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');

    // Giấy
    var bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#fdfefd');
    bg.addColorStop(0.55, '#f4faf8');
    bg.addColorStop(1, '#e8f2ef');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Dải đầu hoá đơn
    g.fillStyle = '#0b6f63';
    g.fillRect(0, 0, w, h * 0.135);

    // Tiêu đề: vài vạch sáng trên dải
    g.fillStyle = 'rgba(255,255,255,0.86)';
    g.fillRect(w * 0.07, h * 0.042, w * 0.34, h * 0.016);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect(w * 0.07, h * 0.078, w * 0.22, h * 0.011);

    // Mã hoá đơn giả lập dạng khối vạch (minh hoạ, không phải số liệu thật)
    g.fillStyle = '#0f2f3a';
    var bx = w * 0.72, by = h * 0.03;
    for (var i = 0; i < 22; i++) {
      var bw = (i % 3 === 0 ? 3 : 1.4);
      if (i % 5 === 0) g.fillRect(bx + i * 2.6, by, bw, h * 0.055);
      else g.fillRect(bx + i * 2.6, by, bw, h * 0.055 * (0.6 + ((i * 7) % 5) / 10));
    }

    // Dòng kẻ nội dung
    g.fillStyle = 'rgba(16,47,58,0.16)';
    var y = h * 0.185;
    var rows = 13;
    for (var r = 0; r < rows; r++) {
      var long = r % 4 === 3;
      g.fillRect(w * 0.08, y, w * (long ? 0.84 : 0.5 + ((r * 13) % 30) / 100), h * 0.008);
      y += h * 0.036;
    }

    // Bảng tổng: khung mảnh
    g.strokeStyle = 'rgba(16,47,58,0.22)';
    g.lineWidth = 1.4;
    g.strokeRect(w * 0.08, h * 0.64, w * 0.84, h * 0.19);
    g.fillStyle = 'rgba(11,111,99,0.16)';
    g.fillRect(w * 0.08, h * 0.64, w * 0.84, h * 0.032);
    g.fillStyle = 'rgba(16,47,58,0.14)';
    g.fillRect(w * 0.10, h * 0.70, w * 0.36, h * 0.009);
    g.fillRect(w * 0.10, h * 0.755, w * 0.28, h * 0.009);
    g.fillRect(w * 0.55, h * 0.70, w * 0.30, h * 0.009);
    g.fillRect(w * 0.55, h * 0.755, w * 0.22, h * 0.009);

    // Con dấu đỏ
    g.save();
    g.translate(w * 0.7, h * 0.895);
    g.rotate(-0.12);
    g.strokeStyle = 'rgba(178,58,46,0.5)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, w * 0.088, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, w * 0.062, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(178,58,46,0.35)';
    g.fillRect(-w * 0.05, -h * 0.004, w * 0.10, h * 0.008);
    g.restore();

    // Chữ ký: đường nguệch ngoạc
    g.strokeStyle = 'rgba(16,47,58,0.3)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.12, h * 0.9);
    g.bezierCurveTo(w * 0.18, h * 0.86, w * 0.2, h * 0.94, w * 0.26, h * 0.89);
    g.stroke();

    // Vân giấy
    var noise = g.getImageData(0, 0, w, h);
    var d = noise.data;
    for (var n = 0; n < d.length; n += 4) {
      var v = (Math.random() - 0.5) * 10;
      d[n] += v; d[n + 1] += v; d[n + 2] += v;
    }
    g.putImageData(noise, 0, 0);

    var tex = new THREE.CanvasTexture(c);
    if ('sRGBEncoding' in THREE) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function radialTexture(size, inner, outer) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    var grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grd.addColorStop(0, inner);
    grd.addColorStop(1, outer);
    g.fillStyle = grd;
    g.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }

  // Nếu cảnh không dựng được (lỗi bất ngờ), hiện bản tĩnh thay vì khung trống
  window.addEventListener('error', function () {
    Array.prototype.forEach.call(document.querySelectorAll(HOST_SEL + ':not(.is-live)'), function (h) {
      h.classList.add('is-off');
    });
  });
})();
