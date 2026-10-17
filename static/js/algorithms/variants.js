/**
 * static/js/algorithms/variants.js
 *
 * 异文登记表（Textual Variants Register）
 *
 * 把本项目在实现过程中遇到并核实的**全部异文与存疑**集中登记，
 * 供「异文对照」盘并存展示。原则：
 *   · 不取一弃一 —— 各说并列，标明出处与采纳哪一说、为何采纳；
 *   · 每条都带来源（底本页码 / 原书传本 / 外部古籍 / 检索结论）；
 *   · 属于「原书各传本之间」的差异标 kind='传本异文'，
 *     属于「底本抄刻讹误」的标 kind='底本讹误'，
 *     属于「书中未写明」的标 kind='书中未明确'。
 *
 * 纯数据模块：无 DOM 依赖、无全局副作用。
 */

(function (root, factory) {
    'use strict';
    const api = factory();
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof window !== 'undefined') {
        window.ShanghanAlgorithms = window.ShanghanAlgorithms || {};
        window.ShanghanAlgorithms.variants = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    /** 出处常量 */
    const SRC = {
        diben: '底本《伤寒钤法医算体系》(1.html)',
        S1: '《重編傷寒必用運氣全書》明正德八年熊氏厚德堂刊本（識典古籍 NA08333）',
        S2: '《普濟方》卷一百二十四 四庫全書本（維基文庫）',
        S3: '《傷寒鈐法》元·馬宗素（中醫笈成）',
        S4: '《新增素問運氣圖括定局立成》熊宗立',
        S5: '《三因極一病證方論》宋·陳無擇',
        BSS: '《卜筮全书》明·姚际隆 卷十四',
        FJH: '方剂汇 fane8.com',
        DZG: '殆知阁《三因极一病证方论》全文',
        DAYI: '中国医药信息查询平台 dayi.org.cn',
        YPK39: '39健康网药品通'
    };

    /**
     * @typedef {Object} Variant
     * @property {string} id
     * @property {string} category  分类：痉湿喝 / 客主加临 / 方剂 / 药号 / 病传 / 两感 / 欲解时 / 三丘五墓 / 其他
     * @property {'传本异文'|'底本讹误'|'书中未明确'} kind
     * @property {string} topic     议题
     * @property {Array<{text:string, source:string}>} readings 各说
     * @property {string} adopted   本项目采纳
     * @property {string} reason    理由
     * @property {boolean} switchable 是否提供开关
     */

    /** @type {Variant[]} */
    const VARIANTS = [
        // ============ 痉湿喝三系传本异文 ============
        {
            id: 'jsh-jing',
            category: '痉湿喝',
            kind: '传本异文',
            topic: '痉证的起例（上见何支为痉）',
            readings: [
                { text: '卯日见辰 → 痉', source: SRC.S1 + '；' + SRC.S3 + '；' + SRC.diben + ' 卷十' },
                { text: '痙亥（亥为痉）', source: SRC.S2 + ' 归号歌' },
                { text: '巳 → 痓', source: SRC.S4 + ' 附录' }
            ],
            adopted: '卯日见辰 → 痉（第一系）',
            reason: '底本卷十采第一系，且第一系有 S1/S3 两个独立传本支持；另两系各仅一见。',
            switchable: false
        },
        {
            id: 'jsh-shi',
            category: '痉湿喝',
            kind: '传本异文',
            topic: '湿证的起例（上见何支为湿）',
            readings: [
                { text: '卯日见戌 → 湿', source: SRC.S1 + '；' + SRC.S3 + '；' + SRC.diben + ' 卷十' },
                { text: '濕未（未为湿）', source: SRC.S2 + ' 归号歌' },
                { text: '未 → 湿', source: SRC.S4 + ' 附录' }
            ],
            adopted: '卯日见戌 → 湿（第一系）',
            reason: '同痉证；且第二、三系在「未」上一致而第一系不同，属真正的传本分歧。',
            switchable: false
        },
        {
            id: 'jsh-he',
            category: '痉湿喝',
            kind: '传本异文',
            topic: '暍（喝）证的起例',
            readings: [
                { text: '戌日 + 天盘天干为庚/辛/壬 → 喝', source: SRC.S1 + '；' + SRC.S3 + '；' + SRC.diben + ' 卷十' },
                { text: '暍卯（卯为暍）', source: SRC.S2 + ' 归号歌' },
                { text: '亥 → 暍', source: SRC.S4 + ' 附录' }
            ],
            adopted: '戌日 + 庚/辛/壬 → 喝（第一系）',
            reason: '底本卷十采第一系，有 S1/S3 支持；且第一系有 P071 明文的天干归并规则（庚为甲一、辛为乙二、壬为丙三）。',
            switchable: false
        },
        {
            id: 'jsh-he-xin',
            category: '痉湿喝',
            kind: '底本讹误',
            topic: '喝症定律包含「辛」干，但穷举不可达',
            readings: [
                { text: '「戌日……天干为庚或者辛、壬三个天干为喝症」（含辛）', source: SRC.diben + ' P068' },
                { text: '穷举 12 属相 × 60 甲子：戌日太阳病可达天盘天干恒为阳干 {甲,丙,戊,庚,壬}，辛不可达', source: '本项目穷举验证' }
            ],
            adopted: '保留「辛」于定律文字，但实现上辛永不触发',
            reason: '属底本定律与实际可达集合不符，非取号错误；实现照定律写，穷举可证其不触发。',
            switchable: false
        },
        {
            id: 'jsh-layers',
            category: '痉湿喝',
            kind: '书中未明确',
            topic: '痉/湿/暍与下太阳坎字号、中太阳廉字号的关系',
            readings: [
                { text: 'P111 与四张太阳病附表：卯日 → 下太阳坎字号；戌日 → 中太阳廉字号', source: SRC.diben + ' P111/P116/P118/P120/P123' },
                { text: '卷十：卯日见辰 → 痉、卯日见戌 → 湿；戌日 + 庚辛壬 → 喝', source: SRC.diben + ' 卷十' },
                { text: '★ 原书传本为「两层并存」：字号层归坎/廉（选药），附证层另有痉/湿/暍，明标「附」、不计入正传 211 条阳证阴证之数', source: SRC.S1 + '；' + SRC.S2 }
            ],
            adopted: '两层并存，同时显示（主药号走字号层；痉/湿/暍作附证层并列）',
            reason: '原书明文确立两层模型，且可解释底本 P111 与卷十为何不矛盾；依项目所有者决定，两层不取一、同时展示。',
            switchable: false
        },

        // ============ 药号归并 ============
        {
            id: 'yaohao-po',
            category: '药号',
            kind: '书中未明确',
            topic: '破字号（六证）的天干归并',
            readings: [
                { text: '「假如破字號下六證，亦依上太陽月字號下所退」→ 庚辛归戊、壬癸归己', source: SRC.S1 + ' 卷六；' + SRC.S2 },
                { text: '卷六用药歌注自称「庚第七，所以用破字號下第七號藥」', source: SRC.S1 + '（内证：六证字号出现第七號）' }
            ],
            adopted: '庚辛归戊、壬癸归己',
            reason: '原书明文 + 双传本一致 + 内证自洽。',
            switchable: false
        },
        {
            id: 'yaohao-kan',
            category: '药号',
            kind: '书中未明确',
            topic: '坎字号（九证）的天干归并',
            readings: [
                { text: '「坎字號下九證，癸字只納壬」', source: SRC.S1 + '；' + SRC.S2 },
                { text: '底本 P064 厥阴坤字号九证同例「癸归壬」', source: SRC.diben }
            ],
            adopted: '癸归壬',
            reason: '原书明文 + 底本同例；且坎字号穷举可达天干为 {甲,丙,戊,庚,壬}，本不触癸。',
            switchable: false
        },
        {
            id: 'yaohao-shi-jing',
            category: '药号',
            kind: '书中未明确',
            topic: '湿字号（六证）、痉字号（五证）的天干归并',
            readings: [
                { text: '底本与原书均**无**逐字明文（破、坎有明文）', source: '外部检索结论（高置信的「未检索到」）' },
                { text: '湿字号按破字号体例外推：庚辛归戊、壬癸归己', source: '本项目外推' },
                { text: '痉字号：原书证数只有 10/9/6/5/4/3，五证仅痉一例、无同类先例，按可达的 5 个阳干与 5 证一一对应外推（甲→甲 丙→乙 戊→丙 庚→丁 壬→戊）', source: '本项目外推（低置信）' }
            ],
            adopted: '湿同破体例；痉按 5 阳干对 5 证',
            reason: '体例外推，均已标 confidence；可用 ShanghanCore.setYaohaoMergePolicy(\'strict\') 关闭。',
            switchable: true
        },
        {
            id: 'yaohao-mu',
            category: '药号',
            kind: '书中未明确',
            topic: '太阴母字号（三证）的天干归并',
            readings: [
                { text: '主线三司按 P056「得病日地支分组」：丑寅卯辰→母甲、巳午未申→母乙、酉戌亥子→母丙', source: SRC.diben + ' P056/P131' },
                { text: '病传用「天干定数循环归证」：（干定数−1）mod 3 + 1，癸(10)→母甲', source: SRC.S1 + ' 卷五「男逆傳經用藥例」；' + SRC.diben + ' P084' },
                { text: '原书母字号归并注文残缺：「假如母字號下三證，丑寅二字不合，巳酉丑爲號」，无法据以判定', source: SRC.S1 + ' 卷六；' + SRC.S2 }
            ],
            adopted: '主线用分组、病传用循环，两者是不同手续（均已实现，无开关）',
            reason: '底本 P084 与原书卷五在病传上一致作母甲，故病传锁定循环归证；主线仍按 P056 分组。',
            switchable: false
        },

        // ============ 客主加临 ============
        {
            id: 'kezhu-liuqi',
            category: '客主加临',
            kind: '传本异文',
            topic: '六之气·子午之纪 的客气名',
            readings: [
                { text: '阳明燥金｜客来助生｜益苦泻咸', source: SRC.diben + ' P149' },
                { text: '太阳寒水｜客来助生｜益苦泻咸', source: SRC.diben + ' P086（同表异文）' }
            ],
            adopted: 'P149「阳明燥金」',
            reason: '六之气＝在泉，子午之纪（少阴君火司天）在泉必为阳明燥金；' +
                    'P086 自己在初之气已作太阳寒水，六之气再作即与客气推移重复；' +
                    '且客气机械推导与 P149 全表 36/36 命中。',
            switchable: false
        },
        {
            id: 'kezhu-header',
            category: '客主加临',
            kind: '书中未明确',
            topic: 'P149 表的表头跨列',
            readings: [
                { text: '主气 2 列（步名 + 气名）+ 客气 6 列（六纪）；列 2 表头文字原作「客气」但内容为主气气名', source: SRC.diben + ' P086 原始 <table> 标记（全书唯一保留 rowspan/colspan 处）' },
                { text: '扁平 OCR 作「主气 | 客气 | 子午之纪 | …」', source: SRC.diben + ' P149' }
            ],
            adopted: '主气 2 列 + 客气（六纪）6 列',
            reason: 'P086 原始标记明确：<th rowspan="2">主气</th><th rowspan="2">客气</th>…<th colspan="6">六纪</th>。',
            switchable: false
        },
        {
            id: 'kezhu-buxie',
            category: '客主加临',
            kind: '书中未明确',
            topic: 'P149 补泻短语的用词体系',
            readings: [
                { text: '「泻苦即是清心……益辛，就是多吃一些益肺的食物」——底本把五味当**脏腑代号**（依《素问·宣明五气》五味所入）', source: SRC.diben + ' P149 自注' },
                { text: '《辅行诀》《素问·藏气法时论》《至真要大论》三处经典一致作「肺用酸补、辛泻」', source: '外部核实（《辅行诀》三源逐字一致）' },
                { text: '助词闭环：{泻,制,下} ≡ 泻；{补,益,助} ≡ 补（词频 泻32/补17/益16/助3/制2）', source: '底本自身异文互证' }
            ],
            adopted: '统一规则 R：旺者本味为泻、旺者所胜之味为补（备选 yungi 运气学法）',
            reason: '规则 R 使 P148 例二逐字吻合，且在 P149 表上拟合 泻 27/31、补 27/35；' +
                    '底本与《辅行诀》不属同一体系，非抄错。',
            switchable: false
        },

        // ============ 方剂 ============
        {
            id: 'fangji-jingshun',
            category: '方剂',
            kind: '传本异文',
            topic: '静顺汤 附子/牛膝 剂量',
            readings: [
                { text: '各三分', source: SRC.DZG + '；中医大辞典；云端中医；' + SRC.DAYI },
                { text: '各二分', source: SRC.FJH },
                { text: '（折算等量）', source: '《东医宝鉴》引《三因》' }
            ],
            adopted: '各三分',
            reason: '三家独立全文 + dayi.org.cn 一致作三分；方剂汇本作二分且无其他来源支持。',
            switchable: false
        },
        {
            id: 'fangji-huangqi',
            category: '方剂',
            kind: '传本异文',
            topic: '黄芪茯神汤 的方名',
            readings: [
                { text: '黄芪茯神**明理**汤', source: SRC.diben + ' P142（底本名）' },
                { text: '黄芪茯神汤', source: SRC.S5 + ' 通行本；' + SRC.FJH + '；科普中国；《东医宝鉴》' },
                { text: '黄𦰘茯苓汤（「𦰘」为「芪」异体）', source: SRC.S5 + ' 四库本' },
                { text: '黄芪伏神汤（「伏」为「茯」之讹）', source: '識典古籍 NA07844 影本' }
            ],
            adopted: '黄芪茯神汤（底本名保留在 nameInSource）',
            reason: '「明理」为衍文：殆知阁全文「明理」仅 1 见且与本方无关；四家来源并作「黄芪茯神汤」。',
            switchable: false
        },
        {
            id: 'fangji-lingzhu',
            category: '方剂',
            kind: '传本异文',
            topic: '苓术汤 的方名（底本作「苍术汤」）',
            readings: [
                { text: '苍术汤', source: SRC.diben + ' P142（底本名）' },
                { text: '苓术汤', source: SRC.DZG + '；' + SRC.FJH + '（通行本）' },
                { text: '芩术汤（「芩」为「苓」之讹）', source: '另一影本 OCR' }
            ],
            adopted: '苓术汤（底本名保留在 nameInSource）',
            reason: '方中实无苍术（白茯苓、厚朴、白术、青皮、干姜、半夏、草果、甘草），' +
                    '通行本作苓术汤。注意《三因》卷二另有同名异方「苓术汤」（治冒暑遭雨），勿混。',
            switchable: false
        },
        {
            id: 'fangji-chuanlian',
            category: '方剂',
            kind: '传本异文',
            topic: '川连茯苓汤 半夏/黄芩/炙甘草 剂量',
            readings: [
                { text: '各一分', source: SRC.DZG + '；' + SRC.FJH + '（古籍三家）' },
                { text: '各一钱，且把姜七片枣三枚写入组成', source: SRC.DAYI }
            ],
            adopted: '各一分',
            reason: '古籍全文三家一致；dayi 为现代改写。',
            switchable: false
        },
        {
            id: 'fangji-ziwan',
            category: '方剂',
            kind: '传本异文',
            topic: '紫菀汤 中的「白芷」与「白芍」',
            readings: [
                { text: '白芷', source: SRC.DZG + '；' + SRC.FJH + '；' + SRC.DAYI },
                { text: '白芍', source: '《三因司天方》系统（《上海中医药杂志》2017;51(9) 有专文讨论）' }
            ],
            adopted: '白芷',
            reason: '《三因方》原书三家一致作白芷；《三因司天方》属后世整理本的改动。',
            switchable: false
        },
        {
            id: 'fangji-beihua',
            category: '方剂',
            kind: '传本异文',
            topic: '备化汤 中的「熟地黄」与「干地黄」',
            readings: [
                { text: '熟地黄', source: SRC.DZG + '；' + SRC.FJH },
                { text: '干地黄', source: '另一版本系统（有专文讨论）' }
            ],
            adopted: '熟地黄',
            reason: '两存；本项目采多数全文所据的熟地黄。',
            switchable: false
        },
        {
            id: 'fangji-fuhe',
            category: '方剂',
            kind: '底本讹误',
            topic: '敷和汤 的「巳亥」与「枣子」',
            readings: [
                { text: '巳亥之岁……枣子', source: SRC.DZG + '；' + SRC.FJH },
                { text: '「巳亥」讹作「己亥」；「枣子」作「枣肉」', source: '四库本 / NA07844 / 識典单条页 / ' + SRC.YPK39 },
                { text: '「枣子」被现代论文读作「酸枣仁」', source: '北中医论文（现代诠释）' }
            ],
            adopted: '巳亥；枣子',
            reason: '「己亥」为形近讹字（十二支无「己」）；「枣子」从原书。「酸枣仁」属现代诠释，不取。',
            switchable: false
        },
        {
            id: 'fangji-shengming',
            category: '方剂',
            kind: '传本异文',
            topic: '升明汤 中的「蔷蘼」',
            readings: [
                { text: '蔷蘼', source: SRC.DZG + '；中医大辞典；云端中医；四库本（一致）' },
                { text: '墙蘼 / 蔷靡 / 蔷薇（异写）', source: '现代转述中的异写' }
            ],
            adopted: '蔷蘼',
            reason: '古籍三家 + 四库本一致作蔷蘼，无异写古本依据。',
            switchable: false
        },

        // ============ 病传 ============
        {
            id: 'bingchuan-day3',
            category: '病传',
            kind: '书中未明确',
            topic: '病传太阴母字号的取号法（第三天）',
            readings: [
                { text: '主线三司按 P056「得病日地支分组」：未属巳午未申 → 母乙（四逆汤）；P131 亥猪太阴病附表未日行亦作母二号', source: SRC.diben + ' P056/P131' },
                { text: '病传按「天干定数循环归证」：癸(10) → （10−1) mod 3 + 1 = 1 → 母甲（桂枝汤）', source: SRC.diben + ' P084；' + SRC.S1 + ' 卷五「男逆傳經用藥例」原文作桂枝汤' },
                { text: '原书记法写作「母字號第□證癸字號下藥桂枝湯主之」', source: SRC.S1 + ' 卷五' }
            ],
            adopted: '病传锁定「天干定数循环归证」（无开关）；主线仍按 P056 分组',
            reason: '底本 P084 与原书卷五**双重一致**作桂枝汤（＝母甲）；' +
                    '两者是不同手续。修正后两例回归 12/12（原为 11/12）。',
            switchable: false
        },
        {
            id: 'bingchuan-day1',
            category: '病传',
            kind: '传本异文',
            topic: '病传例一第一天的地支',
            readings: [
                { text: '酉（底本 P084 表格作「乙酉亥甲申」，正文作「第一天：酉病」）', source: SRC.diben + ' P084' },
                { text: '子', source: SRC.S1 + ' 卷五（该例第一天支作子）' }
            ],
            adopted: '酉',
            reason: '底本 P084 表格与正文两处均作酉，且六日序列 酉申未午巳辰 恰好走遍六条足经各一次（自洽）；' +
                    '原书作子则序列不自洽，判为原书该处之讹。',
            switchable: false
        },
        {
            id: 'bingchuan-day6',
            category: '病传',
            kind: '传本异文',
            topic: '病传例一第六天的方剂',
            readings: [
                { text: '日字号第七证庚号（「桂枝加附子汤」）', source: SRC.S1 + ' 卷五' },
                { text: '底本 P084 只作「足太阳日字号，第七证庚号治之」，未出方名', source: SRC.diben + ' P084' }
            ],
            adopted: '日庚（药号一致，方名从原书补）',
            reason: '两处的药号（日庚）一致，仅底本省略方名。',
            switchable: false
        },

        // ============ 两感 ============
        {
            id: 'lianggan-zi',
            category: '两感',
            kind: '书中未明确',
            topic: '「子不宜戌」的出处',
            readings: [
                { text: '《伤寒钤法·论两感症歌》：「子不宜戌，丑破酉嫌，寅逢巳是，卯愁未缠，辰最怕午，申忧亥占」', source: SRC.S3 + ' 传本（马宗素）' },
                { text: '底本 P073/P074 只以自注形式出现（「谓之子不宜戌」「寅支遇到巳，为相刑格局」）', source: SRC.diben }
            ],
            adopted: '以《论两感症歌》六组配对为明文判据',
            reason: '六组覆盖十二支，且**底本两例逐条命中**（例一子不宜戌、例二寅逢巳是）。',
            switchable: false
        },
        {
            id: 'lianggan-xing',
            category: '两感',
            kind: '底本讹误',
            topic: '相刑是否为两感判定条件',
            readings: [
                { text: '底本 P074 把例二注为「寅支遇到巳，为相刑格局」', source: SRC.diben },
                { text: '歌诀六组中只有寅巳申属三刑，其余五组（子戌/丑酉/卯未/辰午/申亥）并非相刑', source: '本项目核验' },
                { text: 'P086/P149 的「金木相刑」是运气五行相刑，与此处地支三刑是两套概念', source: SRC.diben }
            ],
            adopted: '相刑**不作为**判定条件，仅独立标记供参考',
            reason: '若相刑是条件，则无法解释其余五组配对；「寅逢巳是」原文亦无「刑」字。',
            switchable: false
        },

        // ============ 欲解时 ============
        {
            id: 'yujieshi-clock',
            category: '欲解时',
            kind: '书中未明确',
            topic: '欲解时的钟点与端点开闭',
            readings: [
                { text: '底本与《伤寒论》只给地支三辰（太阳从巳至未上等），全书无时辰钟点定义', source: SRC.diben + ' P075' },
                { text: '现代通行换算：子时 23:00–01:00 起算，每辰 2 小时', source: '本项目补入（界面已标注「非古书原文」）' },
                { text: '端点开闭与子时跨日的日界处理：**未检索到**专门讨论；三篇相关论文实际按三辰整体含首含尾', source: '外部检索结论' },
                { text: '三阴（太阴亥子丑 / 少阴子丑寅 / 厥阴丑寅卯）重叠于丑时，通行取各自第一时辰归经', source: '外部检索结论' }
            ],
            adopted: '显示地支三辰 + 现代钟点（标注为非古书原文）；不规定端点开闭与日界',
            reason: '底本无定义，现代换算为便利功能，与算法取号无关。',
            switchable: false
        },
        {
            id: 'yujieshi-meaning',
            category: '欲解时',
            kind: '书中未明确',
            topic: '「欲解」的含义',
            readings: [
                { text: '底本 P075 只作「六解时即六经旺时」', source: SRC.diben },
                { text: '成无己「阳气得以复」；尤在泾「阳气充而邪乃解」；柯琴「凡称欲解者，俱指表而言」', source: '《伤寒论》注家' },
                { text: '全国统编《伤寒论讲义》：「尚不能指导临床，当存疑待考」', source: '教材' },
                { text: '顾植山等改称「相关时」——可解亦可加重，非必愈', source: '现代研究' }
            ],
            adopted: '并列展示注家与教材诸说',
            reason: '底本未定义；各家分歧真实存在，不取一弃一。',
            switchable: false
        },

        // ============ 三丘五墓 ============
        {
            id: 'sanqiu-source',
            category: '三丘五墓',
            kind: '传本异文',
            topic: '三丘五墓歌的来源与季节基准',
            readings: [
                { text: '「春丑夏辰秋即未，三冬逢戌是三丘。却与五墓对宫取，病人作福也难留」——逐字见于《卜筮全书》卷十四「神煞歌例·三丘五墓：占病大忌」', source: SRC.BSS + '（卷次/章题/标注/歌诀四项全合）' },
                { text: '底本另加的「伤寒三丘五墓歌」（命前一煞是三丘…）不见于《卜筮全书》，亦未检索到他书出处', source: '外部检索结论' },
                { text: '季节基准：《卜筮全书》占病体系整体以**节气**为准；底本改用**本命支三会局**', source: '外部检索结论' }
            ],
            adopted: '歌诀从《卜筮全书》；季节从底本（本命支三会局）',
            reason: '底本两例（卯命属春三月、辰命属春）均以本命支为准；改为本命支属底本自身转换，原书无直接依据，已如实标注。',
            switchable: false
        },
        {
            id: 'sanqiu-severity',
            category: '三丘五墓',
            kind: '书中未明确',
            topic: '命中的凶度与未命中的结论',
            readings: [
                { text: '底本只写「此法以本命之丘墓日得病为凶」；歌诀作「病人作福也难留」「相逢必定泪交流」', source: SRC.diben + ' P089/P090' },
                { text: '《卜筮全书》标「占病大忌」，但同书自设减杀条款「神杀之权轻，而五行之权重」「必须把其条贯，方可断曰全凶」', source: SRC.BSS },
                { text: '「必死」二字在《卜筮全书》中是评雷风/棺椁杀，并非指三丘五墓', source: '外部检索结论' }
            ],
            adopted: '只作提示，不作死断；未命中不给「吉」的断语',
            reason: '底本未分级、未写未命中为吉；《卜筮全书》亦有减杀条款。',
            switchable: false
        },

        // ============ 其他 ============
        {
            id: 'misc-zhu',
            category: '其他',
            kind: '底本讹误',
            topic: 'P113 亥猪「阴日得病是太阳病」',
            readings: [
                { text: '亥猪属相人阳日得病是阳明病，阴日得病是**太阳**病', source: SRC.diben + ' P113 第 12 条' },
                { text: 'P130 例题（丁卯日 → 太阴母甲）与 P129 附表均为**太阴**', source: SRC.diben }
            ],
            adopted: '太阴',
            reason: '例题与附表双重反证 P113 为形近讹字。',
            switchable: false
        },
        {
            id: 'misc-bingchuan-fuyin',
            category: '其他',
            kind: '底本讹误',
            topic: 'P073 两感例一「顺行到子位，得到丙子」',
            readings: [
                { text: '「将辰加载到辰上，顺行到子位，得到**丙子**」', source: SRC.diben + ' P073' },
                { text: '起辰宫顺行至子实得**戊子**（＝年命干支），正合下文「天地盘地支加载相同，为伏吟」', source: '本项目复算' }
            ],
            adopted: '戊子',
            reason: '复算结果与下文「伏吟」自洽；丙子与顺行方向矛盾。',
            switchable: false
        },
        {
            id: 'misc-p126-gan',
            category: '其他',
            kind: '底本讹误',
            topic: 'P126 未羊乙丑日「得到天干丁」',
            readings: [
                { text: '「得病日天干乙，加载到生肖未宫，顺行到司天丑位，得到天干**丁**」', source: SRC.diben + ' P126' },
                { text: '按天盘起法（年命未宫起乙，顺行至司天丑）实得**辛**；辛按阳明水字号规则「辛壬癸归丁」归为丁', source: '本项目复算 + P046' }
            ],
            adopted: '天盘本干记辛，药号记水丁',
            reason: '结论「水丁」正确，但中间步骤的「得到天干丁」是归并后的结果、非天盘本干。',
            switchable: false
        },
        {
            id: 'misc-jihao',
            category: '其他',
            kind: '书中未明确',
            topic: '少阳纪字号是否十天干皆归纪甲',
            readings: [
                { text: '少阳「一号一药」，理论上十天干同证', source: SRC.diben + ' 卷五' },
                { text: '底本与原书均**无**逐字归并句；chayao.js 收录纪甲~纪癸，丙部例题出现的纪甲/纪壬按直取即正确', source: '外部检索结论（未检索到）' }
            ],
            adopted: '保持直取天干',
            reason: '无明文依据；直取与全部已验例题吻合。',
            switchable: false
        }
    ];

    /** 按分类分组 */
    function byCategory() {
        const map = {};
        VARIANTS.forEach(v => {
            (map[v.category] = map[v.category] || []).push(v);
        });
        return map;
    }

    /** 统计 */
    function stats() {
        const s = { total: VARIANTS.length, byKind: {}, byCategory: {} };
        VARIANTS.forEach(v => {
            s.byKind[v.kind] = (s.byKind[v.kind] || 0) + 1;
            s.byCategory[v.category] = (s.byCategory[v.category] || 0) + 1;
        });
        return s;
    }

    return {
        SRC,
        VARIANTS,
        CATEGORIES: ['痉湿喝', '药号', '客主加临', '方剂', '病传', '两感', '欲解时', '三丘五墓', '其他'],
        byCategory,
        stats
    };
});
