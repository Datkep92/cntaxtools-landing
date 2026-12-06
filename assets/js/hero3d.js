/* ==========================================================================
   CNTaxTools — cảnh "ngăn hồ sơ" cho khối mở đầu (kịch bản A)
   Ba ngăn trên mặt bàn: ngăn trái là chồng hoá đơn chưa xếp, hai ngăn phải là
   hai mã số thuế. Từng tờ tự nhấc lên, bay theo đường vòng cung và nằm gọn
   vào ngăn của mình.

   Nguyên tắc chống "xấu" của bản trước:
   - Giấy là khối có độ dày thật (1.6 cm quy đổi), nằm phẳng trên bàn, nhìn
     từ trên xuống chéo — không bao giờ để tờ giấy dựng đứng như tấm thẻ.
   - Có bóng đổ thật (một đèn chính duy nhất đổ bóng) nên giấy "nằm" trên bàn.
   - Tone mapping ACES + ánh sáng dịu: trắng giấy không cháy thành đốm sáng.
   - Không có WebGL hoặc giảm chuyển động: không dựng cảnh, khung nhận class
     is-off và hiện bản tĩnh.
   ========================================================================== */
(function () {
  'use strict';

  var hosts = document.querySelectorAll('[data-hero3d]');
  if (!hosts.length || !window.THREE) return;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SMALL = window.matchMedia('(max-width: 640px)').matches;

  Array.prototype.forEach.call(hosts, boot);

  function boot(host) {
    var canvas = host.querySelector('canvas');
    if (!canvas) return;

    if (REDUCED) { host.classList.add('is-off'); return; }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !SMALL, alpha: true, powerPreference: 'low-power' });
    } catch (e) { host.classList.add('is-off'); return; }
    if (!renderer || !renderer.getContext()) { host.classList.add('is-off'); return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, SMALL ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
    if ('ACESFilmicToneMapping' in THREE) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
    }
    renderer.shadowMap.enabled = true;
    if ('PCFSoftShadowMap' in THREE) renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

    /* Khung ngắm: luôn ôm đủ ba ngăn, dù khung cao hay rộng */
    var TARGET = new THREE.Vector3(0, -0.55, 0.1);
    var FIT_W = 8.6, FIT_H = 5.9;
    var camDir = new THREE.Vector3(0.26, 0.62, 0.74).normalize();
    var camDist = 10;
    function fitCamera() {
      var half = Math.tan(camera.fov * Math.PI / 360);
      var dV = (FIT_H / 2) / half;
      var dH = (FIT_W / 2) / (half * Math.max(0.2, camera.aspect));
      camDist = Math.max(dV, dH) * 1.06;
    }
    fitCamera();
    camera.position.copy(TARGET).addScaledVector(camDir, camDist);
    camera.lookAt(TARGET);

    /* ---------------- Ánh sáng: dịu, rõ khối, không ám teal cả khung ---------------- */
    scene.add(new THREE.HemisphereLight(0x8fb6bb, 0x03100f, 0.34));

    var sun = new THREE.DirectionalLight(0xfff1dc, 1.55);
    sun.position.set(4.2, 7.5, 4.6);
    if (renderer.shadowMap.enabled) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 22;
      sun.shadow.camera.left = -7;
      sun.shadow.camera.right = 7;
      sun.shadow.camera.top = 6;
      sun.shadow.camera.bottom = -6;
      sun.shadow.bias = -0.0012;
      sun.shadow.radius = 2;
    }
    scene.add(sun);

    var tealRim = new THREE.PointLight(0x37e8c8, 1.0, 18, 2);
    tealRim.position.set(-5.5, 2.2, -2.6);
    scene.add(tealRim);

    var warmRim = new THREE.PointLight(0xffb877, 0.9, 18, 2);
    warmRim.position.set(5.2, 1.4, -3.4);
    scene.add(warmRim);

    /* ---------------- Quầng nền: rất nhẹ, không phủ lên giấy ---------------- */
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: radialTexture(256, 'rgba(55,232,200,0.5)', 'rgba(55,232,200,0)'),
      transparent: true, opacity: 0.10, depthWrite: false
    }));
    glow.scale.set(11, 11, 1);
    glow.position.set(0, 0.4, -4.5);
    scene.add(glow);

    /* ---------------- Mặt bàn + vùng sáng dưới ba ngăn ---------------- */
    var desk = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 18),
      new THREE.MeshStandardMaterial({ color: 0x071519, roughness: 0.72, metalness: 0.05 })
    );
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -1.0;
    desk.receiveShadow = renderer.shadowMap.enabled;
    scene.add(desk);

    var pool = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 7.4),
      new THREE.MeshBasicMaterial({
        map: radialTexture(256, 'rgba(255,244,226,0.30)', 'rgba(255,244,226,0)'),
        transparent: true, depthWrite: false
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, -0.992, 0.1);
    scene.add(pool);

    /* ---------------- Ngăn hồ sơ ---------------- */
    var TRAY_W = 1.95, TRAY_D = 2.25;
    var trayMat = new THREE.MeshStandardMaterial({ color: 0x0f272e, roughness: 0.55, metalness: 0.18 });
    var trayInner = new THREE.MeshStandardMaterial({ color: 0x071a1f, roughness: 0.8, metalness: 0.08 });
    var labelMat = new THREE.MeshStandardMaterial({ color: 0x2a7c7c, roughness: 0.5, metalness: 0.2 });

    function makeTray(x, labelTone) {
      var g = new THREE.Group();

      var base = new THREE.Mesh(new THREE.BoxGeometry(TRAY_W, 0.07, TRAY_D), trayInner);
      base.position.y = 0.035;
      g.add(base);

      var wallBack = new THREE.Mesh(new THREE.BoxGeometry(TRAY_W, 0.34, 0.055), trayMat);
      wallBack.position.set(0, 0.17, -TRAY_D / 2 + 0.03);
      g.add(wallBack);

      [-1, 1].forEach(function (s) {
        var wall = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, TRAY_D), trayMat);
        wall.position.set(s * (TRAY_W / 2 - 0.03), 0.13, 0);
        g.add(wall);
      });

      var wallFront = new THREE.Mesh(new THREE.BoxGeometry(TRAY_W, 0.15, 0.055), trayMat);
      wallFront.position.set(0, 0.075, TRAY_D / 2 - 0.03);
      g.add(wallFront);

      var label = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.018, 0.24), labelMat.clone());
      label.material.color.setHex(labelTone);
      label.position.set(-TRAY_W / 4 - 0.05, 0.16, TRAY_D / 2 + 0.02);
      label.rotation.x = -0.25;
      g.add(label);

      g.position.set(x, -0.99, 0.15);
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = renderer.shadowMap.enabled; o.receiveShadow = renderer.shadowMap.enabled; } });
      scene.add(g);
      return g;
    }

    var TRAY_X = [-2.55, 0.05, 2.65];
    makeTray(TRAY_X[0], 0x8a7a4a);   // ngăn chờ
    makeTray(TRAY_X[1], 0x2f8b8a);   // MST thứ nhất
    makeTray(TRAY_X[2], 0x2f8b8a);   // MST thứ hai

    /* ---------------- Giấy: khối có độ dày, mặt trên in hoá đơn ---------------- */
    var printTex = invoiceTexture(512, 704);
    var edgeMat = new THREE.MeshStandardMaterial({ color: 0xf0ebdd, roughness: 0.95, metalness: 0 });
    var faceMat = new THREE.MeshStandardMaterial({ map: printTex, roughness: 0.9, metalness: 0, color: 0xffffff });
    // BoxGeometry: 0 +X, 1 -X, 2 +Y (mặt in), 3 -Y, 4 +Z, 5 -Z
    var paperGeo = new THREE.BoxGeometry(1.5, 0.014, 2.0);

    var PILE = { x: TRAY_X[0], y: -0.9, z: 0.15 };
    var sheets = [];
    // Mỗi ngăn nhận một chồng: các tờ nằm chồng lên nhau, đúng như xếp hồ sơ thật
    var SLOTS = [];
    [1, 2].forEach(function (tray) {
      for (var s = 0; s < 3; s++) {
        SLOTS.push([TRAY_X[tray], -0.885 + s * 0.016, 0.15]);
      }
    });

    var SHEETS = SMALL ? 5 : 6;
    var i;
    for (i = 0; i < SHEETS; i++) {
      var face = faceMat.clone();
      face.transparent = true;
      var myMats = [edgeMat, edgeMat, face, edgeMat, edgeMat, edgeMat];
      var m = new THREE.Mesh(paperGeo, myMats);
      m.castShadow = renderer.shadowMap.enabled;
      m.receiveShadow = renderer.shadowMap.enabled;
      scene.add(m);
      sheets.push({
        mesh: m,
        face: face,
        phase: i / SHEETS,
        slot: i,
        flying: false,
        start: new THREE.Vector3(),
        end: new THREE.Vector3(),
        ctrl: new THREE.Vector3(),
        roll: 0
      });
    }

    /* ---------------- Bụi mịn (rất ít) ---------------- */
    var COUNT = SMALL ? 40 : 70;
    var dustPos = new Float32Array(COUNT * 3);
    for (i = 0; i < COUNT; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 13;
      dustPos[i * 3 + 1] = (Math.random() - 0.2) * 6;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      color: 0x9fe8dc, size: 0.028, transparent: true, opacity: 0.3,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(dust);

    /* ---------------- Con trỏ + cuộn ---------------- */
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    var scrollP = 0;
    var running = true, visible = false;

    host.addEventListener('pointermove', function (e) {
      var r = host.getBoundingClientRect();
      ptr.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ptr.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    }, { passive: true });
    function reset() { ptr.tx = 0; ptr.ty = 0; }
    host.addEventListener('pointerleave', reset, { passive: true });
    host.addEventListener('pointercancel', reset, { passive: true });

    function onScroll() {
      var r = host.getBoundingClientRect();
      scrollP = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height * 0.9)));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------------- Vòng lặp ---------------- */
    var clock = new THREE.Clock();
    var tmp = new THREE.Vector3();
    var CYCLE = SMALL ? 7.6 : 8.2;
    var served = [0, 1];

    function stackPos(out, phase, t) {
      var wobble = Math.sin(t * 0.7 + phase * 5) * 0.012;
      out.set(PILE.x + Math.sin(phase * 6.28) * 0.03, PILE.y + phase * 0.02 + wobble, PILE.z + Math.cos(phase * 5.1) * 0.03);
      return out;
    }

    function step() {
      var t = clock.getElapsedTime();

      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;

      // Góc nhìn: nghiêng nhẹ theo con trỏ, không xoay cả cảnh
      camera.position.x = 2.7 + ptr.x * 0.55;
      camera.position.y = 3.7 - ptr.y * 0.42 - scrollP * 0.5;
      camera.lookAt(ptr.x * 0.12, -0.55 + scrollP * 0.2, 0.15);

      glow.position.x = ptr.x * 0.45;
      dust.rotation.y = t * 0.012;

      for (var n = 0; n < sheets.length; n++) {
        var s = sheets[n];
        var ph = ((t + s.phase * CYCLE) % CYCLE) / CYCLE;

        if (ph < 0.22) {
          stackPos(s.mesh.position, s.phase, t);
          s.mesh.position.x += (n % 3) * 0.012;
          s.mesh.rotation.set(0, s.phase * 0.5 + Math.sin(t * 0.5 + n) * 0.02, 0);
          s.face.opacity = 1;
          s.flying = false;

        } else if (ph < 0.5) {
          if (!s.flying) {
            s.flying = true;
            s.start.copy(s.mesh.position);
            var which = (n % 2);
            var slotIdx = which * 3 + (served[which] % 3);
            served[which]++;
            s.end.set(SLOTS[slotIdx][0], SLOTS[slotIdx][1], SLOTS[slotIdx][2]);
            s.ctrl.copy(s.start).add(s.end).multiplyScalar(0.5);
            s.ctrl.y += 1.35;
            s.roll = (Math.random() - 0.5) * 0.22;
          }
          var u = (ph - 0.22) / 0.28;
          var e = u * u * (3 - 2 * u);
          var a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
          tmp.set(
            a * s.start.x + b * s.ctrl.x + c * s.end.x,
            a * s.start.y + b * s.ctrl.y + c * s.end.y,
            a * s.start.z + b * s.ctrl.z + c * s.end.z
          );
          s.mesh.position.copy(tmp);
          // Giấy nằm phẳng suốt chuyến bay, chỉ hơi nghiêng khi nhấc lên
          s.mesh.rotation.set(
            Math.sin(e * Math.PI) * 0.14,
            (1 - e) * (s.phase * 0.5) + e * 0.02,
            Math.sin(e * Math.PI) * s.roll
          );

        } else if (ph < 0.9) {
          tmp.copy(s.end);
          tmp.y += Math.sin(Math.min(1, (ph - 0.5) * 10) * Math.PI) * 0.02;   // chạm nhẹ rồi nằm
          s.mesh.position.lerp(tmp, 0.22);
          s.mesh.rotation.set(0, 0.02 + (s.slot % 3 - 1) * 0.02, 0);

        } else {
          var f = (ph - 0.9) / 0.1;
          tmp.copy(s.end);
          s.mesh.position.lerp(tmp, 0.2);
          s.face.opacity = Math.max(0, 1 - f * 1.6);
          if (f > 0.98) { s.flying = false; served[0] = 0; served[1] = 1; }
        }
      }

      renderer.render(scene, camera);
    }

    var raf = 0;
    function loop() { raf = 0; if (!running) return; step(); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) start(); else stop();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) start(); else stop();
      }, { rootMargin: '100px' }).observe(host);
    } else { visible = true; start(); }

    function resize() {
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
    else window.addEventListener('resize', resize, { passive: true });
    resize();
    visible = true;
    start();

    window.addEventListener('pagehide', function () { stop(); renderer.dispose(); });

    // Báo cho CSS biết cảnh đã dựng được
    host.classList.add('is-live');
  }

  /* ---------------- Mặt in của hoá đơn: dịu, không trắng gắt ---------------- */
  function invoiceTexture(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');

    g.fillStyle = '#f3f0e6';
    g.fillRect(0, 0, w, h);

    // dải đầu
    g.fillStyle = '#0d6b5f';
    g.fillRect(0, 0, w, h * 0.125);

    g.fillStyle = 'rgba(255,255,255,.82)';
    g.fillRect(w * 0.07, h * 0.04, w * 0.30, h * 0.014);
    g.fillStyle = 'rgba(255,255,255,.45)';
    g.fillRect(w * 0.07, h * 0.072, w * 0.19, h * 0.009);

    // khối vạch mã hoá đơn (minh hoạ)
    g.fillStyle = '#123037';
    for (var i = 0; i < 20; i++) {
      g.fillRect(w * 0.70 + i * 2.7, h * 0.028, (i % 3 === 0 ? 2.8 : 1.3), h * (0.028 + ((i * 5) % 4) * 0.006));
    }

    // dòng nội dung
    g.fillStyle = 'rgba(24,48,52,.22)';
    var y = h * 0.175;
    for (var r = 0; r < 12; r++) {
      g.fillRect(w * 0.08, y, w * (r % 4 === 3 ? 0.83 : 0.46 + ((r * 17) % 34) / 100), h * 0.0075);
      y += h * 0.037;
    }

    // bảng tổng
    g.strokeStyle = 'rgba(24,48,52,.2)';
    g.lineWidth = 1.4;
    g.strokeRect(w * 0.08, h * 0.63, w * 0.84, h * 0.2);
    g.fillStyle = 'rgba(13,107,95,.14)';
    g.fillRect(w * 0.08, h * 0.63, w * 0.84, h * 0.03);
    g.fillStyle = 'rgba(24,48,52,.13)';
    g.fillRect(w * 0.10, h * 0.69, w * 0.34, h * 0.008);
    g.fillRect(w * 0.10, h * 0.745, w * 0.26, h * 0.008);
    g.fillRect(w * 0.55, h * 0.69, w * 0.28, h * 0.008);
    g.fillRect(w * 0.55, h * 0.745, w * 0.20, h * 0.008);

    // con dấu đỏ (mờ)
    g.save();
    g.translate(w * 0.69, h * 0.895);
    g.rotate(-0.1);
    g.strokeStyle = 'rgba(168,58,46,.42)';
    g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, w * 0.082, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(0, 0, w * 0.056, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(168,58,46,.3)';
    g.fillRect(-w * 0.045, -h * 0.003, w * 0.09, h * 0.007);
    g.restore();

    // chữ ký
    g.strokeStyle = 'rgba(24,48,52,.26)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(w * 0.12, h * 0.9);
    g.bezierCurveTo(w * 0.17, h * 0.87, w * 0.19, h * 0.94, w * 0.25, h * 0.89);
    g.stroke();

    // vân giấy: rất nhẹ
    var img = g.getImageData(0, 0, w, h);
    var d = img.data;
    for (var p = 0; p < d.length; p += 4) {
      var v = (Math.random() - 0.5) * 6;
      d[p] += v; d[p + 1] += v; d[p + 2] += v;
    }
    g.putImageData(img, 0, 0);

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
})();
