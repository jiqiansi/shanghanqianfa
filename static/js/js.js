/**
 * js.js - 伤寒钤法排盘系统（修改版，调用核心模块）
 * 依赖：ShanghanCore.js
 */
document.addEventListener('DOMContentLoaded', function() {
    if (typeof ShanghanCore === 'undefined') {
        console.error('错误：ShanghanCore 未加载，请检查脚本顺序');
        return;
    }

    const tiangan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    const dizhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
    
    const yearGanSelect = document.getElementById('year-gan');
    const yearZhiSelect = document.getElementById('year-zhi');
    const dayGanSelect = document.getElementById('day-gan');
    const dayZhiSelect = document.getElementById('day-zhi');
    const genderSelect = document.getElementById('gender');
    
    yearGanSelect.value = "甲";
    yearZhiSelect.value = "子";
    dayGanSelect.value = "甲";
    dayZhiSelect.value = "子";
    updateCurrentValues();
    
    yearGanSelect.addEventListener('change', onInputChanged);
    yearZhiSelect.addEventListener('change', onInputChanged);
    dayGanSelect.addEventListener('change', onInputChanged);
    dayZhiSelect.addEventListener('change', onInputChanged);
    genderSelect.addEventListener('change', onInputChanged);

    /**
     * 干支/性别变化 → 同步顶部当前值并重算盘面。
     * 注：日期模式（main.js）自动换算干支时会派发 change 事件，
     * 因此这里也必须重算，否则会出现「输入框已更新、盘面还是旧结果」的不一致。
     */
    function onInputChanged() {
        updateCurrentValues();
        if (document.querySelector('.pan-section') &&
            !document.querySelector('.pan-section').classList.contains('hidden')) {
            calculatePan({ scroll: false });
        }
    }
    
    /**
     * 读取「太阳卯日/戌日取号策略」下拉框的值。
     * tubiao（默认）= 以书后半部分 P111＋四张太阳病附表为准（卯→坎、戌→廉）；
     * juan10 = 以卷十痉/湿/喝三特例为准。
     * 详见 shanghanCore.prefixTaiyang 注释与 docs/OPEN_QUESTIONS.md Q3。
     */
    function taiyangPolicy() {
        const el = document.getElementById('taiyang-policy');
        return el ? el.value : 'tubiao';
    }
    window.getTaiyangPolicy = taiyangPolicy;

    const calculateBtn = document.getElementById('calculate-btn');
    if (calculateBtn) {
        calculateBtn.addEventListener('click', function () { calculatePan(); });
        // 页面打开后先用默认干支生成一份盘面，避免盘区为空。
        // 首次渲染不滚动页面，否则一进页面就被拽到盘区、看不到顶部输入区。
        setTimeout(function () { calculatePan({ scroll: false }); }, 0);
    } else {
        console.error('找不到排盘计算按钮');
    }
    
    function updateCurrentValues() {
        const yearGan = yearGanSelect.value;
        const yearZhi = yearZhiSelect.value;
        const dayGan = dayGanSelect.value;
        const dayZhi = dayZhiSelect.value;
        const gender = genderSelect.value === 'male' ? '男' : '女';
        
        document.getElementById('current-year').textContent = yearGan + yearZhi;
        document.getElementById('current-day').textContent = dayGan + dayZhi;
        document.getElementById('current-gender').textContent = gender;
    }

    // 暴露为全局函数：main.js / qianfa.html 内联脚本会调用 updateCurrentValues()，
    // 此前它只存在于本闭包内，外部调用静默失效（缺陷修复）。
    window.updateCurrentValues = updateCurrentValues;
    
    /**
     * 排盘主流程
     * @param {{scroll?:boolean}} [options] scroll=false 时不滚动到盘区（首次自动渲染用）
     */
    function calculatePan(options) {
        const opts = options || {};
        console.log('开始排盘计算...');
        
        const yearGan = yearGanSelect.value;
        const yearZhi = yearZhiSelect.value;
        const dayGan = dayGanSelect.value;
        const dayZhi = dayZhiSelect.value;
        const gender = genderSelect.value;
        
        const nianmingGanZhi = yearGan + yearZhi;
        const dayGanZhi = dayGan + dayZhi;
        
        const result = ShanghanCore.calculate(nianmingGanZhi, dayGanZhi, gender,
            { taiyangSpecialPolicy: taiyangPolicy() });
        
        document.querySelector('.pan-section').classList.remove('hidden');
        document.querySelector('.result-section').classList.remove('hidden');
        if (opts.scroll !== false) {
            document.querySelector('.pan-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        document.getElementById('si-tian').textContent = result.siTian;
        document.getElementById('si-di').textContent = result.siDi;
        document.getElementById('si-ren').textContent = result.siRen;
        
        for (let i = 0; i < 16; i++) {
            const tian1El = document.getElementById('tian1-' + i);
            const tian2El = document.getElementById('tian2-' + i);
            const dipanEl = document.querySelector(`#pos${i} .dipan`);
            if (tian1El) tian1El.textContent = result.tian1[i] || "";
            if (tian2El) tian2El.textContent = result.tian2[i] || "";
            const dipanLayout = [
                "巳", "午", "未", "申",
                "辰", null, null, "酉",
                "卯", null, null, "戌",
                "寅", "丑", "子", "亥"
            ];
            if (dipanEl) dipanEl.textContent = dipanLayout[i] || "";
        }
        
        document.getElementById('disease-result').textContent = result.disease;
        document.getElementById('yaohao').textContent = result.yaohao;
        
        updateSweatDisplay(result.sweatResult);
        updateCoffinDisplay(result.coffinResult);
        updateMainDiseaseDisplay(result.mainDiseaseResult, yearGan, yearZhi, dayGan, dayZhi, gender);
        
        console.log('排盘计算完成');
    }
    
    function updateSweatDisplay(sweat) {
        document.getElementById('hancuo-day-gan').textContent = sweat.dayGan;
        document.getElementById('hancuo-disease-zhi').textContent = sweat.diseaseZhi;
        document.getElementById('hancuo-disease').textContent = sweat.diseaseName;
        document.getElementById('table1-result').textContent = sweat.table1Result;
        document.getElementById('wuyun-result').textContent = sweat.wuyunResult;
        document.getElementById('hancuo-gan').textContent = sweat.table1Result;
        document.getElementById('wuyun-desc').textContent = sweat.wuyunResult + "运";
        document.getElementById('hancuo-wuyun').textContent = sweat.wuyunResult;
        
        const hancuoDaysEl = document.getElementById('hancuo-days');
        hancuoDaysEl.innerHTML = '';
        sweat.hancuoRule.days.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.className = 'hancuo-day';
            dayEl.textContent = day + '日';
            hancuoDaysEl.appendChild(dayEl);
        });
        document.getElementById('hancuo-sentence').textContent = 
            `${sweat.hancuoRule.sentence} ，${sweat.hancuoRule.days.join('或')}日解`;
    }
    
    function updateCoffinDisplay(coffin) {
        const stepsEl = document.getElementById('guanmu-steps');
        stepsEl.innerHTML = `
            <div class="step">
                <div class="step-number">1</div>
                <div class="step-content">根据得病日干确定五运为 <strong>${coffin.wuyun}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">2</div>
                <div class="step-content">根据五运确定旺支为 <strong>${coffin.wangZhi}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">3</div>
                <div class="step-content">从旺支顺数到年命地支，共 <strong>${coffin.steps}</strong> 步</div>
            </div>
            <div class="step">
                <div class="step-number">4</div>
                <div class="step-content">从得病日干支顺推 <strong>${coffin.steps}</strong> 步，得新干支 <strong>${coffin.currentGan}${coffin.currentZhi}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">5</div>
                <div class="step-content">新天干五运为 <strong>${coffin.newWuyun}</strong>，新地支五行为 <strong>${coffin.zhiWuxing}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">6</div>
                <div class="step-content">对应棺墓歌诀：<strong>${coffin.verse}</strong></div>
            </div>
        `;
        document.getElementById('guanmu-verse').textContent = coffin.verse;
        document.getElementById('guanmu-interpretation').textContent = "具体解释需结合临床实际分析";
    }
    
    function updateMainDiseaseDisplay(main, yearGan, yearZhi, dayGan, dayZhi, gender) {
        document.getElementById('zhubing-result').textContent = main.zhubingGan;
        document.getElementById('xingliu-result').textContent = main.xingliuGan;
        document.getElementById('zhubing-organs').textContent = main.zhubingOrgans;
        document.getElementById('xingliu-organs').textContent = main.xingliuOrgans;
        document.getElementById('zhubing-song').textContent = main.zhubingSong;
        document.getElementById('xingliu-song').textContent = main.xingliuSong;
        
        const stepsHTML = `
            <div class="step">
                <div class="step-number">1</div>
                <div class="step-content">根据得病日干 <strong>${dayGan}</strong>，五虎遁得寅上天干 <strong>${main.yinGan}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">2</div>
                <div class="step-content">患者为 <strong>${gender === "male" ? "男" : "女"}</strong>，年命天干 <strong>${yearGan}</strong> 为 <strong>${["甲","丙","戊","庚","壬"].includes(yearGan) ? "阳" : "阴"}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">3</div>
                <div class="step-content">得病日为 <strong>${["甲","丙","戊","庚","壬"].includes(dayGan) ? "阳日" : "阴日"}</strong>，起始位置 <strong>${main.startPos}</strong>，方向 <strong>${main.direction}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">4</div>
                <div class="step-content">从 <strong>${main.startPos}</strong> ${main.direction}数至年命地支 <strong>${yearZhi}</strong>，得主病 <strong>${main.zhubingGan}</strong></div>
            </div>
            <div class="step">
                <div class="step-number">5</div>
                <div class="step-content">得病日支为 <strong>${dayZhi}</strong>，行流起始位置 <strong>${main.xingliuStartPos}</strong> 顺数</div>
            </div>
            <div class="step">
                <div class="step-number">6</div>
                <div class="step-content">从 <strong>${main.xingliuStartPos}</strong> 顺数至年命地支 <strong>${yearZhi}</strong>，得行流 <strong>${main.xingliuGan}</strong></div>
            </div>
        `;
        document.getElementById('zhubing-steps').innerHTML = stepsHTML;
        
        document.getElementById('xieqi-content').innerHTML = `<strong style="font-size: 2em; font-weight: bold;">${main.xieqi}</strong>`;
    }
});