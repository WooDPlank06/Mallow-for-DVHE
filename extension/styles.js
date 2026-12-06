/* Fellowship portal — look & feel carried over from the Design Thinking prototype:
   Inter + Space Grotesk, white cards on #F4F5F3, slate ink #2E4A55, school colours
   red #7A1F2B / green #1E4A3B / purple #5B2A86, coloured sidebar set in Settings. */
window.FS_CSS = `
#fs,#fs-main,.fs-foot,.fs-body,.fs-content,.fs-quick,.fs-quick *,#fs .fs-top *,#fs .fs-drawer *,#fs .fs-pop *,#fs .fs-foot *,#fs-main > :not(.fs-skinned),#fs-main > :not(.fs-skinned) *{box-sizing:border-box;min-width:0}
html,body{margin:0;background:#F4F5F3;overflow-x:clip}
#fs{--brand:#7A1F2B;--bg:#F4F5F3;--card:#FFFFFF;--soft:#F7F8F7;--line:#E3E7E9;--line2:#EEF1F2;--ink:#1A1F24;--ink2:#2A3238;--muted:#5C6A72;--slate:#2E4A55;--hover:#F1F3F4;
  display:flex;flex-direction:column;min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.5 'FS Inter',Inter,system-ui,sans-serif}
#fs[data-theme=dark]{--bg:#121517;--card:#1C2226;--soft:#242B30;--line:#2E373D;--line2:#2A3237;--ink:#E8ECEE;--ink2:#D2D9DD;--muted:#9AA7AE;--slate:#A8C8D4;--hover:#242B30}
#fs a{color:var(--slate)}
#fs button,#fs input,#fs select{font:inherit;color:inherit}
#fs :focus-visible{outline:2px solid var(--brand);outline-offset:2px}
#fs[data-theme=dark] :focus-visible{outline-color:#A8C8D4}
#fs h1,#fs h2,#fs h3{font-family:'FS Display','FS Inter',Inter,sans-serif;margin:0;line-height:1.15}
#fs h1{font-size:clamp(28px,4vw,36px);font-weight:700;text-wrap:balance}
#fs h2{font-size:21px;font-weight:600}
#fs h3{font-size:17px;font-weight:600}
.fs-muted{color:var(--muted);font-size:14px}
.fs-mb{margin:0 0 10px}

/* Header with dropdown menus (as in the prototype) */
.fs-top{position:sticky;top:0;z-index:50;background:var(--banner,var(--brand));color:var(--on-banner,#FFF)}
#fs[data-banner=gradient] .fs-top{background:linear-gradient(100deg,var(--banner,var(--brand)) 0%,var(--banner2,var(--brand)) 100%)}
#fs[data-banner=glass] .fs-top{background:color-mix(in srgb,var(--banner,var(--brand)) 58%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border-bottom:1px solid rgba(255,255,255,.18)}
#fs .fs-top .fs-mbtn,#fs .fs-top .fs-hbtn{color:var(--on-banner,#FFF)}
#fs .fs-top .fs-mbtn:hover,#fs .fs-top .fs-hbtn:hover,#fs .fs-top .fs-mbtn[aria-expanded=true]{background:var(--banner-hover,rgba(255,255,255,.16))}
#fs .fs-top .fs-avatar,#fs .fs-top .fs-checkin{background:var(--on-banner,#FFF);color:var(--banner,var(--brand))}
.fs-bar{display:flex;align-items:center;gap:4px;padding:12px clamp(12px,2.5vw,32px);min-height:68px}
#fs .fs-avatar{width:44px;height:44px;border-radius:50%;border:0;padding:0;background:#FFF;color:var(--brand);display:grid;place-items:center;font:700 15px 'FS Display',sans-serif;text-decoration:none;cursor:pointer;flex:none}
.fs-acctdd{margin-right:8px}#fs .fs-avatar:hover,#fs .fs-avatar[aria-expanded=true]{box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.fs-menus{display:flex;flex-wrap:wrap;align-items:center;gap:2px;flex:1 1 auto}
#fs .fs-mbtn{display:flex;align-items:center;gap:5px;min-height:44px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:#FFF;font-size:15px;font-weight:500;text-decoration:none;cursor:pointer;white-space:nowrap}
#fs .fs-mbtn:hover{background:rgba(255,255,255,.16)}
#fs .fs-mbtn svg{opacity:.85}
.fs-dd{position:relative}
.fs-ddmenu{position:absolute;top:calc(100% + 6px);left:0;min-width:250px;max-height:70vh;overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 12px 32px rgba(20,35,45,.18);padding:8px;display:flex;flex-direction:column;gap:2px;z-index:60}
.fs-ddmenu[hidden]{display:none}
#fs .fs-ddmenu{min-width:260px;max-width:340px}#fs .fs-mitem{white-space:normal}
.fs-dd:nth-last-child(-n+2) .fs-ddmenu{left:auto;right:0}
#fs .fs-mitem{display:flex;align-items:center;gap:8px;min-height:40px;padding:8px 12px;border-radius:6px;color:var(--ink);text-decoration:none;font-size:14px;font-weight:500}
#fs .fs-mitem:hover{background:var(--hover)}
#fs .fs-mitem[aria-current=page]{background:var(--hover);font-weight:600;color:var(--brand)}
#fs[data-theme=dark] .fs-mitem[aria-current=page]{color:var(--ink)}
.fs-mhead{padding:10px 12px 4px;font-size:12px;font-weight:600;color:var(--muted)}
.fs-ext{margin-left:auto;font-size:12px;opacity:.6;padding-left:10px}
.fs-right{display:flex;align-items:center;gap:4px;margin-left:auto;flex:none}
#fs .fs-hbtn{width:44px;height:44px;border-radius:8px;border:0;background:transparent;color:#FFF;display:grid;place-items:center;cursor:pointer;text-decoration:none}
#fs .fs-hbtn:hover{background:rgba(255,255,255,.16)}
#fs .fs-hbtn.fs-dark{color:var(--ink)}#fs .fs-hbtn.fs-dark:hover{background:var(--hover)}
#fs .fs-checkin{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;margin-left:4px;border-radius:8px;background:#FFF;color:var(--brand);text-decoration:none;font-weight:600;font-size:15px;flex:none}
#fs .fs-top :focus-visible{outline-color:var(--on-banner,#FFF)}
#fs .fs-only-m{display:none}
.fs-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;padding:8px clamp(16px,3vw,40px) 28px;font-size:13px;color:var(--muted);max-width:1320px;width:100%;margin:0 auto}
#fs .fs-foot a{color:var(--muted)}
/* Drawer (narrow screens) */
.fs-drawer{position:fixed;top:0;right:0;bottom:0;width:min(340px,88vw);background:var(--card);color:var(--ink);transform:translateX(105%);transition:transform .22s ease;z-index:70;overflow-y:auto;padding:12px 12px 32px;box-shadow:0 0 40px rgba(0,0,0,.25)}
#fs.fs-drawer-open .fs-drawer{transform:none}
#fs.fs-drawer-open .fs-scrim{display:block;position:fixed;inset:0;background:rgba(10,15,20,.45);z-index:65}
.fs-dhead{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 8px 12px;font:600 18px 'FS Display',sans-serif}
.fs-drawer details{border-top:1px solid var(--line2)}
.fs-drawer summary{display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:0 12px;font-weight:600;cursor:pointer;list-style:none}
.fs-drawer summary::-webkit-details-marker{display:none}
.fs-drawer details[open] summary svg{transform:rotate(180deg)}
.fs-drawer details .fs-mitem{padding-left:24px}
/* Search */
#fs .fs-searchpop{place-items:start center;padding-top:10vh}
.fs-sdialog{width:min(540px,100%)!important;padding:6px!important;gap:0!important;align-items:stretch!important}
.fs-sfield{display:flex;align-items:center;gap:8px;padding:0 10px;border-bottom:1px solid var(--line);color:var(--muted)}
#fs .fs-sfield:focus-within{border-bottom-color:var(--brand)}
#fs .fs-sfield svg{width:18px;height:18px}
#fs-q{flex:1;min-width:0;min-height:42px;border:0;background:transparent;font-size:15px;outline:none;color:var(--ink)}
#fs #fs-q:focus-visible{outline:none}
#fs-results{list-style:none;margin:0;padding:4px 0 0;max-height:50vh;overflow:auto}
#fs-results li{display:flex;align-items:center;gap:10px;min-height:38px;padding:0 10px;border-radius:8px;cursor:pointer;font-size:14px}
#fs-results li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 auto;min-width:0}
#fs-results li small{margin-left:auto;color:var(--muted);font-size:12.5px;white-space:nowrap;padding-left:10px;flex:0 1 auto;max-width:45%;overflow:hidden;text-overflow:ellipsis}
#fs-results li[aria-selected=true],#fs-results li:hover{background:var(--hover)}
.fs-noresult{color:var(--muted)}
#fs .fs-iconbtn{width:44px;height:44px;border-radius:10px;border:0;background:transparent;display:grid;place-items:center;cursor:pointer;flex:none;color:var(--ink)}
#fs .fs-iconbtn:hover{background:var(--hover)}
#fs .fs-iconbtn.fs-b{border:1px solid var(--line);font-size:20px;width:40px;height:40px}

/* Content */
/* Body: quick access sidebar + content */
.fs-body{display:flex;flex:1;align-items:stretch;min-width:0}
.fs-quick{flex:0 0 220px;background:var(--card);border-right:1px solid var(--line)}
.fs-qin{position:sticky;top:72px;display:flex;flex-direction:column;gap:4px;padding:24px 12px}
.fs-qlabel{padding:0 12px 8px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
#fs .fs-qitem{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:15px;font-weight:500}
#fs .fs-qitem svg{color:var(--slate);flex:none}
#fs .fs-qitem:hover{background:var(--hover)}
.fs-content{flex:1;min-width:0;display:flex;flex-direction:column}
#fs-main{padding:32px clamp(16px,3vw,40px) 40px;display:flex;flex-direction:column;gap:22px;max-width:1320px;width:100%;margin:0 auto;flex:1;outline:none}
.fs-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.fs-sub{margin:6px 0 0;color:var(--muted)}
.fs-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:22px 26px}
.fs-card-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
.fs-warn{border-color:#E7C3C8}
.fs-warn h2{margin-bottom:8px}
.fs-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:22px;align-items:start}
.fs-empty{margin:0;padding:14px 16px;border:1.5px dashed var(--line);border-radius:10px;color:var(--muted);font-size:15px}
.fs-loading{display:flex;align-items:center;gap:12px;padding:40px 0;color:var(--muted)}
.fs-spin{width:20px;height:20px;border-radius:50%;border:2.5px solid var(--line);border-top-color:var(--brand);animation:fs-spin .8s linear infinite}
@keyframes fs-spin{to{transform:rotate(360deg)}}
.fs-link{font-size:14px;font-weight:600}
#fs .fs-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:9px;border:1.5px solid var(--slate);background:var(--slate);color:#FFF;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}
#fs[data-theme=dark] .fs-btn{background:var(--accent,#2E4A55);border-color:var(--accent,#2E4A55);color:#FFF}
#fs .fs-btn-ghost{background:transparent;color:var(--slate)}
#fs[data-theme=dark] .fs-btn-ghost{background:transparent;color:var(--slate);border-color:#4A6670}
#fs .fs-btn-s{min-height:36px;padding:0 12px;font-size:13px}
#fs .fs-btn:disabled{opacity:.45;cursor:not-allowed}
.fs-chip{display:inline-block;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;white-space:nowrap}
.fs-chip-n{background:var(--hover);color:var(--ink2)}
a.fs-chip-also{text-decoration:none}a.fs-chip-also:hover{color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
.fs-chip-ok{background:#E3EFE9;color:#1E4A3B}.fs-chip-bad{background:#F5E3E5;color:#7A1F2B}
.fs-labels{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}

/* Stats */
.fs-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:16px}
#fs .fs-stat{display:flex;flex-direction:column;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;text-decoration:none;color:var(--ink)}
.fs-stat span{font-size:13px;color:var(--muted);font-weight:500}
.fs-stat b{font:600 22px/1.2 'FS Display',sans-serif}
.fs-stat b em{font-style:normal;color:var(--muted);font-size:17px}
.fs-stat small{font-size:13px;color:var(--muted)}

/* Event rows */
.fs-ev{display:grid;grid-template-columns:104px 64px minmax(0,1fr) 38px;align-items:center;gap:4px 14px;padding:12px 0;border-top:1px solid var(--line2)}
.fs-card-h+.fs-ev{border-top:0}
.fs-ev-t{font-size:14px;display:flex;flex-direction:column;line-height:1.35}
.fs-ev-t span{color:var(--muted)}
.fs-ev-m{min-width:0}
#fs .fs-ev-k{width:100%;box-sizing:border-box;text-align:center;overflow:hidden;text-overflow:ellipsis;padding:4px 6px;font-size:11.5px;letter-spacing:.02em}
.fs-ev-n{font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.fs-ev-s{display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;margin-top:3px;font-size:13px;color:var(--muted);min-width:0}
.fs-ev-s>span{white-space:nowrap}.fs-ev-s>.fs-ev-w{white-space:normal;align-items:flex-start}.fs-ev-w svg{margin-top:2px}
.fs-ev-s>*{min-width:0}
.fs-ev-w{display:inline-flex;align-items:center;gap:4px;overflow:hidden}.fs-ev-w span{overflow:hidden;text-overflow:ellipsis}
.fs-ev-w svg{flex:none;opacity:.8}
.fs-ev-who{overflow:hidden;text-overflow:ellipsis}
.fs-ev-on .fs-ev-w{color:#2D55B5;font-weight:600}
#fs[data-theme=dark] .fs-ev-on .fs-ev-w{color:#A9C1FF}
#fs .fs-ev-z{display:grid;place-items:center;width:38px;height:38px;border-radius:10px;border:1.5px solid var(--slate);color:var(--slate);text-decoration:none}
#fs .fs-ev-z:hover{background:var(--slate);color:var(--card)}

#fs .fs-ev.fs-att{grid-template-columns:104px minmax(0,1fr) auto}
.fs-att-a{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
#fs .fs-att-a .fs-btn-s{min-height:38px;gap:6px}

.fs-list{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;color:var(--ink2)}

/* Calendar */
.fs-calbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:14px}
.fs-range{flex:1 1 200px;font:600 19px 'FS Display',sans-serif}
.fs-seg{display:inline-flex;border:1px solid var(--slate);border-radius:9px;overflow:hidden}
#fs .fs-seg button{min-height:40px;padding:0 16px;border:0;background:var(--card);color:var(--slate);font-weight:600;font-size:14px;cursor:pointer}
#fs .fs-seg button[aria-pressed=true]{background:var(--slate);color:var(--card)}
.fs-seg-l{align-self:flex-start}
.fs-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
#fs .fs-fchip{min-height:40px;padding:0 16px;border-radius:999px;border:1.5px solid var(--c);background:var(--card);color:var(--c);font-weight:600;font-size:14px;cursor:pointer}
#fs .fs-fchip[aria-pressed=true]{background:var(--c);color:#FFF}
#fs[data-theme=dark] .fs-fchip{--c:#A8C8D4!important}
#fs[data-theme=dark] .fs-fchip[aria-pressed=true]{color:#121517}
.fs-scroll{overflow-x:auto;overflow-y:hidden}
.fs-wkwrap{display:grid;grid-template-columns:196px minmax(0,1fr);gap:14px;align-items:start}
.fs-wkwrap .fs-week{grid-template-columns:44px repeat(var(--n),minmax(78px,1fr));column-gap:4px;min-width:600px}
.fs-mini{position:sticky;top:84px;padding:10px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.fs-minih{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:6px}
.fs-minih b{font-size:13.5px;text-transform:capitalize}
#fs .fs-minih .fs-iconbtn{width:26px;height:26px;font-size:16px}
.fs-minig{display:grid;grid-template-columns:repeat(7,1fr);gap:1px}
.fs-miniw{font-size:10.5px;font-weight:700;color:var(--muted);text-align:center;padding:2px 0;text-transform:capitalize}
#fs .fs-minid{position:relative;height:26px;border:0;background:none;border-radius:7px;font:inherit;font-size:12px;color:var(--ink);cursor:pointer;padding:0}
#fs .fs-minid:hover{background:var(--line2)}
#fs .fs-minid.fs-out{color:var(--muted);opacity:.6}
#fs .fs-minid.fs-inwk{background:color-mix(in srgb,var(--slate) 14%,transparent);border-radius:0}
#fs .fs-minid.fs-today{background:var(--slate);color:#fff;font-weight:700;border-radius:7px}
.fs-minid i{position:absolute;left:50%;bottom:2px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--muted)}
.fs-minid i.fs-minix{background:#C62828}
.fs-minid.fs-today i{background:#fff}
@media (max-width:1100px){.fs-wkwrap{grid-template-columns:1fr}.fs-mini{display:none}}
.fs-week{display:grid;grid-template-columns:56px repeat(var(--n),minmax(120px,1fr));column-gap:6px;min-width:680px;padding-bottom:10px}
.fs-dh{text-align:center;padding:4px 0 8px;border-bottom:2px solid var(--slate)}
.fs-dh span{display:block;font-size:12px;font-weight:600;color:var(--muted)}
.fs-dh b{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;font:600 19px 'FS Display',sans-serif}
.fs-dh.fs-today b{background:var(--brand);color:#FFF}
.fs-hours{position:relative}.fs-hours span{position:absolute;right:6px;font-size:11px;line-height:1;color:var(--muted);transform:translateY(-50%)}
.fs-day{position:relative;background:repeating-linear-gradient(var(--line2) 0 1px,transparent 1px 44px),var(--card)}
.fs-day::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,var(--line2) 0 4px,transparent 4px 8px);-webkit-mask:repeating-linear-gradient(transparent 0 22px,#000 22px 23px,transparent 23px 44px);mask:repeating-linear-gradient(transparent 0 22px,#000 22px 23px,transparent 23px 44px)}
/* online classes: dashed outline and a camera, so they stand out from classes on campus */
#fs .fs-blk.fs-online,#fs .fs-mi.fs-online{border-style:dashed!important}
/* online classes: a small camera in the top-right corner of the box */
#fs .fs-blk.fs-online{padding-right:24px}
#fs .fs-blk-on{position:absolute;top:5px;right:5px;display:grid;place-items:center;width:17px;height:17px;border-radius:5px;background:currentColor}
#fs .fs-blk-on svg{width:12px;height:12px;color:var(--kb,#FFF);stroke:var(--kb,#FFF);stroke-width:2.2}
#fs.fs-min .fs-blk-on svg{color:var(--card);stroke:var(--card)}

#fs .fs-blk span svg,#fs .fs-mi svg{width:11px;height:11px;vertical-align:-1px;margin-right:3px;flex:none}
#fs .fs-mi.fs-online{border:1px dashed}
#fs .fs-mode{display:inline-flex;align-items:center;gap:4px;margin-left:8px;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:600;vertical-align:2px;white-space:nowrap}
#fs .fs-mode svg{width:13px;height:13px}
#fs .fs-mode-on{background:#E3ECFF;color:#2D55B5}
#fs .fs-mode-cp{background:var(--soft);color:var(--muted)}
#fs[data-theme=dark] .fs-mode-on{background:#1E2C4A;color:#A9C1FF}
#fs .fs-dialog > .fs-mode{margin:0 0 0 6px}
#fs .fs-modeleg{display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin:10px 0 14px;font-size:13px;color:var(--muted)}
#fs #fs-cal + .fs-modeleg{margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line2)}
#fs .fs-legi{display:inline-flex;align-items:center;gap:7px}
#fs .fs-legsw{display:inline-grid;place-items:center;width:30px;height:18px;border-radius:5px;border:1.5px solid var(--slate);background:var(--soft);color:var(--slate)}
#fs .fs-legsw svg{width:11px;height:11px}
#fs .fs-legsw.fs-online{border-style:dashed}
#fs .fs-simple .fs-leg-cp{background:#E3EDFA;border-color:#1F4E8C}
#fs .fs-simple .fs-leg-on{background:#FDEBD8;border-color:#9A4A0B;color:#9A4A0B}
#fs .fs-simple .fs-leg-my{background:#E2F3E8;border-color:#1E6B3A}
#fs .fs-simple .fs-leg-ex{background:#F5E3E5;border-color:#7A1F2B}
.fs-now{position:absolute;left:0;right:0;height:2px;background:var(--brand);z-index:3}
#fs .fs-blk{position:absolute;padding:4px 7px;border-radius:7px;border:1.5px solid;text-align:left;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;gap:1px}
#fs .fs-blk b{font-size:12px;line-height:1.25;font-weight:600}#fs .fs-blk span{font-size:11px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fs-month{display:grid;grid-template-columns:repeat(7,minmax(96px,1fr));border-top:1px solid var(--line);border-left:1px solid var(--line);min-width:700px}
.fs-mh{padding:8px;font-size:12px;font-weight:600;color:var(--muted);text-align:center;background:var(--soft);border-right:1px solid var(--line);border-bottom:1px solid var(--line)}
#fs .fs-mc{min-height:112px;padding:6px;border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--card);text-align:left;display:flex;flex-direction:column;gap:3px;cursor:pointer}
#fs .fs-mc.fs-out{background:var(--soft);color:var(--muted)}
.fs-mn{display:inline-grid;place-items:center;min-width:26px;height:26px;border-radius:13px;font-size:13px;font-weight:600;align-self:center;padding:0 7px;justify-self:center}
.fs-mn.fs-today{background:var(--brand);color:#FFF}
.fs-mi{display:block;padding:2px 6px;border-radius:5px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fs-more{font-size:11px;font-weight:600;color:var(--muted)}
.fs-agd{font-size:15px!important;margin:18px 0 2px!important;color:var(--muted)}
.fs-agd:first-child{margin-top:0!important}.fs-today-t{color:var(--brand)!important}
.fs-agi{cursor:pointer;border-radius:8px}.fs-agi:hover{background:var(--soft)}

/* Dialog */
.fs-pop{position:fixed;inset:0;background:rgba(10,15,20,.45);display:grid;place-items:center;padding:16px;z-index:60}
.fs-pop[hidden]{display:none}
.fs-dialog{position:relative;width:min(460px,100%);background:var(--card);border-radius:16px;padding:24px;display:flex;flex-direction:column;gap:10px;align-items:flex-start;box-shadow:0 24px 60px rgba(0,0,0,.3)}
/* My events: form and calendar bits */
#fs .fs-myform{width:min(520px,100%);align-items:stretch;max-height:calc(100vh - 40px);overflow:auto}
#fs .fs-myform h2{margin:0 0 4px}
#fs .fs-fl{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:600;color:var(--muted);min-width:0}
#fs .fs-fl input,#fs .fs-fl textarea{font:inherit;font-size:15px;font-weight:400;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:9px 12px;min-height:42px;width:100%;box-sizing:border-box}
#fs .fs-fl textarea{resize:vertical;min-height:72px}
#fs[data-theme=dark] .fs-fl input,#fs[data-theme=dark] .fs-fl textarea{color-scheme:dark}
#fs .fs-frow{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:10px}
#fs .fs-check{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink);cursor:pointer}
#fs .fs-check input{width:18px;height:18px;accent-color:var(--brand)}
#fs .fs-myform .fs-dlgact{margin-top:6px}
#fs .fs-prewrap{white-space:pre-wrap}
#fs .fs-newev{margin-left:4px}
#fs .fs-day[data-slot]{cursor:copy}
.fs-x{position:absolute;top:10px;right:10px}
.fs-big{margin:0;font-weight:600}
.fs-dialog dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:15px}
.fs-dialog dt{display:flex;align-items:center;gap:6px;color:var(--muted)}.fs-dialog dd{margin:0}

/* Tabs (years) */
.fs-tabs{display:flex;flex-wrap:wrap;gap:10px}
#fs .fs-tabs button{display:flex;flex-direction:column;align-items:flex-start;padding:8px 16px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);cursor:pointer;min-height:44px}
#fs .fs-tabs button small{color:var(--muted);font-size:12px}
#fs .fs-tabs button[aria-selected=true]{background:var(--slate);border-color:var(--slate);color:var(--card)}
#fs .fs-tabs button[aria-selected=true] small{color:inherit;opacity:.85}

/* Grades */
.fs-unit{padding:0;overflow:hidden}
.fs-unit summary{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:18px 24px;cursor:pointer;list-style:none;background:var(--soft)}
.fs-unit summary::-webkit-details-marker{display:none}
.fs-unit summary h2{flex:1 1 200px}
.fs-mod{padding:4px 24px 14px}
.fs-mod-h{display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:600;padding:12px 0 4px}
#fs .fs-mod-h>.fs-muted{white-space:nowrap;flex:none}
.fs-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 14px;padding:10px 0 10px 14px;border-bottom:1px solid var(--line2)}
.fs-row-r{display:flex;flex-wrap:wrap;align-items:center;gap:12px;justify-content:flex-end}
.fs-pill{display:inline-block;min-width:86px;text-align:center;font-weight:600;font-size:14px;padding:4px 10px;border-radius:999px;white-space:nowrap}
.fs-pill-ok{background:#E3EFE9;color:#1E4A3B}.fs-pill-bad{background:#F5E3E5;color:#7A1F2B}.fs-pill-n{background:var(--hover);color:var(--muted)}
#fs[data-theme=dark] .fs-pill-ok,#fs[data-theme=dark] .fs-chip-ok{background:#1E3429;color:#9FD4B8}
#fs[data-theme=dark] .fs-pill-bad,#fs[data-theme=dark] .fs-chip-bad{background:#3A2026;color:#F0AEB8}

/* Courses */
.fs-courses{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.fs-course{border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--soft)}
.fs-course-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.fs-hrs{display:flex;flex-wrap:wrap;gap:6px}
.fs-hrs span{font-size:12px;padding:3px 8px;border-radius:6px;background:var(--card);border:1px solid var(--line);color:var(--muted)}
.fs-hrs b{color:var(--ink)}
.fs-course-f{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-top:auto}
.fs-course-f>span:last-child{display:flex;gap:6px;flex-wrap:wrap}

/* Tables */
.fs-table{width:100%;border-collapse:collapse;font-size:14px}
.fs-table th{text-align:left;font-size:12px;color:var(--muted);font-weight:600;padding:8px;border-bottom:2px solid var(--line)}
.fs-table td{padding:10px 8px;border-bottom:1px solid var(--line2);vertical-align:top}

/* Documents */
.fs-filter input,.fs-field input,.fs-field select{width:100%;min-height:44px;padding:0 14px;border-radius:9px;border:1.5px solid var(--line);background:var(--card);font-size:16px}
.fs-filter{max-width:560px}
.fs-h3{margin:14px 0 6px!important;text-transform:capitalize}
.fs-doclist{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:4px 16px}
#fs .fs-doclist a{display:flex;gap:10px;align-items:center;min-height:44px;padding:4px 8px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:15px}
#fs .fs-doclist a:hover{background:var(--hover)}
.fs-doclist svg{flex:none;color:var(--slate)}
.fs-older{opacity:.75}

/* Forms */
.fs-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:14px}
.fs-field{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600}
.fs-form-f{grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap}
.fs-offers{display:grid;gap:12px}
.fs-offer{border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;align-items:flex-start}

/* Associations & quiz */
.fs-afilter{display:flex;flex-direction:column;gap:12px}
.fs-afilter input{max-width:560px;width:100%;min-height:44px;padding:0 14px;border-radius:9px;border:1.5px solid var(--line);background:var(--card);font-size:16px}
#fs .fs-achip{--c:var(--slate)}
.fs-count{margin:0 0 10px;color:var(--muted);font-size:14px}
.fs-agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:16px}
.fs-acard{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 18px 14px;display:flex;flex-direction:column;gap:8px}
.fs-acard-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.fs-acard-h>*{min-width:0}.fs-acard-h .fs-chip{flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;max-width:60%}
.fs-acard p{margin:0;font-size:15px;color:var(--ink2);flex:1}
.fs-acard-f{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px}
#fs .fs-src{font-size:13px;color:var(--muted)}
#fs .fs-follow{min-height:38px;padding:0 14px;border-radius:999px;border:1.5px solid var(--accent,#2E4A55);background:transparent;color:var(--slate);font-weight:600;font-size:14px;cursor:pointer}
#fs .fs-follow[aria-pressed=true]{background:var(--accent,#2E4A55);color:#FFF}
.fs-quiz{max-width:760px;display:flex;flex-direction:column;gap:16px}
.fs-qprog{display:flex;flex-direction:column;gap:8px;font-size:14px;color:var(--muted)}
.fs-qbar{height:8px;border-radius:99px;background:var(--hover);overflow:hidden}.fs-qbar i{display:block;height:100%;background:var(--brand);transition:width .25s}
#fs .fs-qq{font-size:24px;outline:none}
.fs-qopts{display:grid;gap:10px}
#fs .fs-qopt{min-height:52px;padding:10px 16px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);text-align:left;font-size:16px;font-weight:500;cursor:pointer}
#fs .fs-qopt:hover{border-color:var(--slate);background:var(--hover)}
#fs .fs-qres{font-size:clamp(28px,4vw,38px);color:var(--brand);outline:none}
#fs[data-theme=dark] .fs-qres{color:var(--slate)}
.fs-agrid-q .fs-acard{background:var(--soft)}
.fs-coath{margin:16px 0 2px;font-size:16px}
.fs-coats{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;margin-top:10px}
.fs-coat{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-size:13px;line-height:1.25;cursor:pointer;text-align:center}
.fs-coat svg{width:100%;max-width:120px;height:auto}
.fs-coat b{font-size:13px}
.fs-coat .fs-muted{font-size:12px}
.fs-coat:hover{background:var(--hover)}
.fs-coat[aria-checked=true]{border:2px solid var(--accent);padding:9px 7px;background:var(--soft)}
.fs-coat:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#fs-docs{display:flex;flex-direction:column;gap:22px}
#fs .fs-ddoch{margin:16px 0 6px;font-size:15px}
.fs-ddocs{list-style:none;margin:0;padding:0}
.fs-ddoc a{display:flex;gap:10px;align-items:flex-start;padding:8px 6px;border-radius:10px;color:var(--ink);text-decoration:none}
.fs-ddoc a:hover{background:var(--hover)}
.fs-ddoc svg{flex:none;margin-top:2px;color:var(--accent)}
.fs-ddoc b{display:block;font-weight:600}
.fs-ddoc small{display:block;color:var(--ink2);font-size:13px}
.fs-ddocard{margin-bottom:16px}
.fs-gpu{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.fs-gpulist{margin:10px 0;padding-left:20px}
.fs-gpuok{color:#17713a;font-weight:600}
[data-theme=dark] .fs-gpuok{color:#6fd39a}
.fs-acontact{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.fs-acontact a{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:5px 10px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font-size:13px;text-decoration:none;line-height:1.2}
.fs-acontact a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs-acontact a:hover{background:var(--hover)}
.fs-acontact a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fs-acontact .fs-muted{font-size:13px;align-self:center}
.fs-qmatch{height:6px;border-radius:999px;background:var(--line);overflow:hidden}
.fs-qmatch i{display:block;height:100%;background:var(--accent);border-radius:999px}
.fs-acard p.fs-qwhy{flex:0;font-size:13px;font-weight:600;color:var(--ink)}
@media (prefers-reduced-motion:reduce){.fs-qbar i{transition:none}}
/* Settings */
#fs .fs-switch{width:64px;height:36px;border-radius:999px;border:0;padding:4px;background:#C9D2D6;cursor:pointer;display:flex;flex:none}
#fs .fs-switch i{width:28px;height:28px;border-radius:50%;background:#FFF;transition:transform .15s}
#fs .fs-switch[aria-checked=true]{background:var(--brand)}#fs .fs-switch[aria-checked=true] i{transform:translateX(28px)}
#fs .fs-row:has(> .fs-switch){flex-wrap:nowrap}#fs .fs-row:has(> .fs-switch)>span{flex:1 1 0;min-width:0}
.fs-themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:14px}
#fs .fs-theme{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:10px 10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);cursor:pointer;text-align:left;color:var(--ink)}
#fs .fs-theme:hover{border-color:var(--muted)}
#fs .fs-theme[aria-checked=true]{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}
.fs-tprev{display:flex;flex-direction:column;height:96px;border-radius:8px;overflow:hidden;border:1px solid rgba(0,0,0,.08);margin-bottom:6px}
.fs-tbar{height:26px;display:flex;align-items:center;gap:5px;padding:0 8px}.fs-tbar i{width:22px;height:6px;border-radius:3px;background:rgba(255,255,255,.75)}.fs-tbar i:first-child{width:12px;height:12px;border-radius:50%;background:#FFF}
.fs-tbody{flex:1;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:10px}
.fs-tcard{flex:1;height:100%;border-radius:5px;background:#FFF;border:1px solid rgba(0,0,0,.06)}
.fs-tbtn{width:44px;height:16px;border-radius:4px}
.fs-tname{font:600 16px 'FS Display',sans-serif}

/* Narrow screens */
.fs-scrim{display:none}
@media (max-width:1500px){.fs-hide-s{display:none!important}}
@media (max-width:1340px){#fs .fs-mbtn{padding:0 8px;font-size:14px;gap:3px}#fs .fs-checkin{padding:0 12px}#fs .fs-checkin span{display:none}#fs .fs-avatar{margin-right:4px}}
@media (max-width:1150px){.fs-quick{display:none}
  .fs-menus{display:none}
  #fs .fs-only-m{display:grid}
  .fs-bar{gap:2px}
}

@media (prefers-reduced-motion:reduce){.fs-drawer,#fs .fs-switch i{transition:none}.fs-spin{animation-duration:3s}}

#fs .fs-nbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px}
#fs .fs-aibar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:0 0 16px;font-size:14px}
/* inside the page column the flex gap already spaces blocks: no extra bottom margins */
#fs-main>.fs-aibar,#fs-main>div>.fs-nbar:only-child,#fs-main>.fs-nbar,#fs .fs-afilter>.fs-chips:last-child{margin-bottom:0}
#fs-main>div>p.fs-muted:first-child{margin-top:0}
#fs .fs-nbar>.fs-muted{line-height:1.4}
#fs .fs-aibar:empty{display:none}
#fs .fs-aibar>span:first-child{display:inline-flex;align-items:center;gap:8px;flex:1;min-width:220px}
#fs .fs-prog{flex:1;min-width:140px;height:8px;border-radius:99px;background:var(--line);overflow:hidden}
#fs .fs-prog i{display:block;height:100%;background:var(--accent);transition:width .3s}
#fs .fs-ntiny{font-size:12px;flex-basis:100%}
#fs .fs-nerr{color:#B3261E}
#fs .fs-signin{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
/* ---------- Settings pickers: even, roomy swatches and clear headings ---------- */
#fs .fs-banners{grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:10px;margin:10px 0 4px}
#fs .fs-bannerb{min-width:0;min-height:48px;padding:8px 12px;font-size:14px;line-height:1.25;gap:10px}
#fs .fs-bannerb[aria-checked=true]{padding:7px 11px}
#fs .fs-bannerb > span:last-child{min-width:0;overflow-wrap:anywhere}
#fs .fs-bcustom span{font-size:14px}
#fs .fs-coath{margin:26px 0 10px;font-size:16px;line-height:1.3}
#fs .fs-walls{grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:12px;margin:0 0 4px}
/* Mallow Run (easter egg) */
#fs .fs-egg{width:34px;height:34px;flex:none;border:0;padding:0;margin:0;background:transparent;opacity:0;cursor:default;align-self:center}
.fs-run{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,14,18,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.fs-run-box{width:min(860px,100%);background:var(--card,#FFF);color:var(--ink,#1E2A30);border:1px solid var(--line,#DDE2DF);border-radius:16px;padding:14px 18px 12px;box-shadow:0 24px 60px rgba(0,0,0,.3);outline:none;font-family:"FS Inter",Inter,system-ui,sans-serif}
#fs.fs-wall .fs-run-box{background:var(--bg,#F4F5F3)}
.fs-run-h{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px;font:700 18px "FS Display","FS Inter",Inter,sans-serif}
.fs-run-x{width:34px;height:34px;border-radius:50%;border:1px solid var(--line,#DDE2DF);background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer}
.fs-run-box:focus,.fs-run-box:focus-visible,#fs .fs-run-box:focus-visible{outline:none!important}
.fs-run-x:hover{background:var(--hover,#EEF1EF)}
.fs-run-c{display:block;width:100%;height:auto;aspect-ratio:800/260;border-radius:10px;touch-action:none;cursor:pointer}
.fs-run-help{margin:10px 0 0;font-size:13px;color:var(--muted,#6B7A80);text-align:center}
#fs .fs-packbar{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;margin:10px 0 4px;padding:12px 14px;border:1px dashed var(--line);border-radius:12px}
#fs .fs-packbar>.fs-muted{flex:1 1 260px;min-width:0;font-size:14px}
#fs .fs-packbtns{display:flex;flex-wrap:wrap;gap:8px}
#fs .fs-btn.fs-btn-warn{background:#B3261E!important;color:#FFF!important;border-color:#B3261E!important}
#fs .fs-wallb{min-width:0;line-height:1.25}
#fs .fs-wallb > span:last-child{padding:0 2px 2px;overflow-wrap:anywhere}
#fs .fs-seg{margin:0 0 4px;flex-wrap:wrap}
#fs .fs-seg + .fs-muted{margin-top:10px}
#fs[data-theme=dark] .fs-seg button[aria-pressed=true]{color:#0B1519!important}
#fs .fs-themes{gap:14px;margin-bottom:4px}
#fs .fs-floorprev{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
#fs .fs-floorleg{margin:4px 0 0}
#fs .fs-bprow{display:flex;align-items:center;gap:12px;width:100%;font-size:13px}
#fs .fs-bprow>b{width:92px;flex:none}
#fs .fs-bpsw{display:flex;gap:4px;flex-wrap:wrap}
#fs .fs-floorprev .fs-bpsw span{display:grid;place-items:center;min-width:34px;height:26px;padding:0 6px;border-radius:7px;font-size:12px;font-weight:700}
#fs .fs-legsw.fs-legb{border-width:1.5px}
#fs .fs-floorleg span{padding:3px 9px!important;font-size:12px!important}
#fs .fs-floorprev span{padding:6px 12px;border-radius:8px;font-size:13px;font-weight:600}
#fs .fs-footr{display:inline-flex;gap:18px;flex-wrap:wrap}
/* ---------- Flags ---------- */
#fs .fs-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#fs .fs-flagb{gap:6px}
#fs .fs-flagb.on{color:#B5650D;border-color:#E0A458}
#fs .fs-flagb-s{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid transparent;background:transparent;color:var(--muted);cursor:pointer;transition:background .15s,color .15s}
#fs .fs-flagb-s:hover{background:var(--hover);color:var(--ink)}
#fs .fs-flagb-s.on{color:#C47410}
#fs .fs-flagb-s:focus-visible{outline:2px solid var(--accent,var(--slate));outline-offset:2px}
#fs .fs-hnews li .fs-flagb-s{opacity:.55}
#fs .fs-hnews li:hover .fs-flagb-s,#fs .fs-hnews li .fs-flagb-s:focus-visible,#fs .fs-hnews li .fs-flagb-s.on{opacity:1}
#fs .fs-flagged{border-left:4px solid #E0A458;margin-bottom:18px}
#fs .fs-flagged .fs-card-h h2{display:flex;align-items:center;gap:8px}
#fs .fs-flagged .fs-card-h h2 svg{color:#C47410}
#fs .fs-flagged .fs-card-h .fs-muted{font-size:13px}
#fs .fs-chip-flag{display:inline-flex;align-items:center;gap:4px;background:rgba(224,164,88,.18);color:#9A5A0B}
#fs[data-theme=dark] .fs-chip-flag{color:#F0B86A}
#fs[data-theme=dark] .fs-flagb.on,#fs[data-theme=dark] .fs-flagb-s.on,#fs[data-theme=dark] .fs-flagged .fs-card-h h2 svg{color:#F0B86A}
/* ---------- Portal grids on skinned pages ----------
   Old pages (profile…) use Bootstrap 2's row-fluid/spanN floats with fixed percentages: inside the new layout the
   narrow columns overflow (photo column). Make them wrap instead, each with a sensible minimum width. Hidden parts
   (.hide, or display:none set by the portal's scripts) stay hidden: no !important on display. */
#fs .fs-skinned .row-fluid:not(.hide){display:flex;flex-wrap:wrap;align-items:flex-start;gap:20px 24px;width:100%!important;margin-left:0!important}
#fs .fs-skinned .row-fluid::before,#fs .fs-skinned .row-fluid::after{display:none!important}
#fs .fs-skinned .row-fluid > [class*="span"]{float:none!important;margin-left:0!important;min-width:0;box-sizing:border-box;width:auto!important;flex:1 1 320px}
#fs .fs-skinned .row-fluid > .span1,#fs .fs-skinned .row-fluid > .span2{flex:0 0 auto;max-width:180px}
#fs .fs-skinned .row-fluid > .span3{flex:1 1 200px}
#fs .fs-skinned .row-fluid > .span4{flex:1 1 240px}
#fs .fs-skinned .row-fluid > .span7,#fs .fs-skinned .row-fluid > .span8,#fs .fs-skinned .row-fluid > .span9{flex:2 1 420px}
#fs .fs-skinned .row-fluid > .span10,#fs .fs-skinned .row-fluid > .span11{flex:3 1 520px}
#fs .fs-skinned .row-fluid > .span12{flex:1 1 100%}
#fs .fs-skinned .row-fluid > [class*="span"]:empty{display:none}
#fs .fs-skinned [class*="span"] > .social-box.span12,#fs .fs-skinned .social-box.span12{width:auto!important;float:none!important;margin-left:0!important}
#fs .fs-skinned .img-polaroid,#fs .fs-skinned img.avatar{max-width:100%;height:auto;border-radius:10px!important;display:block}
#fs .fs-skinned .btn-block{display:flex!important;align-items:center;justify-content:center;gap:6px;width:100%!important;margin-top:8px;white-space:nowrap}
#fs .fs-skinned address{font-style:normal;line-height:1.7;margin-bottom:10px;padding-left:calc(1.57em + 6px)}
#fs .fs-skinned .advanced-tab .nav-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px!important;float:none!important;width:auto!important}
#fs .fs-skinned .advanced-tab .tab-content{float:none!important;width:auto!important;margin:0!important}
#fs .fs-skinned table{width:100%}
#fs .fs-skinned .fs-tscroll{max-width:100%;overflow-x:auto;overflow-y:visible;-webkit-overflow-scrolling:touch}
#fs .fs-skinned .fs-tscroll>table{margin-bottom:0}
#fs .fs-skinned table .fs-nw{white-space:nowrap}
#fs .fs-skinned table td a[href^="http"]{white-space:nowrap}
/* a half-width column whose table doesn't fit takes the whole row */
#fs .fs-skinned .row>.fs-colfull,#fs .fs-skinned .row-fluid>.fs-colfull{flex:0 0 100%!important;max-width:100%!important;width:100%!important;float:none!important}
#fs .fs-skinned .row:has(>.fs-colfull),#fs .fs-skinned .row-fluid:has(>.fs-colfull){flex-wrap:wrap!important}
#fs .fs-skinned table td .btn,#fs .fs-skinned table td button{white-space:nowrap}
/* buttons and file pickers inside table cells (language tests → certificate) keep their full width instead of being squeezed to a sliver */
#fs .fs-skinned table td .btn,#fs .fs-skinned table td button,#fs .fs-skinned table td input[type=submit],#fs .fs-skinned table td input[type=button]{width:auto!important;min-width:max-content!important;max-width:none!important;overflow:visible!important;flex:none!important}
#fs .fs-skinned table td input[type=file]{width:240px!important;min-width:0!important;max-width:240px!important;font-size:12.5px}
#fs .fs-skinned table td:has(input[type=file]){min-width:250px}
#fs .fs-skinned .social-box > .body{overflow-x:auto}
/* boxes with an edit button (profile → Address & contact): the button sits in the title row, not on its own line */
#fs .fs-skinned .social-box{position:relative}
#fs .fs-skinned .social-box > .modif_btn{position:absolute;top:12px;right:16px;float:none!important;margin:0!important;z-index:1}
#fs .fs-skinned .social-box:has(> .modif_btn) > header{padding-right:220px!important;min-height:52px!important}
#fs .fs-skinned address abbr{text-decoration:none!important;border:0!important;cursor:default}
#fs .fs-skinned address [class*="icon-"]{display:inline-block;width:1.3em;text-align:center;margin-right:6px;margin-left:calc(-1.57em - 6px);opacity:.7}
/* Bootstrap 4 pages: columns never get squeezed below a readable width; the grid repair in app.js fixes misnested markup */
#fs .fs-skinned .row > [class*="col-"]{min-width:min(100%,260px)}
#fs .fs-skinned .card-title::after{content:"";display:table;clear:both}
#fs .fs-skinned .card-block > h4.card-title{margin:0 0 10px!important}
#fs .fs-skinned .card-block > div.card-title{margin:0 0 14px!important}
#fs .fs-skinned div.card-title:has(> .pull-right){display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#fs .fs-skinned div.card-title:has(> .pull-right)::after{content:none}
#fs .fs-skinned div.card-title > .pull-right{order:2;float:none!important;margin:0 0 0 auto!important}
#fs .fs-skinned div.card-title > h4{margin:0!important;flex:1 1 0;min-width:120px}
/* ---------- Wallpaper layer + settings spacing ---------- */
#fs.fs-wall{background:transparent!important;isolation:isolate}
#fs.fs-wall::before{content:"";position:fixed;inset:0;z-index:-1;background:var(--fs-wall);pointer-events:none}
#fs .fs-setgroup{align-self:flex-start}
#fs-main > details.fs-set{margin-bottom:0}
#fs-main:has(> details.fs-set){gap:12px}
#fs-main > .fs-setgroup{margin:18px 0 0}
/* glass backing behind skinned portal pages (wallpaper on): give it real breathing room */
#fs.fs-wall #fs-main > .fs-skinned{padding:22px 26px 26px!important;box-sizing:border-box!important}
/* ---------- Tutoring (/tutoring): calendar + sessions side by side, readable empty states ---------- */
#fs .fs-tut .panel .row.ml-25{display:grid!important;grid-template-columns:minmax(280px,320px) minmax(0,1fr);gap:28px;margin:8px 22px 24px!important;align-items:start}
#fs .fs-tut .row.ml-25 > .ml-50{margin:0!important;padding:0!important;width:auto!important;max-width:none!important;flex:none!important;overflow-x:auto}
@media (max-width:980px){#fs .fs-tut .panel .row.ml-25{grid-template-columns:1fr}}
#fs .fs-tut #container_calendar{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px 14px 10px;width:auto!important}
#fs .fs-tut #container_calendar > .d-flex{display:flex!important;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}
#fs .fs-tut #previous,#fs .fs-tut #next{width:36px;height:36px;border-radius:50%!important;border:1px solid var(--line)!important;background:var(--card)!important;color:var(--ink)!important;display:inline-grid;place-items:center;padding:0!important;cursor:pointer;box-shadow:none!important;transition:background .15s}
#fs .fs-tut #previous:hover,#fs .fs-tut #next:hover{background:var(--hover,var(--soft))!important}
#fs .fs-tut #previous:focus-visible,#fs .fs-tut #next:focus-visible{outline:2px solid var(--slate);outline-offset:2px}
#fs .fs-tut #previous i,#fs .fs-tut #next i{display:none!important}
#fs .fs-tut #previous::before,#fs .fs-tut #next::before{content:'';width:9px;height:9px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateX(2px) rotate(45deg)}
#fs .fs-tut #next::before{transform:translateX(-2px) rotate(-135deg)}
#fs .fs-tut #monthAndYear{font-weight:600;font-size:16px;color:var(--ink)!important;text-transform:capitalize}
#fs .fs-tut #calendar{width:100%!important;height:auto!important;border-collapse:separate!important;border-spacing:2px 4px!important;table-layout:fixed;margin:0!important;background:transparent!important}
#fs .fs-tut #calendar th{font-size:12px!important;font-weight:600!important;color:var(--muted)!important;padding:4px 0!important;text-align:center!important;background:transparent!important;border:0!important}
#fs .fs-tut #calendar td{padding:0!important;height:40px;text-align:center!important;vertical-align:middle;border:0!important;background:transparent!important;color:var(--ink)!important;box-shadow:none!important}
#fs .fs-tut #calendar td.date-picker{cursor:pointer;border-radius:0!important}
#fs .fs-tut #calendar td.date-picker span{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:50%;font-size:14px;font-weight:500;transition:background .15s,color .15s}
#fs .fs-tut #calendar td.date-picker:hover span{background:var(--hover,var(--card))}
#fs .fs-tut #calendar td.date-picker.current span{box-shadow:inset 0 0 0 2px var(--slate);font-weight:700}
#fs .fs-tut #calendar td.fs-tavail span{background:rgba(46,158,91,.16);box-shadow:inset 0 0 0 2px #2E9E5B;color:var(--ink);font-weight:700}
#fs .fs-tut #calendar td.date-picker.selected span{background:var(--slate)!important;color:var(--card)!important;box-shadow:none}
#fs .fs-tut #calendar td.date-picker.selected.fs-tavail span{box-shadow:0 0 0 2px #2E9E5B}
#fs .fs-tut .fs-tlegend{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 4px 2px;font-size:12px;color:var(--muted)}
#fs .fs-tut .fs-tlegend i{display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:-2px;margin-right:6px}
#fs .fs-tut .fs-tlegend .a{background:rgba(46,158,91,.16);box-shadow:inset 0 0 0 2px #2E9E5B}
#fs .fs-tut .fs-tlegend .t{box-shadow:inset 0 0 0 2px var(--slate)}
#fs .fs-tut .fs-tlegend .s{background:var(--slate)}
#fs .fs-tut table.table:not(:has(tbody tr)) thead{display:none}
#fs .fs-tut table.table:has(tbody tr) + .fs-tempty{display:none}
#fs .fs-tut .fs-tempty{margin:0;padding:18px 20px;border:1px dashed var(--line);border-radius:12px;color:var(--muted);font-size:14px;text-align:center}
#fs .fs-tut .panel-heading + .panel-body{padding-top:10px!important}
#fs .fs-tut .panel-body > p.mx-10{margin-left:0!important;margin-right:0!important}
#fs .fs-tut .panel-body > p.mx-10:last-child{margin-bottom:0!important}

#fs .fs-nlist{display:flex;flex-direction:column;gap:14px}
#fs .fs-npost{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
#fs .fs-npost.fs-nann{border-left:4px solid var(--accent)}
#fs .fs-npost h3{margin:8px 0 6px;font-size:17px;line-height:1.35}
#fs .fs-nmeta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px}
#fs .fs-chip-a{background:var(--accent);color:#fff}
#fs .fs-nsum p{margin:0 0 6px;color:var(--ink2);font-size:15px;line-height:1.55}
#fs .fs-nbadge{display:inline-block;font-size:11.5px;font-weight:600;letter-spacing:.02em;padding:2px 8px;border-radius:99px;border:1px solid var(--line);color:var(--ink2);cursor:help}
#fs .fs-nb-ai{border-color:var(--accent);color:var(--accent)}
#fs .fs-nnote{display:block;font-size:12.5px;margin-top:4px}
#fs .fs-nfoot{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:10px}
#fs .fs-nfoot .fs-src{margin-left:auto}
#fs .fs-btn-s{padding:6px 12px;font-size:13px;min-height:0}
#fs .fs-norig{margin-top:12px;padding:12px 14px;background:var(--soft);border-radius:10px;font-size:14px;max-height:420px;overflow:auto}
#fs .fs-norig p{margin:0 0 8px;white-space:normal;overflow-wrap:anywhere}
#fs .fs-norig h4{margin:12px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink2)}
#fs .fs-aimodels{margin:12px 0}
#fs .fs-nsum .fs-spin{width:14px;height:14px;vertical-align:-2px}

#fs .fs-toast{position:fixed;right:20px;bottom:20px;z-index:60;width:min(400px,calc(100vw - 32px));background:var(--card);color:var(--ink);border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.18);padding:14px 40px 12px 16px;font-size:14px}
#fs .fs-toast[hidden]{display:none}
#fs .fs-toast b{display:inline-flex;align-items:center;gap:8px;font-size:15px}
#fs .fs-toast p{margin:6px 0 0;line-height:1.45}
#fs .fs-toast .fs-prog{display:block;margin-top:10px}
#fs .fs-toast a{color:inherit}
#fs .fs-tclose{position:absolute;top:8px;right:8px;width:30px;height:30px;display:grid;place-items:center;border:0;background:none;border-radius:8px;color:var(--muted);cursor:pointer}
#fs .fs-tclose:hover{background:var(--hover)}
#fs .fs-linkbtn{border:0;background:none;padding:4px 0;color:var(--ink2);text-decoration:underline;cursor:pointer;font:inherit;font-size:14px}
#fs .fs-npast{opacity:.75}


#fs .fs-grid1{grid-template-columns:1fr}
#fs .fs-hnews{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
#fs .fs-hnews li+li{border-top:1px solid var(--line)}
#fs .fs-hnews a{display:flex;flex-direction:column;gap:2px;padding:10px 6px;border-radius:8px;color:inherit;text-decoration:none}
#fs .fs-hnews a:hover{background:var(--hover)}
#fs .fs-hnews span{color:var(--ink2);font-size:14px}
#fs .fs-hnews small{color:var(--muted);font-size:12.5px}

#fs .fs-caladd{display:inline-flex;align-items:center;gap:10px}
#fs .fs-caladd .fs-btn{gap:6px}
#fs .fs-evwhen{display:inline-flex;align-items:center;gap:5px;font-size:13px}
#fs .fs-chip-f{background:var(--soft);color:var(--ink);border:1px solid var(--line)}
#fs .fs-dlgact{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:6px}
#fs .fs-hnews li{display:flex;align-items:center;gap:12px}
#fs .fs-hnews li>a{flex:1;min-width:0}
/* compact home entries: title, details, summary in a drop-down */
#fs .fs-card.fs-hn-focus .fs-hnews>li:not(.fs-hn-open),#fs .fs-card.fs-hn-focus .fs-ddoch,#fs .fs-card.fs-hn-focus .fs-ddocs,#fs .fs-card.fs-hn-focus .fs-wmore{display:none!important}
#fs .fs-card.fs-hn-focus .fs-hnews{display:flex}
#fs .fs-ev-rooms{display:inline;min-width:0}#fs .fs-ev-rooms summary{cursor:pointer;display:inline;list-style:none;text-decoration:underline dotted;text-underline-offset:3px}#fs .fs-ev-rooms summary::-webkit-details-marker{display:none}#fs .fs-ev-rooms[open] summary{display:block;margin-bottom:2px}
#fs .fs-gymbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 16px;padding:12px 16px;border-radius:12px;background:var(--card);border:1px solid var(--line);color:var(--ink);font-size:14.5px}
#fs .fs-gymbar svg{flex:none;color:var(--slate)}
#fs .fs-gymst{margin-left:auto;padding:3px 10px;border-radius:999px;font-size:12.5px;font-weight:700;background:var(--soft);color:var(--muted)}
#fs .fs-gymst.on{background:#E3F3E8;color:#1E6B3A}
#fs[data-theme=dark] .fs-gymst.on{background:#163A25;color:#A8E2BD}
#fs .fs-hnews li.fs-hn{align-items:flex-start;gap:4px;padding:8px 0}
#fs .fs-hn-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding:0 4px}
#fs .fs-hnews a.fs-hn-t{display:block;padding:0;border-radius:4px;font-weight:600;font-size:14.5px;line-height:1.35;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fs .fs-hnews a.fs-hn-t:hover{background:none;text-decoration:underline}
#fs .fs-hn-b>small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fs .fs-hn-sum{margin:6px 0 2px;font-size:13.5px;line-height:1.5;color:var(--ink2)}
#fs .fs-hn-tog{flex:none;width:30px;height:30px;border:0;background:transparent;border-radius:8px;display:grid;place-items:center;color:var(--muted);cursor:pointer}
#fs .fs-hn-tog:hover{background:var(--hover);color:var(--ink)}
#fs .fs-hn-tog svg{transition:transform .15s}
#fs .fs-hn-tog[aria-expanded=true] svg{transform:rotate(180deg)}
#fs .fs-hn .fs-caladd-c,#fs .fs-hn .fs-flagb-s{flex:none;align-self:flex-start}
#fs .fs-blk-ty{font-style:normal;font-weight:700;font-size:10px;letter-spacing:.02em;padding:0 4px;margin-right:4px;border:1px solid currentColor;border-radius:4px;line-height:14px;display:inline-block}
#fs .fs-mi-ty{font-style:normal;font-weight:700}
#fs .fs-caladd-c{flex:none}


#fs .fs-h2{font-family:'FS Display',sans-serif;font-size:20px;margin:26px 0 12px}
#fs .fs-recep{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:20px}
#fs .fs-recep-addr{display:inline-flex;align-items:flex-start;gap:6px;font-size:17px;font-weight:600;color:var(--ink)}
#fs .fs-recep-addr svg{margin-top:3px;flex:none}
@media (max-width:1100px){#fs .fs-recep{grid-template-columns:1fr 1fr}}
#fs .fs-recep>div{display:flex;flex-direction:column;gap:6px}
#fs .fs-recep-phone{display:inline-flex;align-items:center;gap:10px;font-family:'FS Display',sans-serif;font-size:26px;font-weight:700;color:var(--ink);text-decoration:none}
#fs .fs-cmeta{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:14px}
#fs .fs-cmeta li{display:flex;align-items:flex-start;gap:8px;color:var(--ink2)}
#fs .fs-cmeta svg{flex:none;margin-top:2px;color:var(--muted)}
#fs .fs-cmeta a{color:var(--ink);overflow-wrap:anywhere}
#fs .fs-cnote{font-size:13px;margin:0}
#fs .fs-ccard{flex:none}
#fs .fs-camps{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
#fs .fs-camp{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;color:var(--ink);text-decoration:none}
#fs .fs-camp:hover{background:var(--hover)}
#fs .fs-camp span{flex:1;display:flex;flex-direction:column;gap:2px}
#fs .fs-camp small{color:var(--muted);font-size:13px}


#fs .fs-dd:last-child .fs-ddmenu{min-width:320px;left:auto;right:0}

#fs .fs-rf{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 16px;padding:14px 16px;border-bottom:1px solid var(--line);background:var(--soft)}
#fs .fs-rf-title{display:flex;align-items:center;gap:8px;flex-basis:100%;font-size:15px}
#fs .fs-rf label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:600;color:var(--ink2)}
#fs .fs-rf select,#fs .fs-rf input[type=number]{font:inherit;font-size:14px;font-weight:500;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:9px;padding:7px 10px;min-width:110px}
#fs .fs-rf input[type=number]{width:90px;min-width:0}
#fs .fs-rf label.fs-rf-only{flex-direction:row;align-items:center;gap:8px;font-weight:500;color:var(--ink);padding-bottom:8px}
#fs .fs-rf-res{flex-basis:100%;font-size:14px}
#fs .fs-rf-res p{margin:2px 0 8px}
#fs .fs-rf-list{display:flex;flex-wrap:wrap;gap:8px;max-height:168px;overflow:auto}
#fs .fs-rf-room{display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;border:1px solid color-mix(in srgb,#2E8B6A 45%,var(--line));background:color-mix(in srgb,#2E8B6A 10%,var(--card));color:var(--ink);border-radius:10px;padding:7px 11px;font:inherit;font-size:13px;cursor:pointer}
#fs .fs-rf-room:hover{background:color-mix(in srgb,#2E8B6A 20%,var(--card))}
#fs .fs-rf-room small{color:var(--muted);font-size:12px}
#fs .fs-rt-band{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--accent) 10%,transparent);border-left:2px dashed color-mix(in srgb,var(--accent) 60%,transparent);border-right:2px dashed color-mix(in srgb,var(--accent) 60%,transparent);pointer-events:none;z-index:0}
#fs .fs-rt-free .fs-rt-band{background:color-mix(in srgb,#2E8B6A 18%,transparent);border-color:#2E8B6A}
#fs .fs-rt-free .fs-rt-room{box-shadow:inset 4px 0 0 #2E8B6A}
#fs .fs-rt-dim .fs-rt-room,#fs .fs-rt-dim .fs-rt-room a,#fs .fs-rt-dim .fs-rt-room small{color:var(--muted)!important}
#fs .fs-rt-flash{animation:fsflash 1.6s ease}
@keyframes fsflash{0%,60%{background:color-mix(in srgb,#2E8B6A 25%,transparent)}100%{background:transparent}}
#fs .fs-rt-slot{z-index:1}

.fs-qsep{height:1px;background:var(--line);margin:8px 12px}
.fs-qmine{position:relative;display:flex;align-items:center}
.fs-qmine .fs-qitem{flex:1;padding-right:34px}
#fs .fs-qdel{position:absolute;right:6px;width:26px;height:26px;display:grid;place-items:center;border:0;border-radius:7px;background:none;color:var(--muted);cursor:pointer;opacity:0}
.fs-qmine:hover .fs-qdel,#fs .fs-qdel:focus-visible{opacity:1}
#fs .fs-qdel:hover{background:var(--hover);color:var(--ink)}
#fs .fs-qadd{display:flex;align-items:center;gap:12px;margin-top:6px;padding:10px 12px;border:1px dashed var(--line);border-radius:10px;background:none;color:var(--ink2);font:inherit;font-size:14px;cursor:pointer;text-align:left}
#fs .fs-qadd:hover{background:var(--hover);color:var(--ink)}
#fs .fs-qform{display:flex;flex-direction:column;gap:8px;margin-top:6px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--soft)}
#fs .fs-qform[hidden]{display:none}
#fs .fs-qform-s{margin-top:16px;padding:16px;gap:10px}
#fs .fs-qform-s h3{margin:0;font-size:16px}
#fs .fs-qrow{display:grid;grid-template-columns:minmax(140px,1fr) minmax(200px,2fr) auto;gap:10px;align-items:end}
#fs .fs-qform-s label{font-size:13px}
#fs .fs-qform-s input{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:15px}
#fs .fs-qrow-pick{grid-template-columns:minmax(220px,1fr) auto}
#fs .fs-qrow[hidden]{display:none}
#fs .fs-qform-s select{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);font:inherit;font-size:15px}
#fs .fs-qform-s .fs-qrow + .fs-qrow{margin-top:2px}

#fs .fs-qform label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:600;color:var(--ink2)}
#fs .fs-qform input{font:inherit;font-size:13.5px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);width:100%}
#fs .fs-qbtns{display:flex;gap:8px}
#fs .fs-qerr{margin:0;font-size:12px;color:#B3261E}
#fs .fs-qform .fs-linkbtn{align-self:flex-start;font-size:13px}
#fs .fs-qlist{list-style:none;margin:0;padding:0}
#fs .fs-qlist li{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--line)}
#fs .fs-qlist li:first-child{border-top:0}
#fs .fs-qlist li>span:first-child{display:flex;flex-direction:column;min-width:0}
#fs .fs-qlist small{color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#fs .fs-qlist-b{display:flex;gap:4px;flex:none}

/* ---- wallpaper + glass ---- */
#fs.fs-wall{--glass-a:.74;--glass-b:18px}
#fs.fs-wall[data-glass=light]{--glass-a:.6;--glass-b:8px}
#fs.fs-wall[data-glass=strong]{--glass-a:.68;--glass-b:34px}
#fs.fs-wall{--card:rgba(255,255,255,var(--glass-a))!important;--soft:rgba(255,255,255,.45)!important;--line:rgba(255,255,255,.6)!important;--line2:rgba(255,255,255,.45)!important;--hover:rgba(255,255,255,.55)!important;--bg:transparent!important}
#fs.fs-wall[data-theme=dark]{--card:rgba(24,29,33,var(--glass-a))!important;--soft:rgba(40,48,54,.5)!important;--line:rgba(255,255,255,.14)!important;--line2:rgba(255,255,255,.1)!important;--hover:rgba(255,255,255,.08)!important}
/* dialogs stay readable over a wallpaper: almost solid, the wallpaper only a hint behind */
#fs.fs-wall .fs-dialog{background:rgba(255,255,255,.97)!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
#fs.fs-wall[data-theme=dark] .fs-dialog{background:rgba(24,29,33,.97)!important}
/* menus open over the page's text: almost opaque, so what's behind can't be read through them */
#fs.fs-wall .fs-dd .fs-ddmenu{background:rgba(255,255,255,.97)!important;border-color:rgba(0,0,0,.08)!important;box-shadow:0 14px 36px rgba(20,35,45,.24)}
#fs.fs-wall[data-theme=dark] .fs-dd .fs-ddmenu{background:rgba(24,29,33,.97)!important;border-color:rgba(255,255,255,.12)!important;box-shadow:0 14px 36px rgba(0,0,0,.5)}
#fs.fs-wall .fs-pop{background:rgba(10,15,20,.6)}
#fs.fs-wall .fs-card,#fs.fs-wall .fs-stat,#fs.fs-wall .fs-quick,#fs.fs-wall .fs-ddmenu,#fs.fs-wall .fs-toast,#fs.fs-wall .fs-drawer,#fs.fs-wall .fs-head,#fs.fs-wall .fs-afilter,#fs.fs-wall .fs-nbar,#fs.fs-wall .fs-aibar,#fs.fs-wall .fs-setgroup,#fs.fs-wall .fs-tabbar,#fs.fs-wall .fs-foot,#fs.fs-wall .fs-skinned{-webkit-backdrop-filter:blur(var(--glass-b)) saturate(1.4);backdrop-filter:blur(var(--glass-b)) saturate(1.4)}
#fs.fs-wall .fs-card,#fs.fs-wall .fs-stat{box-shadow:0 10px 30px rgba(0,0,0,.08)}
#fs.fs-wall .fs-quick{background:var(--card);border-right-color:var(--line)}
#fs.fs-wall .fs-head,#fs.fs-wall .fs-afilter,#fs.fs-wall .fs-nbar,#fs.fs-wall .fs-setgroup{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 18px}
#fs.fs-wall .fs-head{padding:16px 22px;margin-bottom:20px}
#fs.fs-wall .fs-nbar,#fs.fs-wall .fs-afilter{padding:10px 14px}
#fs.fs-wall .fs-skinned{background:var(--card)!important;border-radius:14px;padding:12px}
/* footer (version, Send feedback, Classic version) on a glass strip, so it reads on any wallpaper, light or dark */
#fs.fs-wall .fs-foot{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 18px;margin:8px auto 20px;width:calc(100% - 2 * clamp(16px,3vw,40px));max-width:calc(1320px - 2 * clamp(16px,3vw,40px));align-items:center;color:var(--ink2)}
#fs.fs-wall .fs-foot a{color:var(--ink);font-weight:500}
#fs.fs-wall .fs-setgroup{display:inline-block;padding:4px 12px;font-size:13px}
/* loose text lines on the page column get a glass strip too, so they stay readable over the picture */
#fs.fs-wall #fs-main>p.fs-muted,#fs.fs-wall #fs-main>div>p.fs-muted{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;-webkit-backdrop-filter:blur(var(--glass-b));backdrop-filter:blur(var(--glass-b));color:var(--ink2)}
/* ---- settings: collapsible sections ---- */
.fs-setgroup{margin:22px 0 8px;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
details.fs-set{padding:0;margin-bottom:12px}
details.fs-set > summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 24px;cursor:pointer;list-style:none;border-radius:14px}
details.fs-set > summary::-webkit-details-marker{display:none}
details.fs-set > summary:hover{background:var(--hover)}
details.fs-set > summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
details.fs-set > summary svg{flex:none;transition:transform .2s;color:var(--muted)}
details.fs-set[open] > summary svg{transform:rotate(180deg)}
.fs-set-t{display:flex;flex-direction:column;gap:2px;min-width:0}
.fs-set-t b{font-size:18px;font-weight:650}
.fs-set-t small{color:var(--muted);font-size:14px}
.fs-set-b{padding:4px 24px 22px}
/* ---- banner picker ---- */
.fs-bannerh{margin-top:22px!important;padding-top:16px;border-top:1px solid var(--line)}
.fs-banners{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:6px 0 4px}
.fs-bannerb{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:13px;cursor:pointer;text-align:left}
.fs-bannerb:hover{background:var(--hover)}
.fs-bannerb[aria-checked=true]{border:2px solid var(--accent);padding:6px 9px}
.fs-bannerb:focus-visible,.fs-bannerb:focus-within{outline:2px solid var(--accent);outline-offset:2px}
.fs-bsw{flex:none;width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,.15)}
.fs-bcustom input{flex:none;width:24px;height:24px;padding:0;border:0;border-radius:50%;background:none;cursor:pointer}
.fs-bcustom input::-webkit-color-swatch-wrapper{padding:0}.fs-bcustom input::-webkit-color-swatch{border:1px solid rgba(0,0,0,.15);border-radius:50%}
/* ---- wallpaper picker ---- */
.fs-walls{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin:8px 0 6px}
.fs-wallb{display:flex;flex-direction:column;gap:6px;padding:6px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-size:13px;cursor:pointer;text-align:center}
.fs-wallb:hover{background:var(--hover)}
.fs-wallb[aria-checked=true]{border:2px solid var(--accent);padding:5px}
.fs-wallb:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fs-wallp{display:grid;place-items:center;height:68px;border-radius:8px;background:var(--soft);color:var(--muted);overflow:hidden}
.fs-wallnone{background:repeating-linear-gradient(45deg,var(--soft),var(--soft) 8px,var(--line2) 8px,var(--line2) 16px)!important}
/* ---- home layout ---- */
/* The rpg kit (The Unwritten): a dark, candle-lit look in both themes */
#fs .rp{--rp-ink:#F3EBDD;--rp-mut:#B8AE9C;--rp-gold:#E8B95A;--rp-line:rgba(243,235,221,.16);--rp-card:rgba(20,18,24,.72);position:relative;margin:-22px -24px;padding:20px 24px 26px;border-radius:inherit;color:var(--rp-ink);min-height:560px;overflow:hidden;background:#1B1A22}
#fs .rp-bg-title{background:radial-gradient(ellipse at 50% 0%,#3B3550 0%,#1B1A22 70%)}
#fs .rp-bg-canal_night{background:linear-gradient(180deg,#16212E 0%,#1D3346 55%,#0F1A24 100%)}
#fs .rp-bg-market_night{background:linear-gradient(180deg,#221C28 0%,#3A2E2A 60%,#1A1513 100%)}
#fs .rp-bg-bridge_night{background:linear-gradient(180deg,#1A2030 0%,#2E3446 50%,#17202B 100%)}
#fs .rp-bg-barge{background:radial-gradient(ellipse at 30% 80%,#5A3A1E 0%,#2A1E18 45%,#15110F 100%)}
#fs .rp h2,#fs .rp h3{color:var(--rp-ink)}
#fs .rp .fs-btn{background:var(--rp-gold);color:#1B1A22;border-color:var(--rp-gold)}
#fs .rp .fs-btn-ghost{background:transparent;color:var(--rp-ink);border-color:var(--rp-line)}
#fs .rp .fs-btn-ghost:hover{background:rgba(243,235,221,.08)}
.rp-head{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-bottom:18px}
.rp-title{display:flex;align-items:center;gap:12px;flex:1;min-width:220px}
.rp-title h2{margin:0;font:700 22px/1.2 'FS Display',serif;letter-spacing:.02em}
.rp-title p{margin:2px 0 0;color:var(--rp-mut);font-size:13px}
.rp-logo{width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#F3EBDD 0 18%,transparent 19%),conic-gradient(from 20deg,#E8B95A,#8C6BD1,#E8B95A);box-shadow:0 0 18px rgba(232,185,90,.35)}
.rp-stats{display:flex;gap:16px;align-items:flex-end}
.rp-stat{display:flex;flex-direction:column;gap:3px;font-size:15px}
.rp-stat small{color:var(--rp-mut);font-size:11px;text-transform:uppercase;letter-spacing:.06em}
.rp-ins{display:flex;gap:4px;padding-bottom:3px}.rp-ins i{width:11px;height:11px;transform:rotate(45deg);border:1.5px solid var(--rp-gold)}.rp-ins i.on{background:var(--rp-gold)}
.rp-fray{display:block;width:70px;height:7px;border-radius:9px;background:rgba(243,235,221,.15);overflow:hidden;margin-bottom:5px}.rp-fray i{display:block;height:100%;background:linear-gradient(90deg,#8C6BD1,#C9A6FF)}
.rp-tools{display:flex;gap:6px;flex-wrap:wrap}
.rp-body{max-width:860px;margin:0 auto}
.rp-line{display:flex;gap:18px;align-items:flex-start;background:var(--rp-card);border:1px solid var(--rp-line);border-radius:16px;padding:18px 20px;flex-wrap:wrap}
.rp-line p{flex:1;min-width:240px;margin:4px 0;font-size:17px;line-height:1.6}
.rp-nar p{font-style:italic;color:#E9DFCF}
.rp-who{display:flex;flex-direction:column;align-items:center;gap:6px;width:96px;text-align:center}
.rp-who b{font-size:13px;color:var(--rp-gold)}
.rp-pic{display:inline-block;border-radius:50%;flex:none}.rp-cat{display:inline-flex;align-items:center;justify-content:center;background:rgba(243,235,221,.08)}
.rp-acts{display:flex;gap:10px;align-items:center;flex-wrap:wrap;width:100%;margin-top:10px}.rp-acts small{color:var(--rp-mut)}
.rp-opts{display:grid;gap:8px;margin-top:14px}
#fs .rp-opt{display:block;text-align:left;width:100%;padding:12px 16px;border-radius:12px;border:1px solid var(--rp-line);background:rgba(243,235,221,.05);color:var(--rp-ink);font:inherit;font-size:15px;line-height:1.45;cursor:pointer}
#fs .rp-opt:hover,#fs .rp-opt:focus-visible{background:rgba(232,185,90,.14);border-color:var(--rp-gold)}
#fs .rp-opt span{color:var(--rp-mut);margin-right:4px}
#fs .rp-opt-fray{border-color:rgba(140,107,209,.6)}#fs .rp-leave{color:var(--rp-gold)}
.rp-tag{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(232,185,90,.18);color:var(--rp-gold);margin-right:8px;vertical-align:1px}
.rp-tag-fray{background:rgba(140,107,209,.25);color:#CDB6FF}.rp-tag-bg{background:rgba(111,180,160,.2);color:#9FE0CB}
.rp-roll{background:var(--rp-card);border:1px solid var(--rp-line);border-radius:16px;padding:22px;text-align:center}
.rp-rollq{color:var(--rp-mut);font-style:italic;margin:0 0 14px}
.rp-dice{display:flex;gap:14px;justify-content:center}
.rp-d20{display:inline-grid;place-items:center;width:78px;height:78px;font:800 30px/1 'FS Display',sans-serif;color:#1B1A22;background:var(--rp-gold);clip-path:polygon(50% 0,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%)}
.rp-d20.rp-dim{opacity:.35}.rp-rolling{animation:rp-spin .65s linear}
@keyframes rp-spin{0%{transform:rotate(0) scale(.9)}50%{transform:rotate(180deg) scale(1.08)}100%{transform:rotate(360deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.rp-rolling{animation:none}}
.rp-sum{font-size:16px;margin:14px 0 4px}.rp-verdict{font:800 22px/1.2 'FS Display',sans-serif;margin:4px 0}
.rp-ok .rp-verdict{color:#7FD99A}.rp-ko .rp-verdict{color:#F08A7A}.rp-roll .rp-acts{justify-content:center}
.rp-notes{position:absolute;right:20px;bottom:16px;display:flex;flex-direction:column;gap:6px;align-items:flex-end;pointer-events:none}
.rp-note{background:rgba(10,9,14,.85);border:1px solid var(--rp-line);border-radius:99px;padding:5px 12px;font-size:13px;animation:rp-in .3s ease-out}
.rp-n-approves{color:#9FE0A6}.rp-n-disapproves{color:#F3A08F}.rp-n-fray{color:#CDB6FF}.rp-n-gold,.rp-n-item{color:var(--rp-gold)}
@keyframes rp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.rp-season h3{margin:0 0 10px;font-size:18px}
.rp-eps{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.rp-ep{display:flex;align-items:center;gap:14px;background:var(--rp-card);border:1px solid var(--rp-line);border-radius:12px;padding:10px 14px}
.rp-ep b{flex:1}.rp-epn{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(232,185,90,.18);color:var(--rp-gold);font-weight:800}
.rp-future{opacity:.55}.rp-done{color:#7FD99A;font-weight:700;font-size:13px}.rp-soon,.rp-lock{color:var(--rp-mut);font-size:13px}
.rp-create h3{margin:0 0 12px}.rp-lbl{margin:16px 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--rp-mut)}
.rp-field{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--rp-mut);max-width:320px}
#fs .rp-field input,#fs .rp-field select{font:inherit;font-size:16px;padding:9px 12px;border-radius:10px;border:1px solid var(--rp-line);background:rgba(0,0,0,.35);color:var(--rp-ink)}
.rp-looks{display:flex;gap:8px;flex-wrap:wrap}
#fs .rp-look{border:2px solid transparent;border-radius:50%;padding:2px;background:none;cursor:pointer}#fs .rp-look[aria-pressed=true]{border-color:var(--rp-gold)}
.rp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
#fs .rp-card{display:flex;flex-direction:column;gap:5px;text-align:left;padding:12px;border-radius:12px;border:1px solid var(--rp-line);background:rgba(243,235,221,.05);color:var(--rp-ink);font:inherit;cursor:pointer}
#fs .rp-card[aria-pressed=true]{border-color:var(--rp-gold);background:rgba(232,185,90,.12)}
.rp-card small{color:var(--rp-mut);font-size:12.5px;line-height:1.4}.rp-mini{font-size:11.5px;color:var(--rp-mut);margin:0}
.rp-end{text-align:center;background:var(--rp-card);border:1px solid var(--rp-line);border-radius:16px;padding:26px}
.rp-cliff{font-size:18px;line-height:1.6;font-style:italic;margin:0 0 18px}.rp-end h3{color:var(--rp-gold);font-size:22px}.rp-muted{color:var(--rp-mut);font-size:13px}
.rp-intro{background:var(--rp-card);border:1px solid var(--rp-line);border-radius:12px;padding:10px 14px;margin:0 0 12px;font-size:14px}
.rp-arena{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.rp-board{position:relative;flex:none;max-width:100%}
.rp-cv{display:block;max-width:100%;height:auto;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.4);cursor:pointer}
.rp-side{flex:1;min-width:240px;display:flex;flex-direction:column;gap:10px}
.rp-round{margin:0;font-size:14px;color:var(--rp-mut)}.rp-round b{color:var(--rp-gold)}
.rp-order{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:5px}
.rp-order li{font-size:12px;padding:4px 9px;border-radius:99px;background:rgba(243,235,221,.08);display:flex;gap:6px}
.rp-order li small{color:var(--rp-mut)}.rp-order .rp-foe{background:rgba(224,83,61,.16)}.rp-order .rp-now{outline:2px solid var(--rp-gold)}.rp-order .rp-down{opacity:.45}
.rp-cur{display:flex;gap:10px;align-items:center;background:var(--rp-card);border:1px solid var(--rp-line);border-radius:12px;padding:8px 10px}
.rp-cur small{display:block;color:var(--rp-mut);font-size:12px}.rp-foechip{width:40px;height:40px;border-radius:50%;flex:none}
.rp-conds i{font-style:normal;font-size:11px;background:rgba(232,185,90,.2);color:var(--rp-gold);padding:1px 7px;border-radius:99px;margin-right:4px}
.rp-hint{margin:0;font-size:12.5px;color:var(--rp-mut)}
.rp-acts-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px}
#fs .rp-act{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;border-radius:10px;border:1px solid var(--rp-line);background:rgba(243,235,221,.06);color:var(--rp-ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer;text-align:left}
#fs .rp-act small{font-weight:400;font-size:11px;color:var(--rp-mut)}#fs .rp-act:disabled{opacity:.4;cursor:default}
#fs .rp-act.rp-on{border-color:var(--rp-gold);background:rgba(232,185,90,.18)}#fs .rp-act.rp-end{background:var(--rp-gold);color:#1B1A22;justify-content:center}
.rp-log{list-style:none;margin:0;padding:8px 10px;font-size:12px;line-height:1.45;color:#D9CFBF;background:rgba(0,0,0,.3);border-radius:10px;max-height:190px;overflow:auto}
.rp-fover{position:absolute;inset:0;display:grid;place-content:center;text-align:center;background:rgba(10,9,14,.72);border-radius:12px}.rp-fover h3{font-size:28px;color:var(--rp-gold);margin:0}
.rp-ov{position:absolute;inset:0;background:rgba(10,9,14,.8);display:grid;place-items:start center;padding:30px 20px;overflow:auto;z-index:2}
.rp-panel{position:relative;width:min(720px,100%);background:#221F2A;border:1px solid var(--rp-line);border-radius:16px;padding:20px 22px}
.rp-panel h3{margin:0 0 12px}#fs .rp-x{position:absolute;top:14px;right:14px}
.rp-members{display:grid;gap:12px}.rp-member{display:flex;gap:14px;align-items:flex-start}.rp-member small{display:block;color:var(--rp-mut)}
.rp-moves{margin:6px 0;padding-left:18px;font-size:13px;color:#D9CFBF}.rp-journal{padding-left:20px}.rp-journal small{color:var(--rp-mut)}
.rp-check{display:flex;gap:8px;align-items:center;margin:12px 0;font-size:14px}
#fs .rp .fs-seg{border-color:var(--rp-gold)}#fs .rp .fs-seg button{color:var(--rp-ink);background:transparent}#fs .rp .fs-seg button[aria-pressed=true]{background:var(--rp-gold);color:#1B1A22}
/* Games: the frame every game is drawn in, and Overkill Kibble Defense (.fl-*, .ok-*) */
#fs .fl-host{padding:22px 24px}
.fl{display:flex;flex-direction:column;gap:16px}
.fl-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
.fl-title{display:flex;align-items:center;gap:14px;max-width:640px}
.fl-title h2{margin:0 0 2px;font:700 24px/1.2 'FS Display',sans-serif}
.fl-title p{margin:0;color:var(--muted);font-size:13.5px;line-height:1.45}
.fl-stats{display:flex;align-items:center;gap:18px}
.fl-coins{display:flex;align-items:center;gap:8px}
.fl-coins b{font:700 22px/1 'FS Display',sans-serif}
.fl-coins small,.fl-lvl small{color:var(--muted);font-size:12px}
.fl-coin{display:inline-block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FFF1B0,#F5B323 55%,#B97A10);box-shadow:0 0 6px rgba(245,179,35,.6);vertical-align:-3px}
.fl-lvl{display:flex;flex-direction:column;gap:4px;min-width:170px}
.fl-lvl b{font-size:14px}
.fl-bar{height:8px;border-radius:99px;background:var(--line2);overflow:hidden}
.fl-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#E8C547,#F5B323)}
.fl-wbar{margin-top:4px}
.fl-tabs{align-self:flex-start}
.fl-note{margin:0;color:var(--muted);font-size:13.5px}
.fl-chapters{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.fl-ch{border:1px solid var(--line);border-radius:14px;padding:14px;background:linear-gradient(160deg,color-mix(in srgb,var(--p0) 22%,var(--card)),var(--card) 60%)}
.fl-ch-h small{color:var(--muted);font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}
.fl-ch-h h3{margin:2px 0 8px;font:700 18px/1.25 'FS Display',sans-serif}
.fl-lock{display:inline-block;font-size:12.5px;color:var(--muted);margin-bottom:8px}
.fl-maps{display:grid;gap:6px}
#fs .fl-map{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer}
#fs .fl-map:hover:not(:disabled){border-color:var(--slate)}
#fs .fl-map:disabled{opacity:.5;cursor:default}
.fl-map b{font-size:14px}
.fl-map small{grid-row:2;color:var(--muted);font-size:12px}
.fl-map .fl-stars{grid-row:1;grid-column:2;justify-self:end}
.fl-map .fl-go{grid-row:2;grid-column:2;justify-self:end;font-size:12px;font-weight:700;color:var(--slate)}
.fl-stars i{font-style:normal;color:var(--line);font-size:14px}
.fl-stars i.on{color:#E8B523}
.fl-locked{opacity:.6}
.fl-max{font-size:12.5px;font-weight:700;color:var(--muted)}
.fl-foes{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.fl-foes li{display:flex;align-items:center;gap:10px}
.fl-foes b{display:block;font-size:14px}
.fl-foes small{color:var(--muted);font-size:12px}
.fl-bhead{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px}
.fl-bhead small{color:var(--muted);font-size:12.5px}
.fl-bhead h2{margin:0;font:700 22px/1.2 'FS Display',sans-serif}
.fl-hud{display:flex;gap:16px;flex-wrap:wrap}
.fl-hud span{display:flex;align-items:baseline;gap:5px;font-size:15px}
.fl-hud b{font-size:18px;font-variant-numeric:tabular-nums}
.fl-hud small{color:var(--muted);font-size:12px}
.fl-h-l{color:#C0392B}.fl-h-g{color:#B97A10}
.fl-stage{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line);aspect-ratio:5/3;background:#7FA64A}
.fl-stage canvas{display:block;width:100%;height:100%;cursor:pointer;outline:none}
.fl-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,12,14,.55)}
.fl-over[hidden]{display:none}
.fl-end{background:var(--card);border-radius:16px;padding:24px 28px;text-align:center;min-width:300px;max-width:460px;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.fl-end h2{margin:0 0 6px;font:700 24px/1.2 'FS Display',sans-serif}
.fl-end p{margin:6px 0;color:var(--ink2)}
.fl-end .fl-stars i{font-size:28px}
.fl-xp{font:700 20px/1.2 'FS Display',sans-serif;color:#B97A10!important}
.fl-up{font-weight:700;color:var(--slate)!important}
.fl-endb{display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap}
.fl-ctrl{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.fl-panel{min-height:76px}
.fl-build{display:flex;flex-wrap:wrap;gap:8px}
#fs .fl-bt{display:flex;flex-direction:column;align-items:center;gap:2px;width:110px;padding:6px 6px 8px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}
#fs .fl-bt:hover:not(:disabled){border-color:var(--slate)}
#fs .fl-bt:disabled{opacity:.45;cursor:not-allowed}
.fl-bt canvas{width:44px;height:44px}
.fl-bt span{font-size:12px;font-weight:600;text-align:center;line-height:1.2}
.fl-bt small{font-size:11.5px;color:#B97A10;font-weight:700}
.fl-bt kbd{font:inherit;font-size:10.5px;color:var(--muted);border:1px solid var(--line);border-radius:4px;padding:0 4px}
.fl-tsel{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.fl-tsel canvas{width:52px;height:52px}
.fl-tsel b{display:block}
.fl-tsel small{color:var(--muted);font-size:12.5px}
.fl-msg{margin:0;color:var(--muted);padding:10px 0}
.fl-keys{margin:0;color:var(--muted);font-size:12px}
/* Overkill Kibble Defense */
.ok-logo{flex:none;width:46px;height:46px;border-radius:12px;background:radial-gradient(circle at 30% 30%,#E8C88A 0 18%,transparent 19%),radial-gradient(circle at 68% 40%,#C9A15A 0 16%,transparent 17%),radial-gradient(circle at 45% 70%,#B5893F 0 17%,transparent 18%),linear-gradient(160deg,#3E6E8E,#2A4A60);box-shadow:0 4px 14px rgba(42,74,96,.35)}
.ok-xp{color:#9B7BEA;font-size:17px}.ok-paw{font-size:16px}
.ok-tabrow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
#fs .ok-devt[aria-pressed=true]{border-color:#D9541E;color:#D9541E}
.ok-lore{margin:0 0 10px;font-size:13px;line-height:1.5;color:var(--ink2)}
.ok-door h3{letter-spacing:.2em}
.ok-research{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.ok-node{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card)}
.ok-node.ok-has{border-color:color-mix(in srgb,#3E8E6E 60%,var(--line));background:color-mix(in srgb,#3E8E6E 8%,var(--card))}
.ok-node h3{margin:0;font:700 15px/1.25 'FS Display',sans-serif}
.ok-node p{margin:0;font-size:12.5px;line-height:1.45;color:var(--ink2)}
.ok-node .fs-btn{align-self:flex-start;gap:5px}
.ok-nicons{display:flex;align-items:center;gap:6px;min-height:8px}
.ok-nicons canvas{width:40px;height:40px}
.ok-item{display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--c);border:1.5px solid rgba(0,0,0,.35);vertical-align:-1px}
.ok-nicons .ok-item{width:18px;height:18px}
.ok-done{font-size:12.5px;font-weight:700;color:#3E8E6E}
.ok-type{display:inline-block;padding:0 7px;border-radius:99px;font-size:11.5px;font-weight:700;line-height:18px;color:#fff;background:var(--c);text-shadow:0 1px 1px rgba(0,0,0,.3)}
.ok-shop{display:grid;gap:14px}
.ok-wcard{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card);display:flex;flex-direction:column;gap:12px}
.ok-wcard>.fs-btn{align-self:flex-start}
.ok-whead{display:flex;gap:14px;align-items:flex-start}
.ok-whead canvas{flex:none;width:64px;height:64px;border-radius:12px;background:color-mix(in srgb,#8E9AA0 30%,var(--card))}
.ok-whead h3{margin:0 0 2px;font:700 16px/1.25 'FS Display',sans-serif}
.ok-whead p{margin:0;font-size:13px;line-height:1.45;color:var(--ink2)}
.ok-stats{margin-top:4px!important;font-size:12.5px!important;color:var(--muted)!important}
.ok-stats b{color:var(--ink)}
.ok-branches{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.ok-branch{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line2);border-radius:12px;padding:10px 12px}
.ok-branch.ok-on{border-color:#B97A10;background:color-mix(in srgb,#F5B323 8%,var(--card))}
.ok-branch.ok-off{opacity:.6}
.ok-branch ol{margin:0;padding-left:18px;font-size:12.5px;line-height:1.45;color:var(--muted)}
.ok-branch li.ok-got{color:var(--ink);font-weight:600}
.ok-branch .fs-btn{align-self:flex-start;gap:5px}
.ok-pests li{align-items:flex-start}
.ok-pests canvas{width:48px;height:48px;flex:none;border-radius:10px;background:color-mix(in srgb,#8E9AA0 25%,var(--card))}
.ok-res{display:flex;flex-direction:column;gap:3px;margin-top:4px;font-size:12px;color:var(--muted)}
.ok-resg{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.ok-pests{margin-top:4px!important;row-gap:14px!important}
.ok-devbox{display:grid;gap:10px;max-width:820px}
.ok-devrow,.ok-devbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ok-devbar{padding:8px 10px;border:1px dashed #D9541E;border-radius:12px}
.ok-devbar b{color:#D9541E;font-size:13px}
#fs .ok-spawn{font:inherit;font-size:13.5px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:9px;padding:6px 10px;min-width:160px}
.ok-bgrid{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:14px;align-items:start}
.ok-stage{aspect-ratio:12/7;background:#8E9AA0;width:100%;max-width:calc((100vh - 190px) * 12 / 7);justify-self:center}
.ok-side{display:flex;flex-direction:column;gap:8px;min-width:0;height:0;min-height:100%;overflow-y:auto;overscroll-behavior:contain;padding-right:2px}
.ok-side>*{flex:none}
.ok-side .fl-ctrl{gap:8px}
#fs .ok-side .fl-ctrl .fs-btn{padding-left:12px;padding-right:12px}
.ok-side .ok-devbar{gap:6px}
.ok-side .ok-spawn{flex:1}
.ok-side .fl-panel{min-height:0}
.ok-side .fl-tsel{flex-direction:column;align-items:flex-start;gap:8px;padding:10px;border:1px solid var(--line2);border-radius:12px}
.ok-side .fl-tsel>div:first-of-type{display:flex;flex-direction:column;gap:3px}
.ok-side .fl-tsel canvas{display:none}
.ok-side .fl-tsel .fs-seg{flex-wrap:wrap}
.ok-side .fl-msg{padding:4px 0;font-size:13px}
.ok-side .fl-keys{font-size:11.5px;line-height:1.45}
.ok-side .fl-keys summary{cursor:pointer;font-weight:600}
.ok-side .ok-devbar{padding:6px 8px}
#fs .ok-side .ok-devbar .fs-btn{padding:4px 8px;font-size:12.5px}
.ok-side .ok-devbar .fs-check{font-size:12.5px}
#fs .ok-side .ok-spawn{padding:4px 8px;font-size:12.5px;min-width:0}
.ok-side .fl-tsel small{font-size:12px;line-height:1.45}
#fs .ok-palette{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
#fs .ok-palette .fl-bt{width:auto;padding:3px 2px 4px;border-radius:10px;gap:0}
.ok-palette .fl-bt canvas{width:32px;height:32px}
.ok-palette .fl-bt small{font-size:10.5px;white-space:nowrap}
.ok-palette .fl-bt kbd{padding:0 3px}
.fl-battle.ok{gap:10px}
@media (max-width:1000px){.ok-bgrid{grid-template-columns:1fr}.ok-side{height:auto;min-height:0}.ok-stage{max-width:none}}
.ok-recs{display:flex;flex-wrap:wrap;gap:4px}
#fs .ok-recs .fs-btn{gap:5px;padding:3px 8px;font-size:12px}
#fs .ok-recs .fs-btn[aria-pressed=true]{background:var(--slate);border-color:var(--slate);color:#fff}
#fs .ok-palette .fl-bt.ok-tool{border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 35%,transparent)}
.ok-plus{color:#3E8E6E}.ok-warn{color:#C0392B}
#fs .fs-warnline{margin:0 0 10px;padding:8px 12px;border-radius:10px;background:color-mix(in srgb,#E0533D 12%,var(--card));color:var(--ink);font-size:13px}
/* Home widgets */
#fs .fs-nextw{flex-direction:row;align-items:center;justify-content:space-between;gap:12px 16px;flex-wrap:wrap}
#fs .fs-nextl{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1 1 200px;color:inherit;text-decoration:none}
#fs .fs-nextl b{overflow:hidden;text-overflow:ellipsis}
#fs .fs-presbtn{flex:none;gap:6px}
#fs .fs-lprog{margin-top:14px;padding-top:12px;border-top:1px solid var(--line2)}
#fs .fs-game{margin-bottom:18px}#fs .fs-game .fs-lprog{margin-top:6px}#fs .fs-games{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
#fs .fs-wgame+.fs-wgame{margin-top:12px;padding-top:10px;border-top:1px solid var(--line2)}#fs .fs-wgname{display:inline-block;font-weight:700;margin-bottom:6px;color:inherit}
#fs .fs-lprog .fs-coath{margin:0 0 4px}
#fs .fs-lprog .fs-packbtns{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
#fs .fs-small{font-size:12.5px}
#fs .fs-nextb{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex:none}
#fs .fs-zoombtn{gap:6px}
#fs .fs-presrec{width:36px;height:36px;border-radius:9px;color:var(--muted)}
#fs .fs-presrec:hover{color:var(--ink);background:var(--soft)}
#fs .fs-presbtn .fs-spin{width:14px;height:14px;border-width:2px}
#fs .fs-preschip{display:inline-flex;align-items:center;gap:6px;flex:none;padding:6px 12px;border-radius:999px;background:#E3F3E8;color:#1E6B3A;font-weight:600;font-size:13px}
#fs .fs-preswait{background:var(--hover);color:var(--ink2)}
.fs-presframe{position:fixed;left:-10000px;top:0;width:1000px;height:700px;opacity:0;pointer-events:none;border:0;visibility:hidden}
#fs .fs-presdlg p{margin:0}
#fs .fs-preswarn{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:10px;background:#FFF4E5;color:#7A4100;font-size:14px;line-height:1.45}
#fs .fs-preswarn svg{flex:none;margin-top:1px}
#fs[data-theme=dark] .fs-preswarn{background:#3A2A12;color:#FFD7A0}
#fs .fs-presmsg{padding:12px 14px;border-radius:10px;background:var(--soft);font-size:14px}
#fs .fs-presmsg.fs-ok{background:#E3F3E8;color:#1E6B3A}
#fs[data-theme=dark] .fs-preschip,#fs[data-theme=dark] .fs-presmsg.fs-ok{background:#163A25;color:#A8E2BD}
#fs .fs-whr{display:inline-flex;align-items:center;gap:6px;margin-left:auto}
#fs .fs-hreload{width:34px;height:34px;border-radius:9px;color:var(--muted)}
#fs .fs-hreload:hover:not(:disabled){background:var(--soft);color:var(--ink)}
#fs .fs-hreload:disabled{cursor:default}
#fs .fs-hreload.fs-busy svg{animation:fs-spin 1s linear infinite}
/* the home grid: --gc columns of cells, rows 96px high; widgets cover whole cells */
.fs-wgrid{display:grid;grid-template-columns:repeat(var(--gc,4),minmax(0,1fr));grid-auto-rows:96px;gap:16px;position:relative}
.fs-w{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;z-index:1}
#fs .fs-w>.fs-card,#fs .fs-w>.fs-stat{flex:1 1 auto;min-width:0;min-height:0;margin:0;overflow:auto;box-sizing:border-box;scrollbar-width:thin}
#fs .fs-w>.fs-card{padding:18px 22px}
.fs-gcell{border:1.5px dashed color-mix(in srgb,var(--slate) 30%,transparent);border-radius:12px;pointer-events:none;z-index:0;background:color-mix(in srgb,var(--card) 35%,transparent)}
#fs .fs-editing .fs-w{outline:2px solid color-mix(in srgb,var(--slate) 55%,transparent);outline-offset:2px;border-radius:14px}
#fs .fs-editing .fs-w>:not(.fs-wbar):not(.fs-wresize){pointer-events:none;user-select:none}
#fs .fs-wbar{position:absolute;top:6px;right:6px;z-index:3;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:1px;max-width:calc(100% - 12px);padding:3px;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
#fs .fs-wbar button{display:grid;place-items:center;flex:none;width:30px;height:30px;padding:0;border:0;background:transparent;border-radius:7px;color:var(--ink);cursor:pointer}
#fs .fs-wbar button:hover:not(:disabled){background:var(--soft)}
#fs .fs-wbar button:disabled{opacity:.3;cursor:default}
#fs .fs-wbar .fs-wgrip{cursor:grab;touch-action:none}
#fs .fs-wbar .fs-armed{background:#C62828;color:#FFF}
.fs-ghacts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 0}
#fs-ghres .fs-ghacts{margin-top:6px}
#fs .fs-htools .fs-armed{background:#C62828;border-color:#C62828;color:#FFF}
.fs-wsize{font-size:11.5px;font-weight:700;color:var(--muted);padding:0 4px;font-variant-numeric:tabular-nums}
#fs .fs-wresize{position:absolute;right:3px;bottom:3px;z-index:3;width:20px;height:20px;cursor:nwse-resize;touch-action:none;border-radius:0 0 11px 0;background:linear-gradient(135deg,transparent 0 50%,var(--slate) 50% 58%,transparent 58% 68%,var(--slate) 68% 76%,transparent 76%)}
#fs .fs-wgrid-drag,#fs .fs-wgrid-drag *{user-select:none}
#fs .fs-wg-move,#fs .fs-wg-move *{cursor:grabbing!important}
#fs .fs-wg-size,#fs .fs-wg-size *{cursor:nwse-resize!important}
#fs .fs-editing .fs-w.fs-wdragging{outline:2.5px solid var(--brand);z-index:2;box-shadow:0 14px 34px rgba(0,0,0,.18);border-radius:14px}
#fs .fs-htools{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px}
#fs .fs-gcols{align-items:center}
#fs .fs-gcl{font-size:13px;color:var(--muted);padding:0 8px 0 10px}
#fs .fs-gcols button{min-width:36px}
#fs .fs-editing .fs-wgrid{margin-top:14px}
/* widget content adapts to the widget's own size (narrow: rows stack; short: tighter spacing) */
.fs-w{container:wbox / size}
#fs .fs-wmore{display:block;margin-top:10px;font-size:13px;font-weight:600;color:var(--slate);text-decoration:none}
#fs a.fs-wmore:hover{text-decoration:underline}

  /* sizes that grow with the widget (cqh/cqi: a share of the widget's height/width) */
  #fs .fs-w>.fs-stat b{font-size:clamp(18px,18cqh,44px)}
  #fs .fs-w>.fs-stat span,#fs .fs-w>.fs-stat small{font-size:clamp(12.5px,9cqh,17px)}
  #fs .fs-w .fs-wnums b{font-size:clamp(20px,6cqi,44px)}
  #fs .fs-w .fs-wcount b{font-size:clamp(30px,min(30cqh,22cqi),130px)}
  #fs .fs-w .fs-wcount span{font-size:clamp(14px,min(7cqh,5cqi),24px)}
  #fs .fs-w .fs-wnote{font-size:clamp(14px,2.6cqi,19px)}

@container wbox (min-width:560px){ #fs .fs-wlinks{grid-template-columns:repeat(2,minmax(0,1fr))} #fs .fs-wtodo{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px} }
@container wbox (min-width:760px){
  #fs .fs-w .fs-hnews{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px;align-items:start}
  #fs .fs-w .fs-wlist{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}
}
@container wbox (min-width:980px){ #fs .fs-wlinks{grid-template-columns:repeat(3,minmax(0,1fr))} }
@container wbox (max-width:380px){
  #fs .fs-ev{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px}
  #fs .fs-ev .fs-ev-t{grid-column:1 / -1;flex-direction:row;gap:6px;flex-wrap:wrap}
  #fs .fs-ev .fs-ev-k{display:none}
  #fs .fs-w>.fs-card{padding:14px 16px}
  #fs .fs-card-h h2{font-size:16px}
  #fs .fs-wnums{gap:16px}
  #fs .fs-wnums b{font-size:21px}
}
@container wbox (max-height:130px){
  #fs .fs-w>.fs-card{padding:10px 16px}
  #fs .fs-card-h{margin-bottom:4px}
  #fs .fs-card-h h2{font-size:15px}
  #fs .fs-wcount{flex-direction:row;align-items:baseline;flex-wrap:wrap;gap:2px 8px}
  #fs .fs-wcount b{font-size:30px}
  #fs .fs-wcount small{display:none}
  #fs .fs-w>.fs-stat{padding:10px 16px}
}

.fs-wnums{display:flex;gap:28px;flex-wrap:wrap;margin-bottom:10px}
.fs-wnums b{display:block;font:600 26px/1.15 'FS Display',sans-serif}
.fs-wnums small{color:var(--muted);font-size:12.5px}
.fs-wlist{list-style:none;margin:0;padding:0}
.fs-wlist li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line2);font-size:14px}
.fs-wlist li>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis}
.fs-wnote{white-space:pre-wrap;margin:0;line-height:1.55;overflow-wrap:anywhere}
.fs-wlinks{list-style:none;margin:0;padding:0;display:grid;gap:8px}
#fs .fs-wlinks a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);text-decoration:none;color:var(--ink);font-weight:600;font-size:14px;min-width:0}
#fs .fs-wlinks a:hover{border-color:var(--slate)}
.fs-wlinks svg{flex:none;opacity:.75}
.fs-wlinks span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs-wlinks small{color:var(--muted);font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}
.fs-wcount{display:flex;flex-direction:column;gap:4px}
.fs-wcount b{font:600 46px/1 'FS Display',sans-serif}
.fs-wcount span{font-weight:600}
.fs-wcount small{color:var(--muted);font-size:13px}
.fs-wtodo{list-style:none;margin:0;padding:0;display:grid;gap:9px}
#fs .fs-wtodo .fs-check{align-items:flex-start}
#fs .fs-wtodo .fs-check input{flex:none;margin-top:1px}
#fs .fs-wtodo .fs-done span{text-decoration:line-through;color:var(--muted)}
#fs .fs-wpicker{width:min(660px,100%)}
#fs .fs-wpicker .fs-coath{margin:8px 0 2px}
.fs-wpicks{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;width:100%}
#fs .fs-wpick{text-align:left;display:flex;flex-direction:column;gap:3px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;cursor:pointer}
#fs .fs-wpick:hover,#fs .fs-wpick:focus-visible{border-color:var(--slate)}
.fs-wpick span{font-size:12.5px;color:var(--muted);line-height:1.35}
#fs .fs-frow2{grid-template-columns:1fr 1.6fr}
.fs-wlinkrows{display:grid;gap:8px}
.fs-home-top{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:stretch;margin-bottom:20px}
.fs-home-top > .fs-card{display:flex;flex-direction:column;min-width:0}
.fs-home-top .fs-hnews li{margin-bottom:0}
.fs-home .fs-stats{margin-bottom:20px}
.fs-home .fs-grid2{margin-bottom:20px}
@media (max-width:980px){.fs-home-top{grid-template-columns:1fr}}
/* ===== Minimal style (Settings > Customization > Style): a technical-drawing look. White sheet with a dot grid,
   thin grey outlines, no fills or shadows, small uppercase labels, monochrome ink. Wallpapers are paused. ===== */
#fs.fs-min{--brand:#1C1F22!important;--slate:#1C1F22!important;--accent:#1C1F22!important;--bg:#FFFFFF!important;--card:#FFFFFF!important;--soft:#FAFAFA!important;--line:#C4C8CC!important;--line2:#E4E6E8!important;--ink:#1C1F22!important;--ink2:#33383D!important;--muted:#8A9096!important;--hover:#F3F4F5!important;--dot:#D3D6D9;
  --banner:#FFFFFF!important;--banner2:#FFFFFF!important;--on-banner:#1C1F22!important;--banner-hover:#F3F4F5!important;
  background:var(--bg) radial-gradient(circle,var(--dot) 1px,transparent 1.3px) 0 0/22px 22px!important}
#fs.fs-min[data-theme=dark]{--brand:#E6E8EA!important;--slate:#E6E8EA!important;--accent:#E6E8EA!important;--bg:#111315!important;--card:#111315!important;--soft:#16191B!important;--line:#4A5056!important;--line2:#2A2E32!important;--ink:#E6E8EA!important;--ink2:#CBD0D4!important;--muted:#8D949A!important;--hover:#1C2023!important;--dot:#2B3034;
  --banner:#111315!important;--banner2:#111315!important;--on-banner:#E6E8EA!important;--banner-hover:#1C2023!important}
#fs.fs-min .fs-top{background:var(--bg)!important;border-bottom:1px solid var(--line);-webkit-backdrop-filter:none;backdrop-filter:none}
#fs.fs-min .fs-top .fs-avatar,#fs.fs-min .fs-top .fs-checkin{background:transparent!important;color:var(--ink)!important;border:1px solid var(--ink)!important}
#fs.fs-min .fs-quick{border-right:1px solid var(--line)}
#fs.fs-min .fs-card,#fs.fs-min .fs-acard,#fs.fs-min .fs-dialog,#fs.fs-min .fs-ddmenu,#fs.fs-min .fs-toast,#fs.fs-min .fs-skinned .panel,#fs.fs-min .fs-skinned .card{background:var(--card)!important;border:1px solid var(--line)!important;box-shadow:none!important;border-radius:14px}
/* the Minimal style's typeface: Space Grotesk everywhere (icon fonts on portal pages are left alone) */
#fs.fs-min{font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
#fs.fs-min *:not(i):not(svg):not(path):not([class*="fa-"]):not([class^="icon-"]):not([class*=" icon-"]):not(.glyphicon):not([class*="wb-"]){font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
/* menu bar, menus and quick-access side bar in the same drawing-label style as the page titles */
#fs.fs-min .fs-top,#fs.fs-min .fs-top *,#fs.fs-min .fs-quick,#fs.fs-min .fs-quick *,#fs.fs-min .fs-ddmenu,#fs.fs-min .fs-ddmenu *,#fs.fs-min .fs-drawer,#fs.fs-min .fs-drawer *{font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
#fs.fs-min .fs-top .fs-mbtn,#fs.fs-min .fs-top .fs-checkin span{text-transform:uppercase;letter-spacing:.06em;font-size:12.5px;font-weight:600}
#fs.fs-min .fs-quick .fs-mitem,#fs.fs-min .fs-quick a{text-transform:uppercase;letter-spacing:.05em;font-size:12.5px;font-weight:500}
#fs.fs-min .fs-ddmenu .fs-mitem{font-size:14px}
#fs.fs-min .fs-ddmenu .fs-mhead{text-transform:uppercase;letter-spacing:.07em;font-size:11px}
/* the dot grid is only for the page: the menu bar and the side bar are plain */
#fs.fs-min .fs-top,#fs.fs-min .fs-quick,#fs.fs-min .fs-drawer{background:var(--bg)!important;background-image:none!important}
#fs.fs-min h1,#fs.fs-min h2,#fs.fs-min h3{letter-spacing:.04em;text-transform:uppercase}
#fs.fs-min h1{font-size:clamp(18px,2.2vw,22px);font-weight:700}
#fs.fs-min h2{font-size:13px;font-weight:700;letter-spacing:.07em}
#fs.fs-min h3{font-size:12.5px;font-weight:700;letter-spacing:.06em}
#fs.fs-min .fs-head .fs-muted,#fs.fs-min .fs-card-h .fs-muted{font-size:12px;letter-spacing:.03em}
#fs.fs-min .fs-btn,#fs.fs-min .fs-btn-ghost{background:transparent!important;color:var(--ink)!important;border:1px solid var(--ink)!important;border-radius:6px;min-height:38px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;box-shadow:none}
#fs.fs-min .fs-btn:hover{background:var(--ink)!important;color:var(--bg)!important}
#fs.fs-min .fs-btn[aria-pressed=true]{background:var(--ink)!important;color:var(--bg)!important}
#fs.fs-min .fs-btn.fs-btn-warn{background:#B3261E!important;color:#FFF!important;border-color:#B3261E!important}
#fs.fs-min .fs-seg{border-color:var(--ink);border-radius:6px}
#fs.fs-min .fs-seg button{font-size:12px;letter-spacing:.06em;text-transform:uppercase;background:transparent}
#fs.fs-min .fs-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
#fs.fs-min .fs-chip{background:transparent!important;border:1px solid currentColor;border-radius:4px;letter-spacing:.04em;text-transform:uppercase;font-size:11px}
#fs.fs-min .fs-fchip{--c:var(--ink)!important;background:transparent;border-width:1px;border-radius:6px;min-height:34px;font-size:12px;letter-spacing:.05em;text-transform:uppercase}
#fs.fs-min .fs-fchip[aria-pressed=true]{background:var(--ink);color:var(--bg)}
#fs.fs-min .fs-mode{background:transparent!important;border:1px solid var(--line);border-radius:4px}
#fs.fs-min table th{text-transform:uppercase;letter-spacing:.05em;font-size:11px}
#fs.fs-min .fs-skinned .table td,#fs.fs-min .fs-skinned .table th{border:1px solid var(--line)!important}
#fs.fs-min .fs-skinned .table-striped tbody tr:nth-child(odd) td{background:transparent!important}
#fs.fs-min .fs-blk,#fs.fs-min .fs-mi{background-color:var(--card)!important;border-width:1px!important}
#fs.fs-min[data-theme=dark] .fs-blk,#fs.fs-min[data-theme=dark] .fs-mi,#fs.fs-min[data-theme=dark] .fs-chip{color:var(--ink)!important;border-color:#8D949A!important}
/* in Minimal, each class keeps its colour (type, or floor when "colours by floor" is on) as its outline and a bar on the left */
#fs.fs-min .fs-blk,#fs.fs-min .fs-mi{box-shadow:inset 3px 0 0 var(--kl,transparent)!important}
#fs.fs-min[data-theme=dark] .fs-blk[style*="--kl"],#fs.fs-min[data-theme=dark] .fs-mi[style*="--kl"]{border-color:var(--kl)!important}
#fs.fs-min .fs-day{background:repeating-linear-gradient(var(--line2) 0 1px,transparent 1px 44px)}
#fs.fs-min .fs-dh{border-bottom:1px solid var(--ink)}
#fs.fs-min .fs-dh.fs-today b,#fs.fs-min .fs-mn.fs-today{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
#fs.fs-min .fs-now{background:var(--ink);height:1px}
#fs.fs-min input,#fs.fs-min select,#fs.fs-min textarea{border-radius:6px!important;box-shadow:none!important}
#fs.fs-min .fs-switch{border:1px solid var(--ink);background:transparent}
#fs.fs-min .fs-switch i{background:var(--ink)}
#fs.fs-min .fs-switch[aria-checked=true]{background:var(--ink)}
#fs.fs-min .fs-switch[aria-checked=true] i{background:var(--bg)}
#fs.fs-min .fs-foot{border-top:1px solid var(--line);background:transparent}
/* Style picker */
#fs .fs-looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
#fs .fs-lookb{display:flex;flex-direction:column;gap:8px;padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);cursor:pointer;text-align:left;font-weight:600;font-size:14px}
#fs .fs-lookb[aria-checked=true]{border-color:var(--ink);box-shadow:0 0 0 2px var(--ink) inset}
#fs .fs-lookp{display:block;height:84px;border-radius:8px;border:1px solid var(--line);position:relative;overflow:hidden}
#fs .fs-lookp.std{background:#F4F5F3}
#fs .fs-lookp.std::before{content:"";position:absolute;left:0;right:0;top:0;height:18px;background:#7A1F2B}
#fs .fs-lookp.std::after{content:"";position:absolute;left:14px;top:30px;width:58%;height:40px;border-radius:7px;background:#FFF;box-shadow:0 1px 3px rgba(0,0,0,.12)}
#fs .fs-lookp.min{background:#FFF radial-gradient(circle,#CDD1D4 1px,transparent 1.3px) 0 0/10px 10px}
#fs .fs-lookp.min::before{content:"";position:absolute;left:0;right:0;top:18px;border-top:1px solid #1C1F22}
#fs .fs-lookp.min::after{content:"";position:absolute;left:14px;top:30px;width:58%;height:40px;border-radius:7px;border:1px solid #6F767C}
`;

/* Restyle of the portal's own pages ("skin" mode) */
window.FS_SKIN_CSS = `
body.fs-skin-body{margin:0!important;padding:0!important;background:#F4F5F3!important;overflow-x:clip}
body.fs-skin-body > header,body.fs-skin-body > nav.navbar,body.fs-skin-body > .site-navbar,body.fs-skin-body > .site-menubar,body.fs-skin-body > .site-footer,body.fs-skin-body > footer,body.fs-skin-body > .wraper,body.fs-skin-body > .page-content,body.fs-skin-body > .social-sidebar,body.fs-skin-body > .site-gridmenu{display:none!important}
#fs-main > .fs-skinned{margin:0!important;padding:0!important;min-height:0!important;max-width:none!important;width:100%!important;background:transparent!important;font:15px/1.5 'FS Inter',Inter,system-ui,sans-serif;color:var(--ink);position:relative!important;float:none!important}
#fs .fs-skinned .container-fluid{padding:0!important}
#fs .fs-skinned .page-main{background:transparent!important}
#fs .fs-skinned .page-content{padding:0!important;background:transparent!important}
#fs .fs-skinned .breadcrumb{display:none!important}
#fs .fs-skinned h1,#fs .fs-skinned h2,#fs .fs-skinned h3,#fs .fs-skinned h4,#fs .fs-skinned h5,#fs .fs-skinned .page-title,#fs .fs-skinned .panel-title{font-family:'FS Display','FS Inter',Inter,sans-serif!important;color:var(--ink)!important;text-shadow:none!important}
#fs .fs-skinned .page-title,#fs .fs-skinned h3.page-title{font-size:clamp(26px,3.5vw,34px)!important;font-weight:700!important;margin:0 0 20px!important}
#fs .fs-skinned .social-box,#fs .fs-skinned .panel,#fs .fs-skinned .card,#fs .fs-skinned .well,#fs .fs-skinned .widget{background:var(--card)!important;border:1px solid var(--line)!important;border-radius:14px!important;box-shadow:none!important;margin-bottom:22px!important;overflow:hidden}
#fs .fs-skinned .social-box .social-box{border-radius:10px!important;margin-bottom:12px!important}
#fs .fs-skinned .social-box > header,#fs .fs-skinned .social-box > .header,#fs .fs-skinned .panel-heading,#fs .fs-skinned .card-header{background:transparent!important;background-image:none!important;border:0!important;padding:18px 22px 4px!important;color:var(--ink)!important;min-height:0!important;height:auto!important}
#fs .fs-skinned .social-box > header h4,#fs .fs-skinned .social-box > .header h4,#fs .fs-skinned .panel-heading h3,#fs .fs-skinned .panel-title{font-size:20px!important;font-weight:600!important;margin:0!important;padding:0!important;line-height:1.3!important}
#fs .fs-skinned .social-box > .body,#fs .fs-skinned .panel-body,#fs .fs-skinned .card-body{padding:14px 22px 20px!important;background:transparent!important}
#fs .fs-skinned table{background:transparent!important;font-size:14px}
#fs .fs-skinned .table{width:100%;border-collapse:collapse!important;border:0!important;margin-bottom:8px}
#fs .fs-skinned .table th{font-size:12px!important;color:var(--muted)!important;font-weight:600!important;border:0!important;border-bottom:2px solid var(--line)!important;background:transparent!important;padding:8px!important;text-align:left}
#fs .fs-skinned .table td{border:0!important;border-bottom:1px solid var(--line2)!important;padding:10px 8px!important;background:transparent!important;vertical-align:middle!important}
#fs .fs-skinned .table-striped tbody tr:nth-child(odd) td{background:var(--soft)!important}
#fs .fs-skinned .btn{display:inline-flex!important;align-items:center;gap:6px;min-height:38px;padding:0 14px!important;border-radius:9px!important;border:1.5px solid var(--slate)!important;background:transparent!important;background-image:none!important;color:var(--slate)!important;font:600 14px 'FS Inter',Inter,system-ui,sans-serif!important;text-shadow:none!important;box-shadow:none!important;line-height:1!important;vertical-align:middle}
#fs .fs-skinned .btn-primary,#fs .fs-skinned .btn-success,#fs .fs-skinned .btn-info,#fs .fs-skinned .btn.blue{background:var(--slate)!important;color:#FFF!important}
#fs[data-theme=dark] .fs-skinned .btn-primary,#fs[data-theme=dark] .fs-skinned .btn-success,#fs[data-theme=dark] .fs-skinned .btn-info{background:var(--accent,#2E4A55)!important;border-color:var(--accent,#2E4A55)!important}
#fs .fs-skinned .btn-danger,#fs .fs-skinned .btn-warning{border-color:#7A1F2B!important;color:#7A1F2B!important}
#fs .fs-skinned .alert{border-radius:12px!important;border:1px solid var(--line)!important;background:var(--soft)!important;background-image:none!important;color:var(--ink)!important;padding:14px 16px!important;text-shadow:none!important}
#fs .fs-skinned .alert-success{background:#E3EFE9!important;color:#1E4A3B!important;border-color:#CFE3D8!important}
#fs .fs-skinned .alert-danger,#fs .fs-skinned .alert-error{background:#F5E3E5!important;color:#7A1F2B!important;border-color:#EBCDD2!important}
#fs .fs-skinned .label,#fs .fs-skinned .badge{display:inline-block;border-radius:999px!important;padding:4px 10px!important;font:600 12px 'FS Inter',Inter,system-ui,sans-serif!important;text-shadow:none!important;background:var(--hover);color:var(--ink2)}
#fs .fs-skinned .label-info,#fs .fs-skinned .badge-info{background:#E4ECEF!important;color:#2E4A55!important}
#fs .fs-skinned .label-success,#fs .fs-skinned .badge-success{background:#E3EFE9!important;color:#1E4A3B!important}
#fs .fs-skinned .label-warning,#fs .fs-skinned .badge-warning,#fs .fs-skinned .label-important,#fs .fs-skinned .label-danger{background:#F5E3E5!important;color:#7A1F2B!important}
#fs .fs-skinned input[type=text],#fs .fs-skinned input[type=search],#fs .fs-skinned input[type=email],#fs .fs-skinned input[type=number],#fs .fs-skinned input[type=date],#fs .fs-skinned input[type=tel],#fs .fs-skinned select,#fs .fs-skinned textarea{min-height:40px;border-radius:9px!important;border:1.5px solid var(--line)!important;padding:6px 12px!important;background:var(--card)!important;color:var(--ink)!important;box-shadow:none!important;font:15px 'FS Inter',Inter,system-ui,sans-serif!important;box-sizing:border-box;height:auto!important}
#fs .fs-skinned .nav-tabs{border:0!important;display:flex!important;flex-wrap:wrap;gap:8px;margin:0 0 16px!important;padding:0!important}
#fs .fs-skinned .nav-tabs::before,#fs .fs-skinned .nav-tabs::after{display:none!important}
#fs .fs-skinned .nav-tabs>li{float:none!important;margin:0!important;list-style:none}
#fs .fs-skinned .nav-tabs>li>a{display:block;border:1.5px solid var(--line)!important;border-radius:10px!important;background:var(--card)!important;color:var(--ink)!important;margin:0!important;padding:8px 14px!important;text-decoration:none}
#fs .fs-skinned .nav-tabs>li.active>a,#fs .fs-skinned .nav-tabs>li>a.active{background:var(--slate)!important;border-color:var(--slate)!important;color:var(--card)!important}
#fs .fs-skinned a:not(.btn){color:var(--slate)}
#fs[data-theme=dark] .fs-skinned [class*=bg-white],#fs[data-theme=dark] .fs-skinned .list-group-item,#fs[data-theme=dark] .fs-skinned .modal-content,#fs[data-theme=dark] .fs-skinned .dropdown-menu,#fs[data-theme=dark] .fs-skinned .tab-content,#fs[data-theme=dark] .fs-skinned .page-aside{background:var(--card)!important}
#fs[data-theme=dark] .fs-skinned a:not(.btn){color:#A8C8D4!important}
#fs .fs-skinned .page-header:has(.breadcrumb),#fs .fs-skinned #ajax_loader{display:none!important}
#fs .fs-skinned.page:has(> .page-aside){display:flex!important;gap:24px;align-items:flex-start}
#fs .fs-skinned .page-aside{position:sticky!important;top:88px!important;left:auto!important;width:220px!important;flex:none;height:auto!important;min-height:0!important;background:var(--card)!important;border:1px solid var(--line)!important;border-radius:14px!important;padding:8px!important;box-shadow:none!important;transform:none!important}
#fs .fs-skinned .page-aside-switch{display:none!important}
#fs .fs-skinned .page-aside-inner{height:auto!important;overflow:visible!important}
#fs .fs-skinned .page-aside .list-group{margin:0!important;border:0!important;background:transparent!important}
#fs .fs-skinned .page-aside .list-group-item{display:flex!important;align-items:center;min-height:42px;padding:8px 12px!important;margin:0 0 2px!important;border:0!important;border-radius:8px!important;background:transparent!important;color:var(--ink)!important;font-size:15px;font-weight:500;text-decoration:none}
#fs .fs-skinned .page-aside .list-group-item:hover{background:var(--hover)!important}
#fs .fs-skinned .page-aside .list-group-item.active{background:var(--hover)!important;color:var(--slate)!important;font-weight:600}
#fs .fs-skinned .page-main{margin-left:0!important;flex:1;min-width:0;padding:0!important}
#fs .fs-skinned .page-title{line-height:1.15!important}
#fs .fs-skinned .row{margin-left:0!important;margin-right:0!important}#fs .fs-skinned .col-xl-12,#fs .fs-skinned .col-lg-12,#fs .fs-skinned .col-md-12,#fs .fs-skinned .col-sm-12,#fs .fs-skinned .col-12{padding-left:0!important;padding-right:0!important}

/* portal rows of boxes laid out with inline flex (the gym page…): on a narrow screen they wrap instead of running off the side */

#fs[data-theme=dark] .fs-skinned .label,#fs[data-theme=dark] .fs-skinned .badge{background:#2A3237!important;color:#D8DEE2!important}
#fs[data-theme=dark] .fs-skinned .label-info,#fs[data-theme=dark] .fs-skinned .badge-info{background:#22343C!important;color:#A8C8D4!important}
#fs[data-theme=dark] .fs-skinned .label-success,#fs[data-theme=dark] .fs-skinned .badge-success{background:#1E3429!important;color:#9FD4B8!important}
#fs[data-theme=dark] .fs-skinned .label-warning,#fs[data-theme=dark] .fs-skinned .badge-warning,#fs[data-theme=dark] .fs-skinned .label-important,#fs[data-theme=dark] .fs-skinned .label-danger{background:#3A2026!important;color:#F0AEB8!important}
#fs[data-theme=dark] .fs-skinned .alert{background:#242B30!important;color:#D8DEE2!important;border-color:#2E373D!important}
#fs[data-theme=dark] .fs-skinned .alert-success{background:#1E3429!important;color:#9FD4B8!important}
#fs[data-theme=dark] .fs-skinned .alert-danger,#fs[data-theme=dark] .fs-skinned .alert-error{background:#3A2026!important;color:#F0AEB8!important}
#fs[data-theme=dark] .fs-skinned .nav-tabs>li>a{background:#1C2226!important;color:#D8DEE2!important;border-color:#2E373D!important}
#fs[data-theme=dark] .fs-skinned .nav-tabs>li.active>a,#fs[data-theme=dark] .fs-skinned .nav-tabs>li>a.active{background:var(--accent,#2E4A55)!important;border-color:var(--accent,#2E4A55)!important;color:#FFF!important}

#fs .fs-skinned table:has(td.slp_stab_cell){border-collapse:separate!important;border-spacing:3px!important;background:none!important}
#fs .fs-skinned td.slp_stab_cell{--sc:#6B7A85;background:color-mix(in srgb,var(--sc) 15%,var(--card))!important;border:1px solid color-mix(in srgb,var(--sc) 45%,transparent)!important;border-left:4px solid var(--sc)!important;border-radius:7px;padding:5px 8px!important;color:var(--ink)!important;font-weight:600;font-size:12.5px;line-height:1.3;vertical-align:top;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#fs .fs-skinned td.slp_stab_cell div{font-weight:500;color:var(--ink2)!important;margin-top:2px}
#fs .fs-skinned td.slp_stab_cell .slp_icon{width:16px;height:16px;border-radius:3px;margin-left:6px}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=esilv]{--sc:#D0105F}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=iim]{--sc:#EF7D00}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=emlv]{--sc:#2D6BC4}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=all]{--sc:#6A4FB3}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=resa]{--sc:#2E8B6A}
#fs .fs-skinned td.slp_stab_cell[data-fs-school=resa] .float_right{display:none}
#fs[data-theme=dark] .fs-skinned td.slp_stab_cell{background:color-mix(in srgb,var(--sc) 24%,#1C2226)!important}

#fs .fs-rt{background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:6px 0 14px}
#fs .fs-rt-bar{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line);font-size:13px}
#fs .fs-rt-bar .fs-linkbtn{margin-left:auto;font-size:13px}
#fs .fs-rt-legend{display:inline-flex;align-items:center;gap:6px;color:var(--ink2)}
#fs .fs-rt-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;background:var(--sc);margin-left:8px}
#fs .fs-rt-scroll{overflow:auto;max-height:75vh}
#fs .fs-rt-grid{min-width:max-content}
#fs .fs-rt-row{display:flex;border-bottom:1px solid var(--line)}
#fs .fs-rt-room{position:sticky;left:0;z-index:2;flex:none;width:190px;padding:8px 12px;background:var(--card);border-right:1px solid var(--line);display:flex;flex-direction:column;gap:2px;font-size:13px;font-weight:600}
#fs .fs-rt-room a{color:var(--ink);text-decoration:none}
#fs .fs-rt-room a:hover{text-decoration:underline}
#fs .fs-rt-room small{font-weight:400;color:var(--muted);font-size:12px}
#fs .fs-rt-track{position:relative;flex:none;background-image:repeating-linear-gradient(90deg,var(--line) 0 1px,transparent 1px var(--px,96px)),repeating-linear-gradient(90deg,color-mix(in srgb,var(--line) 45%,transparent) 0 1px,transparent 1px calc(var(--px,96px)/4))}
#fs .fs-rt-head{position:sticky;top:0;z-index:3;background:var(--card)}
#fs .fs-rt-head .fs-rt-room{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;justify-content:center}
#fs .fs-rt-head .fs-rt-track{height:34px;background:none}
#fs .fs-rt-tick{position:absolute;top:9px;transform:translateX(-50%);font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
#fs .fs-rt-tick:first-child{transform:none;padding-left:4px}
#fs .fs-rt-slot{position:absolute;box-sizing:border-box;overflow:hidden;--sc:#6B7A85;background:color-mix(in srgb,var(--sc) 16%,var(--card));border:1px solid color-mix(in srgb,var(--sc) 50%,transparent);border-left:4px solid var(--sc);border-radius:7px;padding:4px 7px;display:flex;flex-direction:column;justify-content:center;font-size:12px;line-height:1.25;white-space:nowrap}
#fs .fs-rt-slot b{font-weight:600;color:var(--ink);overflow:hidden;text-overflow:ellipsis}
#fs .fs-rt-slot span{color:var(--ink2);overflow:hidden;text-overflow:ellipsis}
#fs[data-theme=dark] .fs-rt-slot{background:color-mix(in srgb,var(--sc) 26%,#1C2226)}
#fs [data-fs-school=esilv]{--sc:#D0105F}
#fs [data-fs-school=iim]{--sc:#EF7D00}
#fs [data-fs-school=emlv]{--sc:#2D6BC4}
#fs [data-fs-school=all]{--sc:#6A4FB3}
#fs [data-fs-school=resa]{--sc:#2E8B6A}


#fs .fs-skinned .fs-ptitle{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px 20px;font-family:'FS Display',sans-serif;font-size:30px;font-weight:700;line-height:1.2;margin:0 0 22px!important;color:var(--ink)}
#fs .fs-skinned .fs-ptitle .pull-right,#fs .fs-skinned .fs-ptitle .btn{float:none!important;font-family:inherit;font-size:14px;margin:0}
#fs .fs-skinned .panel-body>.row:has(.pull-right):first-child,#fs .fs-skinned .panel-body>.pull-right:first-child{display:flex;justify-content:flex-end;margin:0 0 14px}
#fs .fs-skinned .panel-body>.row:has(.pull-right):first-child .pull-right{float:none;display:flex;justify-content:flex-end;gap:8px}
#fs .fs-skinned .panel-body{padding:22px 24px!important}
#fs .fs-skinned form .form-group,#fs .fs-skinned form .form-group.row{display:grid;grid-template-columns:minmax(140px,200px) minmax(0,1fr);gap:8px 24px;align-items:start;margin:0 0 18px!important}
#fs .fs-skinned form .form-group>[class*=col-]{width:auto!important;max-width:none!important;flex:none!important;padding:0!important;margin:0!important;float:none!important}
#fs .fs-skinned form .form-group>[class*=offset-]{grid-column:2}
#fs .fs-skinned form .form-group>label,#fs .fs-skinned form .control-label{padding-top:10px;font-size:14px;font-weight:600;color:var(--ink);text-align:left!important}
#fs .fs-skinned .form-control,#fs .fs-skinned form select,#fs .fs-skinned form textarea,#fs .fs-skinned form input[type=text],#fs .fs-skinned form input[type=email],#fs .fs-skinned form input[type=date],#fs .fs-skinned form input[type=number]{display:block;width:100%;max-width:620px;min-height:42px;padding:9px 12px!important;font:inherit;font-size:14.5px;color:var(--ink)!important;background:var(--card)!important;border:1px solid var(--line)!important;border-radius:10px!important;box-shadow:none!important}
#fs .fs-skinned form textarea{min-height:120px;resize:vertical}
#fs .fs-skinned .form-control:focus,#fs .fs-skinned form select:focus,#fs .fs-skinned form textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
#fs .fs-skinned input[type=file]{padding:8px!important;min-height:0;border-style:dashed!important;cursor:pointer}
#fs .fs-skinned input[type=file]::file-selector-button{font:inherit;font-size:13.5px;font-weight:600;margin-right:12px;padding:7px 14px;border:0;border-radius:8px;background:var(--slate);color:#fff;cursor:pointer}
#fs .fs-skinned form .btn-primary,#fs .fs-skinned form button[type=submit]{min-height:42px;padding:9px 22px!important;font-size:14.5px}
#fs .fs-skinned table td:has(> input[type=checkbox]:only-child),#fs .fs-skinned table th:empty{width:44px}
#fs .fs-skinned input[type=checkbox],#fs .fs-skinned input[type=radio]{width:18px;height:18px;accent-color:var(--accent);vertical-align:middle}
/* the portal's "radio-custom" / "checkbox-custom" draw their own circle in the label and hide the real input off to the
   side: here the real input is shown in line with its label instead, and the drawn circle is removed (it doubled up) */
#fs .fs-skinned .radio-custom,#fs .fs-skinned .checkbox-custom{display:flex!important;align-items:center;gap:8px;padding-left:0!important;margin:4px 0!important;position:relative;min-height:28px}
#fs .fs-skinned .radio-custom input,#fs .fs-skinned .checkbox-custom input{position:static!important;opacity:1!important;margin:0!important;left:auto!important;top:auto!important;flex:none;cursor:pointer}
#fs .fs-skinned .radio-custom label,#fs .fs-skinned .checkbox-custom label{padding-left:0!important;margin:0!important;cursor:pointer;white-space:nowrap;line-height:1.3}
#fs .fs-skinned .radio-custom label::before,#fs .fs-skinned .radio-custom label::after,#fs .fs-skinned .checkbox-custom label::before,#fs .fs-skinned .checkbox-custom label::after{display:none!important;content:none!important}
#fs .fs-skinned .form-group:has(> .form-check-inline){display:flex;flex-wrap:wrap;align-items:center;gap:2px 20px}
#fs .fs-skinned .form-group > .form-check-inline{margin:0!important;display:inline-flex}
#fs .fs-skinned .table>thead>tr>th,#fs .fs-skinned .table>tbody>tr>td{padding:12px 14px!important;vertical-align:middle}
#fs .fs-skinned .alert{padding:14px 16px!important;border-radius:10px;margin:0 0 16px}


#fs .fs-skinned form table{margin-bottom:24px!important}
#fs .fs-skinned a.btn,#fs .fs-skinned a.btn:hover{text-decoration:none!important}
#fs .fs-skinned .btn .fa,#fs .fs-skinned .btn i{margin-right:6px}

#fs .fs-skinned .fs-roombar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:0 0 12px}
#fs .fs-skinned .fs-roomdate{display:flex;align-items:center;gap:8px}
#fs .fs-skinned .fs-roombar input#select_day{width:150px!important;max-width:150px;min-height:40px;margin:0!important}
#fs .fs-skinned .fs-roombar select#salle_dpt{width:auto!important;min-width:220px;max-width:320px;min-height:40px;margin:0!important;padding:8px 12px!important;border:1px solid var(--line)!important;border-radius:10px!important;background:var(--card)!important;color:var(--ink)!important;font:inherit;font-size:14px}
#fs .fs-skinned .fs-roombar #select_day_btn{min-height:40px;display:inline-flex;align-items:center;margin:0!important}
#fs .fs-skinned .fs-roomdays{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;margin:0 0 14px;padding-bottom:4px;scrollbar-width:thin}
#fs .fs-skinned .fs-roomdays a.btn{flex:none;margin:0!important;min-height:0!important;line-height:1.3!important;white-space:nowrap;padding:7px 14px!important;font-size:13.5px;border-radius:999px!important}
#fs .fs-skinned .fs-roomdays a.btn[aria-current]{background:var(--slate)!important;border-color:var(--slate)!important;color:#fff!important}
/* ===== Minimal style (Settings > Customization > Style): a technical-drawing look. White sheet with a dot grid,
   thin grey outlines, no fills or shadows, small uppercase labels, monochrome ink. Wallpapers are paused. ===== */
#fs.fs-min{--brand:#1C1F22!important;--slate:#1C1F22!important;--accent:#1C1F22!important;--bg:#FFFFFF!important;--card:#FFFFFF!important;--soft:#FAFAFA!important;--line:#C4C8CC!important;--line2:#E4E6E8!important;--ink:#1C1F22!important;--ink2:#33383D!important;--muted:#8A9096!important;--hover:#F3F4F5!important;--dot:#D3D6D9;
  --banner:#FFFFFF!important;--banner2:#FFFFFF!important;--on-banner:#1C1F22!important;--banner-hover:#F3F4F5!important;
  background:var(--bg) radial-gradient(circle,var(--dot) 1px,transparent 1.3px) 0 0/22px 22px!important}
#fs.fs-min[data-theme=dark]{--brand:#E6E8EA!important;--slate:#E6E8EA!important;--accent:#E6E8EA!important;--bg:#111315!important;--card:#111315!important;--soft:#16191B!important;--line:#4A5056!important;--line2:#2A2E32!important;--ink:#E6E8EA!important;--ink2:#CBD0D4!important;--muted:#8D949A!important;--hover:#1C2023!important;--dot:#2B3034;
  --banner:#111315!important;--banner2:#111315!important;--on-banner:#E6E8EA!important;--banner-hover:#1C2023!important}
#fs.fs-min .fs-top{background:var(--bg)!important;border-bottom:1px solid var(--line);-webkit-backdrop-filter:none;backdrop-filter:none}
#fs.fs-min .fs-top .fs-avatar,#fs.fs-min .fs-top .fs-checkin{background:transparent!important;color:var(--ink)!important;border:1px solid var(--ink)!important}
#fs.fs-min .fs-quick{border-right:1px solid var(--line)}
#fs.fs-min .fs-card,#fs.fs-min .fs-acard,#fs.fs-min .fs-dialog,#fs.fs-min .fs-ddmenu,#fs.fs-min .fs-toast,#fs.fs-min .fs-skinned .panel,#fs.fs-min .fs-skinned .card{background:var(--card)!important;border:1px solid var(--line)!important;box-shadow:none!important;border-radius:14px}
/* the Minimal style's typeface: Space Grotesk everywhere (icon fonts on portal pages are left alone) */
#fs.fs-min{font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
#fs.fs-min *:not(i):not(svg):not(path):not([class*="fa-"]):not([class^="icon-"]):not([class*=" icon-"]):not(.glyphicon):not([class*="wb-"]){font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
/* menu bar, menus and quick-access side bar in the same drawing-label style as the page titles */
#fs.fs-min .fs-top,#fs.fs-min .fs-top *,#fs.fs-min .fs-quick,#fs.fs-min .fs-quick *,#fs.fs-min .fs-ddmenu,#fs.fs-min .fs-ddmenu *,#fs.fs-min .fs-drawer,#fs.fs-min .fs-drawer *{font-family:"FS Grotesk","FS Inter",Inter,system-ui,sans-serif!important}
#fs.fs-min .fs-top .fs-mbtn,#fs.fs-min .fs-top .fs-checkin span{text-transform:uppercase;letter-spacing:.06em;font-size:12.5px;font-weight:600}
#fs.fs-min .fs-quick .fs-mitem,#fs.fs-min .fs-quick a{text-transform:uppercase;letter-spacing:.05em;font-size:12.5px;font-weight:500}
#fs.fs-min .fs-ddmenu .fs-mitem{font-size:14px}
#fs.fs-min .fs-ddmenu .fs-mhead{text-transform:uppercase;letter-spacing:.07em;font-size:11px}
/* the dot grid is only for the page: the menu bar and the side bar are plain */
#fs.fs-min .fs-top,#fs.fs-min .fs-quick,#fs.fs-min .fs-drawer{background:var(--bg)!important;background-image:none!important}
#fs.fs-min h1,#fs.fs-min h2,#fs.fs-min h3{letter-spacing:.04em;text-transform:uppercase}
#fs.fs-min h1{font-size:clamp(18px,2.2vw,22px);font-weight:700}
#fs.fs-min h2{font-size:13px;font-weight:700;letter-spacing:.07em}
#fs.fs-min h3{font-size:12.5px;font-weight:700;letter-spacing:.06em}
#fs.fs-min .fs-head .fs-muted,#fs.fs-min .fs-card-h .fs-muted{font-size:12px;letter-spacing:.03em}
#fs.fs-min .fs-btn,#fs.fs-min .fs-btn-ghost{background:transparent!important;color:var(--ink)!important;border:1px solid var(--ink)!important;border-radius:6px;min-height:38px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;box-shadow:none}
#fs.fs-min .fs-btn:hover{background:var(--ink)!important;color:var(--bg)!important}
#fs.fs-min .fs-btn[aria-pressed=true]{background:var(--ink)!important;color:var(--bg)!important}
#fs.fs-min .fs-btn.fs-btn-warn{background:#B3261E!important;color:#FFF!important;border-color:#B3261E!important}
#fs.fs-min .fs-seg{border-color:var(--ink);border-radius:6px}
#fs.fs-min .fs-seg button{font-size:12px;letter-spacing:.06em;text-transform:uppercase;background:transparent}
#fs.fs-min .fs-seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
#fs.fs-min .fs-chip{background:transparent!important;border:1px solid currentColor;border-radius:4px;letter-spacing:.04em;text-transform:uppercase;font-size:11px}
#fs.fs-min .fs-fchip{--c:var(--ink)!important;background:transparent;border-width:1px;border-radius:6px;min-height:34px;font-size:12px;letter-spacing:.05em;text-transform:uppercase}
#fs.fs-min .fs-fchip[aria-pressed=true]{background:var(--ink);color:var(--bg)}
#fs.fs-min .fs-mode{background:transparent!important;border:1px solid var(--line);border-radius:4px}
#fs.fs-min table th{text-transform:uppercase;letter-spacing:.05em;font-size:11px}
#fs.fs-min .fs-skinned .table td,#fs.fs-min .fs-skinned .table th{border:1px solid var(--line)!important}
#fs.fs-min .fs-skinned .table-striped tbody tr:nth-child(odd) td{background:transparent!important}
#fs.fs-min .fs-blk,#fs.fs-min .fs-mi{background-color:var(--card)!important;border-width:1px!important}
#fs.fs-min[data-theme=dark] .fs-blk,#fs.fs-min[data-theme=dark] .fs-mi,#fs.fs-min[data-theme=dark] .fs-chip{color:var(--ink)!important;border-color:#8D949A!important}
/* in Minimal, each class keeps its colour (type, or floor when "colours by floor" is on) as its outline and a bar on the left */
#fs.fs-min .fs-blk,#fs.fs-min .fs-mi{box-shadow:inset 3px 0 0 var(--kl,transparent)!important}
#fs.fs-min[data-theme=dark] .fs-blk[style*="--kl"],#fs.fs-min[data-theme=dark] .fs-mi[style*="--kl"]{border-color:var(--kl)!important}
#fs.fs-min .fs-day{background:repeating-linear-gradient(var(--line2) 0 1px,transparent 1px 44px)}
#fs.fs-min .fs-dh{border-bottom:1px solid var(--ink)}
#fs.fs-min .fs-dh.fs-today b,#fs.fs-min .fs-mn.fs-today{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
#fs.fs-min .fs-now{background:var(--ink);height:1px}
#fs.fs-min input,#fs.fs-min select,#fs.fs-min textarea{border-radius:6px!important;box-shadow:none!important}
#fs.fs-min .fs-switch{border:1px solid var(--ink);background:transparent}
#fs.fs-min .fs-switch i{background:var(--ink)}
#fs.fs-min .fs-switch[aria-checked=true]{background:var(--ink)}
#fs.fs-min .fs-switch[aria-checked=true] i{background:var(--bg)}
#fs.fs-min .fs-foot{border-top:1px solid var(--line);background:transparent}
/* Style picker */
#fs .fs-looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
#fs .fs-lookb{display:flex;flex-direction:column;gap:8px;padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);cursor:pointer;text-align:left;font-weight:600;font-size:14px}
#fs .fs-lookb[aria-checked=true]{border-color:var(--ink);box-shadow:0 0 0 2px var(--ink) inset}
#fs .fs-lookp{display:block;height:84px;border-radius:8px;border:1px solid var(--line);position:relative;overflow:hidden}
#fs .fs-lookp.std{background:#F4F5F3}
#fs .fs-lookp.std::before{content:"";position:absolute;left:0;right:0;top:0;height:18px;background:#7A1F2B}
#fs .fs-lookp.std::after{content:"";position:absolute;left:14px;top:30px;width:58%;height:40px;border-radius:7px;background:#FFF;box-shadow:0 1px 3px rgba(0,0,0,.12)}
#fs .fs-lookp.min{background:#FFF radial-gradient(circle,#CDD1D4 1px,transparent 1.3px) 0 0/10px 10px}
#fs .fs-lookp.min::before{content:"";position:absolute;left:0;right:0;top:18px;border-top:1px solid #1C1F22}
#fs .fs-lookp.min::after{content:"";position:absolute;left:14px;top:30px;width:58%;height:40px;border-radius:7px;border:1px solid #6F767C}
`;
