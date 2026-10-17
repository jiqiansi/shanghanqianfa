/**
 * static/js/algorithms/juan11_liangGan.js
 *
 * 《伤寒钤法》卷十一 · 伤寒两感病证治
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 * 依赖 shanghanCore.js（三司/天盘的唯一实现来源）。
 *
 * ── 依据（P071–P074 逐字）──
 *
 * 定义（P071）：两感者，三阳为表，三阴为里，表里同病，即两感。
 *   表里三组（《素问·热论》《医宗金鉴》）：太阳↔少阴、阳明↔太阴、少阳↔厥阴。
 *
 * P072 起局表：
 *   归类 | 孟 | 仲 | 季
 *   四日 | 寅申巳亥 | 子午卯酉 | 辰戌丑未
 *   起局 | 辰 | 巳 | 辰
 *
 * P074：两感推算定律是：四孟日、四季日起步从辰宫，四仲日起步从巳宫。
 *       就是把得病日地支放到辰宫开始顺行到年命属相的那个地支宫位。
 *
 * ── 推算三步 ──
 *   A 铃法格局：年命地支自司人宫顺行至司天宫，所得天盘地支即为受病之支
 *     （与主线三司算法同源；书中写法为「年命干支加载落宫，顺数到司天」，
 *       两法在书中两例的**地支**结果一致）。
 *   B 两感分析：得病日干支加载到起局宫，顺行（干支同步）到年命地支宫，
 *     所得干支的地支即为两感之支。
 *   C 判定：A、B 两支所化六经互为表里 → 两感成立。
 *
 * ── 两例回归（书中数值）──
 *   例一 戊子鼠年、庚辰日：
 *     A 落宫戊戌 → 戌为手太阳小肠经；B 庚辰起辰宫顺行至子 → 戊子 → 子为足少阴肾经；
 *     太阳↔少阴 → 两感。书中原文作「得到丙子」，但顺行实得**戊子**
 *     （＝年命干支，正合下文「天地盘地支加载相同，为伏吟」），「丙」应为传抄/OCR 误。
 *   例二 丁未羊年、庚子日：
 *     A 落宫丁巳 → 巳为手厥阴心包经；B 庚子起巳宫顺行至未 → 壬寅 → 寅为手少阳三焦；
 *     少阳↔厥阴 → 两感；另标寅巳相刑。
 *
 * ❗其中部分属于项目归纳：
 *   1. 两感判定条件以表里关系形式化，属于对底本例题和传本歌诀的归纳。
 *   2. 两感成立后的方剂/药号映射，底本卷十一未写。
 *   3. 「子不宜戌」已有《论两感症歌》传本出处，六组歌诀作为明文配对保存。
 *   4. 相刑仅作独立标记，不参与判定；这是对六组配对的结构分析。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.liangGan = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    function getCore() {
        if (typeof window !== 'undefined' && window.ShanghanCore) return window.ShanghanCore;
        if (typeof require === 'function') {
            try { return require('../shanghanCore.js'); } catch (e) { /* fallthrough */ }
        }
        throw new Error('ShanghanCore 未加载：两感推算依赖三司与天盘');
    }

    const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

    /**
     * 伤寒地支所属歌（P075 逐字，已→巳 为 OCR 更正）
     *   子为足少阴；肾水涌泉深。午为手少阴；君火配属心。
     *   丑足太阴脾；土能主四肢。未手太阴肺；金商毛发皮。
     *   寅手少阳火；三焦相安坐。申居足少阳；胆火亦居左。
     *   卯手阳明金；大肠未可侵。酉为足阳明；荣育土堪任。
     *   辰乃足太阳；膀胱水可量。戌为手太阳；小肠胃中藏。
     *   巳木手厥阴；安居包络心。亥足厥阴木；肝藏配如今。
     */
    const ZHI_SUO_SHU = {
        '子': { jing: '足少阴', zang: '肾', liujing: '少阴' },
        '午': { jing: '手少阴', zang: '心', liujing: '少阴' },
        '丑': { jing: '足太阴', zang: '脾', liujing: '太阴' },
        '未': { jing: '手太阴', zang: '肺', liujing: '太阴' },
        '寅': { jing: '手少阳', zang: '三焦', liujing: '少阳' },
        '申': { jing: '足少阳', zang: '胆', liujing: '少阳' },
        '卯': { jing: '手阳明', zang: '大肠', liujing: '阳明' },
        '酉': { jing: '足阳明', zang: '胃', liujing: '阳明' },
        '辰': { jing: '足太阳', zang: '膀胱', liujing: '太阳' },
        '戌': { jing: '手太阳', zang: '小肠', liujing: '太阳' },
        '巳': { jing: '手厥阴', zang: '心包络', liujing: '厥阴' },
        '亥': { jing: '足厥阴', zang: '肝', liujing: '厥阴' }
    };

    const BIAO_LI = { '太阳': '少阴', '少阴': '太阳', '阳明': '太阴', '太阴': '阳明', '少阳': '厥阴', '厥阴': '少阳' };

    /** 起局表（P072）：孟/季起辰宫，仲起巳宫 */
    const QI_JU = {
        '孟': { zhi: ['寅', '申', '巳', '亥'], gong: '辰' },
        '仲': { zhi: ['子', '午', '卯', '酉'], gong: '巳' },
        '季': { zhi: ['辰', '戌', '丑', '未'], gong: '辰' }
    };

    /**
     * ★《伤寒钤法·论两感症歌》的两感配对表（**原书明文**）
     *
     *   子不宜戌，丑破酉嫌，寅逢巳是，卯愁未缠，辰最怕午，申忧亥占。
     *   （元·马宗素《伤寒钤法》传本）
     *
     * 六组恰好覆盖十二地支，且**底本卷十一的两个算例逐条命中**：
     *   例一 戊子鼠年庚辰日 —— 落宫戌、合经子 → 「**子不宜戌**」✓
     *   例二 丁未羊年庚子日 —— 落宫巳、合经寅 → 「**寅逢巳是**」✓
     *
     * 说明：底本把例二的「寅－巳」再解释为「相刑格局」，但歌诀六组中
     * 只有寅巳申属三刑，其余五组并非相刑 —— 故**相刑不是两感判定条件**，
     * 只是底本对其中一组的附注。本模块以本表为判据，相刑另作标记。
     */
    const LIANG_GAN_PAIRS = [
        { a: '子', b: '戌', verse: '子不宜戌' },
        { a: '丑', b: '酉', verse: '丑破酉嫌' },
        { a: '寅', b: '巳', verse: '寅逢巳是' },
        { a: '卯', b: '未', verse: '卯愁未缠' },
        { a: '辰', b: '午', verse: '辰最怕午' },
        { a: '申', b: '亥', verse: '申忧亥占' }
    ];

    /**
     * 查两支是否构成《论两感症歌》中的两感配对。
     * @returns {{matched:boolean, verse:(string|null)}}
     */
    function liangGanPair(zhiA, zhiB) {
        for (const p of LIANG_GAN_PAIRS) {
            if ((p.a === zhiA && p.b === zhiB) || (p.a === zhiB && p.b === zhiA)) {
                return { matched: true, verse: p.verse };
            }
        }
        return { matched: false, verse: null };
    }

    /** 地支相刑（寅巳申三刑 / 丑戌未三刑 / 子卯相刑 / 辰午酉亥自刑） */
    const XING_GROUPS = [
        ['寅', '巳', '申'],
        ['丑', '戌', '未'],
        ['子', '卯']
    ];
    const ZI_XING = ['辰', '午', '酉', '亥'];

    /**
     * 两感病治法（外部《素问·热论》与《伤寒论》，**非底本内容**，仅作参考）：
     *   《素问·热论》：「其未满三日者，可汗而已；其满三日者，可泄而已。」
     *   《伤寒论》301 条：「少阴病始得之，反发热，脉沉者，麻黄附子细辛汤主之。」
     *     —— 即太阳少阴两感之代表方（底本 P071 亦引此条）。
     * 底本卷十一**没有**给出两感成立后的方剂/药号映射，故此处只作提示，不参与取号。
     */
    const TREATMENT_NOTE = '未满三日可汗、满三日可泄（《素问·热论》）；' +
        '太阳少阴两感用麻黄附子细辛汤（《伤寒论》301 条，底本 P071 亦引）。' +
        '底本卷十一未给两感成立后的方剂/药号映射，本模块不参与取号。';

    const VERSES = {
        definition: '两感者，三阳为表，三阴为里，表里同病，即两感。',
        pairSong: '子不宜戌，丑破酉嫌，寅逢巳是，卯愁未缠，辰最怕午，申忧亥占。' +
                  '（《伤寒钤法·论两感症歌》）',
        qiJu: '四孟日、四季日起步从辰宫，四仲日起步从巳宫。',
        fuYin: '天地伏吟事往复，病情反复当勤治。',
        jingYao: '肾与膀胱两感伤，心与小肠表里乡，胞络三焦俱是火，肺与大肠不为良，' +
                  '肝胆同归两感症，脾胃相连治应难。'
    };

    /** 地支分类：孟/仲/季 */
    function getCategory(zhi) {
        for (const key of ['孟', '仲', '季']) {
            if (QI_JU[key].zhi.includes(zhi)) return key;
        }
        return null;
    }

    /** 两支是否相刑 */
    function isXing(a, b) {
        if (a === b && ZI_XING.includes(a)) return true;
        return XING_GROUPS.some(g => g.includes(a) && g.includes(b) && a !== b);
    }

    /**
     * 两感推算。
     * @param {string} nianmingGanZhi 年命干支，如 '戊子'
     * @param {string} dayGanZhi 得病日干支，如 '庚辰'
     * @param {'male'|'female'} [gender]
     * @returns {object|null}
     */
    function liangGan(nianmingGanZhi, dayGanZhi, gender) {
        const core = getCore();
        if (!nianmingGanZhi || nianmingGanZhi.length < 2) return null;
        if (!dayGanZhi || dayGanZhi.length < 2) return null;

        const base = core.calculate(nianmingGanZhi, dayGanZhi, gender || 'male');
        const nianmingZhi = nianmingGanZhi[1];
        const dayGan = dayGanZhi[0];
        const dayZhi = dayGanZhi[1];

        // ── A 铃法格局 ──
        const pos = core.getDipanPosition(base.siTian);
        const aZhi = base.tian1[pos];
        const aInfo = ZHI_SUO_SHU[aZhi];

        // ── B 两感分析 ──
        const category = getCategory(dayZhi);
        const startGong = category ? QI_JU[category].gong : null;
        let bGan = null, bZhi = null, bSteps = null;
        if (startGong) {
            bSteps = (DIZHI.indexOf(nianmingZhi) - DIZHI.indexOf(startGong) + 12) % 12;
            bGan = TIANGAN[(TIANGAN.indexOf(dayGan) + bSteps) % 10];
            bZhi = DIZHI[(DIZHI.indexOf(dayZhi) + bSteps) % 12];
        }
        const bInfo = bZhi ? ZHI_SUO_SHU[bZhi] : null;

        // ── C 判定 ──
        const isLiangGan = !!(aInfo && bInfo && BIAO_LI[aInfo.liujing] === bInfo.liujing);

        // 伏吟：天地盘地支加载相同（书中以结果干支与年命干支相同为标志）
        const isFuYin = (bGan && bZhi) ? (bGan + bZhi === nianmingGanZhi) : false;

        // ★《论两感症歌》配对（原书明文判据）
        const pair = (aZhi && bZhi) ? liangGanPair(aZhi, bZhi) : { matched: false, verse: null };

        return {
            nianmingGanZhi: nianmingGanZhi,
            dayGanZhi: dayGanZhi,
            // A 铃法格局
            siTian: base.siTian,
            siDi: base.siDi,
            siRen: base.siRen,
            luoGong: aZhi,
            luoGongInfo: aInfo,
            // B 两感
            category: category,
            startGong: startGong,
            steps: bSteps,
            liangGanGanZhi: bGan && bZhi ? bGan + bZhi : null,
            liangGanZhi: bZhi,
            liangGanInfo: bInfo,
            // C 判定
            isLiangGan: isLiangGan,
            pairMatched: pair.matched,
            pairVerse: pair.verse,
            isFuYin: isFuYin,
            isXing: (aZhi && bZhi) ? isXing(aZhi, bZhi) : false,
            summary: aInfo && bInfo
                ? `${aInfo.jing}${aInfo.zang}（${aInfo.liujing}） ↔ ${bInfo.jing}${bInfo.zang}（${bInfo.liujing}）` +
                  (isLiangGan ? '，互为表里 → 两感' : '，非表里 → 不成两感')
                : '推算不完整',
            notes: [
                '两感判据采用《伤寒钤法·论两感症歌》的六组配对口诀（原书明文），' +
                '底本两例逐条命中。',
                '「互为表里」是这六组配对的本质（太阳↔少阴、阳明↔太阴、少阳↔厥阴）。',
                '相刑不是判定条件：歌诀六组中仅寅巳申属三刑，其余五组非刑，' +
                '底本把例二注为「相刑格局」属对其中一组的附注。',
                '两感成立后的方剂/药号映射，底本卷十一未写。'
            ]
        };
    }

    return {
        TIANGAN,
        DIZHI,
        ZHI_SUO_SHU,
        BIAO_LI,
        QI_JU,
        VERSES,
        TREATMENT_NOTE,
        LIANG_GAN_PAIRS,
        liangGanPair,
        getCategory,
        isXing,
        liangGan
    };
});
