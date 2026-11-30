// Magnolia Thermostat sidebar panel: master/detail manager for all thermostats.
// Layout and styling follow the Magnolia Proxy panel.

const PANEL_CSS = `
:host{
  display:block; height:100vh; height:100dvh;
  --bg:var(--primary-background-color,#fafafa); --surface:var(--card-background-color,#fff);
  --text:var(--primary-text-color,#212121); --text2:var(--secondary-text-color,#727272);
  --line:var(--divider-color,#e0e0e0); --accent:var(--primary-color,#03a9f4);
  --ct-on-accent:var(--text-primary-color,#fff);
  --ct-danger:var(--error-color,#db4437); --ct-ok:var(--success-color,#43a047); --ct-warn:var(--warning-color,#ffa726);
  --ct-heat:var(--state-climate-heat-color,#ff8100);
  --ct-ok-text:color-mix(in srgb,var(--ct-ok) 65%,var(--text));
  --ct-warn-text:color-mix(in srgb,var(--ct-warn) 55%,var(--text));
  --ct-heat-text:color-mix(in srgb,var(--ct-heat) 70%,var(--text));
  --ct-soft:color-mix(in srgb,var(--accent) 10%,transparent);
  --ct-soft2:color-mix(in srgb,var(--accent) 18%,transparent);
  --ct-field:color-mix(in srgb,var(--text) 5%,var(--surface));
  --ct-shadow:0 10px 40px rgba(0,0,0,.35);
  --mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;
  --sans:var(--paper-font-body1_-_font-family,Roboto),system-ui,-apple-system,"Segoe UI",Arial,sans-serif;
  --ease:cubic-bezier(.2,.8,.2,1);
  --sl:env(safe-area-inset-left,0px); --sr:env(safe-area-inset-right,0px); --sb:env(safe-area-inset-bottom,0px);
}
[hidden]{display:none!important}
#wrap{position:relative;height:100%;background:var(--bg);color:var(--text);font:16px/1.45 var(--sans);-webkit-font-smoothing:antialiased;overflow:hidden;-webkit-text-size-adjust:100%}
.app{display:grid;grid-template-rows:minmax(0,1fr);height:100%}
*{box-sizing:border-box}
button,input,select{font:inherit;color:inherit}
button{cursor:pointer;-webkit-tap-highlight-color:transparent}
:focus{outline:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.mono{font-family:var(--mono)}
.i{width:20px;height:20px;flex:none}
/* ---------- Buttons / fields ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--text);font-weight:600;font-size:15px;text-decoration:none;white-space:nowrap}
.btn:hover{background:var(--ct-soft)}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--ct-on-accent)}
.btn.primary:hover{filter:brightness(1.08)}
.btn.tonal{background:var(--ct-soft2);border-color:transparent;color:var(--accent)}
.btn.danger{color:var(--ct-danger);border-color:transparent;background:transparent}
.btn.danger.solid{background:var(--ct-danger);color:var(--surface);border-color:var(--ct-danger)}
.btn.ghost{border-color:transparent;background:transparent}
.btn[disabled]{opacity:.5;cursor:not-allowed;filter:none}
.iconbtn{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:12px;border:0;background:transparent;color:var(--text)}
.iconbtn:hover{background:var(--ct-soft)}
label.l,.fl{display:block;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--text2);margin:0 0 6px}
.field{margin:0 0 16px}
.in{width:100%;min-height:48px;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--ct-field);color:var(--text);font-size:16px}
.in:focus-visible{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}
.in.mono{font-family:var(--mono);font-size:15px}
.in[aria-invalid="true"]{border-color:var(--ct-danger)}
select.in{appearance:none;-webkit-appearance:none;padding-right:40px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a97a6' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:20px}
.hint{font-size:13px;color:var(--text2);margin:6px 0 0;overflow-wrap:anywhere}
.hint .bad{color:var(--ct-danger);font-weight:600}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
@media (max-width:520px){.grid2{grid-template-columns:1fr}}

/* ---------- Stage / screens ---------- */
.stage{position:relative;overflow:hidden;min-height:0}
.screen{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg);transition:transform .34s var(--ease),visibility 0s linear 0s}
.scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#detailScreen{transform:translateX(100%);visibility:hidden;transition:transform .34s var(--ease),visibility 0s linear .34s;box-shadow:-12px 0 30px rgba(0,0,0,.12)}
.stage[data-screen="detail"] #railScreen{transform:translateX(-22%)}
.stage[data-screen="detail"] #detailScreen{transform:none;visibility:visible;transition:transform .34s var(--ease),visibility 0s}

/* ---------- Rail ---------- */
.rhead{padding:14px calc(16px + var(--sr)) 8px calc(16px + var(--sl))}
.brand{display:flex;align-items:center;gap:10px;margin:0 0 12px}
.brand .iconbtn{margin-left:-8px}
.mark{width:32px;height:32px;border-radius:10px;background:var(--ct-heat);color:#fff;display:grid;place-items:center}
.mark .i{width:18px;height:18px}
.brand h1{margin:0;font-size:20px;line-height:1.2;letter-spacing:-.02em;font-weight:700}
.brand small{display:block;margin-top:2px;color:var(--text2);font-size:12.5px;font-weight:500;letter-spacing:0}
.search{position:relative}
.search .i{position:absolute;left:13px;top:15px;width:18px;height:18px;color:var(--text2);pointer-events:none}
.search input{padding-left:42px}
.sect{margin:14px calc(16px + var(--sr)) 6px calc(16px + var(--sl));font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text2)}
.devlist{list-style:none;margin:0 calc(10px + var(--sr)) 0 calc(10px + var(--sl));padding:0}
.dev{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 12px 8px 14px;border:0;border-radius:14px;background:transparent;text-align:left;margin-bottom:2px}
.dev:hover{background:var(--ct-soft)}
.dev[aria-current="true"]{background:var(--ct-soft2)}
.dev[aria-current="true"]::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:3px;border-radius:3px;background:var(--accent)}
.dot{width:10px;height:10px;border-radius:50%;flex:none;background:var(--text2);box-shadow:0 0 0 3px var(--ct-soft)}
.dot.st-heat{background:var(--ct-heat)} .dot.st-ok{background:var(--ct-ok)} .dot.st-warn{background:var(--ct-warn)} .dot.st-off{background:transparent;border:2px solid var(--text2);box-shadow:none}
.dtxt{flex:1;min-width:0;display:flex;flex-direction:column}
.dname{font-weight:600;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsub{font-size:13px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.dev .chev{color:var(--text2);width:18px;height:18px}
.dev mark{background:var(--ct-soft2);color:inherit;border-radius:3px}
.rfoot{padding:10px calc(16px + var(--sr)) calc(12px + var(--sb)) calc(16px + var(--sl));border-top:1px solid var(--line);background:var(--bg)}
.rfoot .btn{width:100%;min-height:48px}
.none{margin:24px 20px;text-align:center;color:var(--text2);font-size:14px}

/* ---------- Detail ---------- */
.dhead{padding:8px calc(12px + var(--sr)) 10px calc(8px + var(--sl));border-bottom:1px solid var(--line);background:var(--surface)}
.dtop{display:flex;align-items:center;gap:4px;min-height:44px}
.dtitle{flex:1;min-width:0;padding-left:4px}
.dtitle h2{margin:0;font-size:22px;line-height:1.15;font-weight:700;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dtitle p{margin:2px 0 0;font-size:13.5px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dact{display:flex;gap:8px;padding:8px 0 0 8px;flex-wrap:wrap}
.dact .btn{min-height:44px;padding:0 14px;font-size:14.5px}
.dwrap{max-width:760px;margin:0 auto;padding:16px calc(14px + var(--sr)) 24px calc(14px + var(--sl))}
.banner{position:sticky;top:8px;z-index:5;display:flex;gap:10px;align-items:flex-start;margin:0 0 14px;padding:12px 8px 12px 14px;border-radius:14px;background:var(--surface);border:1px solid var(--ct-danger);border-left-width:5px;box-shadow:0 6px 20px rgba(0,0,0,.12)}
.banner .i{color:var(--ct-danger);margin-top:2px}
.banner div{flex:1;min-width:0;font-size:14.5px;overflow-wrap:anywhere}
.banner strong{display:block}
.sechead{display:flex;align-items:center;gap:10px;margin:18px 2px 8px;min-height:28px}
.sechead:first-child{margin-top:4px}
.sechead h3{margin:0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text2)}
.chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:13px;font-weight:600;background:var(--ct-soft);color:var(--text2);font-variant-numeric:tabular-nums;white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
.chip[data-st="on"]{background:rgba(46,139,87,.16);color:var(--ct-ok-text)}
.chip[data-st="heating"]{background:color-mix(in srgb,var(--ct-heat) 18%,transparent);color:var(--ct-heat-text)}
.chip[data-st="unavailable"],.chip[data-st="unknown"],.chip[data-st="missing"]{background:rgba(201,138,11,.18);color:var(--ct-warn-text)}
.card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px;margin:0 0 14px}
.rows{list-style:none;margin:0 0 14px;padding:0;background:var(--surface);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.row{padding:12px 14px}
.row+.row{border-top:1px solid var(--line)}
.rtop{display:flex;align-items:center;gap:12px;margin:0 0 10px}
.ico{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--ct-soft2);color:var(--accent)}
.ico.heat{background:color-mix(in srgb,var(--ct-heat) 18%,transparent);color:var(--ct-heat-text)}
.rtxt{flex:1;min-width:0;display:flex;flex-direction:column}
.rname{font-weight:600;font-size:16px}
.rsub{font-size:13px;color:var(--text2)}

/* status card */
.status{display:grid;grid-template-columns:auto 1fr;gap:12px 22px;align-items:center}
.big{font-size:44px;line-height:1;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.big small{font-size:18px;font-weight:600;color:var(--text2);margin-left:2px}
.big+.cap{margin-top:6px}
.cap{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--text2)}
.stepper{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:14px;padding:4px;background:var(--ct-field)}
.stepper .val{min-width:84px;text-align:center;font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}
.stepper .iconbtn{width:40px;height:40px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.seg button{min-height:40px;padding:0 16px;border:0;background:transparent;font-weight:600;font-size:14.5px;display:inline-flex;align-items:center;gap:6px}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-pressed="true"]{background:var(--accent);color:var(--ct-on-accent)}
.seg button[data-mode="heat"][aria-pressed="true"]{background:var(--ct-heat);color:#fff}
.ctrls{display:flex;flex-direction:column;gap:12px;align-items:flex-start}
.chips{display:flex;gap:8px;flex-wrap:wrap;grid-column:1/-1}
@media (max-width:520px){.status{grid-template-columns:1fr}}

/* save bar */
.savebar{position:sticky;bottom:0;z-index:6;display:flex;align-items:center;gap:10px;padding:12px 14px;margin:6px 0 0;border-radius:16px;background:var(--surface);border:1px solid var(--accent);box-shadow:0 -4px 24px rgba(0,0,0,.12),0 0 0 4px var(--ct-soft)}
.savebar span{flex:1;min-width:0;font-weight:600;font-size:14.5px}
.savebar .btn{min-height:44px}
.empty{text-align:center;padding:28px 18px;color:var(--text2)}
.empty .ill{width:64px;height:64px;margin:0 auto 12px;border-radius:20px;background:var(--ct-soft2);color:var(--accent);display:grid;place-items:center}
.empty .ill .i{width:30px;height:30px}
.empty h3{margin:0 0 4px;color:var(--text);font-size:18px}
.empty p{margin:0 0 14px;font-size:14.5px}
.skel{height:64px;background:linear-gradient(90deg,var(--ct-soft) 25%,var(--ct-soft2) 50%,var(--ct-soft) 75%);background-size:200% 100%;animation:shim 1.3s linear infinite;border-radius:14px;margin-bottom:8px}
@keyframes shim{to{background-position:-200% 0}}

/* ---------- Sheet ---------- */
.scrim{position:fixed;inset:0;z-index:100;background:rgba(10,16,24,.5);animation:fade .2s}
.sheet{position:fixed;z-index:101;left:0;right:0;bottom:0;max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;background:var(--surface);color:var(--text);border-radius:24px 24px 0 0;box-shadow:var(--ct-shadow);animation:up .32s var(--ease)}
.grab{width:40px;height:5px;border-radius:3px;background:var(--line);margin:8px auto 0;flex:none}
.sheet h2{margin:0;padding:12px calc(20px + var(--sr)) 6px calc(20px + var(--sl));font-size:20px;letter-spacing:-.02em}
.sbody{flex:1;min-height:0;overflow-y:auto;padding:8px calc(20px + var(--sr)) 12px calc(20px + var(--sl));overscroll-behavior:contain}
.sbody p{margin:0 0 14px}
.sfoot{display:flex;gap:10px;padding:12px calc(20px + var(--sr)) calc(14px + var(--sb)) calc(20px + var(--sl));border-top:1px solid var(--line);flex:none}
.sfoot .btn{flex:1;min-height:50px}
.serr{margin:0 0 14px;padding:10px 12px;border-radius:12px;border:1px solid var(--ct-danger);font-size:14px}
@keyframes up{from{transform:translateY(100%)}to{transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}

/* ---------- Toast / busy ---------- */
.toast{position:fixed;z-index:200;left:50%;transform:translateX(-50%);bottom:calc(84px + var(--sb));max-width:calc(100vw - 32px);padding:11px 18px;border-radius:99px;background:var(--text);color:var(--bg);font-size:14.5px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.3);animation:fade .2s;pointer-events:none}
.busybar{position:absolute;left:0;right:0;top:0;height:3px;z-index:70;background:var(--accent);transform-origin:left;animation:busy 1s ease-in-out infinite;display:none}
.app[data-busy="1"] .busybar{display:block}
@keyframes busy{0%{transform:scaleX(0)}60%{transform:scaleX(.8)}100%{transform:scaleX(1);opacity:.2}}
.app[data-busy="1"] .dwrap{opacity:.75;pointer-events:none}

/* Wide panel: split view */
#wrap[data-wide="1"] .stage{display:grid;grid-template-columns:minmax(290px,340px) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
#wrap[data-wide="1"] .screen{min-height:0;position:relative;inset:auto;transform:none!important;visibility:visible!important;box-shadow:none!important}
#wrap[data-wide="1"] #railScreen{border-right:1px solid var(--line)}
#wrap[data-wide="1"] .back{display:none}
#wrap[data-wide="1"] .dhead{padding:18px 28px 16px;display:flex;align-items:flex-start;gap:16px;justify-content:space-between;background:transparent}
#wrap[data-wide="1"] .dtop{flex:1;min-width:0;padding-left:0}
#wrap[data-wide="1"] .dact{padding:0;flex:none}
#wrap[data-wide="1"] .dtitle h2{font-size:28px}
#wrap[data-wide="1"] .dwrap{padding:22px 28px 40px;margin:0}
#wrap[data-wide="1"] .sheet{left:50%;right:auto;top:50%;bottom:auto;width:min(600px,calc(100vw - 48px));max-height:86vh;border-radius:22px;transform:translate(-50%,-50%);animation:pop .22s var(--ease)}
#wrap[data-wide="1"] .grab{display:none}
#wrap[data-wide="1"] .sheet h2{padding-top:22px}
#wrap[data-wide="1"] .toast{bottom:28px}
@keyframes pop{from{opacity:0;transform:translate(-50%,-48%) scale(.97)}to{opacity:1;transform:translate(-50%,-50%)}}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0s!important}
}`;

const PANEL_HTML = `
<div id="wrap" data-wide="0">
<div class="app" id="app" data-busy="0">
  <div class="busybar" aria-hidden="true"></div>
  <main class="stage" id="stage" data-screen="list">
    <section class="screen" id="railScreen" aria-label="Thermostats">
      <div class="rhead">
        <div class="brand">
          <button class="iconbtn" id="menuBtn" data-act="menu" aria-label="Open sidebar" hidden><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
          <div class="mark"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg></div>
          <h1>Thermostats<small>Magnolia Thermostat</small></h1>
        </div>
        <div class="search">
          <svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>
          <label class="sr" for="q">Search thermostats</label>
          <input class="in" id="q" type="search" data-bind="q" placeholder="Search thermostats" autocomplete="off" enterkeyhint="search">
        </div>
      </div>
      <div class="scroll"><div id="railList"></div></div>
      <div class="rfoot"><button class="btn tonal" data-act="new">
        <svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New thermostat</button></div>
    </section>
    <section class="screen" id="detailScreen" aria-label="Thermostat detail">
      <header class="dhead" id="dhead"></header>
      <div class="scroll" id="dscroll"><div class="dwrap" id="dbody"></div></div>
    </section>
  </main>
</div>
<div id="sheetRoot"></div>
<div id="toastRoot" role="status" aria-live="polite"></div>
</div>
`;

// The five inputs, in display order. Keys match the integration's options.
const INPUTS = [
  { key:"master_entity", label:"Master switch", hint:"input_boolean that enables heating for the whole house.", icon:"power" },
  { key:"thermostat_request_entity", label:"Thermostat request", hint:"binary_sensor that is on when the wall thermostat calls for heat.", icon:"heat" },
  { key:"window_entity", label:"Window sensor", hint:"binary_sensor that is on when the window is open.", icon:"window" },
  { key:"temperature_entity", label:"Temperature sensor", hint:"Temperature sensor of the room.", icon:"thermo" },
  { key:"heater_entity", label:"Heating relay", hint:"switch or light that drives the heating.", icon:"relay" },
  // Optional measurements: shown as sensors on the thermostat's device.
  { key:"power_entity", label:"Power", hint:"Power sensor of the heating circuit.", icon:"bolt", optional:true },
  { key:"current_entity", label:"Current", hint:"Current sensor of the heating circuit.", icon:"bolt", optional:true },
  { key:"voltage_entity", label:"Voltage", hint:"Voltage sensor of the heating circuit.", icon:"bolt", optional:true },
  { key:"energy_month_entity", label:"Energy this month", hint:"Energy sensor that resets every month.", icon:"meter", optional:true },
  { key:"energy_today_entity", label:"Energy today", hint:"Energy sensor that resets every day.", icon:"meter", optional:true },
];
const REQUIRED = INPUTS.filter(i => !i.optional);
const OPTIONAL = INPUTS.filter(i => i.optional);
const PARAMS = {
  deviation: { min:0.1, max:5, step:0.1, def:0.3 },
  window_grace: { min:0, max:3600, step:1, def:60 },
};
const TARGET = { min:5, max:35, step:0.1 };

function mount(host, root){
"use strict";
/* ---------- helpers ---------- */
const $ = (s, r=root) => r.querySelector(s);
const wrap = $("#wrap");
const isWide = () => wrap.dataset.wide === "1";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const api = (m, p, b) => host._hass.callApi(m, p, b);
const errMsg = e => (e && e.body && e.body.message) || (e && e.message) || "Something went wrong";
const num = v => { const x = Number(v); return Number.isFinite(x) ? x : null; };
const fmtT = v => { const x = num(v); return x === null ? "—" : x.toFixed(1); };
const svg = (p, c="") => `<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const P = {
  thermo:'<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
  power:'<path d="M12 3v8"/><path d="M6.4 7.4a8 8 0 1 0 11.2 0"/>',
  heat:'<path d="M12 3c1 3 4.5 4.5 4.5 9a4.5 4.5 0 0 1-9 0c0-2 1-3.4 2.2-4.4 0 2 .9 3.2 2 3.4C11.5 9 11 6 12 3z"/>',
  window:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/>',
  relay:'<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="16" cy="12" r="2"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  meter:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10h8M8 14h5"/>',
  chev:'<path d="M9 6l6 6-6 6"/>', back:'<path d="M15 6l-6 6 6 6"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  open:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>', alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
};

/* ---------- state ---------- */
const S = { data:null, loading:true, loadErr:null, sel:null, screen:"list", q:"", error:null, busy:false, draft:null, sheet:null, pending:{} };
const hass = () => host._hass;
const st = id => (id && hass()?.states?.[id]) || null;
const thermo = id => S.data?.thermostats.find(t => t.entry_id === id) || null;
const cur = () => thermo(S.sel);
const areaName = id => S.data?.areas.find(a => a.area_id === id)?.name || "";
const candidates = key => S.data?.candidates?.[key] || [];
const isCandidate = (key, eid) => candidates(key).some(c => c.entity_id === eid);

function climateOf(t){ return st(t?.entities?.climate); }
function statusOf(t){
  const c = climateOf(t);
  if (!t.loaded || !c || c.state === "unavailable") return "warn";
  if (REQUIRED.some(i => { const s = st(t.options[i.key]); return !s || ["unavailable","unknown"].includes(s.state); })) return "warn";
  if (c.state === "off") return "off";
  return c.attributes.hvac_action === "heating" ? "heat" : "ok";
}
const statusLabel = s => ({ heat:"Heating", ok:"Idle", off:"Off", warn:"Needs attention" }[s]);
function actionText(t){
  const c = climateOf(t);
  if (!t.loaded) return "Not loaded";
  if (!c || c.state === "unavailable") return "Unavailable";
  if (c.state === "off") return "Off";
  return c.attributes.hvac_action === "heating" ? "Heating" : "Idle";
}
function railSub(t){
  const c = climateOf(t), a = areaName(t.area_id);
  const temps = c ? `${fmtT(c.attributes.current_temperature)} °C → ${fmtT(c.attributes.temperature)} °C` : "";
  return [a, temps].filter(Boolean).join(" · ") || "—";
}
function liveInput(eid){
  if (!eid) return { text:"not set", st:"" };
  const s = st(eid);
  if (!s) return { text:"missing", st:"missing" };
  const u = s.attributes.unit_of_measurement;
  return { text: u ? `${s.state} ${u}` : s.state, st: s.state };
}

/* ---------- draft (unsaved edits of the selected thermostat) ---------- */
function newDraft(t){
  const text = {}; for (const i of INPUTS) text[i.key] = t.options[i.key] || "";
  return { id:t.entry_id, name:t.title, area_id:t.area_id || "", options:{ ...t.options }, text };
}
// Required inputs need a valid entity; optional ones may also be left empty.
function inputError(i, value){
  const v = (value || "").trim();
  if (i.optional && !v) return null;
  return isCandidate(i.key, v) ? null : "Not a valid entity for this input.";
}
function draftErrors(d){
  const e = {};
  if (!d.name.trim()) e.name = "A name is required.";
  for (const i of INPUTS) { const err = inputError(i, d.text[i.key]); if (err) e[i.key] = err; }
  for (const [k, p] of Object.entries(PARAMS)) { const v = num(d.options[k]); if (v === null || v < p.min || v > p.max) e[k] = `Between ${p.min} and ${p.max}.`; }
  return e;
}
function draftChanges(d, t){
  const body = {};
  if (d.name.trim() !== t.title) body.name = d.name.trim();
  if ((d.area_id || null) !== (t.area_id || null)) body.area_id = d.area_id || null;
  const opts = {};
  // "" clears an optional input.
  for (const i of INPUTS) { const v = (d.text[i.key] || "").trim(); if (v !== (t.options[i.key] || "")) opts[i.key] = v; }
  for (const k of Object.keys(PARAMS)) { const v = num(d.options[k]); if (v !== num(t.options[k])) opts[k] = v; }
  if (Object.keys(opts).length) body.options = opts;
  return body;
}

/* ---------- rendering ---------- */
function render(){
  const a = root.activeElement, fid = a && (a.id || null);
  renderRail(); renderDetail(); renderSheet(); applyScreen();
  $("#app").dataset.busy = S.busy ? "1" : "0";
  if (fid && root.activeElement !== a) { const el = root.getElementById(fid); if (el) el.focus({ preventScroll:true }); }
}

function hl(text, q){
  if (!q) return esc(text);
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return esc(text);
  return esc(text.slice(0,i)) + "<mark>" + esc(text.slice(i,i+q.length)) + "</mark>" + esc(text.slice(i+q.length));
}

function renderRail(){
  const el = $("#railList");
  if (S.loading) { el.innerHTML = `<div style="padding:16px 14px">${'<div class="skel"></div>'.repeat(3)}</div>`; return; }
  if (S.loadErr) { el.innerHTML = `<div class="none">Could not load thermostats.<br>${esc(S.loadErr)}<br><br><button class="btn" data-act="retry">Retry</button></div>`; return; }
  const q = S.q.trim().toLowerCase();
  const list = S.data.thermostats.filter(t => !q || t.title.toLowerCase().includes(q) || areaName(t.area_id).toLowerCase().includes(q));
  let h = `<h2 class="sect">Rooms</h2>`;
  if (!list.length) h += `<div class="none">${q ? "No thermostat matches &ldquo;" + esc(S.q) + "&rdquo;" : "No thermostats yet."}</div>`;
  else h += `<ul class="devlist" role="list">` + list.map(t => {
    const s = statusOf(t);
    return `<li><button class="dev" data-act="select" data-id="${esc(t.entry_id)}" ${S.sel === t.entry_id ? 'aria-current="true"' : ""}>
      <span class="dot st-${s}" data-dot="${esc(t.entry_id)}" role="img" aria-label="${esc(statusLabel(s))}"></span>
      <span class="dtxt"><span class="dname">${hl(t.title, S.q.trim())}</span><span class="dsub" data-railsub="${esc(t.entry_id)}">${esc(railSub(t))}</span></span>
      ${svg(P.chev, "chev")}</button></li>`;
  }).join("") + `</ul>`;
  el.innerHTML = h + `<div style="height:12px"></div>`;
}

function renderDetail(){
  const head = $("#dhead"), body = $("#dbody");
  const backBtn = `<button class="iconbtn back" data-act="back" aria-label="Back to thermostats">${svg(P.back)}</button>`;
  if (S.loading) { head.innerHTML = `<div class="dtop">${backBtn}<div class="dtitle"><h2>Loading…</h2></div></div>`; body.innerHTML = '<div class="skel"></div>'.repeat(4); return; }
  if (S.loadErr) { head.innerHTML = `<div class="dtop">${backBtn}<div class="dtitle"><h2>Unavailable</h2></div></div>`; body.innerHTML = `<div class="empty"><div class="ill">${svg(P.alert)}</div><h3>Can&rsquo;t load the thermostats</h3><p>${esc(S.loadErr)}</p><button class="btn primary" data-act="retry">Try again</button></div>`; return; }
  const t = cur();
  if (!t) {
    head.innerHTML = `<div class="dtop">${backBtn}<div class="dtitle"><h2>Thermostats</h2></div></div>`;
    body.innerHTML = `<div class="empty"><div class="ill">${svg(P.thermo)}</div><h3>No thermostats yet</h3><p>Each thermostat controls one room&rsquo;s heating relay.</p><button class="btn primary" data-act="new">Create your first thermostat</button></div>`;
    return;
  }
  const d = S.draft;
  head.innerHTML = `<div class="dtop">${backBtn}<div class="dtitle"><h2 id="dtitle" tabindex="-1">${esc(t.title)}</h2>
      <p>${esc(areaName(t.area_id) || "No area")} · <span data-headact>${esc(actionText(t))}</span></p></div></div>
    <div class="dact">
      ${t.device_id ? `<button class="btn" data-act="open-device">${svg(P.open)}Device</button>` : ""}
      <button class="btn danger" data-act="delete">${svg(P.trash)}Delete</button></div>`;

  let h = "";
  if (S.error) h += `<div class="banner" role="alert">${svg(P.alert)}<div><strong>That didn&rsquo;t work</strong>${esc(S.error)}</div><button class="iconbtn" data-act="dismiss" aria-label="Dismiss error">${svg(P.x)}</button></div>`;
  if (!t.loaded) h += `<div class="banner" role="status">${svg(P.alert)}<div><strong>This thermostat is not running</strong>Check its input entities below, or the Home Assistant log.</div></div>`;

  // Status
  h += `<div class="sechead"><h3>Status</h3></div><div class="card"><div class="status" id="statusCard">${statusHtml(t)}</div></div>`;

  // Inputs
  const inputRow = i => {
    const lv = liveInput(t.options[i.key]);
    return `<li class="row"><div class="rtop"><span class="ico ${i.icon === "heat" ? "heat" : ""}">${svg(P[i.icon])}</span>
        <span class="rtxt"><span class="rname">${esc(i.label)}</span><span class="rsub">${esc(i.hint)}</span></span>
        <span class="chip" data-live="${esc(i.key)}" data-st="${esc(lv.st)}">${esc(lv.text)}</span></div>
      ${entityInput("in-" + i.key, i.key, d.text[i.key] ?? "", i.optional)}<p class="hint" id="h-${i.key}"></p></li>`;
  };
  h += `<div class="sechead"><h3>Inputs</h3></div><ul class="rows" role="list">${REQUIRED.map(inputRow).join("")}</ul>`;
  h += `<div class="sechead"><h3>Measurements</h3><span class="rsub">optional · shown on the device page</span></div><ul class="rows" role="list">${OPTIONAL.map(inputRow).join("")}</ul>`;

  // Hysteresis
  h += `<div class="sechead"><h3>Hysteresis</h3></div><div class="card"><div class="grid2">
      <div class="field"><label class="l" for="p-deviation">Deviation (°C)</label>
        <input class="in" id="p-deviation" type="number" inputmode="decimal" data-bind="param" data-key="deviation" min="0.1" max="5" step="0.1" value="${esc(d.options.deviation)}"><p class="hint" id="h-deviation"></p></div>
      <div class="field"><label class="l" for="p-window_grace">Window grace time (s)</label>
        <input class="in" id="p-window_grace" type="number" inputmode="numeric" data-bind="param" data-key="window_grace" min="0" max="3600" step="1" value="${esc(d.options.window_grace)}"><p class="hint" id="h-window_grace"></p></div>
    </div><p class="hint" id="bandHint" style="margin:0"></p></div>`;

  // Name & area
  h += `<div class="sechead"><h3>Name &amp; area</h3></div><div class="card"><div class="grid2">
      <div class="field"><label class="l" for="f-name">Name</label><input class="in" id="f-name" data-bind="name" value="${esc(d.name)}" autocomplete="off"><p class="hint" id="h-name"></p></div>
      <div class="field"><label class="l" for="f-area">Area</label>${areaSelect("f-area", "area", d.area_id)}</div>
    </div></div>`;

  h += `<div id="saveRoot"></div>`;
  body.innerHTML = h;
  updateDraftUi();
}

function statusHtml(t){
  const c = climateOf(t);
  if (!c) return `<div class="cap" style="grid-column:1/-1">The thermostat entity is not available.</div>`;
  const a = c.attributes, pend = S.pending[t.entry_id];
  const target = pend !== undefined ? pend : a.temperature;
  const mode = c.state;
  const demand = st(t.entities.heat_demand);
  const act = actionText(t);
  const masterOff = st(t.options.master_entity)?.state === "off";
  return `<div><div class="big">${fmtT(a.current_temperature)}<small>°C</small></div><div class="cap">Room temperature</div></div>
    <div class="ctrls">
      <div class="stepper" role="group" aria-label="Target temperature">
        <button class="iconbtn" data-act="target" data-delta="-1" aria-label="Lower target">${svg(P.minus)}</button>
        <span class="val" aria-live="polite">${fmtT(target)} °C</span>
        <button class="iconbtn" data-act="target" data-delta="1" aria-label="Raise target">${svg(P.plus)}</button></div>
      <div class="seg" role="group" aria-label="Mode">
        <button data-act="mode" data-mode="heat" aria-pressed="${mode === "heat"}">${svg(P.heat)}Heat</button>
        <button data-act="mode" data-mode="off" aria-pressed="${mode === "off"}">${svg(P.power)}Off</button></div>
    </div>
    ${masterOff ? `<p class="hint" style="grid-column:1/-1;margin:0">The master heating switch is off, so the relay is kept off. Settings can still be changed.</p>` : ""}
    <div class="chips">
      <span class="chip" data-st="${act === "Heating" ? "heating" : ""}">${esc(act)}</span>
      <span class="chip" data-st="${demand?.state === "on" ? "on" : demand ? "" : "missing"}">Heat demand: ${esc(demand ? demand.state : "—")}</span>
    </div>`;
}

function entityInput(id, key, value, optional){
  return `<input class="in mono" type="text" id="${esc(id)}" list="dl-${esc(key)}" data-bind="input" data-key="${esc(key)}" value="${esc(value)}" placeholder="${optional ? "Not used (leave empty)" : "domain.entity_id"}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
    <datalist id="dl-${esc(key)}">${candidates(key).map(c => `<option value="${esc(c.entity_id)}">${esc(c.name)}</option>`).join("")}</datalist>`;
}
function areaSelect(id, bind, value){
  return `<select class="in" id="${esc(id)}" data-bind="${bind}"><option value="">No area</option>${S.data.areas.map(a => `<option value="${esc(a.area_id)}" ${a.area_id === value ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select>`;
}
function bandText(opts, target){
  const dev = num(opts.deviation), tg = num(target);
  if (dev === null || tg === null) return "";
  return `With the current target of ${tg.toFixed(1)} °C, heating starts at or below <b>${(tg - dev).toFixed(2)} °C</b> and stops at or above <b>${(tg + dev).toFixed(2)} °C</b>.`;
}
function inputHint(key, text, err){
  if (err) return `<span class="bad">${esc(err)}</span>`;
  const c = candidates(key).find(x => x.entity_id === text.trim());
  return c ? `<b>${esc(c.name)}</b>` : "";
}

// Refresh hints, validity and the save bar without re-rendering the form.
function updateDraftUi(){
  const t = cur(), d = S.draft; if (!t || !d) return;
  const errs = draftErrors(d);
  for (const i of INPUTS) {
    const h = $("#h-" + i.key); if (h) h.innerHTML = inputHint(i.key, d.text[i.key] || "", errs[i.key]);
    const inp = $("#in-" + i.key); if (inp) inp.setAttribute("aria-invalid", errs[i.key] ? "true" : "false");
  }
  for (const k of [...Object.keys(PARAMS), "name"]) {
    const h = $("#h-" + k); if (h) h.innerHTML = errs[k] ? `<span class="bad">${esc(errs[k])}</span>` : "";
  }
  const band = $("#bandHint"); if (band) band.innerHTML = bandText(d.options, climateOf(t)?.attributes?.temperature);
  const changes = draftChanges(d, t), n = Object.keys(changes).length + (changes.options ? Object.keys(changes.options).length - 1 : 0);
  const bad = Object.keys(errs).length > 0;
  const sr = $("#saveRoot"); if (!sr) return;
  sr.innerHTML = n ? `<div class="savebar"><span>${bad ? "Fix the highlighted fields" : n === 1 ? "1 unsaved change" : n + " unsaved changes"}</span>
      <button class="btn ghost" data-act="discard">Discard</button><button class="btn primary" data-act="save" ${bad || S.busy ? "disabled" : ""}>${S.busy ? "Saving…" : "Save"}</button></div>` : "";
}

/* ---------- new / delete sheets ---------- */
function openSheet(s){ S.sheet = Object.assign({ fresh:true, error:null }, s); render(); }
function closeSheet(){ S.sheet = null; render(); }
function renderSheet(){
  const r = $("#sheetRoot"), s = S.sheet;
  if (!s) { r.innerHTML = ""; return; }
  const fresh = s.fresh; s.fresh = false;
  let title = "", body = "", foot = "";
  if (s.type === "new") {
    title = "New thermostat";
    const n = s.draft;
    body = `<div class="grid2"><div class="field"><label class="l" for="n-name">Room name</label><input class="in" id="n-name" data-bind="n.name" value="${esc(n.name)}" placeholder="e.g. Kitchen" autocomplete="off"></div>
        <div class="field"><label class="l" for="n-area">Area</label>${areaSelect("n-area", "n.area", n.area_id)}</div></div>` +
      INPUTS.map(i => `<div class="field"><label class="l" for="n-in-${i.key}">${esc(i.label)}${i.optional ? " (optional)" : ""}</label>
        <input class="in mono" type="text" id="n-in-${i.key}" list="ndl-${i.key}" data-bind="n.input" data-key="${i.key}" value="${esc(n.text[i.key] || "")}" placeholder="${i.optional ? "Not used (leave empty)" : "domain.entity_id"}" autocomplete="off" autocapitalize="none" spellcheck="false">
        <datalist id="ndl-${i.key}">${candidates(i.key).map(c => `<option value="${esc(c.entity_id)}">${esc(c.name)}</option>`).join("")}</datalist>
        <p class="hint" id="nh-${i.key}">${esc(i.hint)}</p></div>`).join("") +
      `<div class="grid2"><div class="field"><label class="l" for="n-dev">Deviation (°C)</label><input class="in" id="n-dev" type="number" step="0.1" min="0.1" max="5" data-bind="n.param" data-key="deviation" value="${esc(n.options.deviation)}"></div>
        <div class="field"><label class="l" for="n-grace">Window grace time (s)</label><input class="in" id="n-grace" type="number" step="1" min="0" max="3600" data-bind="n.param" data-key="window_grace" value="${esc(n.options.window_grace)}"></div></div>
      <p class="hint" style="margin:0">The thermostat starts in Off mode with a target of 22 °C.</p>`;
    foot = `<button class="btn" data-act="sheet-close">Cancel</button><button class="btn primary" id="n-go" data-act="do-new" ${newReady() && !S.busy ? "" : "disabled"}>${S.busy ? "Creating…" : "Create thermostat"}</button>`;
  } else if (s.type === "delete") {
    const t = thermo(s.id); if (!t) { S.sheet = null; r.innerHTML = ""; return; }
    title = "Delete this thermostat?";
    body = `<p><b>${esc(t.title)}</b>, its device and its entities will be removed. The relay is left in its current state, and your input entities are not touched.</p>`;
    foot = `<button class="btn" data-act="sheet-close">Keep it</button><button class="btn danger solid" data-act="do-delete" ${S.busy ? "disabled" : ""}>${S.busy ? "Deleting…" : "Delete thermostat"}</button>`;
  }
  const err = s.error ? `<div class="serr" role="alert">${esc(s.error)}</div>` : "";
  r.innerHTML = `<div class="scrim" data-act="sheet-close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" tabindex="-1" ${fresh ? "" : 'style="animation:none"'}>
      <div class="grab"></div><h2 id="sheetTitle">${esc(title)}</h2><div class="sbody">${err}${body}</div><div class="sfoot">${foot}</div></div>`;
  if (!fresh) { const sc = $(".scrim"); if (sc) sc.style.animation = "none"; }
  if (fresh) setTimeout(() => { const f = r.querySelector("input.in") || r.querySelector(".sheet"); f && f.focus({ preventScroll:true }); }, 30);
}
function newReady(){
  const n = S.sheet?.draft; if (!n) return false;
  if (!n.name.trim()) return false;
  if (INPUTS.some(i => inputError(i, n.text[i.key]))) return false;
  return Object.entries(PARAMS).every(([k, p]) => { const v = num(n.options[k]); return v !== null && v >= p.min && v <= p.max; });
}
function updateNewUi(){
  const n = S.sheet?.draft; if (!n) return;
  for (const i of INPUTS) {
    const h = $("#nh-" + i.key), v = (n.text[i.key] || "").trim(), c = candidates(i.key).find(x => x.entity_id === v);
    if (h) h.innerHTML = c ? `<b>${esc(c.name)}</b>` : v ? `<span class="bad">Not a valid entity for this input.</span>` : esc(i.hint);
  }
  const go = $("#n-go"); if (go) go.disabled = !newReady() || S.busy;
}

/* ---------- screens ---------- */
function applyScreen(){
  $("#stage").dataset.screen = S.screen;
  const desk = isWide();
  $("#railScreen").inert = (!desk && S.screen === "detail") || !!S.sheet;
  $("#detailScreen").inert = (!desk && S.screen === "list") || !!S.sheet;
}

/* ---------- data ---------- */
const isDirty = () => { const t = cur(); return !!(t && S.draft && Object.keys(draftChanges(S.draft, t)).length); };
async function load(){
  const data = await api("GET", "magnolia_thermostat/state");
  // Keep unsaved edits; otherwise follow changes made elsewhere (options dialog, number entities).
  const keep = isDirty();
  S.data = data; S.loading = false; S.loadErr = null;
  if (!thermo(S.sel)) S.sel = S.data.thermostats[0]?.entry_id || null;
  const t = cur();
  if (!t) S.draft = null;
  else if (!S.draft || S.draft.id !== t.entry_id || !keep) S.draft = newDraft(t);
}
async function initialLoad(){
  S.loading = true; S.loadErr = null; render();
  try { await load(); } catch (e) { S.loading = false; S.loadErr = errMsg(e); }
  render();
}
async function act(fn, ok, inSheet){
  if (S.busy) return false;
  S.busy = true; S.error = null; if (S.sheet) S.sheet.error = null;
  render();
  let success = false;
  try { await fn(); success = true; } catch (e) { const m = errMsg(e); if (inSheet && S.sheet) S.sheet.error = m; else S.error = m; }
  try { await load(); } catch (e) { S.error = S.error || errMsg(e); }
  S.busy = false;
  render();
  if (success && ok) toast(ok);
  return success;
}
let toastT;
function toast(msg){
  const r = $("#toastRoot"); r.innerHTML = `<div class="toast">${esc(msg)}</div>`;
  clearTimeout(toastT); toastT = setTimeout(() => { r.innerHTML = ""; }, 2600);
}

// Live values come from hass.states; update them in place so typing is never interrupted.
function updateLive(){
  if (!S.data) return;
  for (const t of S.data.thermostats) {
    const s = statusOf(t), dot = root.querySelector(`[data-dot="${CSS.escape(t.entry_id)}"]`);
    if (dot) { dot.className = "dot st-" + s; dot.setAttribute("aria-label", statusLabel(s)); }
    const sub = root.querySelector(`[data-railsub="${CSS.escape(t.entry_id)}"]`); if (sub) sub.textContent = railSub(t);
  }
  const t = cur(); if (!t) return;
  for (const i of INPUTS) {
    const el = root.querySelector(`[data-live="${i.key}"]`); if (!el) continue;
    const lv = liveInput(t.options[i.key]); el.textContent = lv.text; el.dataset.st = lv.st;
  }
  const c = climateOf(t), pend = S.pending[t.entry_id];
  if (pend !== undefined && c && num(c.attributes.temperature) === pend) delete S.pending[t.entry_id];
  const sc = $("#statusCard"); if (sc && !sc.contains(root.activeElement)) sc.innerHTML = statusHtml(t);
  else if (sc) { const v = sc.querySelector(".val"); if (v) v.textContent = `${fmtT(S.pending[t.entry_id] ?? c?.attributes?.temperature)} °C`; }
  const ha = root.querySelector("[data-headact]"); if (ha) ha.textContent = actionText(t);
  const band = $("#bandHint"); if (band && S.draft) band.innerHTML = bandText(S.draft.options, c?.attributes?.temperature);
}

/* ---------- target temperature (debounced) ---------- */
const targetTimers = {};
function stepTarget(delta){
  const t = cur(), c = climateOf(t); if (!c) return;
  const base = S.pending[t.entry_id] ?? num(c.attributes.temperature) ?? 22;
  const next = Math.min(TARGET.max, Math.max(TARGET.min, Math.round((base + delta * TARGET.step) * 10) / 10));
  S.pending[t.entry_id] = next;
  const v = $("#statusCard .val"); if (v) v.textContent = `${fmtT(next)} °C`;
  const band = $("#bandHint"); if (band && S.draft) band.innerHTML = bandText(S.draft.options, next);
  clearTimeout(targetTimers[t.entry_id]);
  const eid = t.entities.climate, id = t.entry_id;
  targetTimers[id] = setTimeout(() => {
    hass().callService("climate", "set_temperature", { entity_id: eid, temperature: next })
      .catch(e => { delete S.pending[id]; S.error = errMsg(e); render(); });
  }, 700);
}

/* ---------- navigation ---------- */
function navigate(path){
  history.pushState(null, "", path);
  window.dispatchEvent(new CustomEvent("location-changed", { detail:{ replace:false } }));
}
function selectThermo(id){
  if (S.sel !== id) { S.sel = id; S.draft = newDraft(thermo(id)); S.error = null; }
  if (!isWide()) S.screen = "detail";
  render(); $("#dscroll").scrollTop = 0;
}
function goBack(){ if (S.screen !== "detail") return; S.screen = "list"; render(); }

/* ---------- actions ---------- */
const ACT = {
  "select": el => selectThermo(el.dataset.id),
  "back": goBack,
  "retry": initialLoad,
  "dismiss": () => { S.error = null; render(); },
  "menu": () => host.dispatchEvent(new Event("hass-toggle-menu", { bubbles:true, composed:true })),
  "open-device": () => { const t = cur(); if (t?.device_id) navigate(`/config/devices/device/${t.device_id}`); },
  "target": el => stepTarget(Number(el.dataset.delta)),
  "mode": el => {
    const t = cur(); if (!t?.entities?.climate) return;
    hass().callService("climate", "set_hvac_mode", { entity_id: t.entities.climate, hvac_mode: el.dataset.mode })
      .catch(e => { S.error = errMsg(e); render(); });
  },
  "discard": () => { const t = cur(); if (t) { S.draft = newDraft(t); render(); } },
  "save": async () => {
    const t = cur(), d = S.draft; if (!t || !d) return;
    const body = draftChanges(d, t); if (!Object.keys(body).length) return;
    const ok = await act(() => api("PATCH", "magnolia_thermostat/thermostats/" + t.entry_id, body), "Saved " + (d.name.trim() || t.title));
    if (ok) { const nt = cur(); if (nt) S.draft = newDraft(nt); render(); }
  },
  "new": () => openSheet({ type:"new", draft:{ name:"", area_id:"", text:{}, options:{ deviation:PARAMS.deviation.def, window_grace:PARAMS.window_grace.def } } }),
  "do-new": async () => {
    const n = S.sheet.draft; if (!newReady()) return;
    const options = { deviation:num(n.options.deviation), window_grace:num(n.options.window_grace) };
    for (const i of INPUTS) { const v = (n.text[i.key] || "").trim(); if (v) options[i.key] = v; }
    let created = null;
    const ok = await act(async () => { created = await api("POST", "magnolia_thermostat/thermostats", { name:n.name.trim(), area_id:n.area_id || null, options }); }, "Thermostat created", true);
    if (ok) {
      S.sheet = null;
      // The new entry loads in the background; reload once more to pick up its entities.
      if (created?.entry_id) { S.sel = created.entry_id; const t = cur(); S.draft = t ? newDraft(t) : null; }
      if (!isWide()) S.screen = "detail";
      render(); setTimeout(() => refreshStructure(), 1500);
    }
  },
  "delete": () => { const t = cur(); if (t) openSheet({ type:"delete", id:t.entry_id }); },
  "do-delete": async () => {
    const id = S.sheet.id;
    const ok = await act(() => api("DELETE", "magnolia_thermostat/thermostats/" + id), "Thermostat deleted", true);
    if (ok) { S.sheet = null; S.screen = "list"; render(); }
  },
  "sheet-close": closeSheet,
};
async function refreshStructure(){
  if (S.busy) return;
  try { await load(); render(); } catch (_) { /* next action retries */ }
}
root.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); }
});
function bind(el){
  const b = el.dataset.bind, key = el.dataset.key, v = el.value, d = S.draft, n = S.sheet?.draft;
  switch (b) {
    case "q": S.q = v; renderRail(); break;
    case "input": if (d) { d.text[key] = v; updateDraftUi(); } break;
    case "param": if (d) { d.options[key] = v; updateDraftUi(); } break;
    case "name": if (d) { d.name = v; updateDraftUi(); } break;
    case "area": if (d) { d.area_id = v; updateDraftUi(); } break;
    case "n.name": if (n) { n.name = v; updateNewUi(); } break;
    case "n.area": if (n) { n.area_id = v; updateNewUi(); } break;
    case "n.input": if (n) { n.text[key] = v; updateNewUi(); } break;
    case "n.param": if (n) { n.options[key] = v; updateNewUi(); } break;
  }
}
root.addEventListener("input", e => { if (e.target.dataset?.bind) bind(e.target); });
root.addEventListener("change", e => { if (e.target.dataset?.bind) bind(e.target); });
root.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (S.sheet) { closeSheet(); e.preventDefault(); }
  else if (!isWide() && S.screen === "detail") goBack();
});

/* ---------- lifecycle ---------- */
let ro = null, started = false, timer = null;
function measure(){ wrap.dataset.wide = host.clientWidth >= 760 ? "1" : "0"; applyScreen(); }
return {
  onHass(){ if (!started) { started = true; initialLoad(); } else updateLive(); },
  setNarrow(v){ $("#menuBtn").hidden = !v; },
  start(){
    if (!ro && typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(measure); ro.observe(host); }
    measure();
    // Pick up thermostats added or changed elsewhere (options dialog, number entities).
    if (!timer) timer = setInterval(() => {
      const typing = root.activeElement && root.activeElement.matches("input,select");
      if (!S.sheet && !typing && !isDirty()) refreshStructure();
    }, 15000);
  },
  stop(){ if (ro) { ro.disconnect(); ro = null; } if (timer) { clearInterval(timer); timer = null; } },
};
}

class MagnoliaThermostatPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this.shadowRoot.innerHTML = `<style>${PANEL_CSS}</style>${PANEL_HTML}`;
    this._m = mount(this, this.shadowRoot);
  }

  connectedCallback() { this._m.start(); }
  disconnectedCallback() { this._m.stop(); }

  set hass(hass) { this._hass = hass; this._m.onHass(); }
  get hass() { return this._hass; }

  set narrow(value) { this._m.setNarrow(!!value); }

  // Set by Home Assistant on custom panels; unused here.
  set route(_value) {}
  set panel(_value) {}
}

customElements.define("magnolia-thermostat-panel", MagnoliaThermostatPanel);
