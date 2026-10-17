/**
 * shanghanCore.js - 伤寒钤法核心算法模块（纯函数，无DOM依赖）
 * 包含：三司、天盘生成、六经病证、药号格式化、汗瘥法、棺墓法、主病行流法
 */
(function(global) {
    'use strict';

    // ---------- 基础数据 ----------
    const tiangan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    const dizhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

    // 六经映射（地支 → 六经）
    const liujingMap = {
        "子": "少阴", "午": "少阴",
        "丑": "太阴", "未": "太阴",
        "寅": "少阳", "申": "少阳",
        "卯": "阳明", "酉": "阳明",
        "辰": "太阳", "戌": "太阳",
        "巳": "厥阴", "亥": "厥阴"
    };

    // 地盘布局（16宫）
    const dipanLayout = [
        "巳", "午", "未", "申",
        "辰", null, null, "酉",
        "卯", null, null, "戌",
        "寅", "丑", "子", "亥"
    ];

    // 汗瘥法表一
    const hancuoTable1 = {
        "甲己": ["丙", "丁", "戊", "己", "庚", "辛", "壬", "癸", "甲", "乙", "丙", "丁"],
        "乙庚": ["戊", "己", "庚", "辛", "壬", "癸", "甲", "乙", "丙", "丁", "戊", "己"],
        "丙辛": ["庚", "辛", "壬", "癸", "甲", "乙", "丙", "丁", "戊", "己", "庚", "辛"],
        "丁壬": ["壬", "癸", "甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"],
        "戊癸": ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸", "甲", "乙"]
    };
    const table1Columns = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];

    // 五运表
    const wuyunTable = {
        "甲己": "土",
        "乙庚": "金",
        "丙辛": "水",
        "丁壬": "木",
        "戊癸": "火"
    };

    // 汗瘥法口诀映射
    const hancuoRules = {
        "木木": { days: ["丙", "己"], sentence: "丙己木水乙己并" },
        "水水": { days: ["甲", "丁"], sentence: "水木元来号甲丁" },
        "土土": { days: ["戊", "壬"], sentence: "戊壬土水火丙己" },
        "水火": { days: ["丙", "己"], sentence: "戊壬土水火丙己" },
        "水木": { days: ["甲", "丁"], sentence: "水木元来号甲丁" },
        "土水": { days: ["甲", "丁"], sentence: "水木元来号甲丁" },
        "金土": { days: ["丁", "壬"], sentence: "金土丁壬之日蒸" },
        "木土": { days: ["丙", "辛"], sentence: "木土丙辛之日瘥" },
        "火金": { days: ["乙", "己"], sentence: "火金乙己汗如倾" },
        "金水": { days: ["甲", "戊"], sentence: "金水甲戊相交汗" },
        "木火": { days: ["乙", "戊"], sentence: "木火乙戊不瘥争" },
        "土火": { days: ["乙", "庚"], sentence: "土火乙庚疾大减" },
        "金木": { days: ["丙", "庚"], sentence: "金木安康在丙庚" }
    };

    // 病证五行映射（用于汗瘥法）
    const diseaseWuxing = {
        "厥阴": "木",
        "少阴": "火",
        "少阳": "火",
        "太阴": "土",
        "阳明": "金",
        "太阳": "水"
    };

    // 棺墓法地支五行
    const coffinTable2 = {
        "子": "水",
        "丑": "土",
        "寅": "木",
        "卯": "土",
        "辰": "水",
        "巳": "木",
        "午": "火",
        "未": "金",
        "申": "火",
        "酉": "金",
        "戌": "火",
        "亥": "火"
    };

    // 棺墓法五运旺支
    const coffinTable4 = {
        "木": "卯",
        "火": "午",
        "金": "酉",
        "水": "子",
        "土": "子"
    };

    // 棺墓歌诀
    const coffinRules = {
        "木土": "木土棺临墓上危",
        "土金": "尸临墓下土金归",
        "木木": "二木棺中无气止",
        "金水": "金水尸中有命随",
        "火水": "火水气前逢命吉",
        "金火": "金火尸中有气微",
        "木火": "木火棺中生有气",
        "金木": "尸向棺头金木立，患家犹是好求医。",
        "水火": "水火命前逢气可",
        "土木": "土木逢之不可推",
        "土水": "墓临棺上多应死",
        "金土": "金土尸来临墓上，病人危困不须疑"
    };

    // 主病行流法相关数据
    const organsMap = {
        "甲": "胆",
        "乙": "肝",
        "丙": "小肠",
        "丁": "心",
        "戊": "胃",
        "己": "脾",
        "庚": "大肠",
        "辛": "肺",
        "壬": "膀胱、三焦",
        "癸": "肾、心包络"
    };

    const zhubingSongs = {
        "甲": "甲木在寅足少阳，胆家经络不寻常；耳聋口苦咽干燥，寒热往来疡病当。",
        "乙": "厥阴乙木足肝间，筋急唇青四体瘫；舌卷耳聋囊或缩，不逢识者少安痊。",
        "丙": "丙火戌中手太阳，受病原来属小肠；小便不通如尿血，日间热作夜清凉。",
        "丁": "丁手少阴心火炎，时生惊躁主风缠；不然势热多烦躁，自汗依稀即谵语。",
        "戊": "戊土卯位足阳明，经络原知属胃经；身热目疼难得卧，鼻中干燥自呻吟。",
        "己": "己土太阴足络干，脾经腹满或咽干；手足自温时腹痛，利而不渴脏器寒。",
        "庚": "庚金辰上太阳经，手足阳明气上行；肠鸣下利常隐痛，喘咳有时睡不宁。",
        "辛": "辛金手太阴肺经，咳嗽生痰气喘增；鼻塞流涕咽喉燥，肠鸣浮肿湿家临。",
        "壬": "壬水膀胱足太阳，恶寒发热头项强；身疼腰痛津液滞，汗出当风气自昌。",
        "癸": "癸水足少阴肾经，不渴宜温脉沉频；口燥咽干急下证，膀胱热结死相侵。"
    };

    const xingliuSongs = {
        "木": "胆主惊兮肝主风，四肢筋缓肾蒙瞳；不然筋惕生痃癖，怒气冲胸胁肋中。",
        "火": "小肠淋沥舌生疮，心主惊烦渴热狂；外实内虚宜发汗，外虚内实下之良。",
        "土": "胃生呕吐食难停，口臭脾家热不停；拘急四肢行步涩，更兼肿满渴无津。",
        "金": "大肠泄利燥咽咙，肺主皮毛咳嗽攻；气喘能兼大便秘，鼻中多水唾稠浓。",
        "水": "膀胱寒热肾家缘，恶寒战栗汗流连；腰项强疼心胁满，疝瘕积蓄困丹田。"
    };

    const wuhuDun = {
        "甲己": "丙",
        "乙庚": "戊",
        "丙辛": "庚",
        "丁壬": "壬",
        "戊癸": "甲"
    };

    const ganWuxing = {
        "甲": "木", "乙": "木",
        "丙": "火", "丁": "火",
        "戊": "土", "己": "土",
        "庚": "金", "辛": "金",
        "壬": "水", "癸": "水"
    };

    const wuxingSheng = {
        "木": "火",
        "火": "土",
        "土": "金",
        "金": "水",
        "水": "木"
    };

    const wuxingKe = {
        "木": "土",
        "土": "水",
        "水": "火",
        "火": "金",
        "金": "木"
    };

    // 药号格式化辅助函数（来自fix.js）
    const mapYueGan = (g) => {
        if (g === '庚' || g === '辛') return '戊';
        if (g === '壬' || g === '癸') return '己';
        return g;
    };
    // 少阴**地字号**天干归并（地字号只三证：地甲/地乙/地丙）
    // 依据书 P059：「由于天干有十个，所以戊己归甲字号，庚辛归乙字号，壬癸归丙字号。」
    // P058 另作「丁戊己纳甲 庚辛纳乙 壬癸纳丙」，两处互补，取并集后 10 干恰好归满 3 证。
    // ⚠️ 需人工确认：P058 含「丁归甲」而 P059 从「戊」起，两页 OCR 略有出入。
    const mapShaoyinGan = (g) => {
        if (g === '丁' || g === '戊' || g === '己') return '甲';
        if (g === '庚' || g === '辛') return '乙';
        if (g === '壬' || g === '癸') return '丙';
        return g; // 甲→甲、乙→乙、丙→丙
    };
    // 阳明**水字号**天干归并（水字号只四证：水甲～水丁）
    // 依据书 P046：「水字号…四证…症号：戊己庚归丙，辛壬癸归丁。」
    // 由丙部例题 P126（未羊命人、乙丑日得病）交叉验证：天盘干辛 → 药号水丁。
    const mapYangmingShuiGan = (g) => {
        if (g === '戊' || g === '己' || g === '庚') return '丙';
        if (g === '辛' || g === '壬' || g === '癸') return '丁';
        return g; // 甲→甲、乙→乙、丙→丙、丁→丁
    };
    const mapKunGan = (g) => g === '癸' ? '壬' : g;
    /**
     * 「六证」字号的十天干归并（破字号 6 证、湿字号 6 证、月字号 6 证共用同一体例）。
     *
     * ── 依据（底本 + 原书传本双重明文）──
     * ① 底本上太阳**月字号**六证（P026）：「庚辛归戊，壬癸归己」。
     * ② **《伤寒钤法》原书传本对破字号有直接明文**：
     *      「假如破字號下六證，**亦依上太陽月字號下所退**」
     *    —— 即破字号直接沿用月字号的退法（庚辛退戊、壬癸退己）。
     *    出处：《重編傷寒必用運氣全書》明正德八年熊氏厚德堂刊本（識典古籍 NA08333）
     *    与《普濟方》卷一百二十四（四庫全書本）两个独立传本。
     * ③ 内证：原书卷六用药歌注自己写成「庚第七，所以用破字號下**第七號**藥」——
     *    六证字号里出现「第七號」，正是该注要消化的归并矛盾。
     *
     * 本项目穷举 12 属相 × 60 甲子后，破字号可达天干恰为 {甲,丙,戊,庚,壬}，
     * 其中庚、壬越出六证范围 —— 正是需要归并的两个，与原书明文完全对应。
     *
     * ✅ 置信度：**高**（原书明文 + 双传本）。
     * 湿字号同为六证、底本与原书均无逐字明文，按同一体例（原书「亦依月字号」之例）沿用；
     * 可用 ShanghanCore.setYaohaoMergePolicy('strict') 关闭归并、恢复直取。
     */
    const mapLiuZhengGan = (g) => {
        if (g === '庚' || g === '辛') return '戊';
        if (g === '壬' || g === '癸') return '己';
        return g; // 甲~己 不变
    };
    /**
     * 坎字号九证（坎甲~坎壬）的天干归并：癸归壬。
     *
     * ✅ **原书明文**：「坎字號下九證，**癸字只納壬**」
     *    （《重編傷寒必用運氣全書》識典古籍 NA08333 / 《普濟方》卷一百二十四 四庫全書本）。
     * 底本 P064 亦为厥阴坤字号九证给出同例（「坤字号九证，所以坤字号癸归到壬字号」）。
     * 另：坎字号穷举后可达天干为 {甲,丙,戊,庚,壬}，本就不触癸，此归并属体例完备。
     * ✅ 置信度：**高**（原书明文 + 底本同例）。
     */
    const mapKanGan = (g) => g === '癸' ? '壬' : g;
    /**
     * 痉字号五证（痉甲~痉戊）的天干归并。
     *
     * ❗书中**没有**任何五证字号的归并先例，此映射是**外推**，置信度低。
     * 外推依据：痉字号（卯日见辰）在正确起法下可达天干仅 {甲,丙,戊,庚,壬}（全为阳干），
     * 恰为 5 个，与五证一一对应，故按顺序映射：
     *   甲→甲、丙→乙、戊→丙、庚→丁、壬→戊；其余阴干按同序就近归入。
     *
     * ⚠️ 该映射**只在 taiyangSpecialPolicy='juan10'（卷十模式）下才会用到**；
     *    默认 'tubiao' 模式下卯日取坎字号，根本不会产生痉字号药号。
     *    可用 ShanghanCore.setYaohaoMergePolicy('strict') 关闭。
     */
    const mapJingGan = (g) => {
        const m = { '甲':'甲', '丙':'乙', '戊':'丙', '庚':'丁', '壬':'戊',
                    '乙':'甲', '丁':'乙', '己':'丙', '辛':'丁', '癸':'戊' };
        return m[g] || g;
    };
    // 太阳**喝症**天干归并（喝字号只三证：喝甲/喝乙/喝丙）
    // 依据书 P071：「戌日生太阳病，同时在戌出现天干为庚或者辛、壬三个天干为喝症。
    //             庚为甲一、辛为乙二、壬为丙三。」
    const mapHeGan = (g) => {
        if (g === '庚') return '甲';
        if (g === '辛') return '乙';
        if (g === '壬') return '丙';
        return g;
    };

    /**
     * 太阳经药号前缀。
     *
     * ── 痉/湿/喝三特例的取舍（头号争议点，已由**原书传本**定案：两层并存）──
     *
     * ★ 原书传本的模型是「**两层并存**」，不是二选一：
     *   · **字号层**（选药）：卯日得太阳病者，一律归下太阳**坎字号**（九证）；
     *     戌日归中太阳**廉字号**，其中天盘干为庚/辛/壬时切出为**喝字号**（三证，同层互斥）。
     *   · **附证层**（病名）：同一个卯日，申命上见辰者另标「**痉**」，寅命上见戌者另标「**湿**」；
     *     痉/湿/暍是原书明标「**附**」的独立附证（五证/六证/三证），
     *     **不计入正传的二百一十一条阳证阴证之数**。
     *   属相只决定「上见见辰还是见戌」，坎字号在卯日恒成立 ——
     *   故底本 P111（卯日→坎）与卷十（卯日见辰→痉、见戌→湿）**并不矛盾**。
     *   本模块的实现正是这个两层模型：主药号走坎/廉，痉/湿另作附证标注。
     *
     *
     * 卷十（P068）说「痉：卯日见辰；湿：卯日见戌；喝：戌日见庚/辛/壬」，
     * 而 P111（太阳病定律）与 P116/P118/P120/P123 四张「太阳病用药推算表」
     * 一律把卯日判为**下太阳坎字号**、戌日判为**中太阳廉字号**。二者互斥。
     *
     * 支持上述模型的证据：
     *   ⓿ **原书明文**（新增）：「坎字號下九證，癸字只納壬」确立了坎字号在卯日的独立存在；
     *      且原书明标痉/湿/暍为「附」。出处：《重編傷寒必用運氣全書》識典古籍 NA08333、
     *      《普濟方》卷一百二十四 四庫全書本；底本采的是「卯见辰=痉、卯见戌=湿、
     *      戌见庚辛壬=喝」这一系（另有两系传本异文，见 docs/OPEN_QUESTIONS.md Q3）。
     *
     * 另有三条底本内证同样指向坎/廉：
     *   ① **起法证据**：卷十自带的三个算例（痉甲、湿甲、喝甲）都是用**旧起法**算出的
     *      （如「丙申猴年乙卯日…得到甲辰」）。改用本项目确认正确的起法复算：
     *      申猴乙卯日 → 天盘干**壬**、寅虎乙卯日 → 天盘干**丙**、午马戊戌日 → 天盘干**壬**。
     *      而四张附表的对应格子恰好是「壬炙甘草汤（坎壬）」「丙半夏生姜汤（坎丙）」
     *      「壬小柴胡汤（廉壬）」，**逐格与坎/廉字号歌诀吻合** —— 说明附表用的才是正确起法。
     *   ② **覆盖率证据**：坎字号九证（坎甲~坎壬）恰好容纳卯日可达的 {甲,丙,戊,庚,壬}；
     *      而痉字号只有五证（痉甲~痉戊），庚/壬越界、书中又无归并规则，体例上说不通。
     *   ③ **红线证据**：P111 与四张附表都在**书中后半部分（丙部 P114–P139）**，
     *      卷十在乙部（前半部分）。按项目红线「前后矛盾以后半部分为准」，取坎/廉。
     *
     * 因此默认策略 `taiyangSpecialPolicy = 'tubiao'`：**痉/湿/喝不再覆盖主药号**。
     * 卷十读法仍完整保留（juan10 模块 + 界面并列展示），可用 'juan10' 切换回来。
     *
     * ⚠️ 注意：阳明经的**霍乱/劳复**是另一回事 —— 寅日/申日在阳明附表里本身就写作
     * 「霍乱号 / 劳复号」，属于附表承认的特例，故继续覆盖，不受本策略影响。
     *
     * @param {object} d {dayZhi, tian1, tian2, siTian}
     * @param {'tubiao'|'juan10'|'skip'} [policy] 默认 'tubiao'
     */
    function prefixTaiyang(d, policy) {
        // 兼容旧参数：boolean true 等价于 'skip'
        const mode = policy === true ? 'skip'
            : (policy === false || policy === undefined ? 'tubiao' : policy);
        if (mode === 'juan10') {
            if (d.dayZhi === '卯' && d.tian1 === '辰') return { prefix: '痉', mapper: mapJingGan };
            if (d.dayZhi === '卯' && d.tian1 === '戌') return { prefix: '湿', mapper: mapLiuZhengGan };
            if (d.dayZhi === '戌' && ['庚','辛','壬'].includes(d.tian2)) return { prefix: '喝', mapper: mapHeGan };
        }
        if (d.tian1 !== '辰' && d.tian1 !== '戌') return null;
        let prefix = '', mapper = (g) => g;
        switch (d.siTian) {
            case '辰': prefix = '日'; mapper = (g) => g; break;
            case '巳': prefix = '月'; mapper = mapYueGan; break;
            case '午': prefix = '贪'; break;
            case '未': prefix = '巨'; break;
            case '申': prefix = '禄'; break;
            case '酉': prefix = '文'; break;
            case '戌': prefix = '廉'; break;
            case '亥': prefix = '武'; break;
            case '子':
                prefix = d.tian1 === '辰' ? '破' : (d.tian1 === '戌' ? '震' : '');
                // 破字号只六证（破甲~破己），十天干需归并 —— 见 mapLiuZhengGan 说明
                mapper = prefix === '破' ? mapLiuZhengGan : ((g) => g);
                break;
            case '丑': prefix = '离'; break;
            case '寅': prefix = '兑'; break;
            case '卯': prefix = '坎'; mapper = mapKanGan; break;
            default: return null;
        }
        return prefix ? { prefix, mapper } : null;
    }

    function prefixYangming(d) {
        if (d.dayZhi === '寅' && (d.tian1 === '卯' || d.tian1 === '酉')) return { prefix: '霍', mapper: (g) => g };
        if (d.dayZhi === '申' && (d.tian1 === '卯' || d.tian1 === '酉')) return { prefix: '劳', mapper: (g) => g };
        if (d.tian1 !== '卯' && d.tian1 !== '酉') return null;
        const map = {
            '卯':'木', '酉':'木', '辰':'火', '戌':'火',
            '巳':'土', '亥':'土', '子':'金', '午':'金', '丑':'水', '未':'水'
        };
        const prefix = map[d.dayZhi];
        if (!prefix) return null;
        // 五行号中只有「水字号」不足十证，需要把十天干归并到四证上
        if (prefix === '水') return { prefix, mapper: mapYangmingShuiGan };
        return { prefix, mapper: (g) => g };
    }

    function prefixShaoyang() {
        return { prefix: '纪', mapper: (g) => g };
    }

    function fixedTaiyin(d) {
        if (d.tian1 !== '丑' && d.tian1 !== '未') return null;
        if (['丑','寅','卯','辰'].includes(d.dayZhi)) return '母甲';
        if (['巳','午','未','申'].includes(d.dayZhi)) return '母乙';
        if (['酉','戌','亥','子'].includes(d.dayZhi)) return '母丙';
        return null;
    }

    function prefixShaoyin(d) {
        if (d.tian1 !== '子' && d.tian1 !== '午') return null;
        // 天字号、人字号各管十证（天甲~天癸 / 人甲~人癸），天干**直取**不归并。
        // 交叉验证（书后半部分）：
        //   P121 申猴命人甲寅日 → 天盘干庚 → 「天庚」（若归并则得天乙，与书矛盾）
        //   P134 戌狗命人丁卯日 → 天盘干壬 → 「天壬」（若归并则得天丙，与书矛盾）
        // 地字号只三证（地甲/地乙/地丙），此时才需要把十天干归并。
        if (['子','丑','寅','卯'].includes(d.dayZhi)) return { prefix: '天', mapper: (g) => g };
        if (['辰','巳','午','未'].includes(d.dayZhi)) return { prefix: '人', mapper: (g) => g };
        if (['申','酉','戌','亥'].includes(d.dayZhi)) return { prefix: '地', mapper: mapShaoyinGan };
        return null;
    }

    function prefixJueyin(d) {
        if (d.tian1 !== '巳' && d.tian1 !== '亥') return null;
        if (['亥','子','丑','寅','卯','辰'].includes(d.dayZhi)) {
            return { prefix: '乾', mapper: (g) => g };
        }
        if (['巳','午','未','申','酉','戌'].includes(d.dayZhi)) {
            return { prefix: '坤', mapper: mapKunGan };
        }
        return null;
    }

    // ---------- 核心功能函数 ----------
    function getDipanPosition(zhi) {
        return dipanLayout.indexOf(zhi);
    }

    function getSiDi(siTian) {
        const idx = dizhi.indexOf(siTian);
        return dizhi[(idx + 3) % 12];
    }

    function getSiRen(siDi) {
        const idx = dizhi.indexOf(siDi);
        return (idx % 2 === 0) ? dizhi[(idx + 1) % 12] : dizhi[(idx + 11) % 12];
    }

    /**
     * 生成天盘数组
     * @param {string} siRen - 司人地支
     * @param {string} nianmingGan - 年命天干
     * @param {string} nianmingZhi - 年命地支
     * @param {string} dayGan - 得病日天干
     * @returns {{tian1: string[], tian2: string[]}} 长度为16的数组
     */
    function generateTianPan(siRen, nianmingGan, nianmingZhi, dayGan) {
        // 顺时针位置顺序（地盘索引）
        const positions = [0, 1, 2, 3, 7, 11, 15, 14, 13, 12, 8, 4];

        // 找到司人宫在positions中的位置
        let siRenIndex = -1;
        for (let i = 0; i < positions.length; i++) {
            if (dipanLayout[positions[i]] === siRen) {
                siRenIndex = i;
                break;
            }
        }
        if (siRenIndex === -1) return { tian1: Array(16).fill(''), tian2: Array(16).fill('') };

        // 初始化天盘数组
        const tian1 = Array(16).fill('');
        const tian2 = Array(16).fill('');

        // 从年命地支开始顺时针填充天盘地支
        let zhiIndex = dizhi.indexOf(nianmingZhi);
        for (let i = 0; i < positions.length; i++) {
            const posIndex = (siRenIndex + i) % positions.length;
            const cellIndex = positions[posIndex];
            tian1[cellIndex] = dizhi[zhiIndex % dizhi.length];
            zhiIndex++;
        }

        // 找到年命地支在positions中的位置
        let nianmingPosIndex = -1;
        for (let i = 0; i < positions.length; i++) {
            if (dipanLayout[positions[i]] === nianmingZhi) {
                nianmingPosIndex = i;
                break;
            }
        }
        if (nianmingPosIndex === -1) return { tian1, tian2 };

        // 从得病日干开始顺时针填充天盘天干
        let ganIndex = tiangan.indexOf(dayGan);
        for (let i = 0; i < positions.length; i++) {
            const posIndex = (nianmingPosIndex + i) % positions.length;
            const cellIndex = positions[posIndex];
            tian2[cellIndex] = tiangan[ganIndex % tiangan.length];
            ganIndex++;
        }

        return { tian1, tian2 };
    }

    /**
     * 根据司天地支和天盘数据获取病证
     * @param {string} siTian - 司天地支
     * @param {string[]} tian1 - 天盘地支数组
     * @returns {string} 六经病证名称（如"太阳经"）
     */
    function getDiseaseFromSiTian(siTian, tian1) {
        const pos = getDipanPosition(siTian);
        if (pos === -1) return "未知";
        const diseaseZhi = tian1[pos];
        return liujingMap[diseaseZhi] ? liujingMap[diseaseZhi] + "经" : "未知";
    }

    /**
     * 格式化药号
     * @param {string} disease - 六经病证名称
     * @param {string} tian2 - 司天宫位的天干
     * @param {string} dayZhi - 得病日地支
     * @param {string} tian1 - 司天宫位的地支
     * @param {string} siTian - 司天地支
     * @param {{taiyangSpecialPolicy?:('tubiao'|'juan10'|'skip'), skipTaiyangSpecials?:boolean}} [options]
     *        见 prefixTaiyang 说明。skipTaiyangSpecials 为旧参数，等价于 taiyangSpecialPolicy:'skip'。
     * @returns {string} 格式化后的药号
     */
    function formatYaohao(disease, tian2, dayZhi, tian1, siTian, options) {
        const d = {
            dayZhi: dayZhi,
            tian1: tian1,
            tian2: tian2,
            siTian: siTian,
            disease: disease
        };
        const opts = options || {};
        const policy = opts.taiyangSpecialPolicy !== undefined
            ? opts.taiyangSpecialPolicy
            : opts.skipTaiyangSpecials;
        let result = tian2;

        if (disease.includes('太阴')) {
            const fixed = fixedTaiyin(d);
            if (fixed) result = fixed;
        } else if (disease.includes('太阳')) {
            const rule = prefixTaiyang(d, policy);
            if (rule) {
                const mappedGan = rule.mapper(tian2);
                result = rule.prefix + mappedGan;
            }
        } else if (disease.includes('阳明')) {
            const rule = prefixYangming(d);
            if (rule) {
                const mappedGan = rule.mapper(tian2);
                result = rule.prefix + mappedGan;
            }
        } else if (disease.includes('少阳')) {
            const rule = prefixShaoyang();
            const mappedGan = rule.mapper(tian2);
            result = rule.prefix + mappedGan;
        } else if (disease.includes('少阴')) {
            const rule = prefixShaoyin(d);
            if (rule) {
                const mappedGan = rule.mapper(tian2);
                result = rule.prefix + mappedGan;
            }
        } else if (disease.includes('厥阴')) {
            const rule = prefixJueyin(d);
            if (rule) {
                const mappedGan = rule.mapper(tian2);
                result = rule.prefix + mappedGan;
            }
        } else if (disease.includes('霍乱')) result = '霍' + tian2;
        else if (disease.includes('劳复')) result = '劳' + tian2;
        else if (disease.includes('痉'))   result = '痉' + tian2;
        else if (disease.includes('湿'))   result = '湿' + tian2;
        else if (disease.includes('喝'))   result = '喝' + tian2;

        return result;
    }

    // ---------- 汗瘥法核心 ----------
    function calculateSweatCore(dayGan, diseaseZhi, diseaseName) {
        // 1. 查表一
        let table1Row = "";
        if (["甲", "己"].includes(dayGan)) table1Row = "甲己";
        else if (["乙", "庚"].includes(dayGan)) table1Row = "乙庚";
        else if (["丙", "辛"].includes(dayGan)) table1Row = "丙辛";
        else if (["丁", "壬"].includes(dayGan)) table1Row = "丁壬";
        else if (["戊", "癸"].includes(dayGan)) table1Row = "戊癸";
        const colIndex = table1Columns.indexOf(diseaseZhi);
        const table1Result = (table1Row && colIndex !== -1) ? hancuoTable1[table1Row][colIndex] : "";

        // 2. 查五运
        let table3Row = "";
        if (["甲", "己"].includes(table1Result)) table3Row = "甲己";
        else if (["乙", "庚"].includes(table1Result)) table3Row = "乙庚";
        else if (["丙", "辛"].includes(table1Result)) table3Row = "丙辛";
        else if (["丁", "壬"].includes(table1Result)) table3Row = "丁壬";
        else if (["戊", "癸"].includes(table1Result)) table3Row = "戊癸";
        const wuyunResult = table3Row ? wuyunTable[table3Row] : "";

        // 3. 病证五行
        const diseaseKey = diseaseName.replace("经", "");
        const diseaseWuxingValue = diseaseWuxing[diseaseKey] || "未知";
        const ruleKey = diseaseWuxingValue + wuyunResult;
        const hancuoRule = hancuoRules[ruleKey] || { days: [], sentence: "无汗瘥" };

        return {
            table1Result,
            wuyunResult,
            dayGan,
            diseaseZhi,
            diseaseName,
            hancuoRule
        };
    }

    // ---------- 棺墓法核心 ----------
    function calculateCoffinCore(yearGan, yearZhi, dayGan, dayZhi) {
        // 步骤1: 根据得病日干确定五运
        let wuyunKey = '';
        if (["甲", "己"].includes(dayGan)) wuyunKey = "甲己";
        else if (["乙", "庚"].includes(dayGan)) wuyunKey = "乙庚";
        else if (["丙", "辛"].includes(dayGan)) wuyunKey = "丙辛";
        else if (["丁", "壬"].includes(dayGan)) wuyunKey = "丁壬";
        else if (["戊", "癸"].includes(dayGan)) wuyunKey = "戊癸";
        const wuyun = wuyunTable[wuyunKey] || "";

        // 步骤2: 旺支
        const wangZhi = coffinTable4[wuyun] || "";

        // 步骤3: 步数
        const wangZhiIdx = dizhi.indexOf(wangZhi);
        const yearZhiIdx = dizhi.indexOf(yearZhi);
        let steps = (yearZhiIdx - wangZhiIdx + 12) % 12;
        if (steps === 0) steps = 12;

        // 步骤4: 顺推
        let ganIndex = tiangan.indexOf(dayGan);
        let zhiIndex = dizhi.indexOf(dayZhi);
        for (let i = 0; i < steps; i++) {
            ganIndex = (ganIndex + 1) % 10;
            zhiIndex = (zhiIndex + 1) % 12;
        }
        const currentGan = tiangan[ganIndex];
        const currentZhi = dizhi[zhiIndex];

        // 步骤5: 新干支五运
        let newWuyunKey = '';
        if (["甲", "己"].includes(currentGan)) newWuyunKey = "甲己";
        else if (["乙", "庚"].includes(currentGan)) newWuyunKey = "乙庚";
        else if (["丙", "辛"].includes(currentGan)) newWuyunKey = "丙辛";
        else if (["丁", "壬"].includes(currentGan)) newWuyunKey = "丁壬";
        else if (["戊", "癸"].includes(currentGan)) newWuyunKey = "戊癸";
        const newWuyun = wuyunTable[newWuyunKey] || "";
        const zhiWuxing = coffinTable2[currentZhi] || "未知";

        // 步骤6: 歌诀
        const ruleKey = newWuyun + zhiWuxing;
        const verse = coffinRules[ruleKey] || "未知";

        return {
            wuyun,
            wangZhi,
            steps,
            currentGan,
            currentZhi,
            newWuyun,
            zhiWuxing,
            verse
        };
    }

    // ---------- 主病行流核心 ----------
    function calculateMainDiseaseCore(yearGan, yearZhi, dayGan, dayZhi, gender) {
        // 五虎遁
        let wuhuKey = "";
        if (["甲", "己"].includes(dayGan)) wuhuKey = "甲己";
        else if (["乙", "庚"].includes(dayGan)) wuhuKey = "乙庚";
        else if (["丙", "辛"].includes(dayGan)) wuhuKey = "丙辛";
        else if (["丁", "壬"].includes(dayGan)) wuhuKey = "丁壬";
        else if (["戊", "癸"].includes(dayGan)) wuhuKey = "戊癸";
        const yinGan = wuhuDun[wuhuKey] || "";

        const isYangDay = ["甲", "丙", "戊", "庚", "壬"].includes(dayGan);
        const isYangNian = ["甲", "丙", "戊", "庚", "壬"].includes(yearGan);
        const isYangMaleYinFemale = (gender === "male" && isYangNian) || (gender === "female" && !isYangNian);

        // 主病
        let zhubingGan = "";
        let startPos = "";
        let direction = "";
        if (isYangMaleYinFemale) {
            if (isYangDay) {
                startPos = "寅"; direction = "顺";
                zhubingGan = calculateGanPosition(yinGan, "寅", yearZhi, "顺");
            } else {
                startPos = "丑"; direction = "逆";
                zhubingGan = calculateGanPosition(yinGan, "丑", yearZhi, "逆");
            }
        } else {
            if (isYangDay) {
                startPos = "寅"; direction = "逆";
                zhubingGan = calculateGanPosition(yinGan, "寅", yearZhi, "逆");
            } else {
                startPos = "丑"; direction = "顺";
                zhubingGan = calculateGanPosition(yinGan, "丑", yearZhi, "顺");
            }
        }

        // 行流
        let xingliuGan = "";
        let xingliuStartPos = "";
        const siMeng = ["寅", "申", "巳", "亥"];
        const siJi = ["辰", "戌", "丑", "未"];
        const siZhong = ["子", "午", "卯", "酉"];

        if (siMeng.includes(dayZhi) || siJi.includes(dayZhi)) {
            xingliuStartPos = "辰";
            xingliuGan = calculateGanPosition(yinGan, "辰", yearZhi, "顺");
        } else if (siZhong.includes(dayZhi)) {
            xingliuStartPos = "巳";
            xingliuGan = calculateGanPosition(yinGan, "巳", yearZhi, "顺");
        }

        function calculateGanPosition(startGan, startZhi, targetZhi, direction) {
            let ganIndex = tiangan.indexOf(startGan);
            let zhiIndex = dizhi.indexOf(startZhi);
            const targetIndex = dizhi.indexOf(targetZhi);
            if (zhiIndex === -1 || targetIndex === -1) return "";
            let steps = 0;
            if (direction === "顺") {
                steps = (targetIndex - zhiIndex + 12) % 12;
            } else {
                steps = (zhiIndex - targetIndex + 12) % 12;
            }
            if (direction === "顺") {
                ganIndex = (ganIndex + steps) % 10;
            } else {
                ganIndex = (ganIndex - steps + 10) % 10;
            }
            return tiangan[ganIndex];
        }

        // 五邪
        const zhubingWuxing = ganWuxing[zhubingGan] || "";
        const xingliuWuxing = ganWuxing[xingliuGan] || "";
        let xieqi = "";
        if (zhubingWuxing === xingliuWuxing) {
            xieqi = "正邪";
        } else if (wuxingSheng[xingliuWuxing] === zhubingWuxing) {
            xieqi = "虚邪";
        } else if (wuxingSheng[zhubingWuxing] === xingliuWuxing) {
            xieqi = "实邪";
        } else if (wuxingKe[xingliuWuxing] === zhubingWuxing) {
            xieqi = "贼邪";
        } else if (wuxingKe[zhubingWuxing] === xingliuWuxing) {
            xieqi = "微邪";
        } else {
            xieqi = "未知";
        }

        return {
            yinGan,
            zhubingGan,
            xingliuGan,
            xieqi,
            zhubingOrgans: organsMap[zhubingGan] || "未知",
            xingliuOrgans: organsMap[xingliuGan] || "未知",
            zhubingSong: zhubingSongs[zhubingGan] || "无相关证候歌",
            xingliuSong: xingliuSongs[ganWuxing[xingliuGan]] || "无相关证候歌",
            startPos,
            direction,
            xingliuStartPos
        };
    }

    // ---------- 主入口函数 ----------
    /**
     * 伤寒钤法主入口
     * @param {string} nianmingGanZhi - 年命干支，如 "甲子"
     * @param {string} dayGanZhi - 得病日干支，如 "丙寅"
     * @param {string} gender - 性别 "male" 或 "female"
     * @param {{taiyangSpecialPolicy?:('tubiao'|'juan10'|'skip')}} [options]
     *        太阳痉/湿/喝三特例的取舍策略，默认 'tubiao'（以书后半部分 P111＋四张太阳病附表
     *        为准，卯日取坎字号、戌日取廉字号）。详见 prefixTaiyang 注释。
     * @returns {Object} 包含所有排盘结果
     */
    /**
     * 校验一组干支是否合法。
     *
     * **为什么必须校验**：原来空输入或乱填（如 "XX"/"YY"）不报错，
     * 会返回 siTian:"Y" 这种垃圾盘，用户还可能当真
     * （2026-10-17 体验体检发现）。
     *
     * 允许三种形态：
     *   - 单字属相（如 "午"）—— 只有地支，年干缺省
     *   - 双字干支（如 "丙午"）
     * @param {string} gz 输入
     * @param {string} label 字段名（用于报错）
     * @returns {{gan:string, zhi:string}}
     */
    function parseGanZhi(gz, label) {
        if (typeof gz !== 'string' || gz.length === 0) {
            throw new Error(label + '不能为空');
        }
        if (gz.length === 1) {
            if (dizhi.indexOf(gz) === -1) throw new Error(label + '地支「' + gz + '」不合法');
            return { gan: '', zhi: gz };
        }
        if (gz.length === 2) {
            if (tiangan.indexOf(gz[0]) === -1) throw new Error(label + '天干「' + gz[0] + '」不合法');
            if (dizhi.indexOf(gz[1]) === -1) throw new Error(label + '地支「' + gz[1] + '」不合法');
            return { gan: gz[0], zhi: gz[1] };
        }
        throw new Error(label + '格式不对（应是属相单字或干支双字）');
    }

    function calculateShanghan(nianmingGanZhi, dayGanZhi, gender, options) {
        const _nm = parseGanZhi(nianmingGanZhi, '年命');
        const _day = parseGanZhi(dayGanZhi, '得病日');
        if (_day.gan === '') throw new Error('得病日必须给完整干支（干支缺一不可）');
        const nianmingGan = _nm.gan;
        const nianmingZhi = _nm.zhi;
        const dayGan = _day.gan;
        const dayZhi = _day.zhi;

        // 1. 三司
        const siTian = dayZhi;
        const siDi = getSiDi(siTian);
        const siRen = getSiRen(siDi);

        // 2. 天盘
        const { tian1, tian2 } = generateTianPan(siRen, nianmingGan, nianmingZhi, dayGan);

        // 3. 病证
        const disease = getDiseaseFromSiTian(siTian, tian1);

        // 4. 药号基数
        const pos = getDipanPosition(siTian);
        const baseTian2 = (pos !== -1 && tian2[pos]) || '';
        const baseTian1 = (pos !== -1 && tian1[pos]) || '';

        // 5. 格式化药号
        const yaohao = formatYaohao(disease, baseTian2, dayZhi, baseTian1, siTian, options);

        // 6. 其他分项结果
        const sweatResult = calculateSweatCore(dayGan, dayZhi, disease);
        const coffinResult = calculateCoffinCore(nianmingGan, nianmingZhi, dayGan, dayZhi);
        const mainDiseaseResult = calculateMainDiseaseCore(nianmingGan, nianmingZhi, dayGan, dayZhi, gender);

        return {
            siTian,
            siDi,
            siRen,
            tian1,
            tian2,
            disease,
            baseTian2,
            yaohao,
            sweatResult,
            coffinResult,
            mainDiseaseResult
        };
    }

    // 暴露公共API
    const ShanghanCore = {
        calculate: calculateShanghan,
        // 导出部分辅助函数供调试或单独使用
        getDipanPosition,
        getSiDi,
        getSiRen,
        generateTianPan,
        formatYaohao,
        calculateSweatCore,
        calculateCoffinCore,
        calculateMainDiseaseCore
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ShanghanCore;
    } else {
        global.ShanghanCore = ShanghanCore;
    }

})(typeof window !== 'undefined' ? window : this);