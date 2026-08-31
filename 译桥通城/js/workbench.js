/**
 * workbench.js — 译桥通城 翻译工作台（真引擎）
 * 全局：window.YQTWorkbench = { render }；窗口动作 WB.*
 * 接入真实术语引擎 glossary.js / 机器翻译 translate.js / 230 条术语 terms.js。
 */
(function () {
  'use strict';

  var U = window.YQTUI;
  var Store = window.YQTStore;
  var gl = YQTGlossary.createGlossary(window.YQT_TERMS || []);
  var esc = U.esc;

  /* ---------------- 渲染 ---------------- */
  function render(c, order) {
    if (!order) {
      c.innerHTML = '<div class="container"><div class="empty-state"><div class="es-icon">🔍</div><p>未找到订单，请从「我的订单」进入工作台。</p></div></div>';
      return;
    }
    var pair = order.langPair || '';
    var isZhSource = /中文/.test(pair) || gl.hasCJK(order.source);
    var target = isZhSource ? 'en' : 'zh-CN';
    c.innerHTML = [
      '<div class="container">',
      // 订单头
      '<div class="card" style="margin-bottom:18px;">',
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">',
      '<div><h2 style="margin:0;font-size:17px;">🧰 ' + esc(order.title) + '</h2>',
      '<p style="margin:4px 0 0;font-size:12.5px;color:var(--ink-faint);">' + order.id + ' · ' + esc(order.buyer) + ' · ' + esc(order.langPair) + ' · ' + U.money(order.price) + '</p></div>',
      U.badge(order.status) + '</div>',
      '<div style="margin-top:12px;">' + step(order.status) + '</div>',
      '</div>',
      '<div class="workbench-grid">',
      // 原文
      '<div class="card"><h2 style="margin:0 0 10px;font-size:15px;">原文</h2>',
      '<div id="wb-source" class="rich-text"></div>',
      '<div style="margin-top:12px;"><button class="btn btn-ghost btn-sm" onclick="WB.highlight(\'' + order.id + '\')">术语高亮</button> ',
      '<button class="btn btn-ghost btn-sm" onclick="WB.raw(\'' + order.id + '\')">原文/高亮切换</button></div>',
      '</div>',
      // 译文
      '<div class="card"><h2 style="margin:0 0 10px;font-size:15px;">译文 <span style="font-size:12px;color:var(--ink-faint);font-weight:400;">目标：' + (target === 'en' ? 'English' : '中文') + '</span></h2>',
      '<textarea id="wb-output" rows="12" placeholder="在这里编辑译文，可先用机器翻译打底，再按术语校准修正…" style="width:100%;font:inherit;font-size:14px;line-height:1.7;padding:12px;border:1px solid var(--line);border-radius:9px;resize:vertical;">' + esc(order.translation || '') + '</textarea>',
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">',
      '<button class="btn btn-secondary btn-sm" onclick="WB.translate(\'' + order.id + '\')">🌐 机器翻译</button>',
      '<button class="btn btn-ghost btn-sm" onclick="WB.calibrate(\'' + order.id + '\')">✨ AI 术语校准</button>',
      '</div></div>',
      '</div>',
      // AI 校准面板
      '<div class="card" style="margin-top:18px;"><h2 style="margin:0 0 6px;font-size:15px;">✨ AI 术语校准 <span style="font-size:12px;color:var(--ink-faint);font-weight:400;">230 条外贸术语库 · 点击权威译法插入译文</span></h2>',
      '<div id="wb-calib" style="margin-top:10px;"><p class="muted" style="color:var(--ink-faint);font-size:13px;">点击上方「AI 术语校准」或输入原文后自动生成。绿色高亮为术语库命中词。</p></div></div>',
      // 操作
      '<div class="form-actions" style="margin-top:18px;">',
      '<button class="btn btn-ghost" onclick="WB.save(\'' + order.id + '\')">保存草稿</button>',
      '<button class="btn btn-primary" onclick="WB.submit(\'' + order.id + '\')">提交审校</button>',
      '<button class="btn btn-ghost" onclick="App.go(\'#/orders\')">返回订单</button>',
      '</div>',
      '</div>'
    ].join('\n');
    renderSource(order, true);
    calibrate(order, false);
  }

  function step(status) {
    var seq = ['working', 'review', 'delivered'];
    var current = status === 'returned' ? 0 : seq.indexOf(status);
    if (current < 0) current = 0;
    var labels = ['翻译中', '待审校', '已交付'];
    var states = labels.map(function (_, i) {
      if (status === 'returned' && i === 0) return 'current';
      return i < current ? 'done' : (i === current ? 'current' : '');
    });
    return '<div class="stepper">' + labels.map(function (l, i) {
      return '<div class="step ' + states[i] + '"><span class="dot">' + (i + 1) + '</span><span class="step-label">' + l + (status === 'returned' && i === 0 ? '（已打回）' : '') + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------------- 原文渲染 ---------------- */
  var rawMode = {};
  function renderSource(order, autoCalib) {
    var el = document.getElementById('wb-source');
    if (!el) return;
    if (rawMode[order.id]) {
      el.innerHTML = esc(order.source).replace(/\n/g, '<br>');
      return;
    }
    var matches = gl.detect(order.source);
    el.innerHTML = highlight(order.source, matches);
    if (autoCalib) {
      // 首次加载自动校准
      var idx = order.id; var src = order.source;
      setTimeout(function () { renderCalib(idx, src); }, 0);
    }
  }

  function highlight(text, matches) {
    var out = '', pos = 0;
    matches.forEach(function (m) {
      out += esc(text.slice(pos, m.index));
      out += '<span class="term-chip" title="' + esc(m.entry.en) + ' / ' + esc(m.entry.zh) + '" onclick="WB.termInfo(\'' + m.entry.id + '\')">' + esc(m.text) + '</span>';
      pos = m.end;
    });
    out += esc(text.slice(pos));
    return out.replace(/\n/g, '<br>');
  }

  /* ---------------- AI 校准 ---------------- */
  function calibrate(order, forceToast) {
    renderCalib(order.id, order.source);
    if (forceToast) U.toast('术语校准完成：检测到 ' + countTerms(order.source) + ' 个术语', 'success');
  }

  function countTerms(source) { return gl.detect(source).length; }

  function renderCalib(orderId, source) {
    var el = document.getElementById('wb-calib');
    if (!el) return;
    var matches = gl.detect(source);
    var seen = new Map();
    matches.forEach(function (m) { if (!seen.has(m.entry.id)) seen.set(m.entry.id, m.entry); });
    if (!seen.size) {
      el.innerHTML = '<p style="color:var(--ink-faint);font-size:13px;">未命中术语库词条。已用规范译法校对过或原文不含库内术语。</p>';
      return;
    }
    var isZh = gl.hasCJK(source);
    var rows = [];
    seen.forEach(function (e) {
      var insert = isZh ? e.en : e.zh;
      rows.push(
        '<div class="calib-row"><span class="calib-en">' + esc(e.en) + '</span>' +
        '<span class="calib-zh">' + esc(e.zh) + '</span>' +
        '<span class="tag" style="margin-left:auto;">' + esc(e.note) + '</span>' +
        '<button class="mini-btn" onclick="WB.insert(\'' + orderId + '\',\'' + insert.replace(/'/g, "\\'") + '\')">插入</button></div>'
      );
    });
    el.innerHTML = rows.join('') +
      '<p style="margin-top:8px;font-size:12px;color:var(--ink-faint);">点击「插入」把权威译法写入译文光标处（共 ' + seen.size + ' 条命中）。</p>';
  }

  /* ---------------- 窗口动作（内联调用） ---------------- */
  window.WB = {
    highlight: function (id) { rawMode[id] = false; var o = Store.byId(id); if (o) renderSource(o, false); },
    raw: function (id) { rawMode[id] = true; var o = Store.byId(id); if (o) renderSource(o, false); },
    termInfo: function (id) {
      var e = (window.YQT_TERMS || []).find(function (x) { return x.id === id; });
      if (!e) return;
      U.modal.open(e.en + ' / ' + e.zh,
        '<div style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14px;">' +
        '<span style="color:var(--ink-faint);">分类</span><span>' + esc(e.category) + '</span>' +
        '<span style="color:var(--ink-faint);">适用场景</span><span>' + esc(e.scene) + '</span>' +
        '<span style="color:var(--ink-faint);">备注</span><span>' + esc(e.note) + '</span></div>');
    },
    translate: async function (id) {
      var o = Store.byId(id);
      if (!o) return;
      var isZh = gl.hasCJK(o.source);
      var target = isZh ? 'en' : 'zh-CN';
      var out = document.getElementById('wb-output');
      out.value = '翻译中…';
      try {
        var text = await YQTTranslate.translate(o.source, target);
        out.value = text;
        U.toast('机器翻译完成，请按术语校准修正', 'success');
      } catch (err) {
        out.value = o.translation || '';
        U.toast('翻译服务暂不可用（离线时术语高亮仍可用）', 'error');
      }
    },
    calibrate: function (id) { var o = Store.byId(id); if (o) calibrate(o, true); },
    insert: function (id, term) {
      var el = document.getElementById('wb-output');
      if (!el) return;
      var s = el.selectionStart != null ? el.selectionStart : el.value.length;
      var e = el.selectionEnd != null ? el.selectionEnd : el.value.length;
      el.value = el.value.slice(0, s) + term + el.value.slice(e);
      el.focus();
      el.setSelectionRange(s + term.length, s + term.length);
      U.toast('已插入权威译法：' + term, 'success');
    },
    save: function (id) {
      var o = Store.byId(id); if (!o) return;
      var el = document.getElementById('wb-output');
      Store.saveDraft(id, el ? el.value : '');
      U.toast('草稿已保存', 'success');
    },
    submit: function (id) {
      var o = Store.byId(id); if (!o) return;
      var el = document.getElementById('wb-output');
      Store.saveDraft(id, el ? el.value : '');
      if (!o.translation || o.translation.trim().length < 10) {
        U.toast('译文过短，请先完成翻译再提交', 'error');
        return;
      }
      if (Store.submitOrder(id)) {
        U.toast('已提交审校，等待教师终审', 'success');
        setTimeout(function () { App.go('#/orders'); }, 700);
      }
    }
  };

  window.YQTWorkbench = { render: render };
})();
