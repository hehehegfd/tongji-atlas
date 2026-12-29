const popular={
 sp:['civil','yan','bridge','lib','xue','service','life','sipingA','ruian','ocean','chem','windh','wen','gate1','zhong','lake'],
 jd:['jd_lib','jd_jishi','jd_ningyuan','jd_quake','jd_zhixin','jd_chun','jd_fu','jd_disaster','jd_decai','jd_tongda','jd_er','jd_kaiwu','jd_gym','jd_qiu','jd_xia','jd_south'],
 hx:['hx_lib','hx_cant','hx_two','hx_three','hx_four','hx_zhu','hx_net','hx_card','hx_office','hx_energy'],
 hb:['hb_lib','hb_food','hb_tai','hb_ji','hb_hui','hb_field'],
 lg:['lg_lab','lg_dining','lg_data','lg_live','lg_main'],
 zj:['zj_srias','zj_dining','zj_services','zj_wen','zj_guang','zj_bo','zj_jian','zj_north','zj_east']
};
const highlights={civil:'A、B 楼 · 教务、院办、教师与会议室',yan:'地下建筑与工程系 · 教师、团队与会议室',bridge:'桥梁工程系 · 办公室、研究室与图书分馆',life:'主区医学楼 · 教学与学院事务',sipingA:'四平路 1230 号 · 东区科研空间',jd_quake:'多功能振动台试验室 · 四台联动',jd_lib:'借还、研习、讲座和文榷堂',jd_jishi:'计算机、中德工程与职业技术教育',jd_chun:'嘉苑快餐、饺子馆、教师餐厅与面包房',lg_lab:'岩芯扫描、同位素、海洋化学与电镜平台',zj_srias:'上海自主智能无人系统科学中心',service:'校园卡、报销与综合办事窗口',lib:'总馆 · 阅览、研讨与图书借还',xue:'中点、快餐、风味与自选',ruian:'本科生院、研究生院与教学管理',zhong:'国际学生、知识产权与法政院系',chem:'化学学院、教学中心与仪器平台'};
const helpSearch=['A218','隧道二室','桥梁馆','嘉定教务','电子显微镜','夜宵'];
const related=[
 ['life','sipingA','sipingB'],['ocean','sp_deep','lg_lab'],['jd_quake','jd_disaster','windh','struct','bridge','quake'],['jd_chun','jd_qiu','jd_xia','jd_bread','jd_yijia','jd_an'],['jd_zhixin','jd_jishi','jd_tongxin','jd_fu'],['jd_tongda','jd_ningyuan','jd_ninghe','jd_ningxin','jd_ningtuo'],['jd_kaiwu','zhong'],['hx_lib','hx_three','hx_four','hx_two','hx_card','hx_net'],['hb_ji','hb_lib','hb_hui','hb_tai'],['lg_lab','lg_live','lg_data','lg_dining'],['zj_srias','zj_services','zj_dining'],
 ['civil','gate50','hospital'],['bridge','struct','gate200'],['dormsw3','dormsw9','shan'],['jingwei','shan'],['civil','bridge','yan','windh','struct','quake','wind','southstruct','water','base','geo','structi'],
 ['lib','eastlib','hui','german','design','bridge','museum'],['service','hui','env','ocean'],['info','service','pc'],
 ['physics','southlab','acoustic'],['chem','analysis','chemeng','englab'],['env','jiyang','eco','envres'],['life','daojiao','animals'],
 ['math','math2','b129'],['history','b129','museum','xuri','hall129'],['wen','ming','caupc','caupd','abc'],['zhong','wind','quake','struct'],['zhong','jingwei','shan','international'],['tongwen','hui'],
 ['epc','tongfei','water'],['sipingA','sipingB','sipingC','sipingD','eastlib','design'],['is','south2','south1'],['gann','gan','bakery'],['ruian','shan','service','adn','ads','archive'],
 ['gate1','metro','gate1230','gate281','gate67','gate50'],['fushun','gate2239','gate100','eastfood'],['track','gym','bad','climb','pool','tennis','basket'],['san','lake'],['xue','bei','xi','san','gan','eastfood','bakery']
];
const favSymbol=(b,size=18)=>button('star',icon('star',size,isFav(b.id)),'star'+(isFav(b.id)?' active':''),`data-id="${b.id}" aria-label="${isFav(b.id)?'取消收藏':'收藏'}${esc(b.name)}" title="${isFav(b.id)?'取消收藏':'收藏'}" aria-pressed="${isFav(b.id)}"`);
const sidefoot=by('sidefoot');
let previousResults=[];
function controls(){
 const on=state.nav;
 $$('#nav button').forEach(btn=>{
  btn.classList.toggle('active',btn.dataset.act===on);
  if(btn.dataset.act===on)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 });
 by('starCount').textContent=stored.favorites.length||'';
 const has=!!query.value;
 $('#find [data-act=clear]').hidden=!has;$('#find kbd').hidden=has;
 panel.classList.toggle('detail',!!state.building);
 directory.hidden=on!=='index';
 if(on==='index'){map.setAttribute('inert','');panel.setAttribute('inert','')}
 else{map.removeAttribute('inert');panel.removeAttribute('inert')}
 by('main').classList.toggle('directoryOpen',on==='index');
 query.placeholder=on==='fav'?'搜索我的收藏和补充':'查楼宇、教师、房号、课题组或仪器';
}
function chips(terms=helpSearch){return `<div class="chips">${terms.map(t=>button('example',esc(t),'chip',`data-term="${esc(t)}"`)).join('')}</div>`}
function quick(){
 return `<div class="quick">${Object.entries(categories).map(([k,v])=>button('cat',`<span>${icon(k,22)}</span>${v}`,'',hue(k)+' data-c="'+k+'"')).join('')}</div>`;
}
function placeLine(b,extra='',draw=false,action='place',ri=-1){
 const desc=(!draw&&(state.q||state.nav==='fav'||b.site!==state.site)||b.offmap?whereLabel(b)+' · ':'')+(extra||(draw&&highlights[b.id])||b.desc);
 return `<article class="placeLine${draw?' illustrated':''}" data-hid="${b.id}">${button(action,`${draw?drawing(b.id):badge(b)}<span class="placeWords"><b>${esc(b.name)}</b><small>${esc(desc)}</small></span>`,'placeBtn',`data-id="${b.id}" data-ri="${ri}"`)}${favSymbol(b)}</article>`;
}
function hitLine(b,hit,act='hit',cls='') {
 const ix=records(b).indexOf(hit);
 const sub=address(b,hit);
 return button(act,`<span>${esc(hit.n||sub||types[hit.k])}</span><span>${esc(hit.t)}${hit.who?' · '+esc(hit.who):''}</span>${icon('right',13)}`,'hitLine '+cls,`data-id="${b.id}" data-ri="${ix}" title="${esc([sub,hit.t,hit.d].filter(Boolean).join(' · '))}"`);
}
function noResult(msg='没有找到匹配的地点',detail='',terms=helpSearch){
 return `<section class="empty">${icon('search',33)}<b>${esc(msg)}</b><p>${esc(detail||'可以换用短词、别名、拼音首字母或房间号。')}</p>${chips(terms)}</section>`;
}
function homePanel(){
 const recent=state.tab==='recent';
 const list=(recent?stored.recent:popular[state.site]).map(get).filter(Boolean);
 const fast=`<div class="quickRow">${button('schools',icon('book',15)+'院系','softLink')}${button('people',icon('user',15)+'查教师','softLink')}${button('browseType',icon('ed',15)+'课题组','softLink','data-value="G"')}${button('browseType',icon('lab',15)+'找设备','softLink','data-value="Q"')}</div>`;
 content.innerHTML=quick()+fast+`<div class="divider"></div><div class="homeHead">${button('popular','常用地点',recent?'':'active')}${button('recent','最近浏览',recent?'active':'')}${recent?(list.length?button('clearRecent','清空','more'):''):button('index','全部地点'+icon('right',14),'more')}</div>
 <div class="scrollbox placeList">${list.length?list.map(b=>placeLine(b,'',!recent)).join(''):noResult('还没有浏览记录','在地图上选一个地点，或试试下面的搜索。')}</div>`;
 sidefoot.innerHTML=button('dataInfo',icon('info',15)+'数据与来源','lite')+`<span>${sites[state.site].name} · ${sitePoints[state.site].length} 处</span>`;
}
function optionList(opts,cur,first='全部'){
 return `<option value="">${first}</option>`+Object.entries(opts).map(([k,v])=>`<option value="${k}" ${k===cur?'selected':''}>${esc(v)}</option>`).join('');
}
function foodTag(rec){
 if(!rec.hrs)return '';
 return `<em class="hoursFlag${isServing(rec)?' serving':''}">${isServing(rec)?'供餐时段内':'非供餐时段'}</em>`;
}
function resultCard(v){
 const {b,hits,direct}=v,food=state.cat==='food',ss=records(b);
 const live=food?ss.filter(e=>isServing(e)):[],meal=food?(live.length?live.length+' 个窗口处于表列供餐时段':ss.some(e=>e.hrs)?'目前不在表列时段':'未公布常规时段'):'';
 const sub=meal||(!state.q&&state.nav==='fav'&&state.favMode==='notes'?'我的补充 · '+ss.filter(a=>a.k==='P').length+' 条':'');
 const show=state.nav==='fav'&&state.favMode==='notes'&&!state.q?ss.filter(a=>a.k==='P'):hits;
 return `<div class="result">${placeLine(b,sub,false,(!direct&&hits.length?'hit':'place'),ss.indexOf(hits[0]))}
 ${show.length?`<div class="matches">${show.slice(0,3).map(e=>hitLine(b,e)).join('')}${show.length>3?button('allhits','查看全部 '+show.length+' 条匹配'+icon('right',13),'more',`data-id="${b.id}"`):''}</div>`:''}</div>`;
}
function listPanel(res){
 const fav=state.nav==='fav';
 let title=state.q?'搜索结果':categories[state.cat]||types[state.filter]||zones[state.zone]||'全部地点';
 if(fav)title='我的收藏';
 const food=state.cat==='food';
 let top=`<div class="listTop">${button('explore',icon('back',19),'back','aria-label="返回地图探索"')}<h2>${title}</h2><span class="num">${res.length} 处</span>${!fav&&(state.cat||state.filter||state.zone)?button('removeFilter','清除筛选','more'):''}</div>`;
 if(fav)top+=`<div class="tabs">${button('saved','收藏地点 '+stored.favorites.length,state.favMode==='favorites'?'on':'')}${button('notes','我的补充 '+stored.entries.length,state.favMode==='notes'?'on':'')}</div>`;
 if(food)top+=`<div class="meal"><b>${icon('clock',15)}上海时间 ${timeCN()}</b>${button('serve',icon('check',13)+'供餐时段内',state.openNow?'on':'','aria-pressed="'+state.openNow+'"')}<small>按校方公布的常规时间表推算。节假日、寒暑假及临时安排请以现场为准。</small></div>`;
 if(!fav&&!food)top+=`<div class="subfilters"><select aria-label="校区或片区" id="listzone">${zoneOptions(state.zone,state.scope||(!state.q?state.site:''))}</select><select aria-label="详情类型" id="listkind">${optionList(types,state.filter,'所有类型')}</select></div>`;
 let empty=fav&&!state.q?`<div class="empty">${icon('star',32)}<b>${state.favMode==='favorites'?'收藏常去的地点':'还没有个人补充'}</b><p>${state.favMode==='favorites'?'在地点旁点亮星标，就能在这里快速打开。':'打开一个地点，选择「补充信息」，即可记录你知道的房间和部门。'}</p>${button('explore','浏览地图','primary')}</div>`:noResult('没有符合条件的地点',state.cat||state.zone||state.filter||food?'试试清除筛选条件或换个关键词。':'');
 const lines=!fav&&!state.cat&&!state.filter&&!state.zone&&state.q&&(/电话|热线|号码|总机|招领|寻物|丢失|门禁|咨询|遗失|^\d{6}/.test(state.q)||!res.length)?lookupLines(state.q):[];
 const showLines=lines.length||['电话','联系方式','热线','常用电话'].includes(state.q)&&!fav;
 const suggest=showLines?button('phonebook',icon('tel',15)+(lines.length?'相关咨询电话 · '+lines.length+' 项':'查看常用电话')+icon('right',13),'dialSuggest','data-term="'+(lines.length?esc(state.q):'')+'"'):'';
 const peopleBox=!fav&&!food&&state.q&&(!state.filter||state.filter==='T')?staffSuggest(state.q,res):'';
 const schoolBox=!fav&&!food&&state.q&&!state.filter?schoolSuggest(state.q):'';
 const roadsBox=!fav&&!food&&state.q&&!state.filter?roadSuggest(state.q):'';
 content.innerHTML=top+`<div class="scrollbox placeList results">${suggest}${schoolBox}${peopleBox}${roadsBox}${res.map(resultCard).join('')||(showLines||peopleBox||schoolBox||roadsBox?'':empty)}</div>`;
 sidefoot.innerHTML=fav?button('backup',icon('download',15)+'备份与导入','lite')+'<span>'+(localOK?'仅在此浏览器保存':'未能本地保存')+'</span>':button('index',icon('book',15)+'校园名录','lite')+button('explore','返回首页'+icon('right',14),'lite');
}
function bIntro(b){
 const n=b.r.length,m=stored.entries.filter(e=>e.b===b.id).length;
 return `<div class="bIntro">${badge(b,24)}<div><h1>${esc(b.name)}</h1><span>${whereLabel(b)}<i>·</i>${cats[b.c]}<i>·</i>${n?n+' 条详情':'点位信息'}${m?' + '+m+' 条补充':''}</span></div>${favSymbol(b,21)}</div>`;
}
function floorControls(b,rr){
 const wings=uniq(rr.map(e=>wing(e.f))).sort(sortName);
 const showWings=wings.length>1;
 const scope=rr.filter(e=>state.wing==='*'||!showWings||wing(e.f)===state.wing);
 const floors=uniq(scope.map(e=>e.f)).sort(floorCmp);
 const showFloors=floors.length>1||floors.length===1&&floorNum(floors[0])!==0;
 const available=uniq(scope.filter(e=>state.floor==='*'||e.f===state.floor).map(e=>e.k));
 let html='';
 if(showWings)html+=`<div class="wings">${['*',...wings].map(w=>button('wing',w==='*'?'全部楼座':esc(wingName(b,w)),w===state.wing?'on':'','data-value="'+w+'"')).join('')}</div>`;
 if(showFloors&&(!showWings||state.wing!=='*')){
  html+=`<div class="floors${floors.length===9?' compact':''}">${['*',...floors].map(f=>button('floor',f==='*'?'全部':(floorNum(f)<0?'−'+Math.abs(floorNum(f))+'F':floorName(f,true)),f===state.floor?'on':'',`data-value="${f}" title="${f==='*'?'所有楼层':floorName(f)}"`)).join('')}</div>`;
 }
 if(available.length>1&&rr.length>9)html+=`<div class="kinds">${['',...available.sort()].map(k=>button('kind',k?types[k]:'所有类型',k===state.kind?'on':'','data-value="'+k+'"')).join('')}</div>`;
 return html?'<section class="floorControls">'+html+'</section>':'';
}
function recordCard(b,e,ix){
 const selected=state.highlight===e||state.highlightList.includes(e),personal=e.k==='P',warn=['历史','异址','线索','变动','多址','项目','旧址','旧称','待核'].includes(e.tag);
 const ph=e.ph?e.ph.split(' ').map(v=>`<a href="tel:021${v}">${icon('tel',13)}021-${v}</a>`).join(''):'';
 let body=`<div class="roomTitle">${e.n?`<strong>${esc(e.n)}</strong>`:''}<b>${esc(e.t)}</b></div>`;
 const tag=e.tag||'';
 const stamps=`<div class="stamp">${tag&&tag!=='名录'?`<small class="status ${warn?'warn':''}">${esc(marks[tag]||tag)}</small>`:''}${foodTag(e)}</div>`;
 if(e.hrs)body+=`<div class="schedule">${icon('clock',14)}<span>${hours(e)}</span></div>`;
 if(e.d)body+=`<p>${esc(e.d)}</p>`;
 if(ph||e.who)body+=`<div class="phones">${e.who?'<span>'+icon('user',13)+esc(e.who)+'</span>':''}${ph}</div>`;
 if(e.k==='G'||e.groups?.length||e.k==='T'&&e.tag==='多址')body+=staffLinks(b,e);
 body+=`<div class="roomFoot">${stamps}${personal?button('editNote',icon('pen',13)+'编辑','source','data-ri="'+ix+'"'):button('sources',icon('link',12)+'来源','source','data-ri="'+ix+'"')}${button('copyRoom',icon('copy',13)+'复制','source','data-ri="'+ix+'"')}</div>`;
 return `<article class="room${selected?' selected':''}" data-row="${ix}">${body}</article>`;
}
function facultyGroup(b,group,rr){
 const selected=group.some(e=>state.highlight===e||state.highlightList.includes(e));
 const idx=rr.indexOf(group[0]);
 return `<article class="room faculty${selected?' selected':''}" data-row="${idx}"><b>${esc(group[0].t)}</b>${group[0].k==='F'&&group[0].d&&!group[0].d.startsWith('院系目录中的工作地点')?'<p>'+esc(group[0].d)+'</p>':''}<div class="officeRooms">${group.map(e=>button('copyRoom',esc(e.n),state.highlight===e?'on':'','data-ri="'+rr.indexOf(e)+'" title="复制 '+esc(e.n)+' 位置"')).join('')}</div><div class="roomFoot"><span>${group[0].k==='C'?'考场表曾列教室 · 以当前课表为准':'按院系名录整理 · 来访请先联系'}</span>${button('sources',icon('link',12)+'来源','source','data-ri="'+idx+'"')}</div></article>`;
}
function groupRows(b,filtered,rr,multi){
 const keys=uniq(filtered.map(q=>q.f)).sort((a,c)=>(!wing(a)&&multi)-(!wing(c)&&multi)||sortName(wing(a),wing(c))||(!floorNum(a))-(!floorNum(c))||(floorNum(a)<0)-(floorNum(c)<0)||floorCmp(a,c));

 return keys.map(f=>{
  const rows=filtered.filter(o=>o.f===f).sort((a,c)=>(a.tag==='线索')-(c.tag==='线索')||rankRoom(a,c));
  const title=[multi?wingName(b,wing(f)):'',floorNum(f)?floorName(f):keys.length>1?'未标楼层':b.c==='food'?'餐饮窗口':'地点详情'].filter(Boolean).join(' · ');
  let groups=new Map(),html='';
  for(let e of rows){
   if(e.k!=='F'&&!(e.k==='C'&&e.tag==='历史')){html+=recordCard(b,e,rr.indexOf(e));continue}
   const key=e.t+e.s.join()+e.d;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(e);
  }
  for(let g of groups.values())html+=facultyGroup(b,g,rr);
  return `<section class="story"><h3>${esc(title)}<span>${rows.length} 条</span></h3>${html}</section>`;
 }).join('');
}

function detailPanel(b){
 const rr=records(b);
 const multi=uniq(rr.map(e=>wing(e.f))).length>1;
 const filtered=rr.filter(e=>(!multi||state.wing==='*'||wing(e.f)===state.wing)&&(state.floor==='*'||e.f===state.floor)&&(!state.kind||e.k===state.kind)&&(!state.highlightList.length||state.highlightList.includes(e)));
 const neighbors=uniq(related.filter(g=>g.includes(b.id)).flat()).filter(k=>k!==b.id&&get(k));
 const extras=neighbors.length?`<section class="near"><h3>相关地点</h3><div class="chips">${neighbors.map(k=>button('related',esc(get(k).name),'chip','data-id="'+k+'"')).join('')}</div></section>`:'';
 const chart=uniq(rr.map(q=>q.f)).length>1;
 const actions=`<div class="detailHead">${button('back',icon('back',17)+(state.back.length?'返回上一处':state.nav==='fav'?'返回收藏':state.q||state.cat||state.zone||state.filter?'返回结果':'返回探索'),'back')}${chart?button('floorChart',icon('layers',15)+'楼层一览','lite chartOpen'):button('copyB',icon('copy',14)+'复制地点','lite')}${b.offmap?'':button('around',icon('pin',15)+'周边','lite')+button('recenter',icon('target',15)+'定位','lite')}</div>`;
 const notice=b.offmap?'仅有校方文字地址或校区级信息，暂不在地图上标点。':b.c==='food'?'供应时段根据常规表推算，节假日和临时调整请以现场为准。':b.id==='hospital'?'主楼和辅楼按校医院楼层表区分。沿街科室与医保咨询见「院区服务」，当日开放情况请联系服务台。':b.id==='physics'?'仪器目录覆盖物理馆和南区第一实验楼，未逐台指定机房。':b.id==='civil'?'会议室等场地按公开记录整理，借用前请向相应办公室确认。':rr.some(x=>x.k==='C'&&x.s.some(k=>k==='exam'||k==='exam21'))?'教室号来自往年考场表，供查楼层参考。点击房号可复制位置。':'';
 let hdr=actions+bIntro(b)+`<p class="bDesc">${esc(b.desc)} <button class="accuracy" data-act="geoInfo">${esc(b.accuracy)} ${icon('info',12)}</button></p>`;
 if(state.highlightList.length){
  hdr+=`<div class="searchWithin">${icon('search',15)}<b>${filtered.length} 条匹配</b>${button('showAll','查看整栋楼','more')}</div>`;
 }else hdr+=floorControls(b,rr);
 let listing=groupRows(b,filtered,rr,multi||b.id==='chem'||b.id==='yifu');
 if(!listing)listing=`<section class="empty minorEmpty">${icon(b.c,26)}<b>${rr.length?'没有相符的信息':'已标注位置'}</b><p>${rr.length?'切换楼层或类型试试。':b.c==='home'?'宿舍仅标注楼栋和片区，不收录个人房间。':b.c==='gate'?'出入条件与时段请查看校方访客说明。':'暂未查到更详细的公开目录。你可以补充在这里，信息保存在自己的浏览器中。'}</p>${button('sources',icon('link',14)+'查看地点资料','lite')}</section>`;
 content.innerHTML=hdr+`<div class="scrollbox detailList">${notice?`<div class="notice">${icon('info',14)}<span>${esc(notice)}</span></div>`:''}${listing}${dormLines(b)}${extras}<p class="endcap">仅列已收录信息，楼层和房间可能不完整。<br>来访、借用及设备预约，请先向相关单位确认。</p></div>`;
 sidefoot.innerHTML=button('sources',icon('link',15)+'地点资料','lite')+(!isLocal?button('share',icon('copy',14)+'链接','lite'):'')+(chart&&isLocal?button('copyB',icon('copy',14)+'复制地点','lite'):'')+button('note',icon('plus',15)+'补充信息','primary');
 const singleScroll=getComputedStyle(content).display==='block';
 if(singleScroll){
  content.scrollTop=0;
  for(const area of $$('.floorControls .floors,.floorControls .kinds')){
   const el=area.querySelector('button.on');if(el&&area.scrollWidth>area.clientWidth)area.scrollLeft=el.getBoundingClientRect().left-area.getBoundingClientRect().left+area.scrollLeft-area.clientWidth/2+el.offsetWidth/2;
  }
 }
 if(state.highlight){
  const chosen=$('.detailList .selected'),sc=$('.detailList');
  if(chosen&&sc){
   if(singleScroll){
    const rect=chosen.getBoundingClientRect(),p=content.getBoundingClientRect();
    if(rect.bottom>p.bottom-12)content.scrollTop=Math.max(0,rect.top-p.top-62);
   }else sc.scrollTop=Math.max(0,chosen.getBoundingClientRect().top-sc.getBoundingClientRect().top-7);
  }
 }
}
function renderPanel(center=false){
 controls();
 if(state.nav==='index'){renderIndex();return}
 const b=get(state.building);let res=null;
 if(b&&state.around){aroundList(b);res=areaContext(b)}
 else if(b)detailPanel(b);
 else if(startTab())homePanel();
 else{res=currentResults();listPanel(res)}
 if(!b)previousResults=res||[];
 refreshMarks(res);
 if(center&&res){fitHits(res);if(!state.building)syncLocation()}
}
function showPlace(id,entry=null,origin='list',hits=[],noLink=false){
 const b=get(id);if(!b)return;
 const fromWord=state.nav==='index'?state.dirQuery:state.q;
 const prev=get(state.building);
 if(prev&&prev!==b){
  if(origin==='related'||origin==='map')state.back.push({id:prev.id,around:state.around,nearType:state.nearType,context:state.beforeAround,floor:state.floor,wing:state.wing,kind:state.kind,highlight:state.highlight,ls:state.highlightList,scroll:$('.scrollbox')?.scrollTop||0,view:{...view}});
  if(state.back.length>25)state.back.shift();
 }else if(!prev&&origin!=='route'){
  state.scrollY=state.nav==='index'?by('dirScroll')?.scrollTop||0:$('.scrollbox')?.scrollTop||0;
  state.oldView={...view};state.prevDistrict=state.district;
 }
 if(state.nav==='index'){state.fromIndex=true;state.nav='explore';query.value=state.q='';state.cat=state.zone=state.filter='';state.openNow=false}
 const fromFood=state.openNow&&origin==='list'&&!entry;
 if(state.site!==b.site)loadSite(b.site);
 state.around=false;state.building=id;state.highlight=entry;state.highlightList=hits;
 state.kind='';state.floor=entry?entry.f:'*';
 const rr=records(b),wings=uniq(rr.map(q=>wing(q.f)));
 state.wing=entry?wing(entry.f):hits.length?'*':wings.length>1&&wings.includes('A')&&b.id==='civil'?'A':'*';
 if(!entry&&!hits.length&&origin==='list'&&b.id==='chem'&&norm(fromWord).includes('化学南楼'))state.wing='B';
 if(!entry&&!hits.length&&origin==='list'&&b.id==='civil'&&/b(座|楼|栋)/.test(norm(fromWord)))state.wing='B';
 if(fromFood)state.highlightList=rr.filter(q=>isServing(q));
 closePop();togglePanel(false);
 query.blur();
 if(mobile())setSheet('large');hoverAt(null);tip.hidden=true;
 stored.recent=uniq([id,...stored.recent]).slice(0,22);persist(true);
 renderPanel();toB(b,origin==='map');
 if(!noLink)syncLocation();
}
function back(){
 if(state.around){aroundToggle();return}
 const last=state.back.pop();
 if(last){
  if(state.site!==get(last.id).site)loadSite(get(last.id).site);
  Object.assign(state,{building:last.id,around:last.around,nearType:last.nearType,beforeAround:last.context,wing:last.wing,floor:last.floor,kind:last.kind,highlight:last.highlight,highlightList:last.ls,district:get(last.id).z});
  renderPanel();$('.scrollbox').scrollTop=last.scroll;restoreMap(last.view);syncLocation();return;
 }
 clearDetail();
 if(state.oldView&&state.oldView.site!==state.site){loadSite(state.oldView.site);syncLocation()}
 if(state.fromIndex){state.nav='index';state.fromIndex=false;renderPanel();by('dirScroll').scrollTop=state.scrollY||0;return}
 if(mobile())setSheet(startTab()?'mid':'large');
 renderPanel();
 const scroll=$('.scrollbox');if(scroll)scroll.scrollTop=state.scrollY||0;
 if(state.oldView){state.district=state.prevDistrict||'m';restoreMap(state.oldView)}else fitArea();
}
function restoreMap(v){
 if(state.site!==v.site)loadSite(v.site);
 if(v.layer!==state.layer){fitArea();return}
 if(v.auto){fitArea(v.auto);return}
 Object.assign(view,{x:v.x,y:v.y,s:v.s,auto:''});layoutMap();
}
function clearDetail(){
 state.building=null;state.around=false;state.beforeAround=null;state.wing=state.floor='*';state.kind='';state.highlight=null;state.highlightList=[];state.back=[];
 syncLocation();
}
function headPage(nav='explore',keep=false){
 clearDetail();state.fromIndex=false;state.nav=nav;state.scope='';state.oldView=null;previousResults=[];state.tab='popular';state.favMode='favorites';
 if(!keep){query.value=state.q=state.cat=state.zone=state.filter='';state.openNow=false}
 togglePanel(false);closePop();
 if(mobile())setSheet(nav==='explore'?'mid':'large');
 renderPanel(nav==='fav');
 if(nav==='explore')fitArea();
}
function displaySearch(){
 if(state.building){clearDetail();state.fromIndex=false}
 state.q=query.value.trim();if(mobile()&&state.sheet!=='large')setSheet('large');
 renderPanel(true);
}
function quickCat(c){
 headPage('explore');state.cat=c;if(mobile())setSheet('large');renderPanel(true);
}
// A removed record must not make existing shared links point to its neighbour.
function routeNumber(b,index){
 for(const gap of b.retired||[])if(index>=gap)index++;
 return index;
}
function routeEntry(b,value){
 if(!/^\d+$/.test(value??''))return null;
 const id=Number(value),gaps=b.retired||[];
 if(gaps.includes(id))return null;
 return records(b)[id-gaps.filter(index=>index<id).length]||null;
}
function syncLocation(){
 if(state.noSync)return;
 const hash=state.building?'#'+state.building+(state.floor!=='*'?'/'+state.floor:'')+(state.highlight?'/' + routeNumber(get(state.building),records(get(state.building)).indexOf(state.highlight)):''):(state.site==='sp'?'':'#site/'+state.site);
 if(location.hash===hash)return;
 try{history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
}
function openRoute(){
 const [id,f,idx]=location.hash.slice(1).split('/');
 if(id==='site'&&sites[f]){changeSite(f);return}
 const b=get(id);if(!b)return;
 // Follow an explicit relocation once. Removed people have no forwarding target.
 const target=b.moved?.[f+'/'+idx];
 if(target){
  const [key,floor,number]=target,dest=get(key),row=dest&&routeEntry(dest,number);
  if(row&&row.f===floor){
   showPlace(key,row,'route',[],true);
   syncLocation();
   return;
  }
 }
 const rr=records(b),entry=routeEntry(b,idx);state.noSync=true;
 showPlace(id,entry&&entry.f===f?entry:null,'route',[],true);
 if(rr.some(e=>e.f===f)&&!state.highlight){state.wing=wing(f);state.floor=f;renderPanel()}
 state.noSync=false;
}
function starClick(id){
 if(!ids.has(id))return;
 const current=isFav(id);
 stored.favorites=current?stored.favorites.filter(k=>k!==id):[id,...stored.favorites];
 persist();by('starCount').textContent=stored.favorites.length||'';
 if(state.nav==='fav'&&!state.building){
  let scroll=$('.scrollbox').scrollTop;renderPanel();$('.scrollbox').scrollTop=scroll;
 }else $$('button.star[data-id="'+id+'"]').forEach(st=>st.outerHTML=favSymbol(get(id),state.building?21:18));
 if(localOK)toast((current?'已取消收藏 · ':'已收藏 · ')+get(id).name);paint();
}
function renderIndex(){
 const memo=state.dirQuery;
 directory.innerHTML=`<div class="dirWrap"><div class="dirHeading"><div><h1>校园名录</h1><p>四校区与两基地 · ${drawn.length} 个地图点，${all.length-drawn.length} 个地点仅有文字信息</p></div>${button('explore',icon('map',17)+'返回地图','primary')}</div>
 <div class="dirSearch"><div class="search">${icon('search',18)}<input aria-label="搜索校园名录" id="dirQuery" type="search" placeholder="搜索校区、楼名、教师、房号或设备" maxlength="80" value="${esc(memo)}" autocomplete="off"></div>
 <select id="dirZone" aria-label="选择片区">${zoneOptions(state.dirZone,state.dirSite)}</select><select id="dirCat" aria-label="选择分类">${optionList(categories,state.dirCat,'地点分类')}</select><select id="dirKind" aria-label="选择详情类型">${optionList(types,state.dirKind,'详情类型')}</select>
 ${button('dirReset','重置','lite')}</div>
 <div class="dirBar">
 <div class="dirModes">${button('byPlace',icon('pin',15)+'按地点',state.dirFlat?'':'on','aria-pressed="'+!state.dirFlat+'"')}${button('byEntry',icon('legend',15)+'按条目',state.dirFlat?'on':'','aria-pressed="'+!!state.dirFlat+'"')}</div>
 <span id="dirCount" role="status"></span>${state.dirFlat?'<label><input type="checkbox" id="dirContact" '+(state.dirContact?'checked':'')+'> 仅看有联系信息</label>':'<label><input type="checkbox" id="dirDetail" '+(state.dirDetail?'checked':'')+'> 仅看有详情的地点</label>'}</div><div id="dirScroll" class="scrollbox"><div id="dirRows"></div></div></div>`;
 indexResults(false);
}
function indexResults(refresh=true){
 if(refresh)state.dirLimit=90;
 const res=find(state.dirQuery,{site:state.dirSite,zone:state.dirZone,cat:state.dirCat,kind:state.dirKind,details:state.dirDetail||state.dirFlat,entries:state.dirFlat,contact:state.dirFlat&&state.dirContact});
 if(!state.dirQuery)res.sort((u,v)=>sortName(u.b.name,v.b.name));
 previousResults=res;
 by('dirRows').classList.toggle('flatList',state.dirFlat);
 if(state.dirFlat){entryList(res);return}
 by('dirCount').textContent=res.length+' 处地点'+(res.some(e=>e.hits.length)?' · '+res.reduce((a,v)=>a+v.hits.length,0)+' 条详情匹配':'');
 by('dirRows').innerHTML=res.map(v=>{
 const {b,hits,direct}=v,rr=records(b),iy=direct?-1:rr.indexOf(hits[0]);
 const floors=uniq(rr.filter(q=>floorNum(q.f)).map(q=>q.f));
 return `<article class="dirItem"><div class="dirTitle">${button(iy<0?'place':'hit',badge(b,20)+`<span><b>${esc(b.name)}</b><small>${whereLabel(b)} · ${cats[b.c]}</small></span>`,'placeBtn',`data-id="${b.id}" data-ri="${iy}"`)}${favSymbol(b)}</div>
 <p>${esc(b.desc)}</p>${hits.slice(0,3).map(h=>hitLine(b,h)).join('')}<div class="dirEnd"><span>${rr.length?(floors.length?(uniq(floors.map(wing)).length>1?floors.length+' 个楼层分组':floors.length+' 个楼层')+' · ':'')+rr.length+' 条详情':'位置与简介'}</span>${button(hits.length?'allhits':'place',(hits.length?'查看匹配 '+hits.length:(b.offmap?'查看详情':'地图定位'))+icon('right',14),'more','data-id="'+b.id+'"')}</div></article>`;
 }).join('')||noResult('名录中没有匹配','更换搜索词，或重置上方的筛选条件。',[]);
 by('dirScroll').scrollTop=0;
}


function entryList(res){
 const total=res.reduce((n,r)=>n+r.hits.length,0);
 by('dirCount').textContent=total+' 条详情 · '+res.length+' 处地点';
 let num=0;
 let list=`<div class="flatHead"><span>部门、房间或设备</span><span>地点</span><span>楼层与位置</span><span>联系人或电话</span><span></span></div>`;
 for(const {b,hits} of res){
  if(num>=state.dirLimit)break;
  const rr=records(b);
  for(const e of hits){
   if(num>=state.dirLimit)break;
   const floor=address(b,e);
   const contact=[e.who,(e.ph||'').split(' ').filter(Boolean).map(x=>'021-'+x).join('　')].filter(Boolean);
   const tag=e.tag&&e.tag!=='名录'?marks[e.tag]||e.tag:'';
   const hint=e.hrs?hours(e):e.d;
   const detail=e.k==='Q'&&b.id==='chem'&&e.d&&!e.d.endsWith('化学实验教学中心')?' · '+e.d.split(' · ').slice(-1)[0].split('。')[0]:'';
   list+=button('hit',`<span class="flatTitle"><b>${esc(e.t+detail)}</b><small>${siteShort(b.site)} · ${esc(types[e.k])}${tag?' · '+esc(tag):''}</small></span>
   <span class="flatPlace">${badge(b,16)}<span>${esc(b.name)}</span></span>
   <span class="flatFloor">${esc(floor||'未标楼层')}</span>
   <span class="flatContact${contact.length?'':' blank'}">${contact.length?contact.map(t=>'<span>'+esc(t)+'</span>').join(''):'—'}</span>${icon('right',16)}`,'flatLine',`data-id="${b.id}" data-ri="${rr.indexOf(e)}" title="${esc([b.name,floor,e.t,hint].filter(Boolean).join(' · '))}"`);
   num++;
  }
 }
 if(num<total)list+=button('moreItems','再看 '+Math.min(90,total-num)+' 条'+icon('down',16),'moreRows');
 if(!num)list=noResult('没有符合条件的条目','试试其他关键词，或重置当前筛选。',[]);
 by('dirRows').innerHTML=list;by('dirScroll').scrollTop=0;
}


function aroundGroups(b){
 const towards=(c)=>Math.hypot(c.x-b.x,c.y-b.y);
 const pick=(test,n,prefer=false)=>sitePoints[b.site].filter(c=>c!==b&&test(c)).sort((u,v)=>(prefer?Number(u.z!==b.z)-Number(v.z!==b.z):0)||towards(u)-towards(v)).slice(0,n);
 const stops=['metro','fushun'];
 return [
  ['校门和地铁',pick(c=>c.c==='gate'&&!stops.includes(c.id),2,true).concat(pick(c=>stops.includes(c.id),1))],
  ['食堂和简餐',pick(c=>(c.c==='food'||c.r.some(e=>e.k==='D'))&&c.id!=='bakery',2)],
  ['阅读和自习',pick(c=>['lib','eastlib','german','hui','jd_lib','hx_lib','hb_lib'].includes(c.id),2)]
 ];
}
function areaContext(b){
 const groups=aroundGroups(b).filter((_,i)=>state.nearType===''||Number(state.nearType)===i);
 return [{b},...groups.flatMap(([_,ls])=>ls.map(b=>({b})))];
}
function aroundList(b){
 const groups=aroundGroups(b);
 const arr=groups.filter((_,i)=>state.nearType===''||Number(state.nearType)===i);
 const dir=c=>['东','东南','南','西南','西','西北','北','东北'][(Math.round(Math.atan2(c.y-b.y,c.x-b.x)/(Math.PI/4))+8)%8];
 content.innerHTML=`<div class="detailHead">${button('around',icon('back',17)+'返回地点','back')}${button('recenter',icon('target',15)+'显示周边','lite')}</div>
 ${bIntro(b)}<p class="bDesc">以${esc(b.name)}为中心，按图上方位选取附近地点。校门优先显示同片区入口，步行路线请看现场指引。</p>
 <div class="aroundTabs">${['全部','交通','餐饮','自习'].map((label,i)=>button('nearType',label,(i?String(i-1):'')===state.nearType?'on':'',`data-value="${i?i-1:''}"`)).join('')}</div>
 <div class="scrollbox detailList nearby">${arr.map(([title,ls])=>`<section class="story"><h3>${title}</h3>${ls.length?'':'<p class="nearEmpty">此类地点暂无可定位资料。</p>'}${ls.map(c=>`<article data-hid="${c.id}">${button('related',badge(c)+`<span class="placeWords"><b>${esc(c.name)}</b><small>${esc(zones[c.z])} · ${esc(c.desc)}</small></span><span class="headingDir">${dir(c)}</span>${icon('right',14)}`,'placeBtn',`data-id="${c.id}"`)}</article>`).join('')}</section>`).join('')}
 <p class="endcap">临近的门可能仅限校内人员通行。<br>请点击校门，查看通行说明及公告来源。</p></div>`;
 sidefoot.innerHTML=button('phonebook',icon('tel',14)+'常用电话','lite')+button('around','返回地点详情','primary');
}
function aroundToggle(){
 const b=get(state.building);if(!b)return;
 if(!state.around){state.nearType='';state.beforeAround={scroll:$('.scrollbox')?.scrollTop||0,view:{...view}};state.around=true}
 else state.around=false;
 if(mobile())setSheet('large');
 renderPanel();
 if(state.around)fitHits(areaContext(b));
 else{
  toB(b);$('.scrollbox').scrollTop=state.beforeAround?.scroll||0
 }
}