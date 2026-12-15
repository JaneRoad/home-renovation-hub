// @ts-check
/**
 * 渲染独立加密单页「装修资金与还款安排」（public-pages/finance/index.html）。
 *
 * 与主站保持同一套意式极简暖白细线风设计体系（#FAF8F5 / #F4F0EA / #E7E2DA / #1F1E1C / #6E533E），
 * HTML 壳不含任何个人财务数字、银行/地名或具体方案文本；全部内容经 PBKDF2-SHA256（310,000 次）+
 * AES-256-GCM 加密后内嵌为密文信封，在浏览器本地解密并用纯 DOM + 原生 SVG 渲染。
 */
import crypto from 'node:crypto';
import { calculateFinancePlan } from '../shared/finance-plan.mjs';

export const FINANCE_PAGE_TITLE = '装修资金与还款安排';

const FINANCE_CSS = `
:root{--paper:#FAF8F5;--linen:#F4F0EA;--sand:#E7E2DA;--ink:#1F1E1C;--soft:#3E3B37;--mute:#706A62;--stone:#A59E95;--walnut:#6E533E;--walnut-light:#9B7F67;--walnut-deep:#4F3A2A;--walnut-wash:#F2ECE4;--rust:#A64632;--avoid-ink:#8F3F2E;--tint-warm:#F7F4EE;--sans:"PingFang SC","Hiragino Sans GB","Noto Sans SC",-apple-system,BlinkMacSystemFont,"Microsoft YaHei",system-ui,sans-serif;--mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;--shadow:0 1px 2px rgba(31,30,28,.03)}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;background:var(--paper)}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:14px;line-height:1.7;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;-webkit-font-smoothing:antialiased}
button,input{font:inherit;color:inherit}
button{cursor:pointer}
a{color:inherit;text-decoration:none}
.hidden{display:none!important}
.tnum{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1}
.eyebrow{font-size:11px;font-weight:500;letter-spacing:.14em;color:var(--walnut);text-transform:uppercase}

/* 解锁页：与主站完全一致的暖白卡片 */
.lock{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px}
.lock-card{width:100%;max-width:360px;background:#fff;border:1px solid var(--sand);border-radius:16px;padding:28px;box-shadow:var(--shadow)}
.lock-mark{width:28px;height:2px;background:var(--walnut);margin-bottom:14px}
.lock h1{font-size:21px;font-weight:600;margin:6px 0 6px;letter-spacing:-.01em;line-height:1.3}
.lock p{margin:0 0 22px;color:var(--mute);font-size:13.5px;line-height:1.65}
.lock form{display:flex;flex-direction:column;gap:12px}
.lock input{width:100%;padding:11px 13px;border:1px solid var(--sand);border-radius:10px;background:#fff;font-size:16px;color:var(--ink);outline:none;letter-spacing:.06em}
.lock input:focus{border-color:var(--walnut)}
.btn-primary{padding:11px 14px;border:0;border-radius:10px;background:var(--ink);color:var(--paper);font-size:14px;font-weight:500;letter-spacing:.08em}
.btn-primary:hover{background:var(--soft)}
.btn-primary[disabled]{opacity:.6;cursor:default}
.lock-msg{min-height:20px;font-size:12.5px;color:var(--rust);margin-top:4px}
.lock-back{display:inline-block;margin-top:12px;font-size:12.5px;color:var(--mute)}
.lock-back:hover{color:var(--ink)}

/* 极简顶栏 */
.bar{position:sticky;top:0;z-index:40;height:52px;background:rgba(250,248,245,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--sand)}
.bar-in{max-width:920px;height:100%;margin:0 auto;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
@media(min-width:640px){.bar-in{padding:0 32px}}
.bar-l{display:flex;align-items:center;gap:12px;min-width:0}
.bar-back{font-size:13px;font-weight:500;color:var(--soft);white-space:nowrap}
.bar-back:hover{color:var(--ink)}
.bar-sep{display:none;width:1px;height:14px;background:var(--sand)}
.bar-title{display:none;font-size:13px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(min-width:640px){.bar-sep,.bar-title{display:inline-block}}
.bar-nav{display:none;align-items:center;gap:20px;font-size:12.5px;color:var(--mute)}
.bar-nav a:hover{color:var(--ink)}
@media(min-width:768px){.bar-nav{display:flex}}
.bar-r{display:flex;align-items:center;gap:8px;flex-shrink:0}
.btn{display:inline-flex;align-items:center;justify-content:center;padding:5px 11px;border:1px solid var(--sand);border-radius:8px;background:#fff;font-size:12.5px;font-weight:500;color:var(--soft);white-space:nowrap}
.btn:hover{border-color:var(--stone);color:var(--ink)}
.btn-reset{padding:4px 10px;border-radius:8px;border:1px solid var(--sand);background:transparent;font-size:12px;font-weight:500;color:var(--stone);cursor:default}
.btn-reset.active{border-color:var(--ink);background:var(--ink);color:var(--paper);cursor:pointer}
.btn-reset.active:hover{background:var(--soft)}

/* 主内容容器 */
main{max-width:920px;margin:0 auto;padding:32px 20px 80px}
@media(min-width:640px){main{padding:40px 32px 88px}}
.doc-head{border-bottom:1px solid var(--sand);padding-bottom:24px}
.doc-head h1{margin:6px 0 0;font-size:24px;font-weight:600;letter-spacing:-.015em;line-height:1.3}
@media(min-width:640px){.doc-head h1{font-size:28px}}
.doc-lead{margin:10px 0 0;max-width:66ch;font-size:14px;line-height:1.75;color:var(--soft)}

/* 章节标题 */
.sec-head{scroll-margin-top:72px;border-bottom:1px solid var(--sand);padding:40px 0 10px;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px}
.sec-head.first{padding-top:32px}
.sec-head-l{display:flex;align-items:baseline;gap:10px}
.sec-num{font-family:var(--mono);font-size:12px;font-weight:500;color:var(--walnut)}
.sec-head h2{margin:0;font-size:18px;font-weight:600;letter-spacing:-.01em;line-height:1.35}
@media(min-width:640px){.sec-head h2{font-size:19px}}
.sec-aside{font-size:12px;color:var(--mute)}

/* 01 核心数字带 */
.ledger{margin:16px 0 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--sand);border:1px solid var(--sand);border-radius:12px;overflow:hidden}
@media(min-width:900px){.ledger{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ledger-cell{background:#fff;padding:14px 16px}
@media(min-width:640px){.ledger-cell{padding:16px 20px}}
.ledger-cell dt{margin:0;font-size:11.5px;color:var(--mute)}
.ledger-cell dd{margin:4px 0 0;font-size:20px;font-weight:600;letter-spacing:-.015em;line-height:1.25;color:var(--ink)}
@media(min-width:640px){.ledger-cell dd{font-size:22px}}
.ledger-cell dd.accent{color:var(--walnut-deep)}
.ledger-unit{font-size:12.5px;font-weight:400;color:var(--mute);margin-left:2px}
.ledger-sub{margin-top:4px;font-size:12px;color:var(--mute);line-height:1.5}
.ledger.compact .ledger-cell{padding:12px 16px}
.ledger.compact .ledger-cell dd{font-size:17px}

.note-strip{margin-top:14px;border-left:2px solid var(--walnut);background:var(--tint-warm);padding:12px 16px;font-size:13.5px;line-height:1.7;color:var(--soft)}
.note-strip strong{color:var(--ink);font-weight:600}

/* 02 操作清单横线表 */
.panel{margin-top:16px;border:1px solid var(--sand);border-radius:12px;background:#fff;overflow:hidden}
.ops-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
.ops-tbl thead{display:none;border-bottom:1px solid var(--sand);background:rgba(244,240,234,.7);font-size:12px;color:var(--mute)}
.ops-tbl th{padding:10px 16px;text-align:left;font-weight:500}
.ops-tbl th.num,.ops-tbl td.num{text-align:right}
.ops-tbl tbody tr{display:block}
.ops-tbl tbody tr+tr{border-top:1px solid rgba(231,226,218,.85)}
.ops-tbl td{display:block;padding:4px 16px;vertical-align:top}
.ops-tbl td.op-item{padding-top:14px;font-weight:600;color:var(--ink)}
.ops-tbl td.op-prac{color:var(--soft);line-height:1.68}
.ops-tbl td.op-amt{font-size:13px;color:var(--ink);text-align:left}
.ops-tbl td.op-freq{padding-bottom:14px;font-size:13px;font-weight:500;color:var(--walnut-deep);text-align:left}
.m-lbl{margin-right:8px;font-size:11.5px;font-weight:400;color:var(--mute)}
@media(min-width:640px){
  .ops-tbl thead{display:table-header-group}
  .ops-tbl tbody tr{display:table-row}
  .ops-tbl td{display:table-cell;padding:14px 16px}
  .ops-tbl td.op-item{width:155px;padding-top:14px;white-space:nowrap}
  .ops-tbl td.op-amt{width:210px;text-align:right;white-space:nowrap}
  .ops-tbl td.op-freq{width:132px;text-align:right;padding-bottom:14px;white-space:nowrap}
  .m-lbl{display:none}
}

/* 03 竖线时间轴 */
.tl-list{margin:20px 0 0 8px;padding:0 0 0 24px;list-style:none;border-left:1px solid var(--sand)}
.tl-item{position:relative}
.tl-item+.tl-item{margin-top:28px}
.tl-dot{position:absolute;left:-28.5px;top:6px;width:8px;height:8px;border-radius:50%;background:rgba(110,83,62,.78)}
.tl-dot.key{background:var(--walnut);box-shadow:0 0 0 4px rgba(110,83,62,.14)}
.tl-when{font-size:12px;font-weight:500;color:var(--walnut)}
.tl-title{margin:2px 0 0;font-size:15.5px;font-weight:600;color:var(--ink);line-height:1.4}
.tl-pts{margin:8px 0 0;padding:0;list-style:none}
.tl-pts li{display:flex;gap:10px;font-size:13.5px;line-height:1.7;color:var(--soft)}
.tl-pts li+li{margin-top:6px}
.tl-pts li::before{content:"";flex:none;width:4px;height:4px;margin-top:10px;border-radius:50%;background:var(--stone)}

/* 04 规则与盘活途径 */
.policy-src{margin:12px 0 0;font-size:13px;color:var(--mute)}
.rules-grid{margin-top:16px;display:grid;grid-template-columns:1fr;gap:24px 40px}
@media(min-width:768px){.rules-grid{grid-template-columns:1fr 1fr}}
.rule-box{border-top:1px solid var(--sand);padding-top:14px}
.rule-box.warn{border-top:2px solid rgba(166,70,50,.72)}
.rule-box h3{margin:0;font-size:14px;font-weight:600;color:var(--ink)}
.rule-box.warn h3{color:var(--avoid-ink)}
.rule-box p{margin:6px 0 0;font-size:13.5px;line-height:1.7;color:var(--soft)}

.ways-head{border-bottom:1px solid var(--sand);background:rgba(244,240,234,.6);padding:10px 16px;font-size:12.5px;font-weight:600;color:var(--ink)}
.ways-list{margin:0;padding:0;list-style:none}
.way-row{padding:14px 16px;display:flex;flex-direction:column;gap:4px}
.way-row+.way-row{border-top:1px solid rgba(231,226,218,.85)}
@media(min-width:640px){.way-row{flex-direction:row;gap:20px}}
.way-title{display:flex;align-items:baseline;gap:10px;flex-shrink:0}
@media(min-width:640px){.way-title{width:244px}}
.way-num{font-family:var(--mono);font-size:11.5px;color:var(--walnut)}
.way-title strong{font-size:13.5px;font-weight:600;color:var(--ink)}
.way-row p{margin:0;font-size:13.5px;line-height:1.68;color:var(--soft)}

/* 05 交互测算器与极简 SVG 图 */
.calc-form{margin-top:16px;border:1px solid var(--sand);border-radius:12px;background:var(--tint-warm);padding:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(min-width:640px){.calc-form{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:900px){.calc-form{grid-template-columns:repeat(6,minmax(0,1fr))}}
.field-wrap label{display:block;margin-bottom:4px;font-size:12px;font-weight:500;color:var(--mute)}
.field-wrap input{width:100%;padding:6px 10px;border:1px solid var(--sand);border-radius:8px;background:#fff;text-align:right;font-size:14px;color:var(--ink);outline:none}
.field-wrap input:focus{border-color:var(--walnut-light);box-shadow:0 0 0 2px rgba(110,83,62,.1)}

.chart-card{margin-top:16px;border:1px solid var(--sand);border-radius:12px;background:#fff;padding:16px}
@media(min-width:640px){.chart-card{padding:20px}}
.chart-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.chart-title{font-size:13px;font-weight:500;color:var(--ink)}
.chart-legend{display:flex;flex-wrap:wrap;align-items:center;gap:16px;font-size:11.5px;color:var(--mute)}
.lg-item{display:inline-flex;align-items:center;gap:6px}
.lg-line{display:inline-block;width:14px;height:2px}
.lg-line.bank{background:var(--walnut)}
.lg-line.net{background:var(--ink)}
.lg-line.base{height:0;border-top:1.5px dashed var(--stone)}
.chart-scroll{width:100%}
.chart-scroll svg{display:block;width:100%;height:auto}

.sched-head{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--sand);background:rgba(244,240,234,.6);padding:10px 16px}
.sched-head span{font-size:12.5px;font-weight:600;color:var(--ink)}
.sched-toggle{border:0;background:transparent;padding:0;font-size:12px;font-weight:500;color:var(--walnut)}
.sched-toggle:hover{color:var(--ink)}
.sched-wrap{overflow-x:auto}
.sched-tbl{width:100%;min-width:540px;border-collapse:collapse;font-size:13px}
.sched-tbl thead tr{border-bottom:1px solid var(--sand);font-size:11.5px;color:var(--mute)}
.sched-tbl th{padding:8px 16px;text-align:right;font-weight:500}
.sched-tbl th:first-child,.sched-tbl td:first-child{text-align:left}
.sched-tbl td{padding:10px 16px;text-align:right;color:var(--soft);border-top:1px solid rgba(231,226,218,.75)}
.sched-tbl tbody tr:first-child td{border-top:0}
.sched-tbl td:first-child{color:var(--ink)}
.sched-tbl td.mute{color:var(--mute)}
.sched-tbl td.strong{font-weight:500;color:var(--ink)}
.sched-tbl tr.prepay-row{background:rgba(247,244,238,.92)}
.sched-tbl tr.prepay-row td{font-weight:500;color:var(--ink)}
.prepay-tag{margin-left:8px;font-size:11.5px;font-weight:400;color:var(--walnut)}

footer{margin-top:48px;border-top:1px solid var(--sand);padding-top:20px;font-size:12px;color:var(--mute)}

@media print{
  html,body{background:#fff!important}
  .no-print{display:none!important}
  main{max-width:none!important;padding:0!important;margin:0!important}
  .panel,.chart-card,.rule-box,.tl-item{break-inside:avoid}
}
`;

/* eslint-disable */
function financeClientApp(embeddedEnv) {
  'use strict';
  var STORAGE_KEY = 'renovation_finance_key_v1';
  var ENVELOPE = embeddedEnv;

  var lockEl = document.getElementById('lock');
  var appEl = document.getElementById('app');
  var formEl = document.getElementById('lock-form');
  var inputEl = document.getElementById('lock-input');
  var btnEl = document.getElementById('lock-submit');
  var msgEl = document.getElementById('lock-msg');

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = String(v);
        else if (k === 'on') {
          for (var ev in v) el.addEventListener(ev, v[ev]);
        } else if (k === 'disabled') {
          el.disabled = !!v;
        } else if (k === 'value') {
          el.value = String(v);
        } else {
          el.setAttribute(k, String(v));
        }
      }
    }
    for (var i = 2; i < arguments.length; i++) appendChild(el, arguments[i]);
    return el;
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (var k in attrs) {
        var v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'text') el.textContent = String(v);
        else el.setAttribute(k, String(v));
      }
    }
    for (var i = 2; i < arguments.length; i++) appendChild(el, arguments[i]);
    return el;
  }

  function appendChild(parent, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) {
      for (var i = 0; i < child.length; i++) appendChild(parent, child[i]);
    } else if (typeof child === 'string' || typeof child === 'number') {
      parent.appendChild(document.createTextNode(String(child)));
    } else {
      parent.appendChild(child);
    }
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function fmtYuan(n) {
    return Number(n || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtInt(n) {
    return Math.round(Number(n || 0)).toLocaleString('zh-CN');
  }

  function fmtWan(n) {
    var w = Number(n || 0) / 10000;
    return Math.abs(w - Math.round(w)) < 1e-6 ? String(Math.round(w)) + ' 万' : String(Number(w.toFixed(2))) + ' 万';
  }

  function b64ToBytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(buf) {
    var bytes = new Uint8Array(buf);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function deriveKey(passcode, saltB64, iterations) {
    var enc = new TextEncoder();
    return crypto.subtle
      .importKey('raw', enc.encode(passcode.normalize('NFC').trim()), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: b64ToBytes(saltB64), iterations: iterations, hash: 'SHA-256' },
          base,
          { name: 'AES-GCM', length: 256 },
          true,
          ['decrypt']
        );
      });
  }

  function decryptWithKey(key, env) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(env.iv) }, key, b64ToBytes(env.ct)).then(function (plain) {
      return JSON.parse(new TextDecoder().decode(plain));
    });
  }

  function saveSessionKey(key, salt) {
    return crypto.subtle
      .exportKey('raw', key)
      .then(function (raw) {
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ salt: salt, key: bytesToB64(raw) }));
        } catch (e) {}
      })
      .catch(function () {});
  }

  function tryResume() {
    if (!window.crypto || !window.crypto.subtle || !ENVELOPE) return Promise.resolve(false);
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return Promise.resolve(false);
      var saved = JSON.parse(raw);
      if (saved.salt !== ENVELOPE.salt) return Promise.resolve(false);
      return crypto.subtle
        .importKey('raw', b64ToBytes(saved.key), { name: 'AES-GCM' }, false, ['decrypt'])
        .then(function (key) {
          return decryptWithKey(key, ENVELOPE);
        })
        .then(function (doc) {
          renderApp(doc);
          return true;
        })
        .catch(function () {
          return false;
        });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function lockNow() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    clearNode(appEl);
    appEl.classList.add('hidden');
    lockEl.classList.remove('hidden');
    inputEl.value = '';
    msgEl.textContent = '';
    inputEl.focus();
    window.scrollTo(0, 0);
  }

  function makeSectionHeading(id, num, title, isFirst, asideNode) {
    return h(
      'div',
      { id: id, class: 'sec-head' + (isFirst ? ' first' : '') },
      h('div', { class: 'sec-head-l' }, h('span', { class: 'sec-num tnum', text: num }), h('h2', { text: title })),
      asideNode || null
    );
  }

  function renderChartSvg(calc) {
    var W = 760;
    var H = 228;
    var padL = 56;
    var padR = 76;
    var padT = 26;
    var padB = 30;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var termMonths = calc.params.termMonths;
    var prepayMonth = calc.params.prepayMonth;
    var prepayAmount = calc.actualPrepay;

    var maxRaw = Math.max(calc.phase1Payment, 1000);
    var stepY = maxRaw <= 4000 ? 1000 : maxRaw <= 12000 ? 3000 : maxRaw <= 24000 ? 5000 : 10000;
    var yMax = Math.ceil((maxRaw * 1.12) / stepY) * stepY;

    function xOf(m) {
      return padL + ((m - 1) / Math.max(1, termMonths - 1)) * plotW;
    }
    function yOf(v) {
      return padT + plotH - (Math.max(0, v) / yMax) * plotH;
    }

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': '月供与实付净支出变化曲线',
    });

    for (var v = 0; v <= yMax + 0.01; v += stepY) {
      var gy = yOf(v);
      svg.appendChild(
        svgEl('line', {
          x1: padL,
          y1: gy.toFixed(1),
          x2: W - padR,
          y2: gy.toFixed(1),
          stroke: v === 0 ? '#D9D2C8' : '#EFEAE2',
          'stroke-width': '1',
        })
      );
      svg.appendChild(
        svgEl('text', {
          x: padL - 8,
          y: (gy + 3.5).toFixed(1),
          'text-anchor': 'end',
          fill: '#857E75',
          'font-size': '10.5',
          text: fmtInt(v),
        })
      );
    }

    var xTicks = [1];
    var interval = termMonths <= 24 ? 6 : termMonths <= 72 ? 12 : 24;
    for (var tm = interval; tm < termMonths; tm += interval) xTicks.push(tm);
    if (prepayMonth > 1 && prepayMonth < termMonths && xTicks.indexOf(prepayMonth) === -1) xTicks.push(prepayMonth);
    if (xTicks.indexOf(termMonths) === -1) xTicks.push(termMonths);
    xTicks.sort(function (a, b) {
      return a - b;
    });

    var showPrepay = prepayMonth > 0 && prepayMonth < termMonths && prepayAmount > 0;
    for (var xi = 0; xi < xTicks.length; xi++) {
      var xm = xTicks[xi];
      var isPrepayTick = showPrepay && xm === prepayMonth;
      svg.appendChild(
        svgEl('text', {
          x: xOf(xm).toFixed(1),
          y: H - 8,
          'text-anchor': 'middle',
          fill: isPrepayTick ? '#6E533E' : '#857E75',
          'font-size': '10.5',
          'font-weight': isPrepayTick ? '600' : '400',
          text: '第' + xm + '期',
        })
      );
    }

    var bankPts = [];
    var netPts = [];
    var areaParts = [];
    for (var i = 0; i < calc.schedule.length; i++) {
      var row = calc.schedule[i];
      var px = xOf(row.month).toFixed(1);
      var pyBank = yOf(row.payment).toFixed(1);
      var pyNet = yOf(row.netOutlay).toFixed(1);
      bankPts.push(px + ',' + pyBank);
      netPts.push(px + ',' + pyNet);
      areaParts.push('L ' + px + ',' + pyNet);
    }

    if (areaParts.length > 0) {
      var areaD =
        'M ' +
        xOf(1).toFixed(1) +
        ',' +
        yOf(0).toFixed(1) +
        ' ' +
        areaParts.join(' ') +
        ' L ' +
        xOf(termMonths).toFixed(1) +
        ',' +
        yOf(0).toFixed(1) +
        ' Z';
      svg.appendChild(svgEl('path', { d: areaD, fill: 'rgba(110, 83, 62, 0.06)' }));
    }

    var lastX = xOf(termMonths);
    if (showPrepay) {
      var prepayX = xOf(prepayMonth);
      var baseY = yOf(calc.phase1Payment);
      svg.appendChild(
        svgEl('line', {
          x1: prepayX.toFixed(1),
          y1: baseY.toFixed(1),
          x2: lastX.toFixed(1),
          y2: baseY.toFixed(1),
          stroke: '#B8B0A6',
          'stroke-width': '1.25',
          'stroke-dasharray': '4 4',
        })
      );
      svg.appendChild(
        svgEl('line', {
          x1: prepayX.toFixed(1),
          y1: padT - 4,
          x2: prepayX.toFixed(1),
          y2: padT + plotH,
          stroke: '#9B7F67',
          'stroke-width': '1',
          'stroke-dasharray': '3 3',
        })
      );
      svg.appendChild(
        svgEl('text', {
          x: (prepayX + 5).toFixed(1),
          y: padT - 9,
          fill: '#6E533E',
          'font-size': '11',
          'font-weight': '500',
          text: '第 ' + prepayMonth + ' 期冲本 ' + fmtWan(prepayAmount),
        })
      );
    }

    svg.appendChild(
      svgEl('polyline', {
        fill: 'none',
        stroke: '#6E533E',
        'stroke-width': '2.1',
        'stroke-linejoin': 'round',
        points: bankPts.join(' '),
      })
    );
    svg.appendChild(
      svgEl('polyline', {
        fill: 'none',
        stroke: '#1F1E1C',
        'stroke-width': '1.75',
        'stroke-linejoin': 'round',
        points: netPts.join(' '),
      })
    );

    var lastBankY = yOf(calc.phase2Payment);
    var lastNetY = yOf(calc.phase2Net);
    var closeGap = Math.abs(lastNetY - lastBankY) < 15;
    svg.appendChild(svgEl('circle', { cx: lastX.toFixed(1), cy: lastBankY.toFixed(1), r: '3.2', fill: '#6E533E' }));
    svg.appendChild(svgEl('circle', { cx: lastX.toFixed(1), cy: lastNetY.toFixed(1), r: '3.2', fill: '#1F1E1C' }));
    svg.appendChild(
      svgEl('text', {
        x: (lastX + 8).toFixed(1),
        y: (lastBankY + (closeGap ? -4 : 3.5)).toFixed(1),
        fill: '#6E533E',
        'font-size': '11',
        'font-weight': '600',
        text: fmtYuan(calc.phase2Payment),
      })
    );
    svg.appendChild(
      svgEl('text', {
        x: (lastX + 8).toFixed(1),
        y: (lastNetY + (closeGap ? 11 : 3.5)).toFixed(1),
        fill: '#1F1E1C',
        'font-size': '11',
        'font-weight': '600',
        text: fmtYuan(calc.phase2Net),
      })
    );

    return svg;
  }

  function renderApp(doc) {
    document.title = doc.title || '装修资金与还款安排';
    clearNode(appEl);

    var def = doc.defaultParams || {
      principal: 100000,
      annualRatePct: 3.0,
      termMonths: 60,
      monthlySubsidy: 0,
      prepayMonth: 0,
      prepayAmount: 0,
    };
    var lockedCalc = window.__calculateFinancePlan(def);

    var state = {
      principal: def.principal,
      annualRatePct: def.annualRatePct,
      termMonths: def.termMonths,
      monthlySubsidy: def.monthlySubsidy,
      prepayMonth: def.prepayMonth,
      prepayAmount: def.prepayAmount,
      showAll: false,
    };

    var topBar = h(
      'header',
      { class: 'bar no-print' },
      h(
        'div',
        { class: 'bar-in' },
        h(
          'div',
          { class: 'bar-l' },
          h('a', { class: 'bar-back', href: '../', text: '← 返回装修协同主站' }),
          h('span', { class: 'bar-sep' }),
          h('span', { class: 'bar-title', text: doc.title })
        ),
        h(
          'nav',
          { class: 'bar-nav', 'aria-label': '章节导航' },
          h('a', { href: '#sec-overview', text: '核心数字' }),
          h('a', { href: '#sec-ops', text: '操作清单' }),
          h('a', { href: '#sec-timeline', text: '办理节点' }),
          h('a', { href: '#sec-policy', text: '提取规则' }),
          h('a', { href: '#sec-calc', text: '月供测算' })
        ),
        h(
          'div',
          { class: 'bar-r' },
          h('button', { type: 'button', class: 'btn', text: '打印', on: { click: function () { window.print(); } } }),
          h('button', { type: 'button', class: 'btn', text: '锁定', on: { click: lockNow } })
        )
      )
    );

    var headerEl = h(
      'header',
      { class: 'doc-head' },
      h('div', { class: 'eyebrow', text: doc.eyebrow }),
      h('h1', { text: doc.title }),
      h('p', { class: 'doc-lead', text: doc.lead })
    );

    var yearsLabel = Math.round(def.termMonths / 12) + ' 年等额本息 · 年化 ' + Number(def.annualRatePct).toFixed(1) + '%';
    var hasPrepayDef = def.prepayMonth > 0 && def.prepayAmount > 0 && def.prepayMonth < def.termMonths;
    var ledger01 = h(
      'dl',
      { class: 'ledger' },
      h(
        'div',
        { class: 'ledger-cell' },
        h('dt', { text: doc.loanLabel || '分期总额' }),
        h('dd', { class: 'tnum' }, fmtInt(def.principal), h('span', { class: 'ledger-unit', text: '元' })),
        h('div', { class: 'ledger-sub tnum', text: yearsLabel })
      ),
      h(
        'div',
        { class: 'ledger-cell' },
        h('dt', { text: hasPrepayDef ? '前 ' + def.prepayMonth + ' 期实付净月供' : '每期实付净月供' }),
        h('dd', { class: 'tnum' }, fmtYuan(lockedCalc.phase1Net), h('span', { class: 'ledger-unit', text: '元' })),
        h('div', { class: 'ledger-sub tnum', text: '应还 ' + fmtYuan(lockedCalc.phase1Payment) + ' − 补贴 ' + fmtInt(def.monthlySubsidy) })
      ),
      h(
        'div',
        { class: 'ledger-cell' },
        h('dt', { text: hasPrepayDef ? '第 ' + def.prepayMonth + ' 期一次冲本' : '提前还本安排' }),
        h('dd', { class: 'tnum' }, fmtInt(def.prepayAmount), h('span', { class: 'ledger-unit', text: '元' })),
        h('div', { class: 'ledger-sub tnum', text: (doc.prepaySourceNote || '提前冲本') + ' · 省息 ' + fmtInt(lockedCalc.interestSaved) })
      ),
      h(
        'div',
        { class: 'ledger-cell' },
        h('dt', { text: hasPrepayDef ? '第 ' + (def.prepayMonth + 1) + '–' + def.termMonths + ' 期实付净月供' : '冲本后实付净月供' }),
        h('dd', { class: 'tnum accent' }, fmtYuan(lockedCalc.phase2Net), h('span', { class: 'ledger-unit', text: '元' })),
        h('div', { class: 'ledger-sub tnum', text: '应还 ' + fmtYuan(lockedCalc.phase2Payment) + ' − 补贴 ' + fmtInt(def.monthlySubsidy) })
      )
    );

    var mortgageNote =
      doc.mortgageNote && (doc.mortgageNote.label || doc.mortgageNote.detail)
        ? h(
            'div',
            { class: 'note-strip' },
            doc.mortgageNote.label ? h('strong', { text: doc.mortgageNote.label + '：' }) : null,
            doc.mortgageNote.detail || ''
          )
        : null;

    var opsRows = (doc.operations || []).map(function (op) {
      return h(
        'tr',
        null,
        h('td', { class: 'op-item', text: op.item }),
        h('td', { class: 'op-prac', text: op.practice }),
        h('td', { class: 'op-amt tnum' }, h('span', { class: 'm-lbl', text: '金额' }), op.amountNote),
        h('td', { class: 'op-freq tnum' }, h('span', { class: 'm-lbl', text: '频率' }), op.frequency)
      );
    });
    var opsPanel = h(
      'div',
      { class: 'panel' },
      h(
        'table',
        { class: 'ops-tbl' },
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            h('th', { text: '事项' }),
            h('th', { text: '执行做法' }),
            h('th', { class: 'num', text: '月扣 / 净支出（元）' }),
            h('th', { class: 'num', text: '操作频率' })
          )
        ),
        h('tbody', null, opsRows)
      )
    );

    var tlItems = (doc.timeline || []).map(function (step, idx) {
      return h(
        'li',
        { class: 'tl-item' },
        h('span', { class: 'tl-dot' + (step.key || idx === 2 ? ' key' : '') }),
        h('div', { class: 'tl-when tnum', text: step.when }),
        h('h3', { class: 'tl-title', text: step.title }),
        h(
          'ul',
          { class: 'tl-pts' },
          (step.points || []).map(function (pt) {
            return h('li', { text: pt });
          })
        )
      );
    });
    var tlList = h('ol', { class: 'tl-list' }, tlItems);

    var rulesGrid = h(
      'div',
      { class: 'rules-grid' },
      (doc.rules || []).map(function (r) {
        return h(
          'div',
          { class: 'rule-box' + (r.warn || r.id === 'rule-channel' ? ' warn' : '') },
          h('h3', { text: r.topic }),
          h('p', { text: r.detail })
        );
      })
    );

    var waysPanel = h(
      'div',
      { class: 'panel', style: 'margin-top:28px' },
      h('div', { class: 'ways-head', text: doc.waysHeading || '后续新进账盘活途径' }),
      h(
        'ol',
        { class: 'ways-list' },
        (doc.postExtractionWays || []).map(function (way, idx) {
          return h(
            'li',
            { class: 'way-row' },
            h(
              'div',
              { class: 'way-title' },
              h('span', { class: 'way-num tnum', text: '0' + (idx + 1) }),
              h('strong', { text: way.title })
            ),
            h('p', { text: way.detail })
          );
        })
      )
    );

    var resetBtn = h('button', {
      type: 'button',
      class: 'btn-reset no-print',
      disabled: true,
      text: '恢复当前定案',
      on: {
        click: function () {
          state.principal = def.principal;
          state.annualRatePct = def.annualRatePct;
          state.termMonths = def.termMonths;
          state.monthlySubsidy = def.monthlySubsidy;
          state.prepayMonth = def.prepayMonth;
          state.prepayAmount = def.prepayAmount;
          syncInputs();
          updateCalcView();
        },
      },
    });

    var inputRefs = {};
    var fieldSpecs = [
      { key: 'principal', label: '贷款总额（元）', step: '10000', min: '10000', max: '10000000' },
      { key: 'annualRatePct', label: '年化利率（%）', step: '0.05', min: '0', max: '15' },
      { key: 'termMonths', label: '贷款期数（月）', step: '12', min: '6', max: '360' },
      { key: 'monthlySubsidy', label: '每月补贴（元）', step: '100', min: '0', max: '50000' },
      { key: 'prepayMonth', label: '冲本期数（第几期）', step: '1', min: '0', max: '359' },
      { key: 'prepayAmount', label: '提前还本（元）', step: '1000', min: '0', max: '10000000' },
    ];

    var calcForm = h(
      'div',
      { class: 'calc-form' },
      fieldSpecs.map(function (fs) {
        function onVal(e) {
          var n = Number(e.target.value);
          if (!Number.isFinite(n)) return;
          state[fs.key] = n;
          updateCalcView();
        }
        var inp = h('input', {
          type: 'number',
          'data-field': fs.key,
          step: fs.step,
          min: fs.min,
          max: fs.max,
          value: state[fs.key],
          'aria-label': fs.label,
          on: { input: onVal, change: onVal },
        });
        inputRefs[fs.key] = inp;
        return h('div', { class: 'field-wrap' }, h('label', { text: fs.label }), inp);
      })
    );

    function syncInputs() {
      for (var k in inputRefs) inputRefs[k].value = String(state[k]);
    }

    var calcSummaryHost = h('div', { id: 'calc-summary' });
    var chartHost = h('div', { class: 'chart-card' });
    var schedHost = h('div', { class: 'panel' });

    function updateCalcView() {
      var modified =
        state.principal !== def.principal ||
        state.annualRatePct !== def.annualRatePct ||
        state.termMonths !== def.termMonths ||
        state.monthlySubsidy !== def.monthlySubsidy ||
        state.prepayMonth !== def.prepayMonth ||
        state.prepayAmount !== def.prepayAmount;
      resetBtn.disabled = !modified;
      resetBtn.className = 'btn-reset no-print' + (modified ? ' active' : '');

      var calc = window.__calculateFinancePlan(state);

      clearNode(calcSummaryHost);
      calcSummaryHost.appendChild(
        h(
          'dl',
          { class: 'ledger compact' },
          h(
            'div',
            { class: 'ledger-cell' },
            h('dt', { text: '前 ' + (calc.params.prepayMonth || calc.params.termMonths) + ' 期月供' }),
            h('dd', { class: 'tnum', text: fmtYuan(calc.phase1Payment) + ' 元' }),
            h('div', { class: 'ledger-sub tnum', text: '实付净支出 ' + fmtYuan(calc.phase1Net) + ' 元' })
          ),
          h(
            'div',
            { class: 'ledger-cell' },
            h('dt', { text: '冲本后月供' }),
            h('dd', { class: 'tnum accent', text: fmtYuan(calc.phase2Payment) + ' 元' }),
            h('div', { class: 'ledger-sub tnum', text: '净支出 ' + fmtYuan(calc.phase2Net) + ' 元 · 月降 ' + fmtYuan(calc.monthlyDrop) })
          ),
          h(
            'div',
            { class: 'ledger-cell' },
            h('dt', { text: '累计总利息' }),
            h('dd', { class: 'tnum', text: fmtYuan(calc.planTotalInterest) + ' 元' }),
            h('div', { class: 'ledger-sub tnum', text: '较不冲本省息 ' + fmtYuan(calc.interestSaved) + ' 元' })
          ),
          h(
            'div',
            { class: 'ledger-cell' },
            h('dt', { text: doc.outOfPocketLabel || '累计实付净支出' }),
            h('dd', { class: 'tnum', text: fmtYuan(calc.totalOutOfPocket) + ' 元' }),
            h('div', { class: 'ledger-sub tnum', text: '补贴累计 ' + fmtInt(calc.totalSubsidyApplied) + ' 元' })
          )
        )
      );

      clearNode(chartHost);
      var showPrepay = calc.params.prepayMonth > 0 && calc.params.prepayMonth < calc.params.termMonths && calc.actualPrepay > 0;
      chartHost.appendChild(
        h(
          'div',
          { class: 'chart-top' },
          h('div', { class: 'chart-title', text: '月供与实付净支出走势（第 1–' + calc.params.termMonths + ' 期）' }),
          h(
            'div',
            { class: 'chart-legend' },
            h('span', { class: 'lg-item' }, h('span', { class: 'lg-line bank' }), '当期应还月供'),
            h('span', { class: 'lg-item' }, h('span', { class: 'lg-line net' }), '扣补贴后净支出'),
            showPrepay ? h('span', { class: 'lg-item' }, h('span', { class: 'lg-line base' }), '不冲本基线') : null
          )
        )
      );
      chartHost.appendChild(h('div', { class: 'chart-scroll' }, renderChartSvg(calc)));

      clearNode(schedHost);
      var rows = state.showAll ? calc.schedule : calc.milestones;
      schedHost.appendChild(
        h(
          'div',
          { class: 'sched-head' },
          h('span', { text: state.showAll ? '全部 ' + calc.params.termMonths + ' 期还款明细' : '关键节点还款明细' }),
          h('button', {
            type: 'button',
            class: 'sched-toggle no-print',
            text: state.showAll ? '收起，仅看关键节点' : '展开全部 ' + calc.params.termMonths + ' 期',
            on: {
              click: function () {
                state.showAll = !state.showAll;
                updateCalcView();
              },
            },
          })
        )
      );
      schedHost.appendChild(
        h(
          'div',
          { class: 'sched-wrap' },
          h(
            'table',
            { class: 'sched-tbl tnum' },
            h(
              'thead',
              null,
              h(
                'tr',
                null,
                h('th', { text: '期数' }),
                h('th', { text: '当期应还' }),
                h('th', { text: '当期还本' }),
                h('th', { text: '当期利息' }),
                h('th', { text: '实付净支出' }),
                h('th', { text: '期末剩余本金' })
              )
            ),
            h(
              'tbody',
              null,
              rows.map(function (row) {
                var isPrepayRow = row.prepay > 0;
                return h(
                  'tr',
                  { class: isPrepayRow ? 'prepay-row' : '' },
                  h(
                    'td',
                    null,
                    '第 ' + row.month + ' 期',
                    isPrepayRow ? h('span', { class: 'prepay-tag', text: '含提前还本 ' + fmtInt(row.prepay) }) : null
                  ),
                  h('td', { text: fmtYuan(row.payment) }),
                  h('td', { text: fmtYuan(row.principal) }),
                  h('td', { class: 'mute', text: fmtYuan(row.interest) }),
                  h('td', { class: 'strong', text: fmtYuan(row.netOutlay) }),
                  h('td', { text: fmtYuan(row.remainingPrincipal) })
                );
              })
            )
          )
        )
      );
    }

    updateCalcView();

    var mainEl = h(
      'main',
      null,
      headerEl,
      makeSectionHeading('sec-overview', '01', '核心数字一览', true),
      ledger01,
      mortgageNote,
      makeSectionHeading('sec-ops', '02', doc.opsHeading || '操作清单', false),
      opsPanel,
      makeSectionHeading('sec-timeline', '03', doc.timelineHeading || '办理节点与签约注意', false),
      tlList,
      makeSectionHeading('sec-policy', '04', doc.policyHeading || '提取规则与盘活途径', false, doc.policyNoticeDate ? h('span', { class: 'sec-aside tnum', text: doc.policyNoticeDate }) : null),
      doc.policyDocTitle ? h('p', { class: 'policy-src', text: '依据：' + doc.policyDocTitle }) : null,
      rulesGrid,
      waysPanel,
      makeSectionHeading('sec-calc', '05', doc.calcHeading || (def.termMonths + ' 期月供与提前还本测算'), false, resetBtn),
      calcForm,
      calcSummaryHost,
      chartHost,
      schedHost,
      h('footer', { text: doc.footerNote || '' })
    );

    appEl.appendChild(topBar);
    appEl.appendChild(mainEl);
    lockEl.classList.add('hidden');
    appEl.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  function unlock(passcode) {
    if (!window.crypto || !window.crypto.subtle) {
      msgEl.textContent = '当前页面不支持本地解密，请用系统浏览器通过 HTTPS 打开。';
      return;
    }
    btnEl.disabled = true;
    btnEl.textContent = '解锁中…';
    msgEl.textContent = '';

    deriveKey(passcode, ENVELOPE.salt, ENVELOPE.iter)
      .then(function (key) {
        return decryptWithKey(key, ENVELOPE).then(function (doc) {
          return saveSessionKey(key, ENVELOPE.salt).then(function () {
            return doc;
          });
        });
      })
      .then(function (doc) {
        renderApp(doc);
      })
      .catch(function () {
        msgEl.textContent = '无法解锁，请核对账本专用口令。';
        inputEl.select();
      })
      .finally(function () {
        btnEl.disabled = false;
        btnEl.textContent = '解锁查看';
      });
  }

  formEl.addEventListener('submit', function (e) {
    e.preventDefault();
    var pass = String(inputEl.value || '').normalize('NFC').trim();
    if (!pass) {
      msgEl.textContent = '请输入账本专用口令';
      return;
    }
    unlock(pass);
  });

  tryResume().then(function (ok) {
    if (!ok) {
      lockEl.classList.remove('hidden');
      inputEl.focus();
    }
  });
}
/* eslint-enable */

/**
 * 生成自包含的加密单页 HTML（public-pages/finance/index.html）。
 * 除加密信封外不含任何个人业务数据；CSP 严格锁定唯一内联脚本。
 *
 * @param {{ v: number, alg: string, kdf: string, iter: number, salt: string, iv: string, ct: string }} envelope
 */
export function renderFinanceStandaloneHtml(envelope) {
  const script = `\nwindow.__calculateFinancePlan = ${calculateFinancePlan.toString()};\n(${financeClientApp.toString()})(${JSON.stringify(envelope)});\n`;
  const hash = crypto.createHash('sha256').update(script, 'utf8').digest('base64');
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${hash}'`,
    "style-src 'unsafe-inline'",
    'img-src data:',
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="theme-color" content="#FAF8F5">
<title>${FINANCE_PAGE_TITLE}</title>
<style>${FINANCE_CSS}</style>
</head>
<body>
<div id="lock" class="lock hidden">
  <div class="lock-card">
    <div class="lock-mark"></div>
    <div class="eyebrow">家庭账本 · 加密只读</div>
    <h1>${FINANCE_PAGE_TITLE}</h1>
    <p>这是家庭装修资金账本，请输入账本专用口令在浏览器本地解密查看。</p>
    <form id="lock-form" autocomplete="off">
      <input id="lock-input" type="password" name="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="输入账本专用口令" aria-label="账本口令" required>
      <button id="lock-submit" class="btn-primary" type="submit">解锁查看</button>
    </form>
    <div id="lock-msg" class="lock-msg" role="alert"></div>
    <a class="lock-back" href="../">← 返回装修协同主站</a>
  </div>
</div>
<div id="app" class="hidden"></div>
<noscript><p style="text-align:center;padding:40px;color:#706A62">需要开启 JavaScript 才能解密查看。</p></noscript>
<script>${script}</script>
</body>
</html>
`;
}
