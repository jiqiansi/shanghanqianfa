/**
 * static/js/algorithms/dingbu_wuYunShouBing.js
 *
 * 《伤寒钤法》丁部三 · 五运受病起例（杂病）
 *
 * 纯函数模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据（P147–P148 逐字）──
 *
 * 起例歌（P147）：
 *   甲己化土未为期；乙庚金运酉中知；丙辛水运从子上；
 *   丁壬木运卯中随；戊癸火运元居午；五运皆同旺处推；
 *   丑命生人子日病；顺数见午少阴居。
 *
 * P147：
 *   「司天、在泉、中运分别为天、地、人，所以得病日五运旺处即是人位。
 *     从此处起本命（得病日地支），所得地支代表受病经脉。」
 *
 * 例一（P147）：巳蛇命人，丙子日得病。
 *   丙辛合化水运 → 旺支子；将本命巳加载到子位上，顺行到得病日地支位置，
 *   司天位上见巳 → 巳亥为厥阴肝经（《辅行诀》小泻肝汤主之）。
 *   再以得病日干起五虎遁：丙辛起庚寅，将庚加载到寅上，顺行到巳宫，见天干癸。
 *
 * 例二（P148）：乙丑命人，甲子日病。
 *   甲己化土未为期 → 旺支未；丑加未上，顺数到司天子位，见午 → 子午少阴君火证。
 *   得病日干甲，甲己起丙寅，将丙加载到寅上，顺行到午位，得庚。
 *   庚属大肠燥金，午为少阴君火，金火相克，宜泻苦补辛；泻苦则泻心，补辛则补肺。
 *
 * ── 实现要点 ──
 *   第 3 步「顺数到得病日地支位置」与主线三司算法无关：
 *   本算法**不用**司地/司人，直接把「五运旺支」当人位，属独立起例。
 *
 * ❗书中未明确 / 归纳成分（已在返回值中以 inferred / needsConfirmation 标注）：
 *   1. 「从此处起本命（得病日地支）」括注与两个例子矛盾 ——
 *      例一用年命巳、例二用年命丑，均为**年命地支**。本模块按例子实现（用年命地支），
 *      并把该矛盾如实标注。
 *   2. 补泻：书中只给了「天干五行被地支五行所克」一例（庚金被午火克 → 泻苦补辛）。
 *      其余四类生克关系（比和 / 我生 / 生我 / 我克）书中未写。
 *      本模块对未写的关系返回 buxie=null 并标 needsConfirmation，
 *      仅对「克我」按例子给出（并标 inferred=true）。
 *   3. 五味配属（酸木/苦火/甘土/辛金/咸水）取自运气学通例，书中未列此表。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.wuYunShouBing = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

    /** 得病日天干 → 五运 → 旺支（P147 起例歌） */
    const WANG_ZHI_BY_YUN = { '土': '未', '金': '酉', '水': '子', '木': '卯', '火': '午' };
    const YUN_BY_GAN = {
        '甲': '土', '己': '土', '乙': '金', '庚': '金',
        '丙': '水', '辛': '水', '丁': '木', '壬': '木',
        '戊': '火', '癸': '火'
    };

    /** 地支六气 → 六经 */
    const LIUJING_BY_ZHI = {
        '子': '少阴', '午': '少阴', '丑': '太阴', '未': '太阴',
        '寅': '少阳', '申': '少阳', '卯': '阳明', '酉': '阳明',
        '辰': '太阳', '戌': '太阳', '巳': '厥阴', '亥': '厥阴'
    };

    /** 天干五行 / 地支五行 */
    const GAN_WUXING = {
        '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
        '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
    };
    // 地支五行：按六气所属（子午少阴君火、丑未太阴湿土、寅申少阳相火、
    // 卯酉阳明燥金、辰戌太阳寒水、巳亥厥阴风木）
    const ZHI_WUXING = {
        '子': '火', '午': '火',
        '丑': '土', '未': '土',
        '寅': '火', '申': '火',
        '卯': '金', '酉': '金',
        '辰': '水', '戌': '水',
        '巳': '木', '亥': '木'
    };

    /** 五行 → 五味（运气学通例，书中未列此表，标注 inferred） */
    const WU_WEI = { '木': '酸', '火': '苦', '土': '甘', '金': '辛', '水': '咸' };
    /** 五味 → 五脏 */
    const WEI_ORGAN = { '酸': '肝', '苦': '心', '甘': '脾', '辛': '肺', '咸': '肾' };

    const SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' }; // 我生
    const KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };     // 我克

    /** 五虎遁：年（日）干 → 寅宫所起之干 */
    const WU_HU_DUN = {
        '甲': '丙', '己': '丙',
        '乙': '戊', '庚': '戊',
        '丙': '庚', '辛': '庚',
        '丁': '壬', '壬': '壬',
        '戊': '甲', '癸': '甲'
    };

    const VERSES = {
        qiLiGe: '甲己化土未为期；乙庚金运酉中知；丙辛水运从子上；' +
                '丁壬木运卯中随；戊癸火运元居午；五运皆同旺处推；' +
                '丑命生人子日病；顺数见午少阴居。',
        rule: '得病日五运旺处即是人位。从此处起本命，所得地支代表受病经脉。',
        tianGan: '再以得病日为主，用年上起月法（五虎遁）推出天干，加载到寅上，顺行到受病地支宫位。'
    };

    /** 判断两个五行之间的关系（以「干」为主体） */
    function wuxingRelation(ganWuXing, zhiWuXing) {
        if (ganWuXing === zhiWuXing) return '比和';
        if (SHENG[ganWuXing] === zhiWuXing) return '我生（干生支）';
        if (SHENG[zhiWuXing] === ganWuXing) return '生我（支生干）';
        if (KE[ganWuXing] === zhiWuXing) return '我克（干克支）';
        if (KE[zhiWuXing] === ganWuXing) return '克我（支克干）';
        return '未知';
    }

    /** 克「我」者（用于「抑胜」取味） */
    function keMe(w) {
        return Object.keys(KE).find(k => KE[k] === w) || null;
    }

    /**
     * 补泻规则（统一规则 R + 一处置换读法）。
     *
     * ── ★ 统一规则 R（默认）──
     * 由底本 P148 例二 + P149「客主加临六气病证补泻法」36 格归纳（对外部检索亦获佐证）：
     *
     *   ① 定「旺者」W：相克则**克者**旺；相生则**受生者**旺；比和则**同气俱旺**。
     *   ② **泻 ＝ W 之脏本味**（`WU_WEI[W]`）
     *   ③ **补/益/助 ＝ W 所胜之脏本味**（`WU_WEI[KE[W]]`）
     *
     * 校验：底本 P148 例二「庚（金）受午（火）克 → 宜泻苦补辛；泻苦则泻心，补辛则补肺」
     *   —— 克我 → 旺者＝火；泻＝火之味＝**苦** ✓；补＝火所胜（金）之味＝**辛** ✓，逐字吻合。
     * 在 P149 表上拟合：泻 27/31 格、补 27/35 格吻合（其余格底本表自身用词不统一）。
     *
     * ── 关键：底本的「五味」是**脏腑的代号**，不是投药之味 ──
     * 底本 P149 自注：「泻苦即是清心，用牛黄清心丸……益辛，就是多吃一些益肺的食物」，
     * 依《素问·宣明五气》「五味所入：酸入肝、辛入肺、苦入心、咸入肾、甘入脾」，
     * 把五味当作脏腑的解码符号。故「补辛则补肺」＝补（辛所入的）肺，
     * 与《辅行诀》《素问·藏气法时论》「肺用酸补、辛泻」**不属同一体系**，并非抄错。
     * 另一旁证：底本表内「补」「泻」都用本脏本味（泻甘＝泻脾、补甘＝补脾），
     * 若「味」是投药之味则补泻无法区分 —— 只有当作脏腑代号才自洽。
     *
     * ── 助词语义（由底本自身异文互证）──
     *   {泻, 制, 下} ≡ 泻　　{补, 益, 助} ≡ 补
     *   词频统计：泻 32、补 17、益 16、助 3、制 2。
     *   「泻X / 补Y」中 X/Y 何时是五味、何时是脏腑**无语境规律**，
     *   二者是同一所指的两种写法（36 格 70 个记号中五味 51、脏腑 19），可同格混用
     *   （如二之气·丑未之纪「补肺泻辛」两记号同指金）。
     *
     * ── 备选：运气学法（yungi）──
     * 《三因极一病证方论》卷五各气治法一律「抑其运气，扶其不胜」，且：
     *   辰戌「甘温以平水，酸苦以补火」 → 平水用土味、补火用火味
     *   卯酉「咸寒以抑火，辛甘以助金」 → 抑火用水味、助金用金味
     *   丑未「酸以平其上」/ 子午「咸以平其上」/ 巳亥「辛凉平其上，咸寒调其下」
     * 即：泻/平/抑**胜气**用「克胜气者」之味。按此读法底本例应作「泻**咸**补辛」
     * （补的一侧与规则 R 相同，仅泻的一侧不同）。
     *
     * @see docs/OPEN_QUESTIONS.md Q4 / Q13
     */
    const BUXIE_POLICY = {
        R: '统一规则 R（默认）：旺者本味为泻、旺者所胜之味为补（P148 例二逐字吻合，P149 表拟合 27/31）',
        yungi: '运气学法（备选）：泻/平胜气用「克胜气者」之味、补不胜用其本味（据《三因方》卷五各气治法）'
    };

    /**
     * 求补泻建议。
     * @param {string} ganWuXing 天干五行
     * @param {string} zhiWuXing 地支五行
     * @param {'R'|'yungi'} [policy] 默认 R
     */
    function buXieAdvice(ganWuXing, zhiWuXing, policy) {
        const mode = policy === 'yungi' ? 'yungi' : 'R';
        const relation = wuxingRelation(ganWuXing, zhiWuXing);

        // ① 定旺者 W
        let wang = null, basis = '', confidence = 'medium';
        if (relation === '比和') {
            wang = ganWuXing;
            basis = '比和（同气俱旺）：泻本脏之味、补其所胜之味；底本 P149 表 6 个同气格中 5 格吻合';
            confidence = 'high';
        } else if (relation === '克我（支克干）') {
            wang = zhiWuXing;
            basis = '相克则克者旺：支克干 → 支为旺者。P148 例二（庚金受午火克 → 泻苦补辛）逐字验证';
            confidence = 'high';
        } else if (relation === '我克（干克支）') {
            wang = ganWuXing;
            basis = '相克则克者旺：干克支 → 干为旺者；与 P148 例二同类，角色对调（底本无此例）';
        } else if (relation === '我生（干生支）') {
            wang = zhiWuXing;
            basis = '相生则受生者旺：干生支 → 支为旺者（由 P149 表「客生主/主生客」各 5 格归纳，4–5 格吻合）';
        } else if (relation === '生我（支生干）') {
            wang = ganWuXing;
            basis = '相生则受生者旺：支生干 → 干为旺者（由 P149 表「客生主/主生客」各 5 格归纳，4–5 格吻合）';
        } else {
            return {
                policy: mode, relation: relation, wang: null,
                xie: null, bu: null, text: null, detail: null,
                basis: '生克关系未知，无法定旺者', confidence: 'low', needsConfirmation: true
            };
        }

        const buWuXing = KE[wang];                       // 旺者所胜
        const xieWei = WU_WEI[wang];
        const buWei = mode === 'yungi' ? WU_WEI[buWuXing] : WU_WEI[buWuXing];
        // 规则 R 与运气学法在「补」侧相同，仅「泻」侧不同
        const xieWeiUsed = mode === 'yungi' ? WU_WEI[keMe(wang)] : xieWei;

        return {
            policy: mode,
            relation: relation,
            wang: wang,
            wangOrgan: WEI_ORGAN[WU_WEI[wang]],
            buWuXing: buWuXing,
            xie: xieWeiUsed,
            bu: buWei,
            xieOrgan: WEI_ORGAN[xieWeiUsed],
            buOrgan: WEI_ORGAN[buWei],
            text: `宜泻${xieWeiUsed}补${buWei}`,
            detail: `泻${xieWeiUsed}则泻${WEI_ORGAN[xieWeiUsed]}，补${buWei}则补${WEI_ORGAN[buWei]}`,
            basis: basis + '；底本「五味」为脏腑代号（依《素问·宣明五气》五味所入），非投药之味'
                + (mode === 'yungi' ? '；泻味改取「克旺者」之味，据《三因方》卷五各气治法' : ''),
            confidence: confidence,
            needsConfirmation: confidence !== 'high'
        };
    }

    /**
     * 五运受病起例（杂病）。
     *
     * @param {string} nianmingZhi 年命地支（属相）
     * @param {string} dayGanZhi 得病日干支，如 '丙子'
     * @returns {object|null}
     */
    function wuYunShouBing(nianmingZhi, dayGanZhi) {
        if (!nianmingZhi || !dayGanZhi || dayGanZhi.length < 2) return null;
        const dayGan = dayGanZhi[0];
        const dayZhi = dayGanZhi[1];
        const nmIdx = DIZHI.indexOf(nianmingZhi);
        if (nmIdx === -1 || DIZHI.indexOf(dayZhi) === -1 || TIANGAN.indexOf(dayGan) === -1) return null;

        // 第 1 步：得病日天干 → 五运 → 旺支（人位）
        const yun = YUN_BY_GAN[dayGan];
        const wangZhi = WANG_ZHI_BY_YUN[yun];

        // 第 2 步：自旺支宫起放年命地支，顺行铺 12 宫
        const pan = {};
        const startIdx = DIZHI.indexOf(wangZhi);
        for (let i = 0; i < 12; i++) {
            pan[DIZHI[(startIdx + i) % 12]] = DIZHI[(nmIdx + i) % 12];
        }

        // 第 3 步：读得病日地支所在宫上的（年命）地支 → 受病经脉
        const shouBingZhi = pan[dayZhi];
        const jing = LIUJING_BY_ZHI[shouBingZhi] || null;

        // 第 4 步：得病日干起五虎遁于寅宫，顺行到受病地支宫，得天干
        const yinGan = WU_HU_DUN[dayGan];
        const ganSteps = (DIZHI.indexOf(shouBingZhi) - DIZHI.indexOf('寅') + 12) % 12;
        const shouBingGan = TIANGAN[(TIANGAN.indexOf(yinGan) + ganSteps) % 10];

        // 第 5 步：天干五行 vs 地支五行 → 生克与补泻（两套读法，默认底本字面法）
        const ganWuXing = GAN_WUXING[shouBingGan];
        const zhiWuXing = ZHI_WUXING[shouBingZhi];
        const relation = wuxingRelation(ganWuXing, zhiWuXing);
        const buxie = buXieAdvice(ganWuXing, zhiWuXing, 'benwei');
        const buxieYunQi = buXieAdvice(ganWuXing, zhiWuXing, 'yungi');
        // 两读法若一致（补相同、泻相同），就不再并列展示
        const buxieSame = buxie.xie === buxieYunQi.xie && buxie.bu === buxieYunQi.bu;

        return {
            // 输入
            nianmingZhi: nianmingZhi,
            dayGanZhi: dayGanZhi,
            dayGan: dayGan,
            dayZhi: dayZhi,
            // 第 1 步
            yun: yun,
            wangZhi: wangZhi,
            // 第 2 步
            tianPan: pan,
            // 第 3 步
            shouBingZhi: shouBingZhi,
            jing: jing,
            // 第 4 步
            yinGan: yinGan,
            shouBingGan: shouBingGan,
            // 第 5 步
            ganWuXing: ganWuXing,
            zhiWuXing: zhiWuXing,
            relation: relation,
            buxie: buxie,
            buxieYunQi: buxieSame ? null : buxieYunQi,
            buxieSame: buxieSame,
            buxiePolicy: BUXIE_POLICY,
            // 存疑
            needsConfirmation: [
                'P147「从此处起本命（得病日地支）」的括注与例一/例二矛盾；' +
                '两例均用**年命地支**，本实现从例。',
                '五运受病与六气受病如何取舍、如何合用，书中只说「可以结合但不能混淆」。',
                '补泻规则底本只给了「克我」一例；其余四类关系按「抑胜扶不胜」外推，' +
                '见 buxie.basis / buxie.confidence。'
            ]
        };
    }

    return {
        TIANGAN,
        DIZHI,
        WANG_ZHI_BY_YUN,
        YUN_BY_GAN,
        GAN_WUXING,
        ZHI_WUXING,
        WU_WEI,
        WEI_ORGAN,
        WU_HU_DUN,
        VERSES,
        BUXIE_POLICY,
        wuxingRelation,
        buXieAdvice,
        wuYunShouBing
    };
});
