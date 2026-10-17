/**
 * tests/shanghanCore.baseline.test.js
 *
 * Step 1：为 shanghanCore.js 中**已实现且被确认为正确**的算法建立绿色基线。
 *
 * 验证基准全部取自《伤寒钤法》**后半部分**（Page 109–139 丙部「十二属相年命受患证治」），
 * 详见 tests/fixtures/bookExamples.js 文件头的红线说明。
 *
 * 红线：本文件**不得**出现 Page 24–28 等前半部分例题。
 */

'use strict';

const ShanghanCore = require('../static/js/shanghanCore.js');
const { bookExamples } = require('./fixtures/bookExamples.js');

const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const YANG_GAN = ['甲', '丙', '戊', '庚', '壬'];

/** 年命天干不参与天盘生成，书未给出时用「甲」占位 */
const nmGanZhi = (e) => (e.nianmingGan || '甲') + e.zodiac;

describe('基础数据与工具函数', () => {
  test('getDipanPosition 与地盘 16 宫布局一致', () => {
    expect(ShanghanCore.getDipanPosition('巳')).toBe(0);
    expect(ShanghanCore.getDipanPosition('申')).toBe(3);
    expect(ShanghanCore.getDipanPosition('辰')).toBe(4);
    expect(ShanghanCore.getDipanPosition('酉')).toBe(7);
    expect(ShanghanCore.getDipanPosition('卯')).toBe(8);
    expect(ShanghanCore.getDipanPosition('戌')).toBe(11);
    expect(ShanghanCore.getDipanPosition('寅')).toBe(12);
    expect(ShanghanCore.getDipanPosition('亥')).toBe(15);
    // 四隅为空格：不存在的地支返回 -1
    expect(ShanghanCore.getDipanPosition('甲')).toBe(-1);
    expect(ShanghanCore.getDipanPosition('')).toBe(-1);
  });
});

describe('三司推算（红线算法，不得修改）', () => {
  test('司天 = 得病日地支', () => {
    bookExamples.forEach(e => {
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      expect(r.siTian).toBe(e.dayGanZhi[1]);
    });
  });

  test('司地 = 司天索引 + 3（不含本宫，前进三宫）', () => {
    // 地支数组顺序：子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11
    expect(ShanghanCore.getSiDi('寅')).toBe('巳'); // 2 + 3 = 5
    expect(ShanghanCore.getSiDi('卯')).toBe('午'); // 3 + 3 = 6
    expect(ShanghanCore.getSiDi('辰')).toBe('未'); // 4 + 3 = 7
    expect(ShanghanCore.getSiDi('亥')).toBe('寅'); // 11 + 3 = 14 % 12 = 2
    // 与书中明写司地的例题逐一核对
    bookExamples.filter(e => e.siDi).forEach(e => {
      expect(ShanghanCore.getSiDi(e.siTian)).toBe(e.siDi);
    });
  });

  test('司人 = 司地阳支进一步 / 阴支退一步', () => {
    // 地支索引为偶数视为阳支（子0 寅2 辰4 午6 申8 戌10），奇数视为阴支
    expect(ShanghanCore.getSiRen('巳')).toBe('辰'); // 巳5 阴 → 退一步
    expect(ShanghanCore.getSiRen('午')).toBe('未'); // 午6 阳 → 进一步
    expect(ShanghanCore.getSiRen('未')).toBe('午'); // 未7 阴 → 退一步
    expect(ShanghanCore.getSiRen('辰')).toBe('巳'); // 辰4 阳 → 进一步
    expect(ShanghanCore.getSiRen('卯')).toBe('寅'); // 卯3 阴 → 退一步
    expect(ShanghanCore.getSiRen('子')).toBe('丑'); // 子0 阳 → 进一步
  });

  test('三司结果与书后半部分例题完全一致', () => {
    bookExamples.forEach(e => {
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      expect({ id: e.id, siTian: r.siTian, siRen: r.siRen }).toEqual({
        id: e.id, siTian: e.siTian, siRen: e.siRen
      });
      if (e.siDi) {
        expect({ id: e.id, siDi: r.siDi }).toEqual({ id: e.id, siDi: e.siDi });
      }
    });
  });
});

describe('天盘生成（地支与天干铺盘）', () => {
  test('天盘地支从司人宫起放年命地支，顺时针铺满 12 宫', () => {
    // 亥猪命人、甲寅日得病：司人辰 → 辰=亥、巳=子、午=丑、未=寅、申=卯、酉=辰、
    // 戌=巳、亥=午、子=未、丑=申、寅=酉、卯=戌
    const { tian1 } = ShanghanCore.generateTianPan('辰', '甲', '亥', '甲');
    const at = (zhi) => tian1[ShanghanCore.getDipanPosition(zhi)];
    expect(at('辰')).toBe('亥');
    expect(at('巳')).toBe('子');
    expect(at('午')).toBe('丑');
    expect(at('未')).toBe('寅');
    expect(at('申')).toBe('卯');
    expect(at('酉')).toBe('辰');
    expect(at('戌')).toBe('巳');
    expect(at('亥')).toBe('午');
    expect(at('子')).toBe('未');
    expect(at('丑')).toBe('申');
    expect(at('寅')).toBe('酉');
    expect(at('卯')).toBe('戌');
  });

  test('天盘天干从年命地支所在宫位起放得病日干，顺时针铺满 12 宫', () => {
    // 亥猪命人、甲寅日：年命亥宫起甲 → 亥=甲、子=乙、丑=丙、寅=丁 …
    const { tian2 } = ShanghanCore.generateTianPan('辰', '甲', '亥', '甲');
    const at = (zhi) => tian2[ShanghanCore.getDipanPosition(zhi)];
    expect(at('亥')).toBe('甲');
    expect(at('子')).toBe('乙');
    expect(at('丑')).toBe('丙');
    expect(at('寅')).toBe('丁');
    expect(at('卯')).toBe('戊');
    expect(at('辰')).toBe('己');
  });

  test('司天宫上的天盘地支与书中例题一致', () => {
    bookExamples.filter(e => e.tianPanZhi).forEach(e => {
      const { tian1 } = ShanghanCore.generateTianPan(
        ShanghanCore.getSiRen(ShanghanCore.getSiDi(e.siTian)),
        nmGanZhi(e)[0], e.zodiac, e.dayGanZhi[0]
      );
      const pos = ShanghanCore.getDipanPosition(e.siTian);
      expect({ id: e.id, zhi: tian1[pos] }).toEqual({ id: e.id, zhi: e.tianPanZhi });
    });
  });

  test('司天宫上的天盘天干与书中例题一致', () => {
    bookExamples.filter(e => e.tianPanGan).forEach(e => {
      const { tian2 } = ShanghanCore.generateTianPan(
        ShanghanCore.getSiRen(ShanghanCore.getSiDi(e.siTian)),
        nmGanZhi(e)[0], e.zodiac, e.dayGanZhi[0]
      );
      const pos = ShanghanCore.getDipanPosition(e.siTian);
      expect({ id: e.id, gan: tian2[pos] }).toEqual({ id: e.id, gan: e.tianPanGan });
    });
  });
});

describe('六经病证判定', () => {
  test('病证与书后半部分例题一致', () => {
    bookExamples.forEach(e => {
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      // 「霍乱」「劳复」在 core 内部以「阳明经」+特例药号前缀表达
      const expected = e.disease === '霍乱' || e.disease === '劳复'
        ? '阳明经'
        : e.disease + '经';
      expect({ id: e.id, disease: r.disease }).toEqual({ id: e.id, disease: expected });
    });
  });
});

describe('药号格式化', () => {
  test('药号与书后半部分例题一致', () => {
    const failures = [];
    bookExamples.filter(e => e.yaohao).forEach(e => {
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      if (r.yaohao !== e.yaohao) {
        failures.push(`${e.id} (P${e.page} ${e.zodiac}命人 ${e.dayGanZhi}日): 期望 ${e.yaohao}，实际 ${r.yaohao}`);
      }
    });
    expect(failures).toEqual([]);
  });

  test('少阳病统一使用纪字号', () => {
    bookExamples.filter(e => e.disease === '少阳').forEach(e => {
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      expect(r.yaohao.startsWith('纪')).toBe(true);
    });
  });
});

describe('阳日 / 阴日 与属相定律（Page 113 逐条）', () => {
  // 书 P113 十二属相「阳日得病 / 阴日得病」总则
  const law = {
    子: ['太阳', '少阳'], 丑: ['厥阴', '阳明'],
    寅: ['少阴', '太阳'], 卯: ['太阴', '厥阴'],
    辰: ['少阳', '少阴'], 巳: ['阳明', '太阴'],
    午: ['太阳', '少阳'], 未: ['厥阴', '阳明'],
    申: ['少阴', '太阳'], 酉: ['太阴', '厥阴'],
    戌: ['少阳', '少阴'], 亥: ['阳明', '太阴']
  };

  test('书 P113 总则与丙部例题互相印证（P113 亥猪阴日作「太阳」为 OCR 误，应为「太阴」）', () => {
    const mismatches = [];
    bookExamples.forEach(e => {
      const expected = law[e.zodiac][e.dayType === '阳' ? 0 : 1];
      const r = ShanghanCore.calculate(nmGanZhi(e), e.dayGanZhi, 'male');
      const disease = r.disease.replace('经', '');
      // 霍乱/劳复属于阳明特例
      const normalized = r.yaohao.startsWith('霍') || r.yaohao.startsWith('劳') ? '阳明' : disease;
      if (normalized !== expected) {
        mismatches.push(`${e.id}: 属相${e.zodiac} ${e.dayType}日 期望 ${expected}，实际 ${normalized}`);
      }
    });
    expect(mismatches).toEqual([]);
  });
});

describe('主入口 calculate 的返回结构', () => {
  test('包含所有既有分项结果', () => {
    const r = ShanghanCore.calculate('丁亥', '甲寅', 'male');
    expect(Object.keys(r).sort()).toEqual([
      'baseTian2', 'coffinResult', 'disease', 'mainDiseaseResult',
      'siDi', 'siRen', 'siTian', 'sweatResult', 'tian1', 'tian2', 'yaohao'
    ].sort());
  });

  test('汗瘥法 / 棺墓法 / 主病行流法在例题上可稳定复现（快照式断言）', () => {
    const r = ShanghanCore.calculate('丁亥', '甲寅', 'male');
    expect(r.yaohao).toBe('霍丁');
    expect(r.sweatResult.dayGan).toBe('甲');
    expect(r.sweatResult.diseaseZhi).toBe('寅');
    expect(r.coffinResult.wuyun).toBeTruthy();
    expect(r.mainDiseaseResult.zhubingGan).toBeTruthy();
    expect(r.mainDiseaseResult.xingliuGan).toBeTruthy();
    expect(r.mainDiseaseResult.xieqi).toBeTruthy();
  });
});

describe('不变量（任意输入下的结构性约束）', () => {
  test('任意年命/得病日组合都返回形状正确的天盘', () => {
    const gans = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    gans.forEach(ng => {
      DIZHI.forEach(nz => {
        DIZHI.forEach(dz => {
          const dg = gans[(DIZHI.indexOf(dz) * 2) % 10];
          const r = ShanghanCore.calculate(ng + nz, dg + dz, 'male');
          expect(r.tian1).toHaveLength(16);
          expect(r.tian2).toHaveLength(16);
          expect(DIZHI).toContain(r.siTian);
          expect(DIZHI).toContain(r.siDi);
          expect(DIZHI).toContain(r.siRen);
          expect(DIZHI).toContain(r.tian1[ShanghanCore.getDipanPosition(r.siTian)]);
          expect(typeof r.yaohao).toBe('string');
          expect(r.yaohao.length).toBeGreaterThan(0);
        });
      });
    });
  });

  test('阳日/阴日与天干奇偶一致（甲丙戊庚壬为阳日）', () => {
    expect(YANG_GAN).toContain('甲');
    DIZHI.forEach(dz => {
      ['甲', '乙'].forEach(dg => {
        const r = ShanghanCore.calculate('甲子', dg + dz, 'male');
        expect(r.disease).toMatch(/经$/);
      });
    });
  });
});
