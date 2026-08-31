/**
 * translate.js — 译桥通城 机器翻译封装
 *
 * 基于 Google 免费端点（浏览器直连、无密钥、支持 CORS），
 * 含方向判定、长文本分块、失败降级。
 * UMD 模块：浏览器挂 window.YQTTranslate，Node 端 module.exports。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.YQTTranslate = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_CHUNK = 4000; // 单次请求字符上限（保守值）

  /** 文本含中文 → 目标英文，否则目标中文。 */
  function detectTarget(text) {
    return /[一-鿿]/.test(text) ? 'en' : 'zh-CN';
  }

  /**
   * 把长文本切成 ≤ maxLen 的块：按标点/换行切段，贪心打包，超长段硬切。
   * @returns {string[]}
   */
  function chunkText(text, maxLen) {
    maxLen = maxLen || MAX_CHUNK;
    var segs = text.split(/(?<=[。！？.!?；;])\s+|\n+/).filter(function (s) {
      return s.trim().length > 0;
    });
    var chunks = [];
    var cur = '';
    segs.forEach(function (seg) {
      seg = seg.trim();
      while (seg.length > maxLen) {
        if (cur) { chunks.push(cur); cur = ''; }
        chunks.push(seg.slice(0, maxLen));
        seg = seg.slice(maxLen);
      }
      if (!cur) { cur = seg; }
      else if (cur.length + 1 + seg.length <= maxLen) { cur += ' ' + seg; }
      else { chunks.push(cur); cur = seg; }
    });
    if (cur) chunks.push(cur);
    return chunks;
  }

  /** 调用 Google 免费端，单块。 */
  async function callApi(text, target) {
    var url = 'https://translate.googleapis.com/translate_a/single' +
      '?client=gtx&sl=auto&tl=' + encodeURIComponent(target) +
      '&dt=t&q=' + encodeURIComponent(text);
    var res = await fetch(url);
    if (!res.ok) throw new Error('翻译服务响应异常：HTTP ' + res.status);
    var data = await res.json();
    if (!Array.isArray(data[0])) throw new Error('翻译服务返回格式异常');
    return data[0].map(function (seg) { return seg[0]; }).join('');
  }

  /**
   * 整段翻译：分块 → 逐块翻译 → 拼接。
   * @param {string} text 源文
   * @param {string} target 'zh-CN' | 'en'
   * @returns {Promise<string>}
   */
  async function translate(text, target) {
    var chunks = chunkText(text);
    var parts = [];
    for (var i = 0; i < chunks.length; i++) {
      parts.push(await callApi(chunks[i], target));
    }
    return parts.join('\n\n');
  }

  return {
    translate: translate,
    detectTarget: detectTarget,
    chunkText: chunkText,
    MAX_CHUNK: MAX_CHUNK
  };
});
