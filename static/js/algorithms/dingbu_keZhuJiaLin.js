/**
 * static/js/algorithms/dingbu_keZhuJiaLin.js
 *
 * 《伤寒钤法》丁部二 · 客主加临（含 P149「客主加临六气病证补泻法」6×6 大表）
 *
 * 纯函数/纯数据模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据 ──
 * P144–P146「二、客主加临」：主气、客气、第一步确定司天、第二步确定司地、
 *   第三步…第四步确定受病经脉。
 * P146「六气推算规律表」。
 * P149「客主加临六气病证补泻法」：6 行（主气六步）× 6 列（客气六纪）＝ 36 格，无空格。
 *
 * ── 表结构（已逐格核对）──
 *   行 = 主气六步：初之气 厥阴风木 / 二之气 少阴君火 / 三之气 少阳相火 /
 *                  四之气 太阴湿土 / 五之气 阳明燥金 / 六之气 太阳寒水
 *   列 = 客气（按年支六纪）：子午之纪 少阴君火 / 丑未之纪 太阴湿土 / 寅申之纪 少阳相火 /
 *                            卯酉之纪 阳明燥金 / 辰戌之纪 太阳寒水 / 巳亥之纪 厥阴风木
 *   每格 = 客气名 + 病机短语 + 补泻法
 *
 * ── 自校验 ──
 *   「三之气＝司天、六之气＝在泉」与 P143 完全吻合；
 *   客气顺序由司天机械推出（见 getKeqiByStep），与表中逐格首字 36/36 一致。
 *
 * ❗书中未明确（不臆断，仅如实返回）：
 *   1. 病机短语的判定规则。
 *   2. 补泻用词与具体方药（P149 正文只举了「泻苦＝清心，牛黄清心丸」等三例）。
 *   3. 六步客气对应的节气时段。
 *   4. P149 表头跨列结构（第 2 列表头原文作「客气」但内容是主气气名），需查原书图版。
 *   5. 版本异文：六之气·子午之纪 P149 作「阳明燥金」、P086 作「太阳寒水」；此处采 P149。
 *   6. 司人取「司地阴阳」还是「病日阴阳」—— 原文自相矛盾，本模块按司地阴阳（与主线一致）。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.keZhuJiaLin = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

    /** 六气循环次序（客气按此序推移） */
    const LIU_QI_ORDER = ['厥阴风木', '少阴君火', '太阴湿土', '少阳相火', '阳明燥金', '太阳寒水'];

    /** 主气六步（年年不变） */
    const ZHU_QI_STEPS = [
        { step: '初之气', mainQi: '厥阴风木' },
        { step: '二之气', mainQi: '少阴君火' },
        { step: '三之气', mainQi: '少阳相火' },
        { step: '四之气', mainQi: '太阴湿土' },
        { step: '五之气', mainQi: '阳明燥金' },
        { step: '六之气', mainQi: '太阳寒水' }
    ];

    /** 司天六气 → 年支六纪 */
    const JI_BY_SITIAN = {
        '少阴君火': '子午之纪',
        '太阴湿土': '丑未之纪',
        '少阳相火': '寅申之纪',
        '阳明燥金': '卯酉之纪',
        '太阳寒水': '辰戌之纪',
        '厥阴风木': '巳亥之纪'
    };

    /** 地支 → 司天六气（P012「子午之上，少阴主之…」） */
    const SITIAN_BY_ZHI = {
        '子': '少阴君火', '午': '少阴君火',
        '丑': '太阴湿土', '未': '太阴湿土',
        '寅': '少阳相火', '申': '少阳相火',
        '卯': '阳明燥金', '酉': '阳明燥金',
        '辰': '太阳寒水', '戌': '太阳寒水',
        '巳': '厥阴风木', '亥': '厥阴风木'
    };

    /** 地支 → 六经 */
    const LIUJING_BY_ZHI = {
        '子': '少阴', '午': '少阴', '丑': '太阴', '未': '太阴',
        '寅': '少阳', '申': '少阳', '卯': '阳明', '酉': '阳明',
        '辰': '太阳', '戌': '太阳', '巳': '厥阴', '亥': '厥阴'
    };

    /** P149 客主加临六气病证补泻法（逐格转录，36/36 无空格） */
    const BU_XIE_BIAO = [
    {
        "step": "初之气",
        "mainQi": "厥阴风木",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "太阳寒水",
                "bingji": "脾胃受邪",
                "buxie": "泻酸助甘"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "厥阴风木",
                "bingji": "脾胃受邪",
                "buxie": "泻酸补甘"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "少阴君火",
                "bingji": "子上火",
                "buxie": "益辛泻苦"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "太阴湿土",
                "bingji": "主旺客衰",
                "buxie": "泻咸补甘"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "少阳相火",
                "bingji": "子父相重",
                "buxie": "泻苦益辛"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "阳明燥金",
                "bingji": "金木相刑",
                "buxie": "补酸泻辛"
            }
        ]
    },
    {
        "step": "二之气",
        "mainQi": "少阴君火",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "厥阴风木",
                "bingji": "火旺金衰",
                "buxie": "泻心补肝"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "少阴君火",
                "bingji": "火盛金衰",
                "buxie": "补肺泻辛"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "太阴湿土",
                "bingji": "以上生下",
                "buxie": "泻甘补咸"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "少阳相火",
                "bingji": "肺衰心盛",
                "buxie": "制苦益辛"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "阳明燥金",
                "bingji": "火盛金衰",
                "buxie": "泻苦益辛"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "太阳寒水",
                "bingji": "心火受邪",
                "buxie": "泻咸补甘"
            }
        ]
    },
    {
        "step": "三之气",
        "mainQi": "少阳相火",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "少阴君火",
                "bingji": "君相二火",
                "buxie": "泻苦益辛"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "太阴湿土",
                "bingji": "土旺克水",
                "buxie": "补肾泻脾"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "少阳相火",
                "bingji": "夏旺火炽",
                "buxie": "补肺益大肠"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "阳明燥金",
                "bingji": "主胜客衰",
                "buxie": "泻心补肺"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "太阳寒水",
                "bingji": "以上克下",
                "buxie": "泻咸助苦"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "厥阴风木",
                "bingji": "肺经受邪",
                "buxie": "泻苦益辛"
            }
        ]
    },
    {
        "step": "四之气",
        "mainQi": "太阴湿土",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "太阴湿土",
                "bingji": "以上生下",
                "buxie": "泻甘补咸"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "少阳相火",
                "bingji": "火来生土",
                "buxie": "泻甘补酸"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "阳明燥金",
                "bingji": "以下生上",
                "buxie": "泻辛益咸"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "太阳寒水",
                "bingji": "水旺土衰",
                "buxie": "泻甘补酸"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "厥阴风木",
                "bingji": "木土相刑",
                "buxie": "泻咸益甘"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "少阴君火",
                "bingji": "子母相顺",
                "buxie": "泻脾补肾"
            }
        ]
    },
    {
        "step": "五之气",
        "mainQi": "阳明燥金",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "少阳相火",
                "bingji": "肺金受邪",
                "buxie": "泻苦补辛"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "阳明燥金",
                "bingji": "金盛木衰",
                "buxie": "泻肺补肝"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "太阳寒水",
                "bingji": "金生水旺",
                "buxie": "制咸益苦"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "厥阴风木",
                "bingji": "以金制木",
                "buxie": "泻肺益肝"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "少阴君火",
                "bingji": "心盛肺衰",
                "buxie": "火怕水覆"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "太阴湿土",
                "bingji": "土能生金",
                "buxie": "益肝泻肺"
            }
        ]
    },
    {
        "step": "六之气",
        "mainQi": "太阳寒水",
        "cells": [
            {
                "sitian": "少阴君火",
                "sitianLabel": "子午之纪",
                "keqi": "阳明燥金",
                "bingji": "客来助生",
                "buxie": "益苦泻咸"
            },
            {
                "sitian": "太阴湿土",
                "sitianLabel": "丑未之纪",
                "keqi": "太阳寒水",
                "bingji": "水盛火衰",
                "buxie": "泻酸助苦"
            },
            {
                "sitian": "少阳相火",
                "sitianLabel": "寅申之纪",
                "keqi": "厥阴风木",
                "bingji": "主助客胜",
                "buxie": "泻酸益甘"
            },
            {
                "sitian": "阳明燥金",
                "sitianLabel": "卯酉之纪",
                "keqi": "少阴君火",
                "bingji": "火衰心病",
                "buxie": "泻咸益苦"
            },
            {
                "sitian": "太阳寒水",
                "sitianLabel": "辰戌之纪",
                "keqi": "太阴湿土",
                "bingji": "以上克下",
                "buxie": "泻脾益肾"
            },
            {
                "sitian": "厥阴风木",
                "sitianLabel": "巳亥之纪",
                "keqi": "少阳相火",
                "bingji": "心火受邪",
                "buxie": "泻咸补苦"
            }
        ]
    }
];

    /** 地支索引 */
    function zhiIndex(zhi) { return DIZHI.indexOf(zhi); }

    /** 司地 = 得病日地支 + 3（不含本宫，与主线三司算法同源） */
    function getSiDi(siTian) {
        const i = zhiIndex(siTian);
        return i === -1 ? null : DIZHI[(i + 3) % 12];
    }

    /** 司人 = 司地阳支进一步 / 阴支退一步 */
    function getSiRen(siDi) {
        const i = zhiIndex(siDi);
        if (i === -1) return null;
        return (i % 2 === 0) ? DIZHI[(i + 1) % 12] : DIZHI[(i + 11) % 12];
    }

    /**
     * 客主加临四步法：求受病经脉。
     * ① 司天 = 得病日地支；② 司地 = 司天 + 3；③ 司人 = 司地阳进阴退；
     * ④ 年命地支自司人宫起顺行至司天宫，所得天盘地支定受病经脉。
     *
     * @param {string} nianmingZhi 年命地支（属相）
     * @param {string} dayZhi 得病日地支
     * @returns {{siTian,siDi,siRen,zuoGong,jing,steps}|null}
     */
    function siBuFa(nianmingZhi, dayZhi) {
        const i = zhiIndex(nianmingZhi);
        if (i === -1 || zhiIndex(dayZhi) === -1) return null;
        const siTian = dayZhi;
        const siDi = getSiDi(siTian);
        const siRen = getSiRen(siDi);
        // 自司人宫起放年命地支，顺行到司天宫
        const steps = (zhiIndex(siTian) - zhiIndex(siRen) + 12) % 12;
        const zuoGong = DIZHI[(i + steps) % 12];
        return {
            siTian: siTian,
            siDi: siDi,
            siRen: siRen,
            zuoGong: zuoGong,
            jing: LIUJING_BY_ZHI[zuoGong] || null,
            steps: steps
        };
    }

    /**
     * 由司天求某一步的客气（客气按六气次序推移：三之气＝司天，六之气＝在泉）。
     * @param {string} siTianZhi 司天地支
     * @param {number} step 1..6（初之气=1 … 六之气=6）
     * @returns {string|null} 客气名，如 '太阳寒水'
     */
    function getKeqiByStep(siTianZhi, step) {
        const sitian = SITIAN_BY_ZHI[siTianZhi];
        if (!sitian || step < 1 || step > 6) return null;
        const base = LIU_QI_ORDER.indexOf(sitian);
        return LIU_QI_ORDER[((base + step - 3) % 6 + 6) % 6];
    }

    /**
     * 查 P149 补泻表。
     * @param {string} siTianZhi 司天地支（或直接传六气名亦可）
     * @param {number} step 1..6
     * @returns {{step,mainQi,keqi,bingji,buxie,sitian,sitianLabel}|null}
     */
    function getBuXie(siTianZhi, step) {
        const sitian = SITIAN_BY_ZHI[siTianZhi] || (LIU_QI_ORDER.includes(siTianZhi) ? siTianZhi : null);
        if (!sitian || step < 1 || step > 6) return null;
        const row = BU_XIE_BIAO[step - 1];
        const cell = row.cells.find(c => c.sitian === sitian);
        if (!cell) return null;
        return {
            step: row.step,
            mainQi: row.mainQi,
            keqi: cell.keqi,
            bingji: cell.bingji,
            buxie: cell.buxie,
            sitian: sitian,
            sitianLabel: cell.sitianLabel
        };
    }

    /** 六步客主加临全表（含补泻） */
    function getAllSteps(siTianZhi) {
        const out = [];
        for (let s = 1; s <= 6; s++) {
            const item = getBuXie(siTianZhi, s);
            if (item) out.push(item);
        }
        return out;
    }

    /** 补泻短语速查：如 '泻苦' → {organ:'心', note:'泻苦即是清心'}（P149 正文三例） */
    const BU_XIE_EXAMPLES = {
        '下厥阴': '就是泻肝，用「龙胆泻肝汤」',
        '泻苦': '即是清心，用「牛黄清心丸」',
        '益辛': '就是多吃一些益肺的食物（白色入肺经）'
    };

    /**
     * P086 与 P149 同表异文的逐格核对结论
     * （已用脚本对 1.html 原始 <table> 标记逐格比对，见 tests/algorithms.test.js）。
     *
     * 表头结构（P086 原始标记，是全书唯一保留 colspan/rowspan 的一处）：
     *   <th rowspan="2">主气</th><th rowspan="2">客气</th><th>子午之纪</th>…<th>巳亥之纪</th>
     *   <th colspan="6">六纪</th>
     *   <td rowspan="2">初之气</td><td>厥阴风木</td>…
     * → 即：**列 1 = 主气步名，列 2 = 主气气名，列 3–8 = 客气（六纪）**。
     *   列 2 表头文字原作「客气」，但该列内容是主气气名（厥阴风木…太阳寒水），
     *   属**古表原样的表头错位**——「客气」本应统领后面的六纪六列。
     *
     * 逐格比对（P086 的 6 条数据行 vs P149）：36 格中 23 格一致、13 格不一致：
     *   - 初之气 / 二之气 / 四之气：18 格完全一致；
     *   - 三之气：P086 丢失「子午之纪」格，其余 5 格整体左移；
     *   - 五之气：P086 该行内容实为 P149 的**三之气**行（行错位/重复）；
     *   - 六之气：仅「子午之纪」首字不同 —— P086 作「太阳寒水」，P149 作「阳明燥金」。
     *
     * 采 P149 的三条独立理由：
     *   ① 六之气＝在泉。子午之纪为少阴君火司天，其在泉必为阳明燥金（P143）→ P149 正确；
     *   ② P086 自己在初之气·子午之纪已作「太阳寒水」，六之气再作「太阳寒水」即与客气推移重复；
     *   ③ 本模块用「index =（司天序 + 步 − 3）mod 6」机械推出客气，与 P149 全表 36 格首字
     *      **36/36 命中**。
     */
    const P086_P149_CROSS_CHECK = {
        identicalCells: 23,
        totalCells: 36,
        differences: [
            { step: '三之气', column: '子午之纪', p086: '（缺失）', p149: '少阴君火|君相二火|泻苦益辛' },
            { step: '五之气', column: '整行', p086: '实为 P149 的三之气内容', p149: '少阳相火|肺金受邪|泻苦补辛 …' },
            { step: '六之气', column: '子午之纪', p086: '太阳寒水|客来助生|益苦泻咸', p149: '阳明燥金|客来助生|益苦泻咸' }
        ],
        adopted: 'P149',
        reason: '六之气＝在泉，子午之纪（少阴君火司天）在泉为阳明燥金；且客气机械推导与 P149 36/36 吻合。'
    };

    /** 表头结构说明（供 UI 与文档引用） */
    const HEADER_NOTE = '行＝主气六步；列 1 为主气步名、列 2 为主气气名；列 3–8 为客气（按年支六纪）。' +
        '底本 P086 原表列 2 表头文字作「客气」，但该列内容为主气气名，属古表表头错位。';

    return {
        DIZHI,
        LIU_QI_ORDER,
        ZHU_QI_STEPS,
        JI_BY_SITIAN,
        SITIAN_BY_ZHI,
        LIUJING_BY_ZHI,
        BU_XIE_BIAO,
        BU_XIE_EXAMPLES,
        P086_P149_CROSS_CHECK,
        HEADER_NOTE,
        getSiDi,
        getSiRen,
        siBuFa,
        getKeqiByStep,
        getBuXie,
        getAllSteps
    };
});
