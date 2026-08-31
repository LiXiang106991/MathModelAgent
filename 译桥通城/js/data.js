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

  window.YQTDATA = {
    enterprises: enterprises,
    students: students,
    teachers: teachers,
    orders: orders,
    bookings: bookings,
    samples: [
      { name: '销售合同（中文）', text: SAMPLE_CN },
      { name: '德国客户询盘（英文）', text: SAMPLE_EN },
      { name: '产品说明书（中文）', text: SAMPLE_MANUAL },
    ],
    cities: ['上海', '宁波', '苏州', '温州', '深圳', '青岛', '烟台', '汉堡', '科隆', '纽约', '洛杉矶'],
  };
})();
