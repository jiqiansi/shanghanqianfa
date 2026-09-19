/**
 * static/js/panels.js
 *
 * 多盘渲染层（Step 3）。
 *
 * 设计约束（对应任务简报「渲染层与算法层严格分离」）：
 *   - 本文件**只做渲染**：从输入框读值 → 调用纯函数算法模块 → 写 DOM。
 *   - 不含任何医算规则；所有判定都来自
 *     ShanghanCore（三司/天盘/药号）与 ShanghanAlgorithms.*（卷九–卷十四、丁部）。
 */

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        if (typeof ShanghanCore === 'undefined') {
            console.error('panels.js：ShanghanCore 未加载');
            return;
        }
        if (typeof ShanghanAlgorithms === 'undefined') {
            console.error('panels.js：ShanghanAlgorithms 未加载，扩展盘面将不可用');
        }

        const $ = (id) => document.getElementById(id);
        const esc = (s) => String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        // ---------- Tab 切换 ----------
        function activateTab(key) {
            const tabs = document.querySelectorAll('#pan-tabs .pan-tab');
            let found = false;
            tabs.forEach(t => {
                const on = t.getAttribute('data-pan') === key;
                t.classList.toggle('active', on);
                if (on) found = true;
            });
            if (!found) return false;
            document.querySelectorAll('.pan-panel').forEach(p => p.classList.remove('active'));
            const panel = $('pan-' + key);
            if (panel) panel.classList.add('active');
            return true;
        }

        function bindTabs() {
            document.querySelectorAll('#pan-tabs .pan-tab').forEach(tab => {
                tab.addEventListener('click', function () {
                    activateTab(this.getAttribute('data-pan'));
                });
            });
            // 支持 #pan=kezhu 形式的深链（也便于自动化截图逐盘核对）
            const applyHash = () => {
                const m = /(?:^|[#&])pan=([a-z]+)/.exec(location.hash || '');
                if (m) activateTab(m[1]);
            };
            applyHash();
            window.addEventListener('hashchange', applyHash);
        }
        window.__activatePanTab = activateTab;

        /** 太阳特例策略（与 js.js 同源，读同一个下拉框） */
        function taiyangPolicy() {
            const el = $('taiyang-policy');
            return el ? el.value : 'tubiao';
        }

        // ---------- 读取当前输入 ----------
        function readInputs() {
            const nianmingGanZhi = $('year-gan').value + $('year-zhi').value;
            const dayGanZhi = $('day-gan').value + $('day-zhi').value;
            const gender = $('gender').value;
            return { nianmingGanZhi, dayGanZhi, gender, nianmingZhi: $('year-zhi').value, dayZhi: $('day-zhi').value };
        }

        // ================= 病传盘 =================
        function renderBingChuan(inp) {
            const host = $('bingchuan-grid');
            if (!host || !ShanghanAlgorithms.bingChuan) return;
            const r = ShanghanAlgorithms.bingChuan.bingChuan(inp.nianmingGanZhi, inp.dayGanZhi, inp.gender);
            if (!r) { host.innerHTML = ''; return; }

            $('bingchuan-note').innerHTML =
                `落宫 <strong>${esc(r.luoGong)}</strong>（${esc(r.luoGongDisease)}，药号 ${esc(r.luoGongYaohao)}）　` +
                `传变方向 <strong>${esc(r.direction)}</strong>　共 ${r.sequence.length} 日`;

            host.innerHTML = r.sequence.map((s, i) => `
                <div class="bc-card ${i === 0 ? 'bc-first' : ''}">
                    <div class="bc-day">第 ${s.day} 天</div>
                    <div class="bc-gz">${esc(s.ganZhi)}</div>
                    <div class="bc-jing">${esc(s.jingFull || '')}</div>
                    <div class="bc-zu">${esc(s.zuJing || '')}</div>
                    <div class="bc-yaohao">${esc(s.yaohao)}</div>
                </div>`).join('');

            $('bingchuan-issues').innerHTML =
                '<strong>书中未明确 / 已知矛盾：</strong><ul>' +
                r.knownIssues.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>';
        }

        // ================= 两感盘 =================
        function renderLiangGan(inp) {
            const body = $('lianggan-summary');
            if (!body || !ShanghanAlgorithms.liangGan) return;
            const r = ShanghanAlgorithms.liangGan.liangGan(inp.nianmingGanZhi, inp.dayGanZhi, inp.gender);
            if (!r) return;

            body.innerHTML =
                `<span class="lg-badge ${r.isLiangGan ? 'lg-yes' : 'lg-no'}">` +
                `${r.isLiangGan ? '两感成立' : '未成两感'}</span>` +
                (r.pairMatched ? `<span class="lg-badge lg-pair">两感症歌：${esc(r.pairVerse)}</span>` : '') +
                (r.isFuYin ? '<span class="lg-badge lg-fuyin">伏吟格局</span>' : '') +
                (r.isXing ? '<span class="lg-badge lg-xing">相刑格局</span>' : '') +
                `<div class="lg-summary-text">${esc(r.summary)}</div>`;

            const info = r.luoGongInfo || {};
            $('lianggan-a-body').innerHTML = `
                <div class="lg-kv"><span>落宫</span><b>${esc(r.luoGong || '')}</b></div>
                <div class="lg-kv"><span>经脉</span><b>${esc((info.jing || '') + (info.zang || ''))}</b></div>
                <div class="lg-kv"><span>六经</span><b>${esc(info.liujing || '')}</b></div>
                <div class="lg-kv"><span>三司</span><b>司天${esc(r.siTian)} · 司地${esc(r.siDi)} · 司人${esc(r.siRen)}</b></div>`;

            const infoB = r.liangGanInfo || {};
            $('lianggan-b-body').innerHTML = `
                <div class="lg-kv"><span>得病日</span><b>${esc(r.dayGanZhi)}（${esc(r.category || '')}日）</b></div>
                <div class="lg-kv"><span>起局宫</span><b>${esc(r.startGong || '')}</b></div>
                <div class="lg-kv"><span>顺行步数</span><b>${esc(r.steps)}</b></div>
                <div class="lg-kv"><span>所得干支</span><b>${esc(r.liangGanGanZhi || '')}</b></div>
                <div class="lg-kv"><span>经脉</span><b>${esc((infoB.jing || '') + (infoB.zang || ''))}</b></div>
                <div class="lg-kv"><span>六经</span><b>${esc(infoB.liujing || '')}</b></div>`;

            $('lianggan-verse').innerHTML =
                `<div class="verse-line"><b>两感症歌：</b>${esc(ShanghanAlgorithms.liangGan.VERSES.pairSong)}</div>` +
                `<div class="verse-line"><b>精华指要：</b>${esc(ShanghanAlgorithms.liangGan.VERSES.jingYao)}</div>` +
                (r.isFuYin ? `<div class="verse-line"><b>伏吟：</b>${esc(ShanghanAlgorithms.liangGan.VERSES.fuYin)}</div>` : '') +
                `<div class="verse-line"><b>治法参考：</b>${esc(ShanghanAlgorithms.liangGan.TREATMENT_NOTE)}</div>`;
        }

        // ================= 痉湿喝盘 =================
        function renderJingShiHe(inp) {
            const host = $('jsh-result');
            if (!host) return;
            const policy = taiyangPolicy();
            const base = ShanghanCore.calculate(inp.nianmingGanZhi, inp.dayGanZhi, inp.gender,
                { taiyangSpecialPolicy: policy });
            const pos = ShanghanCore.getDipanPosition(base.siTian);
            const seenZhi = base.tian1[pos];
            const seenGan = base.tian2[pos];

            let html = '';
            html += `<div class="jsh-layer"><b>字号层（主取号）</b>：司天 <b>${esc(base.siTian)}</b> · 上见 <b>${esc(seenZhi)}</b> · 天盘天干 <b>${esc(seenGan)}</b> → 主药号 <b>${esc(base.yaohao)}</b>` +
                    (policy === 'tubiao' ? '（卯日恒归下太阳坎字号；戌日归中太阳廉字号）' : '（当前为「以附证编号取号」模式）') + '</div>';
            html += '<div class="jsh-layer"><b>附证层（原书明标「附」的独立附证）</b></div>';
            if (ShanghanAlgorithms.jingShiHe) {
                const r = ShanghanAlgorithms.jingShiHe.detect(inp.dayZhi, seenZhi, seenGan);
                html += r.matched
                    ? `<div class="jsh-hit ${r.needsConfirmation ? 'jsh-warn' : ''}">
                           <div class="jsh-type">附证 · ${esc(r.type)}症</div>
                           <div class="jsh-yaohao">${esc(r.yaohao)}</div>
                           ${r.formula ? `<div class="jsh-formula">${esc(r.formula)}</div>` : ''}
                           <div class="jsh-reason">${esc(r.reason)}</div>
                       </div>`
                    : `<div class="jsh-miss">未入痉/湿/暍附证：${esc(r.reason)}</div>`;
            }
            if (ShanghanAlgorithms.huoLuanLaoFu) {
                const h = ShanghanAlgorithms.huoLuanLaoFu.detect(inp.dayZhi, seenZhi, seenGan);
                html += h.matched
                    ? `<div class="jsh-hit">
                           <div class="jsh-type">阳明特例 · ${esc(h.type)}</div>
                           <div class="jsh-yaohao">${esc(h.yaohao)}</div>
                           ${h.formula ? `<div class="jsh-formula">${esc(h.formula)}</div>` : '<div class="jsh-formula">书中此证记为「无」（无方）</div>'}
                           <div class="jsh-reason">${esc(h.reason)}</div>
                       </div>`
                    : `<div class="jsh-miss">未入霍乱/劳复范围：${esc(h.reason)}</div>`;
            }

            // 并列展示另一种模型下的药号
            const other = policy === 'tubiao' ? 'juan10' : 'tubiao';
            const otherBase = ShanghanCore.calculate(inp.nianmingGanZhi, inp.dayGanZhi, inp.gender,
                { taiyangSpecialPolicy: other });
            html += `<div class="jsh-alt">另一种模型（${other === 'tubiao' ? '原书两层：坎/廉' : '附证编号替代主药号'}）下主药号为 <b>${esc(otherBase.yaohao)}</b>。` +
                    `两者不同时说明本例落在「字号层 / 附证层」的分界上（见 docs/OPEN_QUESTIONS.md Q3）。</div>`;
            host.innerHTML = html;

            $('jsh-law').innerHTML =
                `<div class="law-item"><b>卷十定律：</b>${esc(ShanghanAlgorithms.jingShiHe.VERSES.law)}</div>` +
                `<div class="law-item"><b>卷九定律：</b>${esc(ShanghanAlgorithms.huoLuanLaoFu.VERSES.law)}</div>` +
                `<div class="law-item"><b>喝字号归并：</b>${esc(ShanghanAlgorithms.jingShiHe.VERSES.heRule)}</div>`;
        }

        // ================= 客主加临 =================
        function renderKeZhu(inp) {
            const table = $('kezhu-table');
            if (!table || !ShanghanAlgorithms.keZhuJiaLin) return;
            const K = ShanghanAlgorithms.keZhuJiaLin;
            const siTian = inp.dayZhi;
            const sitianQi = K.SITIAN_BY_ZHI[siTian];

            const rows = K.BU_XIE_BIAO.map((row, i) => {
                const cells = row.cells.map(c => {
                    const hit = c.sitian === sitianQi ? ' class="cell-hit"' : '';
                    return `<td${hit}><span class="keqi">${esc(c.keqi)}</span>` +
                           `<span class="bingji">${esc(c.bingji)}</span>` +
                           `<span class="buxie">${esc(c.buxie)}</span></td>`;
                }).join('');
                return `<tr><th class="row-head">${esc(row.step)}<br><small>${esc(row.mainQi)}</small></th>${cells}</tr>`;
            }).join('');

            const head = K.BU_XIE_BIAO[0].cells.map(c =>
                `<th${c.sitian === sitianQi ? ' class="cell-hit"' : ''}>${esc(c.sitianLabel)}<br><small>${esc(c.sitian)}</small></th>`
            ).join('');

            table.innerHTML = `<thead><tr><th>主气 \\ 客气</th>${head}</tr></thead><tbody>${rows}</tbody>`;

            const cur = K.siBuFa(inp.nianmingZhi, inp.dayZhi);
            $('kezhu-current').innerHTML = cur
                ? `本次排盘：司天 <b>${esc(cur.siTian)}</b>（${esc(sitianQi)}）· 司地 <b>${esc(cur.siDi)}</b> · 司人 <b>${esc(cur.siRen)}</b>　→　` +
                  `年命 <b>${esc(inp.nianmingZhi)}</b> 自司人顺行至司天，坐宫 <b>${esc(cur.zuoGong)}</b>（${esc(cur.jing)}经）`
                : '';
        }

        // ================= 五运受病 =================
        function renderWuYun(inp) {
            const host = $('wy-result');
            if (!host || !ShanghanAlgorithms.wuYunShouBing) return;
            const r = ShanghanAlgorithms.wuYunShouBing.wuYunShouBing(inp.nianmingZhi, inp.dayGanZhi);
            if (!r) { host.innerHTML = ''; return; }

            host.innerHTML = `
                <div class="wy-steps">
                    <div class="wy-step"><b>1</b> 得病日干 <b>${esc(r.dayGan)}</b> → 五运 <b>${esc(r.yun)}</b> → 旺支（人位）<b>${esc(r.wangZhi)}</b></div>
                    <div class="wy-step"><b>2</b> 年命 <b>${esc(r.nianmingZhi)}</b> 加载旺支宫，顺行铺十二宫</div>
                    <div class="wy-step"><b>3</b> 得病日支 <b>${esc(r.dayZhi)}</b> 宫上见 <b>${esc(r.shouBingZhi)}</b> → 受病经脉 <b>${esc(r.jing || '')}经</b></div>
                    <div class="wy-step"><b>4</b> 得病日干起五虎遁（寅宫 <b>${esc(r.yinGan)}</b>），顺行至 <b>${esc(r.shouBingZhi)}</b> 宫得天干 <b>${esc(r.shouBingGan)}</b></div>
                    <div class="wy-step"><b>5</b> 天干五行 <b>${esc(r.ganWuXing)}</b> × 地支五行 <b>${esc(r.zhiWuXing)}</b> → <b>${esc(r.relation)}</b></div>
                </div>
                ${r.buxie
                    ? `<div class="wy-buxie">${esc(r.buxie.text)}　<span class="wy-detail">${esc(r.buxie.detail)}</span></div>` +
                      `<div class="wy-basis">依据（${esc(r.buxie.policy === 'R' ? '统一规则 R' : '运气学法')}）：${esc(r.buxie.basis)}` +
                      `　置信度 <b>${esc(r.buxie.confidence)}</b></div>` +
                      (r.buxieYunQi ? `<div class="wy-alt">另一种读法（运气学「抑其运气，扶其不胜」）：<b>${esc(r.buxieYunQi.text)}</b>　${esc(r.buxieYunQi.detail)}</div>` : '')
                    : `<div class="wy-none">本例属「${esc(r.relation)}」，底本与《三因方》均未给补泻，不作判定</div>`}
                <div class="panel-note">统一规则 R：旺者本味为泻、旺者所胜之味为补（P148 例二逐字吻合，P149 表拟合 27/31）。底本「五味」是脏腑代号（依《素问·宣明五气》五味所入），非投药之味。</div>`;

            // 12 宫加载图
            const DIZHI = ShanghanAlgorithms.wuYunShouBing.DIZHI;
            const order = ['巳', '午', '未', '申', '辰', '酉', '卯', '戌', '寅', '丑', '子', '亥'];
            host.innerHTML += '';
            $('wy-pan-host').innerHTML = '<div class="wy-pan">' + order.map(z => {
                const cls = z === r.wangZhi ? 'wy-cell wy-wang' : (z === r.dayZhi ? 'wy-cell wy-day' : 'wy-cell');
                return `<div class="${cls}"><span class="wy-zhi">${esc(z)}</span><span class="wy-val">${esc(r.tianPan[z])}</span></div>`;
            }).join('') + '</div>';

            // 运气配方（丁部一；药物组成由《三因方》外部补全）
            const F = ShanghanAlgorithms.fangJi;
            if (F) {
                const wu = F.getWuYunFangByGan(r.dayGan);
                const liu = F.getLiuQiFangByZhi(inp.dayZhi);
                const card = (label, fang) => {
                    if (!fang) return `<div class="wf-item"><b>${label}：</b>无</div>`;
                    const herbs = F.formatHerbs ? F.formatHerbs(fang) : null;
                    return `<div class="wf-item">
                        <div class="wf-title"><b>${label}：</b>${esc(fang.name)}` +
                        (fang.nameInSource ? `<span class="wf-alias">（底本作「${esc(fang.nameInSource)}」）</span>` : '') +
                        (fang.type ? `　<span class="wf-tag">${esc(fang.type)}</span>` : '') + `</div>` +
                        `<div class="wf-ind">${esc(fang.indication || '')}</div>` +
                        (herbs ? `<div class="wf-herbs"><b>组成：</b>${esc(herbs)}</div>` : '') +
                        (fang.usage ? `<div class="wf-usage"><b>用法：</b>${esc(fang.usage)}</div>` : '') +
                        (fang.modification ? `<div class="wf-mod"><b>加减：</b>${esc(fang.modification)}</div>` : '') +
                        (!herbs ? '<div class="wf-none">⚠️ 该方组成尚未补全</div>' : '') +
                        `</div>`;
                };
                $('wy-formula').innerHTML =
                    card('五运配方', wu) + card('六气配方', liu) +
                    `<div class="panel-note">方剂组成取自《三因极一病证方论》卷五（底本丁部一只给方名与主治，未写组成）。` +
                    `底本个别方名有讹（「黄芪茯神明理汤」→ 黄芪茯神汤、「苍术汤」→ 苓术汤），已正并保留底本名。</div>`;
            }
        }

        // ================= 欲解时 · 三丘五墓 =================
        function renderZaJi(inp) {
            if (!ShanghanAlgorithms.yuJieShi) return;
            const Y = ShanghanAlgorithms.yuJieShi;
            const r = Y.yuJieShi(inp.dayZhi);
            const m = Y.mengZhongJi(inp.dayZhi);
            $('yujieshi-result').innerHTML = r
                ? `<div class="yj-main">
                       <span class="yj-jing">${esc(r.jing)}经</span>
                       <span class="yj-hours">${r.hours.map((h, i) => `<span class="yj-hour">${esc(h)}<small>${esc((r.hourClocks || [])[i] || '')}</small></span>`).join('')}<span class="yj-suffix">时欲解</span></span>
                       <span class="yj-clock">${esc(r.clock || '')}</span>
                       ${r.tiaowen ? `<span class="yj-tiaowen">《伤寒论》第 ${esc(r.tiaowen)} 条</span>` : ''}
                   </div>
                   <div class="yj-verse">${esc(r.verse)}</div>
                   <div class="yj-meaning">${esc(r.meaning || '')}</div>
                   <div class="panel-note">钟点为按子时 23:00 起算的现代换算，底本无时辰钟点定义。</div>
                   ${m ? `<div class="yj-meng">孟仲季法：得病日 <b>${esc(m.dayZhi)}</b> 属 <b>${esc(m.categoryName)}</b>，` +
                         `应 <b>${m.numbers.join('、')}</b> —— ${esc(m.text)}</div>` : ''}`
                : '';

            const host = $('yujieshi-table');
            host.innerHTML = '<thead><tr><th>六经</th><th>欲解时</th><th>现代钟点</th><th>歌诀</th></tr></thead><tbody>' +
                Y.getTable().map(row =>
                    `<tr${row.jing === (r && r.jing) ? ' class="cell-hit"' : ''}>` +
                    `<td>${esc(row.jing)}</td><td>${row.hours.map((h, i) => esc(h) + '<small>' + esc((row.hourClocks || [])[i] || '') + '</small>').join(' · ')}</td>` +
                    `<td>${esc(row.clock || '')}</td><td class="left">${esc(row.verse)}</td></tr>`
                ).join('') + '</tbody>';

            if (!ShanghanAlgorithms.sanQiuWuMu) return;
            const S = ShanghanAlgorithms.sanQiuWuMu;
            const j = S.judgeSanQiuWuMu(inp.nianmingZhi, inp.dayZhi);
            $('sanqiu-result').innerHTML =
                `<div class="sq-head ${j.isXiong ? 'sq-xiong' : ''}">` +
                `<span class="sq-badge">${j.isXiong ? '命中 ' + esc(j.hit) : '未命中丘墓'}</span>` +
                `<span class="sq-text">${esc(j.note)}</span></div>`;

            $('sanqiu-table').innerHTML =
                '<thead><tr><th>本命地支</th><th>季节</th><th>三丘（命前一煞）</th><th>五墓（命后一煞）</th><th>五行墓</th></tr></thead><tbody>' +
                S.getTable().map(row =>
                    `<tr${row.nianmingZhi === inp.nianmingZhi ? ' class="cell-hit"' : ''}>` +
                    `<td>${esc(row.nianmingZhi)}</td><td>${esc(row.season)}</td>` +
                    `<td>${esc(row.sanQiu)}</td><td>${esc(row.wuMu)}</td><td>${esc(row.wuxingMu)}</td></tr>`
                ).join('') + '</tbody>' +
                `<div class="panel-note">${esc(S.SOURCE_NOTE)}</div>`;
        }

        // ---------- 主刷新 ----------
        function refreshAll() {
            const inp = readInputs();
            try {
                renderBingChuan(inp);
                renderLiangGan(inp);
                renderJingShiHe(inp);
                renderKeZhu(inp);
                renderWuYun(inp);
                renderZaJi(inp);
            } catch (e) {
                console.error('排盘面板渲染失败：', e);
            }
        }

        // ---------- 绑定 ----------
        bindTabs();
        const btn = $('calculate-btn');
        if (btn) btn.addEventListener('click', function () { setTimeout(refreshAll, 0); });
        // 手动改动干支/性别后自动刷新（日期模式的自动换算仍由 main.js 负责）
        ['year-gan', 'year-zhi', 'day-gan', 'day-zhi', 'gender'].forEach(id => {
            const el = $(id);
            if (el) el.addEventListener('change', function () { setTimeout(refreshAll, 0); });
        });
        // 切换取号策略：持久化并整盘重算（主线由 js.js 的 calculatePan 负责）
        const policyEl = $('taiyang-policy');
        if (policyEl) {
            try {
                const saved = localStorage.getItem('taiyangPolicy');
                if (saved) policyEl.value = saved;
            } catch (e) { /* localStorage 不可用时忽略 */ }
            policyEl.addEventListener('change', function () {
                try { localStorage.setItem('taiyangPolicy', this.value); } catch (e) { /* ignore */ }
                const btn = $('calculate-btn');
                if (btn) btn.click(); else refreshAll();
            });
        }
        // 首次进入即渲染一次
        setTimeout(refreshAll, 0);
    });
})();
