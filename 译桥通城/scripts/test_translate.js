/**
 * test_translate.js — translate.js 的 Node 自测（只测纯函数，不发起网络请求）
 * 运行：node 译桥通城/scripts/test_translate.js
 */
'use strict';
const path = require('path');
const YQTTranslate = require(path.resolve(__dirname, '..', 'js', 'translate.js'));

let passed = 0, failed = 0;
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ✓ ' + name); }
  else { failed++; console.error('  ✗ ' + name + (detail ? '  → ' + detail : '')); }
}

console.log('— 方向判定 —');
check('中文 → en', YQTTranslate.detectTarget('这是一封询盘邮件') === 'en');
check('英文 → zh-CN', YQTTranslate.detectTarget('This is an enquiry email') === 'zh-CN');
check('中英混合 → en（以中文优先）', YQTTranslate.detectTarget('请 send the invoice') === 'en');

console.log('— 分块 —');
{
  const short = 'Bill of Lading. Packing List.';
  const chunks = YQTTranslate.chunkText(short, 4000);
  check('短文本单块', chunks.length === 1 && chunks[0].includes('Bill of Lading'));
}
{
  const long = Array(1000).fill('质检合格，数量正确。').join('');
  const chunks = YQTTranslate.chunkText(long, 2000);
  check('长文本按 2000 上限分块', chunks.length > 1 && chunks.every(c => c.length <= 2000), 'chunks=' + chunks.length);
  const joined = chunks.join('').replace(/\s/g, '');
  const orig = long.replace(/\s/g, '');
  check('分块拼接后内容不丢', joined === orig);
}
{
  const singleLine = 'X'.repeat(5000);
  const chunks = YQTTranslate.chunkText(singleLine, 2000);
  check('超长单段硬切', chunks.length === 3 && chunks[0].length === 2000 && chunks[2].length === 1000, JSON.stringify(chunks.map(c => c.length)));
}
{
  const chunks = YQTTranslate.chunkText('', 1000);
  check('空文本返回空数组', Array.isArray(chunks) && chunks.length === 0);
}

console.log('\n结果：' + passed + ' 通过，' + failed + ' 失败');
process.exit(failed ? 1 : 0);
