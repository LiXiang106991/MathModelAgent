/**
 * glossary.js — 译桥通城 术语识别引擎
 *
 * 双向最长匹配：英→中 / 中→英，支持词边界感知、区间去重、术语别名校验。
 * UMD 模块：浏览器挂 window.YQTGlossary，Node 端 module.exports。
 * 数据由调用方注入（浏览器用 window.YQT_TERMS，测试用 vm 加载 terms.js）。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.YQTGlossary = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var WORD_CHAR = /[A-Za-z0-9_]/;

  /** 文本是否含中文字符（用于方向判定）。 */
  function hasCJK(text) {
    return /[一-鿿]/.test(text);
  }

  /**
   * 英文术语别名展开：
   *   "Bill of Lading (B/L)" → ["Bill of Lading (B/L)", "Bill of Lading", "B/L"]
   *   "ISO 9001"            → ["ISO 9001"]
   * 让 "Bill of Lading (B/L)" 既能整段匹配，也能在正文只写缩写 "B/L" 时命中。
   */
  function enAliases(en) {
    var out = [en];
    var m = en.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (m) {
      if (m[1]) out.push(m[1]);
      if (m[2]) out.push(m[2]);
    }
    return out;
  }

  /**
   * 创建术语库索引。
   * @param {Array} terms 术语数组，字段：id/category/en/zh/scene/note
   */
  function createGlossary(terms) {
    // 英文：把别名展开成 (alias, entry) 对，按别名长度降序（最长匹配优先）
    var enPool = [];
    terms.forEach(function (entry) {
      enAliases(entry.en).forEach(function (alias) {
        enPool.push({ alias: alias, entry: entry });
      });
    });
    enPool.sort(function (a, b) { return b.alias.length - a.alias.length; });

    // 中文：按释义长度降序（最长匹配优先，避免「纺织品」被「纺织」截胡），
    // 与英文池统一为 {alias, entry} 结构
    var zhPool = terms.map(function (t) { return { alias: t.zh, entry: t }; })
      .sort(function (a, b) { return b.alias.length - a.alias.length; });

    /** 在文本上跑一轮匹配，返回按位置排序的命中列表。 */
    function run(text, pool, isChinese) {
      var lower = text.toLowerCase();
      var n = text.length;
      var claimed = new Array(n).fill(false);
      var matches = [];

      pool.forEach(function (item) {
        var alias = item.alias;
        var aliasLower = alias.toLowerCase();
        var from = 0;
        while (true) {
          from = lower.indexOf(aliasLower, from);
          if (from === -1) break;
          var to = from + alias.length;

          // 英文词边界：两侧不能是单词字符（避免 "Iron" 命中 "Ironing"）
          if (!isChinese) {
            var before = from > 0 ? text.charAt(from - 1) : ' ';
            var after = to < n ? text.charAt(to) : ' ';
            if (WORD_CHAR.test(before) || WORD_CHAR.test(after)) {
              from += 1;
              continue;
            }
          }

          // 区间去重：已被更长术语占用的区间不再二次命中
          var overlap = false;
          for (var i = from; i < to; i++) {
            if (claimed[i]) { overlap = true; break; }
          }
          if (!overlap) {
            for (var j = from; j < to; j++) claimed[j] = true;
            matches.push({
              text: text.slice(from, to),
              alias: alias,
              index: from,
              end: to,
              lang: isChinese ? 'zh' : 'en',
              entry: item.entry
            });
          }
          from += 1;
        }
      });

      matches.sort(function (a, b) { return a.index - b.index; });
      return matches;
    }

    return {
      /** 检测英文术语 → 中文释义。 */
      detectEn: function (text) {
        return run(text, enPool, false);
      },
      /** 检测中文释义 → 英文术语。 */
      detectZh: function (text) {
        return run(text, zhPool, true);
      },
      /** 自动判定源语言后检测。 */
      detect: function (text) {
        return hasCJK(text) ? this.detectZh(text) : this.detectEn(text);
      },
      hasCJK: hasCJK
    };
  }

  return {
    createGlossary: createGlossary,
    hasCJK: hasCJK
  };
});
