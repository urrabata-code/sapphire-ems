(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(r){if(r.ep)return;r.ep=!0;const a=s(r);fetch(r.href,a)}})();async function Yt(e,t={},s){return window.__TAURI_INTERNALS__.invoke(e,t,s)}const Ze=typeof window<"u"&&!!window.__TAURI_INTERNALS__,$t="/api/v1";class Vt extends Error{constructor({status:t=0,message:s="Something went wrong.",errors:i=null}={}){super(s),this.status=t,this.errors=i}get messages(){if(this.errors&&typeof this.errors=="object"){const t=Object.entries(this.errors).filter(([s])=>s!=="detail").flatMap(([,s])=>s).filter(Boolean);if(t.length)return t}return[this.message]}}const wt=new Set,zt=e=>wt.add(e);function _t(){const e=document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);return e?decodeURIComponent(e[1]):""}async function Kt(){_t()||await fetch("/sanctum/csrf-cookie",{credentials:"same-origin"})}async function ce(e,t,s=null,i=null,{raw:r=!1}={}){const a=new URL($t+t,location.origin);i&&Object.entries(i).forEach(([u,d])=>{d!==""&&d!=null&&a.searchParams.set(u,d)}),e!=="GET"&&await Kt();let o;try{o=await fetch(a,{method:e,credentials:"same-origin",headers:{Accept:"application/json",...s?{"Content-Type":"application/json"}:{},...e!=="GET"?{"X-XSRF-TOKEN":_t()}:{}},body:s&&e!=="GET"?JSON.stringify(s):void 0})}catch(u){throw{status:0,message:"Cannot reach the Sapphire API. Check your internet connection and try again.",errors:{detail:[String(u)]}}}if(r&&o.ok)return o;const c=await o.json().catch(()=>({}));if(o.ok)return c;throw o.status===419?{status:401,message:"Your session has expired. Please sign in again."}:{status:o.status,message:c.message||`Request failed (${o.status}).`,errors:c.errors||null}}function ct(e,t){const s=document.createElement("a");return s.href=URL.createObjectURL(e),s.download=t,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),t}const Zt={api_request:({method:e,path:t,body:s,query:i})=>ce(e,t,s,i),public_request:({method:e,path:t,body:s})=>ce(e,t,s),login:({login:e,password:t})=>ce("POST","/auth/login",{login:e,password:t,session:!0}),logout:()=>ce("POST","/auth/logout").catch(()=>null),has_session:async()=>{try{return await ce("GET","/auth/me"),!0}catch{return!1}},get_config:()=>({api_base_url:location.origin+$t}),test_connection:()=>ce("GET","/health"),download_file:async({path:e,suggestedName:t})=>ct(await(await ce("GET",e,null,null,{raw:!0})).blob(),t),save_text_file:({content:e,suggestedName:t})=>ct(new Blob([e],{type:"text/plain;charset=utf-8"}),t),show_notification:({title:e,body:t,link:s,icon:i})=>{if(!("Notification"in window)||Notification.permission!=="granted")return;const r=new Notification(e,{body:t,icon:i,tag:`sapphire-${e}-${t}`.slice(0,120)});r.onclick=()=>{window.focus(),s&&(location.hash=s),r.close()}}};async function z(e,t={}){try{return Ze?await Yt(e,t):await Zt[e](t)}catch(s){const i=new Vt(typeof s=="object"&&s?s:{message:String(s)});throw i.status===401&&e!=="login"&&e!=="has_session"&&wt.forEach(r=>r(i)),i}}const Te=(e,t,s=null,i=null)=>{const r=i?Object.fromEntries(Object.entries(i).filter(([,a])=>a!=null).map(([a,o])=>[a,String(o)])):null;return z("api_request",{method:e,path:t,body:s,query:r})},T=(e,t)=>Te("GET",e,null,t),R=(e,t={})=>Te("POST",e,t),J=(e,t={})=>Te("PUT",e,t),Jt=(e,t={})=>Te("PATCH",e,t),fe=e=>Te("DELETE",e),Oe=(e,t={})=>z("public_request",{method:"POST",path:e,body:t}),Qt=e=>z("public_request",{method:"GET",path:e,body:null}),Xt=(e,t)=>z("login",{login:e,password:t}),ea=()=>z("logout"),ta=()=>z("has_session"),dt=()=>z("get_config"),aa=()=>z("test_connection"),na=e=>z("set_api_base_url",{url:e}),sa=(e,t)=>z("download_file",{path:e,suggestedName:t}),St=(e,t)=>z("save_text_file",{content:e,suggestedName:t}),Be=(e,t,s,i)=>z("show_notification",{title:e,body:t,link:s,icon:i}),E={user:null,lookups:null,unread:0},Je={superadmin:"Super Admin",hr_manager:"HR Manager",team_lead:"Team Lead",employee:"Employee"},oa={superadmin:"primary",hr_manager:"info",team_lead:"warning",employee:"success"},Ae=()=>E.user?.role||"employee",We=(e=Ae())=>Je[e]||e,G=()=>Ae()==="superadmin",ia=()=>Ae()==="hr_manager",kt=()=>Ae()==="team_lead",ra=()=>G()||ia(),re=ra;function la(){try{localStorage.removeItem("sapphire.mode")}catch{}}const Lt="/app/assets/logo-wide-R8d_lyAz.png",n={card:"bg-light-surface-container-lowest border border-light-outline-variant rounded-md",btnPrimary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnPrimarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnSecondary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnSecondarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnDangerSm:"inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-state-change",btnIcon:"inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change",input:"w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",inputMono:"w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",label:"font-label text-label-md text-light-on-surface",hint:"font-body text-body-sm text-light-on-surface-variant",sectionHead:"flex items-center gap-2 pb-3 border-b border-light-outline-variant",th:"px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap",td:"px-4 py-3.5 font-body text-body-md text-light-on-surface",tdMono:"px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap",dt:"font-label text-label-sm text-light-on-surface-variant uppercase"},pt={success:"bg-success-container text-on-success-container",warning:"bg-warning-container text-on-warning-container",info:"bg-info-container text-on-info-container",error:"bg-light-error-container text-light-on-error-container",neutral:"bg-light-surface-container text-light-on-surface-variant",primary:"bg-light-primary-container text-light-on-primary-container"};function l(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}const p=(e,t="text-[20px]")=>`<span class="material-symbols-outlined ${t}" aria-hidden="true">${l(e)}</span>`,A=(e,t="neutral",s="")=>`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${pt[t]||pt.neutral} font-label text-label-sm whitespace-nowrap ${s}">${l(e)}</span>`;function ee(e,t="w-9 h-9",s="text-label-md"){const i=e?.name||"?";if(e?.avatar_url)return`<img src="${l(e.avatar_url)}" alt="${l(i)}" class="${t} rounded-full object-cover border border-light-outline-variant shrink-0">`;const r=i.split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0].toUpperCase()).join("");return`<span class="${t} rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant inline-flex items-center justify-center font-label ${s} shrink-0" aria-label="${l(i)}">${l(r)}</span>`}const Qe=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],te=e=>String(e).padStart(2,"0");function ne(e){if(!e)return null;if(e instanceof Date)return e;if(/^\d{4}-\d{2}-\d{2}$/.test(e)){const[s,i,r]=e.split("-").map(Number);return new Date(s,i-1,r)}const t=new Date(e);return Number.isNaN(t.getTime())?null:t}const se=e=>{const t=ne(e);return t?`${te(t.getDate())}/${te(t.getMonth()+1)}/${t.getFullYear()}`:"—"},ae=e=>{const t=ne(e);return t?`${te(t.getDate())} ${Qe[t.getMonth()]} ${t.getFullYear()}`:"—"},Et=e=>{const t=ne(e);return t?`${te(t.getDate())} ${Qe[t.getMonth()]}`:"—"},Dt=e=>{const t=ne(e);return t?Qe[t.getMonth()]:""},Tt=e=>{const t=ne(e);return t?te(t.getDate()):""};function C(e){if(!e)return"—";let t,s;if(/^\d{2}:\d{2}/.test(e))[t,s]=e.split(":").map(Number);else{const r=ne(e);if(!r)return"—";t=r.getHours(),s=r.getMinutes()}const i=t>=12?"PM":"AM";return`${te((t+11)%12+1)}:${te(s)} ${i}`}const ue=e=>e==null||e===""?"—":`PKR ${Number(e).toLocaleString("en-US",{maximumFractionDigits:0})}`,D=e=>`${Number(e).toLocaleString("en-US",{maximumFractionDigits:1})}`,Pe=(e,t)=>e==null||t==null?"—":`${Math.abs(e).toFixed(4)}° ${e>=0?"N":"S"}, ${Math.abs(t).toFixed(4)}° ${t>=0?"E":"W"}`,Q=()=>{const e=new Date;return`${e.getFullYear()}-${te(e.getMonth()+1)}-${te(e.getDate())}`};function ca(e){const t=ne(e);if(!t)return"";const s=new Date;let i=s.getFullYear()-t.getFullYear(),r=s.getMonth()-t.getMonth(),a=s.getDate()-t.getDate();return a<0&&(r-=1,a+=new Date(s.getFullYear(),s.getMonth(),0).getDate()),r<0&&(i-=1,r+=12),`${i} yr, ${r} mo, ${a} d`}function S(e,t,s,i){e.addEventListener(t,r=>{const a=r.target.closest(s);a&&e.contains(a)&&i(r,a)})}function N(e){const t={};for(const s of e.elements)if(!(!s.name||s.disabled))if(s.type==="checkbox")t[s.name]=s.checked;else{if(s.type==="file")continue;t[s.name]=s.value.trim()===""?null:s.value.trim()}return t}function he(e,t){for(const s of e.elements){if(!s.name||!(s.name in t))continue;const i=t[s.name];s.type==="checkbox"?s.checked=!!i:s.value=i??""}}function j(e,t){e.querySelectorAll("[data-error-for]").forEach(r=>r.remove()),e.querySelectorAll(".ring-light-error").forEach(r=>r.classList.remove("ring-1","ring-light-error","border-light-error"));const s=t?.errors||{};let i=[];for(const[r,a]of Object.entries(s)){if(r==="detail")continue;const o=r.split(".")[0],c=e.querySelector(`[name="${CSS.escape(o)}"]`);c?(c.classList.add("ring-1","ring-light-error","border-light-error"),c.insertAdjacentHTML("afterend",`<span data-error-for="${l(o)}" class="font-body text-body-sm text-light-error">${l([].concat(a)[0])}</span>`)):i=i.concat(a)}Object.keys(s).filter(r=>r!=="detail").length||(i=[t?.message||"Something went wrong."]),i.length&&$(i.join(" · "),"error",6e3),e.querySelector(".ring-light-error")?.focus()}async function M(e,t){if(!e)return t();const s=e.innerHTML;e.disabled=!0,e.innerHTML=`${p("progress_activity","text-[18px] spin")}<span>Working…</span>`;try{return await t()}finally{e.disabled=!1,e.innerHTML=s}}function $(e,t="success",s=3800){const i=document.getElementById("toasts"),r={success:"bg-light-inverse-surface text-light-inverse-on-surface",error:"bg-light-error text-light-on-error",info:"bg-light-inverse-surface text-light-inverse-on-surface"}[t],a={success:"check_circle",error:"error",info:"info"}[t],o=document.createElement("div");o.setAttribute("role",t==="error"?"alert":"status"),o.className=`pointer-events-auto fade-in max-w-md flex items-start gap-2.5 px-4 py-3 rounded-DEFAULT shadow-lg ${r} font-body text-body-md`,o.innerHTML=`${p(a,"text-[20px] shrink-0")}<span>${l(e)}</span>`,i.appendChild(o),setTimeout(()=>{o.style.opacity="0",o.style.transition="opacity 150ms",setTimeout(()=>o.remove(),160)},s)}function H({title:e,subtitle:t="",body:s="",width:i="max-w-2xl",onMount:r}={}){const a=document.createElement("div");a.className="fixed inset-0 z-[60] bg-light-on-surface/40 flex items-center justify-center p-3 sm:p-4",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.innerHTML=`
    <div class="fade-in bg-light-surface-container-lowest border border-light-outline-variant rounded-md ${i} w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
      <div class="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <h2 class="font-headline text-headline-md text-light-on-surface">${l(e)}</h2>
          ${t?`<p class="font-body text-body-sm text-light-on-surface-variant">${l(t)}</p>`:""}
        </div>
        <button type="button" data-close aria-label="Close" class="${n.btnIcon}">${p("close")}</button>
      </div>
      <div data-body>${s}</div>
    </div>`;const o=()=>{a.remove(),document.removeEventListener("keydown",c)},c=d=>{d.key==="Escape"&&o()};a.addEventListener("click",d=>{(d.target===a||d.target.closest("[data-close]"))&&o()}),document.addEventListener("keydown",c),document.body.appendChild(a);const u={el:a,body:a.querySelector("[data-body]"),close:o};return r?.(u),a.querySelector("input, select, textarea")?.focus(),u}function oe({title:e="Are you sure?",message:t="",confirmText:s="Confirm",danger:i=!1}={}){return new Promise(r=>{let a=!1;H({title:e,width:"max-w-md",body:`<p class="font-body text-body-md text-light-on-surface-variant">${l(t)}</p>
        <div class="flex justify-end gap-3 pt-5">
          <button type="button" data-no class="${n.btnSecondarySm}">Cancel</button>
          <button type="button" data-yes class="${i?"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90":n.btnPrimarySm}">${l(s)}</button>
        </div>`,onMount:({el:c,close:u})=>{c.querySelector("[data-yes]").addEventListener("click",()=>{a=!0,u(),r(!0)}),c.querySelector("[data-no]").addEventListener("click",()=>{u()}),new MutationObserver((d,m)=>{c.isConnected||(m.disconnect(),a||r(!1))}).observe(document.body,{childList:!0})}}).el.querySelector("[data-yes]").focus()})}function h(e,t,{hint:s="",required:i=!1,span:r=""}={}){return`<label class="flex flex-col gap-1.5 ${r}">
    <span class="${n.label}">${l(e)}${i?' <span class="text-light-error">*</span>':""}</span>
    ${t}
    ${s?`<span class="${n.hint}">${l(s)}</span>`:""}
  </label>`}const y=(e,{type:t="text",value:s="",placeholder:i="",attrs:r="",mono:a=!1}={})=>`<input name="${l(e)}" type="${l(t)}" value="${l(s)}" placeholder="${l(i)}" class="${a?n.inputMono:n.input}" ${r}>`,P=(e,t,s="",i="")=>`<select name="${l(e)}" class="${n.input}" ${i}>${t.map(r=>{const[a,o]=Array.isArray(r)?r:[r.value??r.id,r.label??r.name];return`<option value="${l(a??"")}" ${String(a??"")===String(s??"")?"selected":""}>${l(o)}</option>`}).join("")}</select>`,ge=(e,{value:t="",rows:s=3,placeholder:i=""}={})=>`<textarea name="${l(e)}" rows="${s}" placeholder="${l(i)}" class="${n.input}">${l(t)}</textarea>`,O=(e="Loading…")=>`<div class="flex items-center justify-center gap-2 py-16 text-light-on-surface-variant font-body text-body-md">${p("progress_activity","text-[22px] spin")}${l(e)}</div>`,I=(e,t,s="")=>`<div class="flex flex-col items-center justify-center text-center gap-2 py-10 px-6">
  <span class="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p(e,"text-[24px]")}</span>
  <p class="font-title text-title-sm text-light-on-surface">${l(t)}</p>
  ${s?`<p class="${n.hint} max-w-sm">${l(s)}</p>`:""}</div>`,Y=e=>`<div class="${n.card} p-6 flex items-start gap-3">
  <span class="text-light-error">${p("cloud_off","text-[24px]")}</span>
  <div><p class="font-title text-title-sm text-light-on-surface">Could not load this page</p>
  <p class="${n.hint}">${l(e?.message||e)}</p>
  <button type="button" data-action="retry" class="${n.btnSecondarySm} mt-3">${p("refresh","text-[18px]")}Try again</button></div></div>`;function Xe(e,t){return new Promise((s,i)=>{if(t&&e.size>t){i(new Error(`File is larger than ${Math.round(t/1048576)} MB.`));return}const r=new FileReader;r.onload=()=>s({name:e.name,data:String(r.result).split(",")[1]||""}),r.onerror=()=>i(new Error("Could not read the file.")),r.readAsDataURL(e)})}function Ge(e){const t={pending:["Pending","warning"],approved:["Approved","success"],declined:["Declined","error"],cancelled:["Cancelled","neutral"]},[s,i]=t[e]||[e,"neutral"];return A(s,i,"text-label-md")}function Ne(e){if(!e)return A("Not checked in","neutral");const t=e.check_in_distance_m;switch(e.status){case"on_time":return A((t!=null?`On Time · Verified (${t}m)`:"On Time · Verified")+(e.early_leave?" · Left early":""),e.early_leave?"warning":"success");case"late":return A(`Late (+${e.late_minutes}m)${e.early_leave?" · Left early":""}`,e.early_leave?"error":"warning");case"outside":return A(t!=null?`Outside Geofence (${t}m)`:"Outside Geofence","error");case"remote":return A("Remote / Work From Home","info");default:return A(e.status,"neutral")}}const At=e=>({all_hands:"info",training:"warning",holiday:"error",offsite:"success"})[e]||"neutral",De="/app/assets/mark-DBRmCB_N.png",qt={events:"#/company",leave:"#/leave",profile:"#/profile",team:"#/team",attendance:"#/attendance",registrations:"#/registrations",employees:"#/employees"},jt=()=>`sapphire.notif.seen.${E.user?.id}`,da=()=>{try{return Number(localStorage.getItem(jt()))||0}catch{return 0}},pa=e=>{try{localStorage.setItem(jt(),String(e))}catch{}};let He=!1;async function ua(e){if(!E.user||!e||He)return;const t=da();if(!(e<=t)){He=!0;try{const s=!t,{notifications:i}=await T("/notifications"),r=i.filter(a=>a.id>t&&!a.read&&(!s||Date.now()-Date.parse(a.created_at)<900*1e3)).reverse();if(pa(e),!r.length)return;if(r.length>3){await Be(`${r.length} new notifications`,r.slice(-3).map(a=>a.title).join(" · "),"#/company",De);return}for(const a of r)await Be(a.title,a.body||"",qt[a.link]||"#/company",De)}catch{}finally{He=!1}}}function ma(){if(Ze||!("Notification"in window)||Notification.permission!=="default")return;try{if(localStorage.getItem("sapphire.notif.prompt")==="later")return}catch{}if(document.getElementById("notif-offer"))return;const e=document.createElement("div");e.id="notif-offer",e.setAttribute("role","dialog"),e.className="fixed z-[55] bottom-4 right-4 left-4 sm:left-auto sm:w-96 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-4 flex gap-3 fade-in",e.innerHTML=`
    <span class="w-10 h-10 rounded-full bg-info-container text-light-primary-container flex items-center justify-center shrink-0">${p("notifications_active","text-[22px]")}</span>
    <div class="flex flex-col gap-2 min-w-0">
      <p class="font-title text-title-sm text-light-on-surface">Turn on pop-up notifications?</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">See leave requests, approvals and other updates even when this tab is in the background.</p>
      <div class="flex gap-2 pt-1">
        <button type="button" data-yes class="${n.btnPrimarySm}">${p("notifications","text-[18px]")}Turn on</button>
        <button type="button" data-no class="${n.btnSecondarySm}">Not now</button>
      </div>
    </div>`,document.body.appendChild(e),e.querySelector("[data-yes]").addEventListener("click",async()=>{e.remove();try{await Notification.requestPermission()==="granted"&&Be("Notifications are on","You will get a pop-up for new leave requests and decisions.","#/company",De)}catch{}}),e.querySelector("[data-no]").addEventListener("click",()=>{e.remove();try{localStorage.setItem("sapphire.notif.prompt","later")}catch{}})}function fa(){document.getElementById("notif-offer")?.remove()}const ha=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company","events"]},{href:"#/employees",icon:"badge",label:"Employees & Profiles",match:["employees"]},{href:"#/registrations",icon:"how_to_reg",label:"Registrations",match:["registrations"],badge:"registrations"},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Attendance",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"Leave & Policies",match:["leave"]}],ga=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company"]},{href:"#/profile",icon:"badge",label:"My Profile",match:["profile"]},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Check-In",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"My Leave",match:["leave"]}];let Ye=!1,q={},ut=!1;function ya(e){const t=document.createElement("div");if(t.className="h-full",e.replaceChildren(t),t.innerHTML=`
  <div class="h-full flex bg-light-surface text-light-on-surface">
    <div id="sidebar-backdrop" class="fixed inset-0 z-40 bg-light-on-surface/40 hidden lg:hidden" aria-hidden="true"></div>
    <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full lg:translate-x-0 lg:static lg:z-auto lg:w-64 shrink-0 h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-[transform,width] duration-state-change">
      <div class="min-h-0 flex flex-col">
        <div class="h-20 px-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <img id="sidebar-logo" src="${Lt}" alt="Sapphire Technologies" class="h-10 w-auto object-contain">
          <img id="sidebar-mark" src="${De}" alt="Sapphire" class="hidden w-8 h-8 object-contain">
          <button type="button" data-action="toggle-sidebar" aria-label="Collapse sidebar" class="${n.btnIcon} shrink-0 hidden lg:inline-flex">
            <span id="sidebar-toggle-icon" class="material-symbols-outlined text-[20px]" aria-hidden="true">menu_open</span>
          </button>
          <button type="button" data-action="close-drawer" aria-label="Close menu" class="${n.btnIcon} shrink-0 lg:hidden">${p("close")}</button>
        </div>
        <nav id="app-nav" class="p-3 flex flex-col gap-1 overflow-y-auto" aria-label="Main navigation"></nav>
      </div>
      <div class="p-3 border-t border-light-outline-variant relative">
        <button type="button" data-action="user-menu" class="sidebar-user-card w-full text-left flex items-center gap-3 px-2 py-2 rounded-DEFAULT bg-light-surface-container-low hover:bg-light-surface-container transition-colors duration-state-change">
          <span id="sidebar-avatar"></span>
          <div class="sidebar-label min-w-0 flex-1">
            <p id="sidebar-user-name" class="font-title text-title-sm text-light-on-surface truncate"></p>
            <p id="sidebar-user-role" class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate"></p>
          </div>
          <span class="sidebar-label text-light-on-surface-variant">${p("unfold_more","text-[18px]")}</span>
        </button>
        <div id="user-menu" class="hidden absolute bottom-full left-3 right-3 mb-2 z-30 ${n.card} shadow-lg p-1.5 flex flex-col"></div>
      </div>
    </aside>

    <div class="flex-1 min-w-0 flex flex-col h-full">
      <header class="h-16 shrink-0 bg-light-surface-container-lowest border-b border-light-outline-variant px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 z-20">
        <div class="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button type="button" data-action="open-drawer" aria-label="Open menu" aria-controls="app-sidebar" aria-expanded="false" class="${n.btnIcon} shrink-0 lg:hidden">${p("menu")}</button>
          <span id="page-title" class="font-title text-title-md text-light-on-surface truncate"></span>
          <span id="role-badge" class="hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap"></span>
        </div>
        <div class="flex items-center gap-1 sm:gap-3 shrink-0">
          <button type="button" data-action="help" aria-label="Help" class="${n.btnIcon}">${p("help_outline")}</button>
          <div class="relative">
            <button type="button" data-action="notifications" aria-label="Notifications" class="${n.btnIcon} relative">
              ${p("notifications")}
              <span id="notif-dot" class="hidden absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-light-error text-light-on-error font-label text-[10px] leading-4 text-center"></span>
            </button>
            <div id="notif-panel" class="hidden absolute right-0 top-full mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 z-30 ${n.card} shadow-lg"></div>
          </div>
        </div>
      </header>
      <div id="main-scroll" class="flex-1 overflow-y-auto">
        <main id="app-main" class="p-3 sm:p-6 max-w-7xl w-full mx-auto"></main>
      </div>
    </div>
  </div>`,q={app:t,sidebar:t.querySelector("#app-sidebar"),nav:t.querySelector("#app-nav"),main:t.querySelector("#app-main"),scroll:t.querySelector("#main-scroll"),title:t.querySelector("#page-title"),badge:t.querySelector("#role-badge"),userMenu:t.querySelector("#user-menu"),notifPanel:t.querySelector("#notif-panel")},S(t,"click",'[data-action="toggle-sidebar"]',va),S(t,"click",'[data-action="open-drawer"]',()=>me(!0)),S(t,"click",'[data-action="close-drawer"]',()=>me(!1)),S(t,"click","#sidebar-backdrop",()=>me(!1)),S(t,"click","#app-nav a",()=>me(!1)),S(t,"click",'[data-action="help"]',wa),S(t,"click",'[data-action="notifications"]',$a),S(t,"click",'[data-action="user-menu"]',()=>{q.notifPanel.classList.add("hidden"),q.userMenu.classList.toggle("hidden")}),!ut)ut=!0;else return s();return document.addEventListener("click",i=>{i.target.closest('#user-menu, [data-action="user-menu"]')||q.userMenu?.classList.add("hidden"),i.target.closest('#notif-panel, [data-action="notifications"]')||q.notifPanel?.classList.add("hidden")}),s();function s(){return ba(t),Mt(),q}}function ba(e){S(e,"click",'[data-action="change-password"]',()=>{q.userMenu.classList.add("hidden"),_a()}),S(e,"click",'[data-action="logout"]',async()=>{q.userMenu.classList.add("hidden"),await ea().catch(()=>{}),window.dispatchEvent(new CustomEvent("sapphire:logout"))})}function Mt(){const e=E.user,t=re(),s={superadmin:"bg-light-primary-container text-light-on-primary-container",hr_manager:"bg-info-container text-on-info-container",team_lead:"bg-warning-container text-on-warning-container",employee:"bg-success-container text-on-success-container"}[Ae()];q.nav.innerHTML=xa(),document.getElementById("sidebar-avatar").innerHTML=ee(e,"w-9 h-9"),document.getElementById("sidebar-user-name").textContent=e.name,document.getElementById("sidebar-user-role").textContent=`ID: ${e.employee_code} · ${We()}`,q.badge.textContent=`Role: ${We()}`,q.badge.className=`hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${s}`,q.userMenu.innerHTML=`
    <div class="px-3 py-2 border-b border-light-outline-variant mb-1">
      <p class="font-title text-title-sm text-light-on-surface truncate">${l(e.name)}</p>
      <p class="font-body text-body-sm text-light-on-surface-variant truncate">${l(e.email)}</p>
    </div>
    <a href="${t?`#/employees/${e.id}`:"#/profile"}" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface">${p("person","text-[18px]")}My profile</a>
    <button type="button" data-action="change-password" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface text-left">${p("lock_reset","text-[18px]")}Change password</button>
    <button type="button" data-action="logout" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-error-container font-label text-label-md text-light-error text-left">${p("logout","text-[18px]")}Sign out</button>`,et(),Pt(),tt(E.unread),at(E.pendingRegistrations)}function xa(){const e=re()?ha:ga,t=i=>`
    <a href="${i.href}" data-match="${i.match.join(",")}" title="${l(i.label)}" class="sidebar-nav-link flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change">
      ${p(i.icon,"text-[20px] shrink-0")}<span class="sidebar-label flex-1">${l(i.label)}</span>
      ${i.badge?`<span data-nav-badge="${i.badge}" class="hidden min-w-[20px] px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm text-center tabular-nums"></span>`:""}
    </a>`;let s=e.map(t).join("");return kt()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">My Team</span>
      ${t({href:"#/team",icon:"groups",label:"Team & Approvals",match:["team"]})}
    </div>`),G()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Admin Controls</span>
      ${t({href:"#/settings",icon:"admin_panel_settings",label:"RBAC & Policies",match:["settings"]})}
    </div>`),s}function Pt(){const e=location.hash.replace(/^#\//,"").split("/")[0]||"company";q.nav?.querySelectorAll(".sidebar-nav-link").forEach(t=>{const s=t.dataset.match.split(",").includes(e);t.toggleAttribute("aria-current",s),t.classList.toggle("bg-light-primary-container",s),t.classList.toggle("text-light-on-primary-container",s),t.classList.toggle("text-light-on-surface-variant",!s),t.classList.toggle("hover:bg-light-surface-container-low",!s),t.classList.toggle("hover:text-light-on-surface",!s)})}const Ct=()=>window.matchMedia("(min-width: 1024px)").matches;function me(e){if(!q.sidebar?.isConnected)return;const t=e&&!Ct();q.sidebar.classList.toggle("-translate-x-full",!t),q.sidebar.classList.toggle("translate-x-0",t),q.sidebar.classList.toggle("shadow-2xl",t),document.getElementById("sidebar-backdrop")?.classList.toggle("hidden",!t),q.app.querySelector('[data-action="open-drawer"]')?.setAttribute("aria-expanded",String(t)),t&&q.sidebar.querySelector("a, button")?.focus()}window.addEventListener("keydown",e=>{e.key==="Escape"&&me(!1)});window.addEventListener("hashchange",()=>me(!1));window.matchMedia("(min-width: 1024px)").addEventListener("change",()=>{me(!1),et()});function va(){Ye=!Ye,et()}function et(){if(!q.sidebar?.isConnected)return;const e=Ye&&Ct();q.sidebar.classList.toggle("lg:w-20",e),q.sidebar.classList.toggle("lg:w-64",!e),document.getElementById("sidebar-logo").classList.toggle("hidden",e),document.getElementById("sidebar-toggle-icon").textContent=e?"menu":"menu_open",q.sidebar.querySelectorAll(".sidebar-label").forEach(t=>t.classList.toggle("hidden",e)),q.sidebar.querySelectorAll(".sidebar-nav-link, .sidebar-user-card").forEach(t=>t.classList.toggle("justify-center",e))}function X(e){q.title.textContent=e,document.title=`${e} — Sapphire EMS`;const t=document.createElement("div");return t.className="flex flex-col gap-6 fade-in",q.main.replaceChildren(t),q.scroll.scrollTop=0,Pt(),t}function tt(e){E.unread=e||0;const t=document.getElementById("notif-dot");t&&(t.classList.toggle("hidden",!E.unread),t.textContent=E.unread>9?"9+":String(E.unread))}async function Ve(){try{const e=await T("/auth/me");tt(e.unread_notifications),at(e.pending_registrations),ua(e.latest_notification_id)}catch{}}function at(e){E.pendingRegistrations=e||0;const t=q.nav?.querySelector('[data-nav-badge="registrations"]');t&&(t.textContent=E.pendingRegistrations>99?"99+":String(E.pendingRegistrations),t.classList.toggle("hidden",!E.pendingRegistrations))}async function $a(){q.userMenu.classList.add("hidden");const e=q.notifPanel;if(!e.classList.contains("hidden")){e.classList.add("hidden");return}e.classList.remove("hidden"),e.innerHTML='<div class="p-4 text-light-on-surface-variant font-body text-body-sm">Loading…</div>';try{const{notifications:t}=await T("/notifications"),s=qt;e.innerHTML=`
      <div class="flex items-center justify-between px-4 py-3 border-b border-light-outline-variant">
        <span class="font-title text-title-sm">Notifications</span>
        <button type="button" data-action="read-all" class="font-label text-label-md text-light-primary-container hover:underline">Mark all as read</button>
      </div>
      <div class="max-h-96 overflow-y-auto divide-y divide-light-outline-variant">
        ${t.length?t.map(i=>`
          <a href="${s[i.link]||"#/company"}" class="flex gap-3 px-4 py-3 hover:bg-light-surface-container-low">
            <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${i.read?"bg-transparent":"bg-light-primary-container"}"></span>
            <span class="min-w-0">
              <span class="block font-title text-title-sm text-light-on-surface">${l(i.title)}</span>
              ${i.body?`<span class="block font-body text-body-sm text-light-on-surface-variant">${l(i.body)}</span>`:""}
              <span class="block font-mono text-mono-sm text-light-outline tabular-nums mt-0.5">${l(ae(i.created_at))}</span>
            </span>
          </a>`).join(""):`<p class="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant">You're all caught up.</p>`}
      </div>`,e.querySelector('[data-action="read-all"]').addEventListener("click",async()=>{await R("/notifications/read-all"),tt(0),e.classList.add("hidden")}),e.querySelectorAll("a").forEach(i=>i.addEventListener("click",()=>e.classList.add("hidden")))}catch(t){e.innerHTML=`<div class="p-4 text-light-error font-body text-body-sm">${l(t.message)}</div>`}}function wa(){H({title:"Sapphire EMS help",subtitle:"Quick guide to the HR & employee management system.",width:"max-w-xl",body:`<ul class="flex flex-col gap-3 font-body text-body-md text-light-on-surface">
      <li class="flex gap-3">${p("my_location","text-[20px] text-light-primary-container")}<span><b>Geo-fenced check-in</b> uses your device location (Windows Settings → Privacy → Location must be on). The server verifies your distance from your assigned office.</span></li>
      <li class="flex gap-3">${p("event_available","text-[20px] text-light-primary-container")}<span><b>Leave requests</b> are checked against notice, balance and document rules. Sick leave goes to your Team Lead; other leave and Team Leads' leave go to HR.</span></li>
      <li class="flex gap-3">${p("schedule","text-[20px] text-light-primary-container")}<span><b>Punctuality:</b> late check-in = 1 point, late + early check-out = 2 points; 5 points in a row deduct 1 day of salary. Outside the office? Apply for Work From Home from the check-in screen.</span></li>
      <li class="flex gap-3">${p("apartment","text-[20px] text-light-primary-container")}<span><b>Events</b> — confirm RSVPs or save events to your calendar.</span></li>
      <li class="flex gap-3">${p("shield_lock","text-[20px] text-light-primary-container")}<span>Your session is held securely by the desktop app and ends when you sign out or close the app.</span></li>
    </ul>`})}function _a(){H({title:"Change password",subtitle:"Use at least 8 characters with letters and numbers.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${h("Current password",y("current_password",{type:"password",attrs:'autocomplete="current-password"'}),{required:!0})}
      ${h("New password",y("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      ${h("Confirm new password",y("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Update password</button>
      </div></form>`,onMount:({el:e,close:t})=>{const s=e.querySelector("form");s.addEventListener("submit",async i=>{i.preventDefault(),await M(s.querySelector("[type=submit]"),async()=>{try{await J("/auth/password",N(s)),$("Password updated. Other sessions were signed out."),t()}catch(r){j(s,r)}})})}})}const Rt=[];let Nt=null;function B(e,t){const s=[],i=new RegExp("^"+e.replace(/\/:(\w+)/g,(r,a)=>(s.push(a),"/([^/]+)"))+"$");Rt.push({re:i,keys:s,handler:t})}const Sa=e=>{Nt=e};function nt(){const e=location.hash.replace(/^#\/?/,"").split("?")[0];for(const t of Rt){const s=e.match(t.re);if(s){const i=Object.fromEntries(t.keys.map((r,a)=>[r,decodeURIComponent(s[a+1])]));return t.handler(i)}}return Nt?.()}const V=e=>{location.hash===e?nt():location.hash=e};async function W(){return E.lookups=await T("/lookups"),E.lookups}function ka(e,{message:t,onSuccess:s}){document.title="Sign in — Sapphire EMS",e.innerHTML=`
  <div class="h-full overflow-y-auto grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
    <section class="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-light-primary-container text-light-on-primary-container p-12 flex-col justify-between">
      <div class="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full border-2 border-dashed border-white/20"></div>
      <div class="absolute right-10 top-40 w-64 h-64 rounded-full border-2 border-dashed border-white/15"></div>
      <div class="absolute -left-20 -bottom-32 w-[30rem] h-[30rem] rounded-full bg-white/5"></div>
      <div class="relative flex items-center gap-3">
        <span class="w-11 h-11 rounded-md bg-white flex items-center justify-center p-1.5"><img src="${De}" alt="" class="w-full h-full object-contain"></span>
        <span class="font-headline text-headline-sm tracking-wide">SAPPHIRE TECHNOLOGIES</span>
      </div>
      <div class="relative max-w-lg flex flex-col gap-4">
        <h1 class="font-display text-display-lg">HR & Employee Management</h1>
        <p class="font-body text-body-lg text-white/85">Employee profiles, geo-fenced attendance, leave policies and company events — in one secure desktop workspace.</p>
        <div class="grid grid-cols-3 gap-3 pt-4">
          ${[["my_location","Geo-fenced check-in"],["event_available","Leave workflows"],["shield_lock","Role-based access"]].map(([c,u])=>`
            <div class="rounded-md bg-white/10 border border-white/15 p-3 flex flex-col gap-2">${p(c,"text-[22px]")}<span class="font-label text-label-md">${u}</span></div>`).join("")}
        </div>
      </div>
      <p class="relative font-mono text-mono-sm text-white/70">Secured with token authentication · Laravel API · MySQL</p>
    </section>

    <section class="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-8">
      <div class="w-full max-w-md flex flex-col gap-6">
        <img src="${Lt}" alt="Sapphire Technologies" class="h-12 w-auto self-start mix-blend-multiply">
        <div>
          <h2 class="font-headline text-headline-lg text-light-on-surface">Sign in</h2>
          <p class="${n.hint} text-body-md">Use your work email or Login ID.</p>
        </div>
        
        <form id="login-form" class="${n.card} p-6 flex flex-col gap-4" novalidate>
          ${h("Work email or Login ID",y("login",{placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="username" autofocus'}),{required:!0})}
          <label class="flex flex-col gap-1.5">
            <span class="${n.label}">Password <span class="text-light-error">*</span></span>
            <div class="relative">
              <input name="password" type="password" autocomplete="current-password" class="${n.input} pr-11">
              <button type="button" data-toggle-pw aria-label="Show password" class="absolute right-1.5 top-1/2 -translate-y-1/2 ${n.btnIcon} w-8 h-8">${p("visibility","text-[18px]")}</button>
            </div>
          </label>
          <button type="submit" class="${n.btnPrimary} w-full py-3">${p("login","text-[20px]")}<span>Sign in</span></button>
          <button type="button" data-action="forgot" class="self-center font-label text-label-md text-light-primary-container hover:underline">Forgot password?</button>
        </form>
        <p class="text-center font-body text-body-md text-light-on-surface-variant">New to Sapphire Technologies?
          <button type="button" data-action="register" class="font-label text-label-md text-light-primary-container hover:underline">Register yourself</button>
        </p>
        <div class="flex items-center justify-between">
          <span id="api-status" class="inline-flex items-start gap-1.5 font-mono text-mono-sm text-light-on-surface-variant"></span>
          ${Ze?`<button type="button" data-action="server" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface" title="Server settings">${p("dns","text-[16px] text-light-primary-container")}<span id="api-host"></span>${p("expand_more","text-[16px]")}</button>`:'<span id="api-host" class="font-mono text-mono-sm text-light-outline"></span>'}
        </div>
      </div>
    </section>
  </div>`;const i=e.querySelector("#login-form"),r=e.querySelector("#api-status");async function a(){r.innerHTML=`${p("progress_activity","text-[14px] spin")} Checking server…`;try{await aa(),r.innerHTML='<span class="w-2 h-2 rounded-full bg-success"></span> API online'}catch(c){const u=c.errors?.detail?.[0]||c.message;r.innerHTML=`<span class="w-2 h-2 rounded-full bg-light-error shrink-0"></span> <span>API offline <button type="button" data-retry-api class="underline">retry</button><span class="block text-light-on-surface-variant break-all select-text max-w-sm">${l(u)}</span></span>`,r.querySelector("[data-retry-api]").addEventListener("click",a)}}a();const o=c=>{const u=(c.presets||[]).find(([,d])=>d===c.api_base_url);e.querySelector("#api-host").textContent=u?u[0].split(" (")[0]+" · "+new URL(c.api_base_url).host:new URL(c.api_base_url).host};dt().then(o).catch(()=>{}),e.querySelector('[data-action="server"]')?.addEventListener("click",async()=>{const c=await dt();Da(c,u=>{o(u),a()})}),e.querySelector('[data-action="forgot"]').addEventListener("click",()=>La(i.elements.login.value.includes("@")?i.elements.login.value.trim():"")),e.querySelector('[data-action="register"]').addEventListener("click",()=>Ea(c=>{i.elements.login.value=c,i.elements.password.focus()})),e.querySelector("[data-toggle-pw]").addEventListener("click",c=>{const u=i.elements.password;u.type=u.type==="password"?"text":"password",c.currentTarget.innerHTML=p(u.type==="password"?"visibility":"visibility_off","text-[18px]")}),i.addEventListener("submit",async c=>{c.preventDefault();const u=i.elements.login.value.trim(),d=i.elements.password.value;if(!u||!d){j(i,{errors:{...u?{}:{login:["Enter your email or Login ID."]},...d?{}:{password:["Enter your password."]}}});return}await M(i.querySelector("[type=submit]"),async()=>{try{const m=await Xt(u,d);i.elements.password.value="",s(m.user)}catch(m){j(i,m)}})})}function La(e=""){H({title:"Reset your password",subtitle:"We will email you a 6-digit code.",width:"max-w-md",body:`<form data-step="1" class="flex flex-col gap-4" novalidate>
        ${h("Work email",y("email",{type:"email",value:e,placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="email"'}),{required:!0})}
        <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("mail","text-[18px]")}Send code</button>
        </div>
      </form>
      <form data-step="2" class="hidden flex-col gap-4" novalidate>
        <p data-sent class="${n.hint}"></p>
        ${h("6-digit code",y("code",{placeholder:"123456",mono:!0,attrs:'inputmode="numeric" maxlength="6" autocomplete="one-time-code"'}),{required:!0})}
        ${h("New password",y("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0,hint:"At least 8 characters with letters and numbers."})}
        ${h("Confirm new password",y("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
        <div class="flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-resend class="font-label text-label-md text-light-primary-container hover:underline">Send a new code</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("lock_reset","text-[18px]")}Change password</button>
        </div>
      </form>`,onMount:({el:t,close:s})=>{const i=t.querySelector('[data-step="1"]'),r=t.querySelector('[data-step="2"]');let a="";const o=async c=>M(c,async()=>{try{const u=await Oe("/auth/forgot-password",{email:a});i.classList.add("hidden"),r.classList.remove("hidden"),r.classList.add("flex"),r.querySelector("[data-sent]").textContent=`${u.message} Check ${a}.`,r.elements.code.focus()}catch(u){j(i,u)}});i.addEventListener("submit",c=>{if(c.preventDefault(),a=i.elements.email.value.trim(),!a){j(i,{errors:{email:["Enter your work email."]}});return}o(i.querySelector("[type=submit]"))}),r.querySelector("[data-resend]").addEventListener("click",c=>o(c.currentTarget)),r.addEventListener("submit",async c=>{c.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const u=await Oe("/auth/reset-password",{email:a,...N(r)});$(u.message,"success",6e3),s()}catch(u){j(r,u)}})})}})}const mt=e=>String(e).padStart(2,"0"),Ce=e=>{const t=new Date;return t.setFullYear(t.getFullYear()-e),`${t.getFullYear()}-${mt(t.getMonth()+1)}-${mt(t.getDate())}`},Fe={name:e=>e?e.length<3?"Enter your full name (at least 3 letters).":e.length>120?"Name is too long (120 characters max).":/^\p{L}[\p{L}\s.'-]*$/u.test(e)?"":"Use letters only (spaces, dots, apostrophes and hyphens are fine).":"Enter your full name.",email:e=>e?e.length>191?"Email is too long.":/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)?"":"Enter a valid email address, e.g. name@sapphiretechnologies.us.":"Enter your work email.",phone:e=>{if(!e)return"Enter your phone number.";if(!/^\+?[0-9 ()-]+$/.test(e))return"Use digits only (you may start with + and use spaces or dashes).";const t=e.replace(/\D/g,"").length;return t<10||t>15?"Enter a valid phone number (10 to 15 digits).":""},department_id:e=>e?"":"Choose your department.",designation:e=>e?e.length>120?"Designation is too long (120 characters max).":/^[\p{L}\p{N}\s.,&()/'-]+$/u.test(e)?"":"Designation can only contain letters, numbers and simple punctuation.":"",cnic:e=>!e||/^\d{5}-?\d{7}-?\d$/.test(e)?"":"CNIC must be 13 digits, e.g. 35202-1234567-1.",date_of_birth:e=>e?Number.isNaN(Date.parse(e))?"Enter a valid date.":e>Ce(16)?"You must be at least 16 years old.":e<=Ce(80)?"Enter a real date of birth.":"":"",address:e=>e&&e.length>191?"Address is too long (191 characters max).":"",password:e=>e?e.length<8||!/\p{L}/u.test(e)||!/\d/.test(e)?"Use at least 8 characters with letters and numbers.":e.length>72?"Password is too long (72 characters max).":"":"Choose a password.",password_confirmation:(e,t)=>e?e!==t.elements.password.value?"The passwords do not match.":"":"Re-enter your password."};function ft(e,t,s){const i=e.elements[t];i&&(e.querySelector(`[data-error-for="${t}"]`)?.remove(),i.classList.toggle("ring-1",!!s),i.classList.toggle("ring-light-error",!!s),i.classList.toggle("border-light-error",!!s),i.setAttribute("aria-invalid",s?"true":"false"),s&&i.insertAdjacentHTML("afterend",`<span data-error-for="${l(t)}" role="alert" class="font-body text-body-sm text-light-error">${l(s)}</span>`))}function Ea(e){H({title:"Register yourself",subtitle:"Send your details to HR. You can sign in once your registration is approved.",width:"max-w-2xl",body:`<div data-reg>${p("progress_activity","text-[22px] spin")}</div>`,onMount:async({el:t,close:s})=>{const i=t.querySelector("[data-reg]");let r=[];try{r=(await Qt("/auth/register")).departments}catch(f){i.innerHTML=`<p class="font-body text-body-md text-light-error">Could not reach the server: ${l(f.message)}</p>`;return}const a=(f,g,b)=>`<li data-pw="${b}" class="flex items-center gap-1.5 ${f?"text-success":"text-light-on-surface-variant"}">${p(f?"check_circle":"radio_button_unchecked","text-[16px]")}${g}</li>`;i.innerHTML=`<form class="flex flex-col gap-5" novalidate autocomplete="off">
        <div data-form-error class="hidden items-start gap-2 p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm" role="alert"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${h("Full name",y("name",{placeholder:"e.g., Ayesha Tariq",attrs:'autocomplete="name" maxlength="120"'}),{required:!0})}
          ${h("Work email",y("email",{type:"email",placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="email" maxlength="191"'}),{required:!0,hint:"You will sign in with this email."})}
          ${h("Phone",y("phone",{type:"tel",placeholder:"+92 300 0000000",mono:!0,attrs:'autocomplete="tel" maxlength="20" inputmode="tel"'}),{required:!0})}
          ${h("Department",P("department_id",[["","Select department…"],...r.map(f=>[f.id,f.name])]),{required:!0})}
          ${h("Designation",y("designation",{placeholder:"e.g., Software Engineer",attrs:'maxlength="120"'}))}
          ${h("National ID (CNIC)",y("cnic",{placeholder:"35202-0000000-0",mono:!0,attrs:'inputmode="numeric" maxlength="15"'}))}
          ${h("Date of birth",y("date_of_birth",{type:"date",attrs:`max="${Ce(16)}" min="${Ce(80)}"`}))}
          ${h("Gender",P("gender",[["","Select…"],["male","Male"],["female","Female"],["other","Other"]]))}
          ${h("City & address",y("address",{placeholder:"Lahore, Pakistan",attrs:'autocomplete="street-address" maxlength="191"'}),{span:"sm:col-span-2"})}
          <div class="flex flex-col gap-1.5">
            ${h("Password",y("password",{type:"password",attrs:'autocomplete="new-password" maxlength="72"'}),{required:!0})}
            <ul data-pw-list class="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm">${a(!1,"8+ characters","len")}${a(!1,"A letter","letter")}${a(!1,"A number","digit")}</ul>
          </div>
          ${h("Confirm password",y("password_confirmation",{type:"password",attrs:'autocomplete="new-password" maxlength="72"'}),{required:!0})}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm} justify-center">${p("how_to_reg","text-[18px]")}Send for approval</button>
        </div>
      </form>`;const o=i.querySelector("form"),c=o.querySelector("[data-form-error]"),u=new Set,d=f=>String(o.elements[f].value??"").trim(),m=f=>{const g=Fe[f]?.(f.startsWith("password")?o.elements[f].value:d(f),o)||"";return ft(o,f,g),!g},x=()=>{const f=o.elements.password.value,g=o.querySelector("[data-pw-list]");g.innerHTML=a(f.length>=8,"8+ characters","len")+a(/\p{L}/u.test(f),"A letter","letter")+a(/\d/.test(f),"A number","digit")};o.elements.cnic.addEventListener("input",f=>{const g=f.target.value.replace(/\D/g,"").slice(0,13);f.target.value=[g.slice(0,5),g.slice(5,12),g.slice(12)].filter(Boolean).join("-")}),o.elements.phone.addEventListener("input",f=>{f.target.value=f.target.value.replace(/[^0-9+ ()-]/g,"")}),o.addEventListener("focusout",f=>{const g=f.target.name;Fe[g]&&(!u.has(g)&&!String(f.target.value).trim()&&g!=="department_id"||(u.add(g),m(g)))}),o.addEventListener("input",f=>{const g=f.target.name;c.classList.add("hidden"),g==="password"&&(x(),u.has("password_confirmation")&&m("password_confirmation")),u.has(g)&&m(g)}),o.addEventListener("change",f=>{const g=f.target.name;(f.target.tagName==="SELECT"||f.target.type==="date")&&(u.add(g),m(g))}),o.elements.name.focus(),o.addEventListener("submit",async f=>{f.preventDefault(),c.classList.add("hidden");let g=null;for(const k of Object.keys(Fe))u.add(k),!m(k)&&!g&&(g=o.elements[k]);if(g){g.focus(),g.scrollIntoView({block:"center",behavior:"smooth"});return}const b=N(o);b.password=o.elements.password.value,b.password_confirmation=o.elements.password_confirmation.value,await M(o.querySelector("[type=submit]"),async()=>{try{const k=await Oe("/auth/register",b),v=String(b.email).trim();i.innerHTML=`<div class="flex flex-col items-center text-center gap-3 py-4">
              <span class="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">${p("mark_email_read","text-[28px]")}</span>
              <h3 class="font-headline text-headline-sm text-light-on-surface">Registration sent</h3>
              <p class="font-body text-body-md text-light-on-surface-variant max-w-md">${l(k.message)}</p>
              <button type="button" data-done class="${n.btnPrimarySm} mt-2">${p("login","text-[18px]")}Back to sign in</button>
            </div>`,i.querySelector("[data-done]").addEventListener("click",()=>{s(),e(v)})}catch(k){const v=Object.entries(k.errors||{}).filter(([w])=>w!=="detail"&&o.elements[w]);if(v.forEach(([w,L])=>ft(o,w,[].concat(L)[0])),v.length)o.elements[v[0][0]].focus();else{const w=k.status>=500&&!/database/i.test(k.message)?"The server could not save your registration right now. Please try again in a few minutes, or contact HR.":k.message||"Something went wrong.";c.innerHTML=`${p("error","text-[18px] shrink-0")}<span>${l(w)}</span>`,c.classList.remove("hidden"),c.classList.add("flex"),c.scrollIntoView({block:"nearest",behavior:"smooth"})}}})})}})}function Da(e,t){const s=e.presets||[],i=s.some(([,a])=>a===e.api_base_url),r=(a,o,c,u)=>`
    <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
      <input type="radio" name="server" value="${l(a)}" ${u?"checked":""} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
      <span class="min-w-0"><span class="block font-title text-title-sm text-light-on-surface">${l(o)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant break-all">${l(c)}</span></span>
    </label>`;H({title:"Server settings",subtitle:"Choose which Sapphire API this app connects to. Saved on this PC.",width:"max-w-lg",body:`<form class="flex flex-col gap-3" novalidate>
      ${s.map(([a,o])=>r(o,a,o,o===e.api_base_url)).join("")}
      ${r("custom","Custom address","Another server, e.g. a staging site",!i)}
      <div data-custom class="${i?"hidden":""}">${h("API address",y("custom_url",{value:i?"":e.api_base_url,placeholder:"https://example.com/api/v1",mono:!0}),{hint:"Must end with /api/v1. Use https:// for internet servers."})}</div>
      <p class="${n.hint}">Switching server signs you out, so your session is never sent to a different server.</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save &amp; connect</button>
      </div></form>`,onMount:({el:a,close:o})=>{const c=a.querySelector("form");c.addEventListener("change",()=>{a.querySelector("[data-custom]").classList.toggle("hidden",c.elements.server.value!=="custom")}),c.addEventListener("submit",async u=>{u.preventDefault();const d=c.elements.server.value,m=d==="custom"?c.elements.custom_url.value.trim():d;if(!m){j(c,{errors:{custom_url:["Enter the API address."]}});return}await M(c.querySelector("[type=submit]"),async()=>{try{const x=await na(m);o(),$("Server saved."),t(x)}catch(x){j(c,d==="custom"?{errors:{custom_url:[x.message]}}:x)}})})}})}let we="upcoming";async function xe(){const e=re(),t=X(e?"Company Profile & Events":"Company & Events");t.innerHTML=O();let s,i;try{[s,{events:i}]=await Promise.all([T("/company"),T("/events",{scope:we})])}catch(u){t.innerHTML=Y(u),t.querySelector('[data-action="retry"]').addEventListener("click",xe);return}const r=s.company,a=s.stats,o=r.cover_image_url?`<img src="${l(r.cover_image_url)}" alt="${l(r.name)} headquarters" class="absolute inset-0 w-full h-full object-cover">`:`<div class="absolute inset-0 bg-light-primary-container overflow-hidden">
        <div class="absolute -left-10 -top-10 w-72 h-72 rounded-full border-2 border-dashed border-white/25"></div>
        <div class="absolute left-24 top-16 w-56 h-56 rounded-full border-2 border-dashed border-white/20"></div>
        <div class="absolute right-6 bottom-6 w-40 h-40 rounded-full bg-white/10"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="w-20 h-20 rounded-md bg-white/95 text-light-primary-container flex items-center justify-center shadow-lg">${p("apartment","text-[40px]")}</span>
        </div>
      </div>`;t.innerHTML=`
    <section class="${n.card} overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-5 relative min-h-[220px]">${o}</div>
      <div class="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
        <div class="flex items-start justify-between gap-4">
          <div class="flex flex-col gap-1">
            <div class="flex items-center gap-2 flex-wrap">
              <h1 class="font-headline text-headline-lg text-light-on-surface">${l(r.name)}</h1>
              ${r.is_verified?`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified","text-[14px]")}Verified Entity</span>`:""}
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant max-w-prose">${l(r.description||"")}</p>
          </div>
          ${e?`<button type="button" data-action="edit-company" class="${n.btnSecondarySm} shrink-0">${p("edit","text-[18px]")}<span>Edit Profile</span></button>`:""}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-light-outline-variant">
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Active Employees</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.active_employees}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Departments</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.departments}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Geofence Zones</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.geofence_zones} Office${a.geofence_zones===1?"":"s"}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Standard Shift</span><span class="font-mono text-mono-md text-light-on-surface tabular-nums pt-1">${l(a.standard_shift||"—")}</span></div>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">Organization Details</h2>
            ${r.registration_no?`<span class="font-mono text-mono-sm text-light-on-surface-variant">${l(r.registration_no)}</span>`:""}
          </header>
          <dl class="flex flex-col gap-3 text-body-md">
            ${[["Primary Office",r.primary_office],["Work Domain",r.work_domain],...e?[["Payroll Cycle",r.payroll_cycle]]:[],["Work Week",r.work_week]].map(([u,d])=>`<div class="flex justify-between gap-4"><dt class="${n.dt}">${u}</dt><dd class="text-light-on-surface text-right">${l(d||"—")}</dd></div>`).join("")}
          </dl>
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">${e?"Active Company Policies":"Company Policies"}</h2>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">${new Date().getFullYear()} Policy</span>
          </header>
          <ul class="flex flex-col gap-4">
            ${s.policies.map(u=>`
              <li class="flex gap-3">
                <span class="w-9 h-9 shrink-0 rounded-DEFAULT bg-info-container text-on-info-container flex items-center justify-center">${p(u.icon,"text-[20px]")}</span>
                <div><p class="font-title text-title-sm text-light-on-surface">${l(u.title)}</p><p class="${n.hint}">${l(u.body)}</p></div>
              </li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="lg:col-span-7 flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-headline text-headline-md text-light-on-surface">${we==="upcoming"?"Upcoming Events":"Past Events"}</h2>
            <p class="${n.hint}">Company-wide town halls, engineering sprints, and scheduled holidays.</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["upcoming","past"].map(u=>`<button type="button" data-scope="${u}" class="px-2.5 py-1 rounded-sm font-label text-label-md ${u===we?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${u==="upcoming"?"Upcoming":"Past"}</button>`).join("")}
            </div>
            ${e?`<a href="#/events/new" class="${n.btnPrimarySm}">${p("add","text-[18px]")}<span>Create Event</span></a>`:""}
          </div>
        </div>
        <div class="flex flex-col gap-3" id="event-list">
          ${i.length?i.map(u=>Ta(u,e)).join(""):`<div class="${n.card}">${I("event",we==="upcoming"?"No upcoming events":"No past events",e?"Create an event to share it with the team.":"New town halls and holidays will appear here.")}</div>`}
        </div>
      </section>
    </div>`;const c=Object.fromEntries(i.map(u=>[String(u.id),u]));S(t,"click","[data-scope]",(u,d)=>{we=d.dataset.scope,xe()}),S(t,"click",'[data-action="edit-company"]',()=>qa(r)),S(t,"click","[data-rsvp]",async(u,d)=>{const m=c[d.dataset.rsvp];await M(d,async()=>{try{const x=m.my_rsvp?await fe(`/events/${m.id}/rsvp`):await R(`/events/${m.id}/rsvp`);$(x.message),xe()}catch(x){$(x.message,"error")}})}),S(t,"click","[data-ics]",async(u,d)=>{const m=c[d.dataset.ics];try{await St(Aa(m,r.name),`${m.title.replace(/[^\w\- ]+/g,"").trim()||"event"}.ics`)&&$("Calendar file saved. Open it to add the event to Outlook / Google Calendar.")}catch(x){$(x.message,"error")}}),S(t,"click","[data-edit-event]",(u,d)=>V(`#/events/${d.dataset.editEvent}/edit`)),S(t,"click","[data-delete-event]",async(u,d)=>{const m=c[d.dataset.deleteEvent];if(await oe({title:"Delete event?",message:`“${m.title}” will be removed from everyone's calendar.${m.notify&&m.event_date>=new Date().toISOString().slice(0,10)?" Everyone who was invited will be told it is cancelled"+(m.send_email?" (in the app and by email).":" (in the app)."):""}`,confirmText:"Delete",danger:!0}))try{const x=await fe(`/events/${m.id}`);$(x.message),xe()}catch(x){$(x.message,"error")}})}function Ta(e,t){const i=[e.start_time?`${C(e.start_time)}${e.end_time?` – ${C(e.end_time)}`:""}`:"Full Day",e.location&&e.category!=="holiday"?e.location:null,e.category==="holiday"?"Geo-fenced attendance paused per company holiday calendar":null,e.category!=="holiday"&&e.description?e.description:null].filter(Boolean).slice(0,3).join(" · "),r=ne(e.event_date)<new Date(new Date().toDateString());let a="";return e.category==="holiday"?a=A("Paid Holiday","success","text-label-md px-3 py-1"):e.require_rsvp&&!r?a=e.my_rsvp?`<button type="button" data-rsvp="${e.id}" title="Click to withdraw RSVP" class="${n.btnSecondarySm}">${p("check_circle","text-[18px] text-success")}<span>Going</span></button>
         <button type="button" data-ics="${e.id}" class="${n.btnIcon}" aria-label="Add to calendar" title="Add to Calendar">${p("calendar_add_on")}</button>`:`<button type="button" data-rsvp="${e.id}" class="${n.btnPrimarySm}"><span>Confirm RSVP</span></button>`:r||(a=`<button type="button" data-ics="${e.id}" class="${n.btnSecondarySm}"><span>Add to Calendar</span></button>`),`
  <article class="${n.card} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${r?"opacity-80":""}">
    <div class="flex items-start gap-4 min-w-0">
      <div class="w-14 h-14 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
        <span class="font-label text-label-sm uppercase">${Dt(e.event_date)}</span>
        <span class="font-headline text-headline-sm tabular-nums leading-none">${Tt(e.event_date)}</span>
      </div>
      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-title text-title-md text-light-on-surface">${l(e.title)}</h3>
          ${A(e.category_label,At(e.category))}
        </div>
        <p class="font-body text-body-sm text-light-on-surface-variant">${l(i)}</p>
        ${t&&e.require_rsvp?`<p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${e.rsvp_count} RSVP${e.rsvp_count===1?"":"s"} · ${e.audience==="all"?"All employees":e.audience==="leads"?"Department leads":"Department only"}</p>`:""}
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      ${a}
      ${t?`<button type="button" data-edit-event="${e.id}" class="${n.btnIcon}" aria-label="Edit event" title="Edit">${p("edit","text-[18px]")}</button>
                 <button type="button" data-delete-event="${e.id}" class="${n.btnIcon} hover:!text-light-error" aria-label="Delete event" title="Delete">${p("delete","text-[18px]")}</button>`:""}
    </div>
  </article>`}function Aa(e,t){const s=e.event_date.replaceAll("-",""),i=c=>c.replace(":","")+"00",r=c=>String(c||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/[,;]/g,u=>"\\"+u),a=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";let o;if(e.start_time)o=`DTSTART:${s}T${i(e.start_time)}\r
DTEND:${s}T${i(e.end_time||e.start_time)}`;else{const c=ne(e.event_date);c.setDate(c.getDate()+1);const u=`${c.getFullYear()}${String(c.getMonth()+1).padStart(2,"0")}${String(c.getDate()).padStart(2,"0")}`;o=`DTSTART;VALUE=DATE:${s}\r
DTEND;VALUE=DATE:${u}`}return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sapphire Technologies//Sapphire EMS//EN","BEGIN:VEVENT",`UID:sapphire-event-${e.id}@sapphire-ems`,`DTSTAMP:${a}`,o,`SUMMARY:${r(e.title)}`,`LOCATION:${r(e.location)}`,`DESCRIPTION:${r(e.description)}`,`ORGANIZER;CN=${r(t)}:mailto:hr@sapphire.local`,"END:VEVENT","END:VCALENDAR"].join(`\r
`)}function qa(e){H({title:"Edit company profile",subtitle:"Shown to every employee on the Company & Events page.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${h("Company name",y("name"),{required:!0})}
      ${h("Registration no.",y("registration_no",{mono:!0}))}
      ${h("Description",ge("description",{rows:3}),{span:"sm:col-span-2"})}
      ${h("Primary office",y("primary_office"))}
      ${h("Work domain",y("work_domain"))}
      ${h("Payroll cycle",y("payroll_cycle"))}
      ${h("Work week",y("work_week"))}
      ${h("Standard shift",y("standard_shift",{placeholder:"09:00 – 18:00"}))}
      ${h("Cover image URL (https)",y("cover_image_url",{placeholder:"https://…"}),{hint:"Optional banner photo."})}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Profile</button>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");he(i,e),i.addEventListener("submit",async r=>{r.preventDefault(),await M(i.querySelector("[type=submit]"),async()=>{try{const a=await J("/company",N(i));$(a.message),s(),xe()}catch(a){j(i,a)}})})}})}const ja=[["all_hands","All Hands"],["training","Training Workshop"],["holiday","Public Holiday (Office Closed)"],["offsite","Team Offsite"]],Ma={all_hands:"All Hands",training:"Training",holiday:"Office Closed",offsite:"Team Offsite"};async function st(e=null){const t=X(e?"Edit Event":"Create Event");t.innerHTML=O();let s=null;try{if(e){const[{events:d},{events:m}]=await Promise.all([T("/events",{scope:"upcoming"}),T("/events",{scope:"past"})]);if(s=[...d,...m].find(x=>String(x.id)===String(e)),!s)throw new Error("Event not found.")}}catch(d){t.innerHTML=Y(d),t.querySelector('[data-action="retry"]').onclick=()=>st(e);return}const i=E.lookups?.departments||[],a=[["all",`All Employees (${E.lookups?.colleagues?.length??""} Staff)`],...i.map(d=>[`dept:${d.id}`,d.name]),["leads","Department Leads Only"]];t.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">${e?"Edit Event":"Schedule Upcoming Event"}</h1>
        <p class="${n.hint}">Publish town halls, training workshops, or public holidays to the Sapphire Technologies calendar.</p>
      </div>
      <a href="#/company" class="${n.btnSecondarySm}">${p("arrow_back","text-[18px]")}Back to Events Hub</a>
    </div>
    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate>
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("calendar_month","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">1. Event Details &amp; Schedule</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Event Title",y("title",{placeholder:"e.g., Q1 Product & Engineering Kickoff"}),{required:!0,span:"sm:col-span-2"})}
            ${h("Event Category",P("category",ja,"all_hands"),{required:!0})}
            ${h("Event Date",y("event_date",{type:"date",value:Q()}),{required:!0})}
            ${h("Start Time",y("start_time",{type:"time",value:"15:00"}),{hint:"Leave empty for a full-day event."})}
            ${h("End Time",y("end_time",{type:"time",value:"16:30"}))}
            ${h("Description & Agenda",ge("description",{rows:3,placeholder:"Agenda, speakers, what to prepare…"}),{span:"sm:col-span-2"})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("location_on","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Venue, Audience &amp; Attendance Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Location / Virtual Link",y("location",{placeholder:"Sapphire HQ Auditorium & Google Meet"}),{span:"sm:col-span-2"})}
            ${h("Target Audience",P("audience",a,"all"))}
            ${h("Geo-Fence Attendance Impact",P("attendance_impact",[["normal","Normal Shift — Standard Geofence Active"],["paused","Public Holiday — Pause Geo-Fence Check-In"],["remote","Offsite Event — Allow Remote Check-In"]],"normal"))}
          </div>
        </section>
      </div>
      <aside class="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-0">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between"><h2 class="font-title text-title-md">Event Feed Preview</h2>${A("Live","success")}</div>
          <div id="preview" class="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant"></div>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="font-label text-label-md">Require Employee RSVP</span>
            <input type="checkbox" name="require_rsvp" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="flex flex-col"><span class="font-label text-label-md">${e?"Notify invited people of changes":"Send In-App Notification"}</span><span class="${n.hint}">Also shows as a Windows / browser pop-up</span></span>
            <input type="checkbox" name="notify" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <label data-email-row class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="flex flex-col"><span class="font-label text-label-md">Also send by email</span><span class="${n.hint}">For important events. People can turn event emails off.</span></span>
            <input type="checkbox" name="send_email" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${n.btnPrimary} w-full">${p("event_available","text-[20px]")}<span>${e?"Save Event":"Publish Event"}</span></button>
            <button type="reset" class="${n.btnSecondary} w-full">Reset Form</button>
          </div>
        </article>
      </aside>
    </form>`;const o=t.querySelector("form");s&&he(o,{...s,start_time:s.start_time||"",end_time:s.end_time||""});const c=()=>{const d=N(o),m=d.start_time?`${C(d.start_time)}${d.end_time?` – ${C(d.end_time)}`:""}`:"Full Day";t.querySelector("#preview").innerHTML=`
      <div class="flex items-start gap-3">
        <div class="w-12 h-12 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
          <span class="font-label text-label-sm uppercase">${l(Dt(d.event_date)||"—")}</span>
          <span class="font-headline text-headline-sm tabular-nums leading-none">${l(Tt(d.event_date)||"--")}</span>
        </div>
        <div class="min-w-0 flex flex-col gap-1">
          ${A(Ma[d.category]||"",At(d.category),"self-start")}
          <p class="font-title text-title-sm text-light-on-surface break-words">${l(d.title||"Untitled event")}</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">${l(m)}${d.location?` · ${l(d.location)}`:""}</p>
        </div>
      </div>`},u=()=>{const d=o.elements.notify.checked;o.elements.send_email.disabled=!d,d||(o.elements.send_email.checked=!1),t.querySelector("[data-email-row]").classList.toggle("opacity-50",!d)};o.addEventListener("change",d=>{d.target.name==="notify"&&u()}),u(),o.addEventListener("input",c),o.addEventListener("change",d=>{d.target.name==="category"&&d.target.value==="holiday"&&(o.elements.attendance_impact.value="paused",o.elements.require_rsvp.checked=!1,o.elements.start_time.value="",o.elements.end_time.value=""),c()}),o.addEventListener("reset",()=>setTimeout(()=>{s&&he(o,s),u(),c()})),c(),o.addEventListener("submit",async d=>{d.preventDefault();const m=N(o);m.require_rsvp=o.elements.require_rsvp.checked,m.notify=o.elements.notify.checked,m.send_email=o.elements.send_email.checked,await M(o.querySelector("[type=submit]"),async()=>{try{const x=e?await J(`/events/${e}`,m):await R("/events",m);$(x.message),V("#/company")}catch(x){j(o,x)}})})}const de={search:"",department_id:"",status:"active"};async function Pa(){const e=X("Employee Directory"),t=E.lookups?.departments||[];e.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Employees &amp; Profiles</h1>
        <p class="${n.hint}">Search the Sapphire Technologies directory, open a profile, or register a new employee.</p>
      </div>
      <a href="#/employees/new" class="${n.btnPrimary}">${p("person_add","text-[18px]")}<span>Register Employee</span></a>
    </div>
    <div class="${n.card} p-4 flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[240px]">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant">${p("search","text-[20px]")}</span>
        <input id="emp-search" type="search" value="${l(de.search)}" placeholder="Search by name, email, code or designation" class="${n.input} pl-10">
      </div>
      <select id="emp-dept" class="${n.input} w-auto min-w-[200px]">
        <option value="">All departments</option>
        ${t.map(a=>`<option value="${a.id}" ${String(a.id)===String(de.department_id)?"selected":""}>${l(a.name)}</option>`).join("")}
      </select>
      <select id="emp-status" class="${n.input} w-auto">
        ${[["active","Active"],["inactive","Inactive"],["","All statuses"]].map(([a,o])=>`<option value="${a}" ${a===de.status?"selected":""}>${o}</option>`).join("")}
      </select>
    </div>
    <div id="emp-table" class="${n.card} overflow-hidden">${O()}</div>`;const s=e.querySelector("#emp-table");let i;const r=async()=>{try{const{employees:a}=await T("/employees",de);s.innerHTML=a.length?`
        <div class="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
          <span class="font-title text-title-sm">${a.length} employee${a.length===1?"":"s"}</span>
        </div>
        <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Designation</th><th scope="col" class="${n.th}">Department</th>
            <th scope="col" class="${n.th}">Work Location</th><th scope="col" class="${n.th}">Line Manager</th><th scope="col" class="${n.th}">Access</th><th scope="col" class="${n.th}">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${a.map(o=>`
              <tr data-open="${o.id}" class="hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change">
                <td class="${n.td}"><div class="flex items-center gap-3">${ee(o)}<div class="min-w-0"><p class="font-title text-title-sm truncate">${l(o.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">${l(o.employee_code)} · ${l(o.email)}</p></div></div></td>
                <td class="${n.td}">${l(o.designation||"—")}</td>
                <td class="${n.td}">${l(o.department||"—")}</td>
                <td class="${n.td}">${l(o.work_location||"—")}</td>
                <td class="${n.td}">${l(o.manager||"—")}</td>
                <td class="px-4 py-3.5">${A(o.role_label||o.role,oa[o.role]||"neutral")}</td>
                <td class="px-4 py-3.5">${o.status==="active"?A("Active","success"):A("Inactive","error")}</td>
              </tr>`).join("")}
          </tbody></table></div>`:I("person_search","No employees found","Try a different search or filter.")}catch(a){s.innerHTML=Y(a)}};r(),e.querySelector("#emp-search").addEventListener("input",a=>{de.search=a.target.value,clearTimeout(i),i=setTimeout(r,250)}),e.querySelector("#emp-dept").addEventListener("change",a=>{de.department_id=a.target.value,r()}),e.querySelector("#emp-status").addEventListener("change",a=>{de.status=a.target.value,r()}),S(e,"click","[data-open]",(a,o)=>V(`#/employees/${o.dataset.open}`)),S(e,"click",'[data-action="retry"]',r)}let _e="leave";function Ca(){return Re({self:!0})}function Ra(e){return Re({id:e})}async function Re({id:e=null,self:t=!1}){const s=re()&&!t,i=X(t?"My Profile":"Employee Registration & Profile");i.innerHTML=O();let r;try{r=t?await T("/me/profile"):await T(`/employees/${e}`)}catch(v){i.innerHTML=Y(v),i.querySelector('[data-action="retry"]').addEventListener("click",()=>Re({id:e,self:t}));return}const a=r.employee,o=s&&(G()||a.role!=="superadmin");r.attendance_exempt=r.attendance_exempt||a.role==="superadmin";const c=r.punctuality||{late_streak:0,threshold:5,deducted_days:0,deducted_amount:0},u=s||t||a.id===E.user.id,d=()=>Re({id:e,self:t}),m=(v,w,L,{mono:_=!1,extra:U=""}={})=>`
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <span class="block ${n.dt}">${v}</span>
        <span class="${_?"font-mono text-mono-md tabular-nums":"font-body text-body-md"} text-light-on-surface break-words">${w?l(w):'<span class="text-light-outline">—</span>'}${U}</span>
      </div>
      <span class="text-light-on-surface-variant shrink-0">${p(L,"text-[18px]")}</span>
    </div>`,x=v=>`<dl class="grid grid-cols-1 gap-2.5 text-body-md">${v.map(([w,L,_])=>`
    <div class="flex justify-between gap-3"><dt class="${n.dt}">${w}</dt><dd class="${_?"font-mono text-mono-md tabular-nums":""} text-light-on-surface text-right">${L}</dd></div>`).join("")}</dl>`,f=a.shift?`${l(a.shift.name)} (${l(a.shift.start_time)} – ${l(a.shift.end_time)})`:"—",g=(a.gross_salary||0)+(a.recurring_allowance||0);i.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        ${s?`<a href="#/employees" class="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline mb-1">${p("arrow_back","text-[16px]")}Employee directory</a>`:""}
        <h1 class="font-headline text-headline-md text-light-on-surface">${l(a.employee_code)} : ${l(a.name)}</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">${[a.designation,a.department,a.geofence?.name].filter(Boolean).map(l).join(" · ")}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${o?`
          <button type="button" data-action="reset-pw" class="${n.btnSecondarySm}">${p("lock_reset","text-[18px]")}Reset Password</button>
          ${a.id!==E.user.id?`<button type="button" data-action="toggle-status" class="${n.btnSecondarySm}">${p(a.status==="active"?"person_off":"person_check","text-[18px]")}${a.status==="active"?"Deactivate":"Reactivate"}</button>`:""}
          <a href="#/employees/${a.id}/edit" class="${n.btnSecondarySm}">${p("edit","text-[18px]")}Edit Profile</a>
          <a href="#/employees/new" class="${n.btnPrimary}">${p("person_add","text-[18px]")}<span>Register Employee</span></a>`:s?"":`
          <a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>`}
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Column 1: identity -->
      <section class="lg:col-span-3 ${n.card} overflow-hidden flex flex-col">
        <div class="h-24 bg-light-secondary-container relative flex items-end justify-center">
          <div class="relative translate-y-8">
            ${ee(a,"w-20 h-20 border-4 !border-light-surface-container-lowest","text-headline-sm")}
            ${u?`<label class="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center cursor-pointer hover:bg-light-primary border-2 border-light-surface-container-lowest" title="Change photo">
              ${p("photo_camera","text-[16px]")}<input type="file" accept="image/png,image/jpeg,image/webp" data-avatar class="hidden"></label>`:""}
          </div>
        </div>
        <div class="pt-11 pb-5 px-5 text-center border-b border-light-outline-variant">
          <h2 class="font-headline text-headline-sm text-light-on-surface">${l(a.employee_code)} : ${l(a.name)}</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">${l(a.designation||"")}</p>
        </div>
        <div class="p-5 flex flex-col gap-4">
          ${m("Login ID",a.login_id,"badge",{mono:!0})}
          ${m("Address",a.address,"location_on")}
          ${m("Work Email",a.email,"mail")}
          ${a.personal_email!==void 0?m("Personal Email",a.personal_email,"alternate_email"):""}
          ${m("Date of Birth",a.date_of_birth?se(a.date_of_birth):"","cake",{mono:!0,extra:a.date_of_birth?`<span class="block font-body text-body-sm text-light-on-surface-variant">${l(ca(a.date_of_birth))}</span>`:""})}
          ${m("Marital Status",a.marital_status,"person")}
          <div class="pt-3 border-t border-light-outline-variant flex flex-col gap-4">
            ${m("National ID",a.cnic,"id_card",{mono:!0})}
            ${m("Phone",a.phone,"call",{mono:!0})}
            ${m("Employee Code",a.employee_code,"qr_code_2",{mono:!0})}
          </div>
        </div>
      </section>

      <!-- Column 2: employment, salary, method -->
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <span class="font-label text-label-md text-light-on-surface-variant uppercase">Status</span>
            ${a.status==="active"?A("Active","success","text-label-md"):A("Inactive","error","text-label-md")}
          </div>
          ${x([["Employment",l(a.employment_type||"—")],["Pay Type",l(a.pay_type||"—")],["Shift",f],["Hire Date",l(se(a.hire_date)),!0],["Joining Date",l(se(a.joining_date)),!0],["Work Location",l(a.geofence?.name||"—")],["Designation",a.designation?`<span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container font-label text-label-md">${l(a.designation)}</span>`:"—"],["Department",l(a.department||"—")],["Line Manager",a.manager?`${l(a.manager.name)} (${l(a.manager.employee_code)})`:"—"],["System Role",l(a.role_label||We(a.role))]])}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">${t?"Salary Summary":"Salary"}</h2></header>
          ${x([["Pay Period","Monthly Payroll"],["Start Date",l(se(a.joining_date)),!0],["Gross Salary",l(ue(a.gross_salary)),!0],["Recurring Allowance",l(ue(a.recurring_allowance)),!0],["Total Earnings",`<b>${l(ue(g||null))}</b>`,!0],...r.attendance_exempt?[]:[["Late Points",`${c.late_streak} / ${c.threshold}`,!0],["Late Deductions (this month)",c.deducted_days?`<span class="text-light-error">− ${l(ue(c.deducted_amount))} (${c.deducted_days} day${c.deducted_days===1?"":"s"})</span>`:"None",!0]]])}
          ${r.attendance_exempt?"":`<p class="${n.hint}">Late = 1 point, late + early check-out = 2 points. ${c.threshold} points in a row deduct 1 day of salary (gross ÷ 30).</p>`}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("account_balance","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Payment Method</h2></header>
          ${x([["Bank Name",l(a.bank_name||"—")],["IBAN",`<span class="font-mono text-mono-sm">${l(a.iban||"—")}</span>`]])}
        </article>
      </section>

      <!-- Column 3: manager + tabs -->
      <section class="lg:col-span-5 flex flex-col gap-4">
        <div class="${n.card} p-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            ${a.manager?ee(a.manager,"w-10 h-10"):`<span class="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p("supervisor_account")}</span>`}
            <div class="min-w-0">
              <p class="${n.dt}">Reporting Manager</p>
              <p class="font-title text-title-sm text-light-on-surface truncate">${a.manager?`${l(a.manager.name)} (${l(a.manager.employee_code)})`:"No line manager assigned"}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container text-light-on-surface-variant font-label text-label-sm whitespace-nowrap">${a.direct_reports_count?`${a.direct_reports_count} Direct Report${a.direct_reports_count===1?"":"s"}`:"No Team Member"}</span>
        </div>

        <div class="flex flex-col gap-4">
          <div role="tablist" aria-label="Profile sections" class="flex flex-wrap items-center gap-1.5 ${n.card} p-2">
            ${[["leave","Leave"],["attendance","Attendance"],["documents","Documents"],["assets","Assets"]].map(([v,w])=>`
              <button role="tab" type="button" data-tab="${v}" aria-selected="${v===_e}" class="px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${v===_e?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}">${w}</button>`).join("")}
          </div>
          <div id="tab-panel" class="${n.card} p-5 flex flex-col gap-3"></div>
        </div>
      </section>
    </div>
    ${r.email_prefs?Fa(r.email_prefs):""}`;const b=i.querySelector("#tab-panel"),k=()=>{i.querySelectorAll("[data-tab]").forEach(v=>{const w=v.dataset.tab===_e;v.setAttribute("aria-selected",w),v.className=`px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${w?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}`}),b.innerHTML=Na(_e,r,{asAdmin:s,canUpload:u,self:t})};k(),S(i,"click","[data-tab]",(v,w)=>{_e=w.dataset.tab,k()}),i.querySelector("[data-avatar]")?.addEventListener("change",async v=>{const w=v.target.files[0];if(w)try{const L=await Xe(w,2097152),_=await R(`/employees/${a.id}/avatar`,{file:L});$(_.message),a.id===E.user.id&&(E.user.avatar_url=_.avatar_url,window.dispatchEvent(new Event("sapphire:user-updated"))),d()}catch(L){$(L.messages?L.messages.join(" "):L.message,"error")}}),S(i,"click",'[data-action="reset-pw"]',async()=>{if(await oe({title:"Reset password?",message:`${a.name} will be signed out everywhere and must use a new temporary password.`,confirmText:"Reset password"}))try{const v=await R(`/employees/${a.id}/reset-password`);Ht(a,v.temporary_password)}catch(v){$(v.message,"error")}}),S(i,"click",'[data-action="toggle-status"]',async()=>{const v=a.status==="active";if(!(v&&!await oe({title:"Deactivate employee?",message:`${a.name} will be signed out and can no longer sign in. Records are kept.`,confirmText:"Deactivate",danger:!0})))try{const w=v?await fe(`/employees/${a.id}`):await J(`/employees/${a.id}`,{...Ha(a),status:"active"});$(w.message),d()}catch(w){$(w.message,"error")}}),i.querySelector("#email-prefs")?.addEventListener("change",async v=>{const w=v.currentTarget,L=Object.fromEntries([...w.querySelectorAll("input[type=checkbox]")].map(_=>[_.name,_.checked]));try{const _=await J("/me/email-preferences",L);$(_.message)}catch(_){v.target.checked=!v.target.checked,$(_.message,"error")}}),S(i,"click",'[data-action="adjust-leave"]',()=>Ia(a,r.leave_balances,d)),S(i,"click",'[data-action="upload-doc"]',()=>Ua(a,d)),S(i,"click","[data-download]",async(v,w)=>{try{await sa(`/documents/${w.dataset.download}/download`,w.dataset.name)&&$("Document saved.")}catch(L){$(L.message,"error")}}),S(i,"click","[data-doc-status]",async(v,w)=>{try{const L=await Jt(`/documents/${w.dataset.id}`,{status:w.dataset.docStatus});$(L.message),d()}catch(L){$(L.message,"error")}}),S(i,"click","[data-doc-delete]",async(v,w)=>{if(await oe({title:"Delete document?",message:"The file will be permanently removed.",confirmText:"Delete",danger:!0}))try{const L=await fe(`/documents/${w.dataset.docDelete}`);$(L.message),d()}catch(L){$(L.message,"error")}}),S(i,"click",'[data-action="assign-asset"]',()=>Oa(a,d)),S(i,"click","[data-asset-status]",async(v,w)=>{try{const L=await J(`/assets/${w.dataset.id}`,{status:w.dataset.assetStatus});$(L.message),d()}catch(L){$(L.message,"error")}}),S(i,"click","[data-asset-delete]",async(v,w)=>{if(await oe({title:"Remove asset?",message:"This asset record will be deleted.",confirmText:"Remove",danger:!0}))try{const L=await fe(`/assets/${w.dataset.assetDelete}`);$(L.message),d()}catch(L){$(L.message,"error")}})}function Na(e,t,{asAdmin:s,canUpload:i,self:r}){if(t.attendance_exempt&&(e==="leave"||e==="attendance"))return I("admin_panel_settings","Not applicable","Super Admin accounts do not record attendance or take leave.");if(e==="leave"){const c=new Date().getFullYear(),u=s&&t.employee.id!==E.user.id&&(G()||t.employee.role!=="hr_manager"),d=g=>`${g>0?"+":"−"}${D(Math.abs(g))}`,m=g=>[g.custom_allowance?`Personal allowance ${D(g.base_quota)}/yr (policy ${D(g.policy_quota)})`:null,g.adjusted?`${d(g.adjusted)} adjusted for ${c}`:null,g.carried_over?`+${D(g.carried_over)} carried over`:null].filter(Boolean),x=g=>g.kind==="adjust"?`${d(g.days)} ${l(g.leave_type)} day${Math.abs(g.days)===1?"":"s"} for ${g.year}`:g.days===null?`${l(g.leave_type)} back to company policy from ${g.year}`:`${l(g.leave_type)} allowance set to ${D(g.days)} days/yr from ${g.year}`,f=t.leave_adjustments||[];return`
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-title text-title-sm">${r?"My Leave Balances":"Leave Balances"} (${c} Policy)</h3>
        <div class="flex items-center gap-3">
          ${u?`<button type="button" data-action="adjust-leave" class="${n.btnSecondarySm}">${p("tune","text-[18px]")}Adjust leave</button>`:""}
          <a href="${s?"#/leave":"#/leave/request"}" class="font-label text-label-md text-light-primary-container hover:underline">${s?"Manage Leave":"Request Leave"}</a>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${t.leave_balances.map(g=>`
          <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border ${m(g).length&&!g.is_unit?"border-light-primary-container/40":"border-light-outline-variant"}">
            <span class="block font-label text-label-sm text-light-on-surface-variant truncate">${l(g.name.replace(/ (Paid )?Leave$/,""))}</span>
            ${g.is_unit?`<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${D(g.units_used)}</span><span class="block font-body text-body-sm text-light-on-surface-variant">used this year</span>`:`<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${D(g.remaining)} / ${D(g.quota)}</span>
                 ${m(g).map(b=>`<span class="block font-body text-body-sm text-light-primary-container">${l(b)}</span>`).join("")}`}
            ${g.pending?`<span class="block font-mono text-mono-sm text-on-warning-container">${D(g.pending)} pending</span>`:""}
          </div>`).join("")}
      </div>
      ${f.length?`
        <h4 class="font-title text-title-sm pt-2">Leave changes by HR</h4>
        <ul class="flex flex-col divide-y divide-light-outline-variant">
          ${f.map(g=>`<li class="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div class="min-w-0"><p class="font-body text-body-md text-light-on-surface">${x(g)}</p>
              <p class="font-body text-body-sm text-light-on-surface-variant break-words">${l(g.reason)}</p></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">${l(g.created_by||"—")} · ${se(g.created_at)}</span>
          </li>`).join("")}
        </ul>`:""}`}if(e==="attendance"){const c=t.recent_attendance;return`<h3 class="font-title text-title-sm">Recent Geo-Fenced Check-Ins</h3>
      ${c.length?`<ul class="flex flex-col text-body-md divide-y divide-light-outline-variant">
        ${c.map(u=>`<li class="flex items-center justify-between gap-3 py-2.5">
          <span class="font-mono text-mono-md tabular-nums">${l(ae(u.work_date))} · ${l(C(u.check_in_at))}${u.check_out_at?` – ${l(C(u.check_out_at))}`:""}</span>
          ${Ne(u)}</li>`).join("")}
      </ul>`:I("location_off","No check-ins yet")}`}if(e==="documents"){const c=t.documents,u={verified:"success",pending:"warning",rejected:"error"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Onboarding Documents</h3>
        ${i?`<button type="button" data-action="upload-doc" class="${n.btnSecondarySm}">${p("upload_file","text-[18px]")}Upload</button>`:""}</div>
      ${c.length?`<ul class="flex flex-col divide-y divide-light-outline-variant">
        ${c.map(d=>`<li class="flex items-center justify-between gap-3 py-2.5">
          <div class="min-w-0"><p class="font-body text-body-md truncate">${l(d.title)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant truncate">${l(d.original_name)} · ${Math.max(1,Math.round(d.size_bytes/1024))} KB</p></div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${A(d.status[0].toUpperCase()+d.status.slice(1),u[d.status])}
            <button type="button" data-download="${d.id}" data-name="${l(d.original_name)}" class="${n.btnIcon} w-8 h-8" title="Download" aria-label="Download">${p("download","text-[18px]")}</button>
            ${s?`${d.status!=="verified"?`<button type="button" data-doc-status="verified" data-id="${d.id}" class="${n.btnIcon} w-8 h-8" title="Mark verified" aria-label="Verify">${p("verified","text-[18px]")}</button>`:""}
              ${d.status!=="rejected"?`<button type="button" data-doc-status="rejected" data-id="${d.id}" class="${n.btnIcon} w-8 h-8" title="Reject" aria-label="Reject">${p("block","text-[18px]")}</button>`:""}
              <button type="button" data-doc-delete="${d.id}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" title="Delete" aria-label="Delete">${p("delete","text-[18px]")}</button>`:""}
          </div></li>`).join("")}
      </ul>`:I("description","No documents uploaded",i?"Upload contracts, CNIC copies or certificates (PDF / image, max 5 MB).":"")}`}const a=t.assets,o={assigned:"info",returned:"neutral",repair:"warning"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Assigned Company Hardware</h3>
      ${s?`<button type="button" data-action="assign-asset" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Assign Asset</button>`:""}</div>
    ${a.length?`<div class="flex flex-col gap-2">${a.map(c=>`
      <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
        <div class="min-w-0"><p class="font-title text-title-sm truncate">${l(c.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Asset #${l(c.asset_tag)}${c.assigned_on?` · since ${l(se(c.assigned_on))}`:""}</p></div>
        <div class="flex items-center gap-1.5 shrink-0">${A(c.status[0].toUpperCase()+c.status.slice(1),o[c.status])}
          ${s?`${c.status!=="returned"?`<button type="button" data-asset-status="returned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Mark returned" aria-label="Mark returned">${p("assignment_return","text-[18px]")}</button>`:`<button type="button" data-asset-status="assigned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Re-assign" aria-label="Re-assign">${p("assignment_ind","text-[18px]")}</button>`}
          <button type="button" data-asset-delete="${c.id}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" title="Remove" aria-label="Remove">${p("delete","text-[18px]")}</button>`:""}
        </div></div>`).join("")}</div>`:I("devices","No hardware assigned")}`}function Ha(e){return Object.fromEntries(["name","email","personal_email","login_id","employee_code","role","phone","cnic","date_of_birth","gender","marital_status","address","department_id","designation","employment_type","pay_type","shift_id","geofence_id","manager_id","hire_date","joining_date","gross_salary","recurring_allowance","bank_name","iban"].map(s=>[s,e[s]??null]))}function Ht(e,t){H({title:"Temporary password",subtitle:`Share this securely with ${e.name}. It is shown only once.`,width:"max-w-md",body:`<div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
        <span class="font-mono text-headline-sm tabular-nums select-all">${l(t)}</span>
        <button type="button" data-copy class="${n.btnSecondarySm}">${p("content_copy","text-[18px]")}Copy</button>
      </div>
      <p class="${n.hint}">Sign-in: <span class="font-mono">${l(e.email)}</span> or Login ID <span class="font-mono">${l(e.login_id)}</span>. Ask them to change it from the profile menu after signing in.</p>
      <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">Done</button></div></div>`,onMount:({el:s})=>s.querySelector("[data-copy]").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(t),$("Copied to clipboard.")}catch{$("Copy failed — select the text instead.","error")}})})}function Fa(e){const t=(s,i,r)=>`
    <label class="flex items-center justify-between gap-4 py-3 border-t border-light-outline-variant first:border-t-0 cursor-pointer">
      <span class="flex flex-col"><span class="font-label text-label-md text-light-on-surface">${i}</span><span class="${n.hint}">${r}</span></span>
      <input type="checkbox" name="${s}" ${e[s]?"checked":""} class="w-5 h-5 shrink-0 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
    </label>`;return`<section id="email-prefs" class="${n.card} p-5 flex flex-col gap-2">
    <header class="flex items-center gap-2">${p("mail","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Email notifications</h2></header>
    <p class="${n.hint}">You always get these in the app (and as pop-ups). Choose which you also want by email.</p>
    <div class="flex flex-col">
      ${t("events","Company events","New, changed and cancelled events that HR chooses to email")}
      ${t("leave","Leave balance changes","When HR adds, removes or sets your leave days")}
      ${t("documents","Documents","When HR asks you to upload a document again")}
    </div>
    <p class="font-body text-body-sm text-light-on-surface-variant flex items-start gap-1.5 pt-1">${p("lock","text-[16px] mt-0.5")}Always emailed: leave approvals and decisions, salary deductions, password and account security.</p>
  </section>`}function Ia(e,t,s){const i=t.filter(a=>!a.is_unit),r=new Date().getFullYear();H({title:`Adjust leave · ${e.name}`,subtitle:"Only this employee is affected. The change and reason are recorded, and they get a notification.",width:"max-w-xl",body:`<form class="flex flex-col gap-4" novalidate>
      <fieldset class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <legend class="${n.label} mb-1.5">What do you want to change?</legend>
        ${[["adjust","Add or remove days","For one year only, e.g. +2 or −1"],["allowance","Set a personal yearly allowance","Replaces the company number from that year on"]].map(([a,o,c],u)=>`
          <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
            <input type="radio" name="kind" value="${a}" ${u===0?"checked":""} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
            <span><span class="block font-title text-title-sm">${o}</span><span class="block ${n.hint}">${c}</span></span>
          </label>`).join("")}
      </fieldset>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${h("Leave type",P("leave_type_id",i.map(a=>[a.leave_type_id,a.name])),{required:!0})}
        ${h("Year",P("year",[r-1,r,r+1].map(a=>[a,String(a)]),r),{required:!0})}
        <div data-days-adjust class="sm:col-span-2">${h("Days to add or remove",y("days",{type:"number",placeholder:"e.g. 2 or -1",mono:!0,attrs:'step="0.5" min="-365" max="365"'}),{required:!0,hint:"Use a minus sign to remove days. Half days allowed (e.g. 1.5)."})}</div>
        <div data-days-allowance class="hidden sm:col-span-2">${h("Personal allowance (days per year)",y("allowance",{type:"number",placeholder:"e.g. 15",mono:!0,attrs:'step="0.5" min="0" max="365"'}),{hint:"Leave empty to go back to the company policy."})}</div>
        ${h("Reason",y("reason",{placeholder:"e.g. Senior grade / overtime on release"}),{required:!0,span:"sm:col-span-2"})}
      </div>
      <p data-now class="p-3 rounded-DEFAULT bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant"></p>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm} justify-center">${p("save","text-[18px]")}Save change</button>
      </div></form>`,onMount:({el:a,close:o})=>{const c=a.querySelector("form"),u=()=>{const d=c.elements.kind.value;a.querySelector("[data-days-adjust]").classList.toggle("hidden",d!=="adjust"),a.querySelector("[data-days-allowance]").classList.toggle("hidden",d!=="allowance");const m=i.find(x=>String(x.leave_type_id)===c.elements.leave_type_id.value);a.querySelector("[data-now]").innerHTML=m?`Now (${r}): <strong class="text-light-on-surface">${D(m.remaining)} of ${D(m.quota)} days left</strong> · allowance ${D(m.base_quota)}/yr${m.custom_allowance?" (personal)":" (company policy)"}${m.adjusted?` · ${m.adjusted>0?"+":""}${D(m.adjusted)} adjusted`:""}${m.carried_over?` · +${D(m.carried_over)} carried over`:""}${m.used||m.pending?` · ${D(m.used)} used, ${D(m.pending)} pending`:""}`:""};c.addEventListener("change",u),u(),c.addEventListener("submit",async d=>{d.preventDefault();const m=N(c),x=c.elements.kind.value,f=x==="adjust"?m.days:m.allowance,g={};if(x==="adjust"&&(f===null||Number(f)===0)&&(g.days=["Enter the days to add (e.g. 2) or remove (e.g. -1)."]),m.reason||(g.reason=["Enter a reason. The employee will see it."]),Object.keys(g).length){j(c,{errors:g});return}await M(c.querySelector("[type=submit]"),async()=>{try{const b=await R(`/employees/${e.id}/leave-adjustments`,{leave_type_id:Number(m.leave_type_id),kind:x,year:Number(m.year),days:f===null?null:Number(f),reason:m.reason});o(),$(b.message,"success",6e3),s()}catch(b){x==="allowance"&&b.errors?.days&&(b.errors.allowance=b.errors.days),j(c,b)}})})}})}function Ua(e,t){H({title:"Upload document",subtitle:"PDF, Word or image · max 5 MB",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${h("Document title",P("title",["Employment Contract (Signed)","National ID (CNIC) Copy","Educational Certificate","Experience Letter","Medical Certificate","Other"].map(s=>[s,s])),{required:!0})}
      <label class="flex flex-col gap-1.5"><span class="${n.label}">File <span class="text-light-error">*</span></span>
        <input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" class="${n.input} file:mr-3 file:px-3 file:py-1.5 file:rounded-DEFAULT file:border-0 file:bg-light-secondary-container file:text-light-on-secondary-container file:font-label"></label>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("upload","text-[18px]")}Upload</button>
      </div></form>`,onMount:({el:s,close:i})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault();const o=r.elements.file.files[0];if(!o){j(r,{errors:{file:["Choose a file to upload."]}});return}await M(r.querySelector("[type=submit]"),async()=>{try{const c=await Xe(o,5242880),u=await R(`/employees/${e.id}/documents`,{title:r.elements.title.value,file:c});$(u.message),i(),t()}catch(c){j(r,c.errors?c:{errors:{file:[c.message]}})}})})}})}function Oa(e,t){H({title:"Assign asset",subtitle:`Company hardware issued to ${e.name}.`,width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${h("Asset name",y("name",{placeholder:'MacBook Pro 14" M3'}),{required:!0})}
      ${h("Asset tag",y("asset_tag",{placeholder:"ST-MBP-090",mono:!0}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Assign</button>
      </div></form>`,onMount:({el:s,close:i})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const o=await R(`/employees/${e.id}/assets`,N(r));$(o.message),i(),t()}catch(o){j(r,o)}})})}})}async function ot(e=null){const t=X(e?"Edit Employee":"Register Employee");t.innerHTML=O();let s=null,i="";try{E.lookups||await W(),e?s=(await T(`/employees/${e}`)).employee:i=(await T("/employees/next-code")).employee_code}catch(d){t.innerHTML=Y(d),t.querySelector('[data-action="retry"]').onclick=()=>ot(e);return}const r=E.lookups,a=(d,m="name",x=null)=>[...x?[["",x]]:[],...d.map(f=>[f.id,f[m]])],o=r.colleagues.filter(d=>String(d.id)!==String(e)).map(d=>[d.id,`${d.name} (${d.employee_code})`]);t.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">${e?`Edit ${l(s.name)}`:"Register New Employee"}</h1>
        <p class="${n.hint}">${e?"Update profile, employment, payroll and access details.":"Create an official Sapphire Technologies employee profile, assign geofence location, and configure payroll."}</p>
      </div>
      <a href="${e?`#/employees/${e}`:"#/employees"}" class="${n.btnSecondarySm}">${p("arrow_back","text-[18px]")}${e?"Back to Profile":"Back to Directory"}</a>
    </div>

    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate autocomplete="off">
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div class="flex items-center gap-2">${p("person","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">1. Personal &amp; Contact Information</h2></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">${e?`Code: ${l(s.employee_code)}`:`Auto Code: EMP-${l(i)}`}</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Full Legal Name",y("name",{placeholder:"e.g., Ayesha Tariq"}),{required:!0})}
            ${h("Work Email",y("email",{type:"email",placeholder:"ayesha.tariq@sapphiretechnologies.us"}),{required:!0})}
            ${h("Personal Email",y("personal_email",{type:"email",placeholder:"ayesha@gmail.com"}))}
            ${h("National ID (CNIC)",y("cnic",{placeholder:"35202-0000000-0",mono:!0}))}
            ${h("Date of Birth",y("date_of_birth",{type:"date"}))}
            ${h("Phone",y("phone",{type:"tel",placeholder:"+92 300 0000000",mono:!0}))}
            ${h("Gender",P("gender",[["","Select…"],["male","Male"],["female","Female"],["other","Other"]]),{hint:"Used for parental leave entitlement."})}
            ${h("Marital Status",P("marital_status",[["","Select…"],"Single","Married","Divorced","Widowed"].map(d=>Array.isArray(d)?d:[d,d])))}
            ${h("City & Address",y("address",{placeholder:"Lahore, Pakistan"}),{span:"sm:col-span-2"})}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("work","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Employment, Shift &amp; Geofence Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Department",P("department_id",a(r.departments,"name","Select department…")))}
            ${h("Designation",y("designation",{placeholder:"e.g., Full-Stack Engineer"}))}
            ${h("Assigned Geofence Work Location",P("geofence_id",a(r.geofences,"label","Select location…")))}
            ${h("Shift Schedule",P("shift_id",[["","Select shift…"],...r.shifts.map(d=>[d.id,`${d.name} (${d.start_time} – ${d.end_time})`])]))}
            ${h("Reporting Line Manager",P("manager_id",[["","No line manager"],...o]))}
            ${h("Employment Type",P("employment_type",["Permanent (Confirmed)","Permanent (Probation)","Contract","Internship"].map(d=>[d,d])))}
            ${h("Hire Date",y("hire_date",{type:"date"}))}
            ${h("Joining Date",y("joining_date",{type:"date"}))}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">3. Compensation &amp; Bank Method</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Gross Monthly Salary (PKR)",y("gross_salary",{type:"number",placeholder:"185000",mono:!0,attrs:'min="0" step="1000"'}))}
            ${h("Recurring Allowance (PKR)",y("recurring_allowance",{type:"number",placeholder:"15000",mono:!0,attrs:'min="0" step="500"'}))}
            ${h("Bank Name",y("bank_name",{placeholder:"Meezan Bank Ltd."}))}
            ${h("IBAN / Account Number",y("iban",{placeholder:"PK36MEZN00028101049218",mono:!0}))}
          </div>
        </section>
      </div>

      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Access &amp; Policy Defaults</h2>
          ${h("System Role (RBAC)",P("role",[["employee","Employee — self-service only"],["team_lead","Team Lead — approves team sick leave"],["hr_manager","HR Manager — directory, policies, approvals"],...G()||s?.role==="superadmin"?[["superadmin","Super Admin — full access"]]:[]],"employee",!G()&&s?.role==="superadmin"?"disabled":""),{hint:"Team members report to the Team Lead chosen as their Reporting Line Manager."})}
          ${h("Login ID",y("login_id",{placeholder:"Auto-generated if empty",mono:!0}))}
          ${h(e?"New password (optional)":"Initial password (optional)",y("password",{type:"password",attrs:'autocomplete="new-password"'}),{hint:e?"Leave empty to keep the current password.":"Leave empty to generate a secure temporary password."})}
          <div class="flex flex-col gap-2 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
            <span class="${n.dt}">Assigned Leave Quota (${new Date().getFullYear()})</span>
            ${r.leave_types.map(d=>`<div class="flex justify-between font-body text-body-sm"><span class="text-light-on-surface-variant">${l(d.name)}</span><span class="font-mono text-mono-md tabular-nums">${d.days_per_year} Days</span></div>`).join("")}
          </div>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${n.btnPrimary} w-full">${p(e?"save":"person_add","text-[20px]")}<span>${e?"Save Changes":"Create Employee Profile"}</span></button>
            <button type="reset" class="${n.btnSecondary} w-full">${e?"Undo Changes":"Clear Form"}</button>
          </div>
        </article>
      </aside>
    </form>`;const c=t.querySelector("form"),u=()=>{if(s)he(c,s);else{const d=r.geofences.find(m=>!m.is_remote_exempt);he(c,{shift_id:r.shifts[0]?.id??"",geofence_id:d?.id??"",employment_type:"Permanent (Confirmed)",role:"employee"})}};u(),c.addEventListener("reset",()=>setTimeout(u)),c.addEventListener("submit",async d=>{d.preventDefault();const m=N(c);await M(c.querySelector("[type=submit]"),async()=>{try{if(e){const x=await J(`/employees/${e}`,{...m,status:s.status});$(x.message),String(e)===String(E.user.id)&&(Object.assign(E.user,x.employee),window.dispatchEvent(new Event("sapphire:user-updated"))),await W(),V(`#/employees/${e}`)}else{const x=await R("/employees",m);$(x.message),await W(),V(`#/employees/${x.employee.id}`),x.temporary_password&&Ht(x.employee,x.temporary_password)}}catch(x){j(c,x)}})})}let ht=Q(),gt=Q().slice(0,7),Se=null,Le=null;function qe(){return new Promise((e,t)=>{if(!("geolocation"in navigator)){t(new Error("Location services are not available on this device."));return}navigator.geolocation.getCurrentPosition(s=>{Le={latitude:s.coords.latitude,longitude:s.coords.longitude,accuracy:Math.round(s.coords.accuracy||0),at:Date.now()},e(Le)},s=>t(new Error({1:"Location permission was denied. Turn on Windows Settings → Privacy & security → Location (and allow desktop apps), then try again.",2:"Your location could not be determined. Check that Wi-Fi / location services are enabled.",3:"Locating timed out. Please try again."}[s.code]||s.message)),{enableHighAccuracy:!0,timeout:2e4,maximumAge:15e3})})}function Ft(e,t){const i=c=>c*Math.PI/180,r=i(t.latitude-e.latitude),a=i(t.longitude-e.longitude),o=Math.sin(r/2)**2+Math.cos(i(e.latitude))*Math.cos(i(t.latitude))*Math.sin(a/2)**2;return Math.round(6371e3*2*Math.atan2(Math.sqrt(o),Math.sqrt(1-o)))}async function ve(){const e=re(),t=X(e?"Geo-Fenced Attendance & Policies":"Geo-Fence Check-In");t.innerHTML=O();let s,i=[];try{[s,i]=await Promise.all([T("/attendance/today"),e?T("/geofences").then(b=>b.geofences):Promise.resolve([])])}catch(b){t.innerHTML=Y(b),t.querySelector('[data-action="retry"]').onclick=ve;return}const r=i.filter(b=>!b.is_remote_exempt);e&&(r.some(b=>b.id===Se)||(Se=(s.geofence&&!s.geofence.is_remote_exempt?s.geofence.id:r[0]?.id)??null));const a=e&&r.find(b=>b.id===Se)||s.geofence;t.innerHTML=`
    ${s.exempt?`<section class="${n.card} p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">${p("admin_panel_settings","text-[24px] text-light-primary-container")}<div><p class="font-title text-title-md">Attendance overview</p><p class="${n.hint}">Super Admin accounts don't record attendance. Monitor the team's check-ins below.</p></div></div>
      <button type="button" data-action="export" class="${n.btnSecondary}">${p("download","text-[18px]")}<span>Export Log</span></button>
    </section>`:`<section id="checkin-banner" class="${n.card} p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"></section>`}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 flex flex-col gap-4">
        <article class="${n.card} p-6 flex flex-col gap-4">
          <header class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h2 class="font-headline text-headline-sm text-light-on-surface">${e?"Active Geofence Zone":"Assigned Geofence Zone"}</h2>
              <p class="${n.hint} truncate">${a?`${l(a.name)}${a.address?` · ${l(a.address)}`:""}`:"No zone assigned"}</p>
            </div>
            ${a?A(a.is_remote_exempt?"Remote Exempt":`${a.radius_m}m Radius`,"info","tabular-nums"):""}
          </header>
          ${e&&r.length>1?`<select id="zone-select" class="${n.input}">${r.map(b=>`<option value="${b.id}" ${b.id===Se?"selected":""}>${l(b.name)} · ${b.employees} staff</option>`).join("")}</select>`:""}
          <div id="radar"></div>
          ${e&&!G()&&a&&!a.is_remote_exempt?`<p class="pt-4 border-t border-light-outline-variant ${n.hint}">Policy: ${a.radius_m}m radius · ${a.grace_minutes}-min grace · outside check-ins are not registered. Only a Super Admin can change zone settings.</p>`:""}
          ${G()&&a&&!a.is_remote_exempt?`
          <form id="policy-form" class="pt-4 border-t border-light-outline-variant flex flex-col gap-3" novalidate>
            <div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Geofence Policy Settings</h3><span class="font-label text-label-sm text-light-primary-container">Admin Only</span></div>
            <div class="grid grid-cols-2 gap-3">
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Allowed Radius (m)</span><input name="radius_m" type="number" min="10" max="50000" value="${a.radius_m}" class="${n.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Late Grace (mins)</span><input name="grace_minutes" type="number" min="0" max="240" value="${a.grace_minutes}" class="${n.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Center Latitude</span><input name="latitude" type="number" step="0.000001" value="${a.latitude??""}" class="${n.inputMono}"></label>
              <label class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Center Longitude</span><input name="longitude" type="number" step="0.000001" value="${a.longitude??""}" class="${n.inputMono}"></label>
            </div>
            <button type="button" data-action="use-my-location" class="self-start inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline">${p("my_location","text-[16px]")}Use my current location as zone center</button>
            <button type="submit" class="w-full py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change">Save Geofence Policy</button>
          </form>`:""}
        </article>
        ${s.exempt?"":Ga(s.punctuality)}
        ${e?`<article id="deductions-card" class="${n.card} p-6 flex flex-col gap-3">${O()}</article>`:""}
      </section>
      <section class="lg:col-span-7 ${n.card} overflow-hidden flex flex-col" id="log-card"></section>
    </div>`;const o=t.querySelector("#checkin-banner"),c=t.querySelector("#radar"),u=t.querySelector("#log-card"),d=b=>{c.innerHTML=Va(a,b)},m=b=>{o&&(o.innerHTML=Ba(b,e))};m(s);const x=s.record?.check_in_lat!=null?{latitude:s.record.check_in_lat,longitude:s.record.check_in_lng}:null;d(Le&&Date.now()-Le.at<12e4?Le:x),a&&!a.is_remote_exempt&&!s.exempt&&qe().then(b=>{t.isConnected&&(d(b),m({...s,preview:b}))}).catch(()=>{});const f=async()=>{u.innerHTML=O();try{if(e){const b=await T("/attendance/daily",{date:ht});u.innerHTML=za(b)}else{const b=await T("/attendance/me",{month:gt});u.innerHTML=Ka(b)}}catch(b){u.innerHTML=Y(b)}};f();const g=t.querySelector("#deductions-card");g&&T("/attendance/deductions").then(b=>{g.innerHTML=Ya(b)}).catch(b=>{g.innerHTML=`<p class="${n.hint}">${l(b.message)}</p>`}),S(t,"click",'[data-action="retry"]',f),S(t,"change","#log-date",b=>{ht=b.target.value||Q(),f()}),S(t,"change","#history-month",b=>{gt=b.target.value||Q().slice(0,7),f()}),S(t,"change","#zone-select",b=>{Se=Number(b.target.value),ve()}),S(t,"click",'[data-action="check-in"], [data-action="check-out"]',async(b,k)=>{const v=k.dataset.action==="check-out";await M(k,async()=>{try{const w=await qe();d(w);const L=await R(v?"/attendance/check-out":"/attendance/check-in",w);$(L.message,L.record.status==="outside"&&!v?"error":"success",6e3),L.deduction&&$(`Salary deduction applied: ${L.deduction.reason}`,"error",9e3),ve()}catch(w){w.errors?.geofence&&!v?Wa(w.errors.geofence[0],s.wfh_today):$(w.messages?w.messages.join(" "):w.message,"error",7e3)}})}),S(t,"click",'[data-action="refresh-location"]',async(b,k)=>{await M(k,async()=>{try{const v=await qe();d(v),m({...s,preview:v}),$(`Location updated (±${v.accuracy}m).`,"info")}catch(v){$(v.message,"error",7e3)}})}),S(t,"click",'[data-action="export"]',()=>Za()),S(t,"click",'[data-action="use-my-location"]',async(b,k)=>{try{const v=await qe(),w=t.querySelector("#policy-form");w.elements.latitude.value=v.latitude.toFixed(6),w.elements.longitude.value=v.longitude.toFixed(6),$(`Center set to your location (±${v.accuracy}m). Save to apply.`,"info")}catch(v){$(v.message,"error",7e3)}}),t.querySelector("#policy-form")?.addEventListener("submit",async b=>{b.preventDefault();const k=b.currentTarget,v={radius_m:Number(k.elements.radius_m.value),grace_minutes:Number(k.elements.grace_minutes.value),latitude:k.elements.latitude.value===""?null:Number(k.elements.latitude.value),longitude:k.elements.longitude.value===""?null:Number(k.elements.longitude.value)};await M(k.querySelector("[type=submit]"),async()=>{try{const w=await J(`/geofences/${a.id}`,v);$(w.message),await W(),ve()}catch(w){j(k,w)}})})}function Ba(e,t){const{shift:s,geofence:i,record:r,attendance_mode:a,attendance_note:o,preview:c,wfh_today:u}=e,d=s?`${C(s.start_time)} – ${C(s.end_time)}`:"No shift assigned";let m,x,f;const g=c&&i&&!i.is_remote_exempt&&i.latitude!=null?Ft(c,i):null;if(a==="paused")m=A(`Attendance paused · ${o}`,"warning","text-label-md px-2.5 py-1"),x="Geo-fenced check-in is paused today per the company holiday calendar.",f="";else if(!r&&u==="approved")m=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}Work From Home approved today</span>`,x="You can check in from anywhere today.",f=`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("home_work","text-[20px]")}<span>Check In (Work From Home)</span></button>`;else if(!r)i?.is_remote_exempt||a==="remote"?m=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("public","text-[16px]")}Remote check-in allowed${a==="remote"?` · ${l(o)}`:""}</span>`:g!=null?m=g<=i.radius_m?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${l(i.name)} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Outside ${l(i.name)} Geofence — check-in not allowed</span>`:m=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">${p("location_searching","text-[16px]")}Not checked in yet</span>`,x=`${c?`Current GPS: <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(Pe(c.latitude,c.longitude))}</span> · `:""}${s?l(s.name):""}${i?` (${i.grace_minutes}-min grace policy active)`:""}`,u==="pending"&&(x+=' · <span class="text-on-warning-container">Work From Home request pending approval</span>'),f=i?`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check In Now</span></button>`:"";else if(r.check_out_at)m=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("task_alt","text-[16px]")}Shift complete</span>`,x=`Checked in <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_in_at))}</span> · Checked out <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_out_at))}</span>`,f=`<span class="${n.btnSecondary} pointer-events-none opacity-70">${p("check","text-[18px]")}Checked Out</span>`;else{const k=r.status!=="outside";m=r.status==="remote"?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}${u==="approved"?"Work From Home check-in":"Remote check-in"}</span>`:k?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${l(i?.name||"Office")} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Checked in outside geofence</span>`,x=`Checked in at <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_in_at))}</span> · GPS <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(Pe(r.check_in_lat,r.check_in_lng))}</span>${r.status==="late"?` · <span class="text-on-warning-container">Late by ${r.late_minutes} min</span>`:""}`,f=`${k?"":`<button type="button" data-action="check-in" class="${n.btnSecondary}">${p("refresh","text-[18px]")}<span>Retry Check-In</span></button>`}
      <button type="button" data-action="check-out" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check Out${s?` (${C(s.end_time)})`:""}</span></button>`}const b=r?.check_in_distance_m!=null&&!r.check_out_at?`${r.check_in_distance_m}m from center · ${i?.radius_m??"—"}m allowed`:g!=null?`${g}m from center · ${i.radius_m}m allowed`:"";return`
    <div class="lg:col-span-7 flex flex-col gap-2">
      <div class="flex items-center gap-2 flex-wrap">${m}${b?`<span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(b)}</span>`:""}</div>
      <h1 class="font-headline text-headline-lg text-light-on-surface">Today's Shift: ${l(d)}</h1>
      <p class="font-body text-body-md text-light-on-surface-variant">${x}${r?.early_leave?` · <span class="text-on-warning-container">Left ${r.early_minutes} min early</span>`:""}</p>
    </div>
    <div class="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3">
      ${f}
      ${a!=="paused"&&i&&!i.is_remote_exempt?`<button type="button" data-action="refresh-location" class="${n.btnIcon} border border-light-outline-variant w-11 h-11" title="Refresh my location" aria-label="Refresh my location">${p("near_me")}</button>`:""}
      ${t?`<button type="button" data-action="export" class="${n.btnSecondary} py-3">${p("download","text-[18px]")}<span>Export Log</span></button>`:""}
    </div>`}function Wa(e,t){const i=(E.lookups?.leave_types||[]).find(r=>r.code==="wfh");H({title:"You are outside the office",subtitle:"Attendance can only be marked inside the office geofence.",width:"max-w-md",body:t==="pending"?`<div class="flex flex-col gap-4"><p class="font-body text-body-md">${l(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-warning-container text-on-warning-container font-body text-body-sm">${p("hourglass_top","text-[18px]")}<span>Your Work From Home request for today is waiting for HR approval. Once approved, you can check in from anywhere.</span></div>
          <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">OK</button></div></div>`:`<form class="flex flex-col gap-4" novalidate>
          <p class="font-body text-body-md text-light-on-surface">${l(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-info-container text-on-info-container font-body text-body-sm">${p("home_work","text-[18px] shrink-0")}<span>Working from home today? Send a Work From Home request to HR. Once approved you can check in from here. Every 2 Work From Home / Half Days = 1 Annual Leave day.</span></div>
          ${h("Reason",ge("reason",{rows:3,placeholder:"e.g., Waiting for internet technician at home"}),{required:!0})}
          <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
            <button type="button" data-close class="${n.btnSecondarySm}">Not now</button>
            <button type="submit" class="${n.btnPrimarySm}" ${i?"":"disabled"}>${p("home_work","text-[18px]")}Apply for Work From Home</button>
          </div></form>`,onMount:({el:r,close:a})=>{const o=r.querySelector("form");o&&o.addEventListener("submit",async c=>{c.preventDefault();const u=o.elements.reason.value.trim();if(!u){j(o,{errors:{reason:["Please give a reason."]}});return}await M(o.querySelector("[type=submit]"),async()=>{try{const d=Q(),m=await R("/leave/requests",{leave_type_id:i.id,duration_type:"full",start_date:d,end_date:d,reason:u});$(m.message,"success",6e3),a(),ve()}catch(d){j(o,d)}})})}})}function Ga(e){if(!e)return"";const t=Math.min(100,e.late_streak/e.threshold*100),s=e.late_streak>=3?"bg-light-error":e.late_streak?"bg-warning":"bg-success";return`<article class="${n.card} p-6 flex flex-col gap-3">
    <div class="flex items-center justify-between"><h2 class="font-title text-title-md">My Punctuality</h2>${e.deducted_days?A(`${e.deducted_days} day deducted this month`,"error"):A("No deductions this month","success")}</div>
    <div class="flex items-center justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Late points in a row</span><span class="font-mono text-mono-md tabular-nums">${e.late_streak} / ${e.threshold}</span></div>
    <div class="h-2 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full ${s}" style="width:${t}%"></div></div>
    <p class="${n.hint}">Late check-in = 1 point · late check-in + early check-out = 2 points. ${e.threshold} points deduct 1 day of salary; an on-time day resets the count.</p>
    ${e.deductions.length?`<ul class="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">${e.deductions.map(i=>`<li class="flex justify-between gap-3 font-body text-body-sm"><span>${l(i.reason)}</span><span class="font-mono text-mono-sm text-light-error tabular-nums whitespace-nowrap">− ${l(ue(i.amount))}</span></li>`).join("")}</ul>`:""}
  </article>`}function Ya(e){return`<div class="flex items-center justify-between"><h2 class="font-title text-title-md">Late Salary Deductions</h2><span class="font-mono text-mono-sm text-light-on-surface-variant">${l(e.month)}</span></div>
    ${e.deductions.length?`<ul class="flex flex-col divide-y divide-light-outline-variant">${e.deductions.map(t=>`
      <li class="py-2.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">${ee(t.user,"w-8 h-8","text-label-sm")}<div class="min-w-0"><p class="font-title text-title-sm truncate">${l(t.user?.name)} (${l(t.user?.employee_code)})</p><p class="${n.hint} truncate">${l(t.reason)}</p></div></div>
        <span class="font-mono text-mono-md text-light-error tabular-nums whitespace-nowrap">− ${l(ue(t.amount))}</span></li>`).join("")}</ul>
      <div class="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-sm"><span>Total (${e.total_days} day${e.total_days===1?"":"s"})</span><span class="font-mono tabular-nums text-light-error">− ${l(ue(e.total_amount))}</span></div>`:I("savings","No deductions this month","5 late points in a row deduct 1 day of salary.")}`}function Va(e,t){if(!e)return`<div class="h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">${I("location_off","No geofence assigned","Ask HR to assign a work location to your profile.")}</div>`;if(e.is_remote_exempt||e.latitude==null)return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center gap-2">
      <span class="w-14 h-14 rounded-full bg-info-container text-on-info-container flex items-center justify-center">${p("public","text-[28px]")}</span>
      <p class="font-title text-title-sm">Remote exempt — check in from anywhere</p></div>`;let s="";if(t){const i=Ft(t,e),r=(t.longitude-e.longitude)*Math.cos(e.latitude*Math.PI/180)*111320,a=(t.latitude-e.latitude)*110540,o=88/e.radius_m;let c=r*o,u=-a*o;const d=Math.hypot(c,u),m=100;d>m&&(c=c/d*m,u=u/d*m);const x=i<=e.radius_m;s=`<div class="absolute flex flex-col items-center -translate-x-1/2 -translate-y-full" style="left: calc(50% + ${c.toFixed(1)}px); top: calc(50% + ${u.toFixed(1)}px);">
      <span class="flex items-center gap-1 px-2 py-0.5 rounded-full ${x?"bg-success text-on-success":"bg-light-error text-light-on-error"} font-label text-label-sm whitespace-nowrap shadow">${p("person_pin_circle","text-[14px]")}You (${i>=1e3?`${(i/1e3).toFixed(1)}km`:`${i}m`})</span>
      <span class="w-2 h-2 rounded-full ${x?"bg-success":"bg-light-error"} mt-0.5"></span></div>`}return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center overflow-hidden">
    <div class="absolute w-44 h-44 rounded-full border-2 border-light-primary-container/30 pulse-ring"></div>
    <div class="w-44 h-44 rounded-full border-2 border-dashed border-light-primary-container bg-info-container/40 flex items-center justify-center relative">
      <div class="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">${p("apartment","text-[24px]")}</div>
    </div>
    ${s}
    <span class="absolute bottom-2.5 left-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(Pe(e.latitude,e.longitude))}</span>
    <span class="absolute bottom-2.5 right-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">r = ${e.radius_m}m</span>
  </div>`}function za(e){const t=e.summary,s=(i,r,a)=>`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-DEFAULT ${a} font-label text-label-sm tabular-nums">${i}<b>${r}</b></span>`;return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">Daily Attendance Log</h2>
        <p class="${n.hint}">Check-ins verified against Sapphire Technologies geofence policies.</p>
      </div>
      <input id="log-date" type="date" value="${l(e.date)}" max="${Q()}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    <div class="px-5 py-3 flex flex-wrap gap-2 border-b border-light-outline-variant bg-light-surface-container-low">
      ${s("Checked in",`${t.checked_in}/${t.active_employees}`,"bg-light-surface-container-lowest border border-light-outline-variant")}
      ${s("On time",t.on_time,"bg-success-container text-on-success-container")}
      ${s("Late",t.late,"bg-warning-container text-on-warning-container")}
      ${s("Outside",t.outside,"bg-light-error-container text-light-on-error-container")}
      ${s("Remote",t.remote,"bg-info-container text-on-info-container")}
    </div>
    ${e.records.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Distance</th><th scope="col" class="${n.th}">Policy Status</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${e.records.map(i=>`<tr class="hover:bg-light-surface-container-low">
          <td class="${n.td}"><div class="flex items-center gap-2.5">${ee(i.user,"w-8 h-8","text-label-sm")}<span class="font-title text-title-sm">${l(i.user?.name)} (${l(i.user?.employee_code)})</span></div></td>
          <td class="${n.tdMono}">${l(C(i.check_in_at))}</td>
          <td class="${n.tdMono}">${i.check_out_at?l(C(i.check_out_at)):'<span class="text-light-outline">Active</span>'}</td>
          <td class="${n.tdMono}">${i.check_in_distance_m!=null?`${i.check_in_distance_m}m`:"—"}</td>
          <td class="px-4 py-3.5">${Ne({...i,check_in_distance_m:null})}</td>
        </tr>`).join("")}
      </tbody></table></div>`:I("event_busy","No check-ins for this date")}`}function Ka(e){return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">My Attendance History</h2>
        <p class="${n.hint}">Your geo-fenced check-in and check-out logs.</p>
      </div>
      <input id="history-month" type="month" value="${l(e.month)}" max="${Q().slice(0,7)}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    ${e.records.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${n.th}">Date</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Geofence Status</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${e.records.map(t=>`<tr>
          <td class="${n.tdMono}">${l(ae(t.work_date))}</td>
          <td class="${n.tdMono}">${l(C(t.check_in_at))}</td>
          <td class="${n.tdMono}">${t.check_out_at?l(C(t.check_out_at)):'<span class="text-light-outline">Active</span>'}</td>
          <td class="px-4 py-3.5">${Ne(t)}</td>
        </tr>`).join("")}
      </tbody></table></div>`:I("event_busy","No attendance records this month")}`}function Za(){const e=`${Q().slice(0,7)}-01`;H({title:"Export attendance log",subtitle:"Download a CSV for payroll or audits.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      <div class="grid grid-cols-2 gap-3">
        ${h("From",y("from",{type:"date",value:e}))}
        ${h("To",y("to",{type:"date",value:Q()}))}
      </div>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("download","text-[18px]")}Export CSV</button>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");i.addEventListener("submit",async r=>{r.preventDefault(),await M(i.querySelector("[type=submit]"),async()=>{try{const a=await T("/attendance/export",{from:i.elements.from.value,to:i.elements.to.value});await St("\uFEFF"+a.content,a.filename)&&($("Attendance log exported."),s())}catch(a){j(i,a)}})})}})}let pe="pending";const Ie=["wfh","half_day"],yt=e=>{const t=e.start_date===e.end_date,s=e.duration_type!=="full"?` · ${e.duration_type==="first_half"?"1st half":"2nd half"}`:"",i=e.annual_days_charged?` · −${D(e.annual_days_charged)} annual`:e.salary_days_charged?` · −${D(e.salary_days_charged)}d salary`:"";return`${t?ae(e.start_date):`${Et(e.start_date)} – ${ae(e.end_date)}`} (${D(e.days)}d)${s}${i}`};function It(e){return e.status==="pending"&&e.can_decide?`<div class="inline-flex items-center gap-2">
      <button type="button" data-approve="${e.id}" class="px-3 py-1 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary">Approve</button>
      <button type="button" data-decline="${e.id}" class="px-3 py-1 rounded-DEFAULT border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low">Decline</button></div>`:e.status==="pending"?`<span class="font-label text-label-sm text-on-warning-container">Awaiting ${l(e.approver_label)}</span>`:e.status==="cancelled"?'<span class="font-label text-label-sm text-light-on-surface-variant">Withdrawn</span>':`<span class="font-label text-label-sm text-light-on-surface-variant">${e.status==="approved"?"Approved":"Declined"} · ${l(e.approver_label)}</span>`}function Ut(e,t){S(e,"click","[data-approve]",(s,i)=>bt(i.dataset.approve,"approve",t)),S(e,"click","[data-decline]",(s,i)=>bt(i.dataset.decline,"decline",t))}async function ie(){const e=re(),t=X(e?"Leave Types & Policy Management":"My Leave Requests");t.innerHTML=O();let s=[],i=[],r=[];try{const o=[T("/leave/balances")];e?o.push(T("/leave-types"),T("/leave/requests",{status:pe})):o.push(T("/leave/requests/me"));const c=await Promise.all(o);i=c[0].balances,e?(s=c[1].leave_types,r=c[2].requests):r=c[1].requests}catch(o){t.innerHTML=Y(o),t.querySelector('[data-action="retry"]').onclick=ie;return}const a=Object.fromEntries(i.map(o=>[o.leave_type_id,o]));e?t.innerHTML=`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">Company Leave Policies</h1>
          <p class="${n.hint}">Leave entitlements, carry-over rules, and approval workflows for Sapphire Technologies.</p>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" data-action="add-type" class="${n.btnSecondary}">${p("add","text-[18px]")}<span>Add Leave Type</span></button>
          ${G()?"":`<a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>`}
        </div>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${s.map(o=>{const c=a[o.id];return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4 ${o.is_active?"":"opacity-60"}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-title text-title-md text-light-on-surface">${l(o.name)}</span>
                <div class="flex items-center gap-1">${o.is_active?A(o.tag_label,o.is_paid?"success":"neutral"):A("Archived","neutral")}
                  <button type="button" data-edit-type="${o.id}" class="${n.btnIcon} w-7 h-7" aria-label="Edit ${l(o.name)}" title="Edit policy">${p("edit","text-[16px]")}</button></div>
              </div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${Ie.includes(o.code)?"2 = 1 Annual":`${o.days_per_year} Days`}<span class="font-body text-body-sm text-light-on-surface-variant"> ${Ie.includes(o.code)?"day":l(o.unit_label)}</span></p>
              <p class="${n.hint}">${l(o.description||"")}</p>
              ${o.carry_over_max?`<span class="self-start">${A("Unused days carry over","info")}</span>`:""}
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">${c?"Your Balance":"Entitlement"}</span>
              <span class="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">${c?c.is_unit?`${D(c.units_used)} used`:`${D(c.remaining)} Days Left`:Ie.includes(o.code)?"No fixed quota":`${o.days_per_year} Days / yr`}</span>
            </div>
          </article>`}).join("")}
      </section>
      <section class="${n.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-headline text-headline-sm text-light-on-surface">Leave Requests &amp; Policy Compliance</h2>
          <div class="flex items-center gap-3">
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Showing ${r.length} ${pe==="all"?"":pe} request${r.length===1?"":"s"}</span>
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["pending","approved","declined","all"].map(o=>`<button type="button" data-filter="${o}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${o===pe?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${o}</button>`).join("")}
            </div>
          </div>
        </div>
        ${r.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
            <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${r.map(o=>`<tr class="align-top">
              <td class="${n.td}"><div class="flex items-center gap-2.5">${ee(o.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(o.user?.name)} (${l(o.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${l(o.reason)}">${l(o.reason)}</p></div></div></td>
              <td class="${n.td}">${l(o.leave_type.name)}</td>
              <td class="${n.tdMono}">${l(yt(o))}</td>
              <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${l(o.policy_check||"—")}${o.has_document?`<button type="button" data-doc="${o.id}" data-name="${l(o.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Document</button>`:""}</td>
              <td class="px-4 py-3.5">${Ge(o.status)}${o.decision_note?`<p class="${n.hint} mt-1">${l(o.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${It(o)}</td>
            </tr>`).join("")}
          </tbody></table></div>`:I("inbox",`No ${pe==="all"?"":pe} leave requests`)}
      </section>`:t.innerHTML=`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">My Leave Entitlements</h1>
          <p class="${n.hint}">Available balances and leave types according to Sapphire Technologies ${new Date().getFullYear()} policy.</p>
        </div>
        <a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${i.map(o=>{if(o.is_unit)return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4">
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${l(o.name)}</span>${A(o.tag_label,"info")}</div>
                <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${D(o.units_used)}<span class="font-body text-body-sm text-light-on-surface-variant"> used this year</span></p>
                <p class="${n.hint}">Every 2 Work From Home / Half Days = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted.</p>
              </div>
              <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span class="text-light-on-surface-variant">Pending</span>
                <span class="font-mono text-mono-md tabular-nums">${D(o.pending)}</span>
              </div>
            </article>`;const c=o.code==="parental",u=[`${D(o.base_quota??o.quota)} days/yr${o.custom_allowance?" (your personal allowance)":""}`,o.adjusted?`${o.adjusted>0?"+":"−"}${D(Math.abs(o.adjusted))} adjusted by HR this year`:null,o.carried_over?`+${D(o.carried_over)} carried over from last year`:null,o.notice_hours?`${o.notice_hours}h advance notice required`:null,o.requires_document_after_days?`Medical document for more than ${o.requires_document_after_days-1} consecutive days`:null,o.code==="sick"?"Approved by Team Lead":null,o.used_by_wfh_half_day?`${D(o.used_by_wfh_half_day)} used by Work From Home / Half Days`:null].filter(Boolean).join(" · ");return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${l(o.name)}</span>${A(c?"Eligible":o.tag_label,"success")}</div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${D(o.remaining)} Days<span class="font-body text-body-sm text-light-on-surface-variant"> ${c&&o.quota<=14?"Paternity":"left"}</span></p>
              <p class="${n.hint}">${l(c?"Confirmed permanent employee benefit.":u)}</p>
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">Used / Pending</span>
              <span class="font-mono text-mono-md tabular-nums">${D(o.used)} / ${D(o.pending)}</span>
            </div>
          </article>`}).join("")}
      </section>
      <section class="${n.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">My Leave History</h2></div>
        ${r.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th><th scope="col" class="${n.th}">Approver</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right"></th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${r.map(o=>`<tr>
              <td class="${n.td}">${l(o.leave_type.name)}<p class="${n.hint} max-w-xs truncate" title="${l(o.reason)}">${l(o.reason)}</p></td>
              <td class="${n.tdMono}">${l(yt(o))}</td>
              <td class="${n.td}">${l(o.approver_label||"—")}</td>
              <td class="px-4 py-3.5">${Ge(o.status)}${o.decision_note?`<p class="${n.hint} mt-1">${l(o.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${o.status==="pending"?`<button type="button" data-cancel="${o.id}" class="${n.btnDangerSm}">Withdraw</button>`:""}</td>
            </tr>`).join("")}
          </tbody></table></div>`:I("beach_access","No leave requests yet","Your requests and their approval status will appear here.")}
      </section>`,S(t,"click","[data-filter]",(o,c)=>{pe=c.dataset.filter,ie()}),Ut(t,ie),S(t,"click","[data-cancel]",async(o,c)=>{if(await oe({title:"Withdraw leave request?",message:"Your manager will no longer see this request.",confirmText:"Withdraw",danger:!0}))try{const u=await R(`/leave/requests/${c.dataset.cancel}/cancel`);$(u.message),ie()}catch(u){$(u.message,"error")}}),S(t,"click",'[data-action="add-type"]',()=>xt()),S(t,"click","[data-edit-type]",(o,c)=>xt(s.find(u=>String(u.id)===c.dataset.editType)))}function bt(e,t,s=ie){const i=t==="approve";H({title:i?"Approve leave request":"Decline leave request",subtitle:"The employee is notified in the app, with a pop-up and by email, including your note.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${h(i?"Note (optional)":"Reason (optional)",ge("note",{rows:3,placeholder:i?"e.g., Enjoy your time off — please hand over the release tasks to Talha.":"e.g., Overlaps with release week — please pick other dates."}))}
      <p data-count class="${n.hint} -mt-2 text-right tabular-nums">0 / 191</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        ${i?`<button type="submit" class="${n.btnPrimarySm}">${p("check","text-[18px]")}Approve Request</button>`:`<button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${p("block","text-[18px]")}Decline Request</button>`}
      </div></form>`,onMount:({el:r,close:a})=>{const o=r.querySelector("form"),c=o.elements.note;c.maxLength=191,c.addEventListener("input",()=>{r.querySelector("[data-count]").textContent=`${c.value.length} / 191`}),o.addEventListener("submit",async u=>{u.preventDefault(),await M(o.querySelector("[type=submit]"),async()=>{try{const d=await R(`/leave/requests/${e}/${t}`,N(o));$(d.message),a(),s()}catch(d){j(o,d)}})})}})}function xt(e=null){H({title:e?`Edit ${e.name}`:"Add leave type",subtitle:"Entitlement and approval rules applied to every request.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${h("Name",y("name",{placeholder:"e.g., Bereavement Leave"}),{required:!0})}
      ${h("Code",y("code",{placeholder:"auto from name",mono:!0}),{hint:"Short identifier, e.g. bereavement"})}
      ${h("Days per year",y("days_per_year",{type:"number",attrs:'min="0" max="366"',mono:!0}),{required:!0})}
      ${h("Unit label",y("unit_label",{placeholder:"/ yr"}))}
      ${h("Advance notice (hours)",y("notice_hours",{type:"number",attrs:'min="0"',mono:!0}),{hint:"0 = no notice needed"})}
      ${h("Document required after (days)",y("requires_document_after_days",{type:"number",attrs:'min="1"',mono:!0}),{hint:"Empty = never required"})}
      ${h("Max carry-over (days)",y("carry_over_max",{type:"number",attrs:'min="0"',mono:!0}))}
      ${h("Badge label",y("tag_label",{placeholder:"Paid"}))}
      ${h("Description",ge("description",{rows:2}),{span:"sm:col-span-2"})}
      <label class="flex items-center gap-2"><input type="checkbox" name="is_paid" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Paid leave</span></label>
      <label class="flex items-center gap-2"><input type="checkbox" name="is_active" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Active (employees can request it)</span></label>
      <div class="sm:col-span-2 flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
        ${e?`<button type="button" data-delete class="${n.btnDangerSm}">${p("delete","text-[16px]")}Delete / archive</button>`:"<span></span>"}
        <div class="flex gap-3"><button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Policy</button></div>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");he(i,e||{is_paid:!0,is_active:!0,unit_label:"/ yr",notice_hours:0,carry_over_max:0}),i.addEventListener("submit",async r=>{r.preventDefault();const a=N(i);["days_per_year","notice_hours","requires_document_after_days","carry_over_max"].forEach(o=>{a[o]!==null&&(a[o]=Number(a[o]))}),await M(i.querySelector("[type=submit]"),async()=>{try{const o=e?await J(`/leave-types/${e.id}`,a):await R("/leave-types",a);$(o.message),s(),await W(),ie()}catch(o){j(i,o)}})}),t.querySelector("[data-delete]")?.addEventListener("click",async()=>{if(await oe({title:`Delete ${e.name}?`,message:"Types with existing requests are archived instead of deleted.",confirmText:"Delete",danger:!0}))try{const r=await fe(`/leave-types/${e.id}`);$(r.message),s(),await W(),ie()}catch(r){$(r.message,"error")}})}})}const je=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;function Ja(){const e=new Date;for(e.setDate(e.getDate()+3);e.getDay()===0||e.getDay()===6;)e.setDate(e.getDate()+1);return e}async function Ot(){const e=new URLSearchParams(location.hash.split("?")[1]||""),t=X("Request Leave");t.innerHTML=O();let s,i;try{[{balances:s},i]=await Promise.all([T("/leave/balances"),T("/me/profile")])}catch(_){t.innerHTML=Y(_),t.querySelector('[data-action="retry"]').onclick=Ot;return}const r=i.employee.manager,a=s.find(_=>_.code==="annual")?.available??0,o=s.find(_=>_.code===e.get("type"))?.leave_type_id??s[0]?.leave_type_id,c=(E.lookups?.colleagues||[]).filter(_=>_.id!==E.user.id),u=Ja(),d=new Date(u);for(d.setDate(d.getDate()+2);d.getDay()===0||d.getDay()===6;)d.setDate(d.getDate()+1);t.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Request Time Off</h1>
        <p class="${n.hint}">Submit a leave application for manager review according to Sapphire Technologies ${new Date().getFullYear()} leave policies.</p>
      </div>
      <a href="#/leave" class="${n.btnSecondarySm}">${p("arrow_back","text-[18px]")}Back to My Leave</a>
    </div>
    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate>
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("event_available","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">1. Leave Type &amp; Dates</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label class="flex flex-col gap-1.5">
              <span class="${n.label}">Leave Type <span class="text-light-error">*</span></span>
              ${P("leave_type_id",s.map(_=>[_.leave_type_id,_.is_unit?`${_.name} (${D(_.units_used)} used this year)`:`${_.name} (${D(_.available)} days ${_.code==="parental"&&_.quota<=14?"Paternity":"left"})`]),o)}
              <span id="type-hint" class="${n.hint}"></span>
            </label>
            <div data-duration-wrap class="hidden">${h("Which half?",P("duration_type",[["full","Full Day(s)"],["first_half","First Half (morning)"],["second_half","Second Half (afternoon)"]],"full"),{required:!0,hint:"Every 2 Half Days / Work From Home days = 1 Annual Leave day."})}</div>
            ${h("Start Date",y("start_date",{type:"date",value:je(u),attrs:`min="${je(new Date)}"`}),{required:!0,hint:"First working day of your absence."})}
            ${h("End Date",y("end_date",{type:"date",value:je(d),attrs:`min="${je(new Date)}"`}),{required:!0,hint:"Weekends and company holidays are excluded automatically."})}
            ${h("Reason for Leave",ge("reason",{rows:3,placeholder:"Briefly explain your leave request for your line manager..."}),{required:!0,span:"sm:col-span-2",hint:`Visible to your reporting manager${r?` (${r.name})`:""} and HR Admin.`})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("assignment_ind","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Work Handover &amp; Supporting Documents</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${h("Backup Colleague",P("backup_user_id",[["","No backup needed"],...c.map(_=>[_.id,`${_.name} (${_.employee_code})${_.department?` — ${_.department}`:""}`])]),{hint:"Recommended for absences longer than 2 working days."})}
            ${h("Emergency Contact Number",y("emergency_contact",{type:"tel",value:i.employee.phone||"",placeholder:"+92 300 0000000",mono:!0}),{hint:"Used only for urgent production escalations."})}
            <div class="sm:col-span-2 flex flex-col gap-1.5">
              <span class="${n.label}">Supporting Document (Optional)</span>
              <div data-dropzone class="p-5 rounded-DEFAULT border-2 border-dashed border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-4 transition-colors duration-state-change">
                <div class="flex items-center gap-3">
                  <span class="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">${p("upload_file")}</span>
                  <div><p id="file-label" class="font-title text-title-sm">Attach PDF or Image (Max 5 MB)</p><p class="${n.hint}">Required for Sick Leave of more than 2 consecutive days.</p></div>
                </div>
                <div class="flex items-center gap-2">
                  <button type="button" data-action="clear-file" class="hidden ${n.btnDangerSm}">Remove</button>
                  <label class="${n.btnSecondarySm} cursor-pointer">Browse File<input type="file" name="document" accept=".pdf,.png,.jpg,.jpeg,.webp" class="hidden"></label>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Leave Summary &amp; Policy Check</h2>
          <div id="summary" class="flex flex-col gap-4"></div>
          <div class="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
            <button type="submit" class="${n.btnPrimary} w-full">${p("send","text-[20px]")}<span>Submit Leave Request</span></button>
            <a href="#/leave" class="${n.btnSecondary} w-full">Cancel</a>
          </div>
        </article>
      </aside>
    </form>`;const m=t.querySelector("form");/^\d{4}-\d{2}-\d{2}$/.test(e.get("date")||"")&&(m.elements.start_date.value=e.get("date"),m.elements.end_date.value=e.get("date"));const x=t.querySelector("#summary"),f=m.elements.document,g=t.querySelector("[data-dropzone]");let b=null,k=0;const v=_=>{b=_,t.querySelector("#file-label").textContent=_?`${_.name} · ${Math.max(1,Math.round(_.size/1024))} KB`:"Attach PDF or Image (Max 5 MB)",t.querySelector('[data-action="clear-file"]').classList.toggle("hidden",!_),_||(f.value=""),L()};f.addEventListener("change",()=>v(f.files[0]||null)),t.querySelector('[data-action="clear-file"]').addEventListener("click",()=>v(null)),g.addEventListener("dragover",_=>{_.preventDefault(),g.classList.add("border-light-primary-container")}),g.addEventListener("dragleave",()=>g.classList.remove("border-light-primary-container")),g.addEventListener("drop",_=>{_.preventDefault(),g.classList.remove("border-light-primary-container"),_.dataTransfer.files[0]&&v(_.dataTransfer.files[0])});const w=()=>{const _=s.find(U=>String(U.leave_type_id)===m.elements.leave_type_id.value);t.querySelector("#type-hint").textContent=_?`Policy: ${_.description||""}`:""};async function L(){w();const U=s.find(F=>String(F.leave_type_id)===m.elements.leave_type_id.value)?.code==="half_day";t.querySelector("[data-duration-wrap]").classList.toggle("hidden",!U),U&&m.elements.duration_type.value==="full"&&(m.elements.duration_type.value="first_half"),U||(m.elements.duration_type.value="full"),m.elements.end_date.closest("label").classList.toggle("hidden",U);const K=N(m);if(U&&(m.elements.end_date.value=K.start_date||"",K.end_date=K.start_date),!K.start_date||!K.end_date)return;const lt=++k;x.innerHTML=`<div class="${n.hint} flex items-center gap-2">${p("progress_activity","text-[16px] spin")}Checking policy…</div>`;try{const F=await R("/leave/requests/preview",{leave_type_id:Number(K.leave_type_id),duration_type:K.duration_type,start_date:K.start_date,end_date:K.end_date,has_document:!!b});if(lt!==k)return;x.innerHTML=`
        ${F.is_unit?`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested</span><span class="font-mono text-mono-md tabular-nums">${D(F.days)} Day${F.days===1?"":"s"}</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Annual Leave left</span><span class="font-mono text-mono-md tabular-nums">${D(a)} Days</span></div>
          <p class="${n.hint}">Every 2 Work From Home / Half Days (any dates) = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted instead.</p>
        </div>`:`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Available Balance</span><span class="font-mono text-mono-md tabular-nums">${D(F.available)} Days</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested Duration</span><span class="font-mono text-mono-md tabular-nums">${D(F.days)} Days</span></div>
          <div class="flex justify-between font-body text-body-md pt-2.5 border-t border-light-outline-variant"><span class="font-title text-title-sm">Remaining Balance</span><span class="font-mono text-mono-md tabular-nums font-semibold ${F.ok?"text-light-primary-container":"text-light-error"}">${D(F.remaining_after)} Days</span></div>
        </div>`}
        ${F.excluded_dates.length?`<p class="${n.hint}">Excluded (weekends/holidays): ${F.excluded_dates.map($e=>l(ae($e))).join(", ")}</p>`:""}
        <div class="flex flex-col gap-2">
          <span class="${n.dt}">Policy Compliance</span>
          ${F.checks.map($e=>`<div class="flex items-start gap-2 font-body text-body-sm ${$e.ok?"text-on-success-container":"text-light-error"}">${p($e.ok?"check_circle":"cancel","text-[18px] shrink-0")}<span>${l($e.label)}</span></div>`).join("")}
          <div class="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant">${p("supervisor_account","text-[18px] shrink-0")}<span>Approval by ${l(F.approver_label||"HR Manager")}</span></div>
        </div>`,m.querySelector("[type=submit]").disabled=!F.ok}catch(F){if(lt!==k)return;x.innerHTML=`<div class="flex items-start gap-2 font-body text-body-sm text-light-error">${p("error","text-[18px]")}<span>${l(F.messages.join(" "))}</span></div>`,m.querySelector("[type=submit]").disabled=!0}}m.addEventListener("change",_=>{_.target.name!=="document"&&L()}),L(),m.addEventListener("submit",async _=>{_.preventDefault();const U=N(m);if(!U.reason){j(m,{errors:{reason:["Please give a reason for your leave request."]}});return}await M(m.querySelector("[type=submit]"),async()=>{try{const le={...U,leave_type_id:Number(U.leave_type_id),backup_user_id:U.backup_user_id?Number(U.backup_user_id):null};b&&(le.document=await Xe(b,5*1048576));const K=await R("/leave/requests",le);$(K.message),V("#/leave")}catch(le){j(m,le.errors?le:{message:le.message})}})})}async function Ee(){const e=X("RBAC & Policies");e.innerHTML=O();let t,s,i,r,a;try{[{geofences:t},{departments:s},{shifts:i},{employees:r},a]=await Promise.all([T("/geofences"),T("/departments"),T("/shifts"),T("/employees",{status:"active"}),T("/settings/work-time")])}catch(f){e.innerHTML=Y(f),e.querySelector('[data-action="retry"]').onclick=Ee;return}const o=f=>r.filter(g=>g.role===f).length,c=r.filter(f=>["superadmin","hr_manager"].includes(f.role));e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">RBAC &amp; Policies</h1>
      <p class="${n.hint}">Role-based access, geofence zones, departments and shift schedules used across Sapphire EMS.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <header class="flex items-center gap-2 pb-3 border-b border-light-outline-variant">${p("admin_panel_settings","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Role-Based Access</h2></header>
          <div class="grid grid-cols-2 gap-3">
            ${[["superadmin","bg-light-primary-container text-light-on-primary-container"],["hr_manager","bg-info-container text-on-info-container"],["team_lead","bg-warning-container text-on-warning-container"],["employee","bg-success-container text-on-success-container"]].map(([f,g])=>`<div class="p-3 rounded-DEFAULT ${g}"><span class="block font-label text-label-sm">${Je[f]}s</span><span class="font-headline text-headline-md tabular-nums">${o(f)}</span></div>`).join("")}
          </div>
          <ul class="flex flex-col gap-3 text-body-sm">
            <li class="flex gap-2">${p("shield_lock","text-[18px] text-light-primary-container shrink-0")}<span><b>Super Admin</b> — every screen and action, including geofence zones, departments, shifts and Super Admin accounts. Approves HR Managers' leave.</span></li>
            <li class="flex gap-2">${p("shield_person","text-[18px] text-light-primary-container shrink-0")}<span><b>HR Manager</b> — directory, registration, payroll, leave policies, events, attendance log &amp; exports. Approves annual leave and Team Leads' leave.</span></li>
            <li class="flex gap-2">${p("groups","text-[18px] text-light-primary-container shrink-0")}<span><b>Team Lead</b> — self-service plus their team's attendance; approves the team's sick leave.</span></li>
            <li class="flex gap-2">${p("person","text-[18px] text-light-primary-container shrink-0")}<span><b>Employee</b> — own profile, geo-fenced check-in, leave requests, events &amp; RSVPs.</span></li>
          </ul>
          <div class="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <span class="${n.dt}">Super Admins &amp; HR Managers</span>
            ${c.map(f=>`<a href="#/employees/${f.id}" class="flex items-center gap-2.5 p-2 rounded-DEFAULT hover:bg-light-surface-container-low">${ee(f,"w-8 h-8","text-label-sm")}<span class="min-w-0"><span class="block font-title text-title-sm truncate">${l(f.name)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant">${l(f.employee_code)} · ${l(f.role_label)}</span></span></a>`).join("")}
            <p class="${n.hint}">Change a person's role from their profile → Edit Profile → System Role.</p>
          </div>
        </article>
        <a href="#/company" class="${n.card} p-4 flex items-center justify-between hover:bg-light-surface-container-low"><span class="flex items-center gap-2 font-title text-title-sm">${p("apartment","text-[20px] text-light-primary-container")}Company profile &amp; events</span>${p("chevron_right")}</a>
      </section>

      <section class="lg:col-span-8 flex flex-col gap-6">
        <form id="work-time" class="${n.card} p-5 flex flex-col gap-4" novalidate>
          <header class="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
            <div class="flex items-center gap-2">${p("schedule","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Working Hours &amp; Late Policy</h2></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Applies to everyone</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            ${h("Office start time",y("start_time",{type:"time",value:a.start_time}),{required:!0})}
            ${h("Office end time",y("end_time",{type:"time",value:a.end_time}),{required:!0,hint:"Checking out before this counts as leaving early."})}
            ${h("Grace period (minutes)",y("grace_minutes",{type:"number",value:a.grace_minutes,mono:!0,attrs:'min="0" max="240"'}),{required:!0})}
          </div>
          <p id="wt-summary" class="${n.hint}"></p>
          <div class="flex justify-end"><button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Working Hours</button></div>
        </form>
        <article class="${n.card} overflow-hidden">
          <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
            <div class="flex items-center gap-2">${p("my_location","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Geofence Zones</h2></div>
            <button type="button" data-add="zone" class="${n.btnPrimarySm}">${p("add","text-[18px]")}Add Zone</button>
          </div>
          ${t.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
            <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
              <th class="${n.th}">Zone</th><th class="${n.th}">Center</th><th class="${n.th}">Radius</th><th class="${n.th}">Grace</th><th class="${n.th}">Staff</th><th class="${n.th}"></th></tr></thead>
            <tbody class="divide-y divide-light-outline-variant">
              ${t.map(f=>`<tr>
                <td class="${n.td}"><p class="font-title text-title-sm">${l(f.name)}</p><p class="${n.hint}">${l(f.address||"")}</p></td>
                <td class="${n.tdMono} text-mono-sm">${f.is_remote_exempt?A("Remote exempt","info"):l(Pe(f.latitude,f.longitude))}</td>
                <td class="${n.tdMono}">${f.is_remote_exempt?"—":`${f.radius_m}m`}</td>
                <td class="${n.tdMono}">${f.grace_minutes}m</td>
                <td class="${n.tdMono}">${f.employees}</td>
                <td class="px-4 py-3.5 text-right whitespace-nowrap">${Ue("zone",f.id)}</td></tr>`).join("")}
            </tbody></table></div>`:I("location_off","No zones")}
        </article>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("corporate_fare","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Departments</h2></div>
              <button type="button" data-add="dept" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${s.map(f=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${l(f.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant">${l(f.code||"—")} · ${f.users_count} staff</p></div>
                <div class="whitespace-nowrap">${Ue("dept",f.id)}</div></li>`).join("")}
            </ul>
          </article>
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("schedule","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Shift Schedules</h2></div>
              <button type="button" data-add="shift" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${i.map(f=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${l(f.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(C(f.start_time))} – ${l(C(f.end_time))}</p></div>
                <div class="whitespace-nowrap">${Ue("shift",f.id)}</div></li>`).join("")}
            </ul>
          </article>
        </div>
      </section>
    </div>`;const u=e.querySelector("#work-time"),d=()=>{const f=N(u),[g,b]=(f.start_time||"00:00").split(":").map(Number),k=new Date(2e3,0,1,g,b+Number(f.grace_minutes||0));e.querySelector("#wt-summary").textContent=`Check-ins up to ${C(`${String(k.getHours()).padStart(2,"0")}:${String(k.getMinutes()).padStart(2,"0")}`)} are on time; later is late (1 point). Late + leaving before ${C(f.end_time||"00:00")} = 2 points. 5 points in a row deduct 1 day of salary.`};u.addEventListener("input",d),d(),u.addEventListener("submit",async f=>{f.preventDefault();const g=N(u);await M(u.querySelector("[type=submit]"),async()=>{try{const b=await J("/settings/work-time",{...g,grace_minutes:Number(g.grace_minutes),shift_id:a.shift_id});$(b.message),await W(),Ee()}catch(b){j(u,b)}})});const m={zone:t,dept:s,shift:i},x=(f,g)=>m[f].find(b=>String(b.id)===String(g));S(e,"click","[data-add]",(f,g)=>vt(g.dataset.add)),S(e,"click","[data-edit]",(f,g)=>vt(g.dataset.edit,x(g.dataset.edit,g.dataset.id))),S(e,"click","[data-remove]",async(f,g)=>{const b=g.dataset.remove,k=x(b,g.dataset.id);if(await oe({title:`Delete ${k.name}?`,message:"Employees linked to it will be left unassigned.",confirmText:"Delete",danger:!0}))try{const v=await fe(`${ze[b]}/${k.id}`);$(v.message),await W(),Ee()}catch(v){$(v.message,"error")}})}const ze={zone:"/geofences",dept:"/departments",shift:"/shifts"},Ue=(e,t)=>`
  <button type="button" data-edit="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8" aria-label="Edit" title="Edit">${p("edit","text-[18px]")}</button>
  <button type="button" data-remove="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" aria-label="Delete" title="Delete">${p("delete","text-[18px]")}</button>`;function vt(e,t=null){const s={zone:"geofence zone",dept:"department",shift:"shift"},i={zone:`${h("Zone name",y("name",{placeholder:"Sapphire Office — Lahore HQ"}),{required:!0,span:"sm:col-span-2"})}
      ${h("Address",y("address",{placeholder:"Gulberg III, Lahore"}),{span:"sm:col-span-2"})}
      ${h("Center latitude",y("latitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${h("Center longitude",y("longitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${h("Allowed radius (m)",y("radius_m",{type:"number",mono:!0,attrs:'min="10"'}),{required:!0})}
      ${h("Late grace (mins)",y("grace_minutes",{type:"number",mono:!0,attrs:'min="0"'}),{required:!0})}
      <label class="sm:col-span-2 flex items-center gap-2"><input type="checkbox" name="is_remote_exempt" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Remote exempt (check in from anywhere)</span></label>`,dept:`${h("Department name",y("name"),{required:!0})}${h("Code",y("code",{mono:!0,placeholder:"SE"}))}`,shift:`${h("Shift name",y("name",{placeholder:"Shift 3"}),{required:!0,span:"sm:col-span-2"})}
      ${h("Start time",y("start_time",{type:"time"}),{required:!0})}${h("End time",y("end_time",{type:"time"}),{required:!0})}`};H({title:`${t?"Edit":"Add"} ${s[e]}`,width:"max-w-lg",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>${i[e]}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save</button>
      </div></form>`,onMount:({el:r,close:a})=>{const o=r.querySelector("form");he(o,t||(e==="zone"?{radius_m:150,grace_minutes:15}:{})),o.addEventListener("submit",async c=>{c.preventDefault();const u=N(o);e==="zone"&&["latitude","longitude","radius_m","grace_minutes"].forEach(d=>{u[d]!==null&&(u[d]=Number(u[d]))}),await M(o.querySelector("[type=submit]"),async()=>{try{const d=t?await J(`${ze[e]}/${t.id}`,u):await R(ze[e],u);$(d.message),a(),await W(),Ee()}catch(d){j(o,d)}})})}})}let ke="pending";const Qa=e=>(e.start_date===e.end_date?ae(e.start_date):`${Et(e.start_date)} – ${ae(e.end_date)}`)+` (${D(e.days)}d)`;async function Me(){const e=X("Team & Approvals");e.innerHTML=O();let t,s;try{[t,{requests:s}]=await Promise.all([T("/team/members"),T("/team/leave-requests",{status:ke})])}catch(a){e.innerHTML=Y(a),e.querySelector('[data-action="retry"]').onclick=Me;return}const i=s.filter(a=>a.can_decide).length,r=t.members.filter(a=>a.today).length;e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">My Team</h1>
      <p class="${n.hint}">Sick leave requests from your team come to you for approval. Other leave types are approved by HR.</p>
    </div>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="${n.card} p-5"><span class="${n.dt}">Team Members</span><p class="font-headline text-headline-lg tabular-nums">${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Checked In Today</span><p class="font-headline text-headline-lg tabular-nums">${r} / ${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Awaiting Your Approval</span><p class="font-headline text-headline-lg tabular-nums ${i?"text-on-warning-container":""}">${i}</p></div>
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-headline text-headline-sm text-light-on-surface">Team Leave Requests</h2>
        <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
          ${["pending","approved","declined","all"].map(a=>`<button type="button" data-filter="${a}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${a===ke?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${a}</button>`).join("")}
        </div>
      </div>
      ${s.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
          <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${s.map(a=>`<tr class="align-top">
            <td class="${n.td}"><div class="flex items-center gap-2.5">${ee(a.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(a.user?.name)} (${l(a.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${l(a.reason)}">${l(a.reason)}</p></div></div></td>
            <td class="${n.td}">${l(a.leave_type.name)}</td>
            <td class="${n.tdMono}">${l(Qa(a))}</td>
            <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${l(a.policy_check||"—")}${a.has_document?`<button type="button" data-doc="${a.id}" data-name="${l(a.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Medical document</button>`:""}</td>
            <td class="px-4 py-3.5">${Ge(a.status)}${a.decision_note?`<p class="${n.hint} mt-1">${l(a.decision_note)}</p>`:""}</td>
            <td class="px-4 py-3.5 text-right">${It(a)}</td>
          </tr>`).join("")}
        </tbody></table></div>`:I("inbox",`No ${ke==="all"?"":ke} team leave requests`)}
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">Today's Team Attendance</h2></div>
      ${t.members.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Member</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th}">Late Points</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${t.members.map(a=>`<tr>
            <td class="${n.td}"><div class="flex items-center gap-2.5">${ee(a,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(a.name)} (${l(a.employee_code)})</p><p class="${n.hint}">${l(a.designation||"")}</p></div></div></td>
            <td class="${n.tdMono}">${a.today?l(C(a.today.check_in_at)):"—"}</td>
            <td class="${n.tdMono}">${a.today?.check_out_at?l(C(a.today.check_out_at)):"—"}</td>
            <td class="px-4 py-3.5">${a.today?Ne(a.today):A("Not checked in","neutral")}</td>
            <td class="px-4 py-3.5">${a.late_streak?A(`${a.late_streak} / 5 late points`,a.late_streak>=3?"error":"warning"):A("On track","success")}</td>
          </tr>`).join("")}
        </tbody></table></div>`:I("group_off","No team members","HR assigns team members by setting you as their Reporting Line Manager.")}
    </section>`,S(e,"click","[data-filter]",(a,o)=>{ke=o.dataset.filter,Me()}),Ut(e,Me)}const Xa=[["pending","Pending"],["approved","Approved"],["rejected","Rejected"]];let Z="pending";async function Bt(){const e=X("Registrations");e.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Registration Requests</h1>
        <p class="${n.hint}">People who registered themselves from the sign-in screen. Approving creates their employee account with the password they chose.</p>
      </div>
    </div>
    <div role="tablist" class="flex gap-1 p-1 rounded-DEFAULT bg-light-surface-container w-full sm:w-fit overflow-x-auto">
      ${Xa.map(([a,o])=>`<button type="button" role="tab" data-tab="${a}" aria-selected="${a===Z}" class="flex-1 sm:flex-none px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap ${a===Z?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${o}<span data-count="${a}"></span></button>`).join("")}
    </div>
    <div id="reg-list" class="${n.card} overflow-hidden">${O()}</div>`;const t=e.querySelector("#reg-list");let s=[];const i=async()=>{t.innerHTML=O();try{const a=await T("/registrations",{status:Z});s=a.requests,at(a.pending_count),e.querySelector('[data-count="pending"]').innerHTML=a.pending_count?` <span class="ml-1 px-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm tabular-nums">${a.pending_count}</span>`:"",t.innerHTML=s.length?r():I("how_to_reg",Z==="pending"?"No requests waiting":`No ${Z} requests`,Z==="pending"?"New sign-ups from the login page will appear here.":"")}catch(a){t.innerHTML=Y(a)}},r=()=>`
    <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${n.th}">Applicant</th><th scope="col" class="${n.th}">Phone</th><th scope="col" class="${n.th}">Department</th>
        <th scope="col" class="${n.th}">Designation</th><th scope="col" class="${n.th}">Submitted</th>
        <th scope="col" class="${n.th}">${Z==="pending"?"":Z==="approved"?"Account":"Reason"}</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${s.map(a=>`
          <tr>
            <td class="${n.td}"><p class="font-title text-title-sm">${l(a.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant break-all">${l(a.email)}</p></td>
            <td class="${n.td} font-mono text-mono-sm whitespace-nowrap">${l(a.phone||"—")}</td>
            <td class="${n.td}">${l(a.department||"—")}</td>
            <td class="${n.td}">${l(a.designation||"—")}</td>
            <td class="${n.td} whitespace-nowrap">${se(a.submitted_at)}</td>
            <td class="px-4 py-3">${Z==="pending"?`<div class="flex justify-end gap-2">
                  <button type="button" data-review="${a.id}" class="${n.btnPrimarySm} whitespace-nowrap">${p("fact_check","text-[18px]")}Review</button>
                  <button type="button" data-reject="${a.id}" class="${n.btnSecondarySm} whitespace-nowrap">${p("block","text-[18px]")}Reject</button>
                </div>`:Z==="approved"?`<div class="flex flex-col gap-0.5">${A("Approved","success")}<span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">Login ID ${l(a.login_id||"—")} · by ${l(a.reviewed_by||"—")}</span>${a.user_id?`<a href="#/employees/${a.user_id}" class="font-label text-label-md text-light-primary-container hover:underline">Open profile</a>`:""}</div>`:`<div class="flex flex-col gap-0.5">${A("Rejected","error")}<span class="font-body text-body-sm text-light-on-surface-variant">${l(a.rejection_reason||"No reason given")} · by ${l(a.reviewed_by||"—")}</span></div>`}
            </td>
          </tr>`).join("")}
      </tbody></table></div>`;S(e,"click","[data-tab]",(a,o)=>{Z=o.dataset.tab,Bt()}),S(e,"click",'[data-action="retry"]',i),S(e,"click","[data-review]",(a,o)=>en(s.find(c=>String(c.id)===o.dataset.review),i)),S(e,"click","[data-reject]",(a,o)=>tn(s.find(c=>String(c.id)===o.dataset.reject),i)),i()}function be(e,t){return`<div class="flex flex-col gap-0.5"><span class="${n.label}">${l(e)}</span><span class="font-body text-body-md text-light-on-surface break-words">${l(t||"—")}</span></div>`}async function en(e,t){if(!E.lookups)try{await W()}catch{}const s=E.lookups||{departments:[],shifts:[],geofences:[],colleagues:[]},i=G()?["employee","team_lead","hr_manager"]:["employee","team_lead"],r=s.departments.find(c=>c.id===e.department_id),a=s.colleagues.find(c=>c.role==="team_lead"&&r&&c.department===r.name),o=s.geofences.find(c=>!c.is_remote_exempt);H({title:`Review ${e.name}`,subtitle:`Registered ${ae(e.submitted_at)}. Approving creates the account; they sign in with the password they chose.`,width:"max-w-3xl",body:`<div class="flex flex-col gap-5">
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-DEFAULT bg-light-surface-container-low">
        ${be("Email",e.email)}${be("Phone",e.phone)}${be("CNIC",e.cnic)}
        ${be("Date of birth",e.date_of_birth?se(e.date_of_birth):"")}${be("Gender",e.gender?e.gender[0].toUpperCase()+e.gender.slice(1):"")}${be("Address",e.address)}
      </section>
      <form class="flex flex-col gap-4" novalidate>
        <h3 class="font-title text-title-md text-light-on-surface">Employment details</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${h("Access role",P("role",i.map(c=>[c,Je[c]]),"employee"),{required:!0})}
          ${h("Department",P("department_id",[["","No department"],...s.departments.map(c=>[c.id,c.name])],e.department_id??""))}
          ${h("Designation",y("designation",{value:e.designation||"",placeholder:"e.g., Software Engineer"}))}
          ${h("Reporting line manager",P("manager_id",[["","No line manager"],...s.colleagues.map(c=>[c.id,`${c.name} (${c.employee_code})`])],a?.id??""))}
          ${h("Shift schedule",P("shift_id",s.shifts.map(c=>[c.id,`${c.name} (${c.start_time} – ${c.end_time})`]),s.shifts[0]?.id??""))}
          ${h("Work location (geofence)",P("geofence_id",s.geofences.map(c=>[c.id,c.label]),o?.id??""))}
          ${h("Joining date",y("joining_date",{type:"date",value:Q()}))}
          ${h("Gross salary (PKR / month)",y("gross_salary",{type:"number",placeholder:"e.g., 120000",mono:!0,attrs:'min="0" step="1000"'}),{hint:"Used for salary deductions. You can set it later."})}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm} justify-center">${p("how_to_reg","text-[18px]")}Approve &amp; create account</button>
        </div>
      </form>
    </div>`,onMount:({el:c,close:u})=>{const d=c.querySelector("form");d.addEventListener("submit",async m=>{m.preventDefault(),await M(d.querySelector("[type=submit]"),async()=>{try{const x=await R(`/registrations/${e.id}/approve`,N(d));u(),$(x.message,"success",8e3),W().catch(()=>{}),t()}catch(x){j(d,x)}})})}})}function tn(e,t){H({title:`Reject ${e.name}?`,subtitle:"No account is created. They get an email with your reason.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${h("Reason (optional)",ge("reason",{rows:3,placeholder:"e.g., Please register with your Sapphire work email."}))}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${p("block","text-[18px]")}Reject request</button>
      </div></form>`,onMount:({el:s,close:i})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const o=await R(`/registrations/${e.id}/reject`,N(r));i(),$(o.message),t()}catch(o){j(r,o)}})})}})}const Wt=document.getElementById("app");let it=!1,Ke=null;const ye=(e,t="#/company")=>s=>re()?e(s):V(t);B("company",()=>xe());B("events/new",ye(()=>st()));B("events/:id/edit",ye(e=>st(e.id)));B("employees",ye(()=>Pa(),"#/profile"));B("employees/new",ye(()=>ot()));B("employees/:id",ye(e=>Ra(e.id),"#/profile"));B("employees/:id/edit",ye(e=>ot(e.id)));B("profile",e=>re()?V(`#/employees/${E.user.id}`):Ca());B("registrations",ye(e=>Bt()));B("attendance",()=>ve());B("leave",()=>ie());B("leave/request",()=>G()?V("#/leave"):Ot());B("settings",e=>G()?Ee():V("#/company"));B("team",e=>kt()?Me():V("#/company"));Sa(()=>V("#/company"));window.addEventListener("hashchange",()=>{E.user&&nt()});async function Gt(e){E.user=e,la();try{await W()}catch{E.lookups=null}ya(Wt),it=!0,Ve(),clearInterval(Ke),Ke=setInterval(Ve,3e4),ma(),!location.hash||location.hash==="#/"||location.hash==="#/login"?location.hash="#/company":nt()}function rt(e){fa(),E.user=null,E.lookups=null,it=!1,clearInterval(Ke),ka(Wt,{message:e,onSuccess:t=>Gt(t)})}window.addEventListener("sapphire:logout",()=>rt());window.addEventListener("focus",()=>{E.user&&Ve()});window.addEventListener("sapphire:user-updated",()=>{it&&Mt()});zt(()=>{E.user&&($("Your session has expired. Please sign in again.","error"),rt())});window.addEventListener("dragover",e=>e.preventDefault());window.addEventListener("drop",e=>{e.target.closest("[data-dropzone]")||e.preventDefault()});(async function(){try{if(await ta()){const t=await T("/auth/me");await Gt(t.user);return}}catch{}rt()})();
