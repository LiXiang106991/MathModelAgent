/**
 * ui.js — 译桥通城 共享 UI 工具
 * 全局：window.YQTUI = { esc, money, badge, toast, modal, qs }
 */
(function () {
  'use strict';

  var escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return escMap[c]; }); }

  function money(n) { return '¥' + Number(n || 0).toLocaleString('zh-CN'); }

  function statusBadge(status) {
    var map = {
      open: ['badge-open', 'status.open'], working: ['badge-working', 'status.working'],
      review: ['badge-review', 'status.review'], delivered: ['badge-done', 'status.delivered'],
      returned: ['badge-returned', 'status.returned'], done: ['badge-done', 'status.done'],
      reviewed: ['badge-reviewdone', 'status.reviewed']
    };
    var m = map[status] || ['tag', 'status.open'];
    return '<span class="badge ' + m[0] + '">' + esc(YQTI18N.t(m[1])) + '</span>';
  }

  function langPairBadge(pair) { return '<span class="tag tag-teal">' + esc(pair || '') + '</span>'; }

  var toastTimer = null;
  function toast(message, type) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'toast' + (type ? ' ' + type : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2400);
  }

  var modalEl, titleEl, bodyEl, footEl, closeBtn;
  function initModal() {
    modalEl = document.getElementById('modal');
    titleEl = document.getElementById('modal-title');
    bodyEl = document.getElementById('modal-body');
    footEl = document.getElementById('modal-foot');
    closeBtn = document.getElementById('modal-close');
    if (!modalEl.__bound) {
      closeBtn.addEventListener('click', closeModal);
      modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
      modalEl.__bound = true;
    }
  }

  function openModal(title, bodyHTML, footHTML) {
    initModal();
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHTML;
    if (footHTML) { footEl.innerHTML = footHTML; footEl.hidden = false; }
    else { footEl.innerHTML = ''; footEl.hidden = true; }
    modalEl.hidden = false;
  }

  function closeModal() {
    if (modalEl) modalEl.hidden = true;
  }

  window.YQTUI = {
    esc: esc, money: money, badge: statusBadge, langPair: langPairBadge,
    toast: toast, modal: { open: openModal, close: closeModal }
  };
})();
