/**
 * tests/yaohaoCoverage.test.js
 *
 * 药号覆盖性测试：
 *   穷举全部可达的（年命地支 × 得病日干支）组合，检查算法产出的药号
 *   是否都能在 chayao.js 的歌诀表 YAOHAO_JUE_MAP 中找到对应条目。
 *
 * 说明：chayao.js 是浏览器端 IIFE（依赖 DOM），本测试通过解析源码取出
 * YAOHAO_JUE_MAP 对象字面量（数据层），不执行其 DOM 逻辑。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ShanghanCore = require('../static/js/shanghanCore.js');

const CHAYAO_PATH = path.join(__dirname, '..', 'static', 'js', 'chayao.js');

/** 从 chayao.js 源码中抽取 YAOHAO_JUE_MAP 对象字面量并求值 */
function loadYaohaoJueMap() {
  const src = fs.readFileSync(CHAYAO_PATH, 'utf8');
  const marker = 'const YAOHAO_JUE_MAP = {';
  const start = src.indexOf(marker);
  if (start === -1) throw new Error('未在 chayao.js 中找到 YAOHAO_JUE_MAP');
  const braceStart = src.indexOf('{', start);
  let depth = 0;
  let end = -1;
  for (let i = braceStart; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) { end = i; break; }
    }
  }
  if (end === -1) throw new Error('YAOHAO_JUE_MAP 括号不匹配');
  const literal = src.slice(braceStart, end + 1);
  // eslint-disable-next-line no-new-func
  return new Function('return (' + literal + ');')();
}

const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/** 生成 60 甲子 */
function sixtyJiaZi() {
  const list = [];
  for (let i = 0; i < 60; i++) {
    list.push(TIANGAN[i % 10] + DIZHI[i % 12]);
  }
  return list;
}

/**
 * 已知且**有据可查**的「无歌诀药号」白名单。
 *
 * 这些药号在算法上是可达的，但 chayao.js 的歌诀表中没有条目，
 * 因为书中对它们有明确交代（不是遗漏，也不是归并规则缺失）：
 *
 *  - 霍辛 / 霍癸、劳辛 / 劳癸：
 *      P129「巳蛇命人阳明病用药推算表」中霍乱号一行直接给出
 *      「癸无｜乙热五苓散寒理中汤｜丁四逆汤｜己通脉四逆加猪胆｜辛无」，
 *      即霍乱／劳复的天干**不归并**（直取），其中辛、癸两干为「无方」之证。
 *
 * 其余可达但缺歌诀的药号（痉庚/痉壬、湿庚/湿壬、破庚/破壬）**不在此白名单**，
 * 它们属于「书中未明确归并规则」的待确认项，另见 KNOWN_UNRESOLVED 说明。
 */
const NO_FORMULA_YAOHAO = new Set(['霍辛', '霍癸', '劳辛', '劳癸']);

/**
 * 归并规则依据（2026 年外部检索后更新）：
 *
 *  · **破字号（六证）原书明文**：「假如破字號下六證，亦依上太陽月字號下所退」
 *    → 庚辛归戊、壬癸归己。出处：《重編傷寒必用運氣全書》明正德八年熊氏厚德堂刊本
 *    （識典古籍 NA08333）、《普濟方》卷一百二十四 四庫全書本。
 *  · **坎字号（九证）原书明文**：「坎字號下九證，癸字只納壬」。
 *  · 湿字号（六证）无逐字明文，按破字号同一体例沿用。
 *  · 痉字号（五证）原书证数只有 10/9/6/5/4/3，五证仅痉一例、无同类先例，
 *    维持**低置信外推**，且只在 taiyangSpecialPolicy='juan10' 时才会产生痉字号药号。
 *
 * 因此默认策略下**可达药号已零缺口**；`KNOWN_UNRESOLVED` 保留为空集，
 * 用于记录「一旦将来改动策略或数据，哪些药号会重新变成缺口」。
 */
const KNOWN_UNRESOLVED = new Set();

describe('药号歌诀覆盖率（chayao.js ⇄ shanghanCore.js）', () => {
  const jueMap = loadYaohaoJueMap();

  test('歌诀表本身有数据', () => {
    expect(Object.keys(jueMap).length).toBeGreaterThan(200);
  });

  test('穷举全部可达药号，均能在歌诀表中找到条目（白名单除外）', () => {
    const missing = new Map(); // 药号 → 触发它的输入示例
    DIZHI.forEach(nmZhi => {
      sixtyJiaZi().forEach(dayGanZhi => {
        const r = ShanghanCore.calculate('甲' + nmZhi, dayGanZhi, 'male');
        const yh = r.yaohao;
        if (jueMap[yh]) return;
        if (NO_FORMULA_YAOHAO.has(yh)) return;
        if (KNOWN_UNRESOLVED.has(yh)) return;
        if (!missing.has(yh)) {
          missing.set(yh, `年命${nmZhi} 得病日${dayGanZhi} (${r.disease})`);
        }
      });
    });
    expect([...missing.entries()].map(([k, v]) => `${k} ← ${v}`)).toEqual([]);
  });

  test('白名单中的「无方」药号确实不可在歌诀表中找到（防止白名单过期）', () => {
    [...NO_FORMULA_YAOHAO, ...KNOWN_UNRESOLVED].forEach(yh => {
      expect(jueMap[yh]).toBeUndefined();
    });
  });

  test('默认策略下可达药号**零缺口**（破/坎归并已获原书明文）', () => {
    expect([...KNOWN_UNRESOLVED]).toEqual([]);
  });

  test('juan10 策略下仅痉字号的低置信外推项会越界（已知且已登记）', () => {
    const SHANGHAN = require('../static/js/shanghanCore.js');
    const DIZHI2 = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
    const GAN2 = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
    const jz2 = [];
    for (let i = 0; i < 60; i++) jz2.push(GAN2[i % 10] + DIZHI2[i % 12]);
    const jueMap = loadYaohaoJueMap();
    const gaps = new Set();
    DIZHI2.forEach(nz => jz2.forEach(d => {
      const r = SHANGHAN.calculate('甲' + nz, d, 'male', { taiyangSpecialPolicy: 'juan10' });
      if (!jueMap[r.yaohao] && !NO_FORMULA_YAOHAO.has(r.yaohao)) gaps.add(r.yaohao);
    }));
    // 痉字号的低置信外推把可达的 5 个阳干映射到痉甲~痉戊，故不再有越界药号；
    // 剩下的只有书中明写「无方」的霍/劳 辛癸四证（已白名单）。
    expect([...gaps]).toEqual([]);
  });

  test('每个药号的「字号」部分都在已知字号集合内', () => {
    const knownPrefixes = new Set([
      '日', '月', '贪', '巨', '禄', '文', '廉', '武', '破', '震', '离', '兑', '坎',
      '木', '火', '土', '金', '水', '纪', '母', '天', '人', '地', '乾', '坤',
      '霍', '劳', '痉', '湿', '喝'
    ]);
    const bad = new Set();
    DIZHI.forEach(nmZhi => {
      sixtyJiaZi().forEach(dayGanZhi => {
        const r = ShanghanCore.calculate('甲' + nmZhi, dayGanZhi, 'male');
        const prefix = r.yaohao.slice(0, -1);
        if (!knownPrefixes.has(prefix)) bad.add(`${r.yaohao} ← 年命${nmZhi} ${dayGanZhi}`);
      });
    });
    expect([...bad]).toEqual([]);
  });
});

