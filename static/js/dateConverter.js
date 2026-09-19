/**
 * 日期转干支转换器（大寒历）基于lunar.js
 */
(function (global) {
    'use strict';
    
    // 辅助函数：根据公历年份计算干支（不考虑节气，直接年份数字计算）
    function yearToGanZhi(year) {
        var ganIndex = (year - 3) % 10;
        if (ganIndex <= 0) ganIndex += 10;
        var zhiIndex = (year - 3) % 12;
        if (zhiIndex <= 0) zhiIndex += 12;
        return LunarUtil.GAN[ganIndex] + LunarUtil.ZHI[zhiIndex];
    }

    var DateConverter = {
        /**
         * 根据公历日期计算年命干支（大寒历）
         */
        getNianmingGanZhiBySolar: function(year, month, day) {
            if (year < 1900 || year > 3000) {
                console.error('年份超出范围:', year);
                return null;
            }
            if (typeof Lunar === 'undefined' || typeof Solar === 'undefined' || typeof LunarUtil === 'undefined') {
                console.error('lunar.js未加载');
                return null;
            }
            // 获取大寒的儒略日
            var lunarYear = LunarYear.fromYear(year);
            var jds = lunarYear.getJieQiJulianDays();
            // 大寒在节气列表中的索引：根据LunarUtil.JIE_QI_IN_USE，第4个是大寒（索引3）
            var daHanJD = jds[3];
            var daHanSolar = Solar.fromJulianDay(daHanJD);
            var birthSolar = Solar.fromYmd(year, month, day);
            // 比较公历日期（忽略时分秒，只需比较日期）
            var birthDate = new Date(year, month-1, day);
            var daHanDate = new Date(daHanSolar.getYear(), daHanSolar.getMonth()-1, daHanSolar.getDay());
            if (birthDate >= daHanDate) {
                return yearToGanZhi(year);
            } else {
                return yearToGanZhi(year - 1);
            }
        },
        getNianmingGanZhiByLunar: function(year, month, day, isLeap) {
            if (typeof Lunar === 'undefined') return null;
            // 农历转公历
            var lunarMonth = isLeap ? -month : month;
            var lunar = Lunar.fromYmd(year, lunarMonth, day);
            if (!lunar) return null;
            var solar = lunar.getSolar();
            return this.getNianmingGanZhiBySolar(solar.getYear(), solar.getMonth(), solar.getDay());
        },
        getDayGanZhiBySolar: function(year, month, day) {
            if (typeof Lunar === 'undefined' || typeof Solar === 'undefined') return null;
            var solar = Solar.fromYmd(year, month, day);
            var lunar = solar.getLunar();
            return lunar.getDayInGanZhi();
        },
        getDayGanZhiByLunar: function(year, month, day, isLeap) {
            if (typeof Lunar === 'undefined') return null;
            var lunarMonth = isLeap ? -month : month;
            var lunar = Lunar.fromYmd(year, lunarMonth, day);
            if (!lunar) return null;
            var solar = lunar.getSolar();
            return this.getDayGanZhiBySolar(solar.getYear(), solar.getMonth(), solar.getDay());
        }
    };
    
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DateConverter;
    } else {
        global.DateConverter = DateConverter;
    }
})(typeof window !== 'undefined' ? window : this);