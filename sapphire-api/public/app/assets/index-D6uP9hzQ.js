(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))o(r);new MutationObserver(r=>{for(const a of r)if(a.type==="childList")for(const i of a.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function s(r){const a={};return r.integrity&&(a.integrity=r.integrity),r.referrerPolicy&&(a.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?a.credentials="include":r.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function o(r){if(r.ep)return;r.ep=!0;const a=s(r);fetch(r.href,a)}})();async function Vt(e,t={},s){return window.__TAURI_INTERNALS__.invoke(e,t,s)}const Ze=typeof window<"u"&&!!window.__TAURI_INTERNALS__,wt="/api/v1";class zt extends Error{constructor({status:t=0,message:s="Something went wrong.",errors:o=null}={}){super(s),this.status=t,this.errors=o}get messages(){if(this.errors&&typeof this.errors=="object"){const t=Object.entries(this.errors).filter(([s])=>s!=="detail").flatMap(([,s])=>s).filter(Boolean);if(t.length)return t}return[this.message]}}const _t=new Set,Kt=e=>_t.add(e);function St(){const e=document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);return e?decodeURIComponent(e[1]):""}async function Zt(){St()||await fetch("/sanctum/csrf-cookie",{credentials:"same-origin"})}async function de(e,t,s=null,o=null,{raw:r=!1}={}){const a=new URL(wt+t,location.origin);o&&Object.entries(o).forEach(([u,d])=>{d!==""&&d!=null&&a.searchParams.set(u,d)}),e!=="GET"&&await Zt();let i;try{i=await fetch(a,{method:e,credentials:"same-origin",headers:{Accept:"application/json",...s?{"Content-Type":"application/json"}:{},...e!=="GET"?{"X-XSRF-TOKEN":St()}:{}},body:s&&e!=="GET"?JSON.stringify(s):void 0})}catch(u){throw{status:0,message:"Cannot reach the Sapphire API. Check your internet connection and try again.",errors:{detail:[String(u)]}}}if(r&&i.ok)return i;const c=await i.json().catch(()=>({}));if(i.ok)return c;throw i.status===419?{status:401,message:"Your session has expired. Please sign in again."}:{status:i.status,message:c.message||`Request failed (${i.status}).`,errors:c.errors||null}}function ct(e,t){const s=document.createElement("a");return s.href=URL.createObjectURL(e),s.download=t,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),t}const Jt={api_request:({method:e,path:t,body:s,query:o})=>de(e,t,s,o),public_request:({method:e,path:t,body:s})=>de(e,t,s),login:({login:e,password:t})=>de("POST","/auth/login",{login:e,password:t,session:!0}),logout:()=>de("POST","/auth/logout").catch(()=>null),has_session:async()=>{try{return await de("GET","/auth/me"),!0}catch{return!1}},get_config:()=>({api_base_url:location.origin+wt}),test_connection:()=>de("GET","/health"),download_file:async({path:e,suggestedName:t})=>ct(await(await de("GET",e,null,null,{raw:!0})).blob(),t),save_text_file:({content:e,suggestedName:t})=>ct(new Blob([e],{type:"text/plain;charset=utf-8"}),t),show_notification:({title:e,body:t,link:s,icon:o})=>{if(!("Notification"in window)||Notification.permission!=="granted")return;const r=new Notification(e,{body:t,icon:o,tag:`sapphire-${e}-${t}`.slice(0,120)});r.onclick=()=>{window.focus(),s&&(location.hash=s),r.close()}}};async function Z(e,t={}){try{return Ze?await Vt(e,t):await Jt[e](t)}catch(s){const o=new zt(typeof s=="object"&&s?s:{message:String(s)});throw o.status===401&&e!=="login"&&e!=="has_session"&&_t.forEach(r=>r(o)),o}}const Ae=(e,t,s=null,o=null)=>{const r=o?Object.fromEntries(Object.entries(o).filter(([,a])=>a!=null).map(([a,i])=>[a,String(i)])):null;return Z("api_request",{method:e,path:t,body:s,query:r})},T=(e,t)=>Ae("GET",e,null,t),R=(e,t={})=>Ae("POST",e,t),X=(e,t={})=>Ae("PUT",e,t),Qt=(e,t={})=>Ae("PATCH",e,t),he=e=>Ae("DELETE",e),Oe=(e,t={})=>Z("public_request",{method:"POST",path:e,body:t}),Xt=e=>Z("public_request",{method:"GET",path:e,body:null}),ea=(e,t)=>Z("login",{login:e,password:t}),ta=()=>Z("logout"),aa=()=>Z("has_session"),dt=()=>Z("get_config"),na=()=>Z("test_connection"),sa=e=>Z("set_api_base_url",{url:e}),oa=(e,t)=>Z("download_file",{path:e,suggestedName:t}),kt=(e,t)=>Z("save_text_file",{content:e,suggestedName:t}),Be=(e,t,s,o)=>Z("show_notification",{title:e,body:t,link:s,icon:o}),L={user:null,lookups:null,unread:0},Je={superadmin:"Super Admin",hr_manager:"HR Manager",team_lead:"Team Lead",employee:"Employee"},ia={superadmin:"primary",hr_manager:"info",team_lead:"warning",employee:"success"},qe=()=>L.user?.role||"employee",We=(e=qe())=>Je[e]||e,Y=()=>qe()==="superadmin",ra=()=>qe()==="hr_manager",Lt=()=>qe()==="team_lead",la=()=>Y()||ra(),le=la;function ca(){try{localStorage.removeItem("sapphire.mode")}catch{}}const Et="/app/assets/logo-wide-R8d_lyAz.png",n={card:"bg-light-surface-container-lowest border border-light-outline-variant rounded-md",btnPrimary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-lg hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnPrimarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-md hover:bg-light-primary transition-colors duration-state-change disabled:opacity-60 disabled:cursor-not-allowed",btnSecondary:"inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnSecondarySm:"inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60",btnDangerSm:"inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-error font-label text-label-sm hover:bg-light-error-container transition-colors duration-state-change",btnIcon:"inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change",input:"w-full px-3.5 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",inputMono:"w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary-container focus:ring-1 focus:ring-light-primary-container",label:"font-label text-label-md text-light-on-surface",hint:"font-body text-body-sm text-light-on-surface-variant",sectionHead:"flex items-center gap-2 pb-3 border-b border-light-outline-variant",th:"px-4 py-3 text-light-on-surface-variant font-label text-label-md whitespace-nowrap",td:"px-4 py-3.5 font-body text-body-md text-light-on-surface",tdMono:"px-4 py-3.5 font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap",dt:"font-label text-label-sm text-light-on-surface-variant uppercase"},pt={success:"bg-success-container text-on-success-container",warning:"bg-warning-container text-on-warning-container",info:"bg-info-container text-on-info-container",error:"bg-light-error-container text-light-on-error-container",neutral:"bg-light-surface-container text-light-on-surface-variant",primary:"bg-light-primary-container text-light-on-primary-container"};function l(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}const p=(e,t="text-[20px]")=>`<span class="material-symbols-outlined ${t}" aria-hidden="true">${l(e)}</span>`,A=(e,t="neutral",s="")=>`<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${pt[t]||pt.neutral} font-label text-label-sm whitespace-nowrap ${s}">${l(e)}</span>`;function te(e,t="w-9 h-9",s="text-label-md"){const o=e?.name||"?";if(e?.avatar_url)return`<img src="${l(e.avatar_url)}" alt="${l(o)}" class="${t} rounded-full object-cover border border-light-outline-variant shrink-0">`;const r=o.split(/\s+/).filter(Boolean).slice(0,2).map(a=>a[0].toUpperCase()).join("");return`<span class="${t} rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant inline-flex items-center justify-center font-label ${s} shrink-0" aria-label="${l(o)}">${l(r)}</span>`}const Qe=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],ne=e=>String(e).padStart(2,"0");function se(e){if(!e)return null;if(e instanceof Date)return e;if(/^\d{4}-\d{2}-\d{2}$/.test(e)){const[s,o,r]=e.split("-").map(Number);return new Date(s,o-1,r)}const t=new Date(e);return Number.isNaN(t.getTime())?null:t}const oe=e=>{const t=se(e);return t?`${ne(t.getDate())}/${ne(t.getMonth()+1)}/${t.getFullYear()}`:"—"},ae=e=>{const t=se(e);return t?`${ne(t.getDate())} ${Qe[t.getMonth()]} ${t.getFullYear()}`:"—"},Dt=e=>{const t=se(e);return t?`${ne(t.getDate())} ${Qe[t.getMonth()]}`:"—"},Tt=e=>{const t=se(e);return t?Qe[t.getMonth()]:""},At=e=>{const t=se(e);return t?ne(t.getDate()):""};function C(e){if(!e)return"—";let t,s;if(/^\d{2}:\d{2}/.test(e))[t,s]=e.split(":").map(Number);else{const r=se(e);if(!r)return"—";t=r.getHours(),s=r.getMinutes()}const o=t>=12?"PM":"AM";return`${ne((t+11)%12+1)}:${ne(s)} ${o}`}const me=e=>e==null||e===""?"—":`PKR ${Number(e).toLocaleString("en-US",{maximumFractionDigits:0})}`,D=e=>`${Number(e).toLocaleString("en-US",{maximumFractionDigits:1})}`,Pe=(e,t)=>e==null||t==null?"—":`${Math.abs(e).toFixed(4)}° ${e>=0?"N":"S"}, ${Math.abs(t).toFixed(4)}° ${t>=0?"E":"W"}`,V=()=>{const e=new Date;return`${e.getFullYear()}-${ne(e.getMonth()+1)}-${ne(e.getDate())}`};function da(e){const t=se(e);if(!t)return"";const s=new Date;let o=s.getFullYear()-t.getFullYear(),r=s.getMonth()-t.getMonth(),a=s.getDate()-t.getDate();return a<0&&(r-=1,a+=new Date(s.getFullYear(),s.getMonth(),0).getDate()),r<0&&(o-=1,r+=12),`${o} yr, ${r} mo, ${a} d`}function _(e,t,s,o){e.addEventListener(t,r=>{const a=r.target.closest(s);a&&e.contains(a)&&o(r,a)})}function N(e){const t={};for(const s of e.elements)if(!(!s.name||s.disabled))if(s.type==="checkbox")t[s.name]=s.checked;else{if(s.type==="file")continue;t[s.name]=s.value.trim()===""?null:s.value.trim()}return t}function ge(e,t){for(const s of e.elements){if(!s.name||!(s.name in t))continue;const o=t[s.name];s.type==="checkbox"?s.checked=!!o:s.value=o??""}}function j(e,t){e.querySelectorAll("[data-error-for]").forEach(r=>r.remove()),e.querySelectorAll(".ring-light-error").forEach(r=>r.classList.remove("ring-1","ring-light-error","border-light-error"));const s=t?.errors||{};let o=[];for(const[r,a]of Object.entries(s)){if(r==="detail")continue;const i=r.split(".")[0],c=e.querySelector(`[name="${CSS.escape(i)}"]`);c?(c.classList.add("ring-1","ring-light-error","border-light-error"),c.insertAdjacentHTML("afterend",`<span data-error-for="${l(i)}" class="font-body text-body-sm text-light-error">${l([].concat(a)[0])}</span>`)):o=o.concat(a)}Object.keys(s).filter(r=>r!=="detail").length||(o=[t?.message||"Something went wrong."]),o.length&&w(o.join(" · "),"error",6e3),e.querySelector(".ring-light-error")?.focus()}async function M(e,t){if(!e)return t();const s=e.innerHTML;e.disabled=!0,e.innerHTML=`${p("progress_activity","text-[18px] spin")}<span>Working…</span>`;try{return await t()}finally{e.disabled=!1,e.innerHTML=s}}function w(e,t="success",s=3800){const o=document.getElementById("toasts"),r={success:"bg-light-inverse-surface text-light-inverse-on-surface",error:"bg-light-error text-light-on-error",info:"bg-light-inverse-surface text-light-inverse-on-surface"}[t],a={success:"check_circle",error:"error",info:"info"}[t],i=document.createElement("div");i.setAttribute("role",t==="error"?"alert":"status"),i.className=`pointer-events-auto fade-in max-w-md flex items-start gap-2.5 px-4 py-3 rounded-DEFAULT shadow-lg ${r} font-body text-body-md`,i.innerHTML=`${p(a,"text-[20px] shrink-0")}<span>${l(e)}</span>`,o.appendChild(i),setTimeout(()=>{i.style.opacity="0",i.style.transition="opacity 150ms",setTimeout(()=>i.remove(),160)},s)}function H({title:e,subtitle:t="",body:s="",width:o="max-w-2xl",onMount:r}={}){const a=document.createElement("div");a.className="fixed inset-0 z-[60] bg-light-on-surface/40 flex items-center justify-center p-3 sm:p-4",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.innerHTML=`
    <div class="fade-in bg-light-surface-container-lowest border border-light-outline-variant rounded-md ${o} w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 flex flex-col gap-5">
      <div class="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div>
          <h2 class="font-headline text-headline-md text-light-on-surface">${l(e)}</h2>
          ${t?`<p class="font-body text-body-sm text-light-on-surface-variant">${l(t)}</p>`:""}
        </div>
        <button type="button" data-close aria-label="Close" class="${n.btnIcon}">${p("close")}</button>
      </div>
      <div data-body>${s}</div>
    </div>`;const i=()=>{a.remove(),document.removeEventListener("keydown",c)},c=d=>{d.key==="Escape"&&i()};a.addEventListener("click",d=>{(d.target===a||d.target.closest("[data-close]"))&&i()}),document.addEventListener("keydown",c),document.body.appendChild(a);const u={el:a,body:a.querySelector("[data-body]"),close:i};return r?.(u),a.querySelector("input, select, textarea")?.focus(),u}function ie({title:e="Are you sure?",message:t="",confirmText:s="Confirm",danger:o=!1}={}){return new Promise(r=>{let a=!1;H({title:e,width:"max-w-md",body:`<p class="font-body text-body-md text-light-on-surface-variant">${l(t)}</p>
        <div class="flex justify-end gap-3 pt-5">
          <button type="button" data-no class="${n.btnSecondarySm}">Cancel</button>
          <button type="button" data-yes class="${o?"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90":n.btnPrimarySm}">${l(s)}</button>
        </div>`,onMount:({el:c,close:u})=>{c.querySelector("[data-yes]").addEventListener("click",()=>{a=!0,u(),r(!0)}),c.querySelector("[data-no]").addEventListener("click",()=>{u()}),new MutationObserver((d,h)=>{c.isConnected||(h.disconnect(),a||r(!1))}).observe(document.body,{childList:!0})}}).el.querySelector("[data-yes]").focus()})}function f(e,t,{hint:s="",required:o=!1,span:r=""}={}){return`<label class="flex flex-col gap-1.5 ${r}">
    <span class="${n.label}">${l(e)}${o?' <span class="text-light-error">*</span>':""}</span>
    ${t}
    ${s?`<span class="${n.hint}">${l(s)}</span>`:""}
  </label>`}const x=(e,{type:t="text",value:s="",placeholder:o="",attrs:r="",mono:a=!1}={})=>`<input name="${l(e)}" type="${l(t)}" value="${l(s)}" placeholder="${l(o)}" class="${a?n.inputMono:n.input}" ${r}>`,P=(e,t,s="",o="")=>`<select name="${l(e)}" class="${n.input}" ${o}>${t.map(r=>{const[a,i]=Array.isArray(r)?r:[r.value??r.id,r.label??r.name];return`<option value="${l(a??"")}" ${String(a??"")===String(s??"")?"selected":""}>${l(i)}</option>`}).join("")}</select>`,ye=(e,{value:t="",rows:s=3,placeholder:o=""}={})=>`<textarea name="${l(e)}" rows="${s}" placeholder="${l(o)}" class="${n.input}">${l(t)}</textarea>`,O=(e="Loading…")=>`<div class="flex items-center justify-center gap-2 py-16 text-light-on-surface-variant font-body text-body-md">${p("progress_activity","text-[22px] spin")}${l(e)}</div>`,U=(e,t,s="")=>`<div class="flex flex-col items-center justify-center text-center gap-2 py-10 px-6">
  <span class="w-12 h-12 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p(e,"text-[24px]")}</span>
  <p class="font-title text-title-sm text-light-on-surface">${l(t)}</p>
  ${s?`<p class="${n.hint} max-w-sm">${l(s)}</p>`:""}</div>`,z=e=>`<div class="${n.card} p-6 flex items-start gap-3">
  <span class="text-light-error">${p("cloud_off","text-[24px]")}</span>
  <div><p class="font-title text-title-sm text-light-on-surface">Could not load this page</p>
  <p class="${n.hint}">${l(e?.message||e)}</p>
  <button type="button" data-action="retry" class="${n.btnSecondarySm} mt-3">${p("refresh","text-[18px]")}Try again</button></div></div>`;function Xe(e,t){return new Promise((s,o)=>{if(t&&e.size>t){o(new Error(`File is larger than ${Math.round(t/1048576)} MB.`));return}const r=new FileReader;r.onload=()=>s({name:e.name,data:String(r.result).split(",")[1]||""}),r.onerror=()=>o(new Error("Could not read the file.")),r.readAsDataURL(e)})}function Ge(e){const t={pending:["Pending","warning"],approved:["Approved","success"],declined:["Declined","error"],cancelled:["Cancelled","neutral"]},[s,o]=t[e]||[e,"neutral"];return A(s,o,"text-label-md")}function Ne(e){if(!e)return A("Not checked in","neutral");const t=e.check_in_distance_m;switch(e.status){case"on_time":return A((t!=null?`On Time · Verified (${t}m)`:"On Time · Verified")+(e.early_leave?" · Left early":""),e.early_leave?"warning":"success");case"late":return A(`Late (+${e.late_minutes}m)${e.early_leave?" · Left early":""}`,e.early_leave?"error":"warning");case"outside":return A(t!=null?`Outside Geofence (${t}m)`:"Outside Geofence","error");case"remote":return A("Remote / Work From Home","info");default:return A(e.status,"neutral")}}const qt=e=>({all_hands:"info",training:"warning",holiday:"error",offsite:"success"})[e]||"neutral",Te="/app/assets/mark-DBRmCB_N.png",jt={events:"#/company",leave:"#/leave",profile:"#/profile",team:"#/team",attendance:"#/attendance",registrations:"#/registrations",employees:"#/employees"},Mt=()=>`sapphire.notif.seen.${L.user?.id}`,pa=()=>{try{return Number(localStorage.getItem(Mt()))||0}catch{return 0}},ua=e=>{try{localStorage.setItem(Mt(),String(e))}catch{}};let He=!1;async function ma(e){if(!L.user||!e||He)return;const t=pa();if(!(e<=t)){He=!0;try{const s=!t,{notifications:o}=await T("/notifications"),r=o.filter(a=>a.id>t&&!a.read&&(!s||Date.now()-Date.parse(a.created_at)<900*1e3)).reverse();if(ua(e),!r.length)return;if(r.length>3){await Be(`${r.length} new notifications`,r.slice(-3).map(a=>a.title).join(" · "),"#/company",Te);return}for(const a of r)await Be(a.title,a.body||"",jt[a.link]||"#/company",Te)}catch{}finally{He=!1}}}function fa(){if(Ze||!("Notification"in window)||Notification.permission!=="default")return;try{if(localStorage.getItem("sapphire.notif.prompt")==="later")return}catch{}if(document.getElementById("notif-offer"))return;const e=document.createElement("div");e.id="notif-offer",e.setAttribute("role","dialog"),e.className="fixed z-[55] bottom-4 right-4 left-4 sm:left-auto sm:w-96 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-4 flex gap-3 fade-in",e.innerHTML=`
    <span class="w-10 h-10 rounded-full bg-info-container text-light-primary-container flex items-center justify-center shrink-0">${p("notifications_active","text-[22px]")}</span>
    <div class="flex flex-col gap-2 min-w-0">
      <p class="font-title text-title-sm text-light-on-surface">Turn on pop-up notifications?</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">See leave requests, approvals and other updates even when this tab is in the background.</p>
      <div class="flex gap-2 pt-1">
        <button type="button" data-yes class="${n.btnPrimarySm}">${p("notifications","text-[18px]")}Turn on</button>
        <button type="button" data-no class="${n.btnSecondarySm}">Not now</button>
      </div>
    </div>`,document.body.appendChild(e),e.querySelector("[data-yes]").addEventListener("click",async()=>{e.remove();try{await Notification.requestPermission()==="granted"&&Be("Notifications are on","You will get a pop-up for new leave requests and decisions.","#/company",Te)}catch{}}),e.querySelector("[data-no]").addEventListener("click",()=>{e.remove();try{localStorage.setItem("sapphire.notif.prompt","later")}catch{}})}function ha(){document.getElementById("notif-offer")?.remove()}const ga=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company","events"]},{href:"#/employees",icon:"badge",label:"Employees & Profiles",match:["employees"]},{href:"#/registrations",icon:"how_to_reg",label:"Registrations",match:["registrations"],badge:"registrations"},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Attendance",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"Leave & Policies",match:["leave"]}],ya=[{href:"#/company",icon:"apartment",label:"Company & Events",match:["company"]},{href:"#/profile",icon:"badge",label:"My Profile",match:["profile"]},{href:"#/attendance",icon:"my_location",label:"Geo-Fence Check-In",match:["attendance"]},{href:"#/leave",icon:"event_available",label:"My Leave",match:["leave"]}];let Ye=!1,q={},ut=!1;function ba(e){const t=document.createElement("div");if(t.className="h-full",e.replaceChildren(t),t.innerHTML=`
  <div class="h-full flex bg-light-surface text-light-on-surface">
    <div id="sidebar-backdrop" class="fixed inset-0 z-40 bg-light-on-surface/40 hidden lg:hidden" aria-hidden="true"></div>
    <aside id="app-sidebar" class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] -translate-x-full lg:translate-x-0 lg:static lg:z-auto lg:w-64 shrink-0 h-full bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transition-[transform,width] duration-state-change">
      <div class="min-h-0 flex flex-col">
        <div class="h-20 px-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
          <img id="sidebar-logo" src="${Et}" alt="Sapphire Technologies" class="h-10 w-auto object-contain">
          <img id="sidebar-mark" src="${Te}" alt="Sapphire" class="hidden w-8 h-8 object-contain">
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
  </div>`,q={app:t,sidebar:t.querySelector("#app-sidebar"),nav:t.querySelector("#app-nav"),main:t.querySelector("#app-main"),scroll:t.querySelector("#main-scroll"),title:t.querySelector("#page-title"),badge:t.querySelector("#role-badge"),userMenu:t.querySelector("#user-menu"),notifPanel:t.querySelector("#notif-panel")},_(t,"click",'[data-action="toggle-sidebar"]',$a),_(t,"click",'[data-action="open-drawer"]',()=>fe(!0)),_(t,"click",'[data-action="close-drawer"]',()=>fe(!1)),_(t,"click","#sidebar-backdrop",()=>fe(!1)),_(t,"click","#app-nav a",()=>fe(!1)),_(t,"click",'[data-action="help"]',_a),_(t,"click",'[data-action="notifications"]',wa),_(t,"click",'[data-action="user-menu"]',()=>{q.notifPanel.classList.add("hidden"),q.userMenu.classList.toggle("hidden")}),!ut)ut=!0;else return s();return document.addEventListener("click",o=>{o.target.closest('#user-menu, [data-action="user-menu"]')||q.userMenu?.classList.add("hidden"),o.target.closest('#notif-panel, [data-action="notifications"]')||q.notifPanel?.classList.add("hidden")}),s();function s(){return xa(t),Pt(),q}}function xa(e){_(e,"click",'[data-action="change-password"]',()=>{q.userMenu.classList.add("hidden"),Sa()}),_(e,"click",'[data-action="logout"]',async()=>{q.userMenu.classList.add("hidden"),await ta().catch(()=>{}),window.dispatchEvent(new CustomEvent("sapphire:logout"))})}function Pt(){const e=L.user,t=le(),s={superadmin:"bg-light-primary-container text-light-on-primary-container",hr_manager:"bg-info-container text-on-info-container",team_lead:"bg-warning-container text-on-warning-container",employee:"bg-success-container text-on-success-container"}[qe()];q.nav.innerHTML=va(),document.getElementById("sidebar-avatar").innerHTML=te(e,"w-9 h-9"),document.getElementById("sidebar-user-name").textContent=e.name,document.getElementById("sidebar-user-role").textContent=`ID: ${e.employee_code} · ${We()}`,q.badge.textContent=`Role: ${We()}`,q.badge.className=`hidden sm:inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${s}`,q.userMenu.innerHTML=`
    <div class="px-3 py-2 border-b border-light-outline-variant mb-1">
      <p class="font-title text-title-sm text-light-on-surface truncate">${l(e.name)}</p>
      <p class="font-body text-body-sm text-light-on-surface-variant truncate">${l(e.email)}</p>
    </div>
    <a href="${t?`#/employees/${e.id}`:"#/profile"}" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface">${p("person","text-[18px]")}My profile</a>
    <button type="button" data-action="change-password" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-surface-container-low font-label text-label-md text-light-on-surface text-left">${p("lock_reset","text-[18px]")}Change password</button>
    <button type="button" data-action="logout" class="flex items-center gap-2.5 px-3 py-2 rounded-DEFAULT hover:bg-light-error-container font-label text-label-md text-light-error text-left">${p("logout","text-[18px]")}Sign out</button>`,et(),Ct(),tt(L.unread),at(L.pendingRegistrations)}function va(){const e=le()?ga:ya,t=o=>`
    <a href="${o.href}" data-match="${o.match.join(",")}" title="${l(o.label)}" class="sidebar-nav-link flex items-center gap-3 px-3 py-2.5 rounded-DEFAULT text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change">
      ${p(o.icon,"text-[20px] shrink-0")}<span class="sidebar-label flex-1">${l(o.label)}</span>
      ${o.badge?`<span data-nav-badge="${o.badge}" class="hidden min-w-[20px] px-1.5 py-0.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm text-center tabular-nums"></span>`:""}
    </a>`;let s=e.map(t).join("");return Lt()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">My Team</span>
      ${t({href:"#/team",icon:"groups",label:"Team & Approvals",match:["team"]})}
    </div>`),Y()&&(s+=`<div class="mt-4 pt-4 border-t border-light-outline-variant flex flex-col gap-1">
      <span class="sidebar-label px-3 pb-1 font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">Admin Controls</span>
      ${t({href:"#/settings",icon:"admin_panel_settings",label:"RBAC & Policies",match:["settings"]})}
    </div>`),s}function Ct(){const e=location.hash.replace(/^#\//,"").split("/")[0]||"company";q.nav?.querySelectorAll(".sidebar-nav-link").forEach(t=>{const s=t.dataset.match.split(",").includes(e);t.toggleAttribute("aria-current",s),t.classList.toggle("bg-light-primary-container",s),t.classList.toggle("text-light-on-primary-container",s),t.classList.toggle("text-light-on-surface-variant",!s),t.classList.toggle("hover:bg-light-surface-container-low",!s),t.classList.toggle("hover:text-light-on-surface",!s)})}const Rt=()=>window.matchMedia("(min-width: 1024px)").matches;function fe(e){if(!q.sidebar?.isConnected)return;const t=e&&!Rt();q.sidebar.classList.toggle("-translate-x-full",!t),q.sidebar.classList.toggle("translate-x-0",t),q.sidebar.classList.toggle("shadow-2xl",t),document.getElementById("sidebar-backdrop")?.classList.toggle("hidden",!t),q.app.querySelector('[data-action="open-drawer"]')?.setAttribute("aria-expanded",String(t)),t&&q.sidebar.querySelector("a, button")?.focus()}window.addEventListener("keydown",e=>{e.key==="Escape"&&fe(!1)});window.addEventListener("hashchange",()=>fe(!1));window.matchMedia("(min-width: 1024px)").addEventListener("change",()=>{fe(!1),et()});function $a(){Ye=!Ye,et()}function et(){if(!q.sidebar?.isConnected)return;const e=Ye&&Rt();q.sidebar.classList.toggle("lg:w-20",e),q.sidebar.classList.toggle("lg:w-64",!e),document.getElementById("sidebar-logo").classList.toggle("hidden",e),document.getElementById("sidebar-toggle-icon").textContent=e?"menu":"menu_open",q.sidebar.querySelectorAll(".sidebar-label").forEach(t=>t.classList.toggle("hidden",e)),q.sidebar.querySelectorAll(".sidebar-nav-link, .sidebar-user-card").forEach(t=>t.classList.toggle("justify-center",e))}function ee(e){q.title.textContent=e,document.title=`${e} — Sapphire EMS`;const t=document.createElement("div");return t.className="flex flex-col gap-6 fade-in",q.main.replaceChildren(t),q.scroll.scrollTop=0,Ct(),t}function tt(e){L.unread=e||0;const t=document.getElementById("notif-dot");t&&(t.classList.toggle("hidden",!L.unread),t.textContent=L.unread>9?"9+":String(L.unread))}async function Ve(){try{const e=await T("/auth/me");tt(e.unread_notifications),at(e.pending_registrations),ma(e.latest_notification_id)}catch{}}function at(e){L.pendingRegistrations=e||0;const t=q.nav?.querySelector('[data-nav-badge="registrations"]');t&&(t.textContent=L.pendingRegistrations>99?"99+":String(L.pendingRegistrations),t.classList.toggle("hidden",!L.pendingRegistrations))}async function wa(){q.userMenu.classList.add("hidden");const e=q.notifPanel;if(!e.classList.contains("hidden")){e.classList.add("hidden");return}e.classList.remove("hidden"),e.innerHTML='<div class="p-4 text-light-on-surface-variant font-body text-body-sm">Loading…</div>';try{const{notifications:t}=await T("/notifications"),s=jt;e.innerHTML=`
      <div class="flex items-center justify-between px-4 py-3 border-b border-light-outline-variant">
        <span class="font-title text-title-sm">Notifications</span>
        <button type="button" data-action="read-all" class="font-label text-label-md text-light-primary-container hover:underline">Mark all as read</button>
      </div>
      <div class="max-h-96 overflow-y-auto divide-y divide-light-outline-variant">
        ${t.length?t.map(o=>`
          <a href="${s[o.link]||"#/company"}" class="flex gap-3 px-4 py-3 hover:bg-light-surface-container-low">
            <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${o.read?"bg-transparent":"bg-light-primary-container"}"></span>
            <span class="min-w-0">
              <span class="block font-title text-title-sm text-light-on-surface">${l(o.title)}</span>
              ${o.body?`<span class="block font-body text-body-sm text-light-on-surface-variant">${l(o.body)}</span>`:""}
              <span class="block font-mono text-mono-sm text-light-outline tabular-nums mt-0.5">${l(ae(o.created_at))}</span>
            </span>
          </a>`).join(""):`<p class="px-4 py-8 text-center font-body text-body-sm text-light-on-surface-variant">You're all caught up.</p>`}
      </div>`,e.querySelector('[data-action="read-all"]').addEventListener("click",async()=>{await R("/notifications/read-all"),tt(0),e.classList.add("hidden")}),e.querySelectorAll("a").forEach(o=>o.addEventListener("click",()=>e.classList.add("hidden")))}catch(t){e.innerHTML=`<div class="p-4 text-light-error font-body text-body-sm">${l(t.message)}</div>`}}function _a(){H({title:"Sapphire EMS help",subtitle:"Quick guide to the HR & employee management system.",width:"max-w-xl",body:`<ul class="flex flex-col gap-3 font-body text-body-md text-light-on-surface">
      <li class="flex gap-3">${p("my_location","text-[20px] text-light-primary-container")}<span><b>Geo-fenced check-in</b> uses your device location (Windows Settings → Privacy → Location must be on). The server verifies your distance from your assigned office.</span></li>
      <li class="flex gap-3">${p("event_available","text-[20px] text-light-primary-container")}<span><b>Leave requests</b> are checked against balance and document rules. Missed a day? Turn it into Annual Leave from Attendance → Missed days, within the same month. Sick leave goes to your Team Lead; other leave and Team Leads' leave go to HR.</span></li>
      <li class="flex gap-3">${p("schedule","text-[20px] text-light-primary-container")}<span><b>Punctuality:</b> late check-in = 1 point, late + early check-out = 2 points; 5 points in a row deduct 1 day of salary. Outside the office? Apply for Work From Home from the check-in screen.</span></li>
      <li class="flex gap-3">${p("apartment","text-[20px] text-light-primary-container")}<span><b>Events</b> — confirm RSVPs or save events to your calendar.</span></li>
      <li class="flex gap-3">${p("shield_lock","text-[20px] text-light-primary-container")}<span>Your session is held securely by the desktop app and ends when you sign out or close the app.</span></li>
    </ul>`})}function Sa(){H({title:"Change password",subtitle:"Use at least 8 characters with letters and numbers.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${f("Current password",x("current_password",{type:"password",attrs:'autocomplete="current-password"'}),{required:!0})}
      ${f("New password",x("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      ${f("Confirm new password",x("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Update password</button>
      </div></form>`,onMount:({el:e,close:t})=>{const s=e.querySelector("form");s.addEventListener("submit",async o=>{o.preventDefault(),await M(s.querySelector("[type=submit]"),async()=>{try{await X("/auth/password",N(s)),w("Password updated. Other sessions were signed out."),t()}catch(r){j(s,r)}})})}})}const Nt=[];let Ht=null;function B(e,t){const s=[],o=new RegExp("^"+e.replace(/\/:(\w+)/g,(r,a)=>(s.push(a),"/([^/]+)"))+"$");Nt.push({re:o,keys:s,handler:t})}const ka=e=>{Ht=e};function nt(){const e=location.hash.replace(/^#\/?/,"").split("?")[0];for(const t of Nt){const s=e.match(t.re);if(s){const o=Object.fromEntries(t.keys.map((r,a)=>[r,decodeURIComponent(s[a+1])]));return t.handler(o)}}return Ht?.()}const K=e=>{location.hash===e?nt():location.hash=e};async function G(){return L.lookups=await T("/lookups"),L.lookups}function La(e,{message:t,onSuccess:s}){document.title="Sign in — Sapphire EMS",e.innerHTML=`
  <div class="h-full overflow-y-auto grid grid-cols-1 lg:grid-cols-12 bg-light-surface">
    <section class="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-light-primary-container text-light-on-primary-container p-12 flex-col justify-between">
      <div class="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full border-2 border-dashed border-white/20"></div>
      <div class="absolute right-10 top-40 w-64 h-64 rounded-full border-2 border-dashed border-white/15"></div>
      <div class="absolute -left-20 -bottom-32 w-[30rem] h-[30rem] rounded-full bg-white/5"></div>
      <div class="relative flex items-center gap-3">
        <span class="w-11 h-11 rounded-md bg-white flex items-center justify-center p-1.5"><img src="${Te}" alt="" class="w-full h-full object-contain"></span>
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
        <img src="${Et}" alt="Sapphire Technologies" class="h-12 w-auto self-start mix-blend-multiply">
        <div>
          <h2 class="font-headline text-headline-lg text-light-on-surface">Sign in</h2>
          <p class="${n.hint} text-body-md">Use your work email or Login ID.</p>
        </div>
        
        <form id="login-form" class="${n.card} p-6 flex flex-col gap-4" novalidate>
          ${f("Work email or Login ID",x("login",{placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="username" autofocus'}),{required:!0})}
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
  </div>`;const o=e.querySelector("#login-form"),r=e.querySelector("#api-status");async function a(){r.innerHTML=`${p("progress_activity","text-[14px] spin")} Checking server…`;try{await na(),r.innerHTML='<span class="w-2 h-2 rounded-full bg-success"></span> API online'}catch(c){const u=c.errors?.detail?.[0]||c.message;r.innerHTML=`<span class="w-2 h-2 rounded-full bg-light-error shrink-0"></span> <span>API offline <button type="button" data-retry-api class="underline">retry</button><span class="block text-light-on-surface-variant break-all select-text max-w-sm">${l(u)}</span></span>`,r.querySelector("[data-retry-api]").addEventListener("click",a)}}a();const i=c=>{const u=(c.presets||[]).find(([,d])=>d===c.api_base_url);e.querySelector("#api-host").textContent=u?u[0].split(" (")[0]+" · "+new URL(c.api_base_url).host:new URL(c.api_base_url).host};dt().then(i).catch(()=>{}),e.querySelector('[data-action="server"]')?.addEventListener("click",async()=>{const c=await dt();Ta(c,u=>{i(u),a()})}),e.querySelector('[data-action="forgot"]').addEventListener("click",()=>Ea(o.elements.login.value.includes("@")?o.elements.login.value.trim():"")),e.querySelector('[data-action="register"]').addEventListener("click",()=>Da(c=>{o.elements.login.value=c,o.elements.password.focus()})),e.querySelector("[data-toggle-pw]").addEventListener("click",c=>{const u=o.elements.password;u.type=u.type==="password"?"text":"password",c.currentTarget.innerHTML=p(u.type==="password"?"visibility":"visibility_off","text-[18px]")}),o.addEventListener("submit",async c=>{c.preventDefault();const u=o.elements.login.value.trim(),d=o.elements.password.value;if(!u||!d){j(o,{errors:{...u?{}:{login:["Enter your email or Login ID."]},...d?{}:{password:["Enter your password."]}}});return}await M(o.querySelector("[type=submit]"),async()=>{try{const h=await ea(u,d);o.elements.password.value="",s(h.user)}catch(h){j(o,h)}})})}function Ea(e=""){H({title:"Reset your password",subtitle:"We will email you a 6-digit code.",width:"max-w-md",body:`<form data-step="1" class="flex flex-col gap-4" novalidate>
        ${f("Work email",x("email",{type:"email",value:e,placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="email"'}),{required:!0})}
        <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("mail","text-[18px]")}Send code</button>
        </div>
      </form>
      <form data-step="2" class="hidden flex-col gap-4" novalidate>
        <p data-sent class="${n.hint}"></p>
        ${f("6-digit code",x("code",{placeholder:"123456",mono:!0,attrs:'inputmode="numeric" maxlength="6" autocomplete="one-time-code"'}),{required:!0})}
        ${f("New password",x("password",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0,hint:"At least 8 characters with letters and numbers."})}
        ${f("Confirm new password",x("password_confirmation",{type:"password",attrs:'autocomplete="new-password"'}),{required:!0})}
        <div class="flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-resend class="font-label text-label-md text-light-primary-container hover:underline">Send a new code</button>
          <button type="submit" class="${n.btnPrimarySm}">${p("lock_reset","text-[18px]")}Change password</button>
        </div>
      </form>`,onMount:({el:t,close:s})=>{const o=t.querySelector('[data-step="1"]'),r=t.querySelector('[data-step="2"]');let a="";const i=async c=>M(c,async()=>{try{const u=await Oe("/auth/forgot-password",{email:a});o.classList.add("hidden"),r.classList.remove("hidden"),r.classList.add("flex"),r.querySelector("[data-sent]").textContent=`${u.message} Check ${a}.`,r.elements.code.focus()}catch(u){j(o,u)}});o.addEventListener("submit",c=>{if(c.preventDefault(),a=o.elements.email.value.trim(),!a){j(o,{errors:{email:["Enter your work email."]}});return}i(o.querySelector("[type=submit]"))}),r.querySelector("[data-resend]").addEventListener("click",c=>i(c.currentTarget)),r.addEventListener("submit",async c=>{c.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const u=await Oe("/auth/reset-password",{email:a,...N(r)});w(u.message,"success",6e3),s()}catch(u){j(r,u)}})})}})}const mt=e=>String(e).padStart(2,"0"),Ce=e=>{const t=new Date;return t.setFullYear(t.getFullYear()-e),`${t.getFullYear()}-${mt(t.getMonth()+1)}-${mt(t.getDate())}`},Fe={name:e=>e?e.length<3?"Enter your full name (at least 3 letters).":e.length>120?"Name is too long (120 characters max).":/^\p{L}[\p{L}\s.'-]*$/u.test(e)?"":"Use letters only (spaces, dots, apostrophes and hyphens are fine).":"Enter your full name.",email:e=>e?e.length>191?"Email is too long.":/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)?"":"Enter a valid email address, e.g. name@sapphiretechnologies.us.":"Enter your work email.",phone:e=>{if(!e)return"Enter your phone number.";if(!/^\+?[0-9 ()-]+$/.test(e))return"Use digits only (you may start with + and use spaces or dashes).";const t=e.replace(/\D/g,"").length;return t<10||t>15?"Enter a valid phone number (10 to 15 digits).":""},department_id:e=>e?"":"Choose your department.",designation:e=>e?e.length>120?"Designation is too long (120 characters max).":/^[\p{L}\p{N}\s.,&()/'-]+$/u.test(e)?"":"Designation can only contain letters, numbers and simple punctuation.":"",cnic:e=>!e||/^\d{5}-?\d{7}-?\d$/.test(e)?"":"CNIC must be 13 digits, e.g. 35202-1234567-1.",date_of_birth:e=>e?Number.isNaN(Date.parse(e))?"Enter a valid date.":e>Ce(16)?"You must be at least 16 years old.":e<=Ce(80)?"Enter a real date of birth.":"":"",address:e=>e&&e.length>191?"Address is too long (191 characters max).":"",password:e=>e?e.length<8||!/\p{L}/u.test(e)||!/\d/.test(e)?"Use at least 8 characters with letters and numbers.":e.length>72?"Password is too long (72 characters max).":"":"Choose a password.",password_confirmation:(e,t)=>e?e!==t.elements.password.value?"The passwords do not match.":"":"Re-enter your password."};function ft(e,t,s){const o=e.elements[t];o&&(e.querySelector(`[data-error-for="${t}"]`)?.remove(),o.classList.toggle("ring-1",!!s),o.classList.toggle("ring-light-error",!!s),o.classList.toggle("border-light-error",!!s),o.setAttribute("aria-invalid",s?"true":"false"),s&&o.insertAdjacentHTML("afterend",`<span data-error-for="${l(t)}" role="alert" class="font-body text-body-sm text-light-error">${l(s)}</span>`))}function Da(e){H({title:"Register yourself",subtitle:"Send your details to HR. You can sign in once your registration is approved.",width:"max-w-2xl",body:`<div data-reg>${p("progress_activity","text-[22px] spin")}</div>`,onMount:async({el:t,close:s})=>{const o=t.querySelector("[data-reg]");let r=[];try{r=(await Xt("/auth/register")).departments}catch(m){o.innerHTML=`<p class="font-body text-body-md text-light-error">Could not reach the server: ${l(m.message)}</p>`;return}const a=(m,g,b)=>`<li data-pw="${b}" class="flex items-center gap-1.5 ${m?"text-success":"text-light-on-surface-variant"}">${p(m?"check_circle":"radio_button_unchecked","text-[16px]")}${g}</li>`;o.innerHTML=`<form class="flex flex-col gap-5" novalidate autocomplete="off">
        <div data-form-error class="hidden items-start gap-2 p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container font-body text-body-sm" role="alert"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${f("Full name",x("name",{placeholder:"e.g., Ayesha Tariq",attrs:'autocomplete="name" maxlength="120"'}),{required:!0})}
          ${f("Work email",x("email",{type:"email",placeholder:"name@sapphiretechnologies.us",attrs:'autocomplete="email" maxlength="191"'}),{required:!0,hint:"You will sign in with this email."})}
          ${f("Phone",x("phone",{type:"tel",placeholder:"+92 300 0000000",mono:!0,attrs:'autocomplete="tel" maxlength="20" inputmode="tel"'}),{required:!0})}
          ${f("Department",P("department_id",[["","Select department…"],...r.map(m=>[m.id,m.name])]),{required:!0})}
          ${f("Designation",x("designation",{placeholder:"e.g., Software Engineer",attrs:'maxlength="120"'}))}
          ${f("National ID (CNIC)",x("cnic",{placeholder:"35202-0000000-0",mono:!0,attrs:'inputmode="numeric" maxlength="15"'}))}
          ${f("Date of birth",x("date_of_birth",{type:"date",attrs:`max="${Ce(16)}" min="${Ce(80)}"`}))}
          ${f("Gender",P("gender",[["","Select…"],["male","Male"],["female","Female"],["other","Other"]]))}
          ${f("City & address",x("address",{placeholder:"Lahore, Pakistan",attrs:'autocomplete="street-address" maxlength="191"'}),{span:"sm:col-span-2"})}
          <div class="flex flex-col gap-1.5">
            ${f("Password",x("password",{type:"password",attrs:'autocomplete="new-password" maxlength="72"'}),{required:!0})}
            <ul data-pw-list class="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm">${a(!1,"8+ characters","len")}${a(!1,"A letter","letter")}${a(!1,"A number","digit")}</ul>
          </div>
          ${f("Confirm password",x("password_confirmation",{type:"password",attrs:'autocomplete="new-password" maxlength="72"'}),{required:!0})}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm} justify-center">${p("how_to_reg","text-[18px]")}Send for approval</button>
        </div>
      </form>`;const i=o.querySelector("form"),c=i.querySelector("[data-form-error]"),u=new Set,d=m=>String(i.elements[m].value??"").trim(),h=m=>{const g=Fe[m]?.(m.startsWith("password")?i.elements[m].value:d(m),i)||"";return ft(i,m,g),!g},y=()=>{const m=i.elements.password.value,g=i.querySelector("[data-pw-list]");g.innerHTML=a(m.length>=8,"8+ characters","len")+a(/\p{L}/u.test(m),"A letter","letter")+a(/\d/.test(m),"A number","digit")};i.elements.cnic.addEventListener("input",m=>{const g=m.target.value.replace(/\D/g,"").slice(0,13);m.target.value=[g.slice(0,5),g.slice(5,12),g.slice(12)].filter(Boolean).join("-")}),i.elements.phone.addEventListener("input",m=>{m.target.value=m.target.value.replace(/[^0-9+ ()-]/g,"")}),i.addEventListener("focusout",m=>{const g=m.target.name;Fe[g]&&(!u.has(g)&&!String(m.target.value).trim()&&g!=="department_id"||(u.add(g),h(g)))}),i.addEventListener("input",m=>{const g=m.target.name;c.classList.add("hidden"),g==="password"&&(y(),u.has("password_confirmation")&&h("password_confirmation")),u.has(g)&&h(g)}),i.addEventListener("change",m=>{const g=m.target.name;(m.target.tagName==="SELECT"||m.target.type==="date")&&(u.add(g),h(g))}),i.elements.name.focus(),i.addEventListener("submit",async m=>{m.preventDefault(),c.classList.add("hidden");let g=null;for(const k of Object.keys(Fe))u.add(k),!h(k)&&!g&&(g=i.elements[k]);if(g){g.focus(),g.scrollIntoView({block:"center",behavior:"smooth"});return}const b=N(i);b.password=i.elements.password.value,b.password_confirmation=i.elements.password_confirmation.value,await M(i.querySelector("[type=submit]"),async()=>{try{const k=await Oe("/auth/register",b),v=String(b.email).trim();o.innerHTML=`<div class="flex flex-col items-center text-center gap-3 py-4">
              <span class="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">${p("mark_email_read","text-[28px]")}</span>
              <h3 class="font-headline text-headline-sm text-light-on-surface">Registration sent</h3>
              <p class="font-body text-body-md text-light-on-surface-variant max-w-md">${l(k.message)}</p>
              <button type="button" data-done class="${n.btnPrimarySm} mt-2">${p("login","text-[18px]")}Back to sign in</button>
            </div>`,o.querySelector("[data-done]").addEventListener("click",()=>{s(),e(v)})}catch(k){const v=Object.entries(k.errors||{}).filter(([$])=>$!=="detail"&&i.elements[$]);if(v.forEach(([$,E])=>ft(i,$,[].concat(E)[0])),v.length)i.elements[v[0][0]].focus();else{const $=k.status>=500&&!/database/i.test(k.message)?"The server could not save your registration right now. Please try again in a few minutes, or contact HR.":k.message||"Something went wrong.";c.innerHTML=`${p("error","text-[18px] shrink-0")}<span>${l($)}</span>`,c.classList.remove("hidden"),c.classList.add("flex"),c.scrollIntoView({block:"nearest",behavior:"smooth"})}}})})}})}function Ta(e,t){const s=e.presets||[],o=s.some(([,a])=>a===e.api_base_url),r=(a,i,c,u)=>`
    <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
      <input type="radio" name="server" value="${l(a)}" ${u?"checked":""} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
      <span class="min-w-0"><span class="block font-title text-title-sm text-light-on-surface">${l(i)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant break-all">${l(c)}</span></span>
    </label>`;H({title:"Server settings",subtitle:"Choose which Sapphire API this app connects to. Saved on this PC.",width:"max-w-lg",body:`<form class="flex flex-col gap-3" novalidate>
      ${s.map(([a,i])=>r(i,a,i,i===e.api_base_url)).join("")}
      ${r("custom","Custom address","Another server, e.g. a staging site",!o)}
      <div data-custom class="${o?"hidden":""}">${f("API address",x("custom_url",{value:o?"":e.api_base_url,placeholder:"https://example.com/api/v1",mono:!0}),{hint:"Must end with /api/v1. Use https:// for internet servers."})}</div>
      <p class="${n.hint}">Switching server signs you out, so your session is never sent to a different server.</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save &amp; connect</button>
      </div></form>`,onMount:({el:a,close:i})=>{const c=a.querySelector("form");c.addEventListener("change",()=>{a.querySelector("[data-custom]").classList.toggle("hidden",c.elements.server.value!=="custom")}),c.addEventListener("submit",async u=>{u.preventDefault();const d=c.elements.server.value,h=d==="custom"?c.elements.custom_url.value.trim():d;if(!h){j(c,{errors:{custom_url:["Enter the API address."]}});return}await M(c.querySelector("[type=submit]"),async()=>{try{const y=await sa(h);i(),w("Server saved."),t(y)}catch(y){j(c,d==="custom"?{errors:{custom_url:[y.message]}}:y)}})})}})}let _e="upcoming";async function ve(){const e=le(),t=ee(e?"Company Profile & Events":"Company & Events");t.innerHTML=O();let s,o;try{[s,{events:o}]=await Promise.all([T("/company"),T("/events",{scope:_e})])}catch(u){t.innerHTML=z(u),t.querySelector('[data-action="retry"]').addEventListener("click",ve);return}const r=s.company,a=s.stats,i=r.cover_image_url?`<img src="${l(r.cover_image_url)}" alt="${l(r.name)} headquarters" class="absolute inset-0 w-full h-full object-cover">`:`<div class="absolute inset-0 bg-light-primary-container overflow-hidden">
        <div class="absolute -left-10 -top-10 w-72 h-72 rounded-full border-2 border-dashed border-white/25"></div>
        <div class="absolute left-24 top-16 w-56 h-56 rounded-full border-2 border-dashed border-white/20"></div>
        <div class="absolute right-6 bottom-6 w-40 h-40 rounded-full bg-white/10"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="w-20 h-20 rounded-md bg-white/95 text-light-primary-container flex items-center justify-center shadow-lg">${p("apartment","text-[40px]")}</span>
        </div>
      </div>`;t.innerHTML=`
    <section class="${n.card} overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div class="lg:col-span-5 relative min-h-[220px]">${i}</div>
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
            <h2 class="font-headline text-headline-md text-light-on-surface">${_e==="upcoming"?"Upcoming Events":"Past Events"}</h2>
            <p class="${n.hint}">Company-wide town halls, engineering sprints, and scheduled holidays.</p>
          </div>
          <div class="flex items-center gap-2">
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["upcoming","past"].map(u=>`<button type="button" data-scope="${u}" class="px-2.5 py-1 rounded-sm font-label text-label-md ${u===_e?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${u==="upcoming"?"Upcoming":"Past"}</button>`).join("")}
            </div>
            ${e?`<a href="#/events/new" class="${n.btnPrimarySm}">${p("add","text-[18px]")}<span>Create Event</span></a>`:""}
          </div>
        </div>
        <div class="flex flex-col gap-3" id="event-list">
          ${o.length?o.map(u=>Aa(u,e)).join(""):`<div class="${n.card}">${U("event",_e==="upcoming"?"No upcoming events":"No past events",e?"Create an event to share it with the team.":"New town halls and holidays will appear here.")}</div>`}
        </div>
      </section>
    </div>`;const c=Object.fromEntries(o.map(u=>[String(u.id),u]));_(t,"click","[data-scope]",(u,d)=>{_e=d.dataset.scope,ve()}),_(t,"click",'[data-action="edit-company"]',()=>ja(r)),_(t,"click","[data-rsvp]",async(u,d)=>{const h=c[d.dataset.rsvp];await M(d,async()=>{try{const y=h.my_rsvp?await he(`/events/${h.id}/rsvp`):await R(`/events/${h.id}/rsvp`);w(y.message),ve()}catch(y){w(y.message,"error")}})}),_(t,"click","[data-ics]",async(u,d)=>{const h=c[d.dataset.ics];try{await kt(qa(h,r.name),`${h.title.replace(/[^\w\- ]+/g,"").trim()||"event"}.ics`)&&w("Calendar file saved. Open it to add the event to Outlook / Google Calendar.")}catch(y){w(y.message,"error")}}),_(t,"click","[data-edit-event]",(u,d)=>K(`#/events/${d.dataset.editEvent}/edit`)),_(t,"click","[data-delete-event]",async(u,d)=>{const h=c[d.dataset.deleteEvent];if(await ie({title:"Delete event?",message:`“${h.title}” will be removed from everyone's calendar.${h.notify&&h.event_date>=new Date().toISOString().slice(0,10)?" Everyone who was invited will be told it is cancelled"+(h.send_email?" (in the app and by email).":" (in the app)."):""}`,confirmText:"Delete",danger:!0}))try{const y=await he(`/events/${h.id}`);w(y.message),ve()}catch(y){w(y.message,"error")}})}function Aa(e,t){const o=[e.start_time?`${C(e.start_time)}${e.end_time?` – ${C(e.end_time)}`:""}`:"Full Day",e.location&&e.category!=="holiday"?e.location:null,e.category==="holiday"?"Geo-fenced attendance paused per company holiday calendar":null,e.category!=="holiday"&&e.description?e.description:null].filter(Boolean).slice(0,3).join(" · "),r=se(e.event_date)<new Date(new Date().toDateString());let a="";return e.category==="holiday"?a=A("Paid Holiday","success","text-label-md px-3 py-1"):e.require_rsvp&&!r?a=e.my_rsvp?`<button type="button" data-rsvp="${e.id}" title="Click to withdraw RSVP" class="${n.btnSecondarySm}">${p("check_circle","text-[18px] text-success")}<span>Going</span></button>
         <button type="button" data-ics="${e.id}" class="${n.btnIcon}" aria-label="Add to calendar" title="Add to Calendar">${p("calendar_add_on")}</button>`:`<button type="button" data-rsvp="${e.id}" class="${n.btnPrimarySm}"><span>Confirm RSVP</span></button>`:r||(a=`<button type="button" data-ics="${e.id}" class="${n.btnSecondarySm}"><span>Add to Calendar</span></button>`),`
  <article class="${n.card} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${r?"opacity-80":""}">
    <div class="flex items-start gap-4 min-w-0">
      <div class="w-14 h-14 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
        <span class="font-label text-label-sm uppercase">${Tt(e.event_date)}</span>
        <span class="font-headline text-headline-sm tabular-nums leading-none">${At(e.event_date)}</span>
      </div>
      <div class="flex flex-col gap-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="font-title text-title-md text-light-on-surface">${l(e.title)}</h3>
          ${A(e.category_label,qt(e.category))}
        </div>
        <p class="font-body text-body-sm text-light-on-surface-variant">${l(o)}</p>
        ${t&&e.require_rsvp?`<p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${e.rsvp_count} RSVP${e.rsvp_count===1?"":"s"} · ${e.audience==="all"?"All employees":e.audience==="leads"?"Department leads":"Department only"}</p>`:""}
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      ${a}
      ${t?`<button type="button" data-edit-event="${e.id}" class="${n.btnIcon}" aria-label="Edit event" title="Edit">${p("edit","text-[18px]")}</button>
                 <button type="button" data-delete-event="${e.id}" class="${n.btnIcon} hover:!text-light-error" aria-label="Delete event" title="Delete">${p("delete","text-[18px]")}</button>`:""}
    </div>
  </article>`}function qa(e,t){const s=e.event_date.replaceAll("-",""),o=c=>c.replace(":","")+"00",r=c=>String(c||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/[,;]/g,u=>"\\"+u),a=new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";let i;if(e.start_time)i=`DTSTART:${s}T${o(e.start_time)}\r
DTEND:${s}T${o(e.end_time||e.start_time)}`;else{const c=se(e.event_date);c.setDate(c.getDate()+1);const u=`${c.getFullYear()}${String(c.getMonth()+1).padStart(2,"0")}${String(c.getDate()).padStart(2,"0")}`;i=`DTSTART;VALUE=DATE:${s}\r
DTEND;VALUE=DATE:${u}`}return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sapphire Technologies//Sapphire EMS//EN","BEGIN:VEVENT",`UID:sapphire-event-${e.id}@sapphire-ems`,`DTSTAMP:${a}`,i,`SUMMARY:${r(e.title)}`,`LOCATION:${r(e.location)}`,`DESCRIPTION:${r(e.description)}`,`ORGANIZER;CN=${r(t)}:mailto:hr@sapphire.local`,"END:VEVENT","END:VCALENDAR"].join(`\r
`)}function ja(e){H({title:"Edit company profile",subtitle:"Shown to every employee on the Company & Events page.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${f("Company name",x("name"),{required:!0})}
      ${f("Registration no.",x("registration_no",{mono:!0}))}
      ${f("Description",ye("description",{rows:3}),{span:"sm:col-span-2"})}
      ${f("Primary office",x("primary_office"))}
      ${f("Work domain",x("work_domain"))}
      ${f("Payroll cycle",x("payroll_cycle"))}
      ${f("Work week",x("work_week"))}
      ${f("Standard shift",x("standard_shift",{placeholder:"09:00 – 18:00"}))}
      ${f("Cover image URL (https)",x("cover_image_url",{placeholder:"https://…"}),{hint:"Optional banner photo."})}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Profile</button>
      </div></form>`,onMount:({el:t,close:s})=>{const o=t.querySelector("form");ge(o,e),o.addEventListener("submit",async r=>{r.preventDefault(),await M(o.querySelector("[type=submit]"),async()=>{try{const a=await X("/company",N(o));w(a.message),s(),ve()}catch(a){j(o,a)}})})}})}const Ma=[["all_hands","All Hands"],["training","Training Workshop"],["holiday","Public Holiday (Office Closed)"],["offsite","Team Offsite"]],Pa={all_hands:"All Hands",training:"Training",holiday:"Office Closed",offsite:"Team Offsite"};async function st(e=null){const t=ee(e?"Edit Event":"Create Event");t.innerHTML=O();let s=null;try{if(e){const[{events:d},{events:h}]=await Promise.all([T("/events",{scope:"upcoming"}),T("/events",{scope:"past"})]);if(s=[...d,...h].find(y=>String(y.id)===String(e)),!s)throw new Error("Event not found.")}}catch(d){t.innerHTML=z(d),t.querySelector('[data-action="retry"]').onclick=()=>st(e);return}const o=L.lookups?.departments||[],a=[["all",`All Employees (${L.lookups?.colleagues?.length??""} Staff)`],...o.map(d=>[`dept:${d.id}`,d.name]),["leads","Department Leads Only"]];t.innerHTML=`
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
            ${f("Event Title",x("title",{placeholder:"e.g., Q1 Product & Engineering Kickoff"}),{required:!0,span:"sm:col-span-2"})}
            ${f("Event Category",P("category",Ma,"all_hands"),{required:!0})}
            ${f("Event Date",x("event_date",{type:"date",value:V()}),{required:!0})}
            ${f("Start Time",x("start_time",{type:"time",value:"15:00"}),{hint:"Leave empty for a full-day event."})}
            ${f("End Time",x("end_time",{type:"time",value:"16:30"}))}
            ${f("Description & Agenda",ye("description",{rows:3,placeholder:"Agenda, speakers, what to prepare…"}),{span:"sm:col-span-2"})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("location_on","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Venue, Audience &amp; Attendance Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${f("Location / Virtual Link",x("location",{placeholder:"Sapphire HQ Auditorium & Google Meet"}),{span:"sm:col-span-2"})}
            ${f("Target Audience",P("audience",a,"all"))}
            ${f("Geo-Fence Attendance Impact",P("attendance_impact",[["normal","Normal Shift — Standard Geofence Active"],["paused","Public Holiday — Pause Geo-Fence Check-In"],["remote","Offsite Event — Allow Remote Check-In"]],"normal"))}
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
    </form>`;const i=t.querySelector("form");s&&ge(i,{...s,start_time:s.start_time||"",end_time:s.end_time||""});const c=()=>{const d=N(i),h=d.start_time?`${C(d.start_time)}${d.end_time?` – ${C(d.end_time)}`:""}`:"Full Day";t.querySelector("#preview").innerHTML=`
      <div class="flex items-start gap-3">
        <div class="w-12 h-12 shrink-0 rounded-DEFAULT bg-light-secondary-container text-light-on-secondary-container flex flex-col items-center justify-center">
          <span class="font-label text-label-sm uppercase">${l(Tt(d.event_date)||"—")}</span>
          <span class="font-headline text-headline-sm tabular-nums leading-none">${l(At(d.event_date)||"--")}</span>
        </div>
        <div class="min-w-0 flex flex-col gap-1">
          ${A(Pa[d.category]||"",qt(d.category),"self-start")}
          <p class="font-title text-title-sm text-light-on-surface break-words">${l(d.title||"Untitled event")}</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">${l(h)}${d.location?` · ${l(d.location)}`:""}</p>
        </div>
      </div>`},u=()=>{const d=i.elements.notify.checked;i.elements.send_email.disabled=!d,d||(i.elements.send_email.checked=!1),t.querySelector("[data-email-row]").classList.toggle("opacity-50",!d)};i.addEventListener("change",d=>{d.target.name==="notify"&&u()}),u(),i.addEventListener("input",c),i.addEventListener("change",d=>{d.target.name==="category"&&d.target.value==="holiday"&&(i.elements.attendance_impact.value="paused",i.elements.require_rsvp.checked=!1,i.elements.start_time.value="",i.elements.end_time.value=""),c()}),i.addEventListener("reset",()=>setTimeout(()=>{s&&ge(i,s),u(),c()})),c(),i.addEventListener("submit",async d=>{d.preventDefault();const h=N(i);h.require_rsvp=i.elements.require_rsvp.checked,h.notify=i.elements.notify.checked,h.send_email=i.elements.send_email.checked,await M(i.querySelector("[type=submit]"),async()=>{try{const y=e?await X(`/events/${e}`,h):await R("/events",h);w(y.message),K("#/company")}catch(y){j(i,y)}})})}const pe={search:"",department_id:"",status:"active"};async function Ca(){const e=ee("Employee Directory"),t=L.lookups?.departments||[];e.innerHTML=`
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
        <input id="emp-search" type="search" value="${l(pe.search)}" placeholder="Search by name, email, code or designation" class="${n.input} pl-10">
      </div>
      <select id="emp-dept" class="${n.input} w-auto min-w-[200px]">
        <option value="">All departments</option>
        ${t.map(a=>`<option value="${a.id}" ${String(a.id)===String(pe.department_id)?"selected":""}>${l(a.name)}</option>`).join("")}
      </select>
      <select id="emp-status" class="${n.input} w-auto">
        ${[["active","Active"],["inactive","Inactive"],["","All statuses"]].map(([a,i])=>`<option value="${a}" ${a===pe.status?"selected":""}>${i}</option>`).join("")}
      </select>
    </div>
    <div id="emp-table" class="${n.card} overflow-hidden">${O()}</div>`;const s=e.querySelector("#emp-table");let o;const r=async()=>{try{const{employees:a}=await T("/employees",pe);s.innerHTML=a.length?`
        <div class="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
          <span class="font-title text-title-sm">${a.length} employee${a.length===1?"":"s"}</span>
        </div>
        <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Designation</th><th scope="col" class="${n.th}">Department</th>
            <th scope="col" class="${n.th}">Work Location</th><th scope="col" class="${n.th}">Line Manager</th><th scope="col" class="${n.th}">Access</th><th scope="col" class="${n.th}">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${a.map(i=>`
              <tr data-open="${i.id}" class="hover:bg-light-surface-container-low cursor-pointer transition-colors duration-state-change">
                <td class="${n.td}"><div class="flex items-center gap-3">${te(i)}<div class="min-w-0"><p class="font-title text-title-sm truncate">${l(i.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums truncate">${l(i.employee_code)} · ${l(i.email)}</p></div></div></td>
                <td class="${n.td}">${l(i.designation||"—")}</td>
                <td class="${n.td}">${l(i.department||"—")}</td>
                <td class="${n.td}">${l(i.work_location||"—")}</td>
                <td class="${n.td}">${l(i.manager||"—")}</td>
                <td class="px-4 py-3.5">${A(i.role_label||i.role,ia[i.role]||"neutral")}</td>
                <td class="px-4 py-3.5">${i.status==="active"?A("Active","success"):A("Inactive","error")}</td>
              </tr>`).join("")}
          </tbody></table></div>`:U("person_search","No employees found","Try a different search or filter.")}catch(a){s.innerHTML=z(a)}};r(),e.querySelector("#emp-search").addEventListener("input",a=>{pe.search=a.target.value,clearTimeout(o),o=setTimeout(r,250)}),e.querySelector("#emp-dept").addEventListener("change",a=>{pe.department_id=a.target.value,r()}),e.querySelector("#emp-status").addEventListener("change",a=>{pe.status=a.target.value,r()}),_(e,"click","[data-open]",(a,i)=>K(`#/employees/${i.dataset.open}`)),_(e,"click",'[data-action="retry"]',r)}let Se="leave";function Ra(){return Re({self:!0})}function Na(e){return Re({id:e})}async function Re({id:e=null,self:t=!1}){const s=le()&&!t,o=ee(t?"My Profile":"Employee Registration & Profile");o.innerHTML=O();let r;try{r=t?await T("/me/profile"):await T(`/employees/${e}`)}catch(v){o.innerHTML=z(v),o.querySelector('[data-action="retry"]').addEventListener("click",()=>Re({id:e,self:t}));return}const a=r.employee,i=s&&(Y()||a.role!=="superadmin");r.attendance_exempt=r.attendance_exempt||a.role==="superadmin";const c=r.punctuality||{late_streak:0,threshold:5,deducted_days:0,deducted_amount:0},u=s||t||a.id===L.user.id,d=()=>Re({id:e,self:t}),h=(v,$,E,{mono:F=!1,extra:S=""}={})=>`
    <div class="flex items-center justify-between gap-2">
      <div class="min-w-0">
        <span class="block ${n.dt}">${v}</span>
        <span class="${F?"font-mono text-mono-md tabular-nums":"font-body text-body-md"} text-light-on-surface break-words">${$?l($):'<span class="text-light-outline">—</span>'}${S}</span>
      </div>
      <span class="text-light-on-surface-variant shrink-0">${p(E,"text-[18px]")}</span>
    </div>`,y=v=>`<dl class="grid grid-cols-1 gap-2.5 text-body-md">${v.map(([$,E,F])=>`
    <div class="flex justify-between gap-3"><dt class="${n.dt}">${$}</dt><dd class="${F?"font-mono text-mono-md tabular-nums":""} text-light-on-surface text-right">${E}</dd></div>`).join("")}</dl>`,m=a.shift?`${l(a.shift.name)} (${l(a.shift.start_time)} – ${l(a.shift.end_time)})`:"—",g=(a.gross_salary||0)+(a.recurring_allowance||0);o.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        ${s?`<a href="#/employees" class="inline-flex items-center gap-1 font-label text-label-md text-light-primary-container hover:underline mb-1">${p("arrow_back","text-[16px]")}Employee directory</a>`:""}
        <h1 class="font-headline text-headline-md text-light-on-surface">${l(a.employee_code)} : ${l(a.name)}</h1>
        <p class="font-body text-body-sm text-light-on-surface-variant">${[a.designation,a.department,a.geofence?.name].filter(Boolean).map(l).join(" · ")}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        ${i?`
          <button type="button" data-action="reset-pw" class="${n.btnSecondarySm}">${p("lock_reset","text-[18px]")}Reset Password</button>
          ${a.id!==L.user.id?`<button type="button" data-action="toggle-status" class="${n.btnSecondarySm}">${p(a.status==="active"?"person_off":"person_check","text-[18px]")}${a.status==="active"?"Deactivate":"Reactivate"}</button>`:""}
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
            ${te(a,"w-20 h-20 border-4 !border-light-surface-container-lowest","text-headline-sm")}
            ${u?`<label class="absolute -right-1 -bottom-1 w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center cursor-pointer hover:bg-light-primary border-2 border-light-surface-container-lowest" title="Change photo">
              ${p("photo_camera","text-[16px]")}<input type="file" accept="image/png,image/jpeg,image/webp" data-avatar class="hidden"></label>`:""}
          </div>
        </div>
        <div class="pt-11 pb-5 px-5 text-center border-b border-light-outline-variant">
          <h2 class="font-headline text-headline-sm text-light-on-surface">${l(a.employee_code)} : ${l(a.name)}</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">${l(a.designation||"")}</p>
        </div>
        <div class="p-5 flex flex-col gap-4">
          ${h("Login ID",a.login_id,"badge",{mono:!0})}
          ${h("Address",a.address,"location_on")}
          ${h("Work Email",a.email,"mail")}
          ${a.personal_email!==void 0?h("Personal Email",a.personal_email,"alternate_email"):""}
          ${h("Date of Birth",a.date_of_birth?oe(a.date_of_birth):"","cake",{mono:!0,extra:a.date_of_birth?`<span class="block font-body text-body-sm text-light-on-surface-variant">${l(da(a.date_of_birth))}</span>`:""})}
          ${h("Marital Status",a.marital_status,"person")}
          <div class="pt-3 border-t border-light-outline-variant flex flex-col gap-4">
            ${h("National ID",a.cnic,"id_card",{mono:!0})}
            ${h("Phone",a.phone,"call",{mono:!0})}
            ${h("Employee Code",a.employee_code,"qr_code_2",{mono:!0})}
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
          ${y([["Employment",l(a.employment_type||"—")],["Pay Type",l(a.pay_type||"—")],["Shift",m],["Hire Date",l(oe(a.hire_date)),!0],["Joining Date",l(oe(a.joining_date)),!0],["Work Location",l(a.geofence?.name||"—")],["Designation",a.designation?`<span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container font-label text-label-md">${l(a.designation)}</span>`:"—"],["Department",l(a.department||"—")],["Line Manager",a.manager?`${l(a.manager.name)} (${l(a.manager.employee_code)})`:"—"],["System Role",l(a.role_label||We(a.role))]])}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">${t?"Salary Summary":"Salary"}</h2></header>
          ${y([["Pay Period","Monthly Payroll"],["Start Date",l(oe(a.joining_date)),!0],["Gross Salary",l(me(a.gross_salary)),!0],["Recurring Allowance",l(me(a.recurring_allowance)),!0],["Total Earnings",`<b>${l(me(g||null))}</b>`,!0],...r.attendance_exempt?[]:[["Late Points",`${c.late_streak} / ${c.threshold}`,!0],["Late Deductions (this month)",c.deducted_days?`<span class="text-light-error">− ${l(me(c.deducted_amount))} (${c.deducted_days} day${c.deducted_days===1?"":"s"})</span>`:"None",!0]]])}
          ${r.attendance_exempt?"":`<p class="${n.hint}">Late = 1 point, late + early check-out = 2 points. ${c.threshold} points in a row deduct 1 day of salary (gross ÷ 30).</p>`}
        </article>
        <article class="${n.card} p-5 flex flex-col gap-3">
          <header class="flex items-center gap-2 pb-2 border-b border-light-outline-variant">${p("account_balance","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Payment Method</h2></header>
          ${y([["Bank Name",l(a.bank_name||"—")],["IBAN",`<span class="font-mono text-mono-sm">${l(a.iban||"—")}</span>`]])}
        </article>
      </section>

      <!-- Column 3: manager + tabs -->
      <section class="lg:col-span-5 flex flex-col gap-4">
        <div class="${n.card} p-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            ${a.manager?te(a.manager,"w-10 h-10"):`<span class="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant inline-flex items-center justify-center">${p("supervisor_account")}</span>`}
            <div class="min-w-0">
              <p class="${n.dt}">Reporting Manager</p>
              <p class="font-title text-title-sm text-light-on-surface truncate">${a.manager?`${l(a.manager.name)} (${l(a.manager.employee_code)})`:"No line manager assigned"}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-DEFAULT bg-light-surface-container text-light-on-surface-variant font-label text-label-sm whitespace-nowrap">${a.direct_reports_count?`${a.direct_reports_count} Direct Report${a.direct_reports_count===1?"":"s"}`:"No Team Member"}</span>
        </div>

        <div class="flex flex-col gap-4">
          <div role="tablist" aria-label="Profile sections" class="flex flex-wrap items-center gap-1.5 ${n.card} p-2">
            ${[["leave","Leave"],["attendance","Attendance"],["documents","Documents"],["assets","Assets"]].map(([v,$])=>`
              <button role="tab" type="button" data-tab="${v}" aria-selected="${v===Se}" class="px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${v===Se?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}">${$}</button>`).join("")}
          </div>
          <div id="tab-panel" class="${n.card} p-5 flex flex-col gap-3"></div>
        </div>
      </section>
    </div>
    ${r.email_prefs?Ia(r.email_prefs):""}`;const b=o.querySelector("#tab-panel"),k=()=>{o.querySelectorAll("[data-tab]").forEach(v=>{const $=v.dataset.tab===Se;v.setAttribute("aria-selected",$),v.className=`px-3 py-1.5 rounded-DEFAULT font-label text-label-md transition-colors duration-state-change ${$?"bg-light-primary-container text-light-on-primary-container":"text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"}`}),b.innerHTML=Ha(Se,r,{asAdmin:s,canUpload:u,self:t})};k(),_(o,"click","[data-tab]",(v,$)=>{Se=$.dataset.tab,k()}),o.querySelector("[data-avatar]")?.addEventListener("change",async v=>{const $=v.target.files[0];if($)try{const E=await Xe($,2097152),F=await R(`/employees/${a.id}/avatar`,{file:E});w(F.message),a.id===L.user.id&&(L.user.avatar_url=F.avatar_url,window.dispatchEvent(new Event("sapphire:user-updated"))),d()}catch(E){w(E.messages?E.messages.join(" "):E.message,"error")}}),_(o,"click",'[data-action="reset-pw"]',async()=>{if(await ie({title:"Reset password?",message:`${a.name} will be signed out everywhere and must use a new temporary password.`,confirmText:"Reset password"}))try{const v=await R(`/employees/${a.id}/reset-password`);Ft(a,v.temporary_password)}catch(v){w(v.message,"error")}}),_(o,"click",'[data-action="toggle-status"]',async()=>{const v=a.status==="active";if(!(v&&!await ie({title:"Deactivate employee?",message:`${a.name} will be signed out and can no longer sign in. Records are kept.`,confirmText:"Deactivate",danger:!0})))try{const $=v?await he(`/employees/${a.id}`):await X(`/employees/${a.id}`,{...Fa(a),status:"active"});w($.message),d()}catch($){w($.message,"error")}}),o.querySelector("#email-prefs")?.addEventListener("change",async v=>{const $=v.currentTarget,E=Object.fromEntries([...$.querySelectorAll("input[type=checkbox]")].map(F=>[F.name,F.checked]));try{const F=await X("/me/email-preferences",E);w(F.message)}catch(F){v.target.checked=!v.target.checked,w(F.message,"error")}}),_(o,"click",'[data-action="adjust-leave"]',()=>Ua(a,r.leave_balances,d)),_(o,"click",'[data-action="upload-doc"]',()=>Oa(a,d)),_(o,"click","[data-download]",async(v,$)=>{try{await oa(`/documents/${$.dataset.download}/download`,$.dataset.name)&&w("Document saved.")}catch(E){w(E.message,"error")}}),_(o,"click","[data-doc-status]",async(v,$)=>{try{const E=await Qt(`/documents/${$.dataset.id}`,{status:$.dataset.docStatus});w(E.message),d()}catch(E){w(E.message,"error")}}),_(o,"click","[data-doc-delete]",async(v,$)=>{if(await ie({title:"Delete document?",message:"The file will be permanently removed.",confirmText:"Delete",danger:!0}))try{const E=await he(`/documents/${$.dataset.docDelete}`);w(E.message),d()}catch(E){w(E.message,"error")}}),_(o,"click",'[data-action="assign-asset"]',()=>Ba(a,d)),_(o,"click","[data-asset-status]",async(v,$)=>{try{const E=await X(`/assets/${$.dataset.id}`,{status:$.dataset.assetStatus});w(E.message),d()}catch(E){w(E.message,"error")}}),_(o,"click","[data-asset-delete]",async(v,$)=>{if(await ie({title:"Remove asset?",message:"This asset record will be deleted.",confirmText:"Remove",danger:!0}))try{const E=await he(`/assets/${$.dataset.assetDelete}`);w(E.message),d()}catch(E){w(E.message,"error")}})}function Ha(e,t,{asAdmin:s,canUpload:o,self:r}){if(t.attendance_exempt&&(e==="leave"||e==="attendance"))return U("admin_panel_settings","Not applicable","Super Admin accounts do not record attendance or take leave.");if(e==="leave"){const c=new Date().getFullYear(),u=s&&t.employee.id!==L.user.id&&(Y()||t.employee.role!=="hr_manager"),d=g=>`${g>0?"+":"−"}${D(Math.abs(g))}`,h=g=>[g.custom_allowance?`Personal allowance ${D(g.base_quota)}/yr (policy ${D(g.policy_quota)})`:null,g.adjusted?`${d(g.adjusted)} adjusted for ${c}`:null,g.carried_over?`+${D(g.carried_over)} carried over`:null].filter(Boolean),y=g=>g.kind==="adjust"?`${d(g.days)} ${l(g.leave_type)} day${Math.abs(g.days)===1?"":"s"} for ${g.year}`:g.days===null?`${l(g.leave_type)} back to company policy from ${g.year}`:`${l(g.leave_type)} allowance set to ${D(g.days)} days/yr from ${g.year}`,m=t.leave_adjustments||[];return`
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-title text-title-sm">${r?"My Leave Balances":"Leave Balances"} (${c} Policy)</h3>
        <div class="flex items-center gap-3">
          ${u?`<button type="button" data-action="adjust-leave" class="${n.btnSecondarySm}">${p("tune","text-[18px]")}Adjust leave</button>`:""}
          <a href="${s?"#/leave":"#/leave/request"}" class="font-label text-label-md text-light-primary-container hover:underline">${s?"Manage Leave":"Request Leave"}</a>
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        ${t.leave_balances.map(g=>`
          <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border ${h(g).length&&!g.is_unit?"border-light-primary-container/40":"border-light-outline-variant"}">
            <span class="block font-label text-label-sm text-light-on-surface-variant truncate">${l(g.name.replace(/ (Paid )?Leave$/,""))}</span>
            ${g.is_unit?`<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${D(g.units_used)}</span><span class="block font-body text-body-sm text-light-on-surface-variant">used this year</span>`:`<span class="font-headline text-headline-sm text-light-on-surface tabular-nums">${D(g.remaining)} / ${D(g.quota)}</span>
                 ${h(g).map(b=>`<span class="block font-body text-body-sm text-light-primary-container">${l(b)}</span>`).join("")}`}
            ${g.pending?`<span class="block font-mono text-mono-sm text-on-warning-container">${D(g.pending)} pending</span>`:""}
          </div>`).join("")}
      </div>
      ${m.length?`
        <h4 class="font-title text-title-sm pt-2">Leave changes by HR</h4>
        <ul class="flex flex-col divide-y divide-light-outline-variant">
          ${m.map(g=>`<li class="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div class="min-w-0"><p class="font-body text-body-md text-light-on-surface">${y(g)}</p>
              <p class="font-body text-body-sm text-light-on-surface-variant break-words">${l(g.reason)}</p></div>
            <span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">${l(g.created_by||"—")} · ${oe(g.created_at)}</span>
          </li>`).join("")}
        </ul>`:""}`}if(e==="attendance"){const c=t.recent_attendance;return`<h3 class="font-title text-title-sm">Recent Geo-Fenced Check-Ins</h3>
      ${c.length?`<ul class="flex flex-col text-body-md divide-y divide-light-outline-variant">
        ${c.map(u=>`<li class="flex items-center justify-between gap-3 py-2.5">
          <span class="font-mono text-mono-md tabular-nums">${l(ae(u.work_date))} · ${l(C(u.check_in_at))}${u.check_out_at?` – ${l(C(u.check_out_at))}`:""}</span>
          ${Ne(u)}</li>`).join("")}
      </ul>`:U("location_off","No check-ins yet")}`}if(e==="documents"){const c=t.documents,u={verified:"success",pending:"warning",rejected:"error"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Onboarding Documents</h3>
        ${o?`<button type="button" data-action="upload-doc" class="${n.btnSecondarySm}">${p("upload_file","text-[18px]")}Upload</button>`:""}</div>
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
      </ul>`:U("description","No documents uploaded",o?"Upload contracts, CNIC copies or certificates (PDF / image, max 5 MB).":"")}`}const a=t.assets,i={assigned:"info",returned:"neutral",repair:"warning"};return`<div class="flex items-center justify-between"><h3 class="font-title text-title-sm">Assigned Company Hardware</h3>
      ${s?`<button type="button" data-action="assign-asset" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Assign Asset</button>`:""}</div>
    ${a.length?`<div class="flex flex-col gap-2">${a.map(c=>`
      <div class="p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-3">
        <div class="min-w-0"><p class="font-title text-title-sm truncate">${l(c.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">Asset #${l(c.asset_tag)}${c.assigned_on?` · since ${l(oe(c.assigned_on))}`:""}</p></div>
        <div class="flex items-center gap-1.5 shrink-0">${A(c.status[0].toUpperCase()+c.status.slice(1),i[c.status])}
          ${s?`${c.status!=="returned"?`<button type="button" data-asset-status="returned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Mark returned" aria-label="Mark returned">${p("assignment_return","text-[18px]")}</button>`:`<button type="button" data-asset-status="assigned" data-id="${c.id}" class="${n.btnIcon} w-8 h-8" title="Re-assign" aria-label="Re-assign">${p("assignment_ind","text-[18px]")}</button>`}
          <button type="button" data-asset-delete="${c.id}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" title="Remove" aria-label="Remove">${p("delete","text-[18px]")}</button>`:""}
        </div></div>`).join("")}</div>`:U("devices","No hardware assigned")}`}function Fa(e){return Object.fromEntries(["name","email","personal_email","login_id","employee_code","role","phone","cnic","date_of_birth","gender","marital_status","address","department_id","designation","employment_type","pay_type","shift_id","geofence_id","manager_id","hire_date","joining_date","gross_salary","recurring_allowance","bank_name","iban"].map(s=>[s,e[s]??null]))}function Ft(e,t){H({title:"Temporary password",subtitle:`Share this securely with ${e.name}. It is shown only once.`,width:"max-w-md",body:`<div class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
        <span class="font-mono text-headline-sm tabular-nums select-all">${l(t)}</span>
        <button type="button" data-copy class="${n.btnSecondarySm}">${p("content_copy","text-[18px]")}Copy</button>
      </div>
      <p class="${n.hint}">Sign-in: <span class="font-mono">${l(e.email)}</span> or Login ID <span class="font-mono">${l(e.login_id)}</span>. Ask them to change it from the profile menu after signing in.</p>
      <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">Done</button></div></div>`,onMount:({el:s})=>s.querySelector("[data-copy]").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(t),w("Copied to clipboard.")}catch{w("Copy failed — select the text instead.","error")}})})}function Ia(e){const t=(s,o,r)=>`
    <label class="flex items-center justify-between gap-4 py-3 border-t border-light-outline-variant first:border-t-0 cursor-pointer">
      <span class="flex flex-col"><span class="font-label text-label-md text-light-on-surface">${o}</span><span class="${n.hint}">${r}</span></span>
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
  </section>`}function Ua(e,t,s){const o=t.filter(a=>!a.is_unit),r=new Date().getFullYear();H({title:`Adjust leave · ${e.name}`,subtitle:"Only this employee is affected. The change and reason are recorded, and they get a notification.",width:"max-w-xl",body:`<form class="flex flex-col gap-4" novalidate>
      <fieldset class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <legend class="${n.label} mb-1.5">What do you want to change?</legend>
        ${[["adjust","Add or remove days","For one year only, e.g. +2 or −1"],["allowance","Set a personal yearly allowance","Replaces the company number from that year on"]].map(([a,i,c],u)=>`
          <label class="flex items-start gap-3 p-3 rounded-DEFAULT border border-light-outline-variant cursor-pointer has-[:checked]:border-light-primary-container has-[:checked]:bg-info-container/40">
            <input type="radio" name="kind" value="${a}" ${u===0?"checked":""} class="mt-1 text-light-primary-container focus:ring-light-primary-container">
            <span><span class="block font-title text-title-sm">${i}</span><span class="block ${n.hint}">${c}</span></span>
          </label>`).join("")}
      </fieldset>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${f("Leave type",P("leave_type_id",o.map(a=>[a.leave_type_id,a.name])),{required:!0})}
        ${f("Year",P("year",[r-1,r,r+1].map(a=>[a,String(a)]),r),{required:!0})}
        <div data-days-adjust class="sm:col-span-2">${f("Days to add or remove",x("days",{type:"number",placeholder:"e.g. 2 or -1",mono:!0,attrs:'step="0.5" min="-365" max="365"'}),{required:!0,hint:"Use a minus sign to remove days. Half days allowed (e.g. 1.5)."})}</div>
        <div data-days-allowance class="hidden sm:col-span-2">${f("Personal allowance (days per year)",x("allowance",{type:"number",placeholder:"e.g. 15",mono:!0,attrs:'step="0.5" min="0" max="365"'}),{hint:"Leave empty to go back to the company policy."})}</div>
        ${f("Reason",x("reason",{placeholder:"e.g. Senior grade / overtime on release"}),{required:!0,span:"sm:col-span-2"})}
      </div>
      <p data-now class="p-3 rounded-DEFAULT bg-light-surface-container-low font-body text-body-sm text-light-on-surface-variant"></p>
      <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm} justify-center">${p("save","text-[18px]")}Save change</button>
      </div></form>`,onMount:({el:a,close:i})=>{const c=a.querySelector("form"),u=()=>{const d=c.elements.kind.value;a.querySelector("[data-days-adjust]").classList.toggle("hidden",d!=="adjust"),a.querySelector("[data-days-allowance]").classList.toggle("hidden",d!=="allowance");const h=o.find(y=>String(y.leave_type_id)===c.elements.leave_type_id.value);a.querySelector("[data-now]").innerHTML=h?`Now (${r}): <strong class="text-light-on-surface">${D(h.remaining)} of ${D(h.quota)} days left</strong> · allowance ${D(h.base_quota)}/yr${h.custom_allowance?" (personal)":" (company policy)"}${h.adjusted?` · ${h.adjusted>0?"+":""}${D(h.adjusted)} adjusted`:""}${h.carried_over?` · +${D(h.carried_over)} carried over`:""}${h.used||h.pending?` · ${D(h.used)} used, ${D(h.pending)} pending`:""}`:""};c.addEventListener("change",u),u(),c.addEventListener("submit",async d=>{d.preventDefault();const h=N(c),y=c.elements.kind.value,m=y==="adjust"?h.days:h.allowance,g={};if(y==="adjust"&&(m===null||Number(m)===0)&&(g.days=["Enter the days to add (e.g. 2) or remove (e.g. -1)."]),h.reason||(g.reason=["Enter a reason. The employee will see it."]),Object.keys(g).length){j(c,{errors:g});return}await M(c.querySelector("[type=submit]"),async()=>{try{const b=await R(`/employees/${e.id}/leave-adjustments`,{leave_type_id:Number(h.leave_type_id),kind:y,year:Number(h.year),days:m===null?null:Number(m),reason:h.reason});i(),w(b.message,"success",6e3),s()}catch(b){y==="allowance"&&b.errors?.days&&(b.errors.allowance=b.errors.days),j(c,b)}})})}})}function Oa(e,t){H({title:"Upload document",subtitle:"PDF, Word or image · max 5 MB",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${f("Document title",P("title",["Employment Contract (Signed)","National ID (CNIC) Copy","Educational Certificate","Experience Letter","Medical Certificate","Other"].map(s=>[s,s])),{required:!0})}
      <label class="flex flex-col gap-1.5"><span class="${n.label}">File <span class="text-light-error">*</span></span>
        <input type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" class="${n.input} file:mr-3 file:px-3 file:py-1.5 file:rounded-DEFAULT file:border-0 file:bg-light-secondary-container file:text-light-on-secondary-container file:font-label"></label>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("upload","text-[18px]")}Upload</button>
      </div></form>`,onMount:({el:s,close:o})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault();const i=r.elements.file.files[0];if(!i){j(r,{errors:{file:["Choose a file to upload."]}});return}await M(r.querySelector("[type=submit]"),async()=>{try{const c=await Xe(i,5242880),u=await R(`/employees/${e.id}/documents`,{title:r.elements.title.value,file:c});w(u.message),o(),t()}catch(c){j(r,c.errors?c:{errors:{file:[c.message]}})}})})}})}function Ba(e,t){H({title:"Assign asset",subtitle:`Company hardware issued to ${e.name}.`,width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${f("Asset name",x("name",{placeholder:'MacBook Pro 14" M3'}),{required:!0})}
      ${f("Asset tag",x("asset_tag",{placeholder:"ST-MBP-090",mono:!0}),{required:!0})}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">Assign</button>
      </div></form>`,onMount:({el:s,close:o})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const i=await R(`/employees/${e.id}/assets`,N(r));w(i.message),o(),t()}catch(i){j(r,i)}})})}})}async function ot(e=null){const t=ee(e?"Edit Employee":"Register Employee");t.innerHTML=O();let s=null,o="";try{L.lookups||await G(),e?s=(await T(`/employees/${e}`)).employee:o=(await T("/employees/next-code")).employee_code}catch(d){t.innerHTML=z(d),t.querySelector('[data-action="retry"]').onclick=()=>ot(e);return}const r=L.lookups,a=(d,h="name",y=null)=>[...y?[["",y]]:[],...d.map(m=>[m.id,m[h]])],i=r.colleagues.filter(d=>String(d.id)!==String(e)).map(d=>[d.id,`${d.name} (${d.employee_code})`]);t.innerHTML=`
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
            <span class="font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container px-2 py-0.5 rounded-sm">${e?`Code: ${l(s.employee_code)}`:`Auto Code: EMP-${l(o)}`}</span>
          </header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${f("Full Legal Name",x("name",{placeholder:"e.g., Ayesha Tariq"}),{required:!0})}
            ${f("Work Email",x("email",{type:"email",placeholder:"ayesha.tariq@sapphiretechnologies.us"}),{required:!0})}
            ${f("Personal Email",x("personal_email",{type:"email",placeholder:"ayesha@gmail.com"}))}
            ${f("National ID (CNIC)",x("cnic",{placeholder:"35202-0000000-0",mono:!0}))}
            ${f("Date of Birth",x("date_of_birth",{type:"date"}))}
            ${f("Phone",x("phone",{type:"tel",placeholder:"+92 300 0000000",mono:!0}))}
            ${f("Gender",P("gender",[["","Select…"],["male","Male"],["female","Female"],["other","Other"]]),{hint:"Used for parental leave entitlement."})}
            ${f("Marital Status",P("marital_status",[["","Select…"],"Single","Married","Divorced","Widowed"].map(d=>Array.isArray(d)?d:[d,d])))}
            ${f("City & Address",x("address",{placeholder:"Lahore, Pakistan"}),{span:"sm:col-span-2"})}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("work","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Employment, Shift &amp; Geofence Policy</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${f("Department",P("department_id",a(r.departments,"name","Select department…")))}
            ${f("Designation",x("designation",{placeholder:"e.g., Full-Stack Engineer"}))}
            ${f("Assigned Geofence Work Location",P("geofence_id",a(r.geofences,"label","Select location…")))}
            ${f("Shift Schedule",P("shift_id",[["","Select shift…"],...r.shifts.map(d=>[d.id,`${d.name} (${d.start_time} – ${d.end_time})`])]))}
            ${f("Reporting Line Manager",P("manager_id",[["","No line manager"],...i]))}
            ${f("Employment Type",P("employment_type",["Permanent (Confirmed)","Permanent (Probation)","Contract","Internship"].map(d=>[d,d])))}
            ${f("Hire Date",x("hire_date",{type:"date"}))}
            ${f("Joining Date",x("joining_date",{type:"date"}))}
          </div>
        </section>

        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("payments","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">3. Compensation &amp; Bank Method</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${f("Gross Monthly Salary (PKR)",x("gross_salary",{type:"number",placeholder:"185000",mono:!0,attrs:'min="0" step="1000"'}))}
            ${f("Recurring Allowance (PKR)",x("recurring_allowance",{type:"number",placeholder:"15000",mono:!0,attrs:'min="0" step="500"'}))}
            ${f("Bank Name",x("bank_name",{placeholder:"Meezan Bank Ltd."}))}
            ${f("IBAN / Account Number",x("iban",{placeholder:"PK36MEZN00028101049218",mono:!0}))}
          </div>
        </section>
      </div>

      <aside class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <h2 class="font-title text-title-md">Access &amp; Policy Defaults</h2>
          ${f("System Role (RBAC)",P("role",[["employee","Employee — self-service only"],["team_lead","Team Lead — approves team sick leave"],["hr_manager","HR Manager — directory, policies, approvals"],...Y()||s?.role==="superadmin"?[["superadmin","Super Admin — full access"]]:[]],"employee",!Y()&&s?.role==="superadmin"?"disabled":""),{hint:"Team members report to the Team Lead chosen as their Reporting Line Manager."})}
          ${f("Login ID",x("login_id",{placeholder:"Auto-generated if empty",mono:!0}))}
          ${f(e?"New password (optional)":"Initial password (optional)",x("password",{type:"password",attrs:'autocomplete="new-password"'}),{hint:e?"Leave empty to keep the current password.":"Leave empty to generate a secure temporary password."})}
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
    </form>`;const c=t.querySelector("form"),u=()=>{if(s)ge(c,s);else{const d=r.geofences.find(h=>!h.is_remote_exempt);ge(c,{shift_id:r.shifts[0]?.id??"",geofence_id:d?.id??"",employment_type:"Permanent (Confirmed)",role:"employee"})}};u(),c.addEventListener("reset",()=>setTimeout(u)),c.addEventListener("submit",async d=>{d.preventDefault();const h=N(c);await M(c.querySelector("[type=submit]"),async()=>{try{if(e){const y=await X(`/employees/${e}`,{...h,status:s.status});w(y.message),String(e)===String(L.user.id)&&(Object.assign(L.user,y.employee),window.dispatchEvent(new Event("sapphire:user-updated"))),await G(),K(`#/employees/${e}`)}else{const y=await R("/employees",h);w(y.message),await G(),K(`#/employees/${y.employee.id}`),y.temporary_password&&Ft(y.employee,y.temporary_password)}}catch(y){j(c,y)}})})}let ht=V(),gt=V().slice(0,7),ke=null,Ee=null;function je(){return new Promise((e,t)=>{if(!("geolocation"in navigator)){t(new Error("Location services are not available on this device."));return}navigator.geolocation.getCurrentPosition(s=>{Ee={latitude:s.coords.latitude,longitude:s.coords.longitude,accuracy:Math.round(s.coords.accuracy||0),at:Date.now()},e(Ee)},s=>t(new Error({1:"Location permission was denied. Turn on Windows Settings → Privacy & security → Location (and allow desktop apps), then try again.",2:"Your location could not be determined. Check that Wi-Fi / location services are enabled.",3:"Locating timed out. Please try again."}[s.code]||s.message)),{enableHighAccuracy:!0,timeout:2e4,maximumAge:15e3})})}function It(e,t){const o=c=>c*Math.PI/180,r=o(t.latitude-e.latitude),a=o(t.longitude-e.longitude),i=Math.sin(r/2)**2+Math.cos(o(e.latitude))*Math.cos(o(t.latitude))*Math.sin(a/2)**2;return Math.round(6371e3*2*Math.atan2(Math.sqrt(i),Math.sqrt(1-i)))}async function $e(){const e=le(),t=ee(e?"Geo-Fenced Attendance & Policies":"Geo-Fence Check-In");t.innerHTML=O();let s,o=[];try{[s,o]=await Promise.all([T("/attendance/today"),e?T("/geofences").then(b=>b.geofences):Promise.resolve([])])}catch(b){t.innerHTML=z(b),t.querySelector('[data-action="retry"]').onclick=$e;return}const r=o.filter(b=>!b.is_remote_exempt);e&&(r.some(b=>b.id===ke)||(ke=(s.geofence&&!s.geofence.is_remote_exempt?s.geofence.id:r[0]?.id)??null));const a=e&&r.find(b=>b.id===ke)||s.geofence;t.innerHTML=`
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
          ${e&&r.length>1?`<select id="zone-select" class="${n.input}">${r.map(b=>`<option value="${b.id}" ${b.id===ke?"selected":""}>${l(b.name)} · ${b.employees} staff</option>`).join("")}</select>`:""}
          <div id="radar"></div>
          ${e&&!Y()&&a&&!a.is_remote_exempt?`<p class="pt-4 border-t border-light-outline-variant ${n.hint}">Policy: ${a.radius_m}m radius · ${a.grace_minutes}-min grace · outside check-ins are not registered. Only a Super Admin can change zone settings.</p>`:""}
          ${Y()&&a&&!a.is_remote_exempt?`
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
        ${s.exempt?"":Ya(s.punctuality)}
        ${e?`<article id="deductions-card" class="${n.card} p-6 flex flex-col gap-3">${O()}</article>`:""}
      </section>
      <section class="lg:col-span-7 ${n.card} overflow-hidden flex flex-col" id="log-card"></section>
    </div>`;const i=t.querySelector("#checkin-banner"),c=t.querySelector("#radar"),u=t.querySelector("#log-card"),d=b=>{c.innerHTML=za(a,b)},h=b=>{i&&(i.innerHTML=Wa(b,e))};h(s);const y=s.record?.check_in_lat!=null?{latitude:s.record.check_in_lat,longitude:s.record.check_in_lng}:null;d(Ee&&Date.now()-Ee.at<12e4?Ee:y),a&&!a.is_remote_exempt&&!s.exempt&&je().then(b=>{t.isConnected&&(d(b),h({...s,preview:b}))}).catch(()=>{});const m=async()=>{u.innerHTML=O();try{if(e){const b=await T("/attendance/daily",{date:ht});u.innerHTML=Ka(b)}else{const b=await T("/attendance/me",{month:gt});u.innerHTML=Ja(b)}}catch(b){u.innerHTML=z(b)}};m();const g=t.querySelector("#deductions-card");g&&T("/attendance/deductions").then(b=>{g.innerHTML=Va(b)}).catch(b=>{g.innerHTML=`<p class="${n.hint}">${l(b.message)}</p>`}),_(t,"click",'[data-action="retry"]',m),_(t,"change","#log-date",b=>{ht=b.target.value||V(),m()}),_(t,"change","#history-month",b=>{gt=b.target.value||V().slice(0,7),m()}),_(t,"change","#zone-select",b=>{ke=Number(b.target.value),$e()}),_(t,"click",'[data-action="check-in"], [data-action="check-out"]',async(b,k)=>{const v=k.dataset.action==="check-out";await M(k,async()=>{try{const $=await je();d($);const E=await R(v?"/attendance/check-out":"/attendance/check-in",$);w(E.message,E.record.status==="outside"&&!v?"error":"success",6e3),E.deduction&&w(`Salary deduction applied: ${E.deduction.reason}`,"error",9e3),$e()}catch($){$.errors?.geofence&&!v?Ga($.errors.geofence[0],s.wfh_today):w($.messages?$.messages.join(" "):$.message,"error",7e3)}})}),_(t,"click",'[data-action="refresh-location"]',async(b,k)=>{await M(k,async()=>{try{const v=await je();d(v),h({...s,preview:v}),w(`Location updated (±${v.accuracy}m).`,"info")}catch(v){w(v.message,"error",7e3)}})}),_(t,"click",'[data-action="export"]',()=>Qa()),_(t,"click",'[data-action="use-my-location"]',async(b,k)=>{try{const v=await je(),$=t.querySelector("#policy-form");$.elements.latitude.value=v.latitude.toFixed(6),$.elements.longitude.value=v.longitude.toFixed(6),w(`Center set to your location (±${v.accuracy}m). Save to apply.`,"info")}catch(v){w(v.message,"error",7e3)}}),t.querySelector("#policy-form")?.addEventListener("submit",async b=>{b.preventDefault();const k=b.currentTarget,v={radius_m:Number(k.elements.radius_m.value),grace_minutes:Number(k.elements.grace_minutes.value),latitude:k.elements.latitude.value===""?null:Number(k.elements.latitude.value),longitude:k.elements.longitude.value===""?null:Number(k.elements.longitude.value)};await M(k.querySelector("[type=submit]"),async()=>{try{const $=await X(`/geofences/${a.id}`,v);w($.message),await G(),$e()}catch($){j(k,$)}})})}function Wa(e,t){const{shift:s,geofence:o,record:r,attendance_mode:a,attendance_note:i,preview:c,wfh_today:u}=e,d=s?`${C(s.start_time)} – ${C(s.end_time)}`:"No shift assigned";let h,y,m;const g=c&&o&&!o.is_remote_exempt&&o.latitude!=null?It(c,o):null;if(a==="paused")h=A(`Attendance paused · ${i}`,"warning","text-label-md px-2.5 py-1"),y="Geo-fenced check-in is paused today per the company holiday calendar.",m="";else if(!r&&u==="approved")h=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}Work From Home approved today</span>`,y="You can check in from anywhere today.",m=`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("home_work","text-[20px]")}<span>Check In (Work From Home)</span></button>`;else if(!r)o?.is_remote_exempt||a==="remote"?h=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("public","text-[16px]")}Remote check-in allowed${a==="remote"?` · ${l(i)}`:""}</span>`:g!=null?h=g<=o.radius_m?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${l(o.name)} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Outside ${l(o.name)} Geofence — check-in not allowed</span>`:h=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-md">${p("location_searching","text-[16px]")}Not checked in yet</span>`,y=`${c?`Current GPS: <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(Pe(c.latitude,c.longitude))}</span> · `:""}${s?l(s.name):""}${o?` (${o.grace_minutes}-min grace policy active)`:""}`,u==="pending"&&(y+=' · <span class="text-on-warning-container">Work From Home request pending approval</span>'),m=o?`<button type="button" data-action="check-in" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check In Now</span></button>`:"";else if(r.check_out_at)h=`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("task_alt","text-[16px]")}Shift complete</span>`,y=`Checked in <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_in_at))}</span> · Checked out <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_out_at))}</span>`,m=`<span class="${n.btnSecondary} pointer-events-none opacity-70">${p("check","text-[18px]")}Checked Out</span>`;else{const k=r.status!=="outside";h=r.status==="remote"?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md">${p("home_work","text-[16px]")}${u==="approved"?"Work From Home check-in":"Remote check-in"}</span>`:k?`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">${p("verified_user","text-[16px]")}Inside ${l(o?.name||"Office")} Geofence</span>`:`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">${p("wrong_location","text-[16px]")}Checked in outside geofence</span>`,y=`Checked in at <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(C(r.check_in_at))}</span> · GPS <span class="font-mono text-mono-md text-light-on-surface tabular-nums">${l(Pe(r.check_in_lat,r.check_in_lng))}</span>${r.status==="late"?` · <span class="text-on-warning-container">Late by ${r.late_minutes} min</span>`:""}`,m=`${k?"":`<button type="button" data-action="check-in" class="${n.btnSecondary}">${p("refresh","text-[18px]")}<span>Retry Check-In</span></button>`}
      <button type="button" data-action="check-out" class="${n.btnPrimary} px-5 py-3">${p("my_location","text-[20px]")}<span>Check Out${s?` (${C(s.end_time)})`:""}</span></button>`}const b=r?.check_in_distance_m!=null&&!r.check_out_at?`${r.check_in_distance_m}m from center · ${o?.radius_m??"—"}m allowed`:g!=null?`${g}m from center · ${o.radius_m}m allowed`:"";return`
    <div class="lg:col-span-7 flex flex-col gap-2">
      <div class="flex items-center gap-2 flex-wrap">${h}${b?`<span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(b)}</span>`:""}</div>
      <h1 class="font-headline text-headline-lg text-light-on-surface">Today's Shift: ${l(d)}</h1>
      <p class="font-body text-body-md text-light-on-surface-variant">${y}${r?.early_leave?` · <span class="text-on-warning-container">Left ${r.early_minutes} min early</span>`:""}</p>
    </div>
    <div class="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3">
      ${m}
      ${a!=="paused"&&o&&!o.is_remote_exempt?`<button type="button" data-action="refresh-location" class="${n.btnIcon} border border-light-outline-variant w-11 h-11" title="Refresh my location" aria-label="Refresh my location">${p("near_me")}</button>`:""}
      ${t?`<button type="button" data-action="export" class="${n.btnSecondary} py-3">${p("download","text-[18px]")}<span>Export Log</span></button>`:""}
    </div>`}function Ga(e,t){const o=(L.lookups?.leave_types||[]).find(r=>r.code==="wfh");H({title:"You are outside the office",subtitle:"Attendance can only be marked inside the office geofence.",width:"max-w-md",body:t==="pending"?`<div class="flex flex-col gap-4"><p class="font-body text-body-md">${l(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-warning-container text-on-warning-container font-body text-body-sm">${p("hourglass_top","text-[18px]")}<span>Your Work From Home request for today is waiting for HR approval. Once approved, you can check in from anywhere.</span></div>
          <div class="flex justify-end"><button type="button" data-close class="${n.btnPrimarySm}">OK</button></div></div>`:`<form class="flex flex-col gap-4" novalidate>
          <p class="font-body text-body-md text-light-on-surface">${l(e)}</p>
          <div class="flex items-start gap-2 p-3 rounded-DEFAULT bg-info-container text-on-info-container font-body text-body-sm">${p("home_work","text-[18px] shrink-0")}<span>Working from home today? Send a Work From Home request to HR. Once approved you can check in from here. Every 2 Work From Home / Half Days = 1 Annual Leave day.</span></div>
          ${f("Reason",ye("reason",{rows:3,placeholder:"e.g., Waiting for internet technician at home"}),{required:!0})}
          <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
            <button type="button" data-close class="${n.btnSecondarySm}">Not now</button>
            <button type="submit" class="${n.btnPrimarySm}" ${o?"":"disabled"}>${p("home_work","text-[18px]")}Apply for Work From Home</button>
          </div></form>`,onMount:({el:r,close:a})=>{const i=r.querySelector("form");i&&i.addEventListener("submit",async c=>{c.preventDefault();const u=i.elements.reason.value.trim();if(!u){j(i,{errors:{reason:["Please give a reason."]}});return}await M(i.querySelector("[type=submit]"),async()=>{try{const d=V(),h=await R("/leave/requests",{leave_type_id:o.id,duration_type:"full",start_date:d,end_date:d,reason:u});w(h.message,"success",6e3),a(),$e()}catch(d){j(i,d)}})})}})}function Ya(e){if(!e)return"";const t=Math.min(100,e.late_streak/e.threshold*100),s=e.late_streak>=3?"bg-light-error":e.late_streak?"bg-warning":"bg-success";return`<article class="${n.card} p-6 flex flex-col gap-3">
    <div class="flex items-center justify-between"><h2 class="font-title text-title-md">My Punctuality</h2>${e.deducted_days?A(`${e.deducted_days} day deducted this month`,"error"):A("No deductions this month","success")}</div>
    <div class="flex items-center justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Late points in a row</span><span class="font-mono text-mono-md tabular-nums">${e.late_streak} / ${e.threshold}</span></div>
    <div class="h-2 rounded-full bg-light-surface-container overflow-hidden"><div class="h-full ${s}" style="width:${t}%"></div></div>
    <p class="${n.hint}">Late check-in = 1 point · late check-in + early check-out = 2 points. ${e.threshold} points deduct 1 day of salary; an on-time day resets the count.</p>
    ${e.deductions.length?`<ul class="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">${e.deductions.map(o=>`<li class="flex justify-between gap-3 font-body text-body-sm"><span>${l(o.reason)}</span><span class="font-mono text-mono-sm text-light-error tabular-nums whitespace-nowrap">− ${l(me(o.amount))}</span></li>`).join("")}</ul>`:""}
  </article>`}function Va(e){return`<div class="flex items-center justify-between"><h2 class="font-title text-title-md">Late Salary Deductions</h2><span class="font-mono text-mono-sm text-light-on-surface-variant">${l(e.month)}</span></div>
    ${e.deductions.length?`<ul class="flex flex-col divide-y divide-light-outline-variant">${e.deductions.map(t=>`
      <li class="py-2.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">${te(t.user,"w-8 h-8","text-label-sm")}<div class="min-w-0"><p class="font-title text-title-sm truncate">${l(t.user?.name)} (${l(t.user?.employee_code)})</p><p class="${n.hint} truncate">${l(t.reason)}</p></div></div>
        <span class="font-mono text-mono-md text-light-error tabular-nums whitespace-nowrap">− ${l(me(t.amount))}</span></li>`).join("")}</ul>
      <div class="flex justify-between pt-2 border-t border-light-outline-variant font-title text-title-sm"><span>Total (${e.total_days} day${e.total_days===1?"":"s"})</span><span class="font-mono tabular-nums text-light-error">− ${l(me(e.total_amount))}</span></div>`:U("savings","No deductions this month","5 late points in a row deduct 1 day of salary.")}`}function za(e,t){if(!e)return`<div class="h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">${U("location_off","No geofence assigned","Ask HR to assign a work location to your profile.")}</div>`;if(e.is_remote_exempt||e.latitude==null)return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center justify-center gap-2">
      <span class="w-14 h-14 rounded-full bg-info-container text-on-info-container flex items-center justify-center">${p("public","text-[28px]")}</span>
      <p class="font-title text-title-sm">Remote exempt — check in from anywhere</p></div>`;let s="";if(t){const o=It(t,e),r=(t.longitude-e.longitude)*Math.cos(e.latitude*Math.PI/180)*111320,a=(t.latitude-e.latitude)*110540,i=88/e.radius_m;let c=r*i,u=-a*i;const d=Math.hypot(c,u),h=100;d>h&&(c=c/d*h,u=u/d*h);const y=o<=e.radius_m;s=`<div class="absolute flex flex-col items-center -translate-x-1/2 -translate-y-full" style="left: calc(50% + ${c.toFixed(1)}px); top: calc(50% + ${u.toFixed(1)}px);">
      <span class="flex items-center gap-1 px-2 py-0.5 rounded-full ${y?"bg-success text-on-success":"bg-light-error text-light-on-error"} font-label text-label-sm whitespace-nowrap shadow">${p("person_pin_circle","text-[14px]")}You (${o>=1e3?`${(o/1e3).toFixed(1)}km`:`${o}m`})</span>
      <span class="w-2 h-2 rounded-full ${y?"bg-success":"bg-light-error"} mt-0.5"></span></div>`}return`<div class="relative h-56 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center overflow-hidden">
    <div class="absolute w-44 h-44 rounded-full border-2 border-light-primary-container/30 pulse-ring"></div>
    <div class="w-44 h-44 rounded-full border-2 border-dashed border-light-primary-container bg-info-container/40 flex items-center justify-center relative">
      <div class="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center">${p("apartment","text-[24px]")}</div>
    </div>
    ${s}
    <span class="absolute bottom-2.5 left-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(Pe(e.latitude,e.longitude))}</span>
    <span class="absolute bottom-2.5 right-3 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">r = ${e.radius_m}m</span>
  </div>`}function Ka(e){const t=e.summary,s=(o,r,a)=>`<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-DEFAULT ${a} font-label text-label-sm tabular-nums">${o}<b>${r}</b></span>`;return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">Daily Attendance Log</h2>
        <p class="${n.hint}">Check-ins verified against Sapphire Technologies geofence policies.</p>
      </div>
      <input id="log-date" type="date" value="${l(e.date)}" max="${V()}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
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
        ${e.records.map(o=>`<tr class="hover:bg-light-surface-container-low">
          <td class="${n.td}"><div class="flex items-center gap-2.5">${te(o.user,"w-8 h-8","text-label-sm")}<span class="font-title text-title-sm">${l(o.user?.name)} (${l(o.user?.employee_code)})</span></div></td>
          <td class="${n.tdMono}">${l(C(o.check_in_at))}</td>
          <td class="${n.tdMono}">${o.check_out_at?l(C(o.check_out_at)):'<span class="text-light-outline">Active</span>'}</td>
          <td class="${n.tdMono}">${o.check_in_distance_m!=null?`${o.check_in_distance_m}m`:"—"}</td>
          <td class="px-4 py-3.5">${Ne({...o,check_in_distance_m:null})}</td>
        </tr>`).join("")}
      </tbody></table></div>`:U("event_busy","No check-ins for this date")}`}function Za(e){if(!e.length)return"";const t=new Date,s=new Date(t.getFullYear(),t.getMonth()+1,0).toLocaleDateString("en-GB",{day:"numeric",month:"short"});return`<section class="m-4 p-4 rounded-DEFAULT border border-warning/40 bg-warning-container/40 flex flex-col gap-3">
    <div class="flex items-start gap-2">
      ${p("event_busy","text-[20px] text-on-warning-container shrink-0")}
      <div><p class="font-title text-title-sm text-light-on-surface">Missed days this month (${e.length})</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">You didn't check in on these days. You can turn them into Annual Leave until ${l(s)}; after that they can't be changed.</p></div>
    </div>
    <ul class="flex flex-col divide-y divide-light-outline-variant/60">
      ${e.map(o=>`<li class="flex flex-wrap items-center justify-between gap-2 py-2">
        <span class="font-mono text-mono-md tabular-nums">${l(ae(o))}</span>
        <a href="#/leave/request?type=annual&date=${l(o)}" class="${n.btnSecondarySm}">${p("beach_access","text-[18px]")}Use annual leave</a>
      </li>`).join("")}
    </ul>
  </section>`}function Ja(e){return`
    <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 class="font-headline text-headline-sm text-light-on-surface">My Attendance History</h2>
        <p class="${n.hint}">Your geo-fenced check-in and check-out logs.</p>
      </div>
      <input id="history-month" type="month" value="${l(e.month)}" max="${V().slice(0,7)}" class="px-3 py-1.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-md tabular-nums">
    </div>
    ${Za(e.missed_days||[])}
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
      </tbody></table></div>`:U("event_busy","No attendance records this month")}`}function Qa(){const e=`${V().slice(0,7)}-01`;H({title:"Export attendance log",subtitle:"Download a CSV for payroll or audits.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      <div class="grid grid-cols-2 gap-3">
        ${f("From",x("from",{type:"date",value:e}))}
        ${f("To",x("to",{type:"date",value:V()}))}
      </div>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("download","text-[18px]")}Export CSV</button>
      </div></form>`,onMount:({el:t,close:s})=>{const o=t.querySelector("form");o.addEventListener("submit",async r=>{r.preventDefault(),await M(o.querySelector("[type=submit]"),async()=>{try{const a=await T("/attendance/export",{from:o.elements.from.value,to:o.elements.to.value});await kt("\uFEFF"+a.content,a.filename)&&(w("Attendance log exported."),s())}catch(a){j(o,a)}})})}})}let ue="pending";const Ie=["wfh","half_day"],yt=e=>{const t=e.start_date===e.end_date,s=e.duration_type!=="full"?` · ${e.duration_type==="first_half"?"1st half":"2nd half"}`:"",o=e.annual_days_charged?` · −${D(e.annual_days_charged)} annual`:e.salary_days_charged?` · −${D(e.salary_days_charged)}d salary`:"";return`${t?ae(e.start_date):`${Dt(e.start_date)} – ${ae(e.end_date)}`} (${D(e.days)}d)${s}${o}`};function Ut(e){return e.status==="pending"&&e.can_decide?`<div class="inline-flex items-center gap-2">
      <button type="button" data-approve="${e.id}" class="px-3 py-1 rounded-DEFAULT bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:bg-light-primary">Approve</button>
      <button type="button" data-decline="${e.id}" class="px-3 py-1 rounded-DEFAULT border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low">Decline</button></div>`:e.status==="pending"?`<span class="font-label text-label-sm text-on-warning-container">Awaiting ${l(e.approver_label)}</span>`:e.status==="cancelled"?'<span class="font-label text-label-sm text-light-on-surface-variant">Withdrawn</span>':`<span class="font-label text-label-sm text-light-on-surface-variant">${e.status==="approved"?"Approved":"Declined"} · ${l(e.approver_label)}</span>`}function Ot(e,t){_(e,"click","[data-approve]",(s,o)=>bt(o.dataset.approve,"approve",t)),_(e,"click","[data-decline]",(s,o)=>bt(o.dataset.decline,"decline",t))}async function re(){const e=le(),t=ee(e?"Leave Types & Policy Management":"My Leave Requests");t.innerHTML=O();let s=[],o=[],r=[];try{const i=[T("/leave/balances")];e?i.push(T("/leave-types"),T("/leave/requests",{status:ue})):i.push(T("/leave/requests/me"));const c=await Promise.all(i);o=c[0].balances,e?(s=c[1].leave_types,r=c[2].requests):r=c[1].requests}catch(i){t.innerHTML=z(i),t.querySelector('[data-action="retry"]').onclick=re;return}const a=Object.fromEntries(o.map(i=>[i.leave_type_id,i]));e?t.innerHTML=`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">Company Leave Policies</h1>
          <p class="${n.hint}">Leave entitlements, carry-over rules, and approval workflows for Sapphire Technologies.</p>
        </div>
        <div class="flex items-center gap-3">
          <button type="button" data-action="add-type" class="${n.btnSecondary}">${p("add","text-[18px]")}<span>Add Leave Type</span></button>
          ${Y()?"":`<a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>`}
        </div>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${s.map(i=>{const c=a[i.id];return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4 ${i.is_active?"":"opacity-60"}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-title text-title-md text-light-on-surface">${l(i.name)}</span>
                <div class="flex items-center gap-1">${i.is_active?A(i.tag_label,i.is_paid?"success":"neutral"):A("Archived","neutral")}
                  <button type="button" data-edit-type="${i.id}" class="${n.btnIcon} w-7 h-7" aria-label="Edit ${l(i.name)}" title="Edit policy">${p("edit","text-[16px]")}</button></div>
              </div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${Ie.includes(i.code)?"2 = 1 Annual":`${i.days_per_year} Days`}<span class="font-body text-body-sm text-light-on-surface-variant"> ${Ie.includes(i.code)?"day":l(i.unit_label)}</span></p>
              <p class="${n.hint}">${l(i.description||"")}</p>
              ${i.carry_over_max?`<span class="self-start">${A("Unused days carry over","info")}</span>`:""}
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">${c?"Your Balance":"Entitlement"}</span>
              <span class="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">${c?c.is_unit?`${D(c.units_used)} used`:`${D(c.remaining)} Days Left`:Ie.includes(i.code)?"No fixed quota":`${i.days_per_year} Days / yr`}</span>
            </div>
          </article>`}).join("")}
      </section>
      <section class="${n.card} overflow-hidden">
        <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-headline text-headline-sm text-light-on-surface">Leave Requests &amp; Policy Compliance</h2>
          <div class="flex items-center gap-3">
            <span class="font-mono text-mono-sm text-light-on-surface-variant">Showing ${r.length} ${ue==="all"?"":ue} request${r.length===1?"":"s"}</span>
            <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
              ${["pending","approved","declined","all"].map(i=>`<button type="button" data-filter="${i}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${i===ue?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${i}</button>`).join("")}
            </div>
          </div>
        </div>
        ${r.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
          <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
            <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
            <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
          </tr></thead>
          <tbody class="divide-y divide-light-outline-variant">
            ${r.map(i=>`<tr class="align-top">
              <td class="${n.td}"><div class="flex items-center gap-2.5">${te(i.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(i.user?.name)} (${l(i.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${l(i.reason)}">${l(i.reason)}</p></div></div></td>
              <td class="${n.td}">${l(i.leave_type.name)}</td>
              <td class="${n.tdMono}">${l(yt(i))}</td>
              <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${l(i.policy_check||"—")}${i.has_document?`<button type="button" data-doc="${i.id}" data-name="${l(i.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Document</button>`:""}</td>
              <td class="px-4 py-3.5">${Ge(i.status)}${i.decision_note?`<p class="${n.hint} mt-1">${l(i.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${Ut(i)}</td>
            </tr>`).join("")}
          </tbody></table></div>`:U("inbox",`No ${ue==="all"?"":ue} leave requests`)}
      </section>`:t.innerHTML=`
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-md text-light-on-surface">My Leave Entitlements</h1>
          <p class="${n.hint}">Available balances and leave types according to Sapphire Technologies ${new Date().getFullYear()} policy.</p>
        </div>
        <a href="#/leave/request" class="${n.btnPrimary}">${p("event_available","text-[18px]")}<span>Request Leave</span></a>
      </div>
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        ${o.map(i=>{if(i.is_unit)return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4">
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${l(i.name)}</span>${A(i.tag_label,"info")}</div>
                <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${D(i.units_used)}<span class="font-body text-body-sm text-light-on-surface-variant"> used this year</span></p>
                <p class="${n.hint}">Every 2 Work From Home / Half Days = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted.</p>
              </div>
              <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
                <span class="text-light-on-surface-variant">Pending</span>
                <span class="font-mono text-mono-md tabular-nums">${D(i.pending)}</span>
              </div>
            </article>`;const c=i.code==="parental",u=[`${D(i.base_quota??i.quota)} days/yr${i.custom_allowance?" (your personal allowance)":""}`,i.adjusted?`${i.adjusted>0?"+":"−"}${D(Math.abs(i.adjusted))} adjusted by HR this year`:null,i.carried_over?`+${D(i.carried_over)} carried over from last year`:null,i.requires_document_after_days?`Medical document for more than ${i.requires_document_after_days-1} consecutive days`:null,i.code==="sick"?"Approved by Team Lead":null,i.used_by_wfh_half_day?`${D(i.used_by_wfh_half_day)} used by Work From Home / Half Days`:null].filter(Boolean).join(" · ");return`<article class="h-full ${n.card} p-5 flex flex-col justify-between gap-4">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2"><span class="font-title text-title-md">${l(i.name)}</span>${A(c?"Eligible":i.tag_label,"success")}</div>
              <p class="font-headline text-headline-lg text-light-primary-container tabular-nums">${D(i.remaining)} Days<span class="font-body text-body-sm text-light-on-surface-variant"> ${c&&i.quota<=14?"Paternity":"left"}</span></p>
              <p class="${n.hint}">${l(c?"Confirmed permanent employee benefit.":u)}</p>
            </div>
            <div class="pt-3 border-t border-light-outline-variant flex items-center justify-between text-body-sm">
              <span class="text-light-on-surface-variant">Used / Pending</span>
              <span class="font-mono text-mono-md tabular-nums">${D(i.used)} / ${D(i.pending)}</span>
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
            ${r.map(i=>`<tr>
              <td class="${n.td}">${l(i.leave_type.name)}<p class="${n.hint} max-w-xs truncate" title="${l(i.reason)}">${l(i.reason)}</p></td>
              <td class="${n.tdMono}">${l(yt(i))}</td>
              <td class="${n.td}">${l(i.approver_label||"—")}</td>
              <td class="px-4 py-3.5">${Ge(i.status)}${i.decision_note?`<p class="${n.hint} mt-1">${l(i.decision_note)}</p>`:""}</td>
              <td class="px-4 py-3.5 text-right">${i.status==="pending"?`<button type="button" data-cancel="${i.id}" class="${n.btnDangerSm}">Withdraw</button>`:""}</td>
            </tr>`).join("")}
          </tbody></table></div>`:U("beach_access","No leave requests yet","Your requests and their approval status will appear here.")}
      </section>`,_(t,"click","[data-filter]",(i,c)=>{ue=c.dataset.filter,re()}),Ot(t,re),_(t,"click","[data-cancel]",async(i,c)=>{if(await ie({title:"Withdraw leave request?",message:"Your manager will no longer see this request.",confirmText:"Withdraw",danger:!0}))try{const u=await R(`/leave/requests/${c.dataset.cancel}/cancel`);w(u.message),re()}catch(u){w(u.message,"error")}}),_(t,"click",'[data-action="add-type"]',()=>xt()),_(t,"click","[data-edit-type]",(i,c)=>xt(s.find(u=>String(u.id)===c.dataset.editType)))}function bt(e,t,s=re){const o=t==="approve";H({title:o?"Approve leave request":"Decline leave request",subtitle:"The employee is notified in the app, with a pop-up and by email, including your note.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${f(o?"Note (optional)":"Reason (optional)",ye("note",{rows:3,placeholder:o?"e.g., Enjoy your time off — please hand over the release tasks to Talha.":"e.g., Overlaps with release week — please pick other dates."}))}
      <p data-count class="${n.hint} -mt-2 text-right tabular-nums">0 / 191</p>
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        ${o?`<button type="submit" class="${n.btnPrimarySm}">${p("check","text-[18px]")}Approve Request</button>`:`<button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${p("block","text-[18px]")}Decline Request</button>`}
      </div></form>`,onMount:({el:r,close:a})=>{const i=r.querySelector("form"),c=i.elements.note;c.maxLength=191,c.addEventListener("input",()=>{r.querySelector("[data-count]").textContent=`${c.value.length} / 191`}),i.addEventListener("submit",async u=>{u.preventDefault(),await M(i.querySelector("[type=submit]"),async()=>{try{const d=await R(`/leave/requests/${e}/${t}`,N(i));w(d.message),a(),s()}catch(d){j(i,d)}})})}})}function xt(e=null){H({title:e?`Edit ${e.name}`:"Add leave type",subtitle:"Entitlement and approval rules applied to every request.",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>
      ${f("Name",x("name",{placeholder:"e.g., Bereavement Leave"}),{required:!0})}
      ${f("Code",x("code",{placeholder:"auto from name",mono:!0}),{hint:"Short identifier, e.g. bereavement"})}
      ${f("Days per year",x("days_per_year",{type:"number",attrs:'min="0" max="366"',mono:!0}),{required:!0})}
      ${f("Unit label",x("unit_label",{placeholder:"/ yr"}))}
      ${f("Document required after (days)",x("requires_document_after_days",{type:"number",attrs:'min="1"',mono:!0}),{hint:"Empty = never required"})}
      ${f("Max carry-over (days)",x("carry_over_max",{type:"number",attrs:'min="0"',mono:!0}))}
      ${f("Badge label",x("tag_label",{placeholder:"Paid"}))}
      ${f("Description",ye("description",{rows:2}),{span:"sm:col-span-2"})}
      <label class="flex items-center gap-2"><input type="checkbox" name="is_paid" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Paid leave</span></label>
      <label class="flex items-center gap-2"><input type="checkbox" name="is_active" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Active (employees can request it)</span></label>
      <div class="sm:col-span-2 flex justify-between gap-3 pt-4 border-t border-light-outline-variant">
        ${e?`<button type="button" data-delete class="${n.btnDangerSm}">${p("delete","text-[16px]")}Delete / archive</button>`:"<span></span>"}
        <div class="flex gap-3"><button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save Policy</button></div>
      </div></form>`,onMount:({el:t,close:s})=>{const o=t.querySelector("form");ge(o,e||{is_paid:!0,is_active:!0,unit_label:"/ yr",notice_hours:0,carry_over_max:0}),o.addEventListener("submit",async r=>{r.preventDefault();const a=N(o);["days_per_year","requires_document_after_days","carry_over_max"].forEach(i=>{a[i]!==null&&(a[i]=Number(a[i]))}),await M(o.querySelector("[type=submit]"),async()=>{try{const i=e?await X(`/leave-types/${e.id}`,a):await R("/leave-types",a);w(i.message),s(),await G(),re()}catch(i){j(o,i)}})}),t.querySelector("[data-delete]")?.addEventListener("click",async()=>{if(await ie({title:`Delete ${e.name}?`,message:"Types with existing requests are archived instead of deleted.",confirmText:"Delete",danger:!0}))try{const r=await he(`/leave-types/${e.id}`);w(r.message),s(),await G(),re()}catch(r){w(r.message,"error")}})}})}const vt=e=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`;function Xa(){const e=new Date;for(e.setDate(e.getDate()+3);e.getDay()===0||e.getDay()===6;)e.setDate(e.getDate()+1);return e}async function Bt(){const e=`${V().slice(0,7)}-01`,t=new URLSearchParams(location.hash.split("?")[1]||""),s=ee("Request Leave");s.innerHTML=O();let o,r;try{[{balances:o},r]=await Promise.all([T("/leave/balances"),T("/me/profile")])}catch(S){s.innerHTML=z(S),s.querySelector('[data-action="retry"]').onclick=Bt;return}const a=r.employee.manager,i=o.find(S=>S.code==="annual")?.available??0,c=o.find(S=>S.code===t.get("type"))?.leave_type_id??o[0]?.leave_type_id,u=(L.lookups?.colleagues||[]).filter(S=>S.id!==L.user.id),d=Xa(),h=new Date(d);for(h.setDate(h.getDate()+2);h.getDay()===0||h.getDay()===6;)h.setDate(h.getDate()+1);s.innerHTML=`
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
              ${P("leave_type_id",o.map(S=>[S.leave_type_id,S.is_unit?`${S.name} (${D(S.units_used)} used this year)`:`${S.name} (${D(S.available)} days ${S.code==="parental"&&S.quota<=14?"Paternity":"left"})`]),c)}
              <span id="type-hint" class="${n.hint}"></span>
            </label>
            <div data-duration-wrap class="hidden">${f("Which half?",P("duration_type",[["full","Full Day(s)"],["first_half","First Half (morning)"],["second_half","Second Half (afternoon)"]],"full"),{required:!0,hint:"Every 2 Half Days / Work From Home days = 1 Annual Leave day."})}</div>
            ${f("Start Date",x("start_date",{type:"date",value:vt(d),attrs:`min="${e}"`}),{required:!0,hint:"Missed a day? You can pick past days from this month."})}
            ${f("End Date",x("end_date",{type:"date",value:vt(h),attrs:`min="${e}"`}),{required:!0,hint:"Weekends and company holidays are excluded automatically."})}
            ${f("Reason for Leave",ye("reason",{rows:3,placeholder:"Briefly explain your leave request for your line manager..."}),{required:!0,span:"sm:col-span-2",hint:`Visible to your reporting manager${a?` (${a.name})`:""} and HR Admin.`})}
          </div>
        </section>
        <section class="${n.card} p-6 flex flex-col gap-5">
          <header class="${n.sectionHead}">${p("assignment_ind","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">2. Work Handover &amp; Supporting Documents</h2></header>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${f("Backup Colleague",P("backup_user_id",[["","No backup needed"],...u.map(S=>[S.id,`${S.name} (${S.employee_code})${S.department?` — ${S.department}`:""}`])]),{hint:"Recommended for absences longer than 2 working days."})}
            ${f("Emergency Contact Number",x("emergency_contact",{type:"tel",value:r.employee.phone||"",placeholder:"+92 300 0000000",mono:!0}),{hint:"Used only for urgent production escalations."})}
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
    </form>`;const y=s.querySelector("form");/^\d{4}-\d{2}-\d{2}$/.test(t.get("date")||"")&&(y.elements.start_date.value=t.get("date"),y.elements.end_date.value=t.get("date"));const m=s.querySelector("#summary"),g=y.elements.document,b=s.querySelector("[data-dropzone]");let k=null,v=0;const $=S=>{k=S,s.querySelector("#file-label").textContent=S?`${S.name} · ${Math.max(1,Math.round(S.size/1024))} KB`:"Attach PDF or Image (Max 5 MB)",s.querySelector('[data-action="clear-file"]').classList.toggle("hidden",!S),S||(g.value=""),F()};g.addEventListener("change",()=>$(g.files[0]||null)),s.querySelector('[data-action="clear-file"]').addEventListener("click",()=>$(null)),b.addEventListener("dragover",S=>{S.preventDefault(),b.classList.add("border-light-primary-container")}),b.addEventListener("dragleave",()=>b.classList.remove("border-light-primary-container")),b.addEventListener("drop",S=>{S.preventDefault(),b.classList.remove("border-light-primary-container"),S.dataTransfer.files[0]&&$(S.dataTransfer.files[0])});const E=()=>{const S=o.find(W=>String(W.leave_type_id)===y.elements.leave_type_id.value);s.querySelector("#type-hint").textContent=S?`Policy: ${S.description||""}`:""};async function F(){E();const W=o.find(I=>String(I.leave_type_id)===y.elements.leave_type_id.value)?.code==="half_day";s.querySelector("[data-duration-wrap]").classList.toggle("hidden",!W),W&&y.elements.duration_type.value==="full"&&(y.elements.duration_type.value="first_half"),W||(y.elements.duration_type.value="full"),y.elements.end_date.closest("label").classList.toggle("hidden",W);const J=N(y);if(W&&(y.elements.end_date.value=J.start_date||"",J.end_date=J.start_date),!J.start_date||!J.end_date)return;const lt=++v;m.innerHTML=`<div class="${n.hint} flex items-center gap-2">${p("progress_activity","text-[16px] spin")}Checking policy…</div>`;try{const I=await R("/leave/requests/preview",{leave_type_id:Number(J.leave_type_id),duration_type:J.duration_type,start_date:J.start_date,end_date:J.end_date,has_document:!!k});if(lt!==v)return;m.innerHTML=`
        ${I.is_unit?`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested</span><span class="font-mono text-mono-md tabular-nums">${D(I.days)} Day${I.days===1?"":"s"}</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Annual Leave left</span><span class="font-mono text-mono-md tabular-nums">${D(i)} Days</span></div>
          <p class="${n.hint}">Every 2 Work From Home / Half Days (any dates) = 1 Annual Leave day. With no annual leave left, 1 day salary is deducted instead.</p>
        </div>`:`<div class="flex flex-col gap-2.5 p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant">
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Available Balance</span><span class="font-mono text-mono-md tabular-nums">${D(I.available)} Days</span></div>
          <div class="flex justify-between font-body text-body-md"><span class="text-light-on-surface-variant">Requested Duration</span><span class="font-mono text-mono-md tabular-nums">${D(I.days)} Days</span></div>
          <div class="flex justify-between font-body text-body-md pt-2.5 border-t border-light-outline-variant"><span class="font-title text-title-sm">Remaining Balance</span><span class="font-mono text-mono-md tabular-nums font-semibold ${I.ok?"text-light-primary-container":"text-light-error"}">${D(I.remaining_after)} Days</span></div>
        </div>`}
        ${I.excluded_dates.length?`<p class="${n.hint}">Excluded (weekends/holidays): ${I.excluded_dates.map(we=>l(ae(we))).join(", ")}</p>`:""}
        <div class="flex flex-col gap-2">
          <span class="${n.dt}">Policy Compliance</span>
          ${I.checks.map(we=>`<div class="flex items-start gap-2 font-body text-body-sm ${we.ok?"text-on-success-container":"text-light-error"}">${p(we.ok?"check_circle":"cancel","text-[18px] shrink-0")}<span>${l(we.label)}</span></div>`).join("")}
          <div class="flex items-start gap-2 font-body text-body-sm text-light-on-surface-variant">${p("supervisor_account","text-[18px] shrink-0")}<span>Approval by ${l(I.approver_label||"HR Manager")}</span></div>
        </div>`,y.querySelector("[type=submit]").disabled=!I.ok}catch(I){if(lt!==v)return;m.innerHTML=`<div class="flex items-start gap-2 font-body text-body-sm text-light-error">${p("error","text-[18px]")}<span>${l(I.messages.join(" "))}</span></div>`,y.querySelector("[type=submit]").disabled=!0}}y.addEventListener("change",S=>{S.target.name!=="document"&&F()}),F(),y.addEventListener("submit",async S=>{S.preventDefault();const W=N(y);if(!W.reason){j(y,{errors:{reason:["Please give a reason for your leave request."]}});return}await M(y.querySelector("[type=submit]"),async()=>{try{const ce={...W,leave_type_id:Number(W.leave_type_id),backup_user_id:W.backup_user_id?Number(W.backup_user_id):null};k&&(ce.document=await Xe(k,5*1048576));const J=await R("/leave/requests",ce);w(J.message),K("#/leave")}catch(ce){j(y,ce.errors?ce:{message:ce.message})}})})}async function De(){const e=ee("RBAC & Policies");e.innerHTML=O();let t,s,o,r,a;try{[{geofences:t},{departments:s},{shifts:o},{employees:r},a]=await Promise.all([T("/geofences"),T("/departments"),T("/shifts"),T("/employees",{status:"active"}),T("/settings/work-time")])}catch(m){e.innerHTML=z(m),e.querySelector('[data-action="retry"]').onclick=De;return}const i=m=>r.filter(g=>g.role===m).length,c=r.filter(m=>["superadmin","hr_manager"].includes(m.role));e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">RBAC &amp; Policies</h1>
      <p class="${n.hint}">Role-based access, geofence zones, departments and shift schedules used across Sapphire EMS.</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-4 flex flex-col gap-4">
        <article class="${n.card} p-5 flex flex-col gap-4">
          <header class="flex items-center gap-2 pb-3 border-b border-light-outline-variant">${p("admin_panel_settings","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Role-Based Access</h2></header>
          <div class="grid grid-cols-2 gap-3">
            ${[["superadmin","bg-light-primary-container text-light-on-primary-container"],["hr_manager","bg-info-container text-on-info-container"],["team_lead","bg-warning-container text-on-warning-container"],["employee","bg-success-container text-on-success-container"]].map(([m,g])=>`<div class="p-3 rounded-DEFAULT ${g}"><span class="block font-label text-label-sm">${Je[m]}s</span><span class="font-headline text-headline-md tabular-nums">${i(m)}</span></div>`).join("")}
          </div>
          <ul class="flex flex-col gap-3 text-body-sm">
            <li class="flex gap-2">${p("shield_lock","text-[18px] text-light-primary-container shrink-0")}<span><b>Super Admin</b> — every screen and action, including geofence zones, departments, shifts and Super Admin accounts. Approves HR Managers' leave.</span></li>
            <li class="flex gap-2">${p("shield_person","text-[18px] text-light-primary-container shrink-0")}<span><b>HR Manager</b> — directory, registration, payroll, leave policies, events, attendance log &amp; exports. Approves annual leave and Team Leads' leave.</span></li>
            <li class="flex gap-2">${p("groups","text-[18px] text-light-primary-container shrink-0")}<span><b>Team Lead</b> — self-service plus their team's attendance; approves the team's sick leave.</span></li>
            <li class="flex gap-2">${p("person","text-[18px] text-light-primary-container shrink-0")}<span><b>Employee</b> — own profile, geo-fenced check-in, leave requests, events &amp; RSVPs.</span></li>
          </ul>
          <div class="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
            <span class="${n.dt}">Super Admins &amp; HR Managers</span>
            ${c.map(m=>`<a href="#/employees/${m.id}" class="flex items-center gap-2.5 p-2 rounded-DEFAULT hover:bg-light-surface-container-low">${te(m,"w-8 h-8","text-label-sm")}<span class="min-w-0"><span class="block font-title text-title-sm truncate">${l(m.name)}</span><span class="block font-mono text-mono-sm text-light-on-surface-variant">${l(m.employee_code)} · ${l(m.role_label)}</span></span></a>`).join("")}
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
            ${f("Office start time",x("start_time",{type:"time",value:a.start_time}),{required:!0})}
            ${f("Office end time",x("end_time",{type:"time",value:a.end_time}),{required:!0,hint:"Checking out before this counts as leaving early."})}
            ${f("Grace period (minutes)",x("grace_minutes",{type:"number",value:a.grace_minutes,mono:!0,attrs:'min="0" max="240"'}),{required:!0})}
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
              ${t.map(m=>`<tr>
                <td class="${n.td}"><p class="font-title text-title-sm">${l(m.name)}</p><p class="${n.hint}">${l(m.address||"")}</p></td>
                <td class="${n.tdMono} text-mono-sm">${m.is_remote_exempt?A("Remote exempt","info"):l(Pe(m.latitude,m.longitude))}</td>
                <td class="${n.tdMono}">${m.is_remote_exempt?"—":`${m.radius_m}m`}</td>
                <td class="${n.tdMono}">${m.grace_minutes}m</td>
                <td class="${n.tdMono}">${m.employees}</td>
                <td class="px-4 py-3.5 text-right whitespace-nowrap">${Ue("zone",m.id)}</td></tr>`).join("")}
            </tbody></table></div>`:U("location_off","No zones")}
        </article>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("corporate_fare","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Departments</h2></div>
              <button type="button" data-add="dept" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${s.map(m=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${l(m.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant">${l(m.code||"—")} · ${m.users_count} staff</p></div>
                <div class="whitespace-nowrap">${Ue("dept",m.id)}</div></li>`).join("")}
            </ul>
          </article>
          <article class="${n.card} overflow-hidden">
            <div class="p-5 border-b border-light-outline-variant flex items-center justify-between gap-3">
              <div class="flex items-center gap-2">${p("schedule","text-[20px] text-light-primary-container")}<h2 class="font-title text-title-md">Shift Schedules</h2></div>
              <button type="button" data-add="shift" class="${n.btnSecondarySm}">${p("add","text-[18px]")}Add</button>
            </div>
            <ul class="divide-y divide-light-outline-variant">
              ${o.map(m=>`<li class="px-5 py-3 flex items-center justify-between gap-3">
                <div><p class="font-title text-title-sm">${l(m.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${l(C(m.start_time))} – ${l(C(m.end_time))}</p></div>
                <div class="whitespace-nowrap">${Ue("shift",m.id)}</div></li>`).join("")}
            </ul>
          </article>
        </div>
      </section>
    </div>`;const u=e.querySelector("#work-time"),d=()=>{const m=N(u),[g,b]=(m.start_time||"00:00").split(":").map(Number),k=new Date(2e3,0,1,g,b+Number(m.grace_minutes||0));e.querySelector("#wt-summary").textContent=`Check-ins up to ${C(`${String(k.getHours()).padStart(2,"0")}:${String(k.getMinutes()).padStart(2,"0")}`)} are on time; later is late (1 point). Late + leaving before ${C(m.end_time||"00:00")} = 2 points. 5 points in a row deduct 1 day of salary.`};u.addEventListener("input",d),d(),u.addEventListener("submit",async m=>{m.preventDefault();const g=N(u);await M(u.querySelector("[type=submit]"),async()=>{try{const b=await X("/settings/work-time",{...g,grace_minutes:Number(g.grace_minutes),shift_id:a.shift_id});w(b.message),await G(),De()}catch(b){j(u,b)}})});const h={zone:t,dept:s,shift:o},y=(m,g)=>h[m].find(b=>String(b.id)===String(g));_(e,"click","[data-add]",(m,g)=>$t(g.dataset.add)),_(e,"click","[data-edit]",(m,g)=>$t(g.dataset.edit,y(g.dataset.edit,g.dataset.id))),_(e,"click","[data-remove]",async(m,g)=>{const b=g.dataset.remove,k=y(b,g.dataset.id);if(await ie({title:`Delete ${k.name}?`,message:"Employees linked to it will be left unassigned.",confirmText:"Delete",danger:!0}))try{const v=await he(`${ze[b]}/${k.id}`);w(v.message),await G(),De()}catch(v){w(v.message,"error")}})}const ze={zone:"/geofences",dept:"/departments",shift:"/shifts"},Ue=(e,t)=>`
  <button type="button" data-edit="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8" aria-label="Edit" title="Edit">${p("edit","text-[18px]")}</button>
  <button type="button" data-remove="${e}" data-id="${t}" class="${n.btnIcon} w-8 h-8 hover:!text-light-error" aria-label="Delete" title="Delete">${p("delete","text-[18px]")}</button>`;function $t(e,t=null){const s={zone:"geofence zone",dept:"department",shift:"shift"},o={zone:`${f("Zone name",x("name",{placeholder:"Sapphire Office — Lahore HQ"}),{required:!0,span:"sm:col-span-2"})}
      ${f("Address",x("address",{placeholder:"Gulberg III, Lahore"}),{span:"sm:col-span-2"})}
      ${f("Center latitude",x("latitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${f("Center longitude",x("longitude",{type:"number",mono:!0,attrs:'step="0.000001"'}))}
      ${f("Allowed radius (m)",x("radius_m",{type:"number",mono:!0,attrs:'min="10"'}),{required:!0})}
      ${f("Late grace (mins)",x("grace_minutes",{type:"number",mono:!0,attrs:'min="0"'}),{required:!0})}
      <label class="sm:col-span-2 flex items-center gap-2"><input type="checkbox" name="is_remote_exempt" class="w-5 h-5 rounded-sm border-light-outline-variant text-light-primary-container"><span class="${n.label}">Remote exempt (check in from anywhere)</span></label>`,dept:`${f("Department name",x("name"),{required:!0})}${f("Code",x("code",{mono:!0,placeholder:"SE"}))}`,shift:`${f("Shift name",x("name",{placeholder:"Shift 3"}),{required:!0,span:"sm:col-span-2"})}
      ${f("Start time",x("start_time",{type:"time"}),{required:!0})}${f("End time",x("end_time",{type:"time"}),{required:!0})}`};H({title:`${t?"Edit":"Add"} ${s[e]}`,width:"max-w-lg",body:`<form class="grid grid-cols-1 sm:grid-cols-2 gap-4" novalidate>${o[e]}
      <div class="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="${n.btnPrimarySm}">${p("save","text-[18px]")}Save</button>
      </div></form>`,onMount:({el:r,close:a})=>{const i=r.querySelector("form");ge(i,t||(e==="zone"?{radius_m:150,grace_minutes:15}:{})),i.addEventListener("submit",async c=>{c.preventDefault();const u=N(i);e==="zone"&&["latitude","longitude","radius_m","grace_minutes"].forEach(d=>{u[d]!==null&&(u[d]=Number(u[d]))}),await M(i.querySelector("[type=submit]"),async()=>{try{const d=t?await X(`${ze[e]}/${t.id}`,u):await R(ze[e],u);w(d.message),a(),await G(),De()}catch(d){j(i,d)}})})}})}let Le="pending";const en=e=>(e.start_date===e.end_date?ae(e.start_date):`${Dt(e.start_date)} – ${ae(e.end_date)}`)+` (${D(e.days)}d)`;async function Me(){const e=ee("Team & Approvals");e.innerHTML=O();let t,s;try{[t,{requests:s}]=await Promise.all([T("/team/members"),T("/team/leave-requests",{status:Le})])}catch(a){e.innerHTML=z(a),e.querySelector('[data-action="retry"]').onclick=Me;return}const o=s.filter(a=>a.can_decide).length,r=t.members.filter(a=>a.today).length;e.innerHTML=`
    <div>
      <h1 class="font-headline text-headline-md text-light-on-surface">My Team</h1>
      <p class="${n.hint}">Sick leave requests from your team come to you for approval. Other leave types are approved by HR.</p>
    </div>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="${n.card} p-5"><span class="${n.dt}">Team Members</span><p class="font-headline text-headline-lg tabular-nums">${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Checked In Today</span><p class="font-headline text-headline-lg tabular-nums">${r} / ${t.members.length}</p></div>
      <div class="${n.card} p-5"><span class="${n.dt}">Awaiting Your Approval</span><p class="font-headline text-headline-lg tabular-nums ${o?"text-on-warning-container":""}">${o}</p></div>
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-headline text-headline-sm text-light-on-surface">Team Leave Requests</h2>
        <div class="inline-flex items-center bg-light-surface-container p-1 rounded-DEFAULT border border-light-outline-variant">
          ${["pending","approved","declined","all"].map(a=>`<button type="button" data-filter="${a}" class="px-2.5 py-1 rounded-sm font-label text-label-md capitalize ${a===Le?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${a}</button>`).join("")}
        </div>
      </div>
      ${s.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Employee</th><th scope="col" class="${n.th}">Leave Type</th><th scope="col" class="${n.th}">Dates</th>
          <th scope="col" class="${n.th}">Policy Check</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th} text-right">Actions</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${s.map(a=>`<tr class="align-top">
            <td class="${n.td}"><div class="flex items-center gap-2.5">${te(a.user,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(a.user?.name)} (${l(a.user?.employee_code)})</p><p class="${n.hint} max-w-xs line-clamp-2" title="${l(a.reason)}">${l(a.reason)}</p></div></div></td>
            <td class="${n.td}">${l(a.leave_type.name)}</td>
            <td class="${n.tdMono}">${l(en(a))}</td>
            <td class="px-4 py-3.5 font-body text-body-sm text-on-success-container">${l(a.policy_check||"—")}${a.has_document?`<button type="button" data-doc="${a.id}" data-name="${l(a.document_name||"document")}" class="mt-1 flex items-center gap-1 font-label text-label-sm text-light-primary-container hover:underline">${p("attach_file","text-[14px]")}Medical document</button>`:""}</td>
            <td class="px-4 py-3.5">${Ge(a.status)}${a.decision_note?`<p class="${n.hint} mt-1">${l(a.decision_note)}</p>`:""}</td>
            <td class="px-4 py-3.5 text-right">${Ut(a)}</td>
          </tr>`).join("")}
        </tbody></table></div>`:U("inbox",`No ${Le==="all"?"":Le} team leave requests`)}
    </section>

    <section class="${n.card} overflow-hidden">
      <div class="p-5 border-b border-light-outline-variant"><h2 class="font-headline text-headline-sm text-light-on-surface">Today's Team Attendance</h2></div>
      ${t.members.length?`<div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
          <th scope="col" class="${n.th}">Member</th><th scope="col" class="${n.th}">Check-In</th><th scope="col" class="${n.th}">Check-Out</th><th scope="col" class="${n.th}">Status</th><th scope="col" class="${n.th}">Late Points</th>
        </tr></thead>
        <tbody class="divide-y divide-light-outline-variant">
          ${t.members.map(a=>`<tr>
            <td class="${n.td}"><div class="flex items-center gap-2.5">${te(a,"w-8 h-8","text-label-sm")}<div><p class="font-title text-title-sm">${l(a.name)} (${l(a.employee_code)})</p><p class="${n.hint}">${l(a.designation||"")}</p></div></div></td>
            <td class="${n.tdMono}">${a.today?l(C(a.today.check_in_at)):"—"}</td>
            <td class="${n.tdMono}">${a.today?.check_out_at?l(C(a.today.check_out_at)):"—"}</td>
            <td class="px-4 py-3.5">${a.today?Ne(a.today):A("Not checked in","neutral")}</td>
            <td class="px-4 py-3.5">${a.late_streak?A(`${a.late_streak} / 5 late points`,a.late_streak>=3?"error":"warning"):A("On track","success")}</td>
          </tr>`).join("")}
        </tbody></table></div>`:U("group_off","No team members","HR assigns team members by setting you as their Reporting Line Manager.")}
    </section>`,_(e,"click","[data-filter]",(a,i)=>{Le=i.dataset.filter,Me()}),Ot(e,Me)}const tn=[["pending","Pending"],["approved","Approved"],["rejected","Rejected"]];let Q="pending";async function Wt(){const e=ee("Registrations");e.innerHTML=`
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-headline-md text-light-on-surface">Registration Requests</h1>
        <p class="${n.hint}">People who registered themselves from the sign-in screen. Approving creates their employee account with the password they chose.</p>
      </div>
    </div>
    <div role="tablist" class="flex gap-1 p-1 rounded-DEFAULT bg-light-surface-container w-full sm:w-fit overflow-x-auto">
      ${tn.map(([a,i])=>`<button type="button" role="tab" data-tab="${a}" aria-selected="${a===Q}" class="flex-1 sm:flex-none px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap ${a===Q?"bg-light-surface-container-lowest text-light-on-surface shadow-sm":"text-light-on-surface-variant hover:text-light-on-surface"}">${i}<span data-count="${a}"></span></button>`).join("")}
    </div>
    <div id="reg-list" class="${n.card} overflow-hidden">${O()}</div>`;const t=e.querySelector("#reg-list");let s=[];const o=async()=>{t.innerHTML=O();try{const a=await T("/registrations",{status:Q});s=a.requests,at(a.pending_count),e.querySelector('[data-count="pending"]').innerHTML=a.pending_count?` <span class="ml-1 px-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm tabular-nums">${a.pending_count}</span>`:"",t.innerHTML=s.length?r():U("how_to_reg",Q==="pending"?"No requests waiting":`No ${Q} requests`,Q==="pending"?"New sign-ups from the login page will appear here.":"")}catch(a){t.innerHTML=z(a)}},r=()=>`
    <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead class="bg-light-surface-container-low border-b border-light-outline-variant"><tr>
        <th scope="col" class="${n.th}">Applicant</th><th scope="col" class="${n.th}">Phone</th><th scope="col" class="${n.th}">Department</th>
        <th scope="col" class="${n.th}">Designation</th><th scope="col" class="${n.th}">Submitted</th>
        <th scope="col" class="${n.th}">${Q==="pending"?"":Q==="approved"?"Account":"Reason"}</th>
      </tr></thead>
      <tbody class="divide-y divide-light-outline-variant">
        ${s.map(a=>`
          <tr>
            <td class="${n.td}"><p class="font-title text-title-sm">${l(a.name)}</p><p class="font-mono text-mono-sm text-light-on-surface-variant break-all">${l(a.email)}</p></td>
            <td class="${n.td} font-mono text-mono-sm whitespace-nowrap">${l(a.phone||"—")}</td>
            <td class="${n.td}">${l(a.department||"—")}</td>
            <td class="${n.td}">${l(a.designation||"—")}</td>
            <td class="${n.td} whitespace-nowrap">${oe(a.submitted_at)}</td>
            <td class="px-4 py-3">${Q==="pending"?`<div class="flex justify-end gap-2">
                  <button type="button" data-review="${a.id}" class="${n.btnPrimarySm} whitespace-nowrap">${p("fact_check","text-[18px]")}Review</button>
                  <button type="button" data-reject="${a.id}" class="${n.btnSecondarySm} whitespace-nowrap">${p("block","text-[18px]")}Reject</button>
                </div>`:Q==="approved"?`<div class="flex flex-col gap-0.5">${A("Approved","success")}<span class="font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">Login ID ${l(a.login_id||"—")} · by ${l(a.reviewed_by||"—")}</span>${a.user_id?`<a href="#/employees/${a.user_id}" class="font-label text-label-md text-light-primary-container hover:underline">Open profile</a>`:""}</div>`:`<div class="flex flex-col gap-0.5">${A("Rejected","error")}<span class="font-body text-body-sm text-light-on-surface-variant">${l(a.rejection_reason||"No reason given")} · by ${l(a.reviewed_by||"—")}</span></div>`}
            </td>
          </tr>`).join("")}
      </tbody></table></div>`;_(e,"click","[data-tab]",(a,i)=>{Q=i.dataset.tab,Wt()}),_(e,"click",'[data-action="retry"]',o),_(e,"click","[data-review]",(a,i)=>an(s.find(c=>String(c.id)===i.dataset.review),o)),_(e,"click","[data-reject]",(a,i)=>nn(s.find(c=>String(c.id)===i.dataset.reject),o)),o()}function xe(e,t){return`<div class="flex flex-col gap-0.5"><span class="${n.label}">${l(e)}</span><span class="font-body text-body-md text-light-on-surface break-words">${l(t||"—")}</span></div>`}async function an(e,t){if(!L.lookups)try{await G()}catch{}const s=L.lookups||{departments:[],shifts:[],geofences:[],colleagues:[]},o=Y()?["employee","team_lead","hr_manager"]:["employee","team_lead"],r=s.departments.find(c=>c.id===e.department_id),a=s.colleagues.find(c=>c.role==="team_lead"&&r&&c.department===r.name),i=s.geofences.find(c=>!c.is_remote_exempt);H({title:`Review ${e.name}`,subtitle:`Registered ${ae(e.submitted_at)}. Approving creates the account; they sign in with the password they chose.`,width:"max-w-3xl",body:`<div class="flex flex-col gap-5">
      <section class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-DEFAULT bg-light-surface-container-low">
        ${xe("Email",e.email)}${xe("Phone",e.phone)}${xe("CNIC",e.cnic)}
        ${xe("Date of birth",e.date_of_birth?oe(e.date_of_birth):"")}${xe("Gender",e.gender?e.gender[0].toUpperCase()+e.gender.slice(1):"")}${xe("Address",e.address)}
      </section>
      <form class="flex flex-col gap-4" novalidate>
        <h3 class="font-title text-title-md text-light-on-surface">Employment details</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${f("Access role",P("role",o.map(c=>[c,Je[c]]),"employee"),{required:!0})}
          ${f("Department",P("department_id",[["","No department"],...s.departments.map(c=>[c.id,c.name])],e.department_id??""))}
          ${f("Designation",x("designation",{value:e.designation||"",placeholder:"e.g., Software Engineer"}))}
          ${f("Reporting line manager",P("manager_id",[["","No line manager"],...s.colleagues.map(c=>[c.id,`${c.name} (${c.employee_code})`])],a?.id??""))}
          ${f("Shift schedule",P("shift_id",s.shifts.map(c=>[c.id,`${c.name} (${c.start_time} – ${c.end_time})`]),s.shifts[0]?.id??""))}
          ${f("Work location (geofence)",P("geofence_id",s.geofences.map(c=>[c.id,c.label]),i?.id??""))}
          ${f("Joining date",x("joining_date",{type:"date",value:V()}))}
          ${f("Gross salary (PKR / month)",x("gross_salary",{type:"number",placeholder:"e.g., 120000",mono:!0,attrs:'min="0" step="1000"'}),{hint:"Used for salary deductions. You can set it later."})}
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-light-outline-variant">
          <button type="button" data-close class="${n.btnSecondarySm} justify-center">Cancel</button>
          <button type="submit" class="${n.btnPrimarySm} justify-center">${p("how_to_reg","text-[18px]")}Approve &amp; create account</button>
        </div>
      </form>
    </div>`,onMount:({el:c,close:u})=>{const d=c.querySelector("form");d.addEventListener("submit",async h=>{h.preventDefault(),await M(d.querySelector("[type=submit]"),async()=>{try{const y=await R(`/registrations/${e.id}/approve`,N(d));u(),w(y.message,"success",8e3),G().catch(()=>{}),t()}catch(y){j(d,y)}})})}})}function nn(e,t){H({title:`Reject ${e.name}?`,subtitle:"No account is created. They get an email with your reason.",width:"max-w-md",body:`<form class="flex flex-col gap-4" novalidate>
      ${f("Reason (optional)",ye("reason",{rows:3,placeholder:"e.g., Please register with your Sapphire work email."}))}
      <div class="flex justify-end gap-3 pt-4 border-t border-light-outline-variant">
        <button type="button" data-close class="${n.btnSecondarySm}">Cancel</button>
        <button type="submit" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT bg-light-error text-light-on-error font-label text-label-md hover:opacity-90">${p("block","text-[18px]")}Reject request</button>
      </div></form>`,onMount:({el:s,close:o})=>{const r=s.querySelector("form");r.addEventListener("submit",async a=>{a.preventDefault(),await M(r.querySelector("[type=submit]"),async()=>{try{const i=await R(`/registrations/${e.id}/reject`,N(r));o(),w(i.message),t()}catch(i){j(r,i)}})})}})}const Gt=document.getElementById("app");let it=!1,Ke=null;const be=(e,t="#/company")=>s=>le()?e(s):K(t);B("company",()=>ve());B("events/new",be(()=>st()));B("events/:id/edit",be(e=>st(e.id)));B("employees",be(()=>Ca(),"#/profile"));B("employees/new",be(()=>ot()));B("employees/:id",be(e=>Na(e.id),"#/profile"));B("employees/:id/edit",be(e=>ot(e.id)));B("profile",e=>le()?K(`#/employees/${L.user.id}`):Ra());B("registrations",be(e=>Wt()));B("attendance",()=>$e());B("leave",()=>re());B("leave/request",()=>Y()?K("#/leave"):Bt());B("settings",e=>Y()?De():K("#/company"));B("team",e=>Lt()?Me():K("#/company"));ka(()=>K("#/company"));window.addEventListener("hashchange",()=>{L.user&&nt()});async function Yt(e){L.user=e,ca();try{await G()}catch{L.lookups=null}ba(Gt),it=!0,Ve(),clearInterval(Ke),Ke=setInterval(Ve,3e4),fa(),!location.hash||location.hash==="#/"||location.hash==="#/login"?location.hash="#/company":nt()}function rt(e){ha(),L.user=null,L.lookups=null,it=!1,clearInterval(Ke),La(Gt,{message:e,onSuccess:t=>Yt(t)})}window.addEventListener("sapphire:logout",()=>rt());window.addEventListener("focus",()=>{L.user&&Ve()});window.addEventListener("sapphire:user-updated",()=>{it&&Pt()});Kt(()=>{L.user&&(w("Your session has expired. Please sign in again.","error"),rt())});window.addEventListener("dragover",e=>e.preventDefault());window.addEventListener("drop",e=>{e.target.closest("[data-dropzone]")||e.preventDefault()});(async function(){try{if(await aa()){const t=await T("/auth/me");await Yt(t.user);return}}catch{}rt()})();
