'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), by=id=>document.getElementById(id);
const paths={
map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6 2V5',
book:'M12 6C10 4 6 3 2 4v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2v15',
star:'M12 2l3.2 6.4 7.1 1-5.2 5 .9 7.1-6-3.35-6.25 3.4 1.15-7.1-5.2-5 7.1-1z',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6C12.3 12.3 12 13 12 14m0 3h.01',
pin:'M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 0 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
layers:'M12 3l10 5-10 5L2 8l10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
legend:'M9 5h12M9 12h12M9 19h12M3 5H5M3 12H5M3 19H5',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.5 5.5',x:'M6 6l12 12M6 18 18 6',
ed:'M2 9l10-6 10 6H2Zm3 3v6m4.7-6v6m4.6-6v6m4.7-6v6m-17 3h20',
lab:'M9 3h6M10 3v6L3.5 19A1.4 1.4 0 0 0 5 21h14a1.4 1.4 0 0 0 1.5-2L14 9V3 M7 14h10m-6 3.5h.01',
study:'M4 4h4v16H4zM8 4h4v16H8zM13 5l4-1 4 15-4 1ZM5 16h2m2 0h2m5-7 2-.5',
sv:'M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM2 12c6 2 14 2 20 0M12 12v3',
food:'M3.5 3v5a3.5 3.5 0 0 0 7 0V3M7 3v18M20 3c-4.5 1.5-5.5 6.5-5.5 10H20M20 3v18',
sport:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20M12 2v20M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14',
place:'M12 22V11m0 7c-4 1-10-1-9-6a4 4 0 0 1 3-3 6 6 0 1 1 12 0 4 4 0 0 1 3 3c1 5-5 7-9 6Zm0-3-3-3m3 4 4-4',
home:'M3 21h18M5 21V4q0-1 1-1h12q1 0 1 1v17M9 21v-5h6v5M9 7h1m4 0h1m-6 5h1m4 0h1',
gate:'M3 21V5l18-2v18M3 8l18-2M7 8v13M17 7v14M2 21h6m8 0h6',
metro:'M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM4 11h16M12 3v8M7 14h.2m9.6 0h.2M8 18l-3 3m11-3 3 3',
cross:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
water:'M2 8Q5 4 8 7T16 7Q19 4 22 8M2 13Q5 9 8 12T16 12Q19 9 22 13M2 18Q5 14 8 17T16 17Q19 14 22 18',
clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
copy:'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2ZM4 16c-1 0-1-.5-1-2V5q0-2 2-2h9q2 0 2 2',
link:'M9 15l6-6M8 11l-3 3a4 4 0 1 0 5 6l3-3m-2-10 3-3a4 4 0 1 1 6 5l-3 3',
out:'M14 3h7v7M21 3l-9 9M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
tel:'M5 3h3l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z',
check:'M4 12l5 5 11-11',target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M12 1v3m0 16v3M1 12h3m16 0h3',
pen:'M5 15L17 3q1-1 2 0l2 2q1 1 0 2L9 19l-6 2zM14 6l4 4',
download:'M12 2v13m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
upload:'M12 15V2M7 7l5-5 5 5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
user:'M3 21a9 7 0 0 1 18 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
gear:'M9 2h4v4H9zM6 7h10v9H6zM2 21h20M12 16v5M3 11h3m10 0h5',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-10h.01',
};
function icon(name,size=18,solid=false){return `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.pin}"/></svg>`}
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
function esc(txt){return String(txt??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])}
function button(action,label,cls='',attrs=''){return `<button data-act="${action}" class="${cls}" ${attrs}>${label}</button>`}
const db=window.TJDB,sites=db.sites,geoArt=window.TJMAP,photos=window.TJPHOTOS||{},isLocal=db.edition==='local',all=db.places, ids=new Map(all.map(b=>[b.id,b])), get=k=>ids.get(k);
const hues={ed:['#2468b1','#e6f0fe'],lab:['#6155ae','#efedfc'],study:['#057f91','#e2f5f6'],sv:['#237cc0','#e7f4fe'],food:['#d56a22','#fff0df'],sport:['#19835c','#e6f5ed'],place:['#27845d','#ddf3e4'],home:['#876150','#f7ede6'],gate:['#475e91','#eaf0fa']};
const cats=db.categories,zones=db.zones;
const siteList=Object.keys(sites),areaName=b=>sites[b.site].name,siteShort=s=>sites[s].name.replace(/校区|基地/g,''),whereLabel=b=>siteShort(b.site)+' · '+(b.offmap?'未落图':zones[b.z]);
const drawn=all.filter(b=>!b.offmap),sitePoints=Object.fromEntries(siteList.map(s=>[s,drawn.filter(b=>b.site===s)]));
const categories={ed:'学院楼宇',lab:'实验科研',study:'学习空间',sv:'办事服务',food:'校园餐饮',sport:'文体景观',home:'生活住宿',gate:'校门交通'};
const types={T:'教职工办公',G:'课题组与团队',O:'办公与服务',M:'会议与活动',L:'实验室',Q:'仪器与平台',F:'教研办公',D:'餐饮与便利店',S:'学习空间',C:'教学教室',V:'场馆与参观',P:'我的补充'};
const marks={多址:'多处办公地点',旧址:'历史地址',旧称:'旧版楼名',项目:'建设项目',公告:'校方公告',采购:'采购公告',历史:'历史记录',活动:'活动记录',线索:'个人线索',异址:'地址有分歧',楼群:'仅定位至楼群',联络:'联络地点',变动:'近期变动',平台:'平台目录',名录:'院系名录',旧录:'历史资料',楼间:'楼间公共区域',周边:'周边商户',教学:'授课记录',场馆:'学期开放表',院级:'院级信息'};
function hue(k){return `style="--hue:${hues[k][0]};--tint:${hues[k][1]}"`}
function sym(b){return ({lib:'book',jd_lib:'book',hx_lib:'book',hb_lib:'book',metro:'metro',fushun:'metro',hospital:'cross',lake:'water',pool:'water',jd_pool:'water',jd_clinic:'cross',jd_urgent:'cross'})[b.id]||b.c}
function badge(b,size=19){return `<span class="badge" ${hue(b.c)}>${icon(sym(b),size)}</span>`}
const screenQ=matchMedia('(max-width: 740px)'),mobile=()=>screenQ.matches;
const uniq=ar=>[...new Set(ar)], sortName=(a,b)=>a.localeCompare(b,'zh-CN',{numeric:true});