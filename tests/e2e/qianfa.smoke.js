/**
 * tests/e2e/qianfa.smoke.js
 *
 * 端到端冒烟检查（Node + jsdom，**不经 Jest**）。
 *
 * 为什么独立于 Jest：jsdom 的依赖链里有 ESM-only 包（@exodus/bytes），
 * Jest 的 CJS 运行时会拒绝加载。Node 24 原生支持 require(ESM)，因此直接跑 Node 更省事。
 *
 * 运行：npm run test:e2e
 *
 * 它会真正把 qianfa.html 连同全部 <script> 执行一遍，模拟点击「排盘计算」，
 * 断言各盘面渲染结果。能抓出「脚本标签写错 / 依赖顺序错 / DOM id 拼错 /
 * 算法返回 undefined」这类只在浏览器里才暴露的问题。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole, requestInterceptor } = require('jsdom');

const ROOT = path.join(__dirname, '..', '..');
const HTML_PATH = path.join(ROOT, 'qianfa.html');

/**
 * 请求拦截器：
 *   - 文档地址用 http://localhost/ 以获得正常 origin（localStorage 才可用），
 *     但脚本/样式实际从本地磁盘读取；
 *   - 外部 CDN / api 请求一律返回 404，静默跳过，避免 jsdom 报网络错误。
 */
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const localFiles = requestInterceptor(async (request) => {
    let u;
    try { u = new URL(request.url); } catch (e) { return undefined; }
    if (u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') {
        return new Response('', { status: 404 });
    }
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        return new Response('', { status: 404 });
    }
    return new Response(fs.readFileSync(file), {
        headers: { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }
    });
});

let passed = 0;
const failures = [];

function check(name, fn) {
    try {
        const r = fn();
        if (r === false) throw new Error('断言返回 false');
        passed++;
        console.log('  ✓ ' + name);
    } catch (e) {
        failures.push({ name, message: e.message });
        console.log('  ✗ ' + name + ' —— ' + e.message);
    }
}

function assert(cond, msg) {
    if (!cond) throw new Error(msg || '断言失败');
}

function assertEqual(actual, expected, msg) {
    if (actual !== expected) {
        throw new Error((msg || '') + ` 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`);
    }
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
    const errors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', (e) => errors.push('jsdomError: ' + e.message));
    virtualConsole.on('error', (...args) => errors.push('console.error: ' + args.join(' ')));

    const dom = new JSDOM(fs.readFileSync(HTML_PATH, 'utf8'), {
        runScripts: 'dangerously',
        resources: { interceptors: [localFiles] },
        // http://localhost/ 保证有正常 origin（localStorage 可用），
        // 实际的脚本内容由 LocalFirstLoader 从本地磁盘提供。
        url: 'http://localhost/qianfa.html',
        pretendToBeVisual: true,
        virtualConsole
    });

    const win = dom.window;
    // jsdom 未实现 scrollIntoView，补一个空实现（浏览器里本来就有）
    win.Element.prototype.scrollIntoView = function () {};
    await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('页面加载超时')), 20000);
        if (win.document.readyState === 'complete') { clearTimeout(timer); return resolve(); }
        win.addEventListener('load', () => { clearTimeout(timer); resolve(); });
    });
    const doc = win.document;

    // 触发一次默认排盘
    doc.getElementById('calculate-btn').click();
    await sleep(400);

    console.log('\n【1】脚本加载与全局模块');
    check('文档内无重复 id（新增盘面曾与汗瘥区 wuyun-result 撞名）', () => {
        const seen = new Set();
        const dups = [];
        doc.querySelectorAll('[id]').forEach(el => {
            if (seen.has(el.id)) dups.push(el.id);
            seen.add(el.id);
        });
        assert(dups.length === 0, '重复 id：' + [...new Set(dups)].join(', '));
    });
    check('全部脚本执行无异常', () => {
        const real = errors.filter(e =>
            !/Could not load (link|img|script)/i.test(e) &&
            !/Not implemented/i.test(e) &&
            !/api\/chat\.php/i.test(e)
        );
        assert(real.length === 0, real.join(' | '));
    });
    check('ShanghanCore 已挂载', () => assert(typeof win.ShanghanCore === 'object'));
    check('ShanghanAlgorithms 九个模块齐备', () => {
        assert(typeof win.ShanghanAlgorithms === 'object', 'ShanghanAlgorithms 未挂载');
        ['bingChuan', 'liangGan', 'jingShiHe', 'huoLuanLaoFu', 'yuJieShi',
         'sanQiuWuMu', 'wuYunShouBing', 'keZhuJiaLin', 'fangJi']
            .forEach(k => assert(win.ShanghanAlgorithms[k], '缺少 ' + k));
    });

    console.log('\n【2】天地盘（既有功能回归）');
    check('司天/司地/司人已填充', () => {
        ['si-tian', 'si-di', 'si-ren'].forEach(id =>
            assert(doc.getElementById(id).textContent.length === 1, id + ' 异常'));
    });
    check('六经病证与药号已填充', () => {
        assert(/经$/.test(doc.getElementById('disease-result').textContent));
        assert(doc.getElementById('yaohao').textContent.length > 0);
    });
    check('16 宫天盘已铺满', () => {
        const filled = [...Array(16).keys()].filter(i => {
            const el = doc.getElementById('tian1-' + i);
            return el && el.textContent.length === 1;
        });
        assert(filled.length === 12, '天盘地支格数应为 12，实际 ' + filled.length);
    });

    console.log('\n【3】多盘 Tab 结构');
    check('7 个页签，默认显示天地盘', () => {
        assertEqual(doc.querySelectorAll('#pan-tabs .pan-tab').length, 7);
        assert(doc.getElementById('pan-tiandi').classList.contains('active'));
        assert(!doc.getElementById('pan-bingchuan').classList.contains('active'));
    });
    check('切换 Tab 生效', () => {
        doc.querySelector('#pan-tabs .pan-tab[data-pan="kezhu"]').click();
        assert(doc.getElementById('pan-kezhu').classList.contains('active'));
        assert(!doc.getElementById('pan-tiandi').classList.contains('active'));
    });

    console.log('\n【4】各扩展盘面渲染');
    check('病传盘：6 张日卡，含干支/足经/药号', () => {
        const cards = doc.querySelectorAll('#bingchuan-grid .bc-card');
        assertEqual(cards.length, 6);
        cards.forEach(c => {
            assertEqual(c.querySelector('.bc-gz').textContent.length, 2);
            assert(/^足/.test(c.querySelector('.bc-zu').textContent), '足经异常');
            assert(c.querySelector('.bc-yaohao').textContent.length > 0);
        });
        assert(doc.getElementById('bingchuan-issues').textContent.includes('书中未明确'));
    });
    check('两感盘：双卡对比已渲染', () => {
        assert(doc.getElementById('lianggan-a-body').textContent.includes('落宫'));
        assert(doc.getElementById('lianggan-b-body').textContent.includes('起局宫'));
        assert(doc.querySelector('#lianggan-summary .lg-badge'));
    });
    check('痉湿喝盘：判定结果 + 定律原文', () => {
        const t = doc.getElementById('jsh-result').textContent;
        assert(t.includes('上见'), '缺少上见信息');
        assert(doc.getElementById('jsh-law').textContent.includes('庚为甲一'));
    });
    check('客主加临：6×6=36 格且当前司天列高亮', () => {
        const trs = doc.querySelectorAll('#kezhu-table tbody tr');
        assertEqual(trs.length, 6);
        trs.forEach(tr => assertEqual(tr.querySelectorAll('td').length, 6));
        assert(doc.querySelectorAll('#kezhu-table .cell-hit').length > 0);
    });
    check('五运受病：五步推演 + 十二宫盘', () => {
        assertEqual(doc.querySelectorAll('#wy-result .wy-step').length, 5);
        assertEqual(doc.querySelectorAll('#wy-pan-host .wy-cell').length, 12);
        assert(doc.getElementById('wy-formula').textContent.includes('五运配方'));
    });
    check('欲解时：三辰 + 六经表', () => {
        assertEqual(doc.querySelectorAll('#yujieshi-result .yj-hour').length, 3);
        assertEqual(doc.querySelectorAll('#yujieshi-table tbody tr').length, 6);
    });
    check('三丘五墓：结论 + 12 支对照表', () => {
        assert(doc.querySelector('#sanqiu-result .sq-badge'));
        assertEqual(doc.querySelectorAll('#sanqiu-table tbody tr').length, 12);
    });

    console.log('\n【5】改动输入后自动刷新（亥猪命人 · 甲寅日 → 霍丁）');
    doc.getElementById('year-zhi').value = '亥';
    doc.getElementById('day-gan').value = '甲';
    doc.getElementById('day-zhi').value = '寅';
    doc.getElementById('calculate-btn').click();
    await sleep(200);
    check('主线药号 = 霍丁（书中 P130 基准例）', () =>
        assertEqual(doc.getElementById('yaohao').textContent, '霍丁'));
    check('痉湿喝盘同步刷新为霍乱', () => {
        const t = doc.getElementById('jsh-result').textContent;
        assert(t.includes('霍乱'), '未见霍乱');
        assert(t.includes('霍丁'), '未见霍丁');
    });

    console.log('\n【6】太阳取号策略开关（Q3：底本前后矛盾的可切换默认值）');
    check('策略下拉存在且默认为「以书后半部分为准」', () => {
        const el = doc.getElementById('taiyang-policy');
        assert(el, '缺少 #taiyang-policy');
        assertEqual(el.value, 'tubiao');
    });
    check('申猴乙卯日：附表策略得坎壬，卷十策略得痉字辈（不同即落在矛盾处）', () => {
        doc.getElementById('year-zhi').value = '申';
        doc.getElementById('day-gan').value = '乙';
        doc.getElementById('day-zhi').value = '卯';
        doc.getElementById('calculate-btn').click();
        assertEqual(doc.getElementById('yaohao').textContent, '坎壬');

        const el = doc.getElementById('taiyang-policy');
        el.value = 'juan10';
        el.dispatchEvent(new win.Event('change', { bubbles: true }));
        const after = doc.getElementById('yaohao').textContent;
        assert(after !== '坎壬', '切到卷十策略后药号应改变');
        assert(/^痉/.test(after), '卷十策略下应得痉字号，实际 ' + after);

        el.value = 'tubiao';
        el.dispatchEvent(new win.Event('change', { bubbles: true }));
        assertEqual(doc.getElementById('yaohao').textContent, '坎壬');
    });
    check('痉湿喝盘并列展示另一种策略的主药号', () => {
        assert(doc.querySelector('#jsh-result .jsh-alt'), '缺少 .jsh-alt 对照行');
    });

    dom.window.close();

    console.log('\n──────────────────────────────');
    console.log(`通过 ${passed} 项，失败 ${failures.length} 项`);
    if (failures.length) {
        failures.forEach(f => console.log('  ✗ ' + f.name + '：' + f.message));
        process.exit(1);
    }
    console.log('端到端冒烟检查全部通过 ✅');
}

main().catch(e => {
    console.error('冒烟检查异常终止：', e);
    process.exit(1);
});
