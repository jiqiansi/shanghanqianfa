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

describe('药号歌诀覆盖率（chayao.js ⇄ shanghanCore.js）', () => {
  const jueMap = loadYaohaoJueMap();

  test('歌诀表本身有数据', () => {
    expect(Object.keys(jueMap).length).toBeGreaterThan(200);
  });

  test('穷举全部可达药号，均能在歌诀表中找到条目', () => {
    const missing = new Map(); // 药号 → 触发它的输入示例
    DIZHI.forEach(nmZhi => {
      sixtyJiaZi().forEach(dayGanZhi => {
        const r = ShanghanCore.calculate('甲' + nmZhi, dayGanZhi, 'male');
        const yh = r.yaohao;
        if (!jueMap[yh] && !missing.has(yh)) {
          missing.set(yh, `年命${nmZhi} 得病日${dayGanZhi} (${r.disease})`);
        }
      });
    });
    expect([...missing.entries()].map(([k, v]) => `${k} ← ${v}`)).toEqual([]);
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
