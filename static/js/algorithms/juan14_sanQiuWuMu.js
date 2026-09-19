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

    /**
     * 判定粒度与凶度的说明（底本未明确，此处如实标注）。
     *
     * 底本 P090 只写「此法以本命之丘墓日得病为凶」，歌诀作「病人作福也难留」「相逢必定泪交流」，
     * 语气提示**凶险**，但：
     *   · 未分级（是「病重」「难治」还是「必死」，底本没说）；
     *   · 未命中时亦未写「吉」——故本模块对未命中只返回 hit=null，不下吉凶断语；
     *   · 只中「三丘」与只中「五墓」的轻重差别，底本未写（两句歌诀语气相当）。
     *
     * 季节判定基准：底本两个例子（卯命属春三月、辰命属春）都以**本命地支所属三会局**为准，
     * 未提出生节气，故本模块按三会局定季节。
     *
     * 与棺墓法的关系：三丘五墓编在卷十四棺墓法章内，且两者都以「本命地支＋得病日干支」为输入，
     * 但底本**没有**任何一句说明二者如何叠加、孰先孰后。本模块作为**独立指标**输出，
     * 由界面与棺墓法并列展示，不做加权或合并。
     */
    const SEVERITY_NOTE = '底本只断「凶」，未分级、未写未命中为吉；' +
        '与棺墓法如何结合底本未写，本模块作独立指标输出。' +
        '另据《卜筮全书》原书：三丘五墓属「占病大忌」，但同书自设减杀条款' +
        '「神杀之权轻，而五行之权重」「必须把其条贯，方可断曰全凶」，' +
        '且书中「必死」二字是评雷风/棺椁杀、并非指三丘五墓 —— 故本模块只作提示，不作死断。';

    /**
     * 三丘五墓的来源与季节基准（外部核实，2026 年补入）。
     *
     * · 歌诀「春丑夏辰秋即未，三冬逢戌是三丘。却与五墓对宫取，病人作福也难留」
     *   逐字见于《卜筮全书》（明·姚际隆）卷十四「神煞歌例·三丘五墓：占病大忌」，
     *   卷次、章题、「占病大忌」标注、四句歌诀**四项全合**。
     * · 底本另加的「伤寒三丘五墓歌」（命前一煞是三丘…）**不见于**《卜筮全书》，
     *   也未检索到他书出处，疑为本书（或其所属《伤寒钤法》系统）所加。
     * · 季节基准：地支→季节在「三会局」与「月建/节气」两说下同值（寅卯辰皆春），
     *   真正的分歧是「按本命支」还是「按时令」。《卜筮全书》占病体系整体以**节气**为准，
     *   并未明说三丘五墓用本命支 —— 底本改用「本命支三会局」属**底本自身的转换**，
     *   无原书直接依据（P090 两例均以本命支为准，本实现从底本）。
     * · 五墓确有两种定义：五行墓库（木未/火戌/金丑/水土辰）与「三丘对宫」；
     *   在六冲（对宫）定义下四组**恒等**，本模块已用 CHONG 表自校验。
     */
    const SOURCE_NOTE =
        '歌诀出自《卜筮全书》卷十四「三丘五墓·占病大忌」（逐字核对）；' +
        '季节改用本命支三会局为底本自身转换，原书以节气为准。';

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
        SEVERITY_NOTE,
        SOURCE_NOTE,
        getSanQiuWuMu,
        judgeSanQiuWuMu,
        getTable
    };
});
