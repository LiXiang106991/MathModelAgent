/**
 * views.js — 译桥通城 视图渲染器
 * 全局：window.YQTViews。每个视图 render(container) 写入 HTML，交互交给 App.* 内联动作。
 */
(function () {
  'use strict';

  var t = function (k) { return YQTI18N.t(k); };
  var U = window.YQTUI;
  var Store = window.YQTStore;

  /* ---------------- 首页 ---------------- */
  function home(c) {
    var html = [
      '<section class="hero">',
      '<div class="container">',
      '<h2>' + t('hero.title').replace(/\n/g, '<br><span class="hl">' + t('hero.title.hl') + '</span>') + '</h2>',
      '<p>' + t('hero.subtitle') + '</p>',
      '<div class="hero-actions">',
      '<button class="btn btn-primary btn-lg" onclick="App.go(\'#/post\')">' + t('hero.cta.post') + '</button>',
      '<button class="btn btn-ghost btn-lg" onclick="App.go(\'#/hall\')">' + t('hero.cta.hall') + '</button>',
      '<button class="btn btn-ghost btn-lg" onclick="App.go(\'#/experts\')">' + t('hero.cta.experts') + '</button>',
      '</div>',
      '<div class="hero-stats">',
      '<div class="hs"><b>1,286</b><span>' + t('stat.orders') + '</span></div>',
      '<div class="hs"><b>3,542</b><span>' + t('stat.students') + '</span></div>',
      '<div class="hs"><b>208</b><span>' + t('stat.teachers') + '</span></div>',
      '<div class="hs"><b>12</b><span>' + t('stat.langs') + '</span></div>',
      '<div class="hs"><b>48</b><span>' + t('stat.cities') + '</span></div>',
      '</div>',
      '</div></section>',
      '<section class="container">',
      // 三链路入口
      '<div class="section">',
      '<div class="section-head"><h2>' + t('home.chainTitle') + '</h2><span class="hint">' + t('home.chainSub') + '</span></div>',
      '<div class="grid grid-3">',
      entryCard('B', '#/post', t('home.chain.b.title'), t('home.chain.b.desc')),
      entryCard('C', '#/experts', t('home.chain.c.title'), t('home.chain.c.desc')),
      entryCard('D', '#/dashboard', t('home.chain.d.title'), t('home.chain.d.desc')),
      '</div></div>',
      // 平台价值
      '<div class="section">',
      '<div class="section-head"><h2>' + t('home.featureTitle') + '</h2></div>',
      '<div class="grid grid-3">',
      feature('📖', t('home.feature1.t'), t('home.feature1.d')),
      feature('🛡️', t('home.feature2.t'), t('home.feature2.d')),
      feature('💰', t('home.feature3.t'), t('home.feature3.d')),
      '</div></div>',
      // 三步
      '<div class="section">',
      '<div class="section-head"><h2>' + t('home.howTitle') + '</h2></div>',
      '<div class="grid grid-3">',
      feature('①', t('home.how1.t'), t('home.how1.d')),
      feature('②', t('home.how2.t'), t('home.how2.d')),
      feature('③', t('home.how3.t'), t('home.how3.d')),
      '</div></div>',
      '<p class="foot-sub" style="text-align:center;color:var(--ink-faint);font-size:12px;">' + t('home.footnote') + '</p>',
      '</section>'
    ].join('\n');
    c.innerHTML = html;
  }

  function entryCard(tag, route, title, desc) {
    return '<div class="entry-card" onclick="App.go(\'' + route + '\')">' +
      '<span class="ec-tag tag tag-teal">' + tag + '</span>' +
      '<h3>' + U.esc(title) + '</h3><p>' + U.esc(desc) + '</p>' +
      '<span class="ec-arrow">→</span></div>';
  }
  function feature(icon, title, desc) {
    return '<div class="feature-card"><span class="fc-icon">' + icon + '</span>' +
      '<div><h3>' + U.esc(title) + '</h3><p>' + U.esc(desc) + '</p></div></div>';
  }

  /* ---------------- 企业发单 ---------------- */
  function post(c) {
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('post.title') + '</h2><span class="hint">' + t('post.subtitle') + '</span></div>',
      '<div class="card" style="max-width:860px;margin:0 auto;">',
      '<div class="form-grid">',
      '<div class="field"><label>' + t('post.orderTitle') + '<span class="req">*</span></label>',
      '<input id="pf-title" placeholder="' + t('post.orderTitle.ph') + '"></div>',
      '<div class="field"><label>' + t('post.lang') + '<span class="req">*</span></label>',
      '<input id="pf-lang" value="中文 → 英文"></div>',
      '<div class="field"><label>' + t('post.chars') + '</label><input id="pf-chars" type="number" value="2000" min="100"></div>',
      '<div class="field"><label>' + t('post.price') + '（¥）<span class="req">*</span></label><input id="pf-price" type="number" value="500" min="50"></div>',
      '<div class="field"><label>' + t('post.deadline') + '</label><input id="pf-deadline" type="number" value="3" min="1"></div>',
      '<div class="field"><label>术语要求</label><input id="pf-terms" placeholder="如：贸易术语使用规范译法"></div>',
      '</div>',
      '<div class="field"><label>' + t('post.template') + '</label><div style="display:flex;gap:8px;flex-wrap:wrap;">',
      samplesHTML(),
      '</div></div>',
      '<div class="field"><label>' + t('post.source') + '<span class="req">*</span></label>',
      '<textarea id="pf-source" rows="9" placeholder="' + t('post.sourceHint') + '"></textarea></div>',
      '<div class="form-actions">',
      '<button class="btn btn-primary" onclick="App.postSubmit()">' + t('common.submit') + '</button>',
      '<button class="btn btn-ghost" onclick="App.go(\'#/orders\')">' + t('common.cancel') + '</button>',
      '</div>',
      '</div></div>'
    ].join('\n');
    c.innerHTML = html;
    return c;
  }

  function samplesHTML() {
    return YQTDATA.samples.map(function (s, i) {
      return '<button class="btn btn-sm btn-ghost" data-sample="' + i + '" onclick="App.loadSample(' + i + ')">' + U.esc(s.name) + '</button>';
    }).join('');
  }

  /* ---------------- 接单大厅 ---------------- */
  function hall(c) {
    var list = Store.openOrders();
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('hall.title') + '</h2><span class="hint">' + t('hall.subtitle') + '</span></div>',
      list.length ? '<div class="grid grid-2">' + list.map(orderCard).join('') + '</div>'
                  : emptyHTML(t('hall.empty')),
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function orderCard(o) {
    var badge = o.status === 'open' ? '<span class="badge badge-open">' + t('status.open') + '</span>'
      : U.badge(o.status);
    var act = o.status === 'open'
      ? '<button class="btn btn-primary btn-sm" onclick="App.takeOrder(\'' + o.id + '\')">接单 →</button>'
      : '';
    return '<div class="card card-hover">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<h3 style="margin:0;font-size:15.5px;">' + U.esc(o.title) + '</h3>' + badge + '</div>' +
      '<div style="margin:10px 0;display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--ink-soft);">' +
      '<span>🌐 ' + U.esc(o.langPair) + '</span><span>📄 ' + o.chars + ' 字</span>' +
      '<span>💰 ' + U.money(o.price) + '</span><span>⏱ ' + o.deadline + ' 天</span></div>' +
      '<p style="margin:6px 0;font-size:12.5px;color:var(--ink-faint);">' + U.esc(o.buyer) + ' · 术语要求：' + U.esc(o.terms || '—') + '</p>' +
      '<div style="text-align:right;">' + act + '</div></div>';
  }

  /* ---------------- 我的订单（角色感知） ---------------- */
  function orders(c) {
    var role = Store.role();
    var list = role === 'student' ? Store.myOrders() : Store.myOrders();
    // 学生视图：优先显示自己的进行中订单
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('orders.title') + '</h2></div>',
      list.length ? '<div class="card table-wrap"><table class="tbl"><thead><tr>' +
        '<th>单号</th><th>' + t('common.detail') + '</th><th>方向</th><th>金额</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
        list.map(orderRow).join('') + '</tbody></table></div>'
                  : emptyHTML(t('orders.empty')),
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function orderRow(o) {
    var ops = '';
    if (o.status === 'working') ops = '<button class="btn btn-primary btn-sm" onclick="App.openWorkbench(\'' + o.id + '\')">继续翻译</button>';
    else if (o.status === 'returned') ops = '<button class="btn btn-danger btn-sm" onclick="App.reopen(\'' + o.id + '\')">重新翻译</button>';
    else if (o.status === 'review') ops = '<span class="tag tag-amber">已提交</span>';
    else if (o.status === 'delivered') ops = '<button class="btn btn-ghost btn-sm" onclick="App.viewDelivery(\'' + o.id + '\')">查看交付</button>';
    else if (o.status === 'open') ops = '<button class="btn btn-ghost btn-sm" onclick="App.takeOrder(\'' + o.id + '\')">去接单</button>';
    return '<tr><td>' + o.id + '</td><td style="min-width:200px;">' + U.esc(o.title) +
      '<div style="font-size:11.5px;color:var(--ink-faint);">' + U.esc(o.buyer) + '</div></td>' +
      '<td>' + U.esc(o.langPair) + '</td><td class="num">' + U.money(o.price) + '</td>' +
      '<td>' + U.badge(o.status) + '</td><td>' + ops + '</td></tr>';
  }

  /* ---------------- 教师审校 ---------------- */
  function review(c) {
    var queue = Store.reviewQueue();
    var done = Store.reviewedOrders();
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('review.title') + '</h2><span class="hint">' + t('review.subtitle') + '</span></div>',
      queue.length ? '<div class="grid grid-2">' + queue.map(reviewCard).join('') + '</div>' : emptyHTML('审校队列已清空，暂无可审订单'),
      '<div class="section" style="margin-top:22px;"><div class="section-head"><h2>近期已审</h2></div>',
      done.length ? '<div class="grid grid-2">' + done.map(reviewDoneCard).join('') + '</div>' : '',
      '</div>',
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function reviewCard(o) {
    return '<div class="card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<h3 style="margin:0;font-size:15px;">' + U.esc(o.title) + '</h3>' + U.badge('review') + '</div>' +
      '<p style="margin:8px 0;font-size:12.5px;color:var(--ink-faint);">' + o.id + ' · ' + U.esc(o.assignee || '—') + ' · ' + U.esc(o.langPair) + '</p>' +
      '<div style="display:flex;gap:10px;"><button class="btn btn-primary btn-sm" onclick="App.openReview(\'' + o.id + '\')">审校</button></div></div>';
  }

  function reviewDoneCard(o) {
    return '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
      '<h3 style="margin:0;font-size:14.5px;">' + U.esc(o.title) + '</h3>' + U.badge(o.status) + '</div>' +
      '<p style="margin:8px 0;font-size:12.5px;color:var(--ink-faint);">' + U.esc(o.assignee || '—') + ' · ' + (o.reviewed || '') + '</p>' +
      '<button class="btn btn-ghost btn-sm" onclick="App.viewDelivery(\'' + o.id + '\')">查看</button></div>';
  }

  /* ---------------- 分成账单 ---------------- */
  function billing(c) {
    var role = Store.role();
    var body;
    if (role === 'student') {
      var mine = Store.orders().filter(function (o) { return o.assignee === Store.currentName() && o.status === 'delivered'; });
      var tbs = Store.bookings().filter(function (b) { return b.status === 'done' || b.status === 'reviewed'; });
      var inc = Store.incomeFor(mine, tbs);
      body = billingStudent(inc, mine, tbs);
    } else if (role === 'teacher') {
      var tbk = Store.teacherBookings();
      var tb = tbk.filter(function (b) { return b.status === 'done' || b.status === 'reviewed'; });
      var total = tb.reduce(function (s, b) { return s + b.price; }, 0);
      body = billingGeneric('👩‍🏫 专家服务收益', Math.round(total * 0.8), tb, 'tutor');
    } else if (role === 'enterprise') {
      var spent = Store.orders().reduce(function (s, o) { return s + o.price; }, 0);
      body = '<div class="split-card"><div class="split-row total"><span class="s-label">🏢 累计订单支出</span><span class="s-val">' + U.money(spent) + '</span></div>' +
        '<p style="padding:0 18px;font-size:12px;color:var(--ink-faint);">含待接单/进行中/已交付全部订单金额（演示）</p></div>';
    } else {
      var spentP = Store.parentBookings().reduce(function (s, b) { return s + b.price; }, 0);
      body = '<div class="split-card"><div class="split-row total"><span class="s-label">👨‍👩‍👧 家教服务支出</span><span class="s-val">' + U.money(spentP) + '</span></div></div>';
    }
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('billing.title') + '</h2><span class="hint">' + t('billing.subtitle') + '</span></div>',
      body,
      '<div class="form-actions" style="margin-top:18px;"><button class="btn btn-ghost btn-sm" onclick="App.resetDemo()">↺ 重置演示数据</button></div>',
      '<p style="font-size:12px;color:var(--ink-faint);margin-top:8px;">' + t('billing.taxNote') + '</p>',
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function billingStudent(inc, mine, tbs) {
    var rows = mine.map(function (o) {
      return '<div class="split-row"><span class="s-label">📄 ' + U.esc(o.title) + '</span><span class="s-val">+' + U.money(o.price * 0.8) + '</span></div>';
    });
    rows = rows.concat(tbs.map(function (b) {
      return '<div class="split-row"><span class="s-label">🧑‍🏫 ' + U.esc(b.lesson) + '（' + U.esc(b.teacherName) + '）</span><span class="s-val">+' + U.money(b.price * 0.8) + '</span></div>';
    }));
    return '<div class="grid grid-3">' +
      '<div class="stat-tile"><span class="stat-icon">💵</span><span class="stat-num">' + U.money(inc.student) + '</span><span class="stat-label">' + t('billing.income') + '（学生 80%）</span></div>' +
      '<div class="stat-tile"><span class="stat-icon">🏛️</span><span class="stat-num">' + U.money(inc.platform) + '</span><span class="stat-label">' + t('billing.commission') + '（平台 20%）</span></div>' +
      '<div class="stat-tile"><span class="stat-icon">📈</span><span class="stat-num">' + (mine.length + tbs.length) + '</span><span class="stat-label">已结算订单</span></div>' +
      '</div>' +
      '<div class="split-card" style="margin-top:18px;"><div class="split-row total"><span class="s-label">💰 收入构成</span><span class="s-val">' + U.money(inc.student) + '</span></div>' + rows.join('') + '</div>';
  }

  function billingGeneric(title, val, list, kind) {
    var rows = list.map(function (b) {
      return '<div class="split-row"><span class="s-label">' + (kind === 'tutor' ? '🧑‍🏫 ' : '📄 ') + U.esc(b.lesson || b.title) + '</span><span class="s-val">+' + U.money(b.price * 0.8) + '</span></div>';
    });
    return '<div class="split-card"><div class="split-row total"><span class="s-label">' + U.esc(title) + '</span><span class="s-val">' + U.money(val) + '</span></div>' + rows.join('') + '</div>';
  }

  /* ---------------- 涉外专家库 ---------------- */
  function experts(c) {
    var langs = unique(YQTDATA.teachers.map(function (x) { return x.langs; }).flat());
    var specs = unique(YQTDATA.teachers.map(function (x) { return x.specialties; }).flat());
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('experts.title') + '</h2><span class="hint">' + t('experts.subtitle') + '</span></div>',
      '<div class="card" style="margin-bottom:18px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">',
      '<input id="ex-search" placeholder="搜索姓名 / 专长…" style="flex:1;min-width:180px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13.5px;" oninput="App.filterExperts()">',
      '<select id="ex-lang" onchange="App.filterExperts()" style="padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13.5px;"><option value="">' + t('experts.filter.lang') + '：全部</option>' +
        langs.map(function (l) { return '<option>' + U.esc(l) + '</option>'; }).join('') + '</select>',
      '<select id="ex-spec" onchange="App.filterExperts()" style="padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13.5px;"><option value="">' + t('experts.filter.specialty') + '：全部</option>' +
        specs.map(function (s) { return '<option>' + U.esc(s) + '</option>'; }).join('') + '</select>',
      '</div>',
      '<div id="expert-list" class="grid grid-3">' + expertsList({}) + '</div>',
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function expertsList(filter) {
    var q = (filter.q || '').toLowerCase();
    var list = YQTDATA.teachers.filter(function (x) {
      if (filter.lang && !x.langs.includes(filter.lang)) return false;
      if (filter.spec && !x.specialties.includes(filter.spec)) return false;
      if (q && !(x.name + x.intro + x.specialties.join('')).toLowerCase().includes(q)) return false;
      return true;
    });
    if (!list.length) return emptyHTML('没有匹配的专家');
    return list.map(function (x) {
      var stars = '★★★★★'.slice(0, Math.round(x.rating)) + '☆☆☆☆☆'.slice(Math.round(x.rating));
      return '<div class="person-card">' +
        '<div class="p-avatar">' + x.avatar + '</div>' +
        '<h3>' + U.esc(x.name) + '</h3>' +
        '<div class="p-meta"><span class="tag tag-teal">' + U.esc(x.kind) + '</span> ' + stars + ' ' + x.rating.toFixed(1) + '（' + x.reviews + '）</div>' +
        '<div class="p-tags">' + x.langs.map(function (l) { return '<span class="tag tag-amber">' + l + '</span>'; }).join('') +
        x.specialties.map(function (s) { return '<span class="tag">' + U.esc(s) + '</span>'; }).join('') + '</div>' +
        '<p style="font-size:12.5px;color:var(--ink-soft);text-align:left;min-height:38px;">' + U.esc(x.intro) + '</p>' +
        '<div class="p-price">' + U.money(x.price) + '<span style="font-size:12px;color:var(--ink-faint);font-weight:400;">/ 课时</span></div>' +
        '<button class="btn btn-primary btn-sm" style="margin-top:10px;" onclick="App.openBooking(\'' + x.id + '\')">预约课时</button>' +
        '</div>';
    }).join('');
  }

  /* ---------------- 我的家教 ---------------- */
  function courses(c) {
    var role = Store.role();
    var list = Store.myBookings();
    var openCount = Store.openBookings().length;
    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('tutor.title') + '</h2><span class="hint">' + t('tutor.subtitle') + '</span></div>',
      role === 'student' && openCount ? '<div class="card" style="margin-bottom:18px;"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><span>🏪 可接的家教预约：' + openCount + ' 单</span><button class="btn btn-ghost btn-sm" onclick="App.go(\'#/courses\');App.scrollToOpen()">查看</button></div></div>' : '',
      list.length ? '<div class="grid grid-2">' + list.map(bookingCard).join('') + '</div>' : emptyHTML('暂无家教记录'),
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function bookingCard(b) {
    var teacher = YQTDATA.teachers.find(function (x) { return x.id === b.teacherId; }) || {};
    var ops = '';
    if (b.status === 'open') ops = '<button class="btn btn-primary btn-sm" onclick="App.takeBooking(\'' + b.id + '\')">接单</button>';
    else if (b.status === 'working') ops = '<button class="btn btn-secondary btn-sm" onclick="App.clockBooking(\'' + b.id + '\')">⏰ 打卡（' + (b.clocked || 0) + '）</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.completeBooking(\'' + b.id + '\')">完成服务</button>';
    else if (b.status === 'done') ops = '<button class="btn btn-primary btn-sm" onclick="App.rateBooking(\'' + b.id + '\')">评价</button>';
    else if (b.status === 'reviewed') ops = '⭐ ' + b.rating + ' · ' + U.esc(b.comment || '');
    var prog = b.status === 'working' ? '<div class="progress" style="margin:8px 0;"><div class="bar" style="width:' + Math.min(100, (b.clocked || 0) * 25) + '%"></div></div>' : '';
    return '<div class="card card-hover">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '<h3 style="margin:0;font-size:15.5px;">' + U.esc(b.lesson) + '</h3>' + U.badge(b.status) + '</div>' +
      '<p style="margin:8px 0;font-size:13px;color:var(--ink-soft);">👩‍🏫 ' + U.esc(teacher.name || b.teacherName) + ' · ' + U.esc(b.lang) + ' · ' + U.esc(b.slot) + '</p>' +
      '<p style="margin:6px 0;font-size:12.5px;color:var(--ink-faint);">家长：' + U.esc(b.parent) + ' · ' + U.money(b.price) + '/课时 · 单号 ' + b.id + '</p>' +
      prog +
      '<div style="text-align:right;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">' + ops + '</div></div>';
  }

  /* ---------------- 跨国看板 ---------------- */
  function dashboard(c) {
    var trend = [ { m: '3月', v: 86 }, { m: '4月', v: 104 }, { m: '5月', v: 128 }, { m: '6月', v: 152 }, { m: '7月', v: 191 }, { m: '8月', v: 226 } ];
    var max = Math.max.apply(null, trend.map(function (x) { return x.v; }));
    var bars = trend.map(function (x) {
      var h = Math.round(x.v / max * 150);
      return '<div class="bar-col"><span class="bar-val">' + x.v + '</span><div class="bar" style="height:' + h + 'px;"></div><span class="bar-label">' + x.m + '</span></div>';
    }).join('');

    var recent = Store.orders().slice(0, 5);

    var html = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('dash.title') + '</h2><span class="hint">' + t('dash.sub') + '</span></div>',
      // 统计
      '<div class="grid grid-4">' +
      '<div class="stat-tile"><span class="stat-icon">📦</span><span class="stat-num">1,286</span><span class="stat-label">' + t('stat.orders') + '</span><span class="stat-trend">↑ 18% 环比</span></div>' +
      '<div class="stat-tile"><span class="stat-icon">🎓</span><span class="stat-num">3,542</span><span class="stat-label">' + t('stat.students') + '</span><span class="stat-trend">↑ 26% 环比</span></div>' +
      '<div class="stat-tile"><span class="stat-icon">🌐</span><span class="stat-num">12</span><span class="stat-label">' + t('stat.langs') + '</span><span class="stat-trend">中 / 英 / 德…</span></div>' +
      '<div class="stat-tile"><span class="stat-icon">🏙️</span><span class="stat-num">48</span><span class="stat-label">' + t('stat.cities') + '</span><span class="stat-trend">6 国</span></div>' +
      '</div>',
      // 图表
      '<div class="grid grid-2" style="margin-top:18px;">',
      '<div class="card"><h2 style="margin:0 0 14px;font-size:15px;">' + t('dash.ordersTrend') + '</h2><div class="bar-chart">' + bars + '</div></div>',
      '<div class="card"><h2 style="margin:0 0 14px;font-size:15px;">' + t('dash.langDist') + '</h2>' + langDonut() + '</div>',
      '</div>',
      '<div class="grid grid-2" style="margin-top:18px;">',
      '<div class="card"><h2 style="margin:0 0 14px;font-size:15px;">' + t('dash.split') + '</h2>' + splitDonut() + '</div>',
      '<div class="card"><h2 style="margin:0 0 14px;font-size:15px;">' + t('dash.cities') + '</h2>' + cityCloud() + '</div>',
      '</div>',
      // 最新订单
      '<div class="card" style="margin-top:18px;"><h2 style="margin:0 0 10px;font-size:15px;">' + t('dash.recent') + '</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>单号</th><th>项目</th><th>金额</th><th>状态</th></tr></thead><tbody>' +
      recent.map(function (o) { return '<tr><td>' + o.id + '</td><td>' + U.esc(o.title) + '</td><td class="num">' + U.money(o.price) + '</td><td>' + U.badge(o.status) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>',
      '</div>'
    ].join('\n');
    c.innerHTML = html;
  }

  function donutSVG(segs) {
    // segs: [{val, color, label}]
    var total = segs.reduce(function (s, x) { return s + x.val; }, 0) || 1;
    var R = 56, C = 2 * Math.PI * R;
    var offset = 0;
    var circles = segs.map(function (s) {
      var frac = s.val / total;
      var dash = frac * C;
      var el = '<circle r="' + R + '" cx="80" cy="80" fill="none" stroke="' + s.color + '" stroke-width="22" ' +
        'stroke-dasharray="' + dash + ' ' + (C - dash) + '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 80 80)"/>';
      offset += dash;
      return el;
    }).join('');
    var legend = segs.map(function (s, i) {
      return '<div class="lg-row"><span class="lg-dot" style="background:' + s.color + '"></span><span class="lg-name">' + s.label + '</span><span class="lg-val">' + Math.round(s.val / total * 100) + '%</span></div>';
    }).join('');
    return '<div class="donut-wrap"><div class="donut">' +
      '<svg width="160" height="160" viewBox="0 0 160 160">' + circles + '</svg>' +
      '<div class="donut-center"><b>' + Math.round(segs[0].val / total * 100) + '%</b><span>最大语种</span></div></div>' +
      '<div class="legend">' + legend + '</div></div>';
  }

  function langDonut() {
    return donutSVG([
      { val: 45, color: '#0f766e', label: '中 ↔ 英' },
      { val: 25, color: '#1e3a8a', label: '中 ↔ 德' },
      { val: 18, color: '#d97706', label: '英 ↔ 德' },
      { val: 12, color: '#64748b', label: '其他' }
    ]);
  }

  function splitDonut() {
    return donutSVG([
      { val: 80, color: '#0f766e', label: YQTI18N.t('dash.split.student') },
      { val: 20, color: '#cbd5e1', label: YQTI18N.t('dash.split.platform') }
    ]);
  }

  function cityCloud() {
    var cities = YQTDATA.cities;
    var sizes = [22, 26, 18, 20, 24, 16, 17, 19, 15, 18, 14];
    return '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;min-height:120px;">' +
      cities.map(function (c, i) {
        return '<span style="font-size:' + sizes[i % sizes.length] + 'px;font-weight:700;color:var(--ink-soft);">' + U.esc(c) + '</span>';
      }).join('') + '</div>';
  }

  /* ---------------- 内容中心：视频学院 + 商经时报 ---------------- */
  function content(c) {
    c.innerHTML = [
      '<div class="container">',
      '<div class="section-head"><h2>' + t('content.title') + '</h2><span class="hint">' + t('content.sub') + '</span></div>',
      '<div class="tab-bar" id="content-tabs">',
      '<button type="button" class="tab" data-tab="videos" onclick="App.contentTab(\'videos\')">🎬 ' + t('content.videos') + '</button>',
      '<button type="button" class="tab" data-tab="news" onclick="App.contentTab(\'news\')">📰 ' + t('content.news') + '</button>',
      '</div>',
      '<div id="content-body">' + videoList({}) + '</div>',
      '</div>'
    ].join('\n');
    contentTabs = 'videos';
    markTab();
  }

  var contentTabs = 'videos';
  function markTab() {
    document.querySelectorAll('#content-tabs .tab').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === contentTabs);
    });
  }

  function videoList(filter) {
    var q = (filter.q || '').toLowerCase();
    var list = YQTDATA.videos.filter(function (v) {
      return !q || (v.title + v.topic + v.channel + v.desc).toLowerCase().indexOf(q) > -1;
    });
    if (!list.length) return emptyHTML('没有匹配的视频');
    return '<div class="grid grid-3">' + list.map(videoCard).join('') + '</div>';
  }

  function videoCard(v) {
    return '<div class="card card-hover video-card" onclick="App.openVideo(\'' + v.id + '\')">' +
      '<div class="v-thumb"><img src="https://img.youtube.com/vi/' + v.youtubeId + '/hqdefault.jpg" alt="' + U.esc(v.title) + '" loading="lazy" onerror="this.closest(\'.v-thumb\').classList.add(\'no-thumb\')">' +
      '<span class="v-play">▶</span><span class="v-dur">' + U.esc(v.duration) + '</span></div>' +
      '<h3>' + U.esc(v.title) + '</h3>' +
      '<p class="v-meta">' + U.esc(v.channel) + ' · ' + U.esc(v.lang) + ' · <span class="tag tag-teal">' + U.esc(v.topic) + '</span></p>' +
      '<p class="v-desc">' + U.esc(v.desc) + '</p></div>';
  }

  function newsList(filter) {
    var q = (filter.q || '').toLowerCase();
    var cat = filter.cat || '';
    var list = YQTDATA.news.filter(function (n) {
      if (cat && n.category !== cat) return false;
      return !q || (n.title + n.summary + n.category).toLowerCase().indexOf(q) > -1;
    });
    var cats = unique(YQTDATA.news.map(function (n) { return n.category; }));
    var filterBar = '<div class="card" style="margin-bottom:18px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
      '<input id="news-search" placeholder="' + t('content.searchNews') + '" style="flex:1;min-width:180px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13.5px;" oninput="App.filterNews()">' +
      '<select id="news-cat" onchange="App.filterNews()" style="padding:9px 12px;border:1px solid var(--line);border-radius:9px;font:inherit;font-size:13.5px;"><option value="">' + t('content.all') + '</option>' +
      cats.map(function (x) { return '<option>' + U.esc(x) + '</option>'; }).join('') + '</select></div>';
    var demoNote = '<p class="content-note">⚠️ ' + t('content.demoNote') + '</p>';
    if (!list.length) return filterBar + demoNote + emptyHTML('没有匹配的快讯');
    return filterBar + demoNote + '<div class="grid grid-2">' + list.map(newsCard).join('') + '</div>';
  }

  function newsCard(n) {
    return '<div class="card card-hover news-card" onclick="App.openNews(\'' + n.id + '\')">' +
      '<div class="n-head"><span class="tag tag-amber">' + U.esc(n.category) + '</span><span class="n-date">' + U.esc(n.date) + '</span></div>' +
      '<h3>' + U.esc(n.title) + '</h3>' +
      '<p class="n-summary">' + U.esc(n.summary) + '</p>' +
      '<div class="n-foot">' + U.esc(n.source) + ' · 点击查看全文 →</div></div>';
  }

  function emptyHTML(msg) {
    return '<div class="empty-state"><div class="es-icon">📭</div><p>' + U.esc(msg) + '</p></div>';
  }

  function unique(arr) { return Array.from(new Set(arr)); }

  window.YQTViews = {
    home: home, post: post, hall: hall, orders: orders,
    review: review, billing: billing, experts: experts, expertsList: expertsList,
    courses: courses, dashboard: dashboard,
    content: content, videoList: videoList, newsList: newsList
  };
})();
