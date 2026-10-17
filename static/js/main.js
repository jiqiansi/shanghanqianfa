// static/js/main.js - 伤寒钤法页面完整修复脚本（基于lunar.js，年命改用大寒历）
(function() {
    document.addEventListener('DOMContentLoaded', function() {
        initDropdowns();                 // 初始化下拉框
        bindInputMethodToggle();         // 输入方式切换（手动/日期）
        bindTabSwitching();              // 公历/农历选项卡切换
        bindAutoUpdateEvents();          // 日期变化自动更新干支
        bindLunarDayRefresh();           // 农历年/月变化时刷新「日」下拉框
        bindConvertButton();             // 保留“转换为干支”按钮
        bindEasterEgg();                 // 彩蛋
        autoFillFromLocalStorage();       // 从 localStorage 填充生日

        // 页面加载完成后，立即根据默认日期更新干支
        setTimeout(function() {
            updateGanZhiFromDateSelections();
        }, 50);
    });

    // ---------- 初始化所有下拉框（年份、月份、日期）----------
    function initDropdowns() {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        const currentDay = new Date().getDate();

        // 年份下拉框（1900-2100）
        // **出生年与得病年默认值不同**：
        //   得病年 → 今年（今天得病是最常见场景）
        //   出生年 → 1990（成年人中位年龄；原来默认今年等于"新生儿"，
        //            实际用户每次都要从 2026 往回翻三十多格，2026-10-17 修）
        const BIRTH_DEFAULT_YEAR = 1990;
        const yearDefaults = {
            'birth-solar-year': BIRTH_DEFAULT_YEAR,
            'birth-lunar-year': BIRTH_DEFAULT_YEAR,
            'sick-solar-year': currentYear,
            'sick-lunar-year': currentYear
        };
        Object.keys(yearDefaults).forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;
            const want = yearDefaults[id];
            select.innerHTML = '';
            for (let y = 1900; y <= 2100; y++) {
                const option = document.createElement('option');
                option.value = y;
                option.textContent = y + '年';
                if (y === want) option.selected = true;
                select.appendChild(option);
            }
        });

        // 公历月份下拉框（1-12，默认当前月）
        const solarMonthSelectors = ['birth-solar-month', 'sick-solar-month'];
        solarMonthSelectors.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;
            select.innerHTML = '';
            for (let m = 1; m <= 12; m++) {
                const option = document.createElement('option');
                option.value = m;
                option.textContent = m + '月';
                if (m === currentMonth) option.selected = true;
                select.appendChild(option);
            }
        });

        // 农历月份下拉框（正月~腊月，默认正月）
        const lunarMonthSelectors = ['birth-lunar-month', 'sick-lunar-month'];
        const lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月',
                             '七月', '八月', '九月', '十月', '冬月', '腊月'];
        lunarMonthSelectors.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;
            select.innerHTML = '';
            lunarMonths.forEach((name, index) => {
                const option = document.createElement('option');
                option.value = index + 1;
                option.textContent = name;
                if (index === 0) option.selected = true; // 默认正月
                select.appendChild(option);
            });
        });

        // 初始化日期下拉框
        updateSolarDayDropdown('birth-solar-day', currentYear, currentMonth, currentDay);
        updateSolarDayDropdown('sick-solar-day', currentYear, currentMonth, currentDay);
        updateLunarDayDropdown('birth-lunar-day', currentYear, 1, 1); // 默认初一
        updateLunarDayDropdown('sick-lunar-day', currentYear, 1, 1);
    }

    // 更新公历日期下拉框
    function updateSolarDayDropdown(selectId, year, month, defaultDay = 1) {
        const select = document.getElementById(selectId);
        if (!select) return;
        const daysInMonth = new Date(year, month, 0).getDate();
        select.innerHTML = '';
        for (let d = 1; d <= daysInMonth; d++) {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d + '日';
            if (d === defaultDay) option.selected = true;
            select.appendChild(option);
        }
    }

    // 更新农历日期下拉框（基于lunar.js）
    // @param {boolean} [isLeap] 是否闰月（闰月天数与平月不同）
    function updateLunarDayDropdown(selectId, year, month, defaultDay = 1, isLeap = false) {
        const select = document.getElementById(selectId);
        if (!select) return;
        let maxDays = 30;
        if (typeof Lunar !== 'undefined' && typeof LunarYear !== 'undefined') {
            try {
                const lunarYear = LunarYear.fromYear(year);
                // 闰月用负数月序取月，取不到时退回平月
                let lunarMonth = isLeap ? lunarYear.getMonth(-month) : null;
                if (!lunarMonth) lunarMonth = lunarYear.getMonth(month); // 取非闰月
                if (lunarMonth) {
                    maxDays = lunarMonth.getDayCount();
                }
            } catch (e) {
                console.warn('获取农历月份天数失败，使用默认30天', e);
            }
        }
        // 保留原选中日，但不得超过本月天数（例如腊月三十 → 切换到只有二十九的月份）
        if (defaultDay > maxDays) defaultDay = maxDays;
        if (defaultDay < 1) defaultDay = 1;
        select.innerHTML = '';
        for (let d = 1; d <= maxDays; d++) {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = getLunarDayText(d);
            if (d === defaultDay) option.selected = true;
            select.appendChild(option);
        }
    }

    // 农历日期中文显示
    function getLunarDayText(day) {
        const dayMap = {
            1: '初一', 2: '初二', 3: '初三', 4: '初四', 5: '初五',
            6: '初六', 7: '初七', 8: '初八', 9: '初九', 10: '初十',
            11: '十一', 12: '十二', 13: '十三', 14: '十四', 15: '十五',
            16: '十六', 17: '十七', 18: '十八', 19: '十九', 20: '二十',
            21: '廿一', 22: '廿二', 23: '廿三', 24: '廿四', 25: '廿五',
            26: '廿六', 27: '廿七', 28: '廿八', 29: '廿九', 30: '三十'
        };
        return dayMap[day] || day + '日';
    }

    // ---------- 输入方式切换（手动/日期）----------
    function bindInputMethodToggle() {
        document.querySelectorAll('.input-method-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.input-method-option').forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                const method = this.getAttribute('data-method');
                const manualDiv = document.querySelector('.manual-input');
                const dateDiv = document.querySelector('.date-input-section');
                manualDiv.classList.toggle('active', method === 'manual');
                dateDiv.classList.toggle('active', method === 'date');

                // 如果切换到日期模式，立即更新干支预览
                if (method === 'date') {
                    updateGanZhiFromDateSelections();
                }
            });
        });
    }

    // ---------- 公历/农历选项卡切换 ----------
    function bindTabSwitching() {
        document.querySelectorAll('.tab-item').forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.getAttribute('data-tab');
                const parentSection = this.closest('.birth-date-section, .sick-date-section');
                if (!parentSection) return;

                parentSection.querySelectorAll('.tab-item').forEach(item => item.classList.remove('active'));
                parentSection.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

                this.classList.add('active');
                document.getElementById(tabId).classList.add('active');

                // 切换后重新计算干支
                updateGanZhiFromDateSelections();
            });
        });
    }

    // ---------- 日期变化自动更新干支 ----------
    function bindAutoUpdateEvents() {
        const dateSelectors = [
            '#birth-solar-year', '#birth-solar-month', '#birth-solar-day',
            '#birth-lunar-year', '#birth-lunar-month', '#birth-lunar-day',
            '#sick-solar-year', '#sick-solar-month', '#sick-solar-day',
            '#sick-lunar-year', '#sick-lunar-month', '#sick-lunar-day',
            '#birth-leap-month', '#sick-leap-month'
        ];
        dateSelectors.forEach(selector => {
            const el = document.querySelector(selector);
            if (el) {
                el.addEventListener('change', function() {
                    updateGanZhiFromDateSelections();
                });
            }
        });
    }

    // ---------- 农历年/月变化 → 刷新对应的「日」下拉框 ----------
    // 缺陷修复：此前切换农历月份时，日下拉框仍停留在上一月（如腊月三十切到只有廿九的月），
    // 导致可选日期与月份不匹配。
    function bindLunarDayRefresh() {
        const pairs = [
            { yearId: 'birth-lunar-year', monthId: 'birth-lunar-month', dayId: 'birth-lunar-day', leapId: 'birth-leap-month' },
            { yearId: 'sick-lunar-year',  monthId: 'sick-lunar-month',  dayId: 'sick-lunar-day',  leapId: 'sick-leap-month' }
        ];
        pairs.forEach(pair => {
            [pair.yearId, pair.monthId, pair.leapId].forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                el.addEventListener('change', function() {
                    refreshLunarDayDropdown(pair);
                });
            });
        });
    }

    // 依据当前农历年/月/闰月重算日下拉框，尽量保留用户已选日
    function refreshLunarDayDropdown(pair) {
        const yearEl = document.getElementById(pair.yearId);
        const monthEl = document.getElementById(pair.monthId);
        const dayEl = document.getElementById(pair.dayId);
        if (!yearEl || !monthEl || !dayEl) return;

        const year = parseInt(yearEl.value, 10);
        const month = parseInt(monthEl.value, 10);
        if (!year || !month) return;

        const isLeap = document.getElementById(pair.leapId)?.checked || false;
        const prevDay = parseInt(dayEl.value, 10) || 1;
        updateLunarDayDropdown(pair.dayId, year, month, prevDay, isLeap);
    }

    /**
     * 设置「年命/得病日」下拉框的值，并在值确实变化时派发 change 事件。
     *
     * 为什么必须派发 change：js.js 与 panels.js 都靠 change 事件重算盘面。
     * 旧代码直接写 `.value = ...`，导致日期模式自动换算出的干支只改了输入框，
     * 盘面仍停留在上一次结果（输入框与结果不一致）。
     */
    function setSelectValue(id, value) {
        const el = document.getElementById(id);
        if (!el || el.value === value) return;
        el.value = value;
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // 核心函数：根据当前选择的日期计算干支，并更新手动输入框和当前显示
    function updateGanZhiFromDateSelections() {
        if (typeof Solar === 'undefined' || typeof Lunar === 'undefined') {
            console.warn('lunar.js 未加载，无法更新干支');
            return;
        }
        // 确保 DateConverter 存在（大寒历函数）
        if (typeof DateConverter === 'undefined') {
            console.warn('DateConverter 未加载，年命干支将使用立春分界');
        }

        // ---------- 出生日期处理 ----------
        let birthYear, birthMonth, birthDay;
        const birthSolarActive = document.querySelector('#birth-solar')?.classList.contains('active');
        if (birthSolarActive) {
            // 公历选项卡
            birthYear = parseInt(document.getElementById('birth-solar-year')?.value);
            birthMonth = parseInt(document.getElementById('birth-solar-month')?.value);
            birthDay = parseInt(document.getElementById('birth-solar-day')?.value);
        } else {
            // 农历选项卡
            const lunarYear = parseInt(document.getElementById('birth-lunar-year')?.value);
            const lunarMonth = parseInt(document.getElementById('birth-lunar-month')?.value);
            const lunarDay = parseInt(document.getElementById('birth-lunar-day')?.value);
            const isLeap = document.getElementById('birth-leap-month')?.checked || false;
            if (lunarYear && lunarMonth && lunarDay) {
                const lunarMonthVal = isLeap ? -lunarMonth : lunarMonth;
                const birthLunar = Lunar.fromYmd(lunarYear, lunarMonthVal, lunarDay);
                if (birthLunar) {
                    const solar = birthLunar.getSolar();
                    birthYear = solar.getYear();
                    birthMonth = solar.getMonth();
                    birthDay = solar.getDay();
                }
            }
        }

        // 更新年命干支（使用大寒历）
        if (birthYear && birthMonth && birthDay) {
            let nianmingGanZhi = null;
            if (typeof DateConverter !== 'undefined') {
                nianmingGanZhi = DateConverter.getNianmingGanZhiBySolar(birthYear, birthMonth, birthDay);
            }
            // 如果 DateConverter 不可用，回退到立春分界（仅用于健壮性）
            if (!nianmingGanZhi) {
                const solar = Solar.fromYmd(birthYear, birthMonth, birthDay);
                const lunar = solar.getLunar();
                nianmingGanZhi = lunar.getYearInGanZhi();
            }
            if (nianmingGanZhi && nianmingGanZhi.length >= 2) {
                setSelectValue('year-gan', nianmingGanZhi[0]);
                setSelectValue('year-zhi', nianmingGanZhi[1]);
                document.getElementById('current-year').textContent = nianmingGanZhi;
            }
        }

        // ---------- 得病日期处理 ----------
        let sickLunar = null;
        const sickSolarActive = document.querySelector('#sick-solar')?.classList.contains('active');
        if (sickSolarActive) {
            const year = parseInt(document.getElementById('sick-solar-year')?.value);
            const month = parseInt(document.getElementById('sick-solar-month')?.value);
            const day = parseInt(document.getElementById('sick-solar-day')?.value);
            if (year && month && day) {
                const solar = Solar.fromYmd(year, month, day);
                sickLunar = solar.getLunar();
            }
        } else {
            const year = parseInt(document.getElementById('sick-lunar-year')?.value);
            const month = parseInt(document.getElementById('sick-lunar-month')?.value);
            const day = parseInt(document.getElementById('sick-lunar-day')?.value);
            const isLeap = document.getElementById('sick-leap-month')?.checked || false;
            if (year && month && day) {
                const lunarMonth = isLeap ? -month : month;
                sickLunar = Lunar.fromYmd(year, lunarMonth, day);
            }
        }

        // 更新得病日干支（日干支仍使用立春分界，即正常日干支）
        if (sickLunar) {
            const dayGanZhi = sickLunar.getDayInGanZhi();
            if (dayGanZhi && dayGanZhi.length >= 2) {
                setSelectValue('day-gan', dayGanZhi[0]);
                setSelectValue('day-zhi', dayGanZhi[1]);
                document.getElementById('current-day').textContent = dayGanZhi;
            }
        }

        // 调用外部更新函数（如果存在）
        if (typeof updateCurrentValues === 'function') {
            updateCurrentValues();
        }
    }

    // ---------- “转换为干支”按钮（手动触发）----------
    function bindConvertButton() {
        const convertBtn = document.getElementById('convert-btn');
        if (convertBtn) {
            convertBtn.addEventListener('click', function() {
                updateGanZhiFromDateSelections();
            });
        }
    }

    // ---------- 彩蛋 ----------
    function bindEasterEgg() {
        const title = document.getElementById('title');
        const overlay = document.getElementById('overlay');
        const easterEgg = document.getElementById('easter-egg');
        if (!title || !overlay || !easterEgg) return;

        let clickCount = 0;
        title.addEventListener('click', function() {
            clickCount++;
            if (clickCount === 5) {
                overlay.style.display = 'block';
                easterEgg.style.display = 'block';
                setTimeout(() => {
                    overlay.style.display = 'none';
                    easterEgg.style.display = 'none';
                    clickCount = 0;
                }, 3000);
            }
        });
    }

    // ---------- 从 localStorage 自动填充生日 ----------
    function autoFillFromLocalStorage() {
        const birthData = localStorage.getItem('birthData');
        if (!birthData) return;
        try {
            const birth = JSON.parse(birthData);
            if (typeof Solar === 'undefined' || typeof Lunar === 'undefined') {
                setTimeout(autoFillFromLocalStorage, 100);
                return;
            }
            const solar = Solar.fromYmd(parseInt(birth.year), parseInt(birth.month), parseInt(birth.day));
            const lunar = solar.getLunar();
            // 年命干支使用大寒历
            if (typeof DateConverter !== 'undefined') {
                const nianmingGanZhi = DateConverter.getNianmingGanZhiBySolar(birth.year, birth.month, birth.day);
                if (nianmingGanZhi && nianmingGanZhi.length >= 2) {
                    setSelectValue('year-gan', nianmingGanZhi[0]);
                    setSelectValue('year-zhi', nianmingGanZhi[1]);
                    document.getElementById('current-year').textContent = nianmingGanZhi;
                }
            } else {
                // 回退
                const nianmingGanZhi = lunar.getYearInGanZhi();
                setSelectValue('year-gan', nianmingGanZhi[0]);
                setSelectValue('year-zhi', nianmingGanZhi[1]);
                document.getElementById('current-year').textContent = nianmingGanZhi;
            }
            const genderSelect = document.getElementById('gender');
            if (genderSelect) genderSelect.value = birth.gender;
            document.getElementById('current-gender').textContent = birth.gender === 'male' ? '男' : '女';
            if (typeof updateCurrentValues === 'function') {
                updateCurrentValues();
            }
        } catch (e) {
            console.error('自动填充失败', e);
        }
    }
})();