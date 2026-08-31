/**
 * store.js — 译桥通城 状态层
 * 全局：window.YQTStore。内存态 + localStorage 持久化；订单/家教状态机 + 分成计算。
 * 演示当前用户：企业=宁波海润、学生=学生译员 A、教师=林晚晴(T01)、家长=李女士
 */
(function () {
  'use strict';

  var KEY = 'yqt_platform_v1';
  var DATA = window.YQTDATA;

  var CURRENT = {
    enterprise: '宁波海润五金进出口有限公司',
    student: '学生译员 A',
    teacherId: 'T01',
    parent: '李女士'
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var state;

  function fresh() {
    return { role: 'enterprise', orders: clone(DATA.orders), bookings: clone(DATA.bookings) };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : null;
    } catch (e) { state = null; }
    if (!state || !Array.isArray(state.orders) || !Array.isArray(state.bookings)) state = fresh();
    if (!state.role) state.role = 'enterprise';
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 隐私模式等 */ }
  }

  function reset() {
    state = fresh();
    save();
  }

  // ---------- 角色 ----------
  function setRole(role) { state.role = role; save(); }
  function role() { return state.role; }
  function currentName() { return CURRENT[state.role] || ''; }

  // ---------- 订单状态机 ----------
  function orders() { return state.orders; }

  function createOrder(o) {
    var id = 'ORD-' + (1000 + state.orders.length + 1);
    var order = {
      id: id, title: o.title || '未命名项目', langPair: o.langPair || '中文 → 英文',
      chars: Number(o.chars) || 1000, price: Math.max(0, Number(o.price) || 0),
      deadline: Number(o.deadline) || 3, buyer: o.buyer || CURRENT.enterprise,
      source: o.source || '', terms: o.terms || '', status: 'open',
      created: todayStr()
    };
    state.orders.unshift(order);
    save();
    return order;
  }

  function takeOrder(id) {
    var o = byId(id);
    if (!o || o.status !== 'open') return false;
    o.status = 'working';
    o.assignee = CURRENT.student;
    o.taken = todayStr();
    save();
    return true;
  }

  function saveDraft(id, translation) {
    var o = byId(id);
    if (o) { o.translation = translation; save(); }
  }

  function submitOrder(id) {
    var o = byId(id);
    if (!o || o.status !== 'working') return false;
    o.status = 'review';
    o.submitted = todayStr();
    save();
    return true;
  }

  function reviewOrder(id, pass) {
    var o = byId(id);
    if (!o || o.status !== 'review') return false;
    if (pass) { o.status = 'delivered'; o.reviewed = todayStr(); o.delivered = todayStr(); }
    else { o.status = 'returned'; o.returned = todayStr(); }
    save();
    return true;
  }

  function reopenOrder(id) {
    // 打回后学生重新翻译
    var o = byId(id);
    if (!o || o.status !== 'returned') return false;
    o.status = 'working';
    save();
    return true;
  }

  // ---------- 家教状态机 ----------
  function bookings() { return state.bookings; }

  function createBooking(b) {
    var bk = {
      id: 'BK-' + (2000 + state.bookings.length + 1),
      teacherId: b.teacherId, teacherName: b.teacherName, lesson: b.lesson,
      lang: b.lang, slot: b.slot, price: Number(b.price) || 100,
      parent: b.parent || CURRENT.parent, status: 'open', created: todayStr()
    };
    state.bookings.unshift(bk);
    save();
    return bk;
  }

  function takeBooking(id) {
    var b = byIdB(id);
    if (!b || b.status !== 'open') return false;
    b.status = 'working';
    b.assignee = CURRENT.student;
    b.clocked = 0;
    save();
    return true;
  }

  function clockBooking(id) {
    var b = byIdB(id);
    if (!b || b.status !== 'working') return false;
    b.clocked = (b.clocked || 0) + 1;
    save();
    return true;
  }

  function completeBooking(id) {
    var b = byIdB(id);
    if (!b || b.status !== 'working') return false;
    b.status = 'done';
    b.completed = todayStr();
    save();
    return true;
  }

  function reviewBooking(id, rating, comment) {
    var b = byIdB(id);
    if (!b || b.status !== 'done') return false;
    b.status = 'reviewed';
    b.rating = rating;
    b.comment = comment || '';
    save();
    return true;
  }

  // ---------- 查询 ----------
  function byId(id) { return state.orders.find(function (o) { return o.id === id; }); }
  function byIdB(id) { return state.bookings.find(function (b) { return b.id === id; }); }

  function openOrders() { return state.orders.filter(function (o) { return o.status === 'open'; }); }
  function myOrders() {
    // 学生：分配给自己的；企业：自己发的；教师：待审 + 已审
    if (state.role === 'student') return state.orders.filter(function (o) { return o.assignee === CURRENT.student || o.status === 'open'; });
    if (state.role === 'enterprise') return state.orders;
    return state.orders;
  }
  function reviewQueue() { return state.orders.filter(function (o) { return o.status === 'review'; }); }
  function reviewedOrders() { return state.orders.filter(function (o) { return o.status === 'delivered' || o.status === 'returned'; }); }

  function teacherBookings() { return state.bookings.filter(function (b) { return b.teacherId === CURRENT.teacherId; }); }
  function parentBookings() { return state.bookings.filter(function (b) { return b.parent === CURRENT.parent; }); }
  function myBookings() {
    if (state.role === 'parent') return parentBookings();
    if (state.role === 'teacher') return teacherBookings();
    return state.bookings; // 学生：全部（可接单）
  }
  function openBookings() { return state.bookings.filter(function (b) { return b.status === 'open'; }); }

  function todayStr() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  // ---------- 分成计算 ----------
  function incomeFor(ordersList, bookingsList) {
    var orderBase = ordersList.reduce(function (s, o) {
      if (o.status === 'delivered') return s + o.price;
      return s;
    }, 0);
    var tutorBase = bookingsList.reduce(function (s, b) {
      if (b.status === 'done' || b.status === 'reviewed') return s + b.price;
      return s;
    }, 0);
    return { orderBase: orderBase, tutorBase: tutorBase, student: Math.round((orderBase + tutorBase) * 0.8), platform: Math.round((orderBase + tutorBase) * 0.2) };
  }

  load();

  window.YQTStore = {
    // 数据
    orders: orders, bookings: bookings,
    // 角色
    role: role, setRole: setRole, currentName: currentName,
    // 订单
    createOrder: createOrder, takeOrder: takeOrder, saveDraft: saveDraft,
    submitOrder: submitOrder, reviewOrder: reviewOrder, reopenOrder: reopenOrder,
    openOrders: openOrders, myOrders: myOrders, reviewQueue: reviewQueue, reviewedOrders: reviewedOrders,
    // 家教
    createBooking: createBooking, takeBooking: takeBooking, clockBooking: clockBooking,
    completeBooking: completeBooking, reviewBooking: reviewBooking,
    myBookings: myBookings, openBookings: openBookings,
    // 通用
    byId: byId, byIdB: byIdB,
    incomeFor: incomeFor, reset: reset, save: save
  };
})();
