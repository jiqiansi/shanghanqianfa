#!/usr/bin/env node
/**
 * tools/build_fangji.js
 *
 * 由「底本数据（已在 dingbu_fangJi.js 内）+ 外部古籍补全的方剂组成」重新生成
 * static/js/algorithms/dingbu_fangJi.js。
 *
 * 为什么要脚本生成：
 *   十六方的组成剂量共 128 条药味，手抄极易出错。数据源集中在
 *   tools/data/formulas_composition.json，本脚本负责合并与格式化，
 *   保证「数据 ⇄ 产物」可重复、可 diff。
 *
 * 数据来源：
 *   - 底本（1.html 丁部一 P140–P143）：方名、主治、加减、制方依据、对应岁运/司天
 *   - tools/data/formulas_composition.json：《三因极一病证方论》卷五外部补全的组成剂量
 *     （底本这 16 方**没有**药物组成，见 docs/OPEN_QUESTIONS.md Q5）
 *
 * 用法：node tools/build_fangji.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'static', 'js', 'algorithms', 'dingbu_fangJi.js');
const COMPOSITION_PATH = path.join(__dirname, 'data', 'formulas_composition.json');
const BASE_PATH = path.join(__dirname, 'data', 'fangji_base.json');

/** 五运：年干 → 组成数据键 */
const WUYUN_KEY_BY_GAN = {
    '甲': 'fuzi_shanzhuyu_tang',
    '丙': 'chuanlian_fuling_tang',
    '戊': 'maimendong_tang',
    '庚': 'niuxi_mugua_tang',
    '壬': 'lingshu_tang',
    '乙': 'ziwan_tang',
    '丁': 'congrong_niuxi_tang',
    '己': 'baizhu_houpo_tang',
    '辛': 'wuweizi_tang',
    '癸': 'huangqi_fushen_tang'
};

/** 六气：司天 → 组成数据键 */
const LIUQI_KEY_BY_SITIAN = {
    '太阳寒水': 'jingshun_tang',
    '阳明燥金': 'shenping_tang',
    '少阳相火': 'shengming_tang',
    '太阴湿土': 'beihua_tang',
    '少阴君火': 'zhengyang_tang',
    '厥阴风木': 'fuhe_tang'
};

function main() {
    // 基线数据来自 tools/data/fangji_base.json，而不是 require 本模块
    // （否则一旦生成失败，模块坏掉就再也无法重新生成 —— 自举死锁）。
    const base = JSON.parse(fs.readFileSync(BASE_PATH, 'utf8'));
    const comp = JSON.parse(fs.readFileSync(COMPOSITION_PATH, 'utf8'));

    let filled = 0;
    const missing = [];

    const wuyun = base.WU_YUN_FANG.map(f => {
        const key = WUYUN_KEY_BY_GAN[f.yearStem];
        const c = key ? comp[key] : null;
        if (!c) { missing.push(`五运 ${f.yearStem}年 ${f.name}`); return f; }
        filled++;
        return Object.assign({}, f, {
            // 通行方名若有考订，以外部古籍为准，底本名保留在 alsoKnownAs
            name: c.name,
            nameInSource: c.name === f.name ? null : f.name,
            alsoKnownAs: c.alsoKnownAs || null,
            herbs: c.herbs,
            usage: c.usage,
            modification: c.modifications || f.modification || null,
            indicationFromSanYin: c.indication,
            compositionSources: c.sources,
            compositionConfidence: c.confidence,
            compositionNote: c.note || null
        });
    });

    const liuqi = base.LIU_QI_FANG.map(f => {
        const key = LIUQI_KEY_BY_SITIAN[f.sitian];
        const c = key ? comp[key] : null;
        if (!c) { missing.push(`六气 ${f.sitian} ${f.name}`); return f; }
        filled++;
        return Object.assign({}, f, {
            name: c.name,
            nameInSource: c.name === f.name ? null : f.name,
            alsoKnownAs: c.alsoKnownAs || null,
            herbs: c.herbs,
            usage: c.usage,
            modificationFromSanYin: c.modifications || null,
            indicationFromSanYin: c.indication,
            compositionSources: c.sources,
            compositionConfidence: c.confidence,
            compositionNote: c.note || null
        });
    });

    const header = `/**
 * static/js/algorithms/dingbu_fangJi.js
 *
 * 《伤寒钤法》丁部一 · 运气学配方（十个五运配方 + 六个六气配方）
 *
 * ⚠️ 本文件由 \`tools/build_fangji.js\` 自动生成，请勿手工编辑；
 *    要改数据请改 tools/data/formulas_composition.json 后重新运行脚本。
 *
 * ── 数据来源（两层）──
 *   ① 底本 1.html 丁部一（P140–P143）：
 *      方名、对应岁运/司天、主治证候、加减化裁、制方依据、六气临证方药论述。
 *   ② 《三因极一病证方论》（宋·陈无择）卷之五「五运时气民病证治」「六气时行民病证治」：
 *      **药物组成与剂量、炮制、煎服法**。
 *
 *      底本这 16 方**只给方名与主治，没有一方写出药物组成**（已对全书 153 页检索
 *      16 个方名及山茱萸/木瓜/紫菀/苁蓉等药名确认）。组成数据来自外部古籍补全，
 *      见 docs/OPEN_QUESTIONS.md Q5。每方都带 compositionSources / compositionConfidence。
 *
 * ── 顺带考订出的两个底本讹误（已在本文件改正）──
 *   · 「黄芪茯神**明理**汤」→ **黄芪茯神汤**（「明理」为衍文；底本名保留在 nameInSource）
 *   · 「苍术汤」→ **苓术汤**（方中实无苍术；底本名保留在 nameInSource）
 *
 * ── 仍需人工确认（保留原文，见 compositionNote）──
 *   静顺汤附子/牛膝「二分 vs 三分」、升明汤「蔷蘼」异写、备化汤「熟地黄 vs 干地黄」等。
 *
 * 纯数据/纯函数模块：无 DOM 依赖、无全局副作用。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.fangJi = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    /** 五运配方十方（甲丙戊庚壬太过 5 + 乙丁己辛癸不及 5） */
    const WU_YUN_FANG = ${JSON.stringify(wuyun, null, 8)};

    /** 六气配方六方（按司天分组） */
    const LIU_QI_FANG = ${JSON.stringify(liuqi, null, 8)};

    /** 4.制方依据（P141–P142 全文分 3 段） */
    const ZHI_FANG_YI_JU = ${JSON.stringify(base.ZHI_FANG_YI_JU, null, 8)};
`;

    const footer = `
    /** 天干 → 五运（甲己土 乙庚金 丙辛水 丁壬木 戊癸火） */
    const YUN_BY_GAN = {
        '甲': '土', '己': '土',
        '乙': '金', '庚': '金',
        '丙': '水', '辛': '水',
        '丁': '木', '壬': '木',
        '戊': '火', '癸': '火'
    };

    /** 司天六气 → 六气配方 */
    function getLiuQiFangBySitian(sitian) {
        return LIU_QI_FANG.find(f => f.sitian === sitian) || null;
    }

    /**
     * 由得病/当年天干求五运配方。
     * @param {string} gan 天干（岁运以当年年干论）
     * @param {'太过'|'不及'} [type] 太过/不及；不传则返回该干对应的那一方
     */
    function getWuYunFangByGan(gan, type) {
        return WU_YUN_FANG.find(f => f.yearStem === gan && (!type || f.type === type)) || null;
    }

    /** 由司天地支（六纪）求对应六气配方，如 '子' → 少阴君火 → 正阳汤 */
    function getLiuQiFangByZhi(zhi) {
        const map = {
            '子': '少阴君火', '午': '少阴君火',
            '丑': '太阴湿土', '未': '太阴湿土',
            '寅': '少阳相火', '申': '少阳相火',
            '卯': '阳明燥金', '酉': '阳明燥金',
            '辰': '太阳寒水', '戌': '太阳寒水',
            '巳': '厥阴风木', '亥': '厥阴风木'
        };
        return map[zhi] ? getLiuQiFangBySitian(map[zhi]) : null;
    }

    /** 把一方渲染成一行药味文本，如「附子（炮，去皮脐）、山茱萸 各一两；…」 */
    function formatHerbs(fang) {
        if (!fang || !fang.herbs || !fang.herbs.length) return null;
        return fang.herbs.map(h => {
            const proc = h.processing ? '（' + h.processing + '）' : '';
            const dose = h.dose ? ' ' + h.dose : '';
            return h.name + proc + dose;
        }).join('、');
    }

    return {
        WU_YUN_FANG,
        LIU_QI_FANG,
        ZHI_FANG_YI_JU,
        YUN_BY_GAN,
        getWuYunFangByGan,
        getLiuQiFangBySitian,
        getLiuQiFangByZhi,
        formatHerbs,
        /** 底本是否给出方剂组成 —— 底本为 false，组成由本项目据《三因方》补全 */
        SOURCE_HAS_HERBS: false,
        /** 本项目是否已把 16 方组成补全 */
        HAS_HERBS: ${filled === wuyun.length + liuqi.length}
    };
});
`;

    fs.writeFileSync(MODULE_PATH, header + footer, 'utf8');
    console.log(`已生成 ${path.relative(ROOT, MODULE_PATH)}`);
    console.log(`  已补组成：${filled} / ${wuyun.length + liuqi.length}`);
    if (missing.length) {
        console.log('  ⚠️ 缺组成（保留 herbs=null）：');
        missing.forEach(m => console.log('    - ' + m));
    }
}

main();
