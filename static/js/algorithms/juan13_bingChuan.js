/**
 * static/js/algorithms/juan13_bingChuan.js
 *
 * 《伤寒钤法》卷十三 · 病传推算
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 * 依赖 shanghanCore.js（三司/天盘/药号格式化的唯一实现来源）。
 *
 * ── 依据（P083–P085 逐字）──
 *
 * P083：熊宗立《运气全书》论病传
 *   「男逆传（地支逆时针步进），女顺传（地支顺时针步进），只传足经，不传手经。」
 *
 * P084 病传推算方法：
 *   第一步、得病日地支分阴阳，阳进三含本位，阴进五含本位。
 *   第二步、年命干支加载进位宫，顺数到得病日地支，提取所加临地支定六气病。
 *   第三步、得病日天干加载到年命地支宫位，顺数到得病日地支宫位，所得天干是药号。
 *   （原注：这一步实际为多此一举，推演中就把年命干支放到得病日落宫干支同时顺数即可）
 *
 *   ★ 注：「阳进三含本位／阴进五含本位」与本项目主线三司算法**等价** ——
 *     阳支净进 2 宫 = 司地 +3 后阴退 1；阴支净进 4 宫 = 司地 +3 后阳进 1。
 *     故「进位宫」即主线的**司人宫**，本模块直接复用主线三司（红线算法）。
 *
 * ── 传变序列（两例逐日复算得出，并已被书中逐日药号验证）──
 *   第一天 = 司天宫上的天盘干支；此后男每日**逆**退一位、女每日**顺**进一位，
 *   地支与天干**同步**进退，共六日。
 *   例一（男 乙亥 甲子）：乙酉 → 甲申 → 癸未 → 壬午 → 辛巳 → 庚辰
 *   例二（女 己亥 乙丑）：丁未 → 戊申 → 己酉 → 庚戌 → 辛亥 → 壬子
 *
 * ── 逐日药号的取号口径（由两例回归得出）──
 *   第 1 日：六经取当日地支（＝司天上的天盘地支），**字号取「得病日地支」**；
 *   第 2–6 日：六经与字号**均取当日地支**。
 *   该口径对例一 6/6、例二 6/6 全部吻合（唯一例外见 KNOWN_ISSUES）。
 *
 * ❗书中未明确 / 已知矛盾：
 *   1. 例一第三天书中作「太阴母一号（母甲）」，而按上述口径应得「母乙」
 *      （未属巳午未申，为母字二号）。书中此条自相矛盾，无法由任何一致规则推出。
 *   2. 第七日及以后如何传变、是否循环，书中未写。
 *   3. 落到手经地支时如何取足经 —— 本模块按「六气 → 同名足经」直取（书中未列表）。
 *   4. 传病日是否需重算汗瘥/棺墓，书中未写。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.bingChuan = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    /** 依赖主线核心：浏览器取全局，Node 走 require */
    function getCore() {
        if (typeof window !== 'undefined' && window.ShanghanCore) return window.ShanghanCore;
        if (typeof require === 'function') {
            try { return require('../shanghanCore.js'); } catch (e) { /* fallthrough */ }
        }
        throw new Error('ShanghanCore 未加载：病传推算依赖三司与药号格式化');
    }

    const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

    const LIUJING_BY_ZHI = {
        '子': '少阴', '午': '少阴', '丑': '太阴', '未': '太阴',
        '寅': '少阳', '申': '少阳', '卯': '阳明', '酉': '阳明',
        '辰': '太阳', '戌': '太阳', '巳': '厥阴', '亥': '厥阴'
    };

    /** 只传足经，不传手经（P083） */
    const ZU_JING = {
        '太阳': { jing: '足太阳膀胱经', fu: '膀胱' },
        '阳明': { jing: '足阳明胃经', fu: '胃' },
        '少阳': { jing: '足少阳胆经', fu: '胆' },
        '太阴': { jing: '足太阴脾经', fu: '脾' },
        '少阴': { jing: '足少阴肾经', fu: '肾' },
        '厥阴': { jing: '足厥阴肝经', fu: '肝' }
    };

    const VERSES = {
        zongGang: '男逆传（地支逆时针步进），女顺传（地支顺时针步进），只传足经，不传手经。',
        buZhou: '第一步、得病日地支分阴阳，阳进三含本位，阴进五含本位。' +
                '第二步、年命干支加载进位宫，顺数到得病日地支，提取所加临地支定六气病。' +
                '第三步、得病日天干加载到年命地支宫位，顺数到得病日地支宫位，所得天干是药号。'
    };

    const KNOWN_ISSUES = [
        '例一（男 乙亥 甲子）第三天书中作「太阴母一号（母甲），桂枝汤主之」，' +
        '与书中自身规则及附表矛盾 —— 本模块采用**母乙**（详见 RESOLVED_BOOK_ERRORS）。',
        '第七日及以后如何传变，书中未写。本模块按同一方向继续步进：' +
        '六日恰好走遍六条足经各一次（男例 酉申未午巳辰、女例 未申酉戌亥子），' +
        '故第七日回到第一日之经、而干支继续前进。可用 options.days 控制日数，' +
        '标准用法为 6 日。',
        '「只传足经」的足经对应表书中未列，本模块按六气同名足经直取。'
    ];

    /**
     * 已用书中**其他页面**交叉验证、并判定为底本讹误的条目（不是本模块的错误）。
     *
     * 例一第三天「母甲/桂枝汤」的三重反证：
     *   ① 规则反证：P112/P056「得病日地支为巳午未申四日，上见丑未，为太阴病母字号乙证」，
     *      第三天为未日 → 应为**母乙**。
     *   ② 附表反证：P131「亥猪命人太阴病用药推算表」未日一行逐格为
     *      「癸四逆汤｜乙四逆汤｜丁四逆汤｜丁四逆汤｜丁四逆汤 → **母二号**」，
     *      即未日对应母二号（＝母乙），方用四逆汤，而非桂枝汤。
     *   ③ 串行反证：例二（女 己亥 乙丑）第一天亦为「未病，太阴，母甲证，桂枝汤」——
     *      与本例第一天同为未日、同为太阴。可知例一第三天的「母一号，桂枝汤」
     *      系从例二第一天**串抄**而来。
     *   三路证据一致，故本模块输出母乙。
     */
    const RESOLVED_BOOK_ERRORS = [
        {
            page: 'P084',
            text: '第三天：未病，太阴湿土，足太阴脾病。药号前推天干是癸，太阴母一号，桂枝汤主之。',
            correction: '第三天应为「太阴母二号（母乙）」，方用四逆汤。',
            evidence: ['P112 母字号分组定律', 'P131 亥猪太阴病附表未日行 = 母二号', 'P085 例二第一天同文串抄'],
            adopted: true
        }
    ];

    /**
     * 病传推算。
     *
     * @param {string} nianmingGanZhi 年命干支，如 '乙亥'
     * @param {string} dayGanZhi 得病日干支，如 '甲子'
     * @param {'male'|'female'} gender 性别（男逆传 / 女顺传）
     * @param {{days?:number}} [options] days 默认 6
     * @returns {object|null}
     */
    function bingChuan(nianmingGanZhi, dayGanZhi, gender, options) {
        const core = getCore();
        const days = (options && options.days) || 6;
        if (!nianmingGanZhi || nianmingGanZhi.length < 2) return null;
        if (!dayGanZhi || dayGanZhi.length < 2) return null;

        const base = core.calculate(nianmingGanZhi, dayGanZhi, gender);
        const nianmingZhi = nianmingGanZhi[1];
        const dayGan = dayGanZhi[0];
        const dayZhi = dayGanZhi[1];

        // 第一天：司天宫上的天盘干支
        const pos = core.getDipanPosition(base.siTian);
        const firstZhi = base.tian1[pos];
        const firstGan = base.tian2[pos];

        // 男逆女顺：地支与天干同步进退
        const isMale = gender !== 'female';
        const dir = isMale ? -1 : 1;
        const direction = isMale ? '逆传' : '顺传';

        const seq = [];
        for (let i = 0; i < days; i++) {
            const zhi = DIZHI[((DIZHI.indexOf(firstZhi) + dir * i) % 12 + 12) % 12];
            const gan = TIANGAN[((TIANGAN.indexOf(firstGan) + dir * i) % 10 + 10) % 10];
            const jing = LIUJING_BY_ZHI[zhi];
            const zu = ZU_JING[jing];

            // 逐日取号口径：第 1 日字号取「得病日地支」，第 2 日起取当日地支
            const yaoHaoDayZhi = i === 0 ? dayZhi : zhi;

            // 药号：复用主线药号格式化（六经 + 当日天干 + 当日地支/上见）
            // 传变日（第 2 日起）跳过太阳痉/湿/喝三特例：那三者是**得病日**的特例，
            // 依据 P085 例二第四天「戌病…廉字号，庚药」（若按喝症取号会得「喝甲」）。
            const yaohao = core.formatYaohao(
                jing ? jing + '经' : '',
                gan,
                yaoHaoDayZhi,
                zhi,        // 上见地支即当日地支（六气自洽）
                zhi,        // 司天即当日地支
                { skipTaiyangSpecials: i > 0 }
            );

            seq.push({
                day: i + 1,
                ganZhi: gan + zhi,
                gan: gan,
                zhi: zhi,
                jing: jing,
                jingFull: jing ? jing + '经' : null,
                zuJing: zu ? zu.jing : null,
                fu: zu ? zu.fu : null,
                yaoHaoDayZhi: yaoHaoDayZhi,
                yaohao: yaohao,
                note: (isMale ? '男逆传' : '女顺传') + `第 ${i + 1} 日`
            });
        }

        return {
            nianmingGanZhi: nianmingGanZhi,
            dayGanZhi: dayGanZhi,
            gender: isMale ? 'male' : 'female',
            direction: direction,
            siTian: base.siTian,
            siDi: base.siDi,
            siRen: base.siRen,
            luoGong: firstGan + firstZhi,
            luoGongDisease: base.disease,
            luoGongYaohao: base.yaohao,
            sequence: seq,
            knownIssues: KNOWN_ISSUES,
            resolvedBookErrors: RESOLVED_BOOK_ERRORS
        };
    }

        return {
            TIANGAN,
            DIZHI,
            LIUJING_BY_ZHI,
            ZU_JING,
            VERSES,
            KNOWN_ISSUES,
            RESOLVED_BOOK_ERRORS,
            bingChuan
        };
});
