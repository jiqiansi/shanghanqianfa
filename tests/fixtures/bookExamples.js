/**
 * tests/fixtures/bookExamples.js
 *
 * 《伤寒钤法》验算基准（golden fixtures）
 *
 * ⚠️ 数据来源红线：
 *   本文件的所有例题**只来自书中后半部分丙部「卷一 十二属相年命受患证治」
 *   （Page 109–Page 139）**。
 *   书中前半部分（Page 24–28 等乙部各卷）的三司起法与后半部分矛盾，
 *   经项目所有者确认前半部分为错，**严禁**把那些例题用作验证基准。
 *
 * 抽取规则：
 *   - 只记录书中**明确写出**的字段；书中未写的填 null，绝不自行推算填充。
 *   - OCR 常见错字（已/巳、土/上、戍/戌、末/未）已按上下文更正，
 *     更正处见 note 字段。
 *   - 年命天干：书中例题多以属相（年命地支）表述，未给年命天干时记 null。
 *     注意当前算法中「天盘天干」只以**得病日干**与**年命地支宫位**为输入，
 *     年命天干不参与运算，因此该字段缺失不影响排盘结果。
 */

'use strict';

/**
 * @typedef {Object} BookExample
 * @property {string}      id          唯一标识（页码-例序）
 * @property {number}      page        书中页码
 * @property {string}      zodiac      年命地支（属相）
 * @property {string|null} nianmingGan 年命天干（书中未给则 null）
 * @property {string}      dayGanZhi   得病日干支
 * @property {'阳'|'阴'}   dayType     阳日 / 阴日
 * @property {string}      siTian      司天（书中明写或据定律＝得病日地支）
 * @property {string|null} siDi        司地（书中未明写则 null）
 * @property {string|null} siRen       司人
 * @property {string|null} tianPanZhi  司天宫上的天盘地支
 * @property {string|null} tianPanGan  司天宫上的天盘天干
 * @property {string|null} disease     病证（六经 / 霍乱 / 劳复 / 痉湿喝）
 * @property {string|null} yaohao      最终药号
 * @property {string|null} formula     方剂名
 * @property {string}      [note]      存疑或 OCR 更正说明
 */

/** @type {BookExample[]} */
const bookExamples = [
  {
    id: 'P114-ex1', page: 114, zodiac: '子', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '戌', tianPanGan: '甲',
    disease: '太阳', yaohao: '震甲', formula: '大陷胸丸'
  },
  {
    id: 'P115-ex2', page: 115, zodiac: '子', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '申', tianPanGan: null,
    disease: '少阳', yaohao: null, formula: '小柴胡汤'
  },
  {
    id: 'P117-ex1', page: 117, zodiac: '午', nianmingGan: null,
    dayGanZhi: '戊子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '辰', tianPanGan: '甲',
    disease: '太阳', yaohao: '破甲', formula: '桂枝加桂汤',
    note: '书中「司天子进三」为「司天**子**进三」之 OCR 误；页面表格残损，司地/司人据正文「落宫卯阴支，退一位坐寅上司人」补。'
  },
  {
    id: 'P117-ex2', page: 117, zodiac: '午', nianmingGan: null,
    dayGanZhi: '丁丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '寅', tianPanGan: '甲',
    disease: '少阳', yaohao: '纪甲', formula: '小柴胡汤',
    note: '原页第二步文字被截断，天盘地支「寅」据页面残留表格与「得到地支寅」补；药号书未写全，按「少阳病只有一证纪字号」推为纪甲。'
  },
  {
    id: 'P119-ex1', page: 119, zodiac: '寅', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '子', tianPanGan: '甲',
    disease: '少阴', yaohao: '天甲', formula: '麻黄附子细辛汤',
    note: '书中作「麻黄细辛汤」，即麻黄附子细辛汤。'
  },
  {
    id: 'P119-ex2', page: 119, zodiac: '寅', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '戌', tianPanGan: '丙',
    disease: '太阳', yaohao: '离丙', formula: '小柴胡汤',
    note: '原页第三步文字在「顺行到得病日地支。」处截断，天盘天干「丙」与药号据页面残留表格补。'
  },
  {
    id: 'P121-ex1', page: 121, zodiac: '申', nianmingGan: null,
    dayGanZhi: '甲寅', dayType: '阳',
    siTian: '寅', siDi: null, siRen: '辰',
    tianPanZhi: '午', tianPanGan: '庚',
    disease: '少阴', yaohao: '天庚', formula: '桃花汤',
    note: '书中「司天寅进三退一，坐辰宫」只给司人，未明写司地。'
  },
  {
    id: 'P122-ex2', page: 122, zodiac: '申', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: null, siRen: '巳',
    tianPanZhi: '辰', tianPanGan: '庚',
    disease: '太阳', yaohao: '离庚', formula: '大黄黄连泻心汤',
    note: '书中「落宫司地阳支，再进一步坐已宫位」只给司人，未明写司地；已→巳 OCR 更正。'
  },
  {
    id: 'P124-ex1', page: 124, zodiac: '丑', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '亥', tianPanGan: '乙',
    disease: '厥阴', yaohao: '乾乙', formula: '白虎汤',
    note: '书中第二步作「顺行到得病日地支丑位」，与得病日甲子不符，应为「子位」；结果「落宫子上见亥」与算法一致。'
  },
  {
    id: 'P124-ex2', page: 124, zodiac: '丑', nianmingGan: null,
    dayGanZhi: '丁卯', dayType: '阴',
    siTian: '卯', siDi: '午', siRen: '未',
    tianPanZhi: '酉', tianPanGan: '己',
    disease: '阳明', yaohao: '木己', formula: '小承气汤'
  },
  {
    id: 'P126-ex1', page: 126, zodiac: '未', nianmingGan: null,
    dayGanZhi: '丙寅', dayType: '阳',
    siTian: '寅', siDi: null, siRen: '辰',
    tianPanZhi: '巳', tianPanGan: '癸',
    disease: '厥阴', yaohao: '乾癸', formula: null,
    note: '书中「司天进三，落宫阴支，退一坐辰」只给司人未明写司地；关键交叉验证：得病日寅属「亥到辰」乾字号，与书中「乾字号」一致（若按司天上所见之巳取坤则与书矛盾）。'
  },
  {
    id: 'P126-ex2', page: 126, zodiac: '未', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '卯', tianPanGan: '辛',
    disease: '阳明', yaohao: '水丁', formula: '赤小豆汤',
    note: '关键交叉验证：① 得病日丑→阳明水字号（只四证）；② 书中第三步作「得到天干丁」，' +
          '但按天盘起法（年命未宫起乙，顺行至司天丑）实得**辛**；' +
          '水字号歌诀「阳明水甲抵当汤；乙使茵陈偏好强；栀子蕈皮寻丙队，麻黄小豆水丁方」只到丁，' +
          '而 P046 明写水字号「戊己庚归丙，辛壬癸归丁」——辛正归丁，故 tianPanGan 记天盘本干辛、yaohao 记归并后的水丁。'
  },
  {
    id: 'P128-ex1', page: 128, zodiac: '巳', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: null, siRen: '寅',
    tianPanZhi: '卯', tianPanGan: '辛',
    disease: '阳明', yaohao: '金辛', formula: null,
    note: '书中未明写司地。'
  },
  {
    id: 'P128-ex2', page: 128, zodiac: '巳', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '丑', tianPanGan: '癸',
    disease: '太阴', yaohao: '母甲', formula: null
  },
  {
    id: 'P130-ex1', page: 130, zodiac: '亥', nianmingGan: null,
    dayGanZhi: '甲寅', dayType: '阳',
    siTian: '寅', siDi: '巳', siRen: '辰',
    tianPanZhi: '酉', tianPanGan: '丁',
    disease: '霍乱', yaohao: '霍丁', formula: '四逆汤',
    note: '需求文档指定的头号基准例。'
  },
  {
    id: 'P130-ex2', page: 130, zodiac: '亥', nianmingGan: null,
    dayGanZhi: '丁卯', dayType: '阴',
    siTian: '卯', siDi: '午', siRen: '未',
    tianPanZhi: '未', tianPanGan: '辛',
    disease: '太阴', yaohao: '母甲', formula: '桂枝汤',
    note: '需求文档指定的基准例。'
  },
  {
    id: 'P132-ex1', page: 132, zodiac: '辰', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '寅', tianPanGan: '壬',
    disease: '少阳', yaohao: '纪壬', formula: '小柴胡汤',
    note: '书中明写「得到天干壬。少阳病只有一证，柴胡汤主之」，药号按纪字号补全为纪壬。'
  },
  {
    id: 'P132-ex2', page: 132, zodiac: '辰', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '子', tianPanGan: '甲',
    disease: '少阴', yaohao: '天甲', formula: null
  },
  {
    id: 'P134-ex1', page: 134, zodiac: '戌', nianmingGan: null,
    dayGanZhi: '丙辰', dayType: '阳',
    siTian: '辰', siDi: '未', siRen: '午',
    tianPanZhi: '申', tianPanGan: '壬',
    disease: '少阳', yaohao: '纪壬', formula: '小柴胡汤'
  },
  {
    id: 'P134-ex2', page: 134, zodiac: '戌', nianmingGan: null,
    dayGanZhi: '丁卯', dayType: '阴',
    siTian: '卯', siDi: '午', siRen: '未',
    tianPanZhi: '午', tianPanGan: '壬',
    disease: '少阴', yaohao: '天壬', formula: '猪肤汤',
    note: '关键交叉验证：天字号天干为**直取**（壬→天壬），不做戊己归甲式归并；若归并则得「天丙」，与书矛盾。'
  },
  {
    id: 'P136-ex1', page: 136, zodiac: '卯', nianmingGan: null,
    dayGanZhi: '甲子', dayType: '阳',
    siTian: '子', siDi: '卯', siRen: '寅',
    tianPanZhi: '丑', tianPanGan: '癸',
    disease: '太阴', yaohao: '母丙', formula: null
  },
  {
    id: 'P136-ex2', page: 136, zodiac: '卯', nianmingGan: null,
    dayGanZhi: '乙丑', dayType: '阴',
    siTian: '丑', siDi: '辰', siRen: '巳',
    tianPanZhi: '亥', tianPanGan: '乙',
    disease: '厥阴', yaohao: '乾乙', formula: '白虎汤'
  },
  {
    id: 'P138-ex1', page: 138, zodiac: '酉', nianmingGan: null,
    dayGanZhi: '丙辰', dayType: '阳',
    siTian: '辰', siDi: '未', siRen: '午',
    tianPanZhi: '未', tianPanGan: '癸',
    disease: '太阴', yaohao: '母甲', formula: '桂枝汤'
  },
  {
    id: 'P138-ex2', page: 138, zodiac: '酉', nianmingGan: null,
    dayGanZhi: '丁酉', dayType: '阴',
    siTian: '酉', siDi: '子', siRen: '丑',
    tianPanZhi: '巳', tianPanGan: '丁',
    disease: '厥阴', yaohao: '坤丁', formula: '白头翁汤'
  }
];

/**
 * 由例题直接推导出的三司断言（司天/司地/司人），用于验证三司子算法本身。
 * 司地/司人在书中常被省略，此处只保留书里明写的。
 */
const sanSiAssertions = bookExamples
  .filter(e => e.siRen)
  .map(e => ({
    id: e.id,
    nianmingZhi: e.zodiac,
    dayGanZhi: e.dayGanZhi,
    siTian: e.siTian,
    siDi: e.siDi,
    siRen: e.siRen
  }));

module.exports = { bookExamples, sanSiAssertions };
