/**
 * static/js/algorithms/juan12_yuJieShi.js
 *
 * 《伤寒钤法》卷十二 · 欲解时（汗瘥定时歌）
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据（/tmp/shanghan-book/specs/sanqiu_yujieshi.md §3）──
 *
 * P075「欲解时《汗瘥定时歌》」原文：
 *   少阳寅卯辰为先；阳明申酉戌相连；太阳巳午未汗至；
 *   太阴亥子丑门边；少阴子丑寅为伴；厥阴丑寅卯相穿。
 *   六解时即六经旺时，比如巳命人，乙丑日得病。
 *   六气进步得丑太阴湿土，亥子丑时欲解。
 *
 * P080「另一法 · 孟仲季」原文：
 *   寅申巳亥一四七，此是病人出汗日。
 *   子午卯酉二五八，定是病人战汗发。
 *   辰戌丑未三六九，血汗至时应血走。
 *
 * ❗书中未明确（实现如实标注，不臆断）：
 *   1. 时辰的钟点边界：全书无「时辰」定义，本模块**不做**钟点换算，
 *      只返回地支三辰；如需钟点请由调用方自行决定口径。
 *   2. 「欲解」的含义（汗出 / 缓解 / 痊愈）未明确。
 *   3. 「六气进步」的算法：本例既可读作直接取得病日地支，
 *      也可读作经钤法推演后再取；两路在本例同结果，无法区分。
 *      本模块**默认**按「得病日地支 → 六经」实现，并允许调用方传入已推得的六经。
 *   4. 孟仲季法是「日」还是「时辰」、是否含发病日 —— 原文用「出汗日」，本模块按「日」返回。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.yuJieShi = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    // 地支 → 六经（与 shanghanCore 的 liujingMap 同源：P012 六气 / P020 证治分类）
    const LIUJING_BY_ZHI = {
        '子': '少阴', '午': '少阴',
        '丑': '太阴', '未': '太阴',
        '寅': '少阳', '申': '少阳',
        '卯': '阳明', '酉': '阳明',
        '辰': '太阳', '戌': '太阳',
        '巳': '厥阴', '亥': '厥阴'
    };

    // 六经欲解时（P075 歌诀逐项）
    const YU_JIE_SHI = {
        '少阳': ['寅', '卯', '辰'],
        '阳明': ['申', '酉', '戌'],
        '太阳': ['巳', '午', '未'],
        '太阴': ['亥', '子', '丑'],
        '少阴': ['子', '丑', '寅'],
        '厥阴': ['丑', '寅', '卯']
    };

    // 歌诀原句（含 OCR 更正：已→巳）
    const YU_JIE_SHI_VERSE = {
        '少阳': '少阳寅卯辰为先',
        '阳明': '阳明申酉戌相连',
        '太阳': '太阳巳午未汗至',
        '太阴': '太阴亥子丑门边',
        '少阴': '少阴子丑寅为伴',
        '厥阴': '厥阴丑寅卯相穿'
    };

    const YU_JIE_SHI_SONG =
        '少阳寅卯辰为先；阳明申酉戌相连；太阳巳午未汗至；' +
        '太阴亥子丑门边；少阴子丑寅为伴；厥阴丑寅卯相穿。';

    // 孟仲季法（P080）
    const MENG_ZHONG_JI = {
        meng: { name: '四孟', zhi: ['寅', '申', '巳', '亥'], numbers: [1, 4, 7], text: '此是病人出汗日' },
        zhong: { name: '四仲', zhi: ['子', '午', '卯', '酉'], numbers: [2, 5, 8], text: '定是病人战汗发' },
        ji: { name: '四季', zhi: ['辰', '戌', '丑', '未'], numbers: [3, 6, 9], text: '血汗至时应血走' }
    };

    /**
     * 由得病日地支（司天）求六经。
     * @param {string} dayZhi 得病日地支
     * @returns {string|null} 六经名（不含「经」字）
     */
    function getLiuJing(dayZhi) {
        return LIUJING_BY_ZHI[dayZhi] || null;
    }

    /**
     * 求欲解时。
     *
     * 两种调用方式：
     *   yuJieShi('丑')                  → 由得病日地支推六经，再查欲解时
     *   yuJieShi('丑', { jing: '太阴' }) → 直接指定六经（用于调用方已由钤法推得病经的情形）
     *
     * @param {string} dayZhi 得病日地支
     * @param {{jing?:string}} [options]
     * @returns {{jing:string, hours:string[], verse:string, source:string, notes:string[]}|null}
     */
    function yuJieShi(dayZhi, options) {
        const opts = options || {};
        const jing = opts.jing || getLiuJing(dayZhi);
        if (!jing || !YU_JIE_SHI[jing]) return null;
        const notes = [];
        if (!opts.jing) {
            notes.push('按「得病日地支 → 六经」（P075 例：乙丑日 → 丑属太阴）推得；' +
                       '书中「六气进步」是否需先经钤法推演未明确。');
        } else {
            notes.push('六经由调用方指定（已由钤法/针法推得病经的情形）。');
        }
        notes.push('书中未定义时辰的钟点边界，此处只给地支三辰。');
        return {
            dayZhi: dayZhi,
            jing: jing,
            hours: YU_JIE_SHI[jing].slice(),
            verse: YU_JIE_SHI_VERSE[jing],
            source: opts.jing ? 'explicit' : 'dayZhi',
            notes: notes
        };
    }

    /**
     * 孟仲季（日）法：由得病日地支求出汗/战汗/血汗之日数。
     * ⚠️ 原文混用「欲解时」与「出汗日」，本函数按「日」返回，具体口径需人工确认。
     * @param {string} dayZhi
     * @returns {{category:string, categoryName:string, numbers:number[], text:string}|null}
     */
    function mengZhongJi(dayZhi) {
        for (const key of ['meng', 'zhong', 'ji']) {
            const item = MENG_ZHONG_JI[key];
            if (item.zhi.includes(dayZhi)) {
                return {
                    dayZhi: dayZhi,
                    category: key,
                    categoryName: item.name,
                    numbers: item.numbers.slice(),
                    text: item.text
                };
            }
        }
        return null;
    }

    /** 六经欲解时完整表（供 UI 渲染） */
    function getTable() {
        return ['少阳', '阳明', '太阳', '太阴', '少阴', '厥阴'].map(jing => ({
            jing: jing,
            hours: YU_JIE_SHI[jing].slice(),
            verse: YU_JIE_SHI_VERSE[jing]
        }));
    }

    return {
        LIUJING_BY_ZHI,
        YU_JIE_SHI,
        YU_JIE_SHI_VERSE,
        YU_JIE_SHI_SONG,
        MENG_ZHONG_JI,
        getLiuJing,
        yuJieShi,
        mengZhongJi,
        getTable
    };
});
