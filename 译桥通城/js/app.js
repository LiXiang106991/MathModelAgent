/**
 * app.js — 译桥通城 界面逻辑
 * 依赖：terms.js（YQT_TERMS）、glossary.js（YQTGlossary）、translate.js（YQTTranslate）
 */
(function () {
  'use strict';

  // ---------- 工具 ----------
  var escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return escMap[c]; }); }

  var $ = function (id) { return document.getElementById(id); };
  var gl = YQTGlossary.createGlossary(window.YQT_TERMS || []);

  // ---------- DOM ----------
  var sourceEl = $('source');
  var translateBtn = $('translate-btn');
  var dirEl = $('direction');
  var resultPane = $('result-pane');
  var highlightedEl = $('highlighted');
  var translationEl = $('translation');
  var panelEl = $('term-panel');
  var popoverEl = $('term-popover');
  var modalEl = $('glossary-modal');
  var statCount = $('stat-count');
  var statTerms = $('stat-terms');
  var copyBtn = $('copy-btn');
  var glossaryBtn = $('glossary-btn');

  // ---------- 输入统计（实时） ----------
  sourceEl.addEventListener('input', function () {
    var text = sourceEl.value;
    statCount.textContent = text.length + ' 字';
    statTerms.textContent = gl.detect(text).length + ' 个术语命中';
  });

  // ---------- 高亮渲染 ----------
  function buildHighlightedHTML(text, matches) {
    var out = '';
    var pos = 0;
    for (var i = 0; i < matches.length; i++) {
      var m = matches[i];
      out += esc(text.slice(pos, m.index));
      out += '<span class="term-chip" data-id="' + m.entry.id + '" role="button" tabindex="0" title="' +
        esc(m.entry.en) + ' / ' + esc(m.entry.zh) + '">' + esc(m.text) + '</span>';
      pos = m.end;
    }
    out += esc(text.slice(pos));
    return out.replace(/\n/g, '<br>');
  }

  // ---------- 术语对照面板 ----------
  function buildPanelHTML(matches) {
    var seen = new Map();
    matches.forEach(function (m) {
      if (!seen.has(m.entry.id)) seen.set(m.entry.id, m.entry);
    });
    var rows = [];
    seen.forEach(function (e) {
      rows.push(
        '<div class="panel-row" data-id="' + e.id + '" role="button" tabindex="0" title="点击查看详情">' +
          '<span class="panel-en">' + esc(e.en) + '</span>' +
          '<span class="panel-zh">' + esc(e.zh) + '</span>' +
          '<span class="tag">' + esc(e.note) + '</span>' +
          '<span class="tag tag-scene">' + esc(e.scene) + '</span>' +
        '</div>'
      );
    });
    return rows.join('') || '<p class="muted">未在文本中识别到术语库中的术语。</p>';
  }

  // ---------- 术语卡片弹层 ----------
  function showPopover(entry, anchorEl) {
    popoverEl.innerHTML =
      '<div class="popover-en">' + esc(entry.en) + '</div>' +
      '<div class="popover-zh">' + esc(entry.zh) + '</div>' +
      '<dl>' +
        '<dt>分类</dt><dd>' + esc(entry.category) + '</dd>' +
        '<dt>适用场景</dt><dd>' + esc(entry.scene) + '</dd>' +
        '<dt>备注</dt><dd>' + esc(entry.note) + '</dd>' +
      '</dl>';
    popoverEl.hidden = false;

    var r = anchorEl.getBoundingClientRect();
    var pw = popoverEl.offsetWidth;
    var ph = popoverEl.offsetHeight;
    var vw = document.documentElement.clientWidth;
    var vh = document.documentElement.clientHeight;
    var left = r.left + r.width / 2 - pw / 2;
    var top = r.bottom + 8;
    left = Math.max(8, Math.min(left, vw - pw - 8));
    if (top + ph > vh - 8) top = r.top - ph - 8;
    popoverEl.style.left = left + 'px';
    popoverEl.style.top = top + 'px';
  }

  function closePopover() { popoverEl.hidden = true; }

  function entryById(id) { return gl ? (window.YQT_TERMS || []).find(function (t) { return t.id === id; }) : null; }

  // 事件委托：点击高亮 chip / 面板行
  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.term-chip');
    var row = e.target.closest('.panel-row');
    var entry = null;
    var anchor = null;
    if (chip) { entry = entryById(Number(chip.dataset.id)); anchor = chip; }
    else if (row) { entry = entryById(Number(row.dataset.id)); anchor = row; }
    if (entry && anchor) { showPopover(entry, anchor); return; }
    // 点击其他区域关闭弹层
    if (!popoverEl.hidden && !popoverEl.contains(e.target)) closePopover();
  });

  // 键盘：chip / 行可聚焦，回车打开
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Escape') { closePopover(); if (!modalEl.hidden) closeModal(); return; }
    if ((t.classList && (t.classList.contains('term-chip') || t.classList.contains('panel-row'))) &&
        (e.key === 'Enter' || e.key === ' ')) {
      var entry = entryById(Number(t.dataset.id));
      if (entry) { e.preventDefault(); showPopover(entry, t); }
    }
  });

  // ---------- 翻译流程 ----------
  async function run() {
    var src = sourceEl.value.trim();
    if (!src) {
      statTerms.textContent = '请先粘贴或输入文本';
      sourceEl.focus();
      return;
    }

    var mode = dirEl.value;
    var target = mode === 'zh2en' ? 'en'
      : mode === 'en2zh' ? 'zh-CN'
      : YQTTranslate.detectTarget(src);

    // 术语识别：按源语言方向（含中文→识别中文术语、英文→识别英文术语）
    var matches = gl.detect(src);
    highlightedEl.innerHTML = buildHighlightedHTML(src, matches);
    panelEl.innerHTML = buildPanelHTML(matches);
    resultPane.hidden = false;

    translateBtn.disabled = true;
    translationEl.innerHTML = '<span class="muted">翻译中…</span>';
    try {
      var out = await YQTTranslate.translate(src, target);
      translationEl.textContent = out;
    } catch (err) {
      translationEl.innerHTML =
        '<p class="error">⚠️ 翻译失败：' + esc(err && err.message ? err.message : '未知错误') +
        '<br>术语高亮与对照面板仍可正常使用（离线可用）。</p>';
    } finally {
      translateBtn.disabled = false;
    }
  }

  translateBtn.addEventListener('click', run);

  // Ctrl/Cmd + Enter 快捷翻译
  sourceEl.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run();
  });

  // ---------- 复制译文 ----------
  copyBtn.addEventListener('click', async function () {
    var text = translationEl.innerText;
    if (!text || text.startsWith('翻译中')) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ }
      ta.remove();
    }
    var old = copyBtn.textContent;
    copyBtn.textContent = '已复制 ✓';
    setTimeout(function () { copyBtn.textContent = old; }, 1400);
  });

  // ---------- 术语库浏览模态 ----------
  function buildFilterOptions() {
    var catSel = $('modal-category');
    var sceneSel = $('modal-scene');
    var cats = [];
    var scenes = [];
    window.YQT_TERMS.forEach(function (t) {
      if (cats.indexOf(t.category) === -1) cats.push(t.category);
      if (scenes.indexOf(t.scene) === -1) scenes.push(t.scene);
    });
    cats.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c; o.textContent = c;
      catSel.appendChild(o);
    });
    scenes.forEach(function (s) {
      var o = document.createElement('option');
      o.value = s; o.textContent = s;
      sceneSel.appendChild(o);
    });
  }

  function renderModalList() {
    var q = $('modal-search').value.trim().toLowerCase();
    var cat = $('modal-category').value;
    var scene = $('modal-scene').value;
    var list = window.YQT_TERMS.filter(function (t) {
      if (cat && t.category !== cat) return false;
      if (scene && t.scene !== scene) return false;
      if (!q) return true;
      return (t.en + ' ' + t.zh + ' ' + t.note + ' ' + t.scene + ' ' + t.category).toLowerCase().indexOf(q) !== -1;
    });
    $('modal-count').textContent = '显示 ' + list.length + ' / ' + window.YQT_TERMS.length + ' 条';
    $('modal-list').innerHTML = list.map(function (t) {
      return '<div class="term-row">' +
        '<span class="panel-en">' + esc(t.en) + '</span>' +
        '<span class="panel-zh">' + esc(t.zh) + '</span>' +
        '<span class="tag">' + esc(t.scene) + '</span>' +
        '<span class="tag tag-scene">' + esc(t.category) + '</span>' +
      '</div>';
    }).join('') || '<p class="muted">没有匹配的术语。</p>';
  }

  function openModal() {
    if (!modalEl.dataset.built) {
      buildFilterOptions();
      modalEl.dataset.built = '1';
    }
    modalEl.hidden = false;
    renderModalList();
  }

  function closeModal() { modalEl.hidden = true; }

  glossaryBtn.addEventListener('click', openModal);
  $('modal-close').addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
  ['modal-search', 'modal-category', 'modal-scene'].forEach(function (id) {
    $(id).addEventListener('input', renderModalList);
    $(id).addEventListener('change', renderModalList);
  });
})();
