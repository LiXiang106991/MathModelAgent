/**
 * data.js — 译桥通城 演示种子数据
 * 全局：window.YQTDATA。业务数据为模拟，但原文文档可被真实术语引擎命中。
 */
(function () {
  'use strict';

  var SAMPLE_CN = [
    '销售合同（节选）',
    '',
    '合同编号：SC-2026-0718',
    '买方：宁波海润五金进出口有限公司；卖方：慈溪佳隆锁业有限公司。',
    '第三条 价格条款：采用 FOB 术语，以电汇（T/T）方式支付，买方预付 30% 货款，余款见提单（B/L）副本后结清。',
    '第四条 包装：货物采用纸箱包装并置于托盘，40 英尺高箱（40HQ）整柜出运，海运出口，由买方负责报关与清关。',
    '第五条 质量：卖方须通过 ISO 9001 质量管理体系认证，并提供检验报告与 CE 认证。产品抗拉强度不低于 520 MPa，表面需做镀锌处理。',
    '第六条 不可抗力：因不可抗力致使合同无法履行的，双方均不承担责任。争议提交仲裁解决。'
  ].join('\n');

  var SAMPLE_EN = [
    'Dear Sirs,',
    '',
    'Re: Enquiry for Stainless Steel Hardware',
    '',
    'Thank you for your catalogue. We are a building materials importer in Hamburg and are interested in your stainless steel door handles.',
    '',
    'Please send us your Proforma Invoice (PI) and packing list for a trial order of 20GP container. We usually pay by Letter of Credit (L/C) at sight; for repeat orders a T/T with 30% deposit is acceptable.',
    '',
    'Kindly confirm the delivery term by sea transportation and that all products pass your quality inspection before shipment. A test report with CE certification is required for EU market access.',
    '',
    'Best regards',
    'Anna Schmidt'
  ].join('\n');

  var SAMPLE_MANUAL = [
    '产品说明书（节选）—— 便携式激光测距仪',
    '',
    '产品型号：LM-900 Pro；产品名称：便携式激光测距仪。',
    '材质：ABS 工程塑料外壳；尺寸：长 120mm，宽 55mm，厚度 28mm；净重 180g。',
    '技术参数：测量范围 0.05–100m；精度 ±1.5mm；工作电压 3.7V，额定功率 ≤0.5W；防水等级 IP54。',
    '包装：每台配纸箱与说明书，20 台装一托盘，便于海运运输。产品符合 RoHS 指令与 CE 认证要求。'
  ].join('\n');

  var teachers = [
    { id: 'T01', name: '林晚晴', avatar: '👩‍🏫', kind: '教师', langs: ['英语'], specialties: ['外贸函电', '合同翻译'], rating: 4.9, reviews: 128, price: 150, students: 86, intro: '英语语言文学硕士，8 年外贸企业翻译实践，擅长外贸函电与销售合同审校。', slots: ['周一 19:00', '周三 19:00', '周六 10:00'] },
    { id: 'T02', name: 'Marcus Weber', avatar: '🧑‍🏫', kind: '外教', langs: ['德语', '英语'], specialties: ['商务德语', '口译'], rating: 5.0, reviews: 64, price: 220, students: 41, intro: '母语德语，汉德经贸硕士，专注中德商务洽谈与展会口译。', slots: ['周二 20:00', '周六 14:00'] },
    { id: 'T03', name: '陈知行', avatar: '👨‍🏫', kind: '教师', langs: ['英语'], specialties: ['跨境电商', '产品说明书'], rating: 4.8, reviews: 203, price: 130, students: 152, intro: '前亚马逊运营，精通跨境电商产品上架与 Listing 翻译优化。', slots: ['周四 19:00', '周日 09:00'] },
    { id: 'T04', name: 'Sofia Lindqvist', avatar: '👩‍💼', kind: '专家', langs: ['英语', '德语'], specialties: ['质检认证', 'CE/ISO'], rating: 4.9, reviews: 57, price: 260, students: 23, intro: '欧盟认证机构前审核员，熟悉 CE、ISO 9001、RoHS 等质检认证文件。', slots: ['周五 16:00'] },
    { id: 'T05', name: '周雨桐', avatar: '👩‍🎓', kind: '教师', langs: ['英语'], specialties: ['外贸口语', '商务谈判'], rating: 4.7, reviews: 92, price: 120, students: 108, intro: '口译硕士，多次担任广交会随团口译，擅长外贸洽谈口语陪练。', slots: ['周一 20:00', '周六 16:00'] },
  ];

  var orders = [
    { id: 'ORD-1001', title: '机械产品英文说明书翻译', langPair: '中文 → 英文', chars: 4200, price: 880, deadline: 3,
      buyer: '苏州精工智能设备有限公司', source: SAMPLE_MANUAL, status: 'open',
      created: '2026-08-30', terms: '产品性能参数优先，保持术语一致性' },
    { id: 'ORD-1002', title: '销售合同节选汉译英', langPair: '中文 → 英文', chars: 2600, price: 560, deadline: 2,
      buyer: '宁波海润五金进出口有限公司', source: SAMPLE_CN, status: 'open',
      created: '2026-08-30', terms: '贸易术语（FOB/T/T/B/L）必须使用规范译法' },
    { id: 'ORD-1003', title: '德国客户询盘邮件英译中', langPair: '英文 → 中文', chars: 1800, price: 420, deadline: 1,
      buyer: '温州市长城锁业有限公司', source: SAMPLE_EN, status: 'open',
      created: '2026-08-29', terms: '报价与支付条款表述准确' },
    { id: 'ORD-1004', title: '农产品出口质检文件翻译', langPair: '中文 → 英文', chars: 3200, price: 720, deadline: 3,
      buyer: '烟台绿源果蔬贸易有限公司', source: '（示例：植物检疫证明 / 农药残留检测报告）', status: 'open',
      created: '2026-08-29', terms: '质检与检疫术语规范，含有机认证表述' },
    { id: 'ORD-1005', title: '纺织面料参数表翻译', langPair: '中文 → 英文', chars: 1500, price: 380, deadline: 1,
      buyer: '绍兴瑞纺进出口有限公司', source: '（示例：面料克重、色牢度、纤维成分表）', status: 'working',
      assignee: '学生译员 A', created: '2026-08-28', taken: '2026-08-29', terms: '面料核心参数使用行业标准译法' },
    { id: 'ORD-1006', title: '跨境商品详情页翻译（亚马逊）', langPair: '中文 → 英文', chars: 2000, price: 500, deadline: 2,
      buyer: '深圳出海优选电子商务有限公司', source: '（示例：产品 Listing 文案）', status: 'delivered',
      assignee: '学生译员 B', created: '2026-08-26', taken: '2026-08-27', submitted: '2026-08-28', reviewed: '2026-08-28', delivered: '2026-08-29',
      terms: '电商运营术语与平台规范' },
  ];

  var bookings = [
    { id: 'BK-2001', teacherId: 'T01', parent: '李女士', child: '外贸业务员', lesson: '外贸函电实战辅导', lang: '英语',
      slot: '周六 10:00', price: 150, status: 'working', created: '2026-08-27', assignee: '学生家教 A', clocked: 2 },
    { id: 'BK-2002', teacherId: 'T03', parent: '王先生', child: '跨境电商运营', lesson: '跨境电商英语一对一', lang: '英语',
      slot: '周日 09:00', price: 130, status: 'done', created: '2026-08-20', assignee: '学生家教 B', clocked: 4,
      rating: 5, comment: '老师很耐心，对我运营的选品和 Listing 帮助很大。' },
    { id: 'BK-2003', teacherId: 'T02', parent: '陈女士', child: '即将赴德留学', lesson: '商务德语口语', lang: '德语',
      slot: '周二 20:00', price: 220, status: 'reviewed', created: '2026-08-15', assignee: '学生家教 C', clocked: 6,
      rating: 5, comment: '发音地道，商务场景讲解非常实用。' },
  ];

  var enterprises = [
    { id: 'E01', name: '苏州精工智能设备有限公司', industry: '智能设备', city: '苏州' },
    { id: 'E02', name: '宁波海润五金进出口有限公司', industry: '五金建材', city: '宁波' },
    { id: 'E03', name: '温州市长城锁业有限公司', industry: '五金建材', city: '温州' },
    { id: 'E04', name: '烟台绿源果蔬贸易有限公司', industry: '农产品', city: '烟台' },
  ];

  var students = [
    { id: 'S01', name: '学生译员 A', lang: ['英'], level: '大四·英语专业', score: 92 },
    { id: 'S02', name: '学生译员 B', lang: ['英'], level: '研一·翻译硕士', score: 96 },
    { id: 'S03', name: '学生译员 C', lang: ['英', '德'], level: '大三·德语双学位', score: 88 },
    { id: 'S04', name: '学生家教 A', lang: ['英'], level: '大二·英语专业', score: 85 },
    { id: 'S05', name: '学生家教 B', lang: ['英'], level: '大四·国贸专业', score: 90 },
    { id: 'S06', name: '学生家教 C', lang: ['德'], level: '大三·德语专业', score: 89 },
  ];

  // ---------- 视频学院（真实 YouTube 视频，ID 已验证可播） ----------
  var videos = [
    { id: 'v1', title: 'International Trade Explained（国际贸易入门）', channel: 'CNA Insider', topic: '贸易基础', lang: '英语', duration: '7:02', youtubeId: 'HfN8BnRJryQ', desc: '从贸易逆差、关税到世界贸易组织，15 分钟讲清国际贸易为何是全球经济最复杂的议题之一。' },
    { id: 'v2', title: 'Basic INCOTERMS for Beginners（EXW/FOB/CFR/CIF/DAP/DDP）', channel: '供应链课堂', topic: '贸易术语', lang: '英语', duration: '8:46', youtubeId: 'iMdF7hEIHhU', desc: '用图表讲透 Incoterms 2020 六大常用术语：每个术语下买卖双方的风险与费用边界在哪里。' },
    { id: 'v3', title: 'A Guide to Incoterms（GoGlobal）', channel: 'GoGlobal', topic: '贸易术语', lang: '英语', duration: '14:00', youtubeId: 'gXD5ajEfUR4', desc: '面向外贸新手的 Incoterms 全景指南：如何根据交易场景选择正确的贸易术语。' },
    { id: 'v4', title: 'How Containerization Shaped the Modern World（集装箱化）', channel: 'TED-Ed', topic: '物流航运', lang: '英语', duration: '5:11', youtubeId: 'Gn7IoT_WSRA', desc: '一个 20 世纪 50 年代的集装箱如何让全球贸易成本下降 90%+，重塑现代世界市场。' },
    { id: 'v5', title: 'The Complex Path to Sustainability（全球供应链可持续）', channel: 'TED Institute', topic: '供应链', lang: '英语', duration: '7:43', youtubeId: '5lgxdOTIrCo', desc: '企业在全球供应链中执行可持续发展面临的挑战：我们买到的产品到底从哪里来？' },
  ];

  // ---------- 商经时报（演示快讯，非真实新闻） ----------
  var news = [
    { id: 'n1', title: '深圳跨境电商综试区出新政：支持企业建设海外仓', category: '跨境电商', date: '2026-08-30', source: '商经时报', summary: '新政鼓励企业在主要目标市场布局海外仓，对符合条件的海外仓建设与租赁给予补贴。', content: '深圳市跨境电商综合试验区发布支持企业建设海外仓的专项政策。政策明确，对在欧美、东南亚等重点市场建设海外仓的企业，按照仓储面积与履约单量给予一次性补贴；同时优化 9810 报关模式，压缩清关时效。专家认为，海外仓本地化履约是跨境电商降本的关键一环。' },
    { id: 'n2', title: '人民币汇率双向波动，出口企业加大锁汇比例', category: '汇率金融', date: '2026-08-29', source: '商经时报', summary: '近期汇率波动加大，外贸企业通过远期结汇锁定汇率的比例明显上升。', content: '受海外货币政策预期分化影响，近期人民币汇率双向波动加剧。多家出口企业表示，已将远期结汇（锁汇）比例从三成提高至五成以上，以规避汇率风险对利润的侵蚀。银行人士提示，企业应结合收汇周期理性选择锁汇窗口。' },
    { id: 'n3', title: '红海绕行推高海运成本，40HQ 运价环比上涨约 15%', category: '物流航运', date: '2026-08-28', source: '商经时报', summary: '部分航线绕行好望角，欧线 40HQ 集装箱运价环比明显上行。', content: '受地缘局势影响，部分亚欧航线继续绕行好望角，有效运力收紧带动运价上行。本周欧线 40HQ 即期运价环比上涨约 15%，美线运价相对平稳。货代建议外贸企业提前 3-4 周安排订舱，并与买家协商运费分担条款。' },
    { id: 'n4', title: 'RCEP 实施满五年：区域内关税减让累计超千亿元', category: '外贸政策', date: '2026-08-27', source: '商经时报', summary: 'RCEP 原产地规则利用率持续提升，企业享惠面扩大。', content: '《区域全面经济伙伴关系协定》（RCEP）实施满五年。海关数据显示，我国企业利用 RCEP 原产地证书享惠出口累计减免关税超千亿元，电子信息、纺织服装、农产品等行业受惠明显。' },
    { id: 'n5', title: '第 137 届广交会闭幕：到会境外采购商创历史新高', category: '展会市场', date: '2026-08-26', source: '商经时报', summary: '本届广交会境外采购商到会人数同比明显增长，机电与家电类成交活跃。', content: '第 137 届中国进出口商品交易会（广交会）闭幕。本届到会境外采购商人数创历史新高，其中“一带一路”共建国家采购商占比过半。机电产品、家用电器、五金建材成交额居前，线下参展企业数字化营销能力显著增强。' },
    { id: 'n6', title: 'AI 翻译工具冲击下，专业译员价值转向术语与审校', category: '行业观察', date: '2026-08-25', source: '商经时报', summary: '机器翻译普及后，人工译员的竞争力聚焦在行业术语与质量审校。', content: '随着免费机器翻译工具普及，通用文本翻译需求向 AI 迁移。行业调研显示，外贸企业最看重的译员能力已从“译得快”转向“译得准”：行业术语一致性、文化适配与最终审校成为专业译员的核心价值，这与本平台“AI 校准 + 教师终审”的双重保障思路一致。' },
    { id: 'n7', title: '欧盟收紧 CE 认证要求，出口电子电器需关注新规', category: '质检认证', date: '2026-08-24', source: '商经时报', summary: '新版指令对电磁兼容与有害物质限量提出更严要求，过渡期一年。', content: '欧盟对部分电子电器产品的 CE 认证实施细则进行更新，对电磁兼容性测试与 RoHS 有害物质限量提出更严格要求，并给出一年过渡期。出口企业需同步更新技术文件并重新评估供应商合规性，避免清关受阻。' },
    { id: 'n8', title: '有机认证农产品出海提速：欧美市场溢价明显', category: '农产品', date: '2026-08-23', source: '商经时报', summary: '获得有机认证的中国农产品在欧洲市场售价溢价约 30%-50%。', content: '随着海外消费者对食品安全与可持续农业关注度提升，取得有机认证的中国茶叶、坚果、果蔬等农产品在欧美市场溢价明显，部分品类溢价达 30%-50%。企业需同步完善植物检疫证书与溯源体系。' },
  ];

  window.YQTDATA = {
    enterprises: enterprises,
    students: students,
    teachers: teachers,
    orders: orders,
    bookings: bookings,
    videos: videos,
    news: news,
    samples: [
      { name: '销售合同（中文）', text: SAMPLE_CN },
      { name: '德国客户询盘（英文）', text: SAMPLE_EN },
      { name: '产品说明书（中文）', text: SAMPLE_MANUAL },
    ],
    cities: ['上海', '宁波', '苏州', '温州', '深圳', '青岛', '烟台', '汉堡', '科隆', '纽约', '洛杉矶'],
  };
})();
