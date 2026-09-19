/**
 * static/js/algorithms/juan14_sanQiuWuMu.js
 *
 * 《伤寒钤法》卷十四 · 三丘五墓（棺墓法章内）
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 * 浏览器挂到 window.ShanghanAlgorithms.sanQiuWuMu；Node 下走 module.exports。
 *
 * ── 依据（逐字引文见 /tmp/shanghan-book/specs/sanqiu_yujieshi.md §2）──
 *
 * 伤寒三丘五墓歌（P089 = P152）：
 *   命前一煞是三丘，其人得病必须忧。
 *   命后一煞是五墓，相逢必定泪交流。
 *   春丑夏辰秋即未，三冬逢戌是三丘。
 *   却与五墓对宫取，病人作福也难留。
 *
 * 速查表（P090 = P153）：
 *   三丘为四时三会局之前的土支，五墓即四时五行之墓。三丘与五墓为对宫。
 *   此法以本命之丘墓日得病为凶。
 *   木墓在未；火墓在戌；金墓在丑；土水墓在辰。
 *
 * ❗书中未明确（实现中不臆断，只在返回值里如实标注）：
 *   1. 判定的粒度（当日凶 / 必死 / 预后不良）——书中只写「得病为凶」。
 *   2. 未命中丘墓日时的结论——书中未写「吉」，故本模块返回 hit=null 而不给吉凶断语。
 *   3. 只中三丘与只中五墓，凶的程度是否相同——未明确。
 *   4. 季节判定基准：按本命地支所属三会局（P090 卯命/辰命例支持），
 *      书中未说明是否要按出生节气另行判定。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.sanQiuWuMu = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    // 地支三会局 → 季节（P076 三会局 + P090 卯命属春三月 / 辰命属春）
    const SEASON_BY_ZHI = {
        '亥': '冬', '子': '冬', '丑': '冬',
        '寅': '春', '卯': '春', '辰': '春',
        '巳': '夏', '午': '夏', '未': '夏',
        '申': '秋', '酉': '秋', '戌': '秋'
    };

    // 三丘：春丑 夏辰 秋未 冬戌（＝四时三会局之前的土支，＝本季五行之冠带）
    const SAN_QIU_BY_SEASON = { '春': '丑', '夏': '辰', '秋': '未', '冬': '戌' };

    // 五墓：三丘之对宫（六冲）＝本季五行之墓
    //   春木墓未、夏火墓戌、秋金墓丑、冬水土墓辰
    const WU_MU_BY_SEASON = { '春': '未', '夏': '戌', '秋': '丑', '冬': '辰' };

    // 地支六冲（对宫）
    const CHONG = {
        '子': '午', '午': '子', '丑': '未', '未': '丑',
        '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
        '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳'
    };

    // 五行墓（P090 原文）
    const WUXING_MU = { '木': '未', '火': '戌', '金': '丑', '土': '辰', '水': '辰' };

    // 季节 → 季节五行
    const SEASON_WUXING = { '春': '木', '夏': '火', '秋': '金', '冬': '水' };

    /** 歌诀原文，便于前端直接展示 */
    const VERSES = {
        song: '命前一煞是三丘，其人得病必须忧。命后一煞是五墓，相逢必定泪交流。' +
              '春丑夏辰秋即未，三冬逢戌是三丘。却与五墓对宫取，病人作福也难留。',
        rule: '此法以本命之丘墓日得病为凶。',
        summary: '三丘为四时三会局之前的土支，五墓即四时五行之墓。三丘与五墓为对宫。'
    };

    /**
     * 由本命地支求季节、三丘、五墓。
     * @param {string} nianmingZhi 本命地支（属相），如 '卯'
     * @returns {{season:string, seasonWuxing:string, sanQiu:string, wuMu:string, wuxingMu:string, chongOfSanQiu:string}|null}
     */
    function getSanQiuWuMu(nianmingZhi) {
        const season = SEASON_BY_ZHI[nianmingZhi];
        if (!season) return null;
        const sanQiu = SAN_QIU_BY_SEASON[season];
        const wuMu = WU_MU_BY_SEASON[season];
        const wuxing = SEASON_WUXING[season];
        return {
            nianmingZhi: nianmingZhi,
            season: season,
            seasonWuxing: wuxing,
            sanQiu: sanQiu,
            wuMu: wuMu,
            // 五墓 = 三丘之对宫（六冲），此字段用于自校验，恒等于 wuMu
            chongOfSanQiu: CHONG[sanQiu],
            wuxingMu: WUXING_MU[wuxing]
        };
    }

    /**
     * 判定得病日是否命中本命的三丘或五墓。
     * @param {string} nianmingZhi 本命地支
     * @param {string} dayZhi 得病日地支
     * @returns {{hit:('三丘'|'五墓'|null), isXiong:boolean, detail:object|null, note:string}}
     */
    function judgeSanQiuWuMu(nianmingZhi, dayZhi) {
        const info = getSanQiuWuMu(nianmingZhi);
        if (!info) {
            return { hit: null, isXiong: false, detail: null, note: '本命地支无效' };
        }
        let hit = null;
        if (dayZhi === info.sanQiu) hit = '三丘';
        else if (dayZhi === info.wuMu) hit = '五墓';

        return {
            hit: hit,
            // 书中只写「得病为凶」；未命中时不给「吉」的断语（书中未明确）
            isXiong: hit !== null,
            detail: info,
            note: hit
                ? `本命${nianmingZhi}属${info.season}，${hit}在${hit === '三丘' ? info.sanQiu : info.wuMu}，得病日${dayZhi}正命中，书中断为「凶」。`
                : `本命${nianmingZhi}属${info.season}，三丘${info.sanQiu}、五墓${info.wuMu}；得病日${dayZhi}未命中。书中只写下凶日，未写未命中时的断语，故此处不作吉凶判定。`
        };
    }

    /** 十二支完整对照表（供 UI 展示） */
    function getTable() {
        return ['亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌']
            .map(zhi => getSanQiuWuMu(zhi));
    }

    return {
        SEASON_BY_ZHI,
        SAN_QIU_BY_SEASON,
        WU_MU_BY_SEASON,
        WUXING_MU,
        CHONG,
        VERSES,
        getSanQiuWuMu,
        judgeSanQiuWuMu,
        getTable
    };
});
