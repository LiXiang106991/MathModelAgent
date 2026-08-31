/**
 * router.js — 译桥通城 hash 路由 + 全局动作 App
 * 全局：window.YQTRouter = { render }；window.App = { go, setRole, setLang, ... 闭环动作 }
 */
(function () {
  'use strict';

  var U = window.YQTUI;
  var Store = window.YQTStore;
  var t = function (k) { return YQTI18N.t(k); };

  var NAV = {
    enterprise: [['home', '#/home'], ['post', '#/post'], ['orders', '#/orders'], ['billing', '#/billing'], ['content', '#/content'], ['dashboard', '#/dashboard']],
    student: [['home', '#/home'], ['hall', '#/hall'], ['orders', '#/orders'], ['courses', '#/courses'], ['billing', '#/billing'], ['content', '#/content'], ['dashboard', '#/dashboard']],
    teacher: [['home', '#/home'], ['review', '#/review'], ['billing', '#/billing'], ['content', '#/content'], ['dashboard', '#/dashboard']],
    parent: [['home', '#/home'], ['experts', '#/experts'], ['courses', '#/courses'], ['content', '#/content'], ['dashboard', '#/dashboard']]
  };

  var VIEWS = {
    home: YQTViews.home,
    post: YQTViews.post,
    hall: YQTViews.hall,
    orders: YQTViews.orders,
    review: YQTViews.review,
    billing: YQTViews.billing,
    experts: YQTViews.experts,
    courses: YQTViews.courses,
    dashboard: YQTViews.dashboard,
    content: YQTViews.content,
    workbench: function (c, p) { YQTWorkbench.render(c, Store.byId(p.id)); }
  };

  function parseHash() {
    var h = location.hash || '#/home';
    var rest = h.slice(2);
    var q = rest.indexOf('?');
    var view = (q > -1 ? rest.slice(0, q) : rest) || 'home';
    var params = {};
    if (q > -1) {
      rest.slice(q + 1).split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i > -1) params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
      });
    }
    return { view: view, params: params };
  }

  function renderNav() {
    var nav = document.getElementById('main-nav');
    var role = Store.role();
    var cur = parseHash().view;
    nav.innerHTML = NAV[role].map(function (item) {
      var cls = item[0] === cur ? 'active' : '';
      return '<a href="' + item[1] + '" class="' + cls + '" data-view="' + item[0] + '">' + t('nav.' + item[0]) + '</a>';
    }).join('');
  }

  function render() {
    renderNav();
    var r = parseHash();
    var fn = VIEWS[r.view];
    var c = document.getElementById('view');
    if (!fn) { location.hash = '#/home'; return; }
    fn(c, r.params);
    window.scrollTo(0, 0);
  }

  /* ================= App：闭环动作 ================= */
  var App = {};

  App.go = function (hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  };

  App.setRole = function (role) {
    Store.setRole(role);
    var sel = document.getElementById('role-select');
    if (sel) sel.value = role;
    if (!/^(home|post|hall|orders|review|billing|experts|courses|dashboard|content)$/.test(parseHash().view)) {
      location.hash = '#/home';
    }
    render();
    U.toast('已切换为「' + (document.querySelector('#role-select option:checked') || {}).textContent + '」视角');
  };

  App.setLang = function (lang) {
    YQTI18N.setLang(lang);
    try { localStorage.setItem('yqt_lang', lang); } catch (e) {}
    document.querySelectorAll('#lang-switch button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    render();
  };

  /* ---- B 端：发单 ---- */
  App.loadSample = function (i) {
    var s = YQTDATA.samples[i];
    if (!s) return;
    var src = document.getElementById('pf-source');
    if (src) src.value = s.text;
    if (i === 1) { // 英文询盘 → 英译中
      var lang = document.getElementById('pf-lang'); if (lang) lang.value = '英文 → 中文';
      var title = document.getElementById('pf-title'); if (title) title.value = '德国客户询盘邮件翻译';
    } else if (i === 2) {
      var lang2 = document.getElementById('pf-lang'); if (lang2) lang2.value = '中文 → 英文';
      var title2 = document.getElementById('pf-title'); if (title2) title2.value = '产品说明书翻译';
    }
    U.toast('已载入示例：' + s.name);
  };

  App.postSubmit = function () {
    var $ = function (id) { return document.getElementById(id); };
    var title = $('pf-title'), source = $('pf-source');
    if (!title || !source || !title.value.trim() || !source.value.trim()) {
      U.toast('请填写项目标题与待翻译原文', 'error');
      return;
    }
    var order = Store.createOrder({
      title: title.value.trim(),
      langPair: ($('pf-lang').value || '中文 → 英文').trim(),
      chars: $('pf-chars').value || 1000,
      price: $('pf-price').value || 500,
      deadline: $('pf-deadline').value || 3,
      terms: ($('pf-terms').value || '').trim(),
      source: source.value
    });
    U.toast('订单 ' + order.id + ' 已发布，等待译员接单', 'success');
    App.go('#/orders');
  };

  /* ---- B 端：接单 / 工作台 / 审校 / 交付 ---- */
  App.takeOrder = function (id) {
    if (Store.takeOrder(id)) {
      U.toast('接单成功，进入工作台开始翻译', 'success');
      setTimeout(function () { App.go('#/workbench?id=' + id); }, 500);
    }
  };

  App.openWorkbench = function (id) { App.go('#/workbench?id=' + id); };

  App.reopen = function (id) {
    if (Store.reopenOrder(id)) {
      U.toast('订单已重新打开，请按审校意见修改', 'success');
      App.go('#/workbench?id=' + id);
    }
  };

  App.viewDelivery = function (id) {
    var o = Store.byId(id);
    if (!o) return;
    U.modal.open('交付译文 · ' + o.id + ' ' + U.esc(o.title),
      '<div style="font-size:13px;color:var(--ink-soft);margin-bottom:8px;">原文：</div>' +
      '<div style="font-size:13px;line-height:1.8;max-height:150px;overflow:auto;padding:10px;background:var(--bg);border-radius:8px;margin-bottom:14px;">' + U.esc(o.source) + '</div>' +
      '<div style="font-size:13px;color:var(--ink-soft);margin-bottom:8px;">译文（教师已终审）：</div>' +
      '<div style="font-size:13px;line-height:1.8;max-height:200px;overflow:auto;padding:10px;background:var(--primary-tint);border-radius:8px;white-space:pre-wrap;">' + U.esc(o.translation || '（无译文）') + '</div>',
      '<button class="btn btn-primary btn-sm" onclick="App.confirmDelivery(\'' + id + '\');YQTUI.modal.close();">确认收货，结算分成</button>');
  };

  App.confirmDelivery = function (id) {
    U.toast('已确认收货，订单已按 学生80%/平台20% 结算', 'success');
  };

  App.openReview = function (id) {
    var o = Store.byId(id);
    if (!o) return;
    var matches = YQTGlossary.createGlossary(window.YQT_TERMS || []).detect(o.source);
    var seen = new Map();
    matches.forEach(function (m) { if (!seen.has(m.entry.id)) seen.set(m.entry.id, m.entry); });
    var calib = [];
    seen.forEach(function (e) {
      calib.push('<div class="calib-row"><span class="calib-en">' + U.esc(e.en) + '</span><span class="calib-zh">' + U.esc(e.zh) + '</span></div>');
    });
    U.modal.open('审校 · ' + o.id,
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">' +
      '<div><div style="font-size:12px;color:var(--ink-faint);margin-bottom:6px;">原文</div>' +
      '<div style="font-size:13px;line-height:1.8;max-height:240px;overflow:auto;padding:10px;background:var(--bg);border-radius:8px;">' + U.esc(o.source) + '</div></div>' +
      '<div><div style="font-size:12px;color:var(--ink-faint);margin-bottom:6px;">译稿</div>' +
      '<div style="font-size:13px;line-height:1.8;max-height:240px;overflow:auto;padding:10px;background:var(--primary-tint);border-radius:8px;white-space:pre-wrap;">' + U.esc(o.translation || '（无译文）') + '</div></div>' +
      '</div>' +
      '<div style="margin-top:14px;"><div style="font-size:12px;color:var(--ink-faint);margin-bottom:6px;">AI 术语校准 · 命中 ' + seen.size + ' 条</div>' +
      (calib.join('') || '<span style="font-size:12.5px;color:var(--ink-faint);">未命中术语</span>') + '</div>',
      '<button class="btn btn-danger btn-sm" onclick="App.reviewReject(\'' + id + '\')">打回重译</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.reviewPass(\'' + id + '\')">通过并交付</button>');
  };

  App.reviewPass = function (id) {
    if (Store.reviewOrder(id, true)) { U.toast('已通过，订单交付并结算', 'success'); }
    U.modal.close();
    render();
  };
  App.reviewReject = function (id) {
    if (Store.reviewOrder(id, false)) { U.toast('已打回，译员需重新翻译', 'error'); }
    U.modal.close();
    render();
  };

  /* ---- C 端：预约 / 打卡 / 评价 ---- */
  App.openBooking = function (teacherId) {
    var x = YQTDATA.teachers.find(function (t2) { return t2.id === teacherId; });
    if (!x) return;
    var slotOpts = x.slots.map(function (s) { return '<option>' + U.esc(s) + '</option>'; }).join('');
    U.modal.open('预约 · ' + U.esc(x.name) + '（' + U.money(x.price) + '/课时）',
      '<div style="font-size:13.5px;line-height:1.9;">' + U.esc(x.intro) + '</div>' +
      '<div class="field" style="margin-top:12px;"><label>课时主题</label><input id="bk-lesson" value="' + U.esc(x.specialties[0]) + ' 一对一"></div>' +
      '<div class="field"><label>选择时段</label><select id="bk-slot">' + slotOpts + '</select></div>',
      '<button class="btn btn-primary btn-sm" onclick="App.createBooking(\'' + teacherId + '\')">确认预约</button>');
  };

  App.createBooking = function (teacherId) {
    var x = YQTDATA.teachers.find(function (t2) { return t2.id === teacherId; });
    var slot = document.getElementById('bk-slot');
    var lesson = document.getElementById('bk-lesson');
    var bk = Store.createBooking({
      teacherId: teacherId, teacherName: x.name, lesson: (lesson ? lesson.value : x.specialties[0]) + ' 一对一',
      lang: x.langs[0], slot: slot ? slot.value : x.slots[0], price: x.price
    });
    U.modal.close();
    U.toast('预约 ' + bk.id + ' 已提交，等待学生接单', 'success');
    render();
  };

  App.takeBooking = function (id) {
    if (Store.takeBooking(id)) { U.toast('已接单，开始提供家教服务', 'success'); render(); }
  };
  App.clockBooking = function (id) {
    if (Store.clockBooking(id)) { U.toast('打卡成功，记录服务进度', 'success'); render(); }
  };
  App.completeBooking = function (id) {
    if (Store.completeBooking(id)) { U.toast('服务完成，等待家长评价', 'success'); render(); }
  };
  App.rateBooking = function (id) {
    var b = Store.byIdB(id);
    if (!b) return;
    U.modal.open('评价服务 · ' + U.esc(b.lesson),
      '<div class="field"><label>星级（1-5）</label><select id="rate-star"><option value="5">★★★★★ 非常满意</option><option value="4">★★★★ 满意</option><option value="3">★★★ 一般</option><option value="2">★★ 较差</option><option value="1">★ 不满意</option></select></div>' +
      '<div class="field"><label>评价内容</label><textarea id="rate-comment" rows="3" placeholder="说说服务体验…"></textarea></div>',
      '<button class="btn btn-primary btn-sm" onclick="App.submitRate(\'' + id + '\')">提交评价</button>');
  };
  App.submitRate = function (id) {
    var star = document.getElementById('rate-star');
    var comment = document.getElementById('rate-comment');
    var r = Number(star.value || 5);
    if (Store.reviewBooking(id, r, comment ? comment.value : '')) {
      U.toast('评价已提交，感谢反馈 ⭐', 'success');
      U.modal.close();
      render();
    }
  };

  /* ---- 内容中心：视频 / 商经时报 ---- */
  App.contentTab = function (tab) {
    var body = document.getElementById('content-body');
    if (!body) return;
    body.innerHTML = tab === 'news' ? YQTViews.newsList({}) : YQTViews.videoList({});
    document.querySelectorAll('#content-tabs .tab').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    window.__contentTab = tab;
  };

  App.filterNews = function () {
    var q = document.getElementById('news-search');
    var cat = document.getElementById('news-cat');
    var listEl = document.querySelector('#content-body');
    if (!listEl) return;
    listEl.innerHTML = YQTViews.newsList({ q: q ? q.value : '', cat: cat ? cat.value : '' });
  };

  App.filterVideos = function () {
    var q = document.getElementById('video-search');
    var listEl = document.querySelector('#content-body');
    if (!listEl) return;
    listEl.innerHTML = YQTViews.videoList({ q: q ? q.value : '' });
  };

  App.openVideo = function (id) {
    var v = YQTDATA.videos.find(function (x) { return x.id === id; });
    if (!v) return;
    U.modal.open('🎬 ' + U.esc(v.title),
      '<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/' + v.youtubeId + '?rel=0" title="' + U.esc(v.title) + '" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe></div>' +
      '<div style="margin-top:12px;font-size:13px;color:var(--ink-soft);line-height:1.8;">' + U.esc(v.desc) + '</div>' +
      '<p style="font-size:11.5px;color:var(--ink-faint);margin-top:8px;">' + U.esc(v.channel) + ' · ' + U.esc(v.lang) + ' · ' + U.esc(v.duration) + ' ｜ 视频转载自 YouTube（国内网络可能需代理播放）</p>');
  };

  App.openNews = function (id) {
    var n = YQTDATA.news.find(function (x) { return x.id === id; });
    if (!n) return;
    U.modal.open('📰 ' + U.esc(n.title),
      '<div style="margin-bottom:10px;"><span class="tag tag-amber">' + U.esc(n.category) + '</span> <span style="font-size:12px;color:var(--ink-faint);">' + U.esc(n.date) + ' · 来源 ' + U.esc(n.source) + '</span></div>' +
      '<p style="font-size:14px;line-height:2;">' + U.esc(n.content) + '</p>' +
      '<p style="font-size:11.5px;color:var(--ink-faint);">⚠️ 本快讯为演示环境模拟内容，非真实新闻。</p>');
  };

  /* ---- 专家库筛选 / 重置 ---- */
  App.filterExperts = function () {
    var q = document.getElementById('ex-search');
    var lang = document.getElementById('ex-lang');
    var spec = document.getElementById('ex-spec');
    var listEl = document.getElementById('expert-list');
    if (!listEl) return;
    listEl.innerHTML = YQTViews.expertsList({
      q: q ? q.value : '', lang: lang ? lang.value : '', spec: spec ? spec.value : ''
    });
  };

  App.scrollToOpen = function () {
    var el = document.querySelector('.grid .card');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  App.resetDemo = function () {
    Store.reset();
    U.toast('演示数据已重置', 'success');
    render();
  };

  /* ---- 初始化 ---- */
  function init() {
    var lang = 'zh';
    try { lang = localStorage.getItem('yqt_lang') || 'zh'; } catch (e) {}
    YQTI18N.setLang(lang);
    document.querySelectorAll('#lang-switch button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    document.getElementById('role-select').value = Store.role();
    render();
    window.addEventListener('hashchange', render);
  }

  window.YQTRouter = { render: render, init: init };
  window.App = App;
})();
