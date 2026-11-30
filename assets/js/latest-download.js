/* ==========================================================================
   CN Tax Tools — bản tải mới nhất từ GitHub Releases
   Dùng chung cho trang chủ và các trang tính năng. Không phụ thuộc thư viện.
   ========================================================================== */
(function () {
  'use strict';

  var API = 'https://api.github.com/repos/Datkep92/HoaDonNhe/releases/latest';
  var FALLBACK = {
    version: 'v1.9.17',
    portableUrl: 'https://github.com/Datkep92/HoaDonNhe/releases/download/v1.9.17/CN-Tax-Tools-v1.9.17.exe',
    setupUrl: 'https://github.com/Datkep92/HoaDonNhe/releases/download/v1.9.17/CN-Tax-Tools-Setup-v1.9.17.exe',
    portableName: 'CN-Tax-Tools-v1.9.17.exe',
    setupName: 'CN-Tax-Tools-Setup-v1.9.17.exe'
  };

  var state = {
    version: FALLBACK.version,
    portableUrl: FALLBACK.portableUrl,
    setupUrl: FALLBACK.setupUrl,
    portableName: FALLBACK.portableName,
    setupName: FALLBACK.setupName,
    ready: null
  };
  window.CNTaxLatestDownload = state;

  function pick(release) {
    var assets = (release && release.assets) || [];
    var portable = assets.filter(function (a) {
      return /^CN-Tax-Tools-v\d+\.\d+\.\d+\.exe$/.test(a.name);
    })[0];
    var setup = assets.filter(function (a) {
      return /^CN-Tax-Tools-Setup-v\d+\.\d+\.\d+\.exe$/.test(a.name);
    })[0] || assets.filter(function (a) {
      return /^CNTaxTools-Setup-v\d+\.\d+\.\d+\.exe$/.test(a.name);
    })[0];
    if (!portable || !setup) throw new Error('Không tìm thấy file tải trong bản phát hành mới nhất');

    var fromName = (portable.name.match(/v\d+\.\d+\.\d+/) || [])[0];
    var version = release.tag_name || fromName || FALLBACK.version;
    if (!/^v\d+\.\d+\.\d+$/.test(version)) version = fromName || FALLBACK.version;

    return {
      version: version,
      portableUrl: portable.browser_download_url,
      setupUrl: setup.browser_download_url,
      portableName: portable.name,
      setupName: setup.name
    };
  }

  function apply(info) {
    state.version = info.version;
    state.portableUrl = info.portableUrl;
    state.setupUrl = info.setupUrl;
    state.portableName = info.portableName;
    state.setupName = info.setupName;

    Array.prototype.forEach.call(document.querySelectorAll('[data-dl]'), function (el) {
      var kind = el.getAttribute('data-dl-kind');
      el.setAttribute('href', kind === 'setup' ? info.setupUrl : info.portableUrl);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-dl-ver]'), function (el) {
      el.textContent = info.version;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-install-filename]'), function (el) {
      el.textContent = info.portableName;
    });

    var setupLink = document.getElementById('ver-setup');
    if (setupLink) setupLink.setAttribute('href', info.setupUrl);
    var portableLink = document.getElementById('ver-portable');
    if (portableLink) portableLink.setAttribute('href', info.portableUrl);
    var setupFile = document.querySelector('#ver-setup .ver-choice__file');
    if (setupFile) setupFile.textContent = info.setupName;
    var portableFile = document.querySelector('#ver-portable .ver-choice__file');
    if (portableFile) portableFile.textContent = info.portableName;

    var input = document.getElementById('install-download-link');
    if (input) input.value = info.portableUrl;
    var oswarn = document.getElementById('oswarn-dl');
    if (oswarn) oswarn.setAttribute('href', info.portableUrl);

    Array.prototype.forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (tag) {
      try {
        var data = JSON.parse(tag.textContent);
        var list = data['@graph'] || (Array.isArray(data) ? data : [data]);
        list.forEach(function (item) {
          if (!item || item['@type'] !== 'SoftwareApplication') return;
          item.softwareVersion = info.version.replace(/^v/, '');
          if (item.downloadUrl) item.downloadUrl = info.portableUrl;
        });
        tag.textContent = JSON.stringify(data, null, 2);
      } catch (error) { /* dữ liệu cấu trúc hỏng thì bỏ qua, không ảnh hưởng tải */ }
    });
  }

  function refresh() {
    if (!state.ready) {
      state.ready = fetch(API, { cache: 'no-store' })
        .then(function (response) {
          if (!response.ok) throw new Error('GitHub API trả ' + response.status);
          return response.json();
        })
        .then(function (release) { return pick(release); })
        .then(function (info) {
          apply(info);
          return info;
        })
        .catch(function () {
          return {
            version: state.version,
            portableUrl: state.portableUrl,
            setupUrl: state.setupUrl,
            portableName: state.portableName,
            setupName: state.setupName
          };
        });
    }
    return state.ready;
  }

  // Gắn ngay bản dự phòng để nút tải luôn dùng được dù API chậm hoặc lỗi.
  apply(FALLBACK);
  refresh();
})();
