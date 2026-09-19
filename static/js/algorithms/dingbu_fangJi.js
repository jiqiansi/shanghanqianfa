/**
 * static/js/algorithms/dingbu_fangJi.js
 *
 * 《伤寒钤法》丁部一 · 运气学配方（十个五运配方 + 六个六气配方）
 *
 * ⚠️ 本文件由 `tools/build_fangji.js` 自动生成，请勿手工编辑；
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
    const WU_YUN_FANG = [
        {
                "id": "wuyun-01",
                "name": "附子山茱萸汤",
                "yearStem": "甲",
                "yearLabel": "甲年",
                "yun": "土",
                "type": "太过",
                "indication": "肾受湿；腹痛；寒；腰疼；脾病中满；溏泄；行走难",
                "herbs": [
                        {
                                "name": "附子",
                                "processing": "炮，去皮脐",
                                "dose": "各一两"
                        },
                        {
                                "name": "山茱萸",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "木瓜干",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "乌梅",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤洗去滑",
                                "dose": "各三分"
                        },
                        {
                                "name": "肉豆蔻",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "丁香",
                                "processing": "",
                                "dose": "各一分"
                        },
                        {
                                "name": "藿香",
                                "processing": "",
                                "dose": "各一分"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜钱七片、枣一枚，煎七分，去滓，食前服。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁土太过，雨湿流行，肾水受邪。”岁土太过，脾气上从，乘水侮木。土乘水则土愈湿，土侮木则木郁。理论考虑肝、脾、肾。实际治以泻土为要。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肾经受湿，腹痛寒厥，足痿不收，腰脽痛，行步艰难，甚则中满，食不下，或肠鸣溏泄。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-02",
                "name": "川连茯苓汤",
                "yearStem": "丙",
                "yearLabel": "丙年",
                "yun": "水",
                "type": "太过",
                "indication": "水克火心受到伤害；心热；手足腹肿痛；咳；自汗；便血等等（侮土，脾不统血）",
                "herbs": [
                        {
                                "name": "黄连",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "茯苓",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "麦门冬",
                                "processing": "去心",
                                "dose": "各半两"
                        },
                        {
                                "name": "车前子",
                                "processing": "炒",
                                "dose": "各半两"
                        },
                        {
                                "name": "通草",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "远志",
                                "processing": "去心，姜汁制，炒",
                                "dose": "各半两"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤洗去滑",
                                "dose": "各一分"
                        },
                        {
                                "name": "黄芩",
                                "processing": "",
                                "dose": "各一分"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各一分"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜钱七片、枣一枚，煎七分，去滓，食前服。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁水太过，寒气流行，邪害心火。”岁水太过，肾气上从，乘火侮土，乘火则火弱，侮土增寒湿。理论考虑肾、心、脾，实际以泻水为要。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治心虚为寒冷所中，身热心躁，手足反寒，心腹肿病，喘咳自汗，甚则大肠便血。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-03",
                "name": "麦门冬汤",
                "yearStem": "戊",
                "yearLabel": "戊年",
                "yun": "火",
                "type": "太过",
                "indication": "肺受邪；咳嗽；耳聋；泄泻；胸胁痛；两臂痛等",
                "herbs": [
                        {
                                "name": "麦门冬",
                                "processing": "去心",
                                "dose": "各等份"
                        },
                        {
                                "name": "香白芷",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤洗去滑",
                                "dose": "各等份"
                        },
                        {
                                "name": "竹叶",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各等份"
                        },
                        {
                                "name": "钟乳粉",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "桑白皮",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "紫菀",
                                "processing": "取茸",
                                "dose": "各等份"
                        },
                        {
                                "name": "人参",
                                "processing": "",
                                "dose": "各等份"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜二片、枣一枚，煎七分，去滓，食前服。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁火太过，炎暑流行，金肺受邪。”岁火太过，心气上从，乘金侮水，火乘金则愈燥，火侮水则交争。理论上考虑心、肺、肾，临证实际以泻火为要。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肺经受热，上气咳喘，咯血痰壅，嗌干耳聋，泄泻，胸胁满，痛连肩背，两臂膊疼，息高。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-04",
                "name": "牛膝木瓜汤",
                "yearStem": "庚",
                "yearLabel": "庚年",
                "yun": "金",
                "type": "太过",
                "indication": "肝受邪；小腹痛；耳聋；目赤；肩背等肝经、胆经经过地方有疼痛",
                "herbs": [
                        {
                                "name": "牛膝",
                                "processing": "酒浸",
                                "dose": "各一两"
                        },
                        {
                                "name": "木瓜",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "芍药",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "杜仲",
                                "processing": "去皮，姜制，炒丝断",
                                "dose": "各三分"
                        },
                        {
                                "name": "枸杞子",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "黄松节",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "菟丝子",
                                "processing": "酒浸",
                                "dose": "各三分"
                        },
                        {
                                "name": "天麻",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "半两"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜三片、枣一枚，煎七分，去滓，食前服。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁金太过，燥气流行，肝木受邪。”岁金太过，肺气上从，乘木侮火，乘木则肝燥，侮火则燥热。理论考虑肺、肝、心，实际以泻金为要。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肝虚遇岁气，燥湿更胜，胁连小腹拘急疼痛，耳聋目赤，咳逆，肩背连尻、阴、股、膝、髀、腨、胻皆痛，悉主之。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-05",
                "name": "苓术汤",
                "yearStem": "壬",
                "yearLabel": "壬年",
                "yun": "木",
                "type": "太过",
                "indication": "脾胃病；燥泄腹满；肝病；善怒；晕",
                "herbs": [
                        {
                                "name": "白茯苓",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "厚朴",
                                "processing": "姜汁制，炒",
                                "dose": "各等份"
                        },
                        {
                                "name": "白术",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "青皮",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "干姜",
                                "processing": "炮",
                                "dose": "各等份"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤泡去滑",
                                "dose": "各等份"
                        },
                        {
                                "name": "草果",
                                "processing": "去皮",
                                "dose": "各等份"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各等份"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜三片、枣两枚，煎七分，去滓，食前服之。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁木太过，风气流行，脾土受邪。”岁木太过，乘土侮金，理论上以泻肝、补脾、润肺为法，临床实际以泻肝为要，岁木太过，肝气上从，解决发病原因为肯繁，临证结合实际加减。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": "苍术汤",
                "alsoKnownAs": [
                        "苍术汤（底本名，通行本作苓术汤）"
                ],
                "modification": null,
                "indicationFromSanYin": "治脾胃感风，飧泄注下，肠鸣腹满，四肢重滞，忽忽善怒，眩冒颠晕，或左胁偏疼。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-06",
                "name": "紫菀汤",
                "yearStem": "乙",
                "yearLabel": "乙年",
                "yun": "金",
                "type": "不及",
                "indication": "咳喘。肩背痛；流鼻涕；血便；心痛；口疮（火克金）等",
                "herbs": [
                        {
                                "name": "紫菀茸",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "白芷",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "人参",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各等分"
                        },
                        {
                                "name": "黄芪",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "地骨皮",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "杏仁",
                                "processing": "去皮尖",
                                "dose": "各等分"
                        },
                        {
                                "name": "桑白皮",
                                "processing": "炙",
                                "dose": "各等分"
                        }
                ],
                "usage": "上锉散。每服四钱，水盏半，枣一枚，姜三片，煎七分，去滓，食前服之。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁金不及，炎火乃行。”金不及，火乘之，木侮之。理论上考虑心、肺、肝，泻火、扶金、柔木。因“炎火乃行”，故以泻火为要。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肺虚感热，咳嗽喘满，自汗衄血，肩背瞀重，血便注下；或脑户连囟顶痛，发热口疮，心痛。",
                "compositionSources": [
                        "https://daizhige.org/%E5%8C%BB%E8%97%8F/%E4%B8%89%E5%9B%A0%E6%9E%81%E4%B8%80%E7%97%85%E8%AF%81%E6%96%B9%E8%AE%BA.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-07",
                "name": "苁蓉牛膝汤",
                "yearStem": "丁",
                "yearLabel": "丁年",
                "yun": "木",
                "type": "不及",
                "indication": "肝气虚；胁痛；小腹痛；中气清冷；肠鸣；溏泄；咳嗽；流鼻涕",
                "herbs": [
                        {
                                "name": "肉苁蓉",
                                "processing": "酒浸",
                                "dose": "各等份"
                        },
                        {
                                "name": "牛膝",
                                "processing": "酒浸",
                                "dose": "各等份"
                        },
                        {
                                "name": "木瓜干",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "白芍药",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "熟地黄",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "当归",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各等份"
                        }
                ],
                "usage": "上为剉散。每服四钱，水盏半，姜三片、乌梅半个，煎七分，去滓，食前服。筋痿脚弱，镑鹿角屑同煎。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁木不及，燥乃大行。”木不及，金乘之，土侮之。理论上考虑肺、肝、脾，抑金、柔木、泻土。因“燥乃大行”，故以润燥为主，结合实际，兼顾其他。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肝虚为燥热所伤，胠胁并小腹痛，肠鸣溏泄，或发热，遍体疮疡，咳嗽肢满，鼻鼽。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-08",
                "name": "白术厚朴汤",
                "yearStem": "己",
                "yearLabel": "己年",
                "yun": "土",
                "type": "不及",
                "indication": "脾病；腹满；善怒（木克土）；寒（土不克水）；胸胁痛；食少；无味等",
                "herbs": [
                        {
                                "name": "白术",
                                "processing": "",
                                "dose": "各三两"
                        },
                        {
                                "name": "厚朴",
                                "processing": "姜炒",
                                "dose": "各三两"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤洗",
                                "dose": "各三两"
                        },
                        {
                                "name": "桂心",
                                "processing": "",
                                "dose": "各三两"
                        },
                        {
                                "name": "藿香",
                                "processing": "",
                                "dose": "各三两"
                        },
                        {
                                "name": "青皮",
                                "processing": "",
                                "dose": "各三两"
                        },
                        {
                                "name": "干姜",
                                "processing": "炮",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，姜三片、枣一枚，煎七分，去滓，食前服之。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁土不及，风乃大行。”土不及，木乘之，水侮之。理论上考虑肝、脾、肾，抑木，补土、泻水。因“风乃大行”，故以疏风为主。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治脾虚风冷所伤，心腹胀满疼痛，四肢筋骨重弱，肌肉瞤动酸[疒/斯]，善怒，霍乱吐泻。或胸胁暴痛，下引小腹，善太息，食少失味。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-09",
                "name": "五味子汤",
                "yearStem": "辛",
                "yearLabel": "辛年",
                "yun": "水",
                "type": "不及",
                "indication": "肾虚；腰膝疼；脾胃病（土克水）等",
                "herbs": [
                        {
                                "name": "五味子",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "附子",
                                "processing": "炮，去皮脐",
                                "dose": "各等分"
                        },
                        {
                                "name": "巴戟",
                                "processing": "去心",
                                "dose": "各等分"
                        },
                        {
                                "name": "鹿茸",
                                "processing": "燎去毛，酥炙",
                                "dose": "各等分"
                        },
                        {
                                "name": "山茱萸",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "熟地黄",
                                "processing": "",
                                "dose": "各等分"
                        },
                        {
                                "name": "杜仲",
                                "processing": "制炒",
                                "dose": "各等分"
                        }
                ],
                "usage": "上锉散。每服四钱，水盏半，姜七片，盐少许，煎七分，去滓，食前服之。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁水不及，湿乃大行。”水不及，土乘之，火侮之。理论上考虑脾、肾、心，燥土、温水、泻火。因湿乃大行，故以燥土为主。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": null,
                "alsoKnownAs": null,
                "modification": null,
                "indicationFromSanYin": "治肾虚坐卧湿地，腰膝重着疼痛，腹胀满，濡泄无度，步行艰难，足痿清厥；甚则浮肿，面色不常，或筋骨并辟，目视KT KT，膈中咽痛。",
                "compositionSources": [
                        "https://daizhige.org/%E5%8C%BB%E8%97%8F/%E4%B8%89%E5%9B%A0%E6%9E%81%E4%B8%80%E7%97%85%E8%AF%81%E6%96%B9%E8%AE%BA.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "wuyun-10",
                "name": "黄芪茯神汤",
                "yearStem": "癸",
                "yearLabel": "癸年",
                "yun": "火",
                "type": "不及",
                "indication": "心脏虚；腹满；寒中肠鸣；四肢无力（火不生土）",
                "herbs": [
                        {
                                "name": "黄芪",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "茯神",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "远志",
                                "processing": "去心，姜汁淹，炒",
                                "dose": "各等份"
                        },
                        {
                                "name": "紫河车",
                                "processing": "",
                                "dose": "各等份"
                        },
                        {
                                "name": "酸枣仁",
                                "processing": "炒",
                                "dose": "各等份"
                        }
                ],
                "usage": "上剉散。每服四大钱，水盏半，姜三片、枣一个，煎七分，去滓，食前服。",
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁火不及，寒乃大行。”火不及，水乘之，金侮之。理论上考虑肾、心、肺，温水、助火、泻金。因“寒乃大行”，故以温水为主。",
                "sourcePage": "P142",
                "ocrFlags": null,
                "nameInSource": "黄芪茯神明理汤",
                "alsoKnownAs": [
                        "黄芪茯神明理汤（底本名，『明理』为衍文）"
                ],
                "modification": null,
                "indicationFromSanYin": "治心虚挟寒，心胸中痛，两胁连肩背，肢满噎塞，郁冒，髋髀挛痛，不能屈伸。或下利溏泄，饮食不进，腹痛，手足痿痹，不能任身。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197709.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        }
];

    /** 六气配方六方（按司天分组） */
    const LIU_QI_FANG = [
        {
                "id": "liuqi-01",
                "name": "静顺汤",
                "sitian": "太阳寒水",
                "sitianBranches": "辰戌",
                "zaiquan": "太阴湿土",
                "zaiquanBranches": "丑未",
                "indication": "病寒湿身热头疼吐气郁中满痉病",
                "herbs": [
                        {
                                "name": "白茯苓",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "木瓜干",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "附子",
                                "processing": "炮，去皮脐",
                                "dose": "各三分"
                        },
                        {
                                "name": "牛膝",
                                "processing": "酒浸",
                                "dose": "各三分"
                        },
                        {
                                "name": "防风",
                                "processing": "去叉",
                                "dose": "各半两"
                        },
                        {
                                "name": "诃子",
                                "processing": "炮，去核",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        },
                        {
                                "name": "干姜",
                                "processing": "炮",
                                "dose": "各半两"
                        }
                ],
                "usage": "上为剉散。每服四大钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至小满加枸杞半两。小满至大暑去附片、木瓜、炮姜，加入参、枸杞、地榆、白芷、生姜各三分。大暑至秋风加石榴皮半两。秋风至小满用原方。小暑至大寒去牛膝，加当归、芍药、炒阿胶各三分。",
                "modificationItems": [
                        {
                                "period": "大寒至小满",
                                "text": "加枸杞半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "枸杞",
                                                "dose": "半两"
                                        }
                                ]
                        },
                        {
                                "period": "小满至大暑",
                                "text": "去附片、木瓜、炮姜，加入参、枸杞、地榆、白芷、生姜各三分。",
                                "action": "去/加",
                                "removed": [
                                        "附片",
                                        "木瓜",
                                        "炮姜"
                                ],
                                "herbs": [
                                        {
                                                "name": "入参",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "枸杞",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "地榆",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "白芷",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "生姜",
                                                "dose": "各三分"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至秋风",
                                "text": "加石榴皮半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "石榴皮",
                                                "dose": "半两"
                                        }
                                ]
                        },
                        {
                                "period": "秋风至小满",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        },
                        {
                                "period": "小暑至大寒",
                                "text": "去牛膝，加当归、芍药、炒阿胶各三分。",
                                "action": "去/加",
                                "removed": [
                                        "牛膝"
                                ],
                                "herbs": [
                                        {
                                                "name": "当归",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "芍药",
                                                "dose": "各三分"
                                        },
                                        {
                                                "name": "炒阿胶",
                                                "dose": "各三分"
                                        }
                                ]
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [
                        "「加入参」疑当作「加人参」",
                        "「大暑至秋风」「秋风至小满」之「秋风」疑当作「秋分」",
                        "时段序列重叠且非时序（大寒至小满/小满至大暑/大暑至秋风/秋风至小满/小暑至大寒），原文如此"
                ],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "其年自大寒至春分，宜去附子，加枸杞半两；自春分至小满，依前入附子、枸杞；自小满至大暑，去附子、木瓜、干姜，加人参、枸杞、地榆、香白芷、生姜各二分；自大暑至秋分，依正方，加石榴皮半两；自秋分至小雪，依正方；自小雪至大寒，去牛膝，加当归、芍药、阿胶炒各三分。",
                "indicationFromSanYin": "治辰戌岁，太阳司天，太阴在泉，病身热头痛，呕吐，气郁中满，瞀闷少气，足痿，注下赤白，肌腠疮疡，发为痈疽。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197712.html",
                        "https://daizhige.org/%E5%8C%BB%E8%97%8F/%E4%B8%89%E5%9B%A0%E6%9E%81%E4%B8%80%E7%97%85%E8%AF%81%E6%96%B9%E8%AE%BA.html",
                        "http://www.zydcd.com/zhongyi/268ch/"
                ],
                "compositionConfidence": "high",
                "compositionNote": "底本所据的方剂汇本作「各二分」，但殆知阁、中医大辞典、云端中医三家全文与dayi.org.cn 均作「各**三分**」，《东医宝鉴》折算同；本表从多数作三分。"
        },
        {
                "id": "liuqi-02",
                "name": "审平汤",
                "sitian": "阳明燥金",
                "sitianBranches": "卯酉",
                "zaiquan": "少阴君火",
                "zaiquanBranches": "子午",
                "indication": "中热面浮鼻出血便黄赤痛肿便血",
                "herbs": [
                        {
                                "name": "远志",
                                "processing": "去心，姜制炒",
                                "dose": "各一两"
                        },
                        {
                                "name": "紫檀香",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "天门冬",
                                "processing": "去心",
                                "dose": "各三分"
                        },
                        {
                                "name": "山茱萸",
                                "processing": "",
                                "dose": "各三分"
                        },
                        {
                                "name": "白术",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "白芍药",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        },
                        {
                                "name": "生姜",
                                "processing": "",
                                "dose": "各半两"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至春分加白茯苓、半夏、紫苏、生姜各半两。春分至小满加元参、白薇各半两。小满至大暑去远芷、山萸肉、白术，加丹参、泽泻各半两。大暑至秋分去远芷、白术，加枣仁、车前子各半两。秋分至大寒用原方。",
                "modificationItems": [
                        {
                                "period": "大寒至春分",
                                "text": "加白茯苓、半夏、紫苏、生姜各半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "白茯苓",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "半夏",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "紫苏",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "生姜",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "春分至小满",
                                "text": "加元参、白薇各半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "元参",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "白薇",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "小满至大暑",
                                "text": "去远芷、山萸肉、白术，加丹参、泽泻各半两。",
                                "action": "去/加",
                                "removed": [
                                        "远芷",
                                        "山萸肉",
                                        "白术"
                                ],
                                "herbs": [
                                        {
                                                "name": "丹参",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "泽泻",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至秋分",
                                "text": "去远芷、白术，加枣仁、车前子各半两。",
                                "action": "去/加",
                                "removed": [
                                        "远芷",
                                        "白术"
                                ],
                                "herbs": [
                                        {
                                                "name": "枣仁",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "车前子",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "秋分至大寒",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [
                        "「远芷」两见，疑为「远志」之讹"
                ],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "自大寒至春分，加白茯苓、半夏（汤洗去滑）、紫苏、生姜各半两；自春分至小满，加玄参、白薇各半两；自小满至大暑，去远志、山茱萸、白术，加丹参、泽泻各半两；自大暑至秋分，去远志、白术，加酸枣仁、车前子各半两；自秋分直至大寒，并依正方。",
                "indicationFromSanYin": "治卯酉之岁，阳明司天，少阴在泉，病者中热，面浮鼻鼽，小便赤黄，甚则淋，或疠气行，善暴仆，振谵妄，寒疟，痈肿，便血。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197712.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": "底本作「远芷」，通行本作「远志」，已正。"
        },
        {
                "id": "liuqi-03",
                "name": "升明汤",
                "sitian": "少阳相火",
                "sitianBranches": "寅申",
                "zaiquan": "厥阴风木",
                "zaiquanBranches": "巳亥",
                "indication": "气郁热；血溢；目赤；咳逆；萎；头痛；呕吐；心痛；痉病；与火相关疾病。",
                "herbs": [
                        {
                                "name": "紫檀香",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "车前子",
                                "processing": "炒",
                                "dose": "各半两"
                        },
                        {
                                "name": "青皮",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "半夏",
                                "processing": "汤洗",
                                "dose": "各半两"
                        },
                        {
                                "name": "酸枣仁",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "蔷蘼",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "生姜",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        }
                ],
                "usage": "上为剉散。每服四钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至春分加白薇、元参各半两。大暑至秋分加茯苓半两。秋分至小暑用原方。小暑至大寒加五味子半两。",
                "modificationItems": [
                        {
                                "period": "大寒至春分",
                                "text": "加白薇、元参各半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "白薇",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "元参",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至秋分",
                                "text": "加茯苓半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "茯苓",
                                                "dose": "半两"
                                        }
                                ]
                        },
                        {
                                "period": "秋分至小暑",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        },
                        {
                                "period": "小暑至大寒",
                                "text": "加五味子半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "五味子",
                                                "dose": "半两"
                                        }
                                ]
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [
                        "「秋分至小暑」时段不合历序，疑有误；且缺「春分至小满」「小满至大暑」段"
                ],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "自大寒至春分，加白薇、玄参各半两；自春分至小满，加丁香一钱；自小满至大暑，加漏芦、升麻、赤芍药各半两；自大暑至秋分，加茯苓半两；自秋分至小雪，依正方；自小雪至大寒，加五味子半两。",
                "indicationFromSanYin": "治寅申之岁，少阳相火司天，厥阴风木在泉，病者气郁热，血溢目赤，咳逆头痛，胁满呕吐，胸臆不利，聋瞑渴，身重心痛，阳气不藏，疮疡烦躁。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197712.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": "「蔷蘼」异写有墙蘼/蔷靡/蔷薇，保留底本所据文本。"
        },
        {
                "id": "liuqi-04",
                "name": "备化汤",
                "sitian": "太阴湿土",
                "sitianBranches": "丑未",
                "zaiquan": "太阳寒水",
                "zaiquanBranches": "辰戌",
                "indication": "关节不利筋脉拘急身重腰疼",
                "herbs": [
                        {
                                "name": "木瓜干",
                                "processing": "",
                                "dose": "各一两"
                        },
                        {
                                "name": "茯神",
                                "processing": "去木",
                                "dose": "各一两"
                        },
                        {
                                "name": "牛膝",
                                "processing": "酒浸",
                                "dose": "各三分"
                        },
                        {
                                "name": "附子",
                                "processing": "炮，去皮脐",
                                "dose": "各三分"
                        },
                        {
                                "name": "熟地黄",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "覆盆子",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "",
                                "dose": "一分"
                        },
                        {
                                "name": "生姜",
                                "processing": "",
                                "dose": "三分"
                        }
                ],
                "usage": "上为剉散。每服四大钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至春分用原方。春分至小满去附片，加天麻、防风各半两。小满至大暑加泽泻三分。大暑至大寒用原方。",
                "modificationItems": [
                        {
                                "period": "大寒至春分",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        },
                        {
                                "period": "春分至小满",
                                "text": "去附片，加天麻、防风各半两。",
                                "action": "去/加",
                                "removed": [
                                        "附片"
                                ],
                                "herbs": [
                                        {
                                                "name": "天麻",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "防风",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "小满至大暑",
                                "text": "加泽泻三分。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "泽泻",
                                                "dose": "三分"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至大寒",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "自大寒至春分，依正方；自春分至小满，去附子，加天麻、防风各半两；自小满至大暑，加泽泻三分；自大暑直至大寒，并依正方。",
                "indicationFromSanYin": "治丑未之岁，太阴湿土司天，太阳寒水在泉，病者关节不利，筋脉拘急，身重痿弱，或温疠盛行，远近咸若，或胸腹满闷，甚则浮肿，寒疟血溢，腰痛。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197712.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": "「熟地黄」另一版本作「干地黄」，两存。"
        },
        {
                "id": "liuqi-05",
                "name": "正阳汤",
                "sitian": "少阴君火",
                "sitianBranches": "子午",
                "zaiquan": "阳明燥金",
                "zaiquanBranches": "卯酉",
                "indication": "热腰疼小便淋心痛咳鼻出血",
                "herbs": [
                        {
                                "name": "白薇",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "玄参",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "川芎",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "桑白皮",
                                "processing": "炙",
                                "dose": "各半两"
                        },
                        {
                                "name": "当归",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "芍药",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "旋覆花",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        },
                        {
                                "name": "生姜",
                                "processing": "",
                                "dose": "各半两"
                        }
                ],
                "usage": "上剉散。每服四钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至春分加杏仁、升麻各半两。春分至小满加茯苓、车前子各半两。小满至大暑加杏仁、麻仁各一分。大暑至秋分加荆芥、茵陈各一分。秋分至小暑用原方。小暑至大寒加苏子半两。",
                "modificationItems": [
                        {
                                "period": "大寒至春分",
                                "text": "加杏仁、升麻各半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "杏仁",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "升麻",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "春分至小满",
                                "text": "加茯苓、车前子各半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "茯苓",
                                                "dose": "各半两"
                                        },
                                        {
                                                "name": "车前子",
                                                "dose": "各半两"
                                        }
                                ]
                        },
                        {
                                "period": "小满至大暑",
                                "text": "加杏仁、麻仁各一分。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "杏仁",
                                                "dose": "各一分"
                                        },
                                        {
                                                "name": "麻仁",
                                                "dose": "各一分"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至秋分",
                                "text": "加荆芥、茵陈各一分。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "荆芥",
                                                "dose": "各一分"
                                        },
                                        {
                                                "name": "茵陈",
                                                "dose": "各一分"
                                        }
                                ]
                        },
                        {
                                "period": "秋分至小暑",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        },
                        {
                                "period": "小暑至大寒",
                                "text": "加苏子半两。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "苏子",
                                                "dose": "半两"
                                        }
                                ]
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [
                        "「秋分至小暑」时段不合历序，疑有误"
                ],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "自大寒至春分，加杏仁、升麻各半两；自春分至小满，加茯苓、车前子各半两；自小满至大暑，加杏仁、麻仁各一分；自大暑至秋分，加荆芥、茵陈各一分；自秋分至小雪，依正方；自小雪至大寒，加紫苏子半两。",
                "indicationFromSanYin": "治子午之岁，少阴君火司天，阳明燥金在泉，病者关节禁固，腰痛，气郁热，小便淋，目赤心痛，寒热更作，咳喘。或鼻鼽，嗌咽吐饮，发黄瘅，喘，甚则连小腹而作寒中，悉主之。",
                "compositionSources": [
                        "https://www.fane8.com/book/173/197712.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        },
        {
                "id": "liuqi-06",
                "name": "敷和汤",
                "sitian": "厥阴风木",
                "sitianBranches": "巳亥",
                "zaiquan": "少阳相火",
                "zaiquanBranches": "寅申",
                "indication": "中热右胁痛耳鸣聋黄疽感冒",
                "herbs": [
                        {
                                "name": "半夏",
                                "processing": "汤洗",
                                "dose": "各半两"
                        },
                        {
                                "name": "枣子",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "五味子",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "枳实",
                                "processing": "麸炒",
                                "dose": "各半两"
                        },
                        {
                                "name": "茯苓",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "诃子",
                                "processing": "炮，去核",
                                "dose": "各半两"
                        },
                        {
                                "name": "干姜",
                                "processing": "炮",
                                "dose": "各半两"
                        },
                        {
                                "name": "橘皮",
                                "processing": "",
                                "dose": "各半两"
                        },
                        {
                                "name": "甘草",
                                "processing": "炙",
                                "dose": "各半两"
                        }
                ],
                "usage": "上为锉散。每服四钱，水盏半，煎七分，去滓，食前服。",
                "modification": "大寒至春分加鼠粘八分。春分至小满加麦门冬、山药各三钱。小满至大暑加紫苑三分。大暑至秋分加泽泻、山棱仁各五钱。秋分至大寒用原方。",
                "modificationItems": [
                        {
                                "period": "大寒至春分",
                                "text": "加鼠粘八分。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "鼠粘",
                                                "dose": "八分"
                                        }
                                ]
                        },
                        {
                                "period": "春分至小满",
                                "text": "加麦门冬、山药各三钱。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "麦门冬",
                                                "dose": "各三钱"
                                        },
                                        {
                                                "name": "山药",
                                                "dose": "各三钱"
                                        }
                                ]
                        },
                        {
                                "period": "小满至大暑",
                                "text": "加紫苑三分。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "紫苑",
                                                "dose": "三分"
                                        }
                                ]
                        },
                        {
                                "period": "大暑至秋分",
                                "text": "加泽泻、山棱仁各五钱。",
                                "action": "加",
                                "herbs": [
                                        {
                                                "name": "泽泻",
                                                "dose": "各五钱"
                                        },
                                        {
                                                "name": "山棱仁",
                                                "dose": "各五钱"
                                        }
                                ]
                        },
                        {
                                "period": "秋分至大寒",
                                "text": "用原方。",
                                "action": "原方",
                                "herbs": []
                        }
                ],
                "sourcePage": "P143",
                "ocrFlags": [
                        "「黄疽」当作「黄疸」",
                        "「紫苑」当作「紫菀」",
                        "「山棱仁」药名可疑",
                        "「鼠粘」当为「鼠粘子」之省"
                ],
                "nameInSource": null,
                "alsoKnownAs": null,
                "modificationFromSanYin": "自大寒至春分，加鼠粘子一分；自春分至小满，加麦门冬（去心）、山药各一分；自小满至大暑，加紫菀一分；自大暑至秋分，加泽泻、山栀仁各一分；自秋分直至大寒，并依正方。",
                "indicationFromSanYin": "治巳亥之岁，厥阴风木司天，少阳相火在泉，病者中热，而反右胁下寒，耳鸣，泪出掉眩，燥湿相搏，民病黄瘅浮肿，时作瘟疠。",
                "compositionSources": [
                        "https://daizhige.org/%E5%8C%BB%E8%97%8F/%E4%B8%89%E5%9B%A0%E6%9E%81%E4%B8%80%E7%97%85%E8%AF%81%E6%96%B9%E8%AE%BA.html",
                        "https://ypk.39.net/f30698.html"
                ],
                "compositionConfidence": "high",
                "compositionNote": null
        }
];

    /** 4.制方依据（P141–P142 全文分 3 段） */
    const ZHI_FANG_YI_JU = [
        "4.制方依据",
        [
                "P141",
                "P142"
        ],
        [
                "五运太过、不及临证方药依据《素问·气交变大论》而制定，以岁运太过、不及的发病特点而立方，五运（小运）主客太少可根据客主之间的相互关系，结合实际，参照运用五运（岁运）太过、不及临证方药。",
                "五运太过、不及之发病关系源于《内经》五行生克乘侮理论，《素问·五运行大论》云：“气有余，则制己所胜而侮所不胜；其不及，则己所不胜侮而乘之，己所胜轻而侮之。”从理论上讲，临证要充分考虑太过、不及之气与乘侮之所之间的影响，但实际临床中，要考虑客观表现，针对致病根源，抓住肯繁，解决实际问题。",
                "《素问·气交变大论》在岁运太过、不及中论述了各种病症，全与本脏及乘侮之所相关，个人认为，其所论为一岁之中可能发生的各种病症，是一岁中的一般规律，因人、因地、因时而宜，实际临床实践中发现确实如此，故邹氏五运六气临证方不以其所列病症制方，而以运气之机立法，设置灵活的五运太过、不及临证方。"
        ],
        "第3段跨页拼接：P141 末「而以运气之机立」＋P142 首「法，设置灵活的五运太过、不及临证方。」"
];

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
        HAS_HERBS: true
    };
});
