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
 * ⚠️ 书中未明确、尚待人工确认的归并缺口。
 *
 * 痉字号（五证 痉甲~痉戊）、湿字号（六证 湿甲~湿己）、破字号（六证 破甲~破己）
 * 的证数都少于十，理论上需要把十天干归并；但书中**没有**写出这三类字号的归并规则
 * （P071 只写了喝字号的「庚为甲一、辛为乙二、壬为丙三」；
 *   P046 只写了阳明水字号的「戊己庚归丙，辛壬癸归丁」；
 *   P059/P123 只写了少阴地字号的「戊己归甲，庚辛归乙，壬癸归丙」）。
 *
 * 在用户确认之前，实现保持**不归并、直取天干**的原行为，并把缺口显式列在这里，
 * 避免用臆测的映射污染算法。
 */
const KNOWN_UNRESOLVED = new Set(['痉庚', '痉壬', '湿庚', '湿壬', '破庚', '破壬']);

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

  test('待确认缺口只应出现在痉/湿/破三类字号中', () => {
    const prefixes = new Set([...KNOWN_UNRESOLVED].map(y => y.slice(0, -1)));
    expect([...prefixes].sort()).toEqual(['痉', '破', '湿'].sort());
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

