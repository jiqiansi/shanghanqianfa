/**
 * static/js/algorithms/dingbu_fangJi.js
 *
 * 《伤寒钤法》丁部一 · 运气学配方（纯数据表）
 *
 * 纯函数/纯数据模块：无 DOM 依赖、无全局副作用。
 *
 * ── 依据 ──
 * P140–P143「丁部 伤寒五运推算法 / 一、运气学配方」：
 *   2.五运太过方药（5 方）、3.五运不及方药（5 方）→ 合为「十个五运配方」
 *   5.六气临证方药（6 方）→「六个六气配方」
 *   4.制方依据 3 段
 *
 * ⚠️ 重要事实（抽取时已对全书 153 页检索核对）：
 *   书中这 16 方**只给出了方名、对应岁运/司天、主治证候、加减化裁**，
 *   **没有**任何一方写出药物组成与剂量、用法、方歌。
 *   因此 herbs / usage / verse 字段一律为 null，**不得凭空补写**；
 *   要补齐须查原书影印本或《三因极一病证方论》对勘。
 *
 * ❗待人工确认（OCR 存疑，见 /tmp/shanghan-book/specs/wuyun_liuqi_fang.md §8）：
 *   方名「黄芪茯神明理汤」疑为「黄芪茯神汤」；「静顺汤」加减中
 *   「加入参」「秋风」等疑为「加人参」「秋分」；「审平汤」之「远芷」疑「远志」；
 *   「敷和汤」之「黄疽」疑「黄疸」、「紫苑」疑「紫菀」；「苍术汤」之「燥泄」疑「飧泄」。
 *   以上一律**保留原文**，只在 ocrFlags 中标注。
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
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁土太过，雨湿流行，肾水受邪。”岁土太过，脾气上从，乘水侮木。土乘水则土愈湿，土侮木则木郁。理论考虑肝、脾、肾。实际治以泻土为要。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-02",
                "name": "川连茯苓汤",
                "yearStem": "丙",
                "yearLabel": "丙年",
                "yun": "水",
                "type": "太过",
                "indication": "水克火心受到伤害；心热；手足腹肿痛；咳；自汗；便血等等（侮土，脾不统血）",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁水太过，寒气流行，邪害心火。”岁水太过，肾气上从，乘火侮土，乘火则火弱，侮土增寒湿。理论考虑肾、心、脾，实际以泻水为要。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-03",
                "name": "麦门冬汤",
                "yearStem": "戊",
                "yearLabel": "戊年",
                "yun": "火",
                "type": "太过",
                "indication": "肺受邪；咳嗽；耳聋；泄泻；胸胁痛；两臂痛等",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁火太过，炎暑流行，金肺受邪。”岁火太过，心气上从，乘金侮水，火乘金则愈燥，火侮水则交争。理论上考虑心、肺、肾，临证实际以泻火为要。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-04",
                "name": "牛膝木瓜汤",
                "yearStem": "庚",
                "yearLabel": "庚年",
                "yun": "金",
                "type": "太过",
                "indication": "肝受邪；小腹痛；耳聋；目赤；肩背等肝经、胆经经过地方有疼痛",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁金太过，燥气流行，肝木受邪。”岁金太过，肺气上从，乘木侮火，乘木则肝燥，侮火则燥热。理论考虑肺、肝、心，实际以泻金为要。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-05",
                "name": "苍术汤",
                "yearStem": "壬",
                "yearLabel": "壬年",
                "yun": "木",
                "type": "太过",
                "indication": "脾胃病；燥泄腹满；肝病；善怒；晕",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁木太过，风气流行，脾土受邪。”岁木太过，乘土侮金，理论上以泻肝、补脾、润肺为法，临床实际以泻肝为要，岁木太过，肝气上从，解决发病原因为肯繁，临证结合实际加减。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-06",
                "name": "紫菀汤",
                "yearStem": "乙",
                "yearLabel": "乙年",
                "yun": "金",
                "type": "不及",
                "indication": "咳喘。肩背痛；流鼻涕；血便；心痛；口疮（火克金）等",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁金不及，炎火乃行。”金不及，火乘之，木侮之。理论上考虑心、肺、肝，泻火、扶金、柔木。因“炎火乃行”，故以泻火为要。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-07",
                "name": "苁蓉牛膝汤",
                "yearStem": "丁",
                "yearLabel": "丁年",
                "yun": "木",
                "type": "不及",
                "indication": "肝气虚；胁痛；小腹痛；中气清冷；肠鸣；溏泄；咳嗽；流鼻涕",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁木不及，燥乃大行。”木不及，金乘之，土侮之。理论上考虑肺、肝、脾，抑金、柔木、泻土。因“燥乃大行”，故以润燥为主，结合实际，兼顾其他。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-08",
                "name": "白术厚朴汤",
                "yearStem": "己",
                "yearLabel": "己年",
                "yun": "土",
                "type": "不及",
                "indication": "脾病；腹满；善怒（木克土）；寒（土不克水）；胸胁痛；食少；无味等",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁土不及，风乃大行。”土不及，木乘之，水侮之。理论上考虑肝、脾、肾，抑木，补土、泻水。因“风乃大行”，故以疏风为主。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-09",
                "name": "五味子汤",
                "yearStem": "辛",
                "yearLabel": "辛年",
                "yun": "水",
                "type": "不及",
                "indication": "肾虚；腰膝疼；脾胃病（土克水）等",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁水不及，湿乃大行。”水不及，土乘之，火侮之。理论上考虑脾、肾、心，燥土、温水、泻火。因湿乃大行，故以燥土为主。",
                "sourcePage": "P142",
                "ocrFlags": null
        },
        {
                "id": "wuyun-10",
                "name": "黄芪茯神明理汤",
                "yearStem": "癸",
                "yearLabel": "癸年",
                "yun": "火",
                "type": "不及",
                "indication": "心脏虚；腹满；寒中肠鸣；四肢无力（火不生土）",
                "herbs": null,
                "usage": null,
                "verse": null,
                "theoryText": "《素问·气交变大论》云：“岁火不及，寒乃大行。”火不及，水乘之，金侮之。理论上考虑肾、心、肺，温水、助火、泻金。因“寒乃大行”，故以温水为主。",
                "sourcePage": "P142",
                "ocrFlags": null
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
                "herbs": null,
                "usage": null,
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
                ]
        },
        {
                "id": "liuqi-02",
                "name": "审平汤",
                "sitian": "阳明燥金",
                "sitianBranches": "卯酉",
                "zaiquan": "少阴君火",
                "zaiquanBranches": "子午",
                "indication": "中热面浮鼻出血便黄赤痛肿便血",
                "herbs": null,
                "usage": null,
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
                ]
        },
        {
                "id": "liuqi-03",
                "name": "升明汤",
                "sitian": "少阳相火",
                "sitianBranches": "寅申",
                "zaiquan": "厥阴风木",
                "zaiquanBranches": "巳亥",
                "indication": "气郁热；血溢；目赤；咳逆；萎；头痛；呕吐；心痛；痉病；与火相关疾病。",
                "herbs": null,
                "usage": null,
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
                ]
        },
        {
                "id": "liuqi-04",
                "name": "备化汤",
                "sitian": "太阴湿土",
                "sitianBranches": "丑未",
                "zaiquan": "太阳寒水",
                "zaiquanBranches": "辰戌",
                "indication": "关节不利筋脉拘急身重腰疼",
                "herbs": null,
                "usage": null,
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
                "ocrFlags": []
        },
        {
                "id": "liuqi-05",
                "name": "正阳汤",
                "sitian": "少阴君火",
                "sitianBranches": "子午",
                "zaiquan": "阳明燥金",
                "zaiquanBranches": "卯酉",
                "indication": "热腰疼小便淋心痛咳鼻出血",
                "herbs": null,
                "usage": null,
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
                ]
        },
        {
                "id": "liuqi-06",
                "name": "敷和汤",
                "sitian": "厥阴风木",
                "sitianBranches": "巳亥",
                "zaiquan": "少阳相火",
                "zaiquanBranches": "寅申",
                "indication": "中热右胁痛耳鸣聋黄疽感冒",
                "herbs": null,
                "usage": null,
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
                ]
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
     * @returns {object|null}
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

    return {
        WU_YUN_FANG,
        LIU_QI_FANG,
        ZHI_FANG_YI_JU,
        YUN_BY_GAN,
        getWuYunFangByGan,
        getLiuQiFangBySitian,
        getLiuQiFangByZhi,
        /** 书中是否给出方剂组成 —— 恒为 false，供 UI 如实提示 */
        HAS_HERBS: false
    };
});
