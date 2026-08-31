/**
 * app.js — 译桥通城 启动与全局绑定
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var roleSel = document.getElementById('role-select');
    roleSel.addEventListener('change', function () {
      window.App.setRole(roleSel.value);
    });

    document.querySelectorAll('#lang-switch button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.App.setLang(btn.dataset.lang);
      });
    });

    document.querySelector('.brand').addEventListener('click', function () {
      window.App.go('#/home');
    });
    document.querySelector('.brand').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') window.App.go('#/home');
    });

    window.YQTRouter.init();
  });
})();
