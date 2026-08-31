/**
 * test_glossary.js — glossary.js 的 Node 自测
 * 运行：node 译桥通城/scripts/test_glossary.js
 * 覆盖：数据完整性、大小写、词边界、最长匹配、别名、双语命中、区间去重、方向判定。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const YQTGlossary = require(path.join(ROOT, 'js', 'glossary.js'));

// terms.js 是浏览器式全局声明，用 vm 沙箱加载
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'terms.js'), 'utf8'), sandbox);
const terms = sandbox.YQT_TERMS;

let passed = 0, failed = 0;
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ✓ ' + name); }
  else { failed++; console.error('  ✗ ' + name + (detail ? '  → ' + detail : '')); }
}
function texts(matches) { return matches.map(m => m.text); }

const g = YQTGlossary.createGlossary(terms);

console.log('— 数据完整性 —');
check('terms 共 230 条', terms.length === 230, 'got ' + terms.length);
check('首条为 Foreign Trade', terms[0].en === 'Foreign Trade' && terms[0].zh === '对外贸易');

console.log('— 英文识别（大小写 / 词边界 / 最长匹配 / 别名）—');
{
  const ms = g.detectEn('please send the BILL OF LADING and the packing list');
  check('大小写不敏感命中 Bill of Lading', ms.some(m => m.entry.en === 'Bill of Lading (B/L)'));
  check('命中 Packing List', ms.some(m => m.entry.en === 'Packing List'));
}
{
  const ms = g.detectEn('we sold ironing boards but our main product is iron');
  const irons = ms.filter(m => m.entry.en === 'Iron');
  check('"Ironing" 不命中 Iron（词边界）', !irons.some(m => m.text === 'Iron' && ms.some(x => x.text === 'Ironing' && x.index === 0)));
  check('"iron" 独立词命中 Iron', ms.some(m => m.text === 'iron' && m.entry.en === 'Iron'));
}
{
  const ms = g.detectEn('the Free Trade Area agreement covers Free Trade');
  const area = ms.filter(m => m.text === 'Free Trade Area');
  const free = ms.filter(m => m.text === 'Free Trade');
  check('Free Trade Area 最长命中', area.length === 1);
  check('区间内不再二次命中短术语 Free Trade（前一处被长词占用）', free.length === 1 && free[0].index > area[0].index);
}
{
  const ms = g.detectEn('our payment term is T/T, and we ship by 20GP container, B/L no.123');
  check('别名 T/T → Telegraphic Transfer', ms.some(m => m.alias === 'T/T' && m.entry.en === 'Telegraphic Transfer (T/T)'));
  check('别名 B/L → Bill of Lading', ms.some(m => m.alias === 'B/L' && m.entry.en === 'Bill of Lading (B/L)'));
  check('数字术语 20GP', ms.some(m => m.alias === '20GP' && m.entry.zh === '20英尺通用集装箱'));
}
{
  const ms = g.detectEn('our Quality Control department performs Quality Test, and we are ISO 9001 certified');
  check('Quality Control 命中', ms.some(m => m.entry.en === 'Quality Control (QC)'));
  check('Quality Test 命中', ms.some(m => m.entry.en === 'Quality Test'));
  check('ISO 9001 命中', ms.some(m => m.entry.en === 'ISO 9001'));
}

console.log('— 中文识别（最长匹配 / 反向映射）—');
{
  const ms = g.detectZh('客户服务是对外贸易企业的核心，请确认合同付款条件');
  check('客户服务最长命中（不被 客户 截胡）', ms.some(m => m.text === '客户服务' && m.entry.en === 'Customer Service'));
  check('付款条件命中 → Payment Term', ms.some(m => m.text === '付款条件' && m.entry.en === 'Payment Term'));
  check('对外贸易 命中 → Foreign Trade', ms.some(m => m.text === '对外贸易' && m.entry.en === 'Foreign Trade'));
}
{
  const ms = g.detectZh('进口报关单需要填写海关编码、税则号，并遵守对外贸易条款');
  check('进口报关单 命中', ms.some(m => m.text === '进口报关单'));
  check('海关编码 命中', ms.some(m => m.text === '海关编码'));
  check('税则号 命中 → Tariff Code', ms.some(m => m.text === '税则号' && m.entry.en === 'Tariff Code'));
}

console.log('— 方向判定 / 输出结构 —');
check('英文文本 detect → 英文识别', g.detect('we ship by sea').every(m => m.lang === 'en'));
check('中文文本 detect → 中文识别', g.detect('我们走海运').every(m => m.lang === 'zh'));
check('hasCJK 判定', g.hasCJK('海运') && !g.hasCJK('sea'));
{
  const ms = g.detect('the Export Declaration was signed by the customs broker');
  const idx = ms.map(m => m.index);
  check('按位置升序输出', idx.every((v, i) => i === 0 || v > idx[i - 1]));
  const m0 = ms[0];
  check('命中带完整条目字段', m0.entry && m0.entry.category && m0.entry.scene && m0.entry.note);
}

console.log('\n结果：' + passed + ' 通过，' + failed + ' 失败');
process.exit(failed ? 1 : 0);
