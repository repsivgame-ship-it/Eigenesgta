/* WESTHAVEN 0.11 | Main menu. Requires the existing 0.9 project and assets/cover.jpg. */
(()=>{
const root=document.getElementById('message');if(!root)return;
const cover=window.WH_DATA?.['cover.jpg']||'assets/cover.jpg';
const css=document.createElement('style');css.textContent=`
#message{z-index:20;overflow:hidden;padding:0!important;gap:0!important;background:linear-gradient(90deg,#0b0b17 0%,#11101edb 25%,#15102048 57%,transparent 100%),linear-gradient(0deg,#090a15ce 0%,transparent 40%),url('${cover}') center/cover no-repeat!important;isolation:isolate;color:#fff}
#message.hidden{display:none!important}
#message .wh-shell{position:relative;width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:clamp(22px,6vw,88px);gap:clamp(12px,3vh,30px)}
#message .wh-wordmark{font-family:Impact,'Arial Black',system-ui,sans-serif;font-size:clamp(47px,7vw,100px);font-weight:950;line-height:.83;letter-spacing:-.055em;text-shadow:0 6px 36px #0007}
#message .wh-wordmark span{display:block;color:#ffb6a1;background:linear-gradient(105deg,#ffdcab,#ff9cb8 65%,#c0a3ff);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent}
#message .wh-sub{font-size:clamp(10px,1.3vw,16px);letter-spacing:.42em;font-weight:800;margin-top:12px}
#message .wh-nav{display:grid;gap:5px;width:min(300px,85vw)}
#message .wh-nav button{background:transparent!important;color:#f0eaf4!important;border:0;border-left:3px solid transparent;border-radius:0;padding:9px 14px;text-align:left;font-size:clamp(15px,2vw,24px);font-weight:850;letter-spacing:.08em;text-transform:uppercase;transition:background .16s}
#message .wh-nav button:hover,#message .wh-nav button:focus-visible{background:linear-gradient(90deg,#ed95b74a,transparent)!important;border-color:#ffc0ac;outline:none}
#message #start{border-color:#ffb1b8;color:#fff!important}
#message button[hidden],#message [hidden]{display:none!important}
#message .wh-progress{width:min(300px,75vw)}
#message .loadtrack{width:100%;height:3px;background:#ffffff30}
#message #loadfill{background:linear-gradient(90deg,#ffc989,#e8a4fa);height:100%}
#message #loading{font-size:11px;letter-spacing:.08em;margin:8px 0;color:#ddd5e6}
#message .wh-foot{position:absolute;bottom:clamp(10px,3vh,32px);left:clamp(22px,6vw,88px);right:clamp(22px,6vw,88px);display:flex;justify-content:space-between;font-size:10px;letter-spacing:.13em;color:#e8dceb}
#message .wh-chapter{position:absolute;top:clamp(12px,3vh,32px);right:clamp(22px,5vw,70px);font-size:11px;letter-spacing:.17em;text-align:right}
#message .wh-panel{width:min(340px,85vw);padding:14px 18px;background:#12101eea;border:1px solid #ffffff35;font-size:13px;line-height:1.55}
#message .wh-panel b{color:#ffb7c5}
#message .wh-panel p{margin:5px 0}
@media(max-height:500px){#message .wh-shell{gap:10px;padding:18px 6vw}#message .wh-wordmark{font-size:clamp(38px,6vw,63px)}#message .wh-sub{margin-top:7px}#message .wh-nav button{font-size:15px;padding:6px 12px}#message .wh-foot{font-size:8px;bottom:8px}#message .wh-panel{padding:8px 12px;font-size:11px}#message .wh-chapter{font-size:9px}}
@media(max-width:600px) and (orientation:portrait){#message{background-position:66% center!important}#message .wh-shell{justify-content:flex-end;padding-bottom:70px}#message .wh-wordmark{font-size:55px}}
`;document.head.append(css);
root.innerHTML=`<div class="wh-shell"><div class="wh-chapter">WEST COAST / CHAPTER 01<br>HARBOR STORIES</div><div><div class="wh-wordmark">WEST<span>HAVEN</span></div><div class="wh-sub">HARBOR STORIES</div></div><nav class="wh-nav" aria-label="Main menu"><button id="start" hidden>Story</button><button id="whSettings">Settings / Controls</button><button id="whCredits">Credits</button></nav><section id="whPanel" class="wh-panel" hidden></section><div class="wh-progress"><div class="loadtrack"><div id="loadfill"></div></div><p id="loading" role="status">Loading 3D assets …</p></div><footer class="wh-foot"><span>ARJUN MEHTA / LUCA BELLINI</span><span>DEVELOPMENT BUILD 0.11</span></footer></div>`;
const panel=document.getElementById('whPanel');
function toggle(kind,html){if(panel.dataset.kind===kind&&!panel.hidden){panel.hidden=true;return;}panel.dataset.kind=kind;panel.innerHTML=html;panel.hidden=false;}
document.getElementById('whSettings').onclick=()=>toggle('controls','<b>CONTROLS / THIRD PERSON</b><p>WASD or arrow keys: move / drive<br>Drag: look around<br>E: enter / exit · F: talk · P: phone<br>X: switch character · R: reset<br>T: taxi dispatch · M: radio · E: boats</p><p>Touch: use the on-screen buttons.</p>');
document.getElementById('whCredits').onclick=()=>toggle('credits','<b>WESTHAVEN / HARBOR STORIES</b><p>Original independent open-world prototype. Character artwork generated for this project.</p><p>Three.js / GLB assets. Music and sounds: see AUDIO-SOURCES.md.</p>');
new MutationObserver(()=>{if(!document.getElementById('start').hidden){document.getElementById('loading').setAttribute('aria-live','polite');}}).observe(document.getElementById('start'),{attributes:true,attributeFilter:['hidden']});
})();
