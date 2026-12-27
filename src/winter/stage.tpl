<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<title>城市立体书 · 送你新年的第一束光</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
:root{color-scheme:dark;--cream:#ffefce;--gold:#ffd688;--top:max(calc(env(safe-area-inset-top) + 8px),3svh);--inset:max(calc(env(safe-area-inset-bottom) + 10px),3.8svh);--edge:max(env(safe-area-inset-left),3vw,14px);--d:38.25vmin}
body{margin:0;background:#180916;color:var(--cream);font-family:"Songti SC","Noto Serif CJK SC","STSong",serif;overflow:hidden;user-select:none;-webkit-user-select:none}
main{position:fixed;inset:0;isolation:isolate;overflow:hidden;touch-action:none;background:radial-gradient(ellipse at center,#ac1624,#760a18 65%,#530615);--glass:#560919d6;--shine:#790e22}
main:not([data-state=loading],[data-state=ready],[data-state=unlock]){--glass:#071831db;--shine:#263454}
[hidden]{display:none!important}
canvas{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#world{z-index:-3}#dust{z-index:-1}
button{appearance:none;cursor:pointer;font:inherit;color:inherit;background:none;border:none;margin:0;padding:0;outline-offset:4px;touch-action:manipulation}
button:focus-visible{outline:2px solid #fff6c0}
svg{height:22px;width:22px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linejoin:round;stroke-linecap:round}
#sound,#replay,nav,#action{position:absolute;z-index:3;display:flex;align-items:center;justify-content:center;border:1px solid #ffda9080;border-radius:32px;background:var(--glass);box-shadow:inset 0 0 0 2px #fff2ce09,0 2px 16px #1a050517;text-shadow:0 1px 4px #30150580;min-height:44px}
#sound,#replay,nav{top:var(--top)}
#sound,#replay{width:44px;color:#ffe1ab}
#sound{left:var(--edge)}#replay{right:var(--edge)}
[aria-pressed=true] .mute,[aria-pressed=false] .on{display:none}
nav,#action{left:50%;transform:translateX(-50%);white-space:nowrap}
nav{gap:4px;padding:0 9px}
nav button{font-size:clamp(14px,1.8vmin,19px);letter-spacing:.045em;min-width:82px;height:42px;display:flex;align-items:center;justify-content:center;gap:6px;position:relative;opacity:.76}
nav button[aria-pressed=true],nav button:hover{color:#fff3d5;opacity:1}
nav button[aria-pressed=true]::after{content:'';position:absolute;bottom:4px;height:1px;left:10%;width:80%;background:linear-gradient(to right,transparent,#ffe0a1,transparent)}
nav svg{width:27px;height:20px;color:var(--gold)}nav i{width:4px;height:4px;background:#ffc67a;transform:rotate(45deg)}

#intro{position:absolute;pointer-events:none;left:50%;transform:translate(-50%,-50%);top:calc(50% - 35.5vmin);text-align:center;background:radial-gradient(ellipse,#740014ee 13%,#8b0a1bb5 49%,transparent 71%);width:min(85vw,72vmin);padding:2vmin 0;text-shadow:0 2px 9px #640215}
#intro div{display:flex;justify-content:center;align-items:center;gap:.84em;letter-spacing:.23em;margin:0 0 .93vh;font:normal clamp(11px,1.9vmin,19px) Georgia,serif;color:var(--gold)}
#intro div:before,#intro div:after{content:'';height:1px;width:32px;background:linear-gradient(90deg,transparent,#ffd17e)}
#intro div:after{transform:rotate(180deg)}
#intro h1{font-weight:500;letter-spacing:.15em;padding-left:.15em;line-height:1.2;font-size:clamp(21px,3.6vmin,42px);white-space:nowrap;margin:0}
#action{bottom:var(--inset);font-size:clamp(15px,2vmin,20px);letter-spacing:.14em;padding:0 19px 0 21px;gap:12px;transition:background .22s}
#action::before,#action::after{content:"";width:4px;height:4px;transform:rotate(45deg);background:var(--gold)}
[data-state=ready] #action{bottom:calc(50% - 38vmin);min-height:46px;padding:0 26px 0 29px;letter-spacing:.22em;border-color:#ffdd968c}
@media(hover:hover){#sound:hover,#replay:hover,#action:hover{background:var(--shine)}}
#star,#hit{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:var(--d);aspect-ratio:1;border-radius:50%}
#hit{border-radius:8px;aspect-ratio:auto;min-height:46px}
[data-state=waiting]{cursor:grab}[data-state=waiting]:active{cursor:grabbing}
#beam{position:absolute;left:50%;top:0;width:3px;height:100%;background:#fffcdc;box-shadow:0 0 10px 3px #ffd082,0 0 40px 10px #ffad46;pointer-events:none;opacity:0}
#status{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:min(84%,420px);font-size:16px;text-align:center;letter-spacing:.13em;line-height:1.8}
#status:before{content:'✦';display:block;color:var(--gold);font-size:40px;margin-bottom:.5em;animation:glow 2.4s ease-in-out infinite}
@keyframes glow{50%{opacity:.48;transform:rotate(90deg)}}
#sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
@media(max-aspect-ratio:4/5){
 :root{--top:max(calc(env(safe-area-inset-top) + 8px),4svh);--inset:max(calc(env(safe-area-inset-bottom) + 8px),7.6svh);--d:46vmin}
 #intro{top:calc(50% - min(54vmin,29svh));width:98vw;padding:4vmin 0}
 #intro h1{font-size:6vmin}#intro div{font-size:13px}
 [data-state=ready] #action{bottom:calc(50% - min(61vmin,33svh))}
 nav{padding:0 6px;gap:3px}nav button{font-size:14px;min-width:74px;gap:4px}nav svg{width:23px}
}
@media(max-width:340px){nav button{min-width:59px}nav svg{display:none}}
@media(max-height:720px) and (min-aspect-ratio:1/1){
 nav{left:auto;right:calc(var(--edge) + 56px);transform:none}
 [data-state=opening] #action,[data-state=waiting] #action,[data-state=reading] #action{left:auto;right:var(--edge);transform:none;font-size:14px;gap:6px;padding:0 12px}
 #intro{top:15%}
}
@media(max-height:530px){#intro h1{font-size:5vmin}#intro div{display:none}#sound,#replay{width:37px;min-height:37px}nav button{min-width:62px;height:37px}nav{min-height:37px}nav svg{display:none}[data-state=ready] #action{bottom:5%;min-height:39px}}
@media(prefers-reduced-motion:reduce){*,#status:before{animation:none!important;transition:none!important}}
#night{z-index:-5;filter:blur(1.4px);transform:scale(1.014)}#air{z-index:-4;transform:scale(1.014)}
#sound,#replay,nav,#action{border:0;background:none;box-shadow:none;color:#ffe8bb;text-shadow:0 1px 7px #160216bf}
#sound svg,#replay svg{width:20px;height:20px;stroke-width:1.4}
#sound:hover,#replay:hover,nav button:hover,#action:hover{color:white}
#intro{background:none;top:16%;width:100%;text-shadow:0 2px 9px #5d020aaa}
#intro div{font:normal clamp(13px,2.16vmin,26px) Georgia,serif;letter-spacing:.18em;margin:0 0 1.55vh;color:#ffdb94}
#intro h1{font-size:clamp(23px,4.22vmin,57px);letter-spacing:.21em;padding-left:.21em;font-weight:500;color:#fff0c7}
[data-state=ready] nav{left:auto;right:var(--edge);transform:none}
nav button{font-size:clamp(14px,1.88vmin,19px);min-width:76px}
nav i{width:2.8px;height:2.8px;opacity:.77}
nav svg{width:23px;height:18px}
:root{--d:41.8vmin}
[data-state=ready] #action{bottom:12%;padding:0 14px;font-size:clamp(16px,2.16vmin,25px)}
#action::before,#action::after{height:1px;width:26px;transform:none;background:linear-gradient(90deg,transparent,#ffd486)}
#action::after{transform:rotate(180deg)}

[data-state=opening] #action{opacity:.76;font-size:14px}
@media(min-aspect-ratio:6/5){
 [data-state=waiting] nav{left:auto;right:calc(var(--edge) + 58px);transform:none}
 [data-state=opening] #action,[data-state=waiting] #action,[data-state=reading] #action{left:auto;right:var(--edge);transform:none;text-shadow:0 2px 8px #020719}
 [data-state=waiting] #action::before,[data-state=waiting] #action::after{display:none}
}
@media(max-aspect-ratio:6/5){
 [data-state=waiting] nav{left:50%;transform:translateX(-50%);right:auto}
 [data-state=waiting] #action,[data-state=reading] #action,[data-state=opening] #action{left:50%;transform:translateX(-50%);right:auto}
}
@media(max-aspect-ratio:4/5){
 :root{--d:56vmin}
 #intro{top:22%}#intro h1{font-size:6.42vw}#intro div{font-size:15px}
 [data-state=ready] #action{bottom:19.5%}nav button{min-width:70px;font-size:14px}
}
@media(max-height:520px) and (min-aspect-ratio:1/1){
 #intro h1{font-size:5.24vh}#intro div{display:none}#intro{top:14%}
 [data-state=ready] #action{bottom:5.5%}
}
[data-state=loading] canvas,[data-state=error] canvas{visibility:hidden}
@media (min-aspect-ratio: 4/5) and (max-aspect-ratio: 6/5){
 [data-state=opening] #action,[data-state=reading] #action,[data-state=waiting] #action{bottom:max(4px,env(safe-area-inset-bottom))}
}

main.study-light>*:not(canvas){visibility:hidden!important}
#leaf{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;border-radius:6px}
#ticketActions{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;z-index:4;white-space:nowrap;isolation:isolate;padding:0 9px;border-radius:30px;background:#0a1126e6;border:1px solid #e8be7866;box-shadow:0 5px 23px #060c1c40;max-width:98vw}
#ticketActions button{min-height:46px;padding:0 clamp(10px,1.6vw,22px);display:flex;align-items:center;justify-content:center;font:500 clamp(14px,1.96vmin,18px)/1.25 "Songti SC","STSong","Noto Serif CJK SC",serif;letter-spacing:.04em}
#ticketActions button+button{position:relative}
#ticketActions button+button::before{content:"";height:14px;width:1px;position:absolute;left:0;background:#edcc9070}
#ticketActions button:hover{color:white}
#flip svg{width:1.28em;height:1.28em;margin-right:.36em}
#flip,#ics{color:#ffdf9f}
[data-side=back] #flip{color:var(--cream)}
#ticketActions button:focus-visible,#leaf:focus-visible{outline:2px solid #ffde94;outline-offset:2px}
[data-turn=turning] #leaf{pointer-events:none}
@media(max-width:360px){#ticketActions{padding:0 4px}#ticketActions button{letter-spacing:0;padding:0 9px}}
@media(max-height:420px){#ticketActions button{min-height:40px}}

[data-state=leafing] nav{left:50%;right:auto;transform:translateX(-50%)}
main[data-state=waiting]{cursor:default}
nav button{min-width:68px}
@media(min-aspect-ratio:6/5){
 [data-state=leafing] nav,[data-state=waiting] nav{left:auto;right:calc(var(--edge) + 54px);transform:none}
}
@media(max-width:450px), (min-aspect-ratio:6/5) and (max-width:1150px){
 nav{padding:0 2px;gap:4px}nav button{min-width:52px}
 nav svg{display:none}
}
@media(max-width:359px){nav button{min-width:43px;letter-spacing:0}nav{gap:2px}}
@media(hover:hover){main[data-state=waiting][data-over=city]{cursor:pointer}}
</style></head>
<body><main data-state="loading">
<canvas id="night" aria-hidden="true"></canvas><canvas id="air" aria-hidden="true"></canvas><canvas id="world" aria-label="跨年礼物机"></canvas><div id="beam"></div><canvas aria-hidden="true" id="dust"></canvas>
<div id="status" role="status">正在为你准备跨年礼物</div>
<button id="sound" aria-label="静音" aria-pressed="true" title="静音" hidden><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="on" d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path class="mute" d="m16 10 5 5m0-5-5 5"/></svg></button>
<button id="replay" aria-label="重播" title="重播" hidden><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></svg></button>
<nav aria-label="选择城市" hidden>
<button data-place="0" aria-pressed="false"><svg viewBox="0 0 36 24"><path d="M2 18Q18 8 34 18M7 21h22M14 23h8M20 1a6 6 0 1 0 4 9A6 6 0 0 1 20 1Z"/><path d="m25 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/></svg>幻想城</button>
<i></i><button data-place="1" aria-pressed="true"><svg viewBox="0 0 36 24"><path d="M1 19h34M10 2v4m0 5v2m-3 6 2-2m4 2-2-2M17 18V8l5-4v14M26 19V9h5v10M7 22h17"/><circle cx="10" cy="8.5" r="2.4"/><circle cx="10" cy="15" r="2.8"/></svg>上海</button><i></i><button data-place="2" aria-pressed="false"><svg viewBox="0 0 36 24"><circle cx="18" cy="10" r="9"/><path d="M11 23L18 10 25 23M6 23H30M18 1V19M9 10H27M12 4L24 16M24 4L12 16"/></svg>雪港</button></nav>
<div id="intro" hidden><div>2026 ✦ 2027</div><h1>送你新年的第一束光</h1></div>

<button id="star" aria-label="轻触星扣，打开礼物" hidden></button>
<button id="hit" aria-label="取下双人入场券" hidden></button>
<button id="action" hidden></button>
<button id="leaf" hidden aria-label="翻面看约定"></button>
<div role="group" aria-label="邀请券" id="ticketActions" hidden>
 <button id="flip"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9V4h12v5M6 15v5h12v-5M4 10q-6 4 7 4h8M20 10q4 2-1 4M16 11l3 3-3 3"/></svg><span>翻面看约定</span></button>
 <button id="ics" hidden>下载日历</button><button id="put">收起</button>
</div>
<span id="sr" aria-live="polite"></span>
</main>
<!-- @@LICENSE@@ -->
<script id="winter" type="application/octet-stream">@@WINTER_PAYLOAD@@</script>
@@ASSETS@@
<script type="importmap">@@MAP@@</script>
<script type="module">
import * as T from 'three';
import {GLTFLoader} from 'loader';
const $=s=>document.querySelector(s);
@@RIG@@
const burstAt13=3.14;
@@SCORE@@
@@PARTICLES@@
@@PLAY@@
</script></body></html>
