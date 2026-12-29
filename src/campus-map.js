const viewport=by('viewport'),svg=by('base'),raster=$('#raster img'),pins=by('pins'),focusmarker=by('focusmarker'),map=by('map'),tip=by('tip'),streets=by('streets');
const view={x:0,y:0,s:.55,w:0,h:0,auto:'m',dirty:true,site:'sp',layer:'draw'};
let areas={},sorted=[],bounds=[],feet=new Map(),roadNodes=[],geomScale=1;
const labelNodes=new Map(),pad=6;
const compactName={gate1:'四平路正门',gate50:'赤峰路50号门',eastfood:'东苑食堂',xue:'学苑食堂',bei:'北苑食堂',xi:'西苑食堂',san:'三好坞餐厅',life:'生科大楼',zhong:'衷和楼',envres:'国家工程中心',epc:'工程实践中心',water:'水利港口试验室',sipingA:'东区 A 楼',press2:'沿街楼',sem:'同济大厦 A 楼',tjad:'建筑设计研究院',southstruct:'建筑结构试验楼',caupc:'城规 C 楼',caupd:'城规 D 楼',is:'南区二教 · 国交院',south2:'南区三教 · 艺传',museum:'同济博物馆',hospital:'校医院',metro:'同济大学站',wind:'风工程实验室'};
Object.assign(compactName,{life:'生命大楼 · 医学楼',sipingA:'东区 A 楼 · 生命科学',sp_parcel:'北区菜鸟驿站',sp_space:'空间信息中心',jd_disaster:'多灾害防控工程馆',jd_rail:'轨道交通试验中心',jd_ningyuan:'宁远馆',jd_lib:'嘉定图书馆',jd_gym:'同济体育中心',jd_smart:'网联汽车基地',jd_bus:'校车站',jd_rail2:'磁浮配套区',hx_lib:'沪西图书馆',hx_westlab:'装配化研究中心',hx_optics:'精密光学中心',hb_lib:'沪北图书馆',hb_food:'同苑食堂',lg_main:'海洋七路入口'});
let lastFocus='',highlightSet=null,previousHover='',frameID;
const pinName=b=>compactName[b.id]||b.name.replace(/（.+楼）$/,'');
const limiter=(v,a,b)=>Math.max(a,Math.min(b,v));
for(const b of drawn)b.mapxy=[b.x,b.y];
function makeLabels(){
 const frag=document.createDocumentFragment();
 for(const b of drawn){
  const btn=document.createElement('button');
  btn.type='button';btn.dataset.act='place';btn.dataset.id=b.id;
  btn.setAttribute('aria-label',b.name+'，'+whereLabel(b)+'，'+cats[b.c]);btn.setAttribute('tabindex','-1');
  btn.style.setProperty('--hue',hues[b.c][0]);btn.className='label';btn.hidden=true;
  btn.innerHTML=`<span class="mark">${icon(sym(b),15)}</span><span class="tag">${esc(pinName(b))}</span>`;
  labelNodes.set(b.id,btn);frag.append(btn);
 }
 pins.append(frag);
 by('legend').innerHTML='<strong>地点分类</strong>'+Object.keys(cats).map(c=>button('lcat',icon(c,16)+cats[c],'',hue(c)+' data-c="'+c+'"')).join('')+'<small>点击轮廓或名称看详情。浅色建筑为周边底图。楼宇边界、合楼分区及出入口仅供参考。</small>'+button('dataInfo','底图与精度'+icon('right',14),'more');
 loadSite('sp',true);
}
function siteMenu(){
 const main=siteList.map(s=>button('site',`<span>${esc(sites[s].name)}</span><small>${sitePoints[s].length} 处</small>`,'siteOpt'+(s===state.site?' chosen':''),'data-id="'+s+'"')).join('');
 const places=Object.keys(areas).map(k=>button('area',areas[k][0]+icon('check',15),'','data-area="'+k+'"')).join('');
 by('arealist').innerHTML=`<strong>切换校区</strong><div class="siteGrid">${main}</div><strong>${esc(sites[state.site].name)} · 地图范围</strong><div class="areaGrid">${places}</div><div class="mapMemo">${esc(sites[state.site].address)}<br>${esc(sites[state.site].note)}</div>`;
}
function loadSite(site,force=false){
 if(!sites[site]||!force&&site===state.site&&view.layer===state.layer)return;
 const real=state.layer==='real'&&isLocal;
 for(const btn of labelNodes.values())btn.hidden=true;
 state.site=site;view.site=site;view.layer=state.layer;view.auto='m';state.district='m';
 const meta=sites[site],[mw,mh]=meta.dimensions;
 areas=real?meta.photoAreas:meta.areas;bounds=real?[0,0,mw,mh]:meta.bounds;geomScale=meta.scale;
 if(real){
  raster.width=mw;raster.height=mh;raster.alt=meta.name+' · 同济大学官网平面图';
  if(raster.dataset.site!==site){raster.src='data:image/jpeg;base64,'+photos[site];raster.dataset.site=site}
 }
 map.classList.toggle('real',real);
 svg.innerHTML=real?geoArt[site].real:geoArt[site].art;
 feet=new Map($$('#base .foot').map(el=>[el.dataset.b,el]));
 sorted=sitePoints[site].slice().sort((a,b)=>a.p-b.p);
 for(const b of sorted){const pair=real?b.photo:b.mapxy;b.x=pair[0];b.y=pair[1]}
 streets.innerHTML='';roadNodes=[];
 if(!real)for(const [label,x,y,degs,rank] of meta.roads){
  const tag=document.createElement('span');tag.textContent=label;tag.className='roadLbl r'+rank;tag.hidden=true;streets.append(tag);
  roadNodes.push({label,x,y,degs,rank,tag});
 }
 by('attrib').textContent=(real?'原图 © 同济大学 · ':site==='zj'?'校图示意 · ':'')+'作者 hehehegfd'; by('attrib').dataset.time=' · 更新 '+db.updatedAt.slice(0,16).replace('T',' '); by('attrib').title=by('attrib').textContent+by('attrib').dataset.time+'（北京时间） · 查看数据来源'; by('attrib').setAttribute('aria-label',by('attrib').title);
 by('osmCredit').hidden=real||site==='zj';
 by('measure').hidden=real||site==='zj';
 by('map').setAttribute('aria-label',meta.name+'互动地图');
 siteMenu();hoverAt(null);lastFocus='';tip.hidden=true;focusmarker.innerHTML='';
}
function changeSite(s){
 if(!sites[s])return;
 if(dlg.open)dlg.close();
 loadSite(s,true);
 state.scope='';headPage();syncLocation();
}
function viewRead(){
 view.w=viewport.clientWidth;view.h=viewport.clientHeight;
}
function minZoom(){const [l,t,r,b]=bounds;return Math.max(.005,Math.min((view.w-12)/(r-l),(view.h-16)/(b-t))*.9)}
function bounded(){
 view.s=limiter(view.s,minZoom(),6.5);
 const [a,b,c,d]=bounds,dx=Math.min((c-a)*.25,view.w*.17/view.s),dy=Math.min((d-b)*.25,view.h*.17/view.s);
 view.x=limiter(view.x,a+dx,c-dx);view.y=limiter(view.y,b+dy,d-dy);
}
function xy(x,y){return [(x-view.x)*view.s+view.w/2,(y-view.y)*view.s+view.h/2]}
function inverse(x,y){return [view.x+(x-view.w/2)/view.s,view.y+(y-view.h/2)/view.s]}
function centerToBox(x0,y0,x1,y1,margin=0,maxZoom=4){
 viewRead();
 const mob=mobile(),axisX=mob?13:35,top=mob?49:69,bot=mob?14:32;
 let w=Math.max(30,view.w-axisX*2),h=Math.max(30,view.h-top-bot);
 view.s=Math.min(w/(x1-x0+margin*2),h/(y1-y0+margin*2),maxZoom);
 view.x=(x0+x1)*.5;view.y=(y0+y1)*.5-(top-bot)/2/view.s;
 bounded();paint();
}
function fitArea(which='m'){
 if(!areas[which])which='m';
 view.auto=which;state.district=which;viewRead();
 if(view.w<=0||view.h<=0)return;
 const [,x0,y0,x1,y1]=areas[which];
 if(which==='all'&&state.layer==='real')centerToBox(0,0,...sites[state.site].dimensions);
 else {
  centerToBox(x0,y0,x1,y1);
  if(mobile()&&which==='m'&&state.layer!=='real'&&view.h>view.w*.82&&['sp','jd','hx'].includes(state.site)){
   view.s*=Math.min(1.23,view.h/view.w*1.13);
   if(state.site==='sp')view.x+=7;
   bounded();paint();
  }
 }
}
function toB(b,keep=false){
 if(!b)return;
 if(b.site!==state.site)loadSite(b.site);
 if(b.offmap){fitArea();return}
 viewRead();view.auto='';state.district=b.z;
 const f=Math.min(view.w/520,view.h/385);
 view.s=limiter(keep?Math.max(view.s,f*.85):f,.62,2.6);
 view.x=b.x;view.y=b.y-(mobile()?(view.h<148?8:20):27)/view.s;
 bounded();paint();
}
function fitHits(res){
 if(!res.length)return;
 let first=res[0].b;
 const selected=res.filter(r=>r.b.site===state.site&&!r.b.offmap);
 if(!selected.length||state.q&&first.site!==state.site&&res[0].score>(selected[0]?.score||0)+6){
   if(first.site!==state.site){loadSite(first.site);refreshMarks(res)}
 }
 res=res.filter(r=>r.b.site===state.site&&!r.b.offmap);
 if(!res.length){fitArea();return}
 if(res.length===1||!state.around&&res[0]?.b&&norm(res[0].b.name)===norm(parseScope(state.q).q)){toB(res[0].b);return}
 view.auto='';const bx=res.map(i=>i.b.x),byy=res.map(i=>i.b.y);
 const regions=uniq(res.map(i=>i.b.z));
 state.district=regions.length===1?regions[0]:'all';
 centerToBox(Math.min(...bx),Math.min(...byy),Math.max(...bx),Math.max(...byy),Math.max(60,...[Math.max(...bx)-Math.min(...bx),Math.max(...byy)-Math.min(...byy)].map(k=>k*.07)),1.55);
}
function zoomAt(x,y,factor){
 view.auto='';let [u,v]=inverse(x,y);
 view.s=limiter(view.s*factor,Math.max(.032,minZoom()),5.5);
 view.x=u-(x-view.w/2)/view.s;view.y=v-(y-view.h/2)/view.s;
 bounded();requestPaint();
}
function updateDistrict(){
 const z=state.district,sub=!['all','m'].includes(z)&&areas[z]?areas[z][0]:'';
 by('where').textContent=sub?siteShort(state.site)+' · '+sub:sites[state.site].name;
 $$('#arealist [data-area]').forEach(el=>el.classList.toggle('chosen',el.dataset.area===z));
}
function drawRoads(occupied,w,h,s,mob){
 const used=[];
 if(state.layer==='real')return;
 for(const r of roadNodes){
  const [x,y]=xy(r.x,r.y),rad=r.degs*Math.PI/180;
  const fs=mob?10:r.rank===0?12:11,a=(textWidth(r.label,fs)+r.label.length*2)*.52,c=Math.abs(Math.cos(rad)),d=Math.abs(Math.sin(rad));
  const dw=c*a+8*d,dh=d*a+8*c;
  const box=[x-dw-2,y-dh-2,x+dw+2,y+dh+2];
  let hide=s<(r.rank===0?.105:r.rank===1?.28:.48)||box[0]<1||box[2]>w-1||box[1]<7||box[3]>h-15||
    used.some(k=>k[0]===r.label&&Math.hypot(k[1]-x,k[2]-y)<(mob?190:300))||
    occupied.some(v=>v[0]<box[2]&&v[1]<box[3]&&v[2]>box[0]&&v[3]>box[1]);
  r.tag.hidden=hide;if(hide)continue;
  r.tag.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%) rotate(${r.degs}deg)`;
  occupied.push(box);used.push([r.label,x,y]);
 }
 const meter=by('measure'),ruler=geomScale*s,step=[1,2,5,10,20,50,100,200,500,1000].filter(n=>n*ruler<=(mob?57:86)).pop()||1;
 if(!meter.hidden){meter.textContent=step+' m';meter.style.width=Math.round(step*ruler)+'px'}
}
function refreshMarks(res){
 highlightSet=res?new Set(res.map(v=>v.b.id)):null;
 for(const [id,el] of feet){el.classList.toggle('hit',!!highlightSet?.has(id));el.classList.toggle('selected',state.building===id)}
 const b=get(state.building);
 if(b&&!b.offmap&&b.id!==lastFocus){
  focusmarker.innerHTML=button('recenter',`<span class="bubble">${icon(sym(b),18)}${esc(b.name)}</span><span class="needle"></span>`,'','aria-label="重新居中 '+esc(b.name)+'"');
 }else if(!b||b.offmap)focusmarker.replaceChildren();
 lastFocus=state.building||'';
 paint();
}
const widthCache=new Map(),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
function textWidth(s,font){
 const k=s+font;if(widthCache.has(k))return widthCache.get(k);
 ctx.font='600 '+font+'px "Microsoft YaHei","PingFang SC",sans-serif';
 const w=Math.ceil(ctx.measureText(s).width);widthCache.set(k,w);return w;
}
// During a gesture keep roads, labels and footprints on the same compositor layer.
// The SVG extends beyond the viewport so an ordinary pan needs no viewBox updates.
const mapPlane=by('mapPlane');
let painted=null;
function movePlane(){
 const a=painted;
 if(!a||a.w!==view.w||a.h!==view.h||a.site!==view.site||a.layer!==view.layer)return false;
 const k=view.s/a.s,dx=(a.x-view.x)*view.s,dy=(a.y-view.y)*view.s;
 if(k<.84||k>1.18||Math.abs(dx)+Math.max(0,1-k)*a.w/2>a.pad*k-2||
    Math.abs(dy)+Math.max(0,1-k)*a.h/2>a.pad*k-2)return false;
 const x=dx+(1-k)*a.w/2,y=dy+(1-k)*a.h/2;
 mapPlane.style.transform=`translate3d(${x}px,${y}px,0) scale(${k})`;
 return true;
}
function paint(){
 if(!view.w||!view.h)return;
 const {x,y,s,w,h}=view,real=state.layer==='real',mob=mobile();
 const pad=Math.max(64,Math.min(132,Math.ceil(Math.min(w,h)*.28)));
 if(!painted||painted.pad!==pad){
  svg.style.left=svg.style.top=-pad+'px';
  svg.style.width=svg.style.height=`calc(100% + ${pad*2}px)`;
 }
 painted={x,y,s,w,h,pad,site:view.site,layer:view.layer};
 mapPlane.style.transform='';
 svg.setAttribute('viewBox',[x-(w/2+pad)/s,y-(h/2+pad)/s,(w+2*pad)/s,(h+2*pad)/s].join(' '));
 if(real)raster.style.transform=`translate(${w/2-x*s}px,${h/2-y*s}px) scale(${s})`;
 updateDistrict();
 const occupied=[[0,0,mob?135:190,mob?50:72],[w-(mob?155:216),0,w,mob?50:72],[w-(mob?49:70),h-(mob?193:256),w,h],[0,h-(mob?62:78),mob?132:222,h],[w-(mob?204:239),h-(mob?35:20),w,h]];
 let active=get(state.building);
 if(active&&!active.offmap){
  let [a,b]=xy(active.x,active.y);
  focusmarker.style.transform=`translate(${Math.round(a)}px,${Math.round(b)}px)`;
  const l=textWidth(active.name,15)/2+25;
  const shift=limiter(limiter(a,l+9,w-l-9)-a,-l+17,l-17);
  focusmarker.style.setProperty('--shift',shift+'px');
  occupied.push([a+shift-l-10,b-74,a+shift+l+10,b+19]);
 }
 const threshold=s<.135?1:s<.232?2:s<.31?3:s<.43?4:s<.55?5:s<.7?6:s<.89?7:9;
 for(const b of sorted){
  const btn=labelNodes.get(b.id);
  const matched=!!highlightSet?.has(b.id);
  if((real||highlightSet&&highlightSet.size)&&!matched||b.id===state.building||(!matched&&b.p>threshold)){btn.hidden=true;continue}
  const [cx,cy]=xy(b.x,b.y),short=pinName(b);
  if(cx<-8||cy<-8||cx>w+8||cy>h+8){btn.hidden=true;continue}
  const major=matched||b.p<=2||s>=1.1;
  const mid=major||b.p<=3||s>=.73;
  const font=mob?(major?12:11):(major?13:12);
  const z=major?(mob?21:23):mid?18:9;
  const tw=textWidth(short,font)+(matched?15:1),th=font+5;
  const gap=major?4:3;
  const lower=[cx-tw/2,cy+z/2+gap,cx+tw/2,cy+z/2+gap+th,'bottom'];
  const upper=[cx-tw/2,cy-z/2-gap-th,cx+tw/2,cy-z/2-gap,'top'];
  const after=[cx+z/2+gap,cy-th/2,cx+z/2+gap+tw,cy+th/2,'after'];
  const before=[cx-z/2-gap-tw,cy-th/2,cx-z/2-gap,cy+th/2,'before'];
  const dot=[cx-z/2,cy-z/2,cx+z/2,cy+z/2,'dot'];
  let options=real?[dot]:major?[lower,after,upper,before]:[after,before,lower,upper];
  if(!real&&(matched||b.p<=3&&s>.26||s>1.2))options.push(dot);
  let result=null;
  for(const o of options){
   let box=[Math.min(dot[0],o[0])-4,Math.min(dot[1],o[1])-3,Math.max(dot[2],o[2])+4,Math.max(dot[3],o[3])+3];
   if(box[0]<1||box[2]>w-1||box[1]<1||box[3]>h-9)continue;
   if(occupied.some(v=>v[0]<box[2]&&v[1]<box[3]&&v[2]>box[0]&&v[3]>box[1]))continue;
   occupied.push(box);result=o[4];break;
  }
  if(!result){btn.hidden=true;continue}
  const cls='label '+result+(major?' major':mid?' mid':' minor')+(matched?' found':'')+(isFav(b.id)?' saved':'');
  if(btn.className!==cls)btn.className=cls;
  btn.hidden=false;btn.style.transform=`translate(${Math.round(cx)}px,${Math.round(cy)}px)`;
 }
 drawRoads(occupied,w,h,s,mob);
}
function requestPaint(){
 if(!frameID)frameID=requestAnimationFrame(()=>{
  frameID=0;
  if((drag?.moved||pinch)&&movePlane())return;
  paint();
 });
}
function layoutMap(){
 const oldW=view.w,oldH=view.h;viewRead();if(!view.w||!view.h)return;
 if(view.auto)fitArea(view.auto);else {bounded();paint()}
}
function layer(which){
 if(which==='real'&&!isLocal)return;
 if(state.layer===which)return;
 const zone=view.auto||state.district;
 state.layer=which;
 loadSite(state.site,true);
 $$('.layer button[data-act="draw"],.layer button[data-act="real"]').forEach(b=>{b.setAttribute('aria-pressed',String(which===b.dataset.act));b.classList.toggle('on',which===b.dataset.act)});
 const b=get(state.building);
 if(b){refreshMarks(null);toB(b)}
 else if(previousResults.length&&!startTab()){refreshMarks(previousResults);fitHits(previousResults)}
 else fitArea(zone);
 if(which==='real')toast('校方平面图已打开，可继续点选建筑和搜索。');
}
function hoverAt(id){
 if(previousHover===id)return;
 [labelNodes.get(previousHover),feet.get(previousHover)].forEach(e=>e?.classList.remove('hover'));
 [labelNodes.get(id),feet.get(id)].forEach(e=>e?.classList.add('hover'));
 previousHover=id;
}
function closePop(){
 for(const x of ['arealist','legend'])by(x).hidden=true;
 by('district').setAttribute('aria-expanded','false');$('.legendBtn').setAttribute('aria-expanded','false');
}
function pop(el,trigger){
 const open=el.hidden;closePop();
 if(open)el.hidden=false;trigger.setAttribute('aria-expanded',String(open));
}

const pointers=new Map();
let drag=null,pinch=null,cancelUntil=0,gestureRect=null;
function coords(e,r=viewport.getBoundingClientRect()){
 return {x:e.clientX-r.left,y:e.clientY-r.top};
}
function twoPoints(){
 const [one,two]=Array.from(pointers.values());
 return {x:(one.x+two.x)/2,y:(one.y+two.y)/2,len:Math.max(4,Math.hypot(one.x-two.x,one.y-two.y))};
}
function captureMapPointer(id){
 // The browser implicitly captures a touch on the child it starts on. Keep that
 // target for taps. Only transfer capture once we know it is a drag or pinch.
 try{viewport.setPointerCapture?.(id)}catch{/* A released pointer may be gone already. */}
}
function startMotion(){
 viewport.classList.add('dragging');hoverAt(null);cancelUntil=Infinity;
}
viewport.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 if(pointers.has(e.pointerId))finishGesture();
 if(pointers.size>=2)return;
 closePop();tip.hidden=true;
 if(!pointers.size){
  gestureRect=viewport.getBoundingClientRect();cancelUntil=0;
 }
 const p=coords(e,gestureRect);pointers.set(e.pointerId,p);
 if(pointers.size===2){
  const t=twoPoints();pinch={...t,origin:inverse(t.x,t.y),s:view.s};drag=null;
  startMotion();
  for(const id of pointers.keys())captureMapPointer(id);
 }else drag={p,x:view.x,y:view.y,moved:false};
});
function movePointer(e){
 if(!pointers.has(e.pointerId))return;
 if(e.pointerType==='mouse'&&e.buttons===0){release(e);return}
 const p=coords(e,gestureRect);pointers.set(e.pointerId,p);
 if(pinch&&pointers.size===2){
  const t=twoPoints();view.auto='';
  view.s=limiter(pinch.s*t.len/pinch.len,minZoom(),5.5);
  view.x=pinch.origin[0]-(t.x-view.w/2)/view.s;
  view.y=pinch.origin[1]-(t.y-view.h/2)/view.s;
  bounded();requestPaint();return;
 }
 if(!drag)return;
 const dx=p.x-drag.p.x,dy=p.y-drag.p.y;
 if(!drag.moved){
  if(Math.hypot(dx,dy)<5)return;
  drag.moved=true;startMotion();captureMapPointer(e.pointerId);
 }
 view.auto='';view.x=drag.x-dx/view.s;view.y=drag.y-dy/view.s;bounded();requestPaint();
}
// Listen on the window for WebViews without reliable explicit capture. Ignore
// pointers which started outside the map so lists keep native scrolling.
window.addEventListener('pointermove',movePointer,{passive:true});
viewport.addEventListener('pointermove',e=>{
 if(pointers.size||e.pointerType==='touch')return;
 const hit=e.target.closest('[data-b],.label'),id=hit?.dataset.b||hit?.dataset.id;
 hoverAt(id);
 const b=get(id),show=b&&(state.layer==='real'||labelNodes.get(id).hidden||labelNodes.get(id).classList.contains('dot'));
 tip.hidden=!show;
 if(show){
  const p=coords(e);
  tip.textContent=b.name;tip.style.left=Math.min(view.w-tip.offsetWidth-8,p.x+14)+'px';tip.style.top=Math.max(8,p.y-40)+'px';
 }
});
function finishGesture(){
 const moved=drag?.moved||pinch;
 pointers.clear();drag=pinch=gestureRect=null;
 viewport.classList.remove('dragging');
 if(moved){
  cancelUntil=performance.now()+180;
  // Resolve label collisions and reset the temporary transform once, on lift.
  requestPaint();
 }
}
function release(e){
 if(!pointers.delete(e.pointerId))return;
 if(!pointers.size){finishGesture();return}
 // Continue panning with the remaining finger, without moving the pinch centre.
 drag={p:pointers.values().next().value,x:view.x,y:view.y,moved:true};pinch=null;
}
// Capture moves from the touched child to the viewport. A lostpointercapture
// event can bubble, or arrive on WebKit after the next touch reuses the ID.
// Only a real up/cancel (or the page losing focus) ends a tracked contact.
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,release,{capture:true,passive:true});
window.addEventListener('blur',finishGesture);
window.addEventListener('pagehide',finishGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishGesture()});
viewport.addEventListener('pointerleave',()=>{tip.hidden=true;hoverAt(null)});
viewport.addEventListener('wheel',e=>{
 e.preventDefault();let p=coords(e);tip.hidden=true;closePop();
 zoomAt(p.x,p.y,Math.exp(-limiter(e.deltaY*(e.deltaMode===1?18:1),-160,160)*(e.ctrlKey?.012:.0028)));
},{passive:false});
viewport.addEventListener('dblclick',e=>{
 if(e.target.closest('[data-b],button'))return;
 const p=coords(e);zoomAt(p.x,p.y,1.65);
});
viewport.addEventListener('click',e=>{
 if(e.detail&&performance.now()<cancelUntil){e.preventDefault();e.stopPropagation();return}
 const foot=e.target.closest('[data-b]');
 if(foot){e.stopPropagation();showPlace(foot.dataset.b,null,'map');return}
 if(!e.target.closest('button')){
  if(mobile()&&state.sheet==='large')setSheet('mid');
  if(document.activeElement===query)query.blur();
 }
},true);
viewport.addEventListener('keydown',e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();view.auto='';
 const shift=(e.shiftKey?220:84)/view.s;
 if(e.key==='ArrowUp')view.y-=shift;
 if(e.key==='ArrowDown')view.y+=shift;
 if(e.key==='ArrowLeft')view.x-=shift;
 if(e.key==='ArrowRight')view.x+=shift;
 bounded();paint();
});
function setSheet(mode){
 state.sheet=mode;by('main').dataset.sheet=mode;
 if(mode==='small')query.blur();
 if(mobile()&&areas.m){
  layoutMap();if(state.around&&get(state.building))fitHits(areaContext(get(state.building)));else if(get(state.building))toB(get(state.building));else if(!startTab()&&state.nav!=='index'&&previousResults.length&&!view.auto&&previousResults.some(v=>v.b?.site===state.site))fitHits(previousResults.filter(v=>v.b?.site===state.site));
 }
}
let grip;
by('pull').addEventListener('pointerdown',e=>{
 grip={y:e.clientY,mode:state.sheet};by('pull').setPointerCapture(e.pointerId);
});
by('pull').addEventListener('pointerup',e=>{
 if(!grip)return;
 const d=e.clientY-grip.y;
 if(Math.abs(d)>20){
  setSheet(d>0?(grip.mode==='large'&&d<125?'mid':'small'):(grip.mode==='small'&&d>-125?'mid':'large'));grip={moved:true};
  setTimeout(()=>{if(grip?.moved)grip=null},350);
 }else grip=null;
});
function togglePanel(force){
 const main=by('main');main.classList.toggle('closed',force===undefined?!main.classList.contains('closed'):force);layoutMap();
}