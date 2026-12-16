(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))i(l);new MutationObserver(l=>{for(const a of l)if(a.type==="childList")for(const o of a.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(l){const a={};return l.integrity&&(a.integrity=l.integrity),l.referrerPolicy&&(a.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?a.credentials="include":l.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function i(l){if(l.ep)return;l.ep=!0;const a=s(l);fetch(l.href,a)}})();async function jt(e,t={},s){return window.__TAURI_INTERNALS__.invoke(e,t,s)}const rt=typeof window<"u"&&!!window.__TAURI_INTERNALS__,ct="/api/v1";class Pt extends Error{constructor({status:t=0,message:s="Something went wrong.",errors:i=null}={}){super(s),this.status=t,this.errors=i}get messages(){if(this.errors&&typeof this.errors=="object"){const t=Object.entries(this.errors).filter(([s])=>s!=="detail").flatMap(([,s])=>s).filter(Boolean);if(t.length)return t}return[this.message]}}const dt=new Set,Ct=e=>dt.add(e);function pt(){const e=document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);return e?decodeURIComponent(e[1]):""}async function Rt(){pt()||await fetch("/sanctum/csrf-cookie",{credentials:"same-origin"})}async function le(e,t,s=null,i=null,{raw:l=!1}={}){const a=new URL(ct+t,location.origin);i&&Object.entries(i).forEach(([d,u])=>{u!==""&&u!=null&&a.searchParams.set(d,u)}),e!=="GET"&&await Rt();let o;try{o=await fetch(a,{method:e,credentials:"same-origin",headers:{Accept:"application/json",...s?{"Content-Type":"application/json"}:{},...e!=="GET"?{"X-XSRF-TOKEN":pt()}:{}},body:s&&e!=="GET"?JSON.stringify(s):void 0})}catch(d){throw{status:0,message:"Cannot reach the Sapphire API. Check your internet connection and try again.",errors:{detail:[String(d)]}}}if(l&&o.ok)return o;const c=await o.json().catch(()=>({}));if(o.ok)return c;throw o.status===419?{status:401,message:"Your session has expired. Please sign in again."}:{status:o.status,message:c.message||`Request failed (${o.status}).`,errors:c.errors||null}}function Je(e,t){const s=document.createElement("a");return s.href=URL.createObjectURL(e),s.download=t,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),t}const Ht={api_request:({method:e,path:t,body:s,query:i})=>le(e,t,s,i),public_request:({method:e,path:t,body:s})=>le(e,t,s),login:({login:e,password:t})=>le("POST","/auth/login",{login:e,password:t,session:!0}),logout:()=>le("POST","/auth/logout").catch(()=>null),has_session:async()=>{try{return await le("GET","/auth/me"),!0}catch{return!1}},get_config:()=>({api_base_url:location.origin+ct}),test_connection:()=>le("GET","/health"),download_file:async({path:e,suggestedName:t})=>Je(await(await le("GET",e,null,null,{raw:!0})).blob(),t),save_text_file:({content:e,suggestedName:t})=>Je(new Blob([e],{type:"text/plain;charset=utf-8"}),t)};async function Q(e,t={}){try{return rt?await jt(e,t):await Ht[e](t)}catch(s){const i=new Pt(typeof s=="object"&&s?s:{message:String(s)});throw i.status===401&&e!=="login"&&e!=="has_session"&&dt.forEach(l=>l(i)),i}}const Le=(e,t,s=null,i=null)=>{const l=i?Object.fromEntries(Object.entries(i).filter(([,a])=>a!=null).map(([a,o])=>[a,String(o)])):null;return Q("api_request",{method:e,path:t,body:s,query:l})},L=(e,t)=>Le("GET",e,null,t),C=(e,t={})=>Le("POST",e,t),z=(e,t={})=>Le("PUT",e,t),Ft=(e,t={})=>Le("PATCH",e,t),ue=e=>Le("DELETE",e),Qe=(e,t={})=>Q("public_request",{method:"POST",path:e,body:t}),Nt=(e,t)=>Q("login",{login:e,password:t}),It=()=>Q("logout"),Ut=()=>Q("has_session"),Xe=()=>Q("get_config"),Ot=()=>Q("test_connection"),Bt=e=>Q("set_api_base_url",{url:e}),Wt=(e,t)=>Q("download_file",{path:e,suggestedName:t}),ut=(e,t)=>Q("save_text_file",{content:e,suggestedName:t}),T={user:null,lookups:null,unread:0},mt={superadmin:"Super Admin",hr_manager:"HR Manager",team_lead:"Team Lead",employee:"Employee"},Gt={superadmin:"primary",hr_manager:"info",team_lead:"warning",employee:"success"},Ee=()=>T.user?.role||"employee",Re=(e=Ee())=>mt[e]||e,Z=()=>Ee()==="superadmin",Yt=()=>Ee()==="hr_manager",ft=()=>Ee()==="team_lead",Vt=()=>Z()||Yt(),ie=Vt;function zt(){try{localStorage.removeItem("sapphire.mode")}catch{}}const ht="/app/assets/logo-wide-R8d_lyAz.png",gt="/app/assets/mark-DBRmCB_N.png",n={card:"bg-light-surface-container-lowest border border-light-outline-variant rounded-md",btnPrimary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnPrimarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnSecondary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnSecondarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnDangerSm:"inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-state-change",btnIcon:"inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change",input:"w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",inputMono:"w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",label:"font-label text-label-md text-light-on-surface",hint:"font-body text-body-sm text-light-on-surface-variant",sectionHead:"flex items-center gap-2 pb-3 border-b border-light-outline-variant",th:"px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap",td:"px-4 py-3.5 font-body text-body-md text-light-on-surface",tdMono:"px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap",dt:"font-label text-label-sm text-light-on-surface-variant uppercase"},et={success:"bg-success-container text-on-success-container",warning:"bg-warning-container text-on-warning-container",info:"bg-info-container text-on-info-container",error:"bg-light-error-container text-light-on-error-container",neutral:"bg-light-surface-container text-light-on-surface-variant",primary:"bg-light-primary-container text-light-on-primary-container"};function r(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}const p=(e,t="text-[20px]")=>`<span class="material-symbols-outlined ${t}" aria-hidden="true">${r(e)}</span>`,E=(e,t="neutral",s="")=>`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${et[t]||et.neutral} font-label text-label-sm whitespace-nowrap ${s}">${r(e)}</span>`;function K(e,t="w-9 h-9",s="text-label-md"){const i=e?.name||"?";if(e?.avatar_url)return`<img src="${r(e.avatar_url)}" alt="${r(i)}" class="${t} rounded-full object-cover border border-light-outline-variant shrink-0">`;const l=i.split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0].toUpperCase()).join("");return`<span class="${t} rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant inline-flex items-center justify-center font-label ${s} shrink-0" aria-label="${r(i)}">${r(l)}</span>`}const Ue=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ee=e=>String(e).padStart(2,"0");function te(e){if(!e)return null;if(e instanceof Date)return e;if(/^\d{4}-\d{2}-\d{2}$/.test(e)){const[s,i,l]=e.split("-").map(Number);return new Date(s,i-1,l)}const t=new Date(e);return Number.isNaN(t.getTime())?null:t}const _e=e=>{const t=te(e);return t?`${ee(t.getDate())}/${ee(t.getMonth()+1)}/${t.getFullYear()}`:"—"},se=e=>{const t=te(e);return t?`${ee(t.getDate())} ${Ue[t.getMonth()]} ${t.getFullYear()}`:"—"},bt=e=>{const t=te(e);return t?`${ee(t.getDate())} ${Ue[t.getMonth()]}`:"—"},yt=e=>{const t=te(e);return t?Ue[t.getMonth()]:""},xt=e=>{const t=te(e);return t?ee(t.getDate()):""};function j(e){if(!e)return"—";let t,s;if(/^\d{2}:\d{2}/.test(e))[t,s]=e.split(":").map(Number);else{const l=te(e);if(!l)return"—";t=l.getHours(),s=l.getMinutes()}const i=t>=12?"PM":"AM";return`${ee((t+11)%12+1)}:${ee(s)} ${i}`}const de=e=>e==null||e===""?"—":`PKR ${Number(e).toLocaleString("en-US",{maximumFractionDigits:0})}`,M=e=>`${Number(e).toLocaleString("en-US",{maximumFractionDigits:1})}`,Me=(e,t)=>e==null||t==null?"—":`${Math.abs(e).toFixed(4)}° ${e>=0?"N":"S"}, ${Math.abs(t).toFixed(4)}° ${t>=0?"E":"W"}`,J=()=>{const e=new Date;return`${e.getFullYear()}-${ee(e.getMonth()+1)}-${ee(e.getDate())}`};function Zt(e){const t=te(e);if(!t)return"";const s=new Date;let i=s.getFullYear()-t.getFullYear(),l=s.getMonth()-t.getMonth(),a=s.getDate()-t.getDate();return a<0&&(l-=1,a+=new Date(s.getFullYear(),s.getMonth(),0).getDate()),l<0&&(i-=1,l+=12),`${i} yr, ${l} mo, ${a} d`}function _(e,t,s,i){e.addEventListener(t,l=>{const a=l.target.closest(s);a&&e.contains(a)&&i(l,a)})}function I(e){const t={};for(const s of e.elements)if(!(!s.name||s.disabled))if(s.type==="checkbox")t[s.name]=s.checked;else{if(s.type==="file")continue;t[s.name]=s.value.trim()===""?null:s.value.trim()}return t}function me(e,t){for(const s of e.elements){if(!s.name||!(s.name in t))continue;const i=t[s.name];s.type==="checkbox"?s.checked=!!i:s.value=i??""}}function q(e,t){e.querySelectorAll("[data-error-for]").forEach(l=>l.remove()),e.querySelectorAll(".ring-light-error").forEach(l=>l.classList.remove("ring-1","ring-light-error","border-light-error"));const s=t?.errors||{};let i=[];for(const[l,a]of Object.entries(s)){if(l==="detail")continue;const o=l.split(".")[0],c=e.querySelector(`[name="${CSS.escape(o)}"]`);c?(c.classList.add("ring-1","ring-light-error","border-light-error"),c.insertAdjacentHTML("afterend",`<span data-error-for="${r(o)}" class="font-body text-body-sm text-light-error">${r([].concat(a)[0])}</span>`)):i=i.concat(a)}Object.keys(s).filter(l=>l!=="detail").length||(i=[t?.message||"Something went wrong."]),i.length&&y(i.join(" · "),"error",6e3),e.querySelector(".ring-light-error")?.focus()}async function P(e,t){if(!e)return t();const s=e.innerHTML;e.disabled=!0,e.innerHTML=`${p("progress_activity","text-[18px] spin")}<span>Working…</span>`;try{return await t()}finally{e.disabled=!1,e.innerHTML=s}}function y(e,t="success",s=3800){const i=document.getElementById("toasts"),l={success:"bg-light-inverse-surface text-light-inverse-on-surface",error:"bg-light-error text-light-on-error",info:"bg-light-inverse-surface text-light-inverse-on-surface"}[t],a={success:"check_circle",error:"error",info:"info"}[t],o=document.createElement("div");o.setAttribute("role",t==="error"?"alert":"status"),o.className=`pointer-events-auto fade-in max-w-md flex items-start gap-2.5 px-4 py-3 rounded-DEFAULT shadow-lg ${l} font-body text-body-md`,o.innerHTML=`${p(a,"text-[20px] shrink-0")}<span>${r(e)}</span>`,i.appendChild(o),setTimeout(()=>{o.style.opacity="0",o.style.transition="opacity 150ms",setTimeout(()=>o.remove(),160)},s)}function U({title:e,subtitle:t="",body:s="",width:i="max-w-2xl",onMount:l}={}){const a=document.createElement("div");a.className="fixed inset-0 z-[60] bg-light-on-surface/40 flex items-center justify-center p-3 sm:p-4",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.innerHTML=`
    <div class="fade-in bg-light-surface-container-lowest border border-light-outline-variant rounded-md ${i} w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
      <div class="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <h2 class="font-headline text-headline-md text-light-on-surface">${r(e)}</h2>
          ${t?`<p class="font-body text-body-sm text-light-on-surface-variant">${r(t)}</p>`:""}
        </div>
        <button type="button" data-close aria-label="Close" class="${n.btnIcon}">${p("close")}</button>
      </div>
      <div data-body>${s}</div>
    </div>`;const o=()=>{a.remove(),document.removeEventListener("keydown",c)},c=u=>{u.key==="Escape"&&o()};a.addEventListener("click",u=>{(u.target===a||u.target.closest("[data-close]"))&&o()}),document.addEventListener("keydown",c),document.body.appendChild(a);const d={el:a,body:a.querySelector("[data-body]"),close:o};return l?.(d),a.querySelector("input, select, textarea")?.focus(),d}function ae({title:e="Are you sure?",message:t="",confirmText:s="Confirm",danger:i=!1}={}){return new Promise(l=>{let a=!1;U({title:e,width:"max-w-md",body:`<p class="font-body text-body-md text-light-on-surface-variant">${r(t)}</p>
        <div class="flex justify-end gap-3 pt-5">
          <button type="button" data-no class="${n.btnSecondarySm}">Cancel</button>
          <button type="button" data-yes class="${i?"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90":n.btnPrimarySm}">${r(s)}</button>
        </div>`,onMount:({el:c,close:d})=>{c.querySelector("[data-yes]").addEventListener("click",()=>{a=!0,d(),l(!0)}),c.querySelector("[data-no]").addEventListener("click",()=>{d()}),new MutationObserver((u,f)=>{c.isConnected||(f.disconnect(),a||l(!1))}).observe(document.body,{childList:!0})}}).el.querySelector("[data-yes]").focus()})}function m(e,t,{hint:s="",required:i=!1,span:l=""}={}){return`<label class="flex flex-col gap-1.5 ${l}">
    <span class="${n.label}">${r(e)}${i?' <span class="text-light-error">*</span>':""}</span>
    ${t}
    ${s?`<span class="${n.hint}">${r(s)}</span>`:""}
  </label>`}const g=(e,{type:t="text",value:s="",placeholder:i="",attrs:l="",mono:a=!1}={})=>`<input name="${r(e)}" type="${r(t)}" value="${r(s)}" placeholder="${r(i)}" class="${a?n.inputMono:n.input}" ${l}>`,F=(e,t,s="",i="")=>`<select name="${r(e)}" class="${n.input}" ${i}>${t.map(l=>{const[a,o]=Array.isArray(l)?l:[l.value??l.id,l.label??l.name];return`<option value="${r(a??"")}" ${String(a??"")===String(s??"")?"selected":""}>${r(o)}</option>`}).join("")}</select>`,ge=(e,{value:t="",rows:s=3,placeholder:i=""}={})=>`<textarea name="${r(e)}" rows="${s}" placeholder="${r(i)}" class="${n.input}">${r(t)}</textarea>`,B=(e="Loading…")=>`<div class="flex items-center justify-center gap-2 py-16 text-light-on-surface-variant font-body text-body-md">${p("progress_activity","text-[22px] spin")}${r(e)}</div>`,N=(e,t,s="")=>`<div class="flex flex-col items-center justify-center text-center gap-2 py-10 px-6">
  <span class="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p(e,"text-[24px]")}</span>
  <p class="font-title text-title-sm text-light-on-surface">${r(t)}</p>
  ${s?`<p class="${n.hint} max-w-sm">${r(s)}</p>`:""}</div>`,Y=e=>`<div class="${n.card} p-6 flex items-start gap-3">
  <span class="text-light-error">${p("cloud_off","text-[24px]")}</span>
  <div><p class="font-title text-title-sm text-light-on-surface">Could not load this page</p>
  <p class="${n.hint}">${r(e?.message||e)}</p>
  <button type="button" data-action="retry" class="${n.btnSecondarySm} mt-3">${p("refresh","text-[18px]")}Try again</button></div></div>`;function Oe(e,t){return new Promise((s,i)=>{if(t&&e.size>t){i(new Error(`File is larger than ${Math.round(t/1048576)} MB.`));return}const l=new FileReader;l.onload=()=>s({name:e.name,data:String(l.result).split(",")[1]||""}),l.onerror=()=>i(new Error("Could not read the file.")),l.readAsDataURL(e)})}function He(e){const t={pending:["Pending","warning"],approved:["Approved","success"],declined:["Declined","error"],cancelled:["Cancelled","neutral"]},[s,i]=t[e]||[e,"neutral"];return E(s,i,"text-label-md")}function je(e){if(!e)return E("Not checked in","neutral");const t=e.check_in_distance_m;switch(e.status){case"on_time":return E((t!=null?`On Time · Verified (${t}m)`:"On Time · Verified")+(e.early_leave?" · Left early":""),e.early_leave?"warning":"success");case"late":return E(`Late (+${e.late_minutes}m)${e.early_leave?" · Left early":""}`,e.early_leave?"error":"warning");case"outside":return E(t!=null?`Outside Geofence (${t}m)`:"Outside Geofence","error");case"remote":return E("Remote / Work From Home","info");default:return E(e.status,"neutral")}}const vt=e=>({all_hands:"info",training:"warning",holiday:"error",offsite:"success"})[e]||"neutral",Kt=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company","events"]},{href:"#/employees",icon:"badge",label:"Employees & Profiles",match:["employees"]},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Attendance",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"Leave & Policies",match:["leave"]}],Jt=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company"]},{href:"#/profile",icon:"badge",label:"My Profile",match:["profile"]},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Check-In",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"My Leave",match:["leave"]}];let Fe=!1,A={},tt=!1;function Qt(e){const t=document.createElement("div");if(t.className="h-full",e.replaceChildren(t),t.innerHTML=`
  <div class="h-full flex bg-light-surface text-light-on-surface">
    <div id="sidebar-backdrop" class="fixed inset-0 z-40 bg-light-on-surface/40 hidden lg:hidden" aria-hidden="true"></div>
    <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full lg:translate-x-0 lg:static lg:z-auto lg:w-64 shrink-0 h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-[transform,width] duration-state-change">
      <div class="min-h-0 flex flex-col">
        <div class="h-20 px-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <img id="sidebar-logo" src="${ht}" alt="Sapphire Technologies" class="h-10 w-auto object-contain">
          <img id="sidebar-mark" src="${gt}" alt="Sapphire" class="hidden w-8 h-8 object-contain">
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
  </div>`,A={app:t,sidebar:t.querySelector("#app-sidebar"),nav:t.querySelector("#app-nav"),main:t.querySelector("#app-main"),scroll:t.querySelector("#main-scroll"),title:t.querySelector("#page-title"),badge:t.querySelector("#role-badge"),userMenu:t.querySelector("#user-menu"),notifPanel:t.querySelector("#notif-panel")},_(t,"click",'[data-action="toggle-sidebar"]',ta),_(t,"click",'[data-action="open-drawer"]',()=>pe(!0)),_(t,"click",'[data-action="close-drawer"]',()=>pe(!1)),_(t,"click","#sidebar-backdrop",()=>pe(!1)),_(t,"click","#app-nav a",()=>pe(!1)),_(t,"click",'[data-action="help"]',na),_(t,"click",'[data-action="notifications"]',aa),_(t,"click",'[data-action="user-menu"]',()=>{A.notifPanel.classList.add("hidden"),A.userMenu.classList.toggle("hidden")}),!tt)tt=!0;else return s();return document.addEventListener("click",i=>{i.target.closest('#user-menu, [data-action="user-menu"]')||A.userMenu?.classList.add("hidden"),i.target.closest('#notif-panel, [data-action="notifications"]')||A.notifPanel?.classList.add("hidden")}),s();function s(){return Xt(t),$t(),A}}function Xt(e){_(e,"click",'[data-action="change-password"]',()=>{A.userMenu.classList.add("hidden"),sa()}),_(e,"click",'[data-action="logout"]',async()=>{A.userMenu.classList.add("hidden"),await It().catch(()=>{}),window.dispatchEvent(new CustomEvent("sapphire:logout"))})}function $t(){const e=T.user,t=ie(),s={superadmin:"bg-light-primary-container text-light-on-primary-container",hr_manager:"bg-info-container text-on-info-container",team_lead:"bg-warning-container text-on-warning-container",employee:"bg-success-container text-on-success-container"}[Ee()];A.nav.innerHTML=ea(),document.getElementById("sidebar-avatar").innerHTML=K(e,"w-9 h-9"),document.getElementById("sidebar-user-name").textContent=e.name,document.getElementById("sidebar-user-role").textContent=`ID: ${e.employee_code} · ${Re()}`,A.badge.textContent=`Role: ${Re()}`,A.badge.className=`hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${s}`,A.userMenu.innerHTML=`
    <div class="px-3 py-2 border-b border-light-outline-variant mb-1">
      <p class="font-title text-title-sm text-light-on-surface truncate">${r(e.name)}</p>
      <p class="font-body text-body-sm text-light-on-surface-variant truncate">${r(e.email)}</p>
    </div>
    <a href="${t?`#/employees/${e.id}`:"#/profile"}" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface">${p("person","text-[18px]")}My profile</a>
    <button type="button" data-action="change-password" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface text-left">${p("lock_reset","text-[18px]")}Change password</button>
    <button type="button" data-action="logout" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-error-container font-label text-label-md text-light-error text-left">${p("logout","text-[18px]")}Sign out</button>`,Be(),wt(),We(T.unread)}function ea(){const e=ie()?Kt:Jt,t=i=>`
    <a href="${i.href}" data-match="${i.match.join(",")}" title="${r(i.label)}" class="sidebar-nav-link flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change">
      ${p(i.icon,"text-[20px] shrink-0")}<span class="sidebar-label">${r(i.label)}</span>
    </a>`;let s=e.map(t).join("");return ft()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">My Team</span>
      ${t({href:"#/team",icon:"groups",label:"Team & Approvals",match:["team"]})}
    </div>`),Z()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Admin Controls</span>
      ${t({href:"#/settings",icon:"admin_panel_settings",label:"RBAC & Policies",match:["settings"]})}
    </div>`),s}function wt(){const e=location.hash.replace(/^#\//,"").split("/")[0]||"company";A.nav?.querySelectorAll(".sidebar-nav-link").forEach(t=>{const s=t.dataset.match.split(",").includes(e);t.toggleAttribute("aria-current",s),t.classList.toggle("bg-light-primary-container",s),t.classList.toggle("text-light-on-primary-container",s),t.classList.toggle("text-light-on-surface-variant",!s),t.classList.toggle("hover:bg-light-surface-container-low",!s),t.classList.toggle("hover:text-light-on-surface",!s)})}const _t=()=>window.matchMedia("(min-width: 1024px)").matches;function pe(e){if(!A.sidebar)return;const t=e&&!_t();A.sidebar.classList.toggle("-translate-x-full",!t),A.sidebar.classList.toggle("translate-x-0",t),A.sidebar.classList.toggle("shadow-2xl",t),document.getElementById("sidebar-backdrop")?.classList.toggle("hidden",!t),A.app.querySelector('[data-action="open-drawer"]')?.setAttribute("aria-expanded",String(t)),t&&A.sidebar.querySelector("a, button")?.focus()}window.addEventListener("keydown",e=>{e.key==="Escape"&&pe(!1)});window.addEventListener("hashchange",()=>pe(!1));window.matchMedia("(min-width: 1024px)").addEventListener("change",()=>{pe(!1),Be()});function ta(){Fe=!Fe,Be()}function Be(){if(!A.sidebar)return;const e=Fe&&_t();A.sidebar.classList.toggle("lg:w-20",e),A.sidebar.classList.toggle("lg:w-64",!e),document.getElementById("sidebar-logo").classList.toggle("hidden",e),document.getElementById("sidebar-toggle-icon").textContent=e?"menu":"menu_open",A.sidebar.querySelectorAll(".sidebar-label").forEach(t=>t.classList.toggle("hidden",e)),A.sidebar.querySelectorAll(".sidebar-nav-link, .sidebar-user-card").forEach(t=>t.classList.toggle("justify-center",e))}function X(e){A.title.textContent=e,document.title=`${e} — Sapphire EMS`;const t=document.createElement("div");return t.className="flex flex-col gap-6 fade-in",A.main.replaceChildren(t),A.scroll.scrollTop=0,wt(),t}function We(e){T.unread=e||0;const t=document.getElementById("notif-dot");t&&(t.classList.toggle("hidden",!T.unread),t.textContent=T.unread>9?"9+":String(T.unread))}async function at(){try{const e=await L("/auth/me");We(e.unread_notifications)}catch{}}async function aa(){A.userMenu.classList.add("hidden");const e=A.notifPanel;if(!e.classList.contains("hidden")){e.classList.add("hidden");return}e.classList.remove("hidden"),e.innerHTML='<div class="p-4 text-light-on-surface-variant font-body text-body-sm">Loading…</div>';try{const{notifications:t}=await L("/notifications"),s={events:"#/company",leave:"#/leave",profile:"#/profile",team:"#/team",attendance:"#/attendance"};e.innerHTML=`
      <div class="flex items-center justify-between px-4 py-3 border-b border-light-outline-variant">
        <span class="font-title text-title-sm">Notifications</span>
        <button type="button" data-action="read-all" class="font-label text-label-md text-light-primary-container hover:underline">Mark all as read</button>
      </div>
      <div class="max-h-96 overflow-y-auto divide-y divide-light-outline-variant">
        ${t.length?t.map(i=>`
          <a href="${s[i.link]||"#/company"}" class="flex gap-3 px-4 py-3 hover:bg-light-surface-container-low">
            <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${i.read?"bg-transparent":"bg-light-primary-container"}"></span>
            <span class="min-w-0">
              <span class="block font-title text-title-sm text-light-on-surface">${r(i.title)}</span>
              ${i.body?`<span class="block font-body text-body-sm text-light-on-surface-variant">${r(i.body)}</span>`:""}
              <span class="block font-mono text-mono-sm text-light-outline tabular-nums mt-0.5">${r(se(i.created_at))}</span>
            </span>
          </a>`).join(""):`<p class="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant">You're all caught up.</p>`}
      </div>`,e.querySelector('[data-action="read-all"]').addEventListener("click",async()=>{await C("/notifications/read-all"),We(0),e.classList.add("hidden")}),e.querySelectorAll("a").forEach(i=>i.addEventListener("click",()=>e.classList.add("hidden")))}catch(t){e.innerHTML=`<div class="p-4 text-light-error font-body text-body-sm">${r(t.message)}</div>`}}function na(){U({title:"Sapphire EMS help",subtitle:"Quick guide to the HR & employee management system.",width:"max-w-xl",body:`<ul class="flex flex-col gap-3 font-body text-body-md text-light-on-surface">
      <li class="flex gap-3">${p("my_location","text-[20px] text-light-primary-container")}<span><b>Geo-fenced check-in</b> uses your device location (Windows Settings → Privacy → Location must be on). The server verifies your distance from your assigned office.</span></li>
      <li class="flex gap-3">${p("event_available","text-[20px] text-light-primary-container")}<span><b>Leave requests</b> are checked against notice, balance and document rules. Sick leave goes to your Team Lead; other leave and Team Leads' leave go to HR.</span></li>
      <li class="flex gap-3">${p("schedule","text-[20px] text-light-primary-container")}<span><b>Punctuality:</b> late check-in = 1 point, late + early check-out = 2 points; 5 points in a row deduct 1 day of salary. Outside the office? Apply for Work From Home from the check-in screen.</span></li>
      <li class="flex gap-3">${p("apartment","text-[20px] text-light-primary-container")}<span><b>Events</b> — confirm RSVPs or save events to your calendar.</span></li>
      <li class="flex gap-3">${p("shield_lock","text-[20px] text-light-primary-container")}<span>Your session is held securely by the desktop app and ends when you sign out or close the app.</span></li>
    </ul>`})}function sa(){U({title:"Change password",subtitle:"Use at least 8 characters with letters and numbers.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${m("Current password",g("current_password",{type:"password",attrs:'autocomplete="current-password"'}),{required:!0})}
      ${m("New password",g("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      ${m("Confirm new password",g("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Update password</button>
      </div></form>`,onMount:({el:e,close:t})=>{const s=e.querySelector("form");s.addEventListener("submit",async i=>{i.preventDefault(),await P(s.querySelector("[type=submit]"),async()=>{try{await z("/auth/password",I(s)),y("Password updated. Other sessions were signed out."),t()}catch(l){q(s,l)}})})}})}const St=[];let kt=null;function O(e,t){const s=[],i=new RegExp("^"+e.replace(/\/:(\w+)/g,(l,a)=>(s.push(a),"/([^/]+)"))+"$");St.push({re:i,keys:s,handler:t})}const ia=e=>{kt=e};function Ge(){const e=location.hash.replace(/^#\/?/,"").split("?")[0];for(const t of St){const s=e.match(t.re);if(s){const i=Object.fromEntries(t.keys.map((l,a)=>[l,decodeURIComponent(s[a+1])]));return t.handler(i)}}return kt?.()}const W=e=>{location.hash===e?Ge():location.hash=e};async function V(){return T.lookups=await L("/lookups"),T.lookups}function oa(e,{message:t,onSuccess:s}){document.title="Sign in — Sapphire EMS",e.innerHTML=`
  <div class="h-full overflow-y-auto grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
    <section class="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-light-primary-container text-light-on-primary-container p-12 flex-col justify-between">
      <div class="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full border-2 border-dashed border-white/20"></div>
      <div class="absolute right-10 top-40 w-64 h-64 rounded-full border-2 border-dashed border-white/15"></div>
      <div class="absolute -left-20 -bottom-32 w-[30rem] h-[30rem] rounded-full bg-white/5"></div>
      <div class="relative flex items-center gap-3">
        <span class="w-11 h-11 rounded-md bg-white flex items-center justify-center p-1.5"><img src="${gt}" alt="" class="w-full h-full object-contain"></span>
        <span class="font-headline text-headline-sm tracking-wide">SAPPHIRE TECHNOLOGIES</span>
      </div>
      <div class="relative max-w-lg flex flex-col gap-4">
        <h1 class="font-display text-display-lg">HR & Employee Management</h1>
        <p class="font-body text-body-lg text-white/85">Employee profiles, geo-fenced attendance, leave policies and company events — in one secure desktop workspace.</p>
        <div class="grid grid-cols-3 gap-3 pt-4">
          ${[["my_location","Geo-fenced check-in"],["event_available","Leave workflows"],["shield_lock","Role-based access"]].map(([c,d])=>`
            <div class="rounded-md bg-white/10 border border-white/15 p-3 flex flex-col gap-2">${p(c,"text-[22px]")}<span class="font-label text-label-md">${d}</span></div>`).join("")}
        </div>
      </div>
      <p class="relative font-mono text-mono-sm text-white/70">Secured with token authentication · Laravel API · MySQL</p>
    </section>

    <section class="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-8">
      <div class="w-full max-w-md flex flex-col gap-6">
        <img src="${ht}" alt="Sapphire Technologies" class="h-12 w-auto self-start mix-blend-multiply">
        <div>
          <h2 class="font-headline text-headline-lg text-light-on-surface">Sign in</h2>
          <p class="${n.hint} text-body-md">Use your work email or Login ID.</p>
        </div>
        
        <form id="login-form" class="${n.card} p-6 flex flex-col gap-4" novalidate>
          ${m("Work email or Login ID",g("login",{placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="username" autofocus'}),{required:!0})}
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
        <div class="flex items-center justify-between">
          <span id="api-status" class="inline-flex items-start gap-1.5 font-mono text-mono-sm text-light-on-surface-variant"></span>
          ${rt?`<button type="button" data-action="server" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface" title="Server settings">${p("dns","text-[16px] text-light-primary-container")}<span id="api-host"></span>${p("expand_more","text-[16px]")}</button>`:'<span id="api-host" class="font-mono text-mono-sm text-light-outline"></span>'}
        </div>
      </div>
    </section>
  </div>`;const i=e.querySelector("#login-form"),l=e.querySelector("#api-status");async function a(){l.innerHTML=`${p("progress_activity","text-[14px] spin")} Checking server…`;try{await Ot(),l.innerHTML='<span class="w-2 h-2 rounded-full bg-success"></span> API online'}catch(c){const d=c.errors?.detail?.[0]||c.message;l.innerHTML=`<span class="w-2 h-2 rounded-full bg-light-error shrink-0"></span> <span>API offline <button type="button" data-retry-api class="underline">retry</button><span class="block text-light-on-surface-variant break-all select-text max-w-sm">${r(d)}</span></span>`,l.querySelector("[data-retry-api]").addEventListener("click",a)}}a();const o=c=>{const d=(c.presets||[]).find(([,u])=>u===c.api_base_url);e.querySelector("#api-host").textContent=d?d[0].split(" (")[0]+" · "+new URL(c.api_base_url).host:new URL(c.api_base_url).host};Xe().then(o).catch(()=>{}),e.querySelector('[data-action="server"]')?.addEventListener("click",async()=>{const c=await Xe();ra(c,d=>{o(d),a()})}),e.querySelector('[data-action="forgot"]').addEventListener("click",()=>la(i.elements.login.value.includes("@")?i.elements.login.value.trim():"")),e.querySelector("[data-toggle-pw]").addEventListener("click",c=>{const d=i.elements.password;d.type=d.type==="password"?"text":"password",c.currentTarget.innerHTML=p(d.type==="password"?"visibility":"visibility_off","text-[18px]")}),i.addEventListener("submit",async c=>{c.preventDefault();const d=i.elements.login.value.trim(),u=i.elements.password.value;if(!d||!u){q(i,{errors:{...d?{}:{login:["Enter your email or Login ID."]},...u?{}:{password:["Enter your password."]}}});return}await P(i.querySelector("[type=submit]"),async()=>{try{const f=await Nt(d,u);i.elements.password.value="",s(f.user)}catch(f){q(i,f)}})})}function la(e=""){U({title:"Reset your password",subtitle:"We will email you a 6-digit code.",width:"max-w-md",body:`<form data-step="1" class="flex flex-col gap-4" novalidate>
        ${m("Work email",g("email",{type:"email",value:e,placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="email"'}),{required:!0})}
        <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("mail","text-[18px]")}Send code</button>
        </div>
      </form>
      <form data-step="2" class="hidden flex-col gap-4" novalidate>
        <p data-sent class="${n.hint}"></p>
        ${m("6-digit code",g("code",{placeholder:"123456",mono:!0,attrs:'inputmode="numeric" maxlength="6" autocomplete="one-time-code"'}),{required:!0})}
        ${m("New password",g("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0,hint:"At least 8 characters with letters and numbers."})}
        ${m("Confirm new password",g("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
        <div class="flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-resend class="font-label text-label-md text-light-primary-container hover:underline">Send a new code</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("lock_reset","text-[18px]")}Change password</button>
        </div>
      </form>`,onMount:({el:t,close:s})=>{const i=t.querySelector('[data-step="1"]'),l=t.querySelector('[data-step="2"]');let a="";const o=async c=>P(c,async()=>{try{const d=await Qe("/auth/forgot-password",{email:a});i.classList.add("hidden"),l.classList.remove("hidden"),l.classList.add("flex"),l.querySelector("[data-sent]").textContent=`${d.message} Check ${a}.`,l.elements.code.focus()}catch(d){q(i,d)}});i.addEventListener("submit",c=>{if(c.preventDefault(),a=i.elements.email.value.trim(),!a){q(i,{errors:{email:["Enter your work email."]}});return}o(i.querySelector("[type=submit]"))}),l.querySelector("[data-resend]").addEventListener("click",c=>o(c.currentTarget)),l.addEventListener("submit",async c=>{c.preventDefault(),await P(l.querySelector("[type=submit]"),async()=>{try{const d=await Qe("/auth/reset-password",{email:a,...I(l)});y(d.message,"success",6e3),s()}catch(d){q(l,d)}})})}})}function ra(e,t){const s=e.presets||[],i=s.some(([,a])=>a===e.api_base_url),l=(a,o,c,d)=>`
    <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
      <input type="radio" name="server" value="${r(a)}" ${d?"checked":""} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
      <span class="min-w-0"><span class="block font-title text-title-sm text-light-on-surface">${r(o)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant break-all">${r(c)}</span></span>
    </label>`;U({title:"Server settings",subtitle:"Choose which Sapphire API this app connects to. Saved on this PC.",width:"max-w-lg",body:`<form class="flex flex-col gap-3" novalidate>
      ${s.map(([a,o])=>l(o,a,o,o===e.api_base_url)).join("")}
      ${l("custom","Custom address","Another server, e.g. a staging site",!i)}
      <div data-custom class="${i?"hidden":""}">${m("API address",g("custom_url",{value:i?"":e.api_base_url,placeholder:"https://example.com/api/v1",mono:!0}),{hint:"Must end with /api/v1. Use https:// for internet servers."})}</div>
      <p class="${n.hint}">Switching server signs you out, so your session is never sent to a different server.</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save &amp; connect</button>
      </div></form>`,onMount:({el:a,close:o})=>{const c=a.querySelector("form");c.addEventListener("change",()=>{a.querySelector("[data-custom]").classList.toggle("hidden",c.elements.server.value!=="custom")}),c.addEventListener("submit",async d=>{d.preventDefault();const u=c.elements.server.value,f=u==="custom"?c.elements.custom_url.value.trim():u;if(!f){q(c,{errors:{custom_url:["Enter the API address."]}});return}await P(c.querySelector("[type=submit]"),async()=>{try{const v=await Bt(f);o(),y("Server saved."),t(v)}catch(v){q(c,u==="custom"?{errors:{custom_url:[v.message]}}:v)}})})}})}let xe="upcoming";async function fe(){const e=ie(),t=X(e?"Company Profile & Events":"Company & Events");t.innerHTML=B();let s,i;try{[s,{events:i}]=await Promise.all([L("/company"),L("/events",{scope:xe})])}catch(d){t.innerHTML=Y(d),t.querySelector('[data-action="retry"]').addEventListener("click",fe);return}const l=s.company,a=s.stats,o=l.cover_image_url?`<img src="${r(l.cover_image_url)}" alt="${r(l.name)} headquarters" class="absolute inset-0 w-full h-full object-cover">`:`<div class="absolute inset-0 bg-light-primary-container overflow-hidden">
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
              <h1 class="font-headline text-headline-lg text-light-on-surface">${r(l.name)}</h1>
              ${l.is_verified?`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified","text-[14px]")}Verified Entity</span>`:""}
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant max-w-prose">${r(l.description||"")}</p>
          </div>
          ${e?`<button type="button" data-action="edit-company" class="${n.btnSecondarySm} shrink-0">${p("edit","text-[18px]")}<span>Edit Profile</span></button>`:""}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-light-outline-variant">
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Active Employees</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.active_employees}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Departments</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.departments}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Geofence Zones</span><span class="font-headline text-headline-md text-light-on-surface tabular-nums">${a.geofence_zones} Office${a.geofence_zones===1?"":"s"}</span></div>
          <div class="flex flex-col gap-0.5"><span class="font-label text-label-md text-light-on-surface-variant">Standard Shift</span><span class="font-mono text-mono-md text-light-on-surface tabular-nums pt-1">${r(a.standard_shift||"—")}</span></div>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-5 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">Organization Details</h2>
            ${l.registration_no?`<span class="font-mono text-mono-sm text-light-on-surface-variant">${r(l.registration_no)}</span>`:""}
          </header>
          <dl class="flex flex-col gap-3 text-body-md">
            ${[["Primary Office",l.primary_office],["Work Domain",l.work_domain],...e?[["Payroll Cycle",l.payroll_cycle]]:[],["Work Week",l.work_week]].map(([d,u])=>`<div class="flex justify-between gap-4"><dt class="${n.dt}">${d}</dt><dd class="text-light-on-surface text-right">${r(u||"—")}</dd></div>`).join("")}
          </dl>
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <h2 class="font-title text-title-md text-light-on-surface">${e?"Active Company Policies":"Company Policies"}</h2>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-label text-label-sm">${new Date().getFullYear()} Policy</span>
          </header>
          <ul class="flex flex-col gap-4">
            ${s.policies.map(d=>`
              <li class="flex gap-3">
                <span class="w-9 h-9 shrink-0 rounded-DEFAULT bg-info-container text-on-info-container flex items-center justify-center">${p(d.icon,"text-[20px]")}</span>
                <div><p class="font-title text-title-sm text-light-on-surface">${r(d.title)}</p><p class="${n.hint}">${r(d.body)}</p></div>
              </li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="lg:col-span-7 flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-headline text-headline-md text-light-on-surface">${xe==="upcoming"?"Upcoming Events":"Past Events"}</h2>
            <p class="${n.hint}">Company-wide town halls, engineering sprints, and scheduled holidays.</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["upcoming","past"].map(d=>`<button type="button" data-scope="${d}" class="px-2.5 py-1 rounded-sm font-label text-label-md ${d===xe?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${d==="upcoming"?"Upcoming":"Past"}</button>`).join("")}
            </div>
            ${e?`<a href="#/events/new" class="${n.btnPrimarySm}">${p("add","text-[18px]")}<span>Create Event</span></a>`:""}
          </div>
        </div>
        <div class="flex flex-col gap-3" id="event-list">
          ${i.length?i.map(d=>ca(d,e)).join(""):`<div class="${n.card}">${N("event",xe==="upcoming"?"No upcoming events":"No past events",e?"Create an event to share it with the team.":"New town halls and holidays will appear here.")}</div>`}
        </div>
      </section>
    </div>`;const c=Object.fromEntries(i.map(d=>[String(d.id),d]));_(t,"click","[data-scope]",(d,u)=>{xe=u.dataset.scope,fe()}),_(t,"click",'[data-action="edit-company"]',()=>pa(l)),_(t,"click","[data-rsvp]",async(d,u)=>{const f=c[u.dataset.rsvp];await P(u,async()=>{try{const v=f.my_rsvp?await ue(`/events/${f.id}/rsvp`):await C(`/events/${f.id}/rsvp`);y(v.message),fe()}catch(v){y(v.message,"error")}})}),_(t,"click","[data-ics]",async(d,u)=>{const f=c[u.dataset.ics];try{await ut(da(f,l.name),`${f.title.replace(/[^\w\- ]+/g,"").trim()||"event"}.ics`)&&y("Calendar file saved. Open it to add the event to Outlook / Google Calendar.")}catch(v){y(v.message,"error")}}),_(t,"click","[data-edit-event]",(d,u)=>W(`#/events/${u.dataset.editEvent}/edit`)),_(t,"click","[data-delete-event]",async(d,u)=>{const f=c[u.dataset.deleteEvent];if(await ae({title:"Delete event?",message:`“${f.title}” will be removed from everyone's calendar.`,confirmText:"Delete",danger:!0}))try{const v=await ue(`/events/${f.id}`);y(v.message),fe()}catch(v){y(v.message,"error")}})}function ca(e,t){const i=[e.start_time?`${j(e.start_time)}${e.end_time?` – ${j(e.end_time)}`:""}`:"Full Day",e.location&&e.category!=="holiday"?e.location:null,e.category==="holiday"?"Geo-fenced attendance paused per company holiday calendar":null,e.category!=="holiday"&&e.description?e.description:null].filter(Boolean).slice(0,3).join(" · "),l=te(e.event_date)<new Date(new Date().toDateString());let a="";return e.category==="holiday"?a=E("Paid Holiday","success","text-label-md px-3 py-1"):e.require_rsvp&&!l?a=e.my_rsvp?`<button type="button" data-rsvp="${e.id}" title="Click to withdraw RSVP" class="${n.btnSecondarySm}">${p("check_circle","text-[18px] text-success")}<span>Going</span></button>
         <button type="button" data-ics="${e.id}" class="${n.btnIcon}" aria-label="Add to calendar" title="Add to Calendar">${p("calendar_add_on")}</button>`:`<button type="button" data-rsvp="${e.id}" class="${n.btnPrimarySm}"><span>Confirm RSVP</span></button>`:l||(a=`<button type="button" data-ics="${e.id}" class="${n.btnSecondarySm}"><span>Add to Calendar</span></button>`),`
  <article class="${n.card} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${l?"opacity-80":""}">
    <div class="flex items-start gap-4 min-w-0">
      <div class="w-14 h-14 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
        <span class="font-label text-label-sm uppercase">${yt(e.event_date)}</span>
        <span class="font-headline text-headline-sm tabular-nums leading-none">${xt(e.event_date)}</span>
      </div>
      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-title text-title-md text-light-on-surface">${r(e.title)}</h3>
          ${E(e.category_label,vt(e.category))}
        </div>
        <p class="font-body text-body-sm text-light-on-surface-variant">${r(i)}</p>
        ${t&&e.require_rsvp?`<p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${e.rsvp_count} RSVP${e.rsvp_count===1?"":"s"} · ${e.audience==="all"?"All employees":e.audience==="leads"?"Department leads":"Department only"}</p>`:""}
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      ${a}
      ${t?`<button type="button" data-edit-event="${e.id}" class="${n.btnIcon}" aria-label="Edit event" title="Edit">${p("edit","text-[18px]")}</button>
                 <button type="button" data-delete-event="${e.id}" class="${n.btnIcon} hover:!text-light-error" aria-label="Delete event" title="Delete">${p("delete","text-[18px]")}</button>`:""}
    </div>
  </article>`}function da(e,t){const s=e.event_date.replaceAll("-",""),i=c=>c.replace(":","")+"00",l=c=>String(c||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/[,;]/g,d=>"\\"+d),a=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";let o;if(e.start_time)o=`DTSTART:${s}T${i(e.start_time)}\r
DTEND:${s}T${i(e.end_time||e.start_time)}`;else{const c=te(e.event_date);c.setDate(c.getDate()+1);const d=`${c.getFullYear()}${String(c.getMonth()+1).padStart(2,"0")}${String(c.getDate()).padStart(2,"0")}`;o=`DTSTART;VALUE=DATE:${s}\r
DTEND;VALUE=DATE:${d}`}return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sapphire Technologies//Sapphire EMS//EN","BEGIN:VEVENT",`UID:sapphire-event-${e.id}@sapphire-ems`,`DTSTAMP:${a}`,o,`SUMMARY:${l(e.title)}`,`LOCATION:${l(e.location)}`,`DESCRIPTION:${l(e.description)}`,`ORGANIZER;CN=${l(t)}:mailto:hr@sapphire.local`,"END:VEVENT","END:VCALENDAR"].join(`\r
`)}function pa(e){U({title:"Edit company profile",subtitle:"Shown to every employee on the Company & Events page.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${m("Company name",g("name"),{required:!0})}
      ${m("Registration no.",g("registration_no",{mono:!0}))}
      ${m("Description",ge("description",{rows:3}),{span:"sm:col-span-2"})}
      ${m("Primary office",g("primary_office"))}
      ${m("Work domain",g("work_domain"))}
      ${m("Payroll cycle",g("payroll_cycle"))}
      ${m("Work week",g("work_week"))}
      ${m("Standard shift",g("standard_shift",{placeholder:"09:00 – 18:00"}))}
      ${m("Cover image URL (https)",g("cover_image_url",{placeholder:"https://…"}),{hint:"Optional banner photo."})}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Profile</button>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");me(i,e),i.addEventListener("submit",async l=>{l.preventDefault(),await P(i.querySelector("[type=submit]"),async()=>{try{const a=await z("/company",I(i));y(a.message),s(),fe()}catch(a){q(i,a)}})})}})}const ua=[["all_hands","All Hands"],["training","Training Workshop"],["holiday","Public Holiday (Office Closed)"],["offsite","Team Offsite"]],ma={all_hands:"All Hands",training:"Training",holiday:"Office Closed",offsite:"Team Offsite"};async function Ye(e=null){const t=X(e?"Edit Event":"Create Event");t.innerHTML=B();let s=null;try{if(e){const[{events:d},{events:u}]=await Promise.all([L("/events",{scope:"upcoming"}),L("/events",{scope:"past"})]);if(s=[...d,...u].find(f=>String(f.id)===String(e)),!s)throw new Error("Event not found.")}}catch(d){t.innerHTML=Y(d),t.querySelector('[data-action="retry"]').onclick=()=>Ye(e);return}const i=T.lookups?.departments||[],a=[["all",`All Employees (${T.lookups?.colleagues?.length??""} Staff)`],...i.map(d=>[`dept:${d.id}`,d.name]),["leads","Department Leads Only"]];t.innerHTML=`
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
            ${m("Event Title",g("title",{placeholder:"e.g., Q1 Product & Engineering Kickoff"}),{required:!0,span:"sm:col-span-2"})}
            ${m("Event Category",F("category",ua,"all_hands"),{required:!0})}
            ${m("Event Date",g("event_date",{type:"date",value:J()}),{required:!0})}
            ${m("Start Time",g("start_time",{type:"time",value:"15:00"}),{hint:"Leave empty for a full-day event."})}
            ${m("End Time",g("end_time",{type:"time",value:"16:30"}))}
            ${m("Description & Agenda",ge("description",{rows:3,placeholder:"Agenda, speakers, what to prepare…"}),{span:"sm:col-span-2"})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("location_on","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Venue, Audience &amp; Attendance Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${m("Location / Virtual Link",g("location",{placeholder:"Sapphire HQ Auditorium & Google Meet"}),{span:"sm:col-span-2"})}
            ${m("Target Audience",F("audience",a,"all"))}
            ${m("Geo-Fence Attendance Impact",F("attendance_impact",[["normal","Normal Shift — Standard Geofence Active"],["paused","Public Holiday — Pause Geo-Fence Check-In"],["remote","Offsite Event — Allow Remote Check-In"]],"normal"))}
          </div>
        </section>
      </div>
      <aside class="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-0">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between"><h2 class="font-title text-title-md">Event Feed Preview</h2>${E("Live","success")}</div>
          <div id="preview" class="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant"></div>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="font-label text-label-md">Require Employee RSVP</span>
            <input type="checkbox" name="require_rsvp" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <label class="flex items-center justify-between gap-3 py-2 border-t border-light-outline-variant">
            <span class="font-label text-label-md">Send In-App Notification</span>
            <input type="checkbox" name="notify" checked class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container focus:ring-light-primary-container">
          </label>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${n.btnPrimary} w-full">${p("event_available","text-[20px]")}<span>${e?"Save Event":"Publish Event"}</span></button>
            <button type="reset" class="${n.btnSecondary} w-full">Reset Form</button>
          </div>
        </article>
      </aside>
    </form>`;const o=t.querySelector("form");s&&me(o,{...s,start_time:s.start_time||"",end_time:s.end_time||""});const c=()=>{const d=I(o),u=d.start_time?`${j(d.start_time)}${d.end_time?` – ${j(d.end_time)}`:""}`:"Full Day";t.querySelector("#preview").innerHTML=`
      <div class="flex items-start gap-3">
        <div class="w-12 h-12 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
          <span class="font-label text-label-sm uppercase">${r(yt(d.event_date)||"—")}</span>
          <span class="font-headline text-headline-sm tabular-nums leading-none">${r(xt(d.event_date)||"--")}</span>
        </div>
        <div class="min-w-0 flex flex-col gap-1">
          ${E(ma[d.category]||"",vt(d.category),"self-start")}
          <p class="font-title text-title-sm text-light-on-surface break-words">${r(d.title||"Untitled event")}</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">${r(u)}${d.location?` · ${r(d.location)}`:""}</p>
        </div>
      </div>`};o.addEventListener("input",c),o.addEventListener("change",d=>{d.target.name==="category"&&d.target.value==="holiday"&&(o.elements.attendance_impact.value="paused",o.elements.require_rsvp.checked=!1,o.elements.start_time.value="",o.elements.end_time.value=""),c()}),o.addEventListener("reset",()=>setTimeout(()=>{s&&me(o,s),c()})),c(),o.addEventListener("submit",async d=>{d.preventDefault();const u=I(o);u.require_rsvp=o.elements.require_rsvp.checked,u.notify=o.elements.notify.checked,await P(o.querySelector("[type=submit]"),async()=>{try{const f=e?await z(`/events/${e}`,u):await C("/events",u);y(f.message),W("#/company")}catch(f){q(o,f)}})})}const re={search:"",department_id:"",status:"active"};async function fa(){const e=X("Employee Directory"),t=T.lookups?.departments||[];e.innerHTML=`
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
        <input id="emp-search" type="search" value="${r(re.search)}" placeholder="Search by name, email, code or designation" class="${n.input} pl-10">
      </div>
      <select id="emp-dept" class="${n.input} w-auto min-w-[200px]">
        <option value="">All departments</option>
        ${t.map(a=>`<option value="${a.id}" ${String(a.id)===String(re.department_id)?"selected":""}>${r(a.name)}</option>`).join("")}
      </select>
      <select id="emp-status" class="${n.input} w-auto">
        ${[["active","Active"],["inactive","Inactive"],["","All statuses"]].map(([a,o])=>`<option value="${a}" ${a===re.status?"selected":""}>${o}</option>`).join("")}
      </select>
    </div>
    <div id="emp-table" class="${n.card} overflow-hidden">${B()}</div>`;const s=e.querySelector("#emp-table");let i;const l=async()=>{try{const{employees:a}=await L("/employees",re);s.innerHTML=a.length?`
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
                <td class="${n.td}"><div class="flex items-center gap-3">${K(o)}<div class="min-w-0"><p class="font-title text-title-sm truncate">${r(o.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">${r(o.employee_code)} · ${r(o.email)}</p></div></div></td>
                <td class="${n.td}">${r(o.designation||"—")}</td>
                <td class="${n.td}">${r(o.department||"—")}</td>
                <td class="${n.td}">${r(o.work_location||"—")}</td>
                <td class="${n.td}">${r(o.manager||"—")}</td>
                <td class="px-4 py-3.5">${E(o.role_label||o.role,Gt[o.role]||"neutral")}</td>
                <td class="px-4 py-3.5">${o.status==="active"?E("Active","success"):E("Inactive","error")}</td>
              </tr>`).join("")}
          </tbody></table></div>`:N("person_search","No employees found","Try a different search or filter.")}catch(a){s.innerHTML=Y(a)}};l(),e.querySelector("#emp-search").addEventListener("input",a=>{re.search=a.target.value,clearTimeout(i),i=setTimeout(l,250)}),e.querySelector("#emp-dept").addEventListener("change",a=>{re.department_id=a.target.value,l()}),e.querySelector("#emp-status").addEventListener("change",a=>{re.status=a.target.value,l()}),_(e,"click","[data-open]",(a,o)=>W(`#/employees/${o.dataset.open}`)),_(e,"click",'[data-action="retry"]',l)}let ve="leave";function ha(){return qe({self:!0})}function ga(e){return qe({id:e})}async function qe({id:e=null,self:t=!1}){const s=ie()&&!t,i=X(t?"My Profile":"Employee Registration & Profile");i.innerHTML=B();let l;try{l=t?await L("/me/profile"):await L(`/employees/${e}`)}catch(x){i.innerHTML=Y(x),i.querySelector('[data-action="retry"]').addEventListener("click",()=>qe({id:e,self:t}));return}const a=l.employee,o=s&&(Z()||a.role!=="superadmin");l.attendance_exempt=l.attendance_exempt||a.role==="superadmin";const c=l.punctuality||{late_streak:0,threshold:5,deducted_days:0,deducted_amount:0},d=s||t||a.id===T.user.id,u=()=>qe({id:e,self:t}),f=(x,w,k,{mono:$=!1,extra:H=""}={})=>`
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <span class="block ${n.dt}">${x}</span>
        <span class="${$?"font-mono text-mono-md tabular-nums":"font-body text-body-md"} text-light-on-surface break-words">${w?r(w):'<span class="text-light-outline">—</span>'}${H}</span>
      </div>
      <span class="text-light-on-surface-variant shrink-0">${p(k,"text-[18px]")}</span>
    </div>`,v=x=>`<dl class="grid grid-cols-1 gap-2.5 text-body-md">${x.map(([w,k,$])=>`
    <div class="flex justify-between gap-3"><dt class="${n.dt}">${w}</dt><dd class="${$?"font-mono text-mono-md tabular-nums":""} text-light-on-surface text-right">${k}</dd></div>`).join("")}</dl>`,h=a.shift?`${r(a.shift.name)} (${r(a.shift.start_time)} – ${r(a.shift.end_time)})`:"—",S=(a.gross_salary||0)+(a.recurring_allowance||0);i.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        ${s?`<a href="#/employees" class="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline mb-1">${p("arrow_back","text-[16px]")}Employee directory</a>`:""}
        <h1 class="font-headline text-headline-md text-light-on-surface">${r(a.employee_code)} : ${r(a.name)}</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">${[a.designation,a.department,a.geofence?.name].filter(Boolean).map(r).join(" · ")}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${o?`
          <button type="button" data-action="reset-pw" class="${n.btnSecondarySm}">${p("lock_reset","text-[18px]")}Reset Password</button>
          ${a.id!==T.user.id?`<button type="button" data-action="toggle-status" class="${n.btnSecondarySm}">${p(a.status==="active"?"person_off":"person_check","text-[18px]")}${a.status==="active"?"Deactivate":"Reactivate"}</button>`:""}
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
            ${K(a,"w-20 h-20 border-4 !border-light-surface-container-lowest","text-headline-sm")}
            ${d?`<label class="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center cursor-pointer hover:bg-light-primary border-2 border-light-surface-container-lowest" title="Change photo">
              ${p("photo_camera","text-[16px]")}<input type="file" accept="image/png,image/jpeg,image/webp" data-avatar class="hidden"></label>`:""}
          </div>
        </div>
        <div class="pt-11 pb-5 px-5 text-center border-b border-light-outline-variant">
          <h2 class="font-headline text-headline-sm text-light-on-surface">${r(a.employee_code)} : ${r(a.name)}</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">${r(a.designation||"")}</p>
        </div>
        <div class="p-5 flex flex-col gap-4">
          ${f("Login ID",a.login_id,"badge",{mono:!0})}
          ${f("Address",a.address,"location_on")}
          ${f("Work Email",a.email,"mail")}
          ${a.personal_email!==void 0?f("Personal Email",a.personal_email,"alternate_email"):""}
          ${f("Date of Birth",a.date_of_birth?_e(a.date_of_birth):"","cake",{mono:!0,extra:a.date_of_birth?`<span class="block font-body text-body-sm text-light-on-surface-variant">${r(Zt(a.date_of_birth))}</span>`:""})}
          ${f("Marital Status",a.marital_status,"person")}
          <div class="pt-3 border-t border-light-outline-variant flex flex-col gap-4">
            ${f("National ID",a.cnic,"id_card",{mono:!0})}
            ${f("Phone",a.phone,"call",{mono:!0})}
            ${f("Employee Code",a.employee_code,"qr_code_2",{mono:!0})}
          </div>
        </div>
      </section>

      <!-- Column 2: employment, salary, method -->
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between pb-2 border-b border-light-outline-variant">
            <span class="font-label text-label-md text-light-on-surface-variant uppercase">Status</span>
            ${a.status==="active"?E("Active","success","text-label-md"):E("Inactive","error","text-label-md")}
          </div>
          ${v([["Employment",r(a.employment_type||"—")],["Pay Type",r(a.pay_type||"—")],["Shift",h],["Hire Date",r(_e(a.hire_date)),!0],["Joining Date",r(_e(a.joining_date)),!0],["Work Location",r(a.geofence?.name||"—")],["Designation",a.designation?`<span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container font-label text-label-md">${r(a.designation)}</span>`:"—"],["Department",r(a.department||"—")],["Line Manager",a.manager?`${r(a.manager.name)} (${r(a.manager.employee_code)})`:"—"],["System Role",r(a.role_label||Re(a.role))]])}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">${t?"Salary Summary":"Salary"}</h2></header>
          ${v([["Pay Period","Monthly Payroll"],["Start Date",r(_e(a.joining_date)),!0],["Gross Salary",r(de(a.gross_salary)),!0],["Recurring Allowance",r(de(a.recurring_allowance)),!0],["Total Earnings",`<b>${r(de(S||null))}</b>`,!0],...l.attendance_exempt?[]:[["Late Points",`${c.late_streak} / ${c.threshold}`,!0],["Late Deductions (this month)",c.deducted_days?`<span class="text-light-error">− ${r(de(c.deducted_amount))} (${c.deducted_days} day${c.deducted_days===1?"":"s"})</span>`:"None",!0]]])}
          ${l.attendance_exempt?"":`<p class="${n.hint}">Late = 1 point, late + early check-out = 2 points. ${c.threshold} points in a row deduct 1 day of salary (gross ÷ 30).</p>`}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("account_balance","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Payment Method</h2></header>
          ${v([["Bank Name",r(a.bank_name||"—")],["IBAN",`<span class="font-mono text-mono-sm">${r(a.iban||"—")}</span>`]])}
        </article>
      </section>

      <!-- Column 3: manager + tabs -->
      <section class="lg:col-span-5 flex flex-col gap-4">
        <div class="${n.card} p-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            ${a.manager?K(a.manager,"w-10 h-10"):`<span class="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p("supervisor_account")}</span>`}
            <div class="min-w-0">
              <p class="${n.dt}">Reporting Manager</p>
              <p class="font-title text-title-sm text-light-on-surface truncate">${a.manager?`${r(a.manager.name)} (${r(a.manager.employee_code)})`:"No line manager assigned"}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container text-light-on-surface-variant font-label text-label-sm whitespace-nowrap">${a.direct_reports_count?`${a.direct_reports_count} Direct Report${a.direct_reports_count===1?"":"s"}`:"No Team Member"}</span>
        </div>

        <div class="flex flex-col gap-4">
          <div role="tablist" aria-label="Profile sections" class="flex flex-wrap items-center gap-1.5 ${n.card} p-2">
            ${[["leave","Leave"],["attendance","Attendance"],["documents","Documents"],["assets","Assets"]].map(([x,w])=>`
              <button role="tab" type="button" data-tab="${x}" aria-selected="${x===ve}" class="px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${x===ve?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}">${w}</button>`).join("")}
          </div>
          <div id="tab-panel" class="${n.card} p-5 flex flex-col gap-3"></div>
        </div>
      </section>
    </div>`;const b=i.querySelector("#tab-panel"),D=()=>{i.querySelectorAll("[data-tab]").forEach(x=>{const w=x.dataset.tab===ve;x.setAttribute("aria-selected",w),x.className=`px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${w?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}`}),b.innerHTML=ba(ve,l,{asAdmin:s,canUpload:d,self:t})};D(),_(i,"click","[data-tab]",(x,w)=>{ve=w.dataset.tab,D()}),i.querySelector("[data-avatar]")?.addEventListener("change",async x=>{const w=x.target.files[0];if(w)try{const k=await Oe(w,2097152),$=await C(`/employees/${a.id}/avatar`,{file:k});y($.message),a.id===T.user.id&&(T.user.avatar_url=$.avatar_url,window.dispatchEvent(new Event("sapphire:user-updated"))),u()}catch(k){y(k.messages?k.messages.join(" "):k.message,"error")}}),_(i,"click",'[data-action="reset-pw"]',async()=>{if(await ae({title:"Reset password?",message:`${a.name} will be signed out everywhere and must use a new temporary password.`,confirmText:"Reset password"}))try{const x=await C(`/employees/${a.id}/reset-password`);Lt(a,x.temporary_password)}catch(x){y(x.message,"error")}}),_(i,"click",'[data-action="toggle-status"]',async()=>{const x=a.status==="active";if(!(x&&!await ae({title:"Deactivate employee?",message:`${a.name} will be signed out and can no longer sign in. Records are kept.`,confirmText:"Deactivate",danger:!0})))try{const w=x?await ue(`/employees/${a.id}`):await z(`/employees/${a.id}`,{...ya(a),status:"active"});y(w.message),u()}catch(w){y(w.message,"error")}}),_(i,"click",'[data-action="upload-doc"]',()=>xa(a,u)),_(i,"click","[data-download]",async(x,w)=>{try{await Wt(`/documents/${w.dataset.download}/download`,w.dataset.name)&&y("Document saved.")}catch(k){y(k.message,"error")}}),_(i,"click","[data-doc-status]",async(x,w)=>{try{const k=await Ft(`/documents/${w.dataset.id}`,{status:w.dataset.docStatus});y(k.message),u()}catch(k){y(k.message,"error")}}),_(i,"click","[data-doc-delete]",async(x,w)=>{if(await ae({title:"Delete document?",message:"The file will be permanently removed.",confirmText:"Delete",danger:!0}))try{const k=await ue(`/documents/${w.dataset.docDelete}`);y(k.message),u()}catch(k){y(k.message,"error")}}),_(i,"click",'[data-action="assign-asset"]',()=>va(a,u)),_(i,"click","[data-asset-status]",async(x,w)=>{try{const k=await z(`/assets/${w.dataset.id}`,{status:w.dataset.assetStatus});y(k.message),u()}catch(k){y(k.message,"error")}}),_(i,"click","[data-asset-delete]",async(x,w)=>{if(await ae({title:"Remove asset?",message:"This asset record will be deleted.",confirmText:"Remove",danger:!0}))try{const k=await ue(`/assets/${w.dataset.assetDelete}`);y(k.message),u()}catch(k){y(k.message,"error")}})}function ba(e,t,{asAdmin:s,canUpload:i,self:l}){if(t.attendance_exempt&&(e==="leave"||e==="attendance"))return N("admin_panel_settings","Not applicable","Super Admin accounts do not record attendance or take leave.");if(e==="leave"){const c=new Date().getFullYear();return`
      <div class="flex items-center justify-between">
        <h3 class="font-title text-title-sm">${l?"My Leave Balances":"Leave Balances"} (${c} Policy)</h3>
        <a href="${s?"#/leave":"#/leave/request"}" class="font-label text-label-md text-light-primary-container hover:underline">${s?"Manage Leave":"Request Leave"}</a>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${t.leave_balances.map(d=>`
          <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
            <span class="block font-label text-label-sm text-light-on-surface-variant truncate">${r(d.name.replace(/ (Paid )?Leave$/,""))}</span>
            <span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${M(d.remaining)} / ${M(d.quota)}</span>
            ${d.pending?`<span class="block font-mono text-mono-sm text-on-warning-container">${M(d.pending)} pending</span>`:""}
          </div>`).join("")}
      </div>`}if(e==="attendance"){const c=t.recent_attendance;return`<h3 class="font-title text-title-sm">Recent Geo-Fenced Check-Ins</h3>
      ${c.length?`<ul class="flex flex-col text-body-md divide-y divide-light-outline-variant">
        ${c.map(d=>`<li class="flex items-center justify-between gap-3 py-2.5">
          <span class="font-mono text-mono-md tabular-nums">${r(se(d.work_date))} · ${r(j(d.check_in_at))}${d.check_out_at?` – ${r(j(d.check_out_at))}`:""}</span>
          ${je(d)}</li>`).join("")}
      </ul>`:N("location_off","No check-ins yet")}`}if(e==="documents"){const c=t.documents,d={verified:"success",pending:"warning",rejected:"error"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Onboarding Documents</h3>
        ${i?`<button type="button" data-action="upload-doc" class="${n.btnSecondarySm}">${p("upload_file","text-[18px]")}Upload</button>`:""}</div>
      ${c.length?`<ul class="flex flex-col divide-y divide-light-outline-variant">
        ${c.map(u=>`<li class="flex items-center justify-between gap-3 py-2.5">
          <div class="min-w-0"><p class="font-body text-body-md truncate">${r(u.title)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant truncate">${r(u.original_name)} · ${Math.max(1,Math.round(u.size_bytes/1024))} KB</p></div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${E(u.status[0].toUpperCase()+u.status.slice(1),d[u.status])}
            <button type="button" data-download="${u.id}" data-name="${r(u.original_name)}" class="${n.btnIcon} w-8 h-8" title="Download" aria-label="Download">${p("download","text-[18px]")}</button>
            ${s?`${u.status!=="verified"?`<button type="button" data-doc-status="verified" data-id="${u.id}" class="${n.btnIcon} w-8 h-8" title="Mark verified" aria-label="Verify">${p("verified","text-[18px]")}</button>`:""}
              ${u.status!=="rejected"?`<button type="button" data-doc-status="rejected" data-id="${u.id}" class="${n.btnIcon} w-8 h-8" title="Reject" aria-label="Reject">${p("block","text-[18px]")}</button>`:""}
              <button type="button" data-doc-delete="${u.id}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" title="Delete" aria-label="Delete">${p("delete","text-[18px]")}</button>`:""}
          </div></li>`).join("")}
      </ul>`:N("description","No documents uploaded",i?"Upload contracts, CNIC copies or certificates (PDF / image, max 5 MB).":"")}`}const a=t.assets,o={assigned:"info",returned:"neutral",repair:"warning"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Assigned Company Hardware</h3>
      ${s?`<button type="button" data-action="assign-asset" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Assign Asset</button>`:""}</div>
    ${a.length?`<div class="flex flex-col gap-2">${a.map(c=>`
      <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
        <div class="min-w-0"><p class="font-title text-title-sm truncate">${r(c.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Asset #${r(c.asset_tag)}${c.assigned_on?` · since ${r(_e(c.assigned_on))}`:""}</p></div>
        <div class="flex items-center gap-1.5 shrink-0">${E(c.status[0].toUpperCase()+c.status.slice(1),o[c.status])}
          ${s?`${c.status!=="returned"?`<button type="button" data-asset-status="returned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Mark returned" aria-label="Mark returned">${p("assignment_return","text-[18px]")}</button>`:`<button type="button" data-asset-status="assigned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Re-assign" aria-label="Re-assign">${p("assignment_ind","text-[18px]")}</button>`}
          <button type="button" data-asset-delete="${c.id}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" title="Remove" aria-label="Remove">${p("delete","text-[18px]")}</button>`:""}
        </div></div>`).join("")}</div>`:N("devices","No hardware assigned")}`}function ya(e){return Object.fromEntries(["name","email","personal_email","login_id","employee_code","role","phone","cnic","date_of_birth","gender","marital_status","address","department_id","designation","employment_type","pay_type","shift_id","geofence_id","manager_id","hire_date","joining_date","gross_salary","recurring_allowance","bank_name","iban"].map(s=>[s,e[s]??null]))}function Lt(e,t){U({title:"Temporary password",subtitle:`Share this securely with ${e.name}. It is shown only once.`,width:"max-w-md",body:`<div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
        <span class="font-mono text-headline-sm tabular-nums select-all">${r(t)}</span>
        <button type="button" data-copy class="${n.btnSecondarySm}">${p("content_copy","text-[18px]")}Copy</button>
      </div>
      <p class="${n.hint}">Sign-in: <span class="font-mono">${r(e.email)}</span> or Login ID <span class="font-mono">${r(e.login_id)}</span>. Ask them to change it from the profile menu after signing in.</p>
      <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">Done</button></div></div>`,onMount:({el:s})=>s.querySelector("[data-copy]").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(t),y("Copied to clipboard.")}catch{y("Copy failed — select the text instead.","error")}})})}function xa(e,t){U({title:"Upload document",subtitle:"PDF, Word or image · max 5 MB",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${m("Document title",F("title",["Employment Contract (Signed)","National ID (CNIC) Copy","Educational Certificate","Experience Letter","Medical Certificate","Other"].map(s=>[s,s])),{required:!0})}
      <label class="flex flex-col gap-1.5"><span class="${n.label}">File <span class="text-light-error">*</span></span>
        <input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" class="${n.input} file:mr-3 file:px-3 file:py-1.5 file:rounded-DEFAULT file:border-0 file:bg-light-secondary-container file:text-light-on-secondary-container file:font-label"></label>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("upload","text-[18px]")}Upload</button>
      </div></form>`,onMount:({el:s,close:i})=>{const l=s.querySelector("form");l.addEventListener("submit",async a=>{a.preventDefault();const o=l.elements.file.files[0];if(!o){q(l,{errors:{file:["Choose a file to upload."]}});return}await P(l.querySelector("[type=submit]"),async()=>{try{const c=await Oe(o,5242880),d=await C(`/employees/${e.id}/documents`,{title:l.elements.title.value,file:c});y(d.message),i(),t()}catch(c){q(l,c.errors?c:{errors:{file:[c.message]}})}})})}})}function va(e,t){U({title:"Assign asset",subtitle:`Company hardware issued to ${e.name}.`,width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${m("Asset name",g("name",{placeholder:'MacBook Pro 14" M3'}),{required:!0})}
      ${m("Asset tag",g("asset_tag",{placeholder:"ST-MBP-090",mono:!0}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Assign</button>
      </div></form>`,onMount:({el:s,close:i})=>{const l=s.querySelector("form");l.addEventListener("submit",async a=>{a.preventDefault(),await P(l.querySelector("[type=submit]"),async()=>{try{const o=await C(`/employees/${e.id}/assets`,I(l));y(o.message),i(),t()}catch(o){q(l,o)}})})}})}async function Ve(e=null){const t=X(e?"Edit Employee":"Register Employee");t.innerHTML=B();let s=null,i="";try{T.lookups||await V(),e?s=(await L(`/employees/${e}`)).employee:i=(await L("/employees/next-code")).employee_code}catch(u){t.innerHTML=Y(u),t.querySelector('[data-action="retry"]').onclick=()=>Ve(e);return}const l=T.lookups,a=(u,f="name",v=null)=>[...v?[["",v]]:[],...u.map(h=>[h.id,h[f]])],o=l.colleagues.filter(u=>String(u.id)!==String(e)).map(u=>[u.id,`${u.name} (${u.employee_code})`]);t.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">${e?`Edit ${r(s.name)}`:"Register New Employee"}</h1>
        <p class="${n.hint}">${e?"Update profile, employment, payroll and access details.":"Create an official Sapphire Technologies employee profile, assign geofence location, and configure payroll."}</p>
      </div>
      <a href="${e?`#/employees/${e}`:"#/employees"}" class="${n.btnSecondarySm}">${p("arrow_back","text-[18px]")}${e?"Back to Profile":"Back to Directory"}</a>
    </div>

    <form class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" novalidate autocomplete="off">
      <div class="lg:col-span-8 flex flex-col gap-6">
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div class="flex items-center gap-2">${p("person","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">1. Personal &amp; Contact Information</h2></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">${e?`Code: ${r(s.employee_code)}`:`Auto Code: EMP-${r(i)}`}</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${m("Full Legal Name",g("name",{placeholder:"e.g., Ayesha Tariq"}),{required:!0})}
            ${m("Work Email",g("email",{type:"email",placeholder:"ayesha.tariq@sapphiretechnologies.us"}),{required:!0})}
            ${m("Personal Email",g("personal_email",{type:"email",placeholder:"ayesha@gmail.com"}))}
            ${m("National ID (CNIC)",g("cnic",{placeholder:"35202-0000000-0",mono:!0}))}
            ${m("Date of Birth",g("date_of_birth",{type:"date"}))}
            ${m("Phone",g("phone",{type:"tel",placeholder:"+92 300 0000000",mono:!0}))}
            ${m("Gender",F("gender",[["","Select…"],["male","Male"],["female","Female"],["other","Other"]]),{hint:"Used for parental leave entitlement."})}
            ${m("Marital Status",F("marital_status",[["","Select…"],"Single","Married","Divorced","Widowed"].map(u=>Array.isArray(u)?u:[u,u])))}
            ${m("City & Address",g("address",{placeholder:"Lahore, Pakistan"}),{span:"sm:col-span-2"})}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("work","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Employment, Shift &amp; Geofence Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${m("Department",F("department_id",a(l.departments,"name","Select department…")))}
            ${m("Designation",g("designation",{placeholder:"e.g., Full-Stack Engineer"}))}
            ${m("Assigned Geofence Work Location",F("geofence_id",a(l.geofences,"label","Select location…")))}
            ${m("Shift Schedule",F("shift_id",[["","Select shift…"],...l.shifts.map(u=>[u.id,`${u.name} (${u.start_time} – ${u.end_time})`])]))}
            ${m("Reporting Line Manager",F("manager_id",[["","No line manager"],...o]))}
            ${m("Employment Type",F("employment_type",["Permanent (Confirmed)","Permanent (Probation)","Contract","Internship"].map(u=>[u,u])))}
            ${m("Hire Date",g("hire_date",{type:"date"}))}
            ${m("Joining Date",g("joining_date",{type:"date"}))}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">3. Compensation &amp; Bank Method</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${m("Gross Monthly Salary (PKR)",g("gross_salary",{type:"number",placeholder:"185000",mono:!0,attrs:'min="0" step="1000"'}))}
            ${m("Recurring Allowance (PKR)",g("recurring_allowance",{type:"number",placeholder:"15000",mono:!0,attrs:'min="0" step="500"'}))}
            ${m("Bank Name",g("bank_name",{placeholder:"Meezan Bank Ltd."}))}
            ${m("IBAN / Account Number",g("iban",{placeholder:"PK36MEZN00028101049218",mono:!0}))}
          </div>
        </section>
      </div>

      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Access &amp; Policy Defaults</h2>
          ${m("System Role (RBAC)",F("role",[["employee","Employee — self-service only"],["team_lead","Team Lead — approves team sick leave"],["hr_manager","HR Manager — directory, policies, approvals"],...Z()||s?.role==="superadmin"?[["superadmin","Super Admin — full access"]]:[]],"employee",!Z()&&s?.role==="superadmin"?"disabled":""),{hint:"Team members report to the Team Lead chosen as their Reporting Line Manager."})}
          ${m("Login ID",g("login_id",{placeholder:"Auto-generated if empty",mono:!0}))}
          ${m(e?"New password (optional)":"Initial password (optional)",g("password",{type:"password",attrs:'autocomplete="new-password"'}),{hint:e?"Leave empty to keep the current password.":"Leave empty to generate a secure temporary password."})}
          <div class="flex flex-col gap-2 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
            <span class="${n.dt}">Assigned Leave Quota (${new Date().getFullYear()})</span>
            ${l.leave_types.map(u=>`<div class="flex justify-between font-body text-body-sm"><span class="text-light-on-surface-variant">${r(u.name)}</span><span class="font-mono text-mono-md tabular-nums">${u.days_per_year} Days</span></div>`).join("")}
          </div>
          <div class="flex flex-col gap-2 pt-2">
            <button type="submit" class="${n.btnPrimary} w-full">${p(e?"save":"person_add","text-[20px]")}<span>${e?"Save Changes":"Create Employee Profile"}</span></button>
            <button type="reset" class="${n.btnSecondary} w-full">${e?"Undo Changes":"Clear Form"}</button>
          </div>
        </article>
      </aside>
    </form>`;const c=t.querySelector("form"),d=()=>{if(s)me(c,s);else{const u=l.geofences.find(f=>!f.is_remote_exempt);me(c,{shift_id:l.shifts[0]?.id??"",geofence_id:u?.id??"",employment_type:"Permanent (Confirmed)",role:"employee"})}};d(),c.addEventListener("reset",()=>setTimeout(d)),c.addEventListener("submit",async u=>{u.preventDefault();const f=I(c);await P(c.querySelector("[type=submit]"),async()=>{try{if(e){const v=await z(`/employees/${e}`,{...f,status:s.status});y(v.message),String(e)===String(T.user.id)&&(Object.assign(T.user,v.employee),window.dispatchEvent(new Event("sapphire:user-updated"))),await V(),W(`#/employees/${e}`)}else{const v=await C("/employees",f);y(v.message),await V(),W(`#/employees/${v.employee.id}`),v.temporary_password&&Lt(v.employee,v.temporary_password)}}catch(v){q(c,v)}})})}let nt=J(),st=J().slice(0,7),$e=null,Se=null;function De(){return new Promise((e,t)=>{if(!("geolocation"in navigator)){t(new Error("Location services are not available on this device."));return}navigator.geolocation.getCurrentPosition(s=>{Se={latitude:s.coords.latitude,longitude:s.coords.longitude,accuracy:Math.round(s.coords.accuracy||0),at:Date.now()},e(Se)},s=>t(new Error({1:"Location permission was denied. Turn on Windows Settings → Privacy & security → Location (and allow desktop apps), then try again.",2:"Your location could not be determined. Check that Wi-Fi / location services are enabled.",3:"Locating timed out. Please try again."}[s.code]||s.message)),{enableHighAccuracy:!0,timeout:2e4,maximumAge:15e3})})}function Et(e,t){const i=c=>c*Math.PI/180,l=i(t.latitude-e.latitude),a=i(t.longitude-e.longitude),o=Math.sin(l/2)**2+Math.cos(i(e.latitude))*Math.cos(i(t.latitude))*Math.sin(a/2)**2;return Math.round(6371e3*2*Math.atan2(Math.sqrt(o),Math.sqrt(1-o)))}async function he(){const e=ie(),t=X(e?"Geo-Fenced Attendance & Policies":"Geo-Fence Check-In");t.innerHTML=B();let s,i=[];try{[s,i]=await Promise.all([L("/attendance/today"),e?L("/geofences").then(b=>b.geofences):Promise.resolve([])])}catch(b){t.innerHTML=Y(b),t.querySelector('[data-action="retry"]').onclick=he;return}const l=i.filter(b=>!b.is_remote_exempt);e&&(l.some(b=>b.id===$e)||($e=(s.geofence&&!s.geofence.is_remote_exempt?s.geofence.id:l[0]?.id)??null));const a=e&&l.find(b=>b.id===$e)||s.geofence;t.innerHTML=`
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
              <p class="${n.hint} truncate">${a?`${r(a.name)}${a.address?` · ${r(a.address)}`:""}`:"No zone assigned"}</p>
            </div>
            ${a?E(a.is_remote_exempt?"Remote Exempt":`${a.radius_m}m Radius`,"info","tabular-nums"):""}
          </header>
          ${e&&l.length>1?`<select id="zone-select" class="${n.input}">${l.map(b=>`<option value="${b.id}" ${b.id===$e?"selected":""}>${r(b.name)} · ${b.employees} staff</option>`).join("")}</select>`:""}
          <div id="radar"></div>
          ${e&&!Z()&&a&&!a.is_remote_exempt?`<p class="pt-4 border-t border-light-outline-variant ${n.hint}">Policy: ${a.radius_m}m radius · ${a.grace_minutes}-min grace · outside check-ins are not registered. Only a Super Admin can change zone settings.</p>`:""}
          ${Z()&&a&&!a.is_remote_exempt?`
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
        ${s.exempt?"":_a(s.punctuality)}
        ${e?`<article id="deductions-card" class="${n.card} p-6 flex flex-col gap-3">${B()}</article>`:""}
      </section>
      <section class="lg:col-span-7 ${n.card} overflow-hidden flex flex-col" id="log-card"></section>
    </div>`;const o=t.querySelector("#checkin-banner"),c=t.querySelector("#radar"),d=t.querySelector("#log-card"),u=b=>{c.innerHTML=ka(a,b)},f=b=>{o&&(o.innerHTML=$a(b,e))};f(s);const v=s.record?.check_in_lat!=null?{latitude:s.record.check_in_lat,longitude:s.record.check_in_lng}:null;u(Se&&Date.now()-Se.at<12e4?Se:v),a&&!a.is_remote_exempt&&!s.exempt&&De().then(b=>{t.isConnected&&(u(b),f({...s,preview:b}))}).catch(()=>{});const h=async()=>{d.innerHTML=B();try{if(e){const b=await L("/attendance/daily",{date:nt});d.innerHTML=La(b)}else{const b=await L("/attendance/me",{month:st});d.innerHTML=Ea(b)}}catch(b){d.innerHTML=Y(b)}};h();const S=t.querySelector("#deductions-card");S&&L("/attendance/deductions").then(b=>{S.innerHTML=Sa(b)}).catch(b=>{S.innerHTML=`<p class="${n.hint}">${r(b.message)}</p>`}),_(t,"click",'[data-action="retry"]',h),_(t,"change","#log-date",b=>{nt=b.target.value||J(),h()}),_(t,"change","#history-month",b=>{st=b.target.value||J().slice(0,7),h()}),_(t,"change","#zone-select",b=>{$e=Number(b.target.value),he()}),_(t,"click",'[data-action="check-in"], [data-action="check-out"]',async(b,D)=>{const x=D.dataset.action==="check-out";await P(D,async()=>{try{const w=await De();u(w);const k=await C(x?"/attendance/check-out":"/attendance/check-in",w);y(k.message,k.record.status==="outside"&&!x?"error":"success",6e3),k.deduction&&y(`Salary deduction applied: ${k.deduction.reason}`,"error",9e3),he()}catch(w){w.errors?.geofence&&!x?wa(w.errors.geofence[0],s.wfh_today):y(w.messages?w.messages.join(" "):w.message,"error",7e3)}})}),_(t,"click",'[data-action="refresh-location"]',async(b,D)=>{await P(D,async()=>{try{const x=await De();u(x),f({...s,preview:x}),y(`Location updated (±${x.accuracy}m).`,"info")}catch(x){y(x.message,"error",7e3)}})}),_(t,"click",'[data-action="export"]',()=>Da()),_(t,"click",'[data-action="use-my-location"]',async(b,D)=>{try{const x=await De(),w=t.querySelector("#policy-form");w.elements.latitude.value=x.latitude.toFixed(6),w.elements.longitude.value=x.longitude.toFixed(6),y(`Center set to your location (±${x.accuracy}m). Save to apply.`,"info")}catch(x){y(x.message,"error",7e3)}}),t.querySelector("#policy-form")?.addEventListener("submit",async b=>{b.preventDefault();const D=b.currentTarget,x={radius_m:Number(D.elements.radius_m.value),grace_minutes:Number(D.elements.grace_minutes.value),latitude:D.elements.latitude.value===""?null:Number(D.elements.latitude.value),longitude:D.elements.longitude.value===""?null:Number(D.elements.longitude.value)};await P(D.querySelector("[type=submit]"),async()=>{try{const w=await z(`/geofences/${a.id}`,x);y(w.message),await V(),he()}catch(w){q(D,w)}})})}function $a(e,t){const{shift:s,geofence:i,record:l,attendance_mode:a,attendance_note:o,preview:c,wfh_today:d}=e,u=s?`${j(s.start_time)} – ${j(s.end_time)}`:"No shift assigned";let f,v,h;const S=c&&i&&!i.is_remote_exempt&&i.latitude!=null?Et(c,i):null;if(a==="paused")f=E(`Attendance paused · ${o}`,"warning","text-label-md px-2.5 py-1"),v="Geo-fenced check-in is paused today per the company holiday calendar.",h="";else if(!l&&d==="approved")f=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}Work From Home approved today</span>`,v="You can check in from anywhere today.",h=`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("home_work","text-[20px]")}<span>Check In (Work From Home)</span></button>`;else if(!l)i?.is_remote_exempt||a==="remote"?f=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("public","text-[16px]")}Remote check-in allowed${a==="remote"?` · ${r(o)}`:""}</span>`:S!=null?f=S<=i.radius_m?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${r(i.name)} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Outside ${r(i.name)} Geofence — check-in not allowed</span>`:f=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">${p("location_searching","text-[16px]")}Not checked in yet</span>`,v=`${c?`Current GPS: <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${r(Me(c.latitude,c.longitude))}</span> · `:""}${s?r(s.name):""}${i?` (${i.grace_minutes}-min grace policy active)`:""}`,d==="pending"&&(v+=' · <span class="text-on-warning-container">Work From Home request pending approval</span>'),h=i?`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check In Now</span></button>`:"";else if(l.check_out_at)f=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("task_alt","text-[16px]")}Shift complete</span>`,v=`Checked in <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${r(j(l.check_in_at))}</span> · Checked out <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${r(j(l.check_out_at))}</span>`,h=`<span class="${n.btnSecondary} pointer-events-none opacity-70">${p("check","text-[18px]")}Checked Out</span>`;else{const D=l.status!=="outside";f=l.status==="remote"?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}${d==="approved"?"Work From Home check-in":"Remote check-in"}</span>`:D?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${r(i?.name||"Office")} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Checked in outside geofence</span>`,v=`Checked in at <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${r(j(l.check_in_at))}</span> · GPS <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${r(Me(l.check_in_lat,l.check_in_lng))}</span>${l.status==="late"?` · <span class="text-on-warning-container">Late by ${l.late_minutes} min</span>`:""}`,h=`${D?"":`<button type="button" data-action="check-in" class="${n.btnSecondary}">${p("refresh","text-[18px]")}<span>Retry Check-In</span></button>`}
      <button type="button" data-action="check-out" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check Out${s?` (${j(s.end_time)})`:""}</span></button>`}const b=l?.check_in_distance_m!=null&&!l.check_out_at?`${l.check_in_distance_m}m from center · ${i?.radius_m??"—"}m allowed`:S!=null?`${S}m from center · ${i.radius_m}m allowed`:"";return`
    <div class="lg:col-span-7 flex flex-col gap-2">
      <div class="flex items-center gap-2 flex-wrap">${f}${b?`<span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${r(b)}</span>`:""}</div>
      <h1 class="font-headline text-headline-lg text-light-on-surface">Today's Shift: ${r(u)}</h1>
      <p class="font-body text-body-md text-light-on-surface-variant">${v}${l?.early_leave?` · <span class="text-on-warning-container">Left ${l.early_minutes} min early</span>`:""}</p>
    </div>
    <div class="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3">
      ${h}
      ${a!=="paused"&&i&&!i.is_remote_exempt?`<button type="button" data-action="refresh-location" class="${n.btnIcon} border border-light-outline-variant w-11 h-11" title="Refresh my location" aria-label="Refresh my location">${p("near_me")}</button>`:""}
      ${t?`<button type="button" data-action="export" class="${n.btnSecondary} py-3">${p("download","text-[18px]")}<span>Export Log</span></button>`:""}
    </div>`}function wa(e,t){const i=(T.lookups?.leave_types||[]).find(l=>l.code==="wfh");U({title:"You are outside the office",subtitle:"Attendance can only be marked inside the office geofence.",width:"max-w-md",body:t==="pending"?`<div class="flex flex-col gap-4"><p class="font-body text-body-md">${r(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-warning-container text-on-warning-container font-body text-body-sm">${p("hourglass_top","text-[18px]")}<span>Your Work From Home request for today is waiting for HR approval. Once approved, you can check in from anywhere.</span></div>
          <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">OK</button></div></div>`:`<form class="flex flex-col gap-4" novalidate>
          <p class="font-body text-body-md text-light-on-surface">${r(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-info-container text-on-info-container font-body text-body-sm">${p("home_work","text-[18px] shrink-0")}<span>Working from home today? Send a Work From Home request to HR. Once approved you can check in from here. Every 2 Work From Home / Half Days = 1 Annual Leave day.</span></div>
          ${m("Reason",ge("reason",{rows:3,placeholder:"e.g., Waiting for internet technician at home"}),{required:!0})}
          <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
            <button type="button" data-close class="${n.btnSecondarySm}">Not now</button>
            <button type="submit" class="${n.btnPrimarySm}" ${i?"":"disabled"}>${p("home_work","text-[18px]")}Apply for Work From Home</button>
          </div></form>`,onMount:({el:l,close:a})=>{const o=l.querySelector("form");o&&o.addEventListener("submit",async c=>{c.preventDefault();const d=o.elements.reason.value.trim();if(!d){q(o,{errors:{reason:["Please give a reason."]}});return}await P(o.querySelector("[type=submit]"),async()=>{try{const u=J(),f=await C("/leave/requests",{leave_type_id:i.id,duration_type:"full",start_date:u,end_date:u,reason:d});y(f.message,"success",6e3),a(),he()}catch(u){q(o,u)}})})}})}function _a(e){if(!e)return"";const t=Math.min(100,e.late_streak/e.threshold*100),s=e.late_streak>=3?"bg-light-error":e.late_streak?"bg-warning":"bg-success";return`<article class="${n.card} p-6 flex flex-col gap-3">
    <div class="flex items-center justify-between"><h2 class="font-title text-title-md">My Punctuality</h2>${e.deducted_days?E(`${e.deducted_days} day deducted this month`,"error"):E("No deductions this month","success")}</div>
    <div class="flex items-center justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Late points in a row</span><span class="font-mono text-mono-md tabular-nums">${e.late_streak} / ${e.threshold}</span></div>
    <div class="h-2 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full ${s}" style="width:${t}%"></div></div>
    <p class="${n.hint}">Late check-in = 1 point · late check-in + early check-out = 2 points. ${e.threshold} points deduct 1 day of salary; an on-time day resets the count.</p>
    ${e.deductions.length?`<ul class="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">${e.deductions.map(i=>`<li class="flex justify-between gap-3 font-body text-body-sm"><span>${r(i.reason)}</span><span class="font-mono text-mono-sm text-light-error tabular-nums whitespace-nowrap">− ${r(de(i.amount))}</span></li>`).join("")}</ul>`:""}
  </article>`}function Sa(e){return`<div class="flex items-center justify-between"><h2 class="font-title text-title-md">Late Salary Deductions</h2><span class="font-mono text-mono-sm text-light-on-surface-variant">${r(e.month)}</span></div>
    ${e.deductions.length?`<ul class="flex flex-col divide-y divide-light-outline-variant">${e.deductions.map(t=>`
      <li class="py-2.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">${K(t.user,"w-8 h-8","text-label-sm")}<div class="min-w-0"><p class="font-title text-title-sm truncate">${r(t.user?.name)} (${r(t.user?.employee_code)})</p><p class="${n.hint} truncate">${r(t.reason)}</p></div></div>
        <span class="font-mono text-mono-md text-light-error tabular-nums whitespace-nowrap">− ${r(de(t.amount))}</span></li>`).join("")}</ul>
      <div class="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-sm"><span>Total (${e.total_days} day${e.total_days===1?"":"s"})</span><span class="font-mono tabular-nums text-light-error">− ${r(de(e.total_amount))}</span></div>`:N("savings","No deductions this month","5 late points in a row deduct 1 day of salary.")}`}function ka(e,t){if(!e)return`<div class="h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">${N("location_off","No geofence assigned","Ask HR to assign a work location to your profile.")}</div>`;if(e.is_remote_exempt||e.latitude==null)return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center gap-2">
      <span class="w-14 h-14 rounded-full bg-info-container text-on-info-container flex items-center justify-center">${p("public","text-[28px]")}</span>
      <p class="font-title text-title-sm">Remote exempt — check in from anywhere</p></div>`;let s="";if(t){const i=Et(t,e),l=(t.longitude-e.longitude)*Math.cos(e.latitude*Math.PI/180)*111320,a=(t.latitude-e.latitude)*110540,o=88/e.radius_m;let c=l*o,d=-a*o;const u=Math.hypot(c,d),f=100;u>f&&(c=c/u*f,d=d/u*f);const v=i<=e.radius_m;s=`<div class="absolute flex flex-col items-center -translate-x-1/2 -translate-y-full" style="left: calc(50% + ${c.toFixed(1)}px); top: calc(50% + ${d.toFixed(1)}px);">
      <span class="flex items-center gap-1 px-2 py-0.5 rounded-full ${v?"bg-success text-on-success":"bg-light-error text-light-on-error"} font-label text-label-sm whitespace-nowrap shadow">${p("person_pin_circle","text-[14px]")}You (${i>=1e3?`${(i/1e3).toFixed(1)}km`:`${i}m`})</span>
      <span class="w-2 h-2 rounded-full ${v?"bg-success":"bg-light-error"} mt-0.5"></span></div>`}return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center overflow-hidden">
    <div class="absolute w-44 h-44 rounded-full border-2 border-light-primary-container/30 pulse-ring"></div>
    <div class="w-44 h-44 rounded-full border-2 border-dashed border-light-primary-container bg-info-container/40 flex items-center justify-center relative">
      <div class="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">${p("apartment","text-[24px]")}</div>
    </div>
    ${s}
    <span class="absolute bottom-2.5 left-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${r(Me(e.latitude,e.longitude))}</span>
    <span class="absolute bottom-2.5 right-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">r = ${e.radius_m}m</span>
  </div>`}function La(e){const t=e.summary,s=(i,l,a)=>`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-DEFAULT ${a} font-label text-label-sm tabular-nums">${i}<b>${l}</b></span>`;return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">Daily Attendance Log</h2>
        <p class="${n.hint}">Check-ins verified against Sapphire Technologies geofence policies.</p>
      </div>
      <input id="log-date" type="date" value="${r(e.date)}" max="${J()}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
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
          <td class="${n.td}"><div class="flex items-center gap-2.5">${K(i.user,"w-8 h-8","text-label-sm")}<span class="font-title text-title-sm">${r(i.user?.name)} (${r(i.user?.employee_code)})</span></div></td>
          <td class="${n.tdMono}">${r(j(i.check_in_at))}</td>
          <td class="${n.tdMono}">${i.check_out_at?r(j(i.check_out_at)):'<span class="text-light-outline">Active</span>'}</td>
          <td class="${n.tdMono}">${i.check_in_distance_m!=null?`${i.check_in_distance_m}m`:"—"}</td>
          <td class="px-4 py-3.5">${je({...i,check_in_distance_m:null})}</td>
        </tr>`).join("")}
      </tbody></table></div>`:N("event_busy","No check-ins for this date")}`}function Ea(e){return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">My Attendance History</h2>
        <p class="${n.hint}">Your geo-fenced check-in and check-out logs.</p>
      </div>
      <input id="history-month" type="month" value="${r(e.month)}" max="${J().slice(0,7)}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    ${e.records.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${n.th}">Date</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Geofence Status</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${e.records.map(t=>`<tr>
          <td class="${n.tdMono}">${r(se(t.work_date))}</td>
          <td class="${n.tdMono}">${r(j(t.check_in_at))}</td>
          <td class="${n.tdMono}">${t.check_out_at?r(j(t.check_out_at)):'<span class="text-light-outline">Active</span>'}</td>
          <td class="px-4 py-3.5">${je(t)}</td>
        </tr>`).join("")}
      </tbody></table></div>`:N("event_busy","No attendance records this month")}`}function Da(){const e=`${J().slice(0,7)}-01`;U({title:"Export attendance log",subtitle:"Download a CSV for payroll or audits.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      <div class="grid grid-cols-2 gap-3">
        ${m("From",g("from",{type:"date",value:e}))}
        ${m("To",g("to",{type:"date",value:J()}))}
      </div>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("download","text-[18px]")}Export CSV</button>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");i.addEventListener("submit",async l=>{l.preventDefault(),await P(i.querySelector("[type=submit]"),async()=>{try{const a=await L("/attendance/export",{from:i.elements.from.value,to:i.elements.to.value});await ut("\uFEFF"+a.content,a.filename)&&(y("Attendance log exported."),s())}catch(a){q(i,a)}})})}})}let ce="pending";const Pe=["wfh","half_day"],it=e=>{const t=e.start_date===e.end_date,s=e.duration_type!=="full"?` · ${e.duration_type==="first_half"?"1st half":"2nd half"}`:"",i=e.annual_days_charged?` · −${M(e.annual_days_charged)} annual`:e.salary_days_charged?` · −${M(e.salary_days_charged)}d salary`:"";return`${t?se(e.start_date):`${bt(e.start_date)} – ${se(e.end_date)}`} (${M(e.days)}d)${s}${i}`};function Dt(e){return e.status==="pending"&&e.can_decide?`<div class="inline-flex items-center gap-2">
      <button type="button" data-approve="${e.id}" class="px-3 py-1 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary">Approve</button>
      <button type="button" data-decline="${e.id}" class="px-3 py-1 rounded-DEFAULT border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low">Decline</button></div>`:e.status==="pending"?`<span class="font-label text-label-sm text-on-warning-container">Awaiting ${r(e.approver_label)}</span>`:e.status==="cancelled"?'<span class="font-label text-label-sm text-light-on-surface-variant">Withdrawn</span>':`<span class="font-label text-label-sm text-light-on-surface-variant">${e.status==="approved"?"Approved":"Declined"} · ${r(e.approver_label)}</span>`}function Tt(e,t){_(e,"click","[data-approve]",async(s,i)=>{await P(i,async()=>{try{const l=await C(`/leave/requests/${i.dataset.approve}/approve`);y(l.message),t()}catch(l){y(l.messages.join(" "),"error")}})}),_(e,"click","[data-decline]",(s,i)=>Ta(i.dataset.decline,t))}async function ne(){const e=ie(),t=X(e?"Leave Types & Policy Management":"My Leave Requests");t.innerHTML=B();let s=[],i=[],l=[];try{const o=[L("/leave/balances")];e?o.push(L("/leave-types"),L("/leave/requests",{status:ce})):o.push(L("/leave/requests/me"));const c=await Promise.all(o);i=c[0].balances,e?(s=c[1].leave_types,l=c[2].requests):l=c[1].requests}catch(o){t.innerHTML=Y(o),t.querySelector('[data-action="retry"]').onclick=ne;return}const a=Object.fromEntries(i.map(o=>[o.leave_type_id,o]));e?t.innerHTML=`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">Company Leave Policies</h1>
          <p class="${n.hint}">Leave entitlements, carry-over rules, and approval workflows for Sapphire Technologies.</p>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" data-action="add-type" class="${n.btnSecondary}">${p("add","text-[18px]")}<span>Add Leave Type</span></button>
          ${Z()?"":`<a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>`}
        </div>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${s.map(o=>{const c=a[o.id];return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4 ${o.is_active?"":"opacity-60"}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-title text-title-md text-light-on-surface">${r(o.name)}</span>
                <div class="flex items-center gap-1">${o.is_active?E(o.tag_label,o.is_paid?"success":"neutral"):E("Archived","neutral")}
                  <button type="button" data-edit-type="${o.id}" class="${n.btnIcon} w-7 h-7" aria-label="Edit ${r(o.name)}" title="Edit policy">${p("edit","text-[16px]")}</button></div>
              </div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${Pe.includes(o.code)?"2 = 1 Annual":`${o.days_per_year} Days`}<span class="font-body text-body-sm text-light-on-surface-variant"> ${Pe.includes(o.code)?"day":r(o.unit_label)}</span></p>
              <p class="${n.hint}">${r(o.description||"")}</p>
              ${o.carry_over_max?`<span class="self-start">${E("Unused days carry over","info")}</span>`:""}
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">${c?"Your Balance":"Entitlement"}</span>
              <span class="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">${c?c.is_unit?`${M(c.units_used)} used`:`${M(c.remaining)} Days Left`:Pe.includes(o.code)?"No fixed quota":`${o.days_per_year} Days / yr`}</span>
            </div>
          </article>`}).join("")}
      </section>
      <section class="${n.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-headline text-headline-sm text-light-on-surface">Leave Requests &amp; Policy Compliance</h2>
          <div class="flex items-center gap-3">
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Showing ${l.length} ${ce==="all"?"":ce} request${l.length===1?"":"s"}</span>
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["pending","approved","declined","all"].map(o=>`<button type="button" data-filter="${o}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${o===ce?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${o}</button>`).join("")}
            </div>
          </div>
        </div>
        ${l.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
            <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${l.map(o=>`<tr class="align-top">
              <td class="${n.td}"><div class="flex items-center gap-2.5">${K(o.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${r(o.user?.name)} (${r(o.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${r(o.reason)}">${r(o.reason)}</p></div></div></td>
              <td class="${n.td}">${r(o.leave_type.name)}</td>
              <td class="${n.tdMono}">${r(it(o))}</td>
              <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${r(o.policy_check||"—")}${o.has_document?`<button type="button" data-doc="${o.id}" data-name="${r(o.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Document</button>`:""}</td>
              <td class="px-4 py-3.5">${He(o.status)}${o.decision_note?`<p class="${n.hint} mt-1">${r(o.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${Dt(o)}</td>
            </tr>`).join("")}
          </tbody></table></div>`:N("inbox",`No ${ce==="all"?"":ce} leave requests`)}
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
                <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${r(o.name)}</span>${E(o.tag_label,"info")}</div>
                <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${M(o.units_used)}<span class="font-body text-body-sm text-light-on-surface-variant"> used this year</span></p>
                <p class="${n.hint}">Every 2 Work From Home / Half Days = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted.</p>
              </div>
              <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span class="text-light-on-surface-variant">Pending</span>
                <span class="font-mono text-mono-md tabular-nums">${M(o.pending)}</span>
              </div>
            </article>`;const c=o.code==="parental",d=[`${M(o.base_quota??o.quota)} days/yr`,o.carried_over?`+${M(o.carried_over)} carried over from last year`:null,o.notice_hours?`${o.notice_hours}h advance notice required`:null,o.requires_document_after_days?`Medical document for more than ${o.requires_document_after_days-1} consecutive days`:null,o.code==="sick"?"Approved by Team Lead":null,o.used_by_wfh_half_day?`${M(o.used_by_wfh_half_day)} used by Work From Home / Half Days`:null].filter(Boolean).join(" · ");return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${r(o.name)}</span>${E(c?"Eligible":o.tag_label,"success")}</div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${M(o.remaining)} Days<span class="font-body text-body-sm text-light-on-surface-variant"> ${c&&o.quota<=14?"Paternity":"left"}</span></p>
              <p class="${n.hint}">${r(c?"Confirmed permanent employee benefit.":d)}</p>
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">Used / Pending</span>
              <span class="font-mono text-mono-md tabular-nums">${M(o.used)} / ${M(o.pending)}</span>
            </div>
          </article>`}).join("")}
      </section>
      <section class="${n.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">My Leave History</h2></div>
        ${l.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th><th scope="col" class="${n.th}">Approver</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right"></th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${l.map(o=>`<tr>
              <td class="${n.td}">${r(o.leave_type.name)}<p class="${n.hint} max-w-xs truncate" title="${r(o.reason)}">${r(o.reason)}</p></td>
              <td class="${n.tdMono}">${r(it(o))}</td>
              <td class="${n.td}">${r(o.approver_label||"—")}</td>
              <td class="px-4 py-3.5">${He(o.status)}${o.decision_note?`<p class="${n.hint} mt-1">${r(o.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${o.status==="pending"?`<button type="button" data-cancel="${o.id}" class="${n.btnDangerSm}">Withdraw</button>`:""}</td>
            </tr>`).join("")}
          </tbody></table></div>`:N("beach_access","No leave requests yet","Your requests and their approval status will appear here.")}
      </section>`,_(t,"click","[data-filter]",(o,c)=>{ce=c.dataset.filter,ne()}),Tt(t,ne),_(t,"click","[data-cancel]",async(o,c)=>{if(await ae({title:"Withdraw leave request?",message:"Your manager will no longer see this request.",confirmText:"Withdraw",danger:!0}))try{const d=await C(`/leave/requests/${c.dataset.cancel}/cancel`);y(d.message),ne()}catch(d){y(d.message,"error")}}),_(t,"click",'[data-action="add-type"]',()=>ot()),_(t,"click","[data-edit-type]",(o,c)=>ot(s.find(d=>String(d.id)===c.dataset.editType)))}function Ta(e,t=ne){U({title:"Decline leave request",subtitle:"The employee will be notified with your note.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${m("Reason (optional)",ge("note",{rows:3,placeholder:"e.g., Overlaps with release week — please pick other dates."}))}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">Decline Request</button>
      </div></form>`,onMount:({el:s,close:i})=>{const l=s.querySelector("form");l.addEventListener("submit",async a=>{a.preventDefault(),await P(l.querySelector("[type=submit]"),async()=>{try{const o=await C(`/leave/requests/${e}/decline`,I(l));y(o.message),i(),t()}catch(o){q(l,o)}})})}})}function ot(e=null){U({title:e?`Edit ${e.name}`:"Add leave type",subtitle:"Entitlement and approval rules applied to every request.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${m("Name",g("name",{placeholder:"e.g., Bereavement Leave"}),{required:!0})}
      ${m("Code",g("code",{placeholder:"auto from name",mono:!0}),{hint:"Short identifier, e.g. bereavement"})}
      ${m("Days per year",g("days_per_year",{type:"number",attrs:'min="0" max="366"',mono:!0}),{required:!0})}
      ${m("Unit label",g("unit_label",{placeholder:"/ yr"}))}
      ${m("Advance notice (hours)",g("notice_hours",{type:"number",attrs:'min="0"',mono:!0}),{hint:"0 = no notice needed"})}
      ${m("Document required after (days)",g("requires_document_after_days",{type:"number",attrs:'min="1"',mono:!0}),{hint:"Empty = never required"})}
      ${m("Max carry-over (days)",g("carry_over_max",{type:"number",attrs:'min="0"',mono:!0}))}
      ${m("Badge label",g("tag_label",{placeholder:"Paid"}))}
      ${m("Description",ge("description",{rows:2}),{span:"sm:col-span-2"})}
      <label class="flex items-center gap-2"><input type="checkbox" name="is_paid" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Paid leave</span></label>
      <label class="flex items-center gap-2"><input type="checkbox" name="is_active" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Active (employees can request it)</span></label>
      <div class="sm:col-span-2 flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
        ${e?`<button type="button" data-delete class="${n.btnDangerSm}">${p("delete","text-[16px]")}Delete / archive</button>`:"<span></span>"}
        <div class="flex gap-3"><button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Policy</button></div>
      </div></form>`,onMount:({el:t,close:s})=>{const i=t.querySelector("form");me(i,e||{is_paid:!0,is_active:!0,unit_label:"/ yr",notice_hours:0,carry_over_max:0}),i.addEventListener("submit",async l=>{l.preventDefault();const a=I(i);["days_per_year","notice_hours","requires_document_after_days","carry_over_max"].forEach(o=>{a[o]!==null&&(a[o]=Number(a[o]))}),await P(i.querySelector("[type=submit]"),async()=>{try{const o=e?await z(`/leave-types/${e.id}`,a):await C("/leave-types",a);y(o.message),s(),await V(),ne()}catch(o){q(i,o)}})}),t.querySelector("[data-delete]")?.addEventListener("click",async()=>{if(await ae({title:`Delete ${e.name}?`,message:"Types with existing requests are archived instead of deleted.",confirmText:"Delete",danger:!0}))try{const l=await ue(`/leave-types/${e.id}`);y(l.message),s(),await V(),ne()}catch(l){y(l.message,"error")}})}})}const Te=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;function Aa(){const e=new Date;for(e.setDate(e.getDate()+3);e.getDay()===0||e.getDay()===6;)e.setDate(e.getDate()+1);return e}async function At(){const e=new URLSearchParams(location.hash.split("?")[1]||""),t=X("Request Leave");t.innerHTML=B();let s,i;try{[{balances:s},i]=await Promise.all([L("/leave/balances"),L("/me/profile")])}catch($){t.innerHTML=Y($),t.querySelector('[data-action="retry"]').onclick=At;return}const l=i.employee.manager,a=s.find($=>$.code==="annual")?.available??0,o=s.find($=>$.code===e.get("type"))?.leave_type_id??s[0]?.leave_type_id,c=(T.lookups?.colleagues||[]).filter($=>$.id!==T.user.id),d=Aa(),u=new Date(d);for(u.setDate(u.getDate()+2);u.getDay()===0||u.getDay()===6;)u.setDate(u.getDate()+1);t.innerHTML=`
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
              ${F("leave_type_id",s.map($=>[$.leave_type_id,$.is_unit?`${$.name} (${M($.units_used)} used this year)`:`${$.name} (${M($.available)} days ${$.code==="parental"&&$.quota<=14?"Paternity":"left"})`]),o)}
              <span id="type-hint" class="${n.hint}"></span>
            </label>
            <div data-duration-wrap class="hidden">${m("Which half?",F("duration_type",[["full","Full Day(s)"],["first_half","First Half (morning)"],["second_half","Second Half (afternoon)"]],"full"),{required:!0,hint:"Every 2 Half Days / Work From Home days = 1 Annual Leave day."})}</div>
            ${m("Start Date",g("start_date",{type:"date",value:Te(d),attrs:`min="${Te(new Date)}"`}),{required:!0,hint:"First working day of your absence."})}
            ${m("End Date",g("end_date",{type:"date",value:Te(u),attrs:`min="${Te(new Date)}"`}),{required:!0,hint:"Weekends and company holidays are excluded automatically."})}
            ${m("Reason for Leave",ge("reason",{rows:3,placeholder:"Briefly explain your leave request for your line manager..."}),{required:!0,span:"sm:col-span-2",hint:`Visible to your reporting manager${l?` (${l.name})`:""} and HR Admin.`})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("assignment_ind","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Work Handover &amp; Supporting Documents</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${m("Backup Colleague",F("backup_user_id",[["","No backup needed"],...c.map($=>[$.id,`${$.name} (${$.employee_code})${$.department?` — ${$.department}`:""}`])]),{hint:"Recommended for absences longer than 2 working days."})}
            ${m("Emergency Contact Number",g("emergency_contact",{type:"tel",value:i.employee.phone||"",placeholder:"+92 300 0000000",mono:!0}),{hint:"Used only for urgent production escalations."})}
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
    </form>`;const f=t.querySelector("form");/^\d{4}-\d{2}-\d{2}$/.test(e.get("date")||"")&&(f.elements.start_date.value=e.get("date"),f.elements.end_date.value=e.get("date"));const v=t.querySelector("#summary"),h=f.elements.document,S=t.querySelector("[data-dropzone]");let b=null,D=0;const x=$=>{b=$,t.querySelector("#file-label").textContent=$?`${$.name} · ${Math.max(1,Math.round($.size/1024))} KB`:"Attach PDF or Image (Max 5 MB)",t.querySelector('[data-action="clear-file"]').classList.toggle("hidden",!$),$||(h.value=""),k()};h.addEventListener("change",()=>x(h.files[0]||null)),t.querySelector('[data-action="clear-file"]').addEventListener("click",()=>x(null)),S.addEventListener("dragover",$=>{$.preventDefault(),S.classList.add("border-light-primary-container")}),S.addEventListener("dragleave",()=>S.classList.remove("border-light-primary-container")),S.addEventListener("drop",$=>{$.preventDefault(),S.classList.remove("border-light-primary-container"),$.dataTransfer.files[0]&&x($.dataTransfer.files[0])});const w=()=>{const $=s.find(H=>String(H.leave_type_id)===f.elements.leave_type_id.value);t.querySelector("#type-hint").textContent=$?`Policy: ${$.description||""}`:""};async function k(){w();const H=s.find(R=>String(R.leave_type_id)===f.elements.leave_type_id.value)?.code==="half_day";t.querySelector("[data-duration-wrap]").classList.toggle("hidden",!H),H&&f.elements.duration_type.value==="full"&&(f.elements.duration_type.value="first_half"),H||(f.elements.duration_type.value="full"),f.elements.end_date.closest("label").classList.toggle("hidden",H);const G=I(f);if(H&&(f.elements.end_date.value=G.start_date||"",G.end_date=G.start_date),!G.start_date||!G.end_date)return;const Ke=++D;v.innerHTML=`<div class="${n.hint} flex items-center gap-2">${p("progress_activity","text-[16px] spin")}Checking policy…</div>`;try{const R=await C("/leave/requests/preview",{leave_type_id:Number(G.leave_type_id),duration_type:G.duration_type,start_date:G.start_date,end_date:G.end_date,has_document:!!b});if(Ke!==D)return;v.innerHTML=`
        ${R.is_unit?`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested</span><span class="font-mono text-mono-md tabular-nums">${M(R.days)} Day${R.days===1?"":"s"}</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Annual Leave left</span><span class="font-mono text-mono-md tabular-nums">${M(a)} Days</span></div>
          <p class="${n.hint}">Every 2 Work From Home / Half Days (any dates) = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted instead.</p>
        </div>`:`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Available Balance</span><span class="font-mono text-mono-md tabular-nums">${M(R.available)} Days</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested Duration</span><span class="font-mono text-mono-md tabular-nums">${M(R.days)} Days</span></div>
          <div class="flex justify-between font-body text-body-md pt-2.5 border-t border-light-outline-variant"><span class="font-title text-title-sm">Remaining Balance</span><span class="font-mono text-mono-md tabular-nums font-semibold ${R.ok?"text-light-primary-container":"text-light-error"}">${M(R.remaining_after)} Days</span></div>
        </div>`}
        ${R.excluded_dates.length?`<p class="${n.hint}">Excluded (weekends/holidays): ${R.excluded_dates.map(ye=>r(se(ye))).join(", ")}</p>`:""}
        <div class="flex flex-col gap-2">
          <span class="${n.dt}">Policy Compliance</span>
          ${R.checks.map(ye=>`<div class="flex items-start gap-2 font-body text-body-sm ${ye.ok?"text-on-success-container":"text-light-error"}">${p(ye.ok?"check_circle":"cancel","text-[18px] shrink-0")}<span>${r(ye.label)}</span></div>`).join("")}
          <div class="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant">${p("supervisor_account","text-[18px] shrink-0")}<span>Approval by ${r(R.approver_label||"HR Manager")}</span></div>
        </div>`,f.querySelector("[type=submit]").disabled=!R.ok}catch(R){if(Ke!==D)return;v.innerHTML=`<div class="flex items-start gap-2 font-body text-body-sm text-light-error">${p("error","text-[18px]")}<span>${r(R.messages.join(" "))}</span></div>`,f.querySelector("[type=submit]").disabled=!0}}f.addEventListener("change",$=>{$.target.name!=="document"&&k()}),k(),f.addEventListener("submit",async $=>{$.preventDefault();const H=I(f);if(!H.reason){q(f,{errors:{reason:["Please give a reason for your leave request."]}});return}await P(f.querySelector("[type=submit]"),async()=>{try{const oe={...H,leave_type_id:Number(H.leave_type_id),backup_user_id:H.backup_user_id?Number(H.backup_user_id):null};b&&(oe.document=await Oe(b,5*1048576));const G=await C("/leave/requests",oe);y(G.message),W("#/leave")}catch(oe){q(f,oe.errors?oe:{message:oe.message})}})})}async function ke(){const e=X("RBAC & Policies");e.innerHTML=B();let t,s,i,l,a;try{[{geofences:t},{departments:s},{shifts:i},{employees:l},a]=await Promise.all([L("/geofences"),L("/departments"),L("/shifts"),L("/employees",{status:"active"}),L("/settings/work-time")])}catch(h){e.innerHTML=Y(h),e.querySelector('[data-action="retry"]').onclick=ke;return}const o=h=>l.filter(S=>S.role===h).length,c=l.filter(h=>["superadmin","hr_manager"].includes(h.role));e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">RBAC &amp; Policies</h1>
      <p class="${n.hint}">Role-based access, geofence zones, departments and shift schedules used across Sapphire EMS.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <header class="flex items-center gap-2 pb-3 border-b border-light-outline-variant">${p("admin_panel_settings","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Role-Based Access</h2></header>
          <div class="grid grid-cols-2 gap-3">
            ${[["superadmin","bg-light-primary-container text-light-on-primary-container"],["hr_manager","bg-info-container text-on-info-container"],["team_lead","bg-warning-container text-on-warning-container"],["employee","bg-success-container text-on-success-container"]].map(([h,S])=>`<div class="p-3 rounded-DEFAULT ${S}"><span class="block font-label text-label-sm">${mt[h]}s</span><span class="font-headline text-headline-md tabular-nums">${o(h)}</span></div>`).join("")}
          </div>
          <ul class="flex flex-col gap-3 text-body-sm">
            <li class="flex gap-2">${p("shield_lock","text-[18px] text-light-primary-container shrink-0")}<span><b>Super Admin</b> — every screen and action, including geofence zones, departments, shifts and Super Admin accounts. Approves HR Managers' leave.</span></li>
            <li class="flex gap-2">${p("shield_person","text-[18px] text-light-primary-container shrink-0")}<span><b>HR Manager</b> — directory, registration, payroll, leave policies, events, attendance log &amp; exports. Approves annual leave and Team Leads' leave.</span></li>
            <li class="flex gap-2">${p("groups","text-[18px] text-light-primary-container shrink-0")}<span><b>Team Lead</b> — self-service plus their team's attendance; approves the team's sick leave.</span></li>
            <li class="flex gap-2">${p("person","text-[18px] text-light-primary-container shrink-0")}<span><b>Employee</b> — own profile, geo-fenced check-in, leave requests, events &amp; RSVPs.</span></li>
          </ul>
          <div class="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <span class="${n.dt}">Super Admins &amp; HR Managers</span>
            ${c.map(h=>`<a href="#/employees/${h.id}" class="flex items-center gap-2.5 p-2 rounded-DEFAULT hover:bg-light-surface-container-low">${K(h,"w-8 h-8","text-label-sm")}<span class="min-w-0"><span class="block font-title text-title-sm truncate">${r(h.name)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant">${r(h.employee_code)} · ${r(h.role_label)}</span></span></a>`).join("")}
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
            ${m("Office start time",g("start_time",{type:"time",value:a.start_time}),{required:!0})}
            ${m("Office end time",g("end_time",{type:"time",value:a.end_time}),{required:!0,hint:"Checking out before this counts as leaving early."})}
            ${m("Grace period (minutes)",g("grace_minutes",{type:"number",value:a.grace_minutes,mono:!0,attrs:'min="0" max="240"'}),{required:!0})}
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
              ${t.map(h=>`<tr>
                <td class="${n.td}"><p class="font-title text-title-sm">${r(h.name)}</p><p class="${n.hint}">${r(h.address||"")}</p></td>
                <td class="${n.tdMono} text-mono-sm">${h.is_remote_exempt?E("Remote exempt","info"):r(Me(h.latitude,h.longitude))}</td>
                <td class="${n.tdMono}">${h.is_remote_exempt?"—":`${h.radius_m}m`}</td>
                <td class="${n.tdMono}">${h.grace_minutes}m</td>
                <td class="${n.tdMono}">${h.employees}</td>
                <td class="px-4 py-3.5 text-right whitespace-nowrap">${Ce("zone",h.id)}</td></tr>`).join("")}
            </tbody></table></div>`:N("location_off","No zones")}
        </article>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("corporate_fare","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Departments</h2></div>
              <button type="button" data-add="dept" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${s.map(h=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${r(h.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant">${r(h.code||"—")} · ${h.users_count} staff</p></div>
                <div class="whitespace-nowrap">${Ce("dept",h.id)}</div></li>`).join("")}
            </ul>
          </article>
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("schedule","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Shift Schedules</h2></div>
              <button type="button" data-add="shift" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${i.map(h=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${r(h.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${r(j(h.start_time))} – ${r(j(h.end_time))}</p></div>
                <div class="whitespace-nowrap">${Ce("shift",h.id)}</div></li>`).join("")}
            </ul>
          </article>
        </div>
      </section>
    </div>`;const d=e.querySelector("#work-time"),u=()=>{const h=I(d),[S,b]=(h.start_time||"00:00").split(":").map(Number),D=new Date(2e3,0,1,S,b+Number(h.grace_minutes||0));e.querySelector("#wt-summary").textContent=`Check-ins up to ${j(`${String(D.getHours()).padStart(2,"0")}:${String(D.getMinutes()).padStart(2,"0")}`)} are on time; later is late (1 point). Late + leaving before ${j(h.end_time||"00:00")} = 2 points. 5 points in a row deduct 1 day of salary.`};d.addEventListener("input",u),u(),d.addEventListener("submit",async h=>{h.preventDefault();const S=I(d);await P(d.querySelector("[type=submit]"),async()=>{try{const b=await z("/settings/work-time",{...S,grace_minutes:Number(S.grace_minutes),shift_id:a.shift_id});y(b.message),await V(),ke()}catch(b){q(d,b)}})});const f={zone:t,dept:s,shift:i},v=(h,S)=>f[h].find(b=>String(b.id)===String(S));_(e,"click","[data-add]",(h,S)=>lt(S.dataset.add)),_(e,"click","[data-edit]",(h,S)=>lt(S.dataset.edit,v(S.dataset.edit,S.dataset.id))),_(e,"click","[data-remove]",async(h,S)=>{const b=S.dataset.remove,D=v(b,S.dataset.id);if(await ae({title:`Delete ${D.name}?`,message:"Employees linked to it will be left unassigned.",confirmText:"Delete",danger:!0}))try{const x=await ue(`${Ne[b]}/${D.id}`);y(x.message),await V(),ke()}catch(x){y(x.message,"error")}})}const Ne={zone:"/geofences",dept:"/departments",shift:"/shifts"},Ce=(e,t)=>`
  <button type="button" data-edit="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8" aria-label="Edit" title="Edit">${p("edit","text-[18px]")}</button>
  <button type="button" data-remove="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" aria-label="Delete" title="Delete">${p("delete","text-[18px]")}</button>`;function lt(e,t=null){const s={zone:"geofence zone",dept:"department",shift:"shift"},i={zone:`${m("Zone name",g("name",{placeholder:"Sapphire Office — Lahore HQ"}),{required:!0,span:"sm:col-span-2"})}
      ${m("Address",g("address",{placeholder:"Gulberg III, Lahore"}),{span:"sm:col-span-2"})}
      ${m("Center latitude",g("latitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${m("Center longitude",g("longitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${m("Allowed radius (m)",g("radius_m",{type:"number",mono:!0,attrs:'min="10"'}),{required:!0})}
      ${m("Late grace (mins)",g("grace_minutes",{type:"number",mono:!0,attrs:'min="0"'}),{required:!0})}
      <label class="sm:col-span-2 flex items-center gap-2"><input type="checkbox" name="is_remote_exempt" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Remote exempt (check in from anywhere)</span></label>`,dept:`${m("Department name",g("name"),{required:!0})}${m("Code",g("code",{mono:!0,placeholder:"SE"}))}`,shift:`${m("Shift name",g("name",{placeholder:"Shift 3"}),{required:!0,span:"sm:col-span-2"})}
      ${m("Start time",g("start_time",{type:"time"}),{required:!0})}${m("End time",g("end_time",{type:"time"}),{required:!0})}`};U({title:`${t?"Edit":"Add"} ${s[e]}`,width:"max-w-lg",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>${i[e]}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save</button>
      </div></form>`,onMount:({el:l,close:a})=>{const o=l.querySelector("form");me(o,t||(e==="zone"?{radius_m:150,grace_minutes:15}:{})),o.addEventListener("submit",async c=>{c.preventDefault();const d=I(o);e==="zone"&&["latitude","longitude","radius_m","grace_minutes"].forEach(u=>{d[u]!==null&&(d[u]=Number(d[u]))}),await P(o.querySelector("[type=submit]"),async()=>{try{const u=t?await z(`${Ne[e]}/${t.id}`,d):await C(Ne[e],d);y(u.message),a(),await V(),ke()}catch(u){q(o,u)}})})}})}let we="pending";const Ma=e=>(e.start_date===e.end_date?se(e.start_date):`${bt(e.start_date)} – ${se(e.end_date)}`)+` (${M(e.days)}d)`;async function Ae(){const e=X("Team & Approvals");e.innerHTML=B();let t,s;try{[t,{requests:s}]=await Promise.all([L("/team/members"),L("/team/leave-requests",{status:we})])}catch(a){e.innerHTML=Y(a),e.querySelector('[data-action="retry"]').onclick=Ae;return}const i=s.filter(a=>a.can_decide).length,l=t.members.filter(a=>a.today).length;e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">My Team</h1>
      <p class="${n.hint}">Sick leave requests from your team come to you for approval. Other leave types are approved by HR.</p>
    </div>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="${n.card} p-5"><span class="${n.dt}">Team Members</span><p class="font-headline text-headline-lg tabular-nums">${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Checked In Today</span><p class="font-headline text-headline-lg tabular-nums">${l} / ${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Awaiting Your Approval</span><p class="font-headline text-headline-lg tabular-nums ${i?"text-on-warning-container":""}">${i}</p></div>
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-headline text-headline-sm text-light-on-surface">Team Leave Requests</h2>
        <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
          ${["pending","approved","declined","all"].map(a=>`<button type="button" data-filter="${a}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${a===we?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${a}</button>`).join("")}
        </div>
      </div>
      ${s.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
          <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${s.map(a=>`<tr class="align-top">
            <td class="${n.td}"><div class="flex items-center gap-2.5">${K(a.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${r(a.user?.name)} (${r(a.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${r(a.reason)}">${r(a.reason)}</p></div></div></td>
            <td class="${n.td}">${r(a.leave_type.name)}</td>
            <td class="${n.tdMono}">${r(Ma(a))}</td>
            <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${r(a.policy_check||"—")}${a.has_document?`<button type="button" data-doc="${a.id}" data-name="${r(a.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Medical document</button>`:""}</td>
            <td class="px-4 py-3.5">${He(a.status)}${a.decision_note?`<p class="${n.hint} mt-1">${r(a.decision_note)}</p>`:""}</td>
            <td class="px-4 py-3.5 text-right">${Dt(a)}</td>
          </tr>`).join("")}
        </tbody></table></div>`:N("inbox",`No ${we==="all"?"":we} team leave requests`)}
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">Today's Team Attendance</h2></div>
      ${t.members.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Member</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th}">Late Points</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${t.members.map(a=>`<tr>
            <td class="${n.td}"><div class="flex items-center gap-2.5">${K(a,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${r(a.name)} (${r(a.employee_code)})</p><p class="${n.hint}">${r(a.designation||"")}</p></div></div></td>
            <td class="${n.tdMono}">${a.today?r(j(a.today.check_in_at)):"—"}</td>
            <td class="${n.tdMono}">${a.today?.check_out_at?r(j(a.today.check_out_at)):"—"}</td>
            <td class="px-4 py-3.5">${a.today?je(a.today):E("Not checked in","neutral")}</td>
            <td class="px-4 py-3.5">${a.late_streak?E(`${a.late_streak} / 5 late points`,a.late_streak>=3?"error":"warning"):E("On track","success")}</td>
          </tr>`).join("")}
        </tbody></table></div>`:N("group_off","No team members","HR assigns team members by setting you as their Reporting Line Manager.")}
    </section>`,_(e,"click","[data-filter]",(a,o)=>{we=o.dataset.filter,Ae()}),Tt(e,Ae)}const Mt=document.getElementById("app");let ze=!1,Ie=null;const be=(e,t="#/company")=>s=>ie()?e(s):W(t);O("company",()=>fe());O("events/new",be(()=>Ye()));O("events/:id/edit",be(e=>Ye(e.id)));O("employees",be(()=>fa(),"#/profile"));O("employees/new",be(()=>Ve()));O("employees/:id",be(e=>ga(e.id),"#/profile"));O("employees/:id/edit",be(e=>Ve(e.id)));O("profile",e=>ie()?W(`#/employees/${T.user.id}`):ha());O("attendance",()=>he());O("leave",()=>ne());O("leave/request",()=>Z()?W("#/leave"):At());O("settings",e=>Z()?ke():W("#/company"));O("team",e=>ft()?Ae():W("#/company"));ia(()=>W("#/company"));window.addEventListener("hashchange",()=>{T.user&&Ge()});async function qt(e){T.user=e,zt();try{await V()}catch{T.lookups=null}Qt(Mt),ze=!0,at(),clearInterval(Ie),Ie=setInterval(at,6e4),!location.hash||location.hash==="#/"||location.hash==="#/login"?location.hash="#/company":Ge()}function Ze(e){T.user=null,T.lookups=null,ze=!1,clearInterval(Ie),oa(Mt,{message:e,onSuccess:t=>qt(t)})}window.addEventListener("sapphire:logout",()=>Ze());window.addEventListener("sapphire:user-updated",()=>{ze&&$t()});Ct(()=>{T.user&&(y("Your session has expired. Please sign in again.","error"),Ze())});window.addEventListener("dragover",e=>e.preventDefault());window.addEventListener("drop",e=>{e.target.closest("[data-dropzone]")||e.preventDefault()});(async function(){try{if(await Ut()){const t=await L("/auth/me");await qt(t.user);return}}catch{}Ze()})();
