/**
 * static/js/algorithms/juan09_huoLuanLaoFu.js
 *
 * 《伤寒钤法》卷九 · 霍乱劳复病医算法（核心推算抽出为纯函数）
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据（/tmp/shanghan-book/specs/huoluan_jingshike.md）──
 *
 * P066「一、霍乱劳复病定律」：
 *   霍乱、劳复病属于阳明证治范围。寅日为霍乱。申日为劳复。
 *   先有阳明病才有会有霍乱与劳复就是说容易得阳明病的生肖属相才会有的病。
 *
 * P111「阳明病定律」：
 *   凡是寅日发病；上见卯、酉二支，为霍乱病。
 *   凡是申日发病；上见卯、酉二支，为劳复病。
 *
 * P066：霍乱六证，劳复六证，共十二证。
 *
 * ── 药号天干规则（重要，有正文与附表双重支撑）──
 * P129「巳蛇命人阳明病用药推算表」霍乱号一行逐格给出：
 *   寅日 | 癸无 | 乙热五苓散寒理中汤 | 丁四逆汤 | 己通脉四逆加猪胆 | 辛无
 * 即在**本项目的算法（天盘天干从年命支宫起，得病日干铺开）**下，
 * 霍乱/劳复取司天宫天盘天干**直取、不归并**；其中辛、癸两干书中记为「无」（无方之证）。
 * 该表已用三司算法逐格复算验证（年命巳：寅日药干＝甲→癸、丙→乙、戊→丁、庚→己、壬→辛），
 * 与表中所列完全一致。
 *
 * ❗书中未明确：
 *   1. 无方之证（辛、癸）实际如何处置 —— 附表只写「无」。
 *   2. 病势转归、传变。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.huoLuanLaoFu = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const YAOHAO_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

    /** 见阳明的前提：得病日为寅（霍乱）或申（劳复），且司天宫上见卯/酉 */
    const SPECIAL_DAY = {
        '寅': { type: '霍乱', prefix: '霍' },
        '申': { type: '劳复', prefix: '劳' }
    };

    /** 上见地支即「阳明燥金」的两个支 */
    const YANGMING_SEEN = ['卯', '酉'];

    /** 方剂名（取自 P067–P068 治法歌） */
    const FORMULA = {
        '霍甲': '四逆加人参汤',
        '霍乙': '热重五苓散 / 寒多理中丸',
        '霍丙': '桂枝汤',
        '霍丁': '四逆汤',
        '霍戊': '四逆汤',
        '霍己': '通脉四逆加猪胆汤',
        '劳甲': '烧裈散',
        '劳乙': '枳实栀子豉汤（宿食加大黄）',
        '劳丙': '小柴胡汤',
        '劳丁': '牡蛎泽泻散',
        '劳戊': '理中丸',
        '劳己': '竹叶石膏汤'
    };

    /** 书中明写「无方」的药号（P129 附表写「无」） */
    const NO_FORMULA = ['霍辛', '霍癸', '劳辛', '劳癸'];

    const VERSES = {
        law: '霍乱、劳复病属于阳明证治范围。寅日为霍乱。申日为劳复。',
        rule: '寅日发病，上见卯、酉二支，为霍乱病（六证）；申日发病，上见卯、酉二支，为劳复病（六证）。'
    };

    /**
     * 由三司结果判定是否为霍乱/劳复，并给出药号。
     *
     * @param {string} dayZhi 得病日地支
     * @param {string} seenZhi 司天宫上的天盘地支（「上见」）
     * @param {string} seenGan 司天宫上的天盘天干
     * @returns {{matched:boolean, type:(string|null), prefix:(string|null), gan:(string|null),
     *            yaohao:(string|null), zhengHao:(number|null), hasFormula:boolean,
     *            formula:(string|null), reason:string}}
     */
    function detect(dayZhi, seenZhi, seenGan) {
        const special = SPECIAL_DAY[dayZhi];
        if (!special) {
            return notMatched(`得病日${dayZhi}非寅日（霍乱）亦非申日（劳复）`);
        }
        if (!YANGMING_SEEN.includes(seenZhi)) {
            return notMatched(`得病日${dayZhi}，但上见${seenZhi}，非卯酉，未入霍乱/劳复范围`);
        }
        if (!YAOHAO_GAN.includes(seenGan)) {
            return notMatched(`天盘天干「${seenGan}」无效`);
        }
        const yaohao = special.prefix + seenGan;
        const zhengHao = YAOHAO_GAN.indexOf(seenGan) + 1;
        const hasFormula = !NO_FORMULA.includes(yaohao);
        return {
            matched: true,
            type: special.type,
            prefix: special.prefix,
            gan: seenGan,
            yaohao: yaohao,
            zhengHao: zhengHao,
            hasFormula: hasFormula,
            formula: hasFormula ? (FORMULA[yaohao] || null) : null,
            reason: `${special.type}：得病日${dayZhi}，上见${seenZhi}（卯酉阳明燥金），` +
                    `取司天宫天盘天干「${seenGan}」→ ${yaohao}（第${zhengHao}干）` +
                    (hasFormula ? '' : '；书中此证记为「无」（无方）')
        };
    }

    function notMatched(reason) {
        return {
            matched: false, type: null, prefix: null, gan: null,
            yaohao: null, zhengHao: null, hasFormula: false, formula: null,
            reason: reason
        };
    }

    return {
        SPECIAL_DAY,
        YANGMING_SEEN,
        FORMULA,
        NO_FORMULA,
        VERSES,
        detect
    };
});
