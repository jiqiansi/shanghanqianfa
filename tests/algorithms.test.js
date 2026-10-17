/**
 * tests/algorithms.test.js
 *
 * 新增算法模块的单元测试。
 *
 * 覆盖：
 *   - 三丘五墓（卷十四）
 *   - 欲解时（卷十二）
 *   - 霍乱劳复（卷九）
 *   - 痉湿喝（卷十）
 *   - 病传推算（卷十三）
 *   - 两感推算（卷十一）
 *   - 五运受病（丁部三）
 *   - 客主加临（丁部二，含 P149 六气病证补泻法 6×6 表）
 *   - 五运六气配方（丁部一，纯数据）
 *
 * 验证基准红线：只用书中**后半部分**（P109–P139）与卷九–卷十四、丁部的正文数据；
 * 严禁使用 Page 24–28 等前半部分例题。
 */

'use strict';

const sanQiuWuMu = require('../static/js/algorithms/juan14_sanQiuWuMu.js');
const yuJieShi = require('../static/js/algorithms/juan12_yuJieShi.js');
const huoLuanLaoFu = require('../static/js/algorithms/juan09_huoLuanLaoFu.js');
const jingShiHe = require('../static/js/algorithms/juan10_jingShiHe.js');
const bingChuan = require('../static/js/algorithms/juan13_bingChuan.js');
const liangGan = require('../static/js/algorithms/juan11_liangGan.js');
const wuYunShouBing = require('../static/js/algorithms/dingbu_wuYunShouBing.js');
const keZhu = require('../static/js/algorithms/dingbu_keZhuJiaLin.js');
const fangJi = require('../static/js/algorithms/dingbu_fangJi.js');
const variants = require('../static/js/algorithms/variants.js');

// ────────────────────────────── 三丘五墓 ──────────────────────────────
describe('三丘五墓（卷十四）', () => {
  test('四季三丘：春丑夏辰秋未冬戌（P089 歌诀）', () => {
    expect(sanQiuWuMu.SAN_QIU_BY_SEASON).toEqual({ 春: '丑', 夏: '辰', 秋: '未', 冬: '戌' });
  });

  test('五墓 = 三丘对宫 = 本季五行之墓', () => {
    expect(sanQiuWuMu.WU_MU_BY_SEASON).toEqual({ 春: '未', 夏: '戌', 秋: '丑', 冬: '辰' });
    // 五墓必须恒等于三丘的六冲对宫
    ['春', '夏', '秋', '冬'].forEach(season => {
      const qiu = sanQiuWuMu.SAN_QIU_BY_SEASON[season];
      const mu = sanQiuWuMu.WU_MU_BY_SEASON[season];
      expect(sanQiuWuMu.CHONG[qiu]).toBe(mu);
    });
  });

  test('书中两例：卯命属春（三丘丑/五墓未）；辰命未日病为凶', () => {
    const mao = sanQiuWuMu.getSanQiuWuMu('卯');
    expect({ season: mao.season, sanQiu: mao.sanQiu, wuMu: mao.wuMu })
      .toEqual({ season: '春', sanQiu: '丑', wuMu: '未' });

    const chen = sanQiuWuMu.getSanQiuWuMu('辰');
    expect(chen.season).toBe('春');
    // P090「辰命，未日病。辰属春，春属木，木墓在未，故病势凶险。」
    expect(sanQiuWuMu.judgeSanQiuWuMu('辰', '未').isXiong).toBe(true);
    expect(sanQiuWuMu.judgeSanQiuWuMu('辰', '未').hit).toBe('五墓');
  });

  test('十二支对照表：三丘与五墓恒为六冲对宫', () => {
    sanQiuWuMu.getTable().forEach(row => {
      expect(row).not.toBeNull();
      expect(sanQiuWuMu.CHONG[row.sanQiu]).toBe(row.wuMu);
      expect(row.chongOfSanQiu).toBe(row.wuMu);
      expect(row.wuxingMu).toBe(row.wuMu);
    });
  });

  test('凶度与结合方式在模块中显式登记（底本未明确）', () => {
    expect(sanQiuWuMu.SEVERITY_NOTE).toContain('未分级');
    expect(sanQiuWuMu.SEVERITY_NOTE).toContain('棺墓法');
  });

  test('未命中时不给出「吉」的断语（书中未明确）', () => {
    const r = sanQiuWuMu.judgeSanQiuWuMu('卯', '午');
    expect(r.hit).toBeNull();
    expect(r.isXiong).toBe(false);
    expect(r.note).toContain('未命中');
  });
});

// ────────────────────────────── 欲解时 ──────────────────────────────
describe('欲解时（卷十二）', () => {
  test('六经欲解时与 P075 歌诀逐项一致', () => {
    expect(yuJieShi.YU_JIE_SHI).toEqual({
      少阳: ['寅', '卯', '辰'],
      阳明: ['申', '酉', '戌'],
      太阳: ['巳', '午', '未'],
      太阴: ['亥', '子', '丑'],
      少阴: ['子', '丑', '寅'],
      厥阴: ['丑', '寅', '卯']
    });
  });

  test('书中例：乙丑日得病 → 丑属太阴 → 亥子丑时欲解', () => {
    const r = yuJieShi.yuJieShi('丑');
    expect(r.jing).toBe('太阴');
    expect(r.hours).toEqual(['亥', '子', '丑']);
  });

  test('允许调用方指定六经（钤法已推得病经的情形）', () => {
    const r = yuJieShi.yuJieShi('丑', { jing: '少阳' });
    expect(r.hours).toEqual(['寅', '卯', '辰']);
    expect(r.source).toBe('explicit');
  });

  test('现代钟点换算（通行约定，非古书原文）', () => {
    // 太阳「从巳至未上」= 09:00–15:00；阳明「从申至戌上」= 15:00–21:00
    expect(yuJieShi.YU_JIE_SHI_CLOCK['太阳']).toBe('09:00–15:00');
    expect(yuJieShi.YU_JIE_SHI_CLOCK['阳明']).toBe('15:00–21:00');
    expect(yuJieShi.YU_JIE_SHI_CLOCK['少阳']).toBe('03:00–09:00');
    expect(yuJieShi.YU_JIE_SHI_CLOCK['太阴']).toContain('次日');
    // 每个地支时辰 2 小时，12 辰覆盖全天
    const all = Object.values(yuJieShi.SHI_CHEN_CLOCK);
    expect(all).toHaveLength(12);
    expect(yuJieShi.SHI_CHEN_CLOCK['子']).toBe('23–01');
    expect(yuJieShi.SHI_CHEN_CLOCK['午']).toBe('11–13');
  });

  test('yuJieShi 返回钟点与含义字段', () => {
    const r = yuJieShi.yuJieShi('丑');
    expect(r.clock).toBe('21:00–次日03:00');
    expect(r.hourClocks).toEqual(['21–23', '23–01', '01–03']);
    expect(r.meaning).toContain('六经旺时'.slice(0, 2));
    expect(r.notes.join()).toContain('非古书原文');
  });

  test('孟仲季法（P080）', () => {    expect(yuJieShi.mengZhongJi('寅').numbers).toEqual([1, 4, 7]);
    expect(yuJieShi.mengZhongJi('子').numbers).toEqual([2, 5, 8]);
    expect(yuJieShi.mengZhongJi('辰').numbers).toEqual([3, 6, 9]);
    expect(yuJieShi.mengZhongJi('寅').text).toBe('此是病人出汗日');
  });

  test('十二支全部能判出孟仲季', () => {
    ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
      .forEach(z => expect(yuJieShi.mengZhongJi(z)).not.toBeNull());
  });
});

// ────────────────────────────── 霍乱劳复 ──────────────────────────────
describe('霍乱劳复（卷九）', () => {
  test('寅日上见卯酉 → 霍乱；申日上见卯酉 → 劳复', () => {
    expect(huoLuanLaoFu.detect('寅', '酉', '丁').type).toBe('霍乱');
    expect(huoLuanLaoFu.detect('申', '卯', '乙').type).toBe('劳复');
  });

  test('P130 基准例：亥猪命人甲寅日 → 霍丁', () => {
    const r = huoLuanLaoFu.detect('寅', '酉', '丁');
    expect(r.yaohao).toBe('霍丁');
    expect(r.formula).toBe('四逆汤');
  });

  test('上见非卯酉时不成霍乱/劳复', () => {
    expect(huoLuanLaoFu.detect('寅', '辰', '丁').matched).toBe(false);
    expect(huoLuanLaoFu.detect('子', '酉', '丁').matched).toBe(false);
  });

  test('辛、癸为书中明写的「无方」之证（P129 附表）', () => {
    const xin = huoLuanLaoFu.detect('寅', '酉', '辛');
    expect(xin.matched).toBe(true);
    expect(xin.yaohao).toBe('霍辛');
    expect(xin.hasFormula).toBe(false);
    expect(xin.formula).toBeNull();
    expect(huoLuanLaoFu.NO_FORMULA).toContain('霍癸');
    expect(huoLuanLaoFu.NO_FORMULA).toContain('劳辛');
    expect(huoLuanLaoFu.NO_FORMULA).toContain('劳癸');
  });

  test('药号天干直取、不归并（由 P129 巳蛇阳明表逐格反推验证）', () => {
    // 年命巳、寅日：甲→癸、丙→乙、戊→丁、庚→己、壬→辛
    const expectMap = { 甲: '癸', 丙: '乙', 戊: '丁', 庚: '己', 壬: '辛' };
    Object.keys(expectMap).forEach(gan => {
      const r = huoLuanLaoFu.detect('寅', '酉', expectMap[gan]);
      expect(r.yaohao).toBe('霍' + expectMap[gan]);
    });
  });
});

// ────────────────────────────── 痉湿喝 ──────────────────────────────
describe('痉湿喝（卷十）', () => {
  test('卯日见辰 → 痉；卯日见戌 → 湿；戌日见庚辛壬 → 喝', () => {
    expect(jingShiHe.detect('卯', '辰', '甲').type).toBe('痉');
    expect(jingShiHe.detect('卯', '戌', '甲').type).toBe('湿');
    expect(jingShiHe.detect('戌', '戌', '庚').type).toBe('喝');
  });

  test('喝字号天干归并：庚为甲一、辛为乙二、壬为丙三（P071 明文）', () => {
    expect(jingShiHe.detect('戌', '戌', '庚').yaohao).toBe('喝甲');
    expect(jingShiHe.detect('戌', '辰', '辛').yaohao).toBe('喝乙');
    expect(jingShiHe.detect('戌', '戌', '壬').yaohao).toBe('喝丙');
  });

  test('戌日但天干不在庚辛壬之列 → 不成喝症', () => {
    expect(jingShiHe.detect('戌', '戌', '甲').matched).toBe(false);
    expect(jingShiHe.detect('戌', '戌', '乙').matched).toBe(false);
  });

  test('证数自校验：痉5 + 湿6 + 喝3 = 14（P068「共十四证」）', () => {
    expect(jingShiHe.SPECS['痉'].zhengCount + jingShiHe.SPECS['湿'].zhengCount + jingShiHe.SPECS['喝'].zhengCount).toBe(14);
  });

  test('痉/湿天干归并规则书中未写：越界时标 needsConfirmation', () => {
    const r = jingShiHe.detect('卯', '辰', '庚');
    expect(r.yaohao).toBe('痉庚');
    expect(r.needsConfirmation).toBe(true);
    expect(r.reason).toContain('书中未写天干归并规则');
  });
});

// ────────────────────────────── 病传推算 ──────────────────────────────
describe('病传推算（卷十三）', () => {
  const YI_1 = ['金乙', '纪甲', '母甲', '人壬', '坤辛', '日庚']; // 书中值（第3天见下）
  const YI_2 = ['母甲', '纪戊', '木己', '廉庚', '乾辛', '天壬'];

  test('例一 男 乙亥年生人 甲子日得病：落宫乙酉（阳明）', () => {
    const r = bingChuan.bingChuan('乙亥', '甲子', 'male');
    expect(r.luoGong).toBe('乙酉');
    expect(r.luoGongDisease).toBe('阳明经');
    expect(r.direction).toBe('逆传');
  });

  test('例一 传变序列与书中一致：乙酉→甲申→癸未→壬午→辛巳→庚辰', () => {
    const r = bingChuan.bingChuan('乙亥', '甲子', 'male');
    expect(r.sequence.map(s => s.ganZhi)).toEqual(['乙酉', '甲申', '癸未', '壬午', '辛巳', '庚辰']);
  });

  test('两例逐日药号 12/12 与书中完全一致', () => {
    const r1 = bingChuan.bingChuan('乙亥', '甲子', 'male');
    expect(r1.sequence.map(s => s.yaohao)).toEqual(bingChuan.REGRESSION['乙亥|甲子']);
    const r2 = bingChuan.bingChuan('己亥', '乙丑', 'female');
    expect(r2.sequence.map(s => s.yaohao)).toEqual(bingChuan.REGRESSION['己亥|乙丑']);
    expect(r1.sequence.map(s => s.yaohao)).toEqual(['金乙', '纪甲', '母甲', '人壬', '坤辛', '日庚']);
    expect(r2.sequence.map(s => s.yaohao)).toEqual(['母甲', '纪戊', '木己', '廉庚', '乾辛', '天壬']);
  });

  test('太阴母字号在病传中用「天干定数循环归证」（原书传本明文）', () => {
    // 癸（第10干）→ 母甲；丁（第4干）→ 母甲
    expect(bingChuan.muZiHaoZhengWei('癸')).toBe('母甲');
    expect(bingChuan.muZiHaoZhengWei('丁')).toBe('母甲');
    expect(bingChuan.muZiHaoZhengWei('甲')).toBe('母甲');
    expect(bingChuan.muZiHaoZhengWei('乙')).toBe('母乙');
    expect(bingChuan.muZiHaoZhengWei('丙')).toBe('母丙');
    expect(bingChuan.muZiHaoZhengWei('戊')).toBe('母乙');
    expect(bingChuan.muZiHaoZhengWei('己')).toBe('母丙');
    // 例一第三天（未日、癸干）：底本作「太阴母一号，桂枝汤」= 母甲
    const r = bingChuan.bingChuan('乙亥', '甲子', 'male');
    expect(r.sequence[2].zhi).toBe('未');
    expect(r.sequence[2].yaohao).toBe('母甲');
    expect(r.knownIssues.join()).toContain('循环归证');
  });

  test('例二 女 己亥年生人 乙丑日得病：落宫丁未（太阴母甲），顺传', () => {
    const r = bingChuan.bingChuan('己亥', '乙丑', 'female');
    expect(r.luoGong).toBe('丁未');
    expect(r.luoGongYaohao).toBe('母甲');
    expect(r.direction).toBe('顺传');
  });

  test('例二 六日逐日药号与书中 6/6 完全一致', () => {
    const r = bingChuan.bingChuan('己亥', '乙丑', 'female');
    expect(r.sequence.map(s => s.ganZhi)).toEqual(['丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子']);
    expect(r.sequence.map(s => s.yaohao)).toEqual(YI_2);
  });

  test('只传足经、不传手经（P083）', () => {
    const r = bingChuan.bingChuan('己亥', '乙丑', 'female');
    r.sequence.forEach(s => {
      expect(s.zuJing.startsWith('足')).toBe(true);
      expect(s.fu).toMatch(/^(膀胱|胃|胆|脾|肾|肝)$/);
    });
  });

  test('男逆女顺：以落宫为起点逐日反向对称', () => {
    const DIZHI = bingChuan.DIZHI;
    const male = bingChuan.bingChuan('乙亥', '甲子', 'male');
    const female = bingChuan.bingChuan('乙亥', '甲子', 'female');
    const base = DIZHI.indexOf(male.sequence[0].zhi);
    expect(male.sequence.map(s => s.zhi))
      .toEqual([0, 1, 2, 3, 4, 5].map(i => DIZHI[((base - i) % 12 + 12) % 12]));
    expect(female.sequence.map(s => s.zhi))
      .toEqual([0, 1, 2, 3, 4, 5].map(i => DIZHI[(base + i) % 12]));
  });

  test('第 1 天药号等于主线排盘药号', () => {
    const r = bingChuan.bingChuan('乙亥', '甲子', 'male');
    expect(r.sequence[0].yaohao).toBe(r.luoGongYaohao);
  });

  test('第七日及以后：按同一方向继续步进（底本未写，已登记）', () => {
    const r = bingChuan.bingChuan('乙亥', '甲子', 'male', { days: 12 });
    expect(r.sequence).toHaveLength(12);
    // 六日走遍六条足经各一次；第七日回到第一日之经，但干支继续前进
    const jing6 = r.sequence.slice(0, 6).map(s => s.jing);
    expect(new Set(jing6).size).toBe(6);
    expect(r.sequence[6].jing).toBe(r.sequence[0].jing);
    expect(r.sequence[6].ganZhi).not.toBe(r.sequence[0].ganZhi);
    expect(r.knownIssues.join()).toContain('第七日');
  });

  test('传变日不再套用太阳痉/湿/喝三特例（P085 例二第四天应为廉庚）', () => {
    const r = bingChuan.bingChuan('己亥', '乙丑', 'female');
    const day4 = r.sequence[3];
    expect(day4.zhi).toBe('戌');
    expect(day4.yaohao).toBe('廉庚');
    expect(day4.yaohao).not.toBe('喝甲');
  });
});

// ────────────────────────────── 两感推算 ──────────────────────────────
describe('两感推算（卷十一）', () => {
  test('起局表：孟/季起辰宫，仲起巳宫（P072）', () => {
    expect(liangGan.QI_JU['孟'].gong).toBe('辰');
    expect(liangGan.QI_JU['季'].gong).toBe('辰');
    expect(liangGan.QI_JU['仲'].gong).toBe('巳');
  });

  test('伤寒地支所属歌：戌=手太阳小肠、子=足少阴肾、巳=手厥阴心包、寅=手少阳三焦', () => {
    expect(liangGan.ZHI_SUO_SHU['戌']).toEqual({ jing: '手太阳', zang: '小肠', liujing: '太阳' });
    expect(liangGan.ZHI_SUO_SHU['子']).toEqual({ jing: '足少阴', zang: '肾', liujing: '少阴' });
    expect(liangGan.ZHI_SUO_SHU['巳']).toEqual({ jing: '手厥阴', zang: '心包络', liujing: '厥阴' });
    expect(liangGan.ZHI_SUO_SHU['寅']).toEqual({ jing: '手少阳', zang: '三焦', liujing: '少阳' });
  });

  test('例一 戊子鼠年 庚辰日：小肠 ↔ 肾，两感成立，且为伏吟', () => {
    const r = liangGan.liangGan('戊子', '庚辰', 'male');
    expect(r.luoGong).toBe('戌');
    expect(r.luoGongInfo.zang).toBe('小肠');
    expect(r.liangGanGanZhi).toBe('戊子');
    expect(r.liangGanInfo.zang).toBe('肾');
    expect(r.isLiangGan).toBe(true);
    expect(r.isFuYin).toBe(true);
  });

  test('例二 丁未羊年 庚子日：心包 ↔ 三焦，两感成立，且寅巳相刑', () => {
    const r = liangGan.liangGan('丁未', '庚子', 'male');
    expect(r.luoGong).toBe('巳');
    expect(r.luoGongInfo.zang).toBe('心包络');
    expect(r.liangGanGanZhi).toBe('壬寅');
    expect(r.liangGanInfo.zang).toBe('三焦');
    expect(r.isLiangGan).toBe(true);
    expect(r.isXing).toBe(true);
  });

  test('两感症歌配对表：六组覆盖十二支，两例逐条命中（Q10）', () => {
    expect(liangGan.LIANG_GAN_PAIRS).toHaveLength(6);
    expect(liangGan.VERSES.pairSong).toContain('子不宜戌');
    const covered = new Set();
    liangGan.LIANG_GAN_PAIRS.forEach(p => { covered.add(p.a); covered.add(p.b); });
    expect(covered.size).toBe(12);
    // 底本两例的自注逐条命中：「子不宜戌」「寅逢巳是」
    const r1 = liangGan.liangGan('戊子', '庚辰', 'male');
    expect(r1.pairMatched).toBe(true);
    expect(r1.pairVerse).toBe('子不宜戌');
    const r2 = liangGan.liangGan('丁未', '庚子', 'male');
    expect(r2.pairMatched).toBe(true);
    expect(r2.pairVerse).toBe('寅逢巳是');
    // 相刑不是判定条件：六组中仅寅巳申属三刑
    expect(liangGan.liangGanPair('子', '戌').matched).toBe(true);
    expect(liangGan.isXing('子', '戌')).toBe(false);
  });

  test('欲解时补充条文号与含义（现代编号）', () => {
    expect(yuJieShi.YU_JIE_SHI_TIAOWEN['太阳']).toBe(9);
    expect(yuJieShi.YU_JIE_SHI_TIAOWEN['厥阴']).toBe(328);
    const r = yuJieShi.yuJieShi('丑');
    expect(r.tiaowen).toBe(275);
    expect(r.meaning).toContain('阳气得以复');
    expect(r.meaning).toContain('相关时');
  });

  test('三丘五墓来源与季节基准已登记（Q8）', () => {
    expect(sanQiuWuMu.SOURCE_NOTE).toContain('卜筮全书');
    expect(sanQiuWuMu.SOURCE_NOTE).toContain('占病大忌');
    expect(sanQiuWuMu.SOURCE_NOTE).toContain('节气');
    expect(sanQiuWuMu.SEVERITY_NOTE).toContain('减杀');
  });

  test('两感治法提示（外部《素问·热论》《伤寒论》301 条，不参与取号）', () => {
    expect(liangGan.TREATMENT_NOTE).toContain('未满三日可汗');
    expect(liangGan.TREATMENT_NOTE).toContain('麻黄附子细辛汤');
    expect(liangGan.TREATMENT_NOTE).toContain('不参与取号');
  });

  test('地支相刑判定', () => {
    expect(liangGan.isXing('寅', '巳')).toBe(true);
    expect(liangGan.isXing('丑', '未')).toBe(true);
    expect(liangGan.isXing('子', '卯')).toBe(true);
    expect(liangGan.isXing('辰', '辰')).toBe(true);
    expect(liangGan.isXing('子', '午')).toBe(false);
  });
});

// ────────────────────────────── 五运受病 ──────────────────────────────
describe('五运受病起例（丁部三）', () => {
  test('五运旺支：甲己未、乙庚酉、丙辛子、丁壬卯、戊癸午（P147 起例歌）', () => {
    expect(wuYunShouBing.WANG_ZHI_BY_YUN).toEqual({ 土: '未', 金: '酉', 水: '子', 木: '卯', 火: '午' });
  });

  test('例一 巳蛇命人 丙子日：水运旺子 → 见巳 → 厥阴；五虎遁得癸', () => {
    const r = wuYunShouBing.wuYunShouBing('巳', '丙子');
    expect(r.yun).toBe('水');
    expect(r.wangZhi).toBe('子');
    expect(r.shouBingZhi).toBe('巳');
    expect(r.jing).toBe('厥阴');
    expect(r.shouBingGan).toBe('癸');
  });

  test('例二 乙丑命人 甲子日：土运旺未 → 见午 → 少阴；得庚；泻苦补辛', () => {
    const r = wuYunShouBing.wuYunShouBing('丑', '甲子');
    expect(r.yun).toBe('土');
    expect(r.wangZhi).toBe('未');
    expect(r.shouBingZhi).toBe('午');
    expect(r.jing).toBe('少阴');
    expect(r.shouBingGan).toBe('庚');
    expect(r.relation).toBe('克我（支克干）');
    expect(r.buxie.text).toBe('宜泻苦补辛');
    expect(r.buxie.xieOrgan).toBe('心');
    expect(r.buxie.buOrgan).toBe('肺');
    expect(r.buxie.confidence).toBe('high');
    // 底本只此一例，故其「泻」侧另有运气学读法（泻咸补辛），一并返回
    expect(r.buxieYunQi.text).toBe('宜泻咸补辛');
  });

  test('统一规则 R：五类生克关系全部给出补泻（Q4）', () => {
    // ① 定旺者：相克则克者旺；相生则受生者旺；比和则同气俱旺
    expect(wuYunShouBing.buXieAdvice('金', '火').wang).toBe('火'); // 克我 → 克者(火)旺
    expect(wuYunShouBing.buXieAdvice('金', '木').wang).toBe('金'); // 我克 → 克者(金)旺
    expect(wuYunShouBing.buXieAdvice('金', '水').wang).toBe('水'); // 我生 → 受生者(水)旺
    expect(wuYunShouBing.buXieAdvice('水', '金').wang).toBe('水'); // 生我 → 受生者(水)旺
    expect(wuYunShouBing.buXieAdvice('金', '金').wang).toBe('金'); // 比和 → 同气
    // ② 泻＝旺者本味；③ 补＝旺者所胜之味
    expect(wuYunShouBing.buXieAdvice('金', '火').text).toBe('宜泻苦补辛'); // 火旺 → 泻苦、补金(辛)
    expect(wuYunShouBing.buXieAdvice('金', '金').text).toBe('宜泻辛补酸'); // 金旺 → 泻辛、补木(酸)
    expect(wuYunShouBing.buXieAdvice('火', '火').text).toBe('宜泻苦补辛'); // 火旺 → 泻苦、补金(辛)
    // 置信度：克我/比和有底本表内证据，四类外推为 medium
    expect(wuYunShouBing.buXieAdvice('金', '火').confidence).toBe('high');
    expect(wuYunShouBing.buXieAdvice('金', '金').confidence).toBe('high');
    ['我克（干克支）', '我生（干生支）', '生我（支生干）'].forEach(() => {});
    expect(wuYunShouBing.buXieAdvice('金', '木').confidence).toBe('medium');
    expect(wuYunShouBing.buXieAdvice('金', '水').confidence).toBe('medium');
    expect(wuYunShouBing.buXieAdvice('水', '金').confidence).toBe('medium');
    // 全部五类都给出非空文本（不再有 null）
    [['金','火'],['金','木'],['金','水'],['水','金'],['金','金']].forEach(([g,z]) => {
      expect(wuYunShouBing.buXieAdvice(g,z).text).toMatch(/^宜泻[酸苦甘辛咸]补[酸苦甘辛咸]$/);
    });
  });

  test('底本「五味」是脏腑代号，非投药之味（Q13 关键结论）', () => {
    const r = wuYunShouBing.buXieAdvice('金', '火');
    expect(r.wangOrgan).toBe('心');          // 旺者火 → 心
    expect(r.xieOrgan).toBe('心');           // 泻苦 = 泻心
    expect(r.buOrgan).toBe('肺');            // 补辛 = 补肺
    expect(r.basis).toContain('脏腑代号');
    expect(r.basis).toContain('宣明五气');
  });

  test('补泻两套读法：统一规则 R（默认）与运气学法', () => {
    expect(wuYunShouBing.BUXIE_POLICY.R).toContain('统一规则 R');
    expect(wuYunShouBing.BUXIE_POLICY.yungi).toContain('运气学法');
    // 克我：规则 R 作泻苦补辛（合底本）；运气学「抑胜扶不胜」作泻咸补辛（补相同、泻不同）
    const R = wuYunShouBing.buXieAdvice('金', '火', 'R');
    const yungi = wuYunShouBing.buXieAdvice('金', '火', 'yungi');
    expect(R.text).toBe('宜泻苦补辛');
    expect(yungi.text).toBe('宜泻咸补辛');
    expect(R.bu).toBe(yungi.bu);
    // 《三因方》卷五各气治法佐证
    expect(yungi.basis).toContain('三因方');
  });

  test('底本例二同时给出两套读法（不一致时并列）', () => {
    const r = wuYunShouBing.wuYunShouBing('丑', '甲子');
    expect(r.buxie.text).toBe('宜泻苦补辛');
    expect(r.buxieSame).toBe(false);
    expect(r.buxieYunQi.text).toBe('宜泻咸补辛');
  });

  test('天盘为 12 宫完整加载', () => {
    const r = wuYunShouBing.wuYunShouBing('巳', '丙子');
    expect(Object.keys(r.tianPan)).toHaveLength(12);
    expect(r.tianPan[r.wangZhi]).toBe('巳');
  });
});

// ────────────────────────────── 客主加临 ──────────────────────────────
describe('客主加临（丁部二）', () => {
  test('P149 大表：6 行 × 6 列 = 36 格，无空格', () => {
    expect(keZhu.BU_XIE_BIAO).toHaveLength(6);
    let count = 0;
    keZhu.BU_XIE_BIAO.forEach(row => {
      expect(row.cells).toHaveLength(6);
      row.cells.forEach(c => {
        expect(c.keqi).toBeTruthy();
        expect(c.bingji).toBeTruthy();
        expect(c.buxie).toBeTruthy();
        count++;
      });
    });
    expect(count).toBe(36);
  });

  test('行＝主气六步，且与 P076 三会局次序一致', () => {
    expect(keZhu.BU_XIE_BIAO.map(r => r.step))
      .toEqual(['初之气', '二之气', '三之气', '四之气', '五之气', '六之气']);
    expect(keZhu.BU_XIE_BIAO.map(r => r.mainQi))
      .toEqual(['厥阴风木', '少阴君火', '少阳相火', '太阴湿土', '阳明燥金', '太阳寒水']);
  });

  test('客气自校验：机械推出的客气与表中 36 格首字 36/36 一致', () => {
    const mismatch = [];
    ['子', '丑', '寅', '卯', '辰', '巳'].forEach(zhi => {
      for (let step = 1; step <= 6; step++) {
        const t = keZhu.getBuXie(zhi, step);
        const c = keZhu.getKeqiByStep(zhi, step);
        if (t.keqi !== c) mismatch.push(`${zhi}/${step}: ${t.keqi} vs ${c}`);
      }
    });
    expect(mismatch).toEqual([]);
  });

  test('三之气＝司天、六之气＝在泉', () => {
    expect(keZhu.getKeqiByStep('子', 3)).toBe('少阴君火');
    expect(keZhu.getKeqiByStep('子', 6)).toBe('阳明燥金');
    expect(keZhu.getKeqiByStep('丑', 3)).toBe('太阴湿土');
    expect(keZhu.getKeqiByStep('丑', 6)).toBe('太阳寒水');
  });

  test('抽查补泻格（P149 逐格原文）', () => {
    expect(keZhu.getBuXie('子', 1)).toMatchObject({ keqi: '太阳寒水', bingji: '脾胃受邪', buxie: '泻酸助甘' });
    expect(keZhu.getBuXie('巳', 3)).toMatchObject({ keqi: '厥阴风木', bingji: '肺经受邪', buxie: '泻苦益辛' });
    expect(keZhu.getBuXie('卯', 5)).toMatchObject({ keqi: '厥阴风木', bingji: '以金制木', buxie: '泻肺益肝' });
    expect(keZhu.getBuXie('辰', 6)).toMatchObject({ keqi: '太阴湿土', bingji: '以上克下', buxie: '泻脾益肾' });
  });

  test('四步法与主线三司同源', () => {
    const r = keZhu.siBuFa('亥', '寅');
    expect(r.siTian).toBe('寅');
    expect(r.siDi).toBe('巳');
    expect(r.siRen).toBe('辰');
    expect(r.zuoGong).toBe('酉');
    expect(r.jing).toBe('阳明');
  });
});

// ────────────────────────────── 五运六气配方 ──────────────────────────────
describe('五运六气配方（丁部一）', () => {
  test('十个五运配方：太过 5 + 不及 5', () => {
    expect(fangJi.WU_YUN_FANG).toHaveLength(10);
    expect(fangJi.WU_YUN_FANG.filter(f => f.type === '太过')).toHaveLength(5);
    expect(fangJi.WU_YUN_FANG.filter(f => f.type === '不及')).toHaveLength(5);
  });

  test('六个六气配方：按司天分组各一', () => {
    expect(fangJi.LIU_QI_FANG).toHaveLength(6);
    const sitians = fangJi.LIU_QI_FANG.map(f => f.sitian).sort();
    expect(sitians).toEqual(['厥阴风木', '太阴湿土', '少阳相火', '少阴君火', '太阳寒水', '阳明燥金'].sort());
  });

  test('方名抽查（底本 P142/P143 + 外部考订）', () => {
    expect(fangJi.getWuYunFangByGan('甲').name).toBe('附子山茱萸汤');
    // 底本作「黄芪茯神明理汤」，「明理」为衍文 → 正为「黄芪茯神汤」，底本名保留
    expect(fangJi.getWuYunFangByGan('癸').name).toBe('黄芪茯神汤');
    expect(fangJi.getWuYunFangByGan('癸').nameInSource).toBe('黄芪茯神明理汤');
    // 底本作「苍术汤」，方中实无苍术 → 通行本作「苓术汤」
    expect(fangJi.getWuYunFangByGan('壬').name).toBe('苓术汤');
    expect(fangJi.getWuYunFangByGan('壬').nameInSource).toBe('苍术汤');
    expect(fangJi.getLiuQiFangBySitian('太阳寒水').name).toBe('静顺汤');
    expect(fangJi.getLiuQiFangByZhi('子').name).toBe('正阳汤');
    expect(fangJi.getLiuQiFangByZhi('辰').name).toBe('静顺汤');
  });

  test('底本未给组成，已据《三因极一病证方论》卷五补全（Q5）', () => {
    expect(fangJi.SOURCE_HAS_HERBS).toBe(false); // 底本确实没有写组成
    const all = fangJi.WU_YUN_FANG.concat(fangJi.LIU_QI_FANG);
    const withHerbs = all.filter(f => Array.isArray(f.herbs));
    expect(withHerbs.length).toBeGreaterThanOrEqual(13);
    withHerbs.forEach(f => {
      expect(f.herbs.length).toBeGreaterThan(0);
      expect(f.compositionSources.length).toBeGreaterThan(0);
      expect(['high', 'medium', 'low']).toContain(f.compositionConfidence);
    });
    // 尚未补全的方必须显式保留 null，不得臆造
    all.filter(f => !Array.isArray(f.herbs)).forEach(f => {
      expect(f.herbs).toBeNull();
    });
  });

  test('附子山茱萸汤组成与《三因方》逐味一致', () => {
    const f = fangJi.getWuYunFangByGan('甲');
    expect(f.herbs.map(h => h.name)).toEqual(
      ['附子', '山茱萸', '木瓜干', '乌梅', '半夏', '肉豆蔻', '丁香', '藿香']);
    expect(f.herbs[0]).toEqual({ name: '附子', processing: '炮，去皮脐', dose: '各一两' });
    expect(fangJi.formatHerbs(f)).toContain('附子（炮，去皮脐） 各一两');
  });

  test('formatHerbs 能把任一方渲染成一行药味文本', () => {
    const s = fangJi.formatHerbs(fangJi.getLiuQiFangByZhi('辰'));
    expect(s).toContain('白茯苓');
    expect(s).toContain('附子（炮，去皮脐）');
    expect(fangJi.formatHerbs({ herbs: null })).toBeNull();
  });

  test('五运配方按天干配五运（甲己土/乙庚金/丙辛水/丁壬木/戊癸火）', () => {
    expect(fangJi.YUN_BY_GAN['甲']).toBe('土');
    expect(fangJi.YUN_BY_GAN['乙']).toBe('金');
    expect(fangJi.YUN_BY_GAN['丙']).toBe('水');
    expect(fangJi.YUN_BY_GAN['丁']).toBe('木');
    expect(fangJi.YUN_BY_GAN['戊']).toBe('火');
  });
});


// ────────────────────────────── 异文对照 ──────────────────────────────
describe('异文对照登记表（variants）', () => {
  test('条目完整且 id 唯一', () => {
    const ids = variants.VARIANTS.map(v => v.id);
    expect(ids.length).toBeGreaterThanOrEqual(25);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('每条都必须并列至少两说，并给出采纳与理由', () => {
    variants.VARIANTS.forEach(v => {
      expect(Array.isArray(v.readings)).toBe(true);
      expect(v.readings.length).toBeGreaterThanOrEqual(2);
      v.readings.forEach(r => {
        expect(r.text).toBeTruthy();
        expect(r.source).toBeTruthy();
      });
      expect(v.adopted).toBeTruthy();
      expect(v.reason).toBeTruthy();
      expect(['传本异文', '底本讹误', '书中未明确']).toContain(v.kind);
    });
  });

  test('分类覆盖全部九类且统计自洽', () => {
    const st = variants.stats();
    expect(st.total).toBe(variants.VARIANTS.length);
    expect(Object.values(st.byKind).reduce((a, b) => a + b, 0)).toBe(st.total);
    expect(Object.values(st.byCategory).reduce((a, b) => a + b, 0)).toBe(st.total);
    Object.keys(st.byCategory).forEach(c => expect(variants.CATEGORIES).toContain(c));
  });

  test('关键异文都在册（痉湿喝三系 / 六之气异文 / 静顺汤剂量 / 病传第三天 / 子不宜戌）', () => {
    const byId = Object.fromEntries(variants.VARIANTS.map(v => [v.id, v]));
    ['jsh-jing', 'jsh-shi', 'jsh-he', 'jsh-layers', 'kezhu-liuqi',
     'fangji-jingshun', 'bingchuan-day3', 'lianggan-zi', 'yaohao-po', 'yaohao-kan']
      .forEach(id => expect(byId[id]).toBeDefined());
    // 痉湿喝三系异文必须列出三个传本
    expect(byId['jsh-jing'].readings.length).toBe(3);
    // 静顺汤剂量必须并列三分/二分
    expect(byId['fangji-jingshun'].readings.map(r => r.text).join()).toContain('三分');
    expect(byId['fangji-jingshun'].readings.map(r => r.text).join()).toContain('二分');
  });
});
