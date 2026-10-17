/**
 * static/js/algorithms/juan10_jingShiHe.js
 *
 * 《伤寒钤法》卷十 · 痉症、湿症、喝症（太阳证三特例）
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据（/tmp/shanghan-book/specs/huoluan_jingshike.md §2 §3 §4）──
 *
 * P068「一、痉症、湿症、喝症定律」：
 *   痉症、湿症、喝症共十四证。
 *   痉症：卯日见辰，生太阳病，为痉症。
 *   湿症：卯日见戌，生太阳病，为湿症。
 *   喝症：戌日生太阳病，上见辰或戌且天盘天干为庚、辛、壬时，按本项目附证口径判为喝；原文“在戌”的范围仍列疑点。
 *   容易得太阳病的人才会有痉症、湿症、喝症。
 *
 * P069 分属表：痉五证；湿六证；喝三证。（5 + 6 + 3 = 14 ✔ 与「共十四证」吻合）
 *
 * P071 喝症推算：
 *   「庚为甲一、辛为乙二、壬为丙三」→ 喝字号天干归并（庚→甲、辛→乙、壬→丙）。
 *
 * ── 与「字号层」的关系（据《伤寒钤法》原书传本，2026 年外部检索补入）──
 *
 * 原书是「**两层并存**」而不是二选一：
 *   · 字号层（选药）：卯日得太阳病一律归**下太阳坎字号**（九证）；
 *     戌日归中太阳廉字号，天盘干为庚/辛/壬时切出**喝字号**（三证，同层互斥）。
 *   · 附证层（病名）：同一卯日，申命上见辰另标**痉**、寅命上见戌另标**湿**；
 *     痉/湿/暍是原书明标「**附**」的独立附证，**不计入正传二百一十一条阳证阴证之数**。
 *   属相只决定「上见见辰还是见戌」，坎字号在卯日恒成立 ——
 *   故底本 P111（卯日→坎）与本模块（卯日见辰→痉）并不矛盾。
 *
 * ⚠️ 传本异文三系（本模块采第一系，与底本卷十一致）：
 *   · 《重編傷寒必用運氣全書》/《傷寒鈐法》马宗素本：卯见辰=痉、卯见戌=湿、戌见庚辛壬=喝；
 *   · 《普濟方》归号歌：痙亥、暍卯、濕未；
 *   · 《新增素問運氣圖括定局立成》附录：巳→痓、未→湿、亥→暍。
 *
 * ❗书中未明确（实现中显式保留疑点）：
 *   1. 痉字号（五证 痉甲~痉戊）与湿字号（六证 湿甲~湿己）证数少于十天干，
 *      书中没有找到逐字天干归并规则。本模块保留原始天干；越界（痉己~痉癸、湿庚~湿癸）
 *      标为 needsConfirmation。核心的历史兼容调用另有低置信映射，不能与本探测器结果混写。
 *   2. 主线字号层与卷十附证层的关系：后半部主线按卯日坎、戌日廉，卷十另标痉/湿/喝；
 *      当前项目把两层并列显示，附证探测器不覆盖主药号。
 *   3. 喝症文字作“在戌出现天干”，现行实现按上见辰或戌均可判附证，以兼容底本附表；此处属于实现口径，
 *      原文范围仍需版本校勘。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.jingShiHe = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const YAOHAO_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

    /** 喝字号天干归并（P071 明文） */
    const HE_GAN_MAP = { '庚': '甲', '辛': '乙', '壬': '丙' };

    /** 喝症成立所需的天盘天干（P068 原文） */
    const HE_DAY_GAN = ['庚', '辛', '壬'];

    const SPECS = {
        '痉': { zhengCount: 5, dayZhi: '卯', seenZhi: '辰', ganMap: null },
        '湿': { zhengCount: 6, dayZhi: '卯', seenZhi: '戌', ganMap: null },
        '喝': { zhengCount: 3, dayZhi: '戌', seenZhi: null, ganMap: HE_GAN_MAP }
    };

    /** 方剂名（取自 P069–P071 治法歌） */
    const FORMULA = {
        '痉甲': '葛根汤',
        '痉乙': '栝蒌桂枝汤',
        '痉丙': '栝蒌桂枝汤',
        '痉丁': '小续命汤',
        '痉戊': '承气汤',
        '湿甲': '五苓散',
        '湿乙': '栀子柏皮汤',
        '湿丙': '五苓散',
        '湿丁': '麻黄加术汤',
        '湿戊': '瓜蒂散（搐鼻）',
        '湿己': '麻黄薏杏甘草汤',
        '喝甲': '人参白虎汤',
        '喝乙': '五苓散 / 瓜蒂散',
        '喝丙': '清暑益气汤'
    };

    const VERSES = {
        law: '痉症：卯日见辰，生太阳病；湿症：卯日见戌，生太阳病；' +
             '喝症：戌日生太阳病，同时在戌出现天干为庚或者辛、壬。',
        count: '痉症、湿症、喝症共十四证。',
        heRule: '庚为甲一、辛为乙二、壬为丙三。（喝字号天干归并）'
    };

    function notMatched(reason) {
        return {
            matched: false, type: null, gan: null, yaohao: null, zhengHao: null,
            hasFormula: false, formula: null, needsConfirmation: false, reason: reason
        };
    }

    /**
     * 判定痉/湿/喝三特例。
     *
     * @param {string} dayZhi 得病日地支
     * @param {string} seenZhi 司天宫上的天盘地支（「上见」）
     * @param {string} seenGan 司天宫上的天盘天干
     * @returns {{matched:boolean, type:(string|null), gan:(string|null), rawGan:(string|null),
     *            yaohao:(string|null), zhengHao:(number|null), hasFormula:boolean,
     *            formula:(string|null), needsConfirmation:boolean, reason:string}}
     */
    function detect(dayZhi, seenZhi, seenGan) {
        if (!YAOHAO_GAN.includes(seenGan)) {
            return notMatched(`天盘天干「${seenGan}」无效`);
        }

        // 痉 / 湿：卯日见辰 / 见戌
        if (dayZhi === '卯') {
            let type = null;
            if (seenZhi === '辰') type = '痉';
            else if (seenZhi === '戌') type = '湿';
            if (type) {
                const spec = SPECS[type];
                const zhengHao = YAOHAO_GAN.indexOf(seenGan) + 1;
                const yaohao = type + seenGan;
                const inRange = zhengHao <= spec.zhengCount;
                return {
                    matched: true,
                    type: type,
                    gan: seenGan,
                    rawGan: seenGan,
                    yaohao: yaohao,
                    zhengHao: zhengHao,
                    hasFormula: inRange,
                    formula: inRange ? (FORMULA[yaohao] || null) : null,
                    needsConfirmation: !inRange,
                    reason: `${type}症：得病日卯，上见${seenZhi} → ${yaohao}（第${zhengHao}干）` +
                            (inRange
                                ? ''
                                : `；${type}字号只${spec.zhengCount}证，` +
                                  `书中未写天干归并规则，此处按直取处理，实际证号需人工确认`)
                };
            }
        }

        // 喝：戌日 + 上见戌/辰 + 天盘天干 ∈ {庚,辛,壬}
        if (dayZhi === '戌' && (seenZhi === '辰' || seenZhi === '戌')) {
            if (!HE_DAY_GAN.includes(seenGan)) {
                return notMatched(
                    `得病日戌，上见${seenZhi}，但天盘天干为「${seenGan}」，` +
                    `不在庚/辛/壬之列，依 P068 不成喝症`);
            }
            const mapped = HE_GAN_MAP[seenGan];
            const zhengHao = YAOHAO_GAN.indexOf(mapped) + 1;
            const yaohao = '喝' + mapped;
            return {
                matched: true,
                type: '喝',
                gan: mapped,
                rawGan: seenGan,
                yaohao: yaohao,
                zhengHao: zhengHao,
                hasFormula: true,
                formula: FORMULA[yaohao] || null,
                needsConfirmation: false,
                reason: `喝症：得病日戌，上见${seenZhi}，天盘天干「${seenGan}」` +
                        `按 P071「庚为甲一、辛为乙二、壬为丙三」归并为「${mapped}」→ ${yaohao}`
            };
        }

        return notMatched(`得病日${dayZhi}、上见${seenZhi}，不符合痉（卯见辰）/湿（卯见戌）/喝（戌见庚辛壬）`);
    }

    return {
        SPECS,
        HE_GAN_MAP,
        HE_DAY_GAN,
        FORMULA,
        VERSES,
        detect
    };
});
