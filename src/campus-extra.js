function zoneOptions(zone,site){
 const sel=(key,label,ok)=>'<option value="'+key+'" '+(ok?'selected':'')+'>'+esc(label)+'</option>';
 return sel('*','所有校区',site==='*'||!site&&!zone)+siteList.map(k=>{
  const zs=uniq(sitePoints[k].map(b=>b.z));
  return `<optgroup label="${sites[k].name}">${sel('@'+k,sites[k].name+' · 全部',site===k&&!zone)}${zs.length<=1?'':zs.map(z=>sel(z,siteShort(k)+' · '+zones[z],zone===z)).join('')}</optgroup>`;
 }).join('');
}
function roadSuggest(word){
 const s=parseScope(word),q=norm(s.q).replace(/在哪里$|在哪$/,'');
 if(q.length<2)return '';
 let exact=[],fuzzy=[];
 for(const k of siteList)if(!s.site||s.site===k){
  const roads=uniq(sites[k].roads.map(v=>v[0]));
  for(let n of roads)if(norm(n)===q)exact.push([n,k]);else if(norm(n).includes(q)&&q.length>=2&&!/校区|校$|馆|楼/.test(q))fuzzy.push([n,k]);
 }
 if(!exact.length&&fuzzy.length>2)return '';
 return (exact.length?exact:fuzzy).map(([n,k])=>button('road',icon('map',15)+esc(n)+' · '+sites[k].name+icon('right',14),'dialSuggest','data-term="'+esc(n)+'" data-id="'+k+'"')).join('');
}
function streetFocus(k,n){
 const choices=sites[k].roads.filter(r=>r[0]===n);
 if(!choices.length)return;
 if(state.layer!=='draw')layer('draw');changeSite(k);
 const [,a,b,c,d]=areas.m;
 choices.sort((p,q)=>Math.hypot(p[1]-(a+c)/2,p[2]-(b+d)/2)-Math.hypot(q[1]-(a+c)/2,q[2]-(b+d)/2));
 const [,x,y]=choices[0];
 view.auto='';view.x=x;view.y=y;view.s=mobile()?1:1.25;bounded();paint();
 for(const r of roadNodes)if(r.label===n){r.tag.hidden=false;r.tag.classList.add('marked');const [u,v]=xy(r.x,r.y);r.tag.style.transform=`translate(${u}px,${v}px) translate(-50%,-50%) rotate(${r.degs}deg)`}
 toast(n+' · '+sites[k].name);
}
function goRoom(id,ix,origin='related'){
 const b=get(id);if(!b)return;
 const r=records(b)[ix];
 if(dlg.open)dlg.close();
 if(id===state.building&&r){
  state.back.push({id,around:false,scroll:$('.scrollbox')?.scrollTop||0,floor:state.floor,wing:state.wing,kind:state.kind,ls:state.highlightList,highlight:state.highlight,view:{...view}});
 }
 showPlace(id,r,origin);
}
function staffLinks(b,r){
 const key=norm(r.t);
 const links=(name,id,n,warning,kind='T')=>{
  const dest=get(id);
  if(!dest)return '';
  const ix=dest.r.findIndex(t=>t.k===kind&&norm(t.t)===norm(name)&&(!n||t.n===n));
  if(ix<0)return '';
  const label=(kind==='T'&&r.k==='T'?'':name)+(n?' · '+(id!==b.id?pinName(dest)+' ':'')+n:'')+(warning?' ↗':'');
  return button('linkedRoom',esc(label.replace(/^ · /,'')),'personLink',`data-id="${id}" data-ri="${ix}"`);
 };
 let html='';
 if(r.k==='G'){
  const placed=new Set((r.at||[]).map(x=>norm(x[0])));
  const pins=(r.at||[]).map(v=>links(...v)).join('');
  const names=uniq([...(r.who||'').split('、').filter(n=>n&&personIndex.some(p=>p.key===norm(n))),...(r.members||[])]).filter(n=>!placed.has(norm(n)));
  html+=(pins?'<label>成员的公开办公地点</label>'+pins:'');
  html+=names.length?'<label>相关成员 · 查教师名录</label>'+names.map(n=>button('people',esc(n),'personLink loose','data-term="'+esc(n)+'"')).join(''):'';
 }else{
  for(let team of r.groups||[]){
   const group=all.find(u=>u.r.some(e=>e.k==='G'&&e.t===team));
   if(group)html+=links(team,group.id,'',false,'G');
  }
  for(const u of all){
   for(const alt of u.r)if(alt!==r&&alt.k==='T'&&norm(alt.t)===key&&alt.dept===r.dept)
    html+=links(alt.t,u.id,alt.n,false);
  }
 }
 return html?'<div class="groupMembers">'+html+'</div>':'';
}
const personIndex=staffRecords.map(({b,r},i)=>({b,r,i,key:norm(r.t),text:norm(r.t+' '+r.d+' '+r.n+' '+(r.ph||'')+' '+(r.groups||[]).join(' ')+(b?b.name+' '+b.aka:'')),py:norm(r.py),dept:r.dept?.split(' · ')[0]||'其他'}));
const departList=uniq(personIndex.map(t=>t.dept)).sort(sortName);
let staffMax=48;
function personList(q,dep='',located=false){
 const z=parseScope(q),tok=z.q.split(/\s+/).map(norm).filter(Boolean);
 let a=personIndex.filter(v=>(!dep||dep===v.dept)&&(!located||v.b&&v.r.n)&&(!z.site||v.b?.site===z.site)&&tok.every(t=>v.key===t||v.text.includes(t)||t.length>1&&v.py.includes(t)));
 a.sort((p,t)=>Number(tok.includes(t.key))-Number(tok.includes(p.key))||Number(!!t.b)-Number(!!p.b)||Number(!!t.r.n)-Number(!!p.r.n)||sortName(p.r.t,t.r.t));
 return a;
}
function staffSuggest(q,res){
 const z=parseScope(q),tok=norm(z.q);
 if(tok.length<2||z.site||state.scope&&state.scope!=='*')return '';
 const hit=personIndex.filter(v=>!v.b&&(v.key===tok||v.key.startsWith(tok)||v.r.n&&norm(v.r.n).includes(tok)||v.r.aka&&norm(v.r.aka)===tok||tok.length>2&&v.py.includes(tok)));
 if(!hit.length||res.length>3&&!hit.some(t=>t.key===tok))return '';
 const name=hit.length===1?hit[0].r.t+' · '+hit[0].dept:hit.length+' 条教师名录';
 return button('people',icon('user',16)+esc(name)+' · 地址未落图'+icon('right',15),'dialSuggest','data-term="'+esc(z.q)+'"');
}
function people(q=''){
 staffMax=48;
 modal('教职工与研究人员',`<div class="staffBar"><div class="search">${icon('search',16)}<input type="search" id="pQuery" placeholder="姓名、拼音、院系、研究室或房间" value="${esc(q)}" maxlength="80" aria-label="查教师"></div>
 <div class="stFilter"><select id="pDept" aria-label="选择院系">${optionList(Object.fromEntries(departList.map(n=>[n,n])),'','全部院系')}</select><label><input id="pOnly" type="checkbox"> 有房号</label></div></div>
 <p class="staffHint" id="pCount"></p><div id="pHits"></div>`,true);
 staffResults();
}
function staffResults(more=false){
 if(!more)staffMax=48;
 const list=personList(by('pQuery').value,by('pDept').value,by('pOnly').checked);
 by('pCount').textContent=list.length+' 条名录与办公线索 · 同一人可能有多个地点，未注明办公房间的记录保留官网入口。';
 const parent=$('.modalBody'),y=parent.scrollTop;
 by('pHits').innerHTML=list.slice(0,staffMax).map(({b,r,i})=>{
  const label=b?whereLabel(b)+' · '+b.name+(b.id==='life'&&r.f.startsWith('B')?' 辅楼':'')+(r.n?' '+r.n:'（未列房号）'):(r.n||'未见可定位房号');
    const data=`<span><b>${esc(r.t)}</b><small>${esc(r.d)}</small><span class="personAddr">${icon(b?'pin':'link',13)}${esc(label)}</span></span>${icon('right',14)}`;
  return b?button('linkedRoom',data,'staffHit',`data-id="${b.id}" data-ri="${b.r.indexOf(r)}"`):button('personDetail',data,'staffHit','data-ri="'+i+'"');
 }).join('')+(list.length>staffMax?button('moreStaff','查看更多 · 还有 '+(list.length-staffMax)+' 条','moreStaff'):'')+(list.length?'':'<p>没有匹配的公开记录。可尝试姓名或院系简称。</p>');
 if(more)parent.scrollTop=y;else parent.scrollTop=0;
}
function geoInfo(b){
 const links=(b.osm||[]).map(k=>{
  const typ=({n:'node',w:'way',r:'relation'})[k[0]];if(!typ)return '';
  return `<a href="https://www.openstreetmap.org/${typ}/${k.slice(1)}" class="osmLink" rel="noopener noreferrer" target="_blank">查看 OpenStreetMap · ${esc(k)} ${icon('out',13)}</a>`;
 }).join('');
 const hint=b.offmap?'校方公开信息只能确认文字地址或所属机构，暂无对应点位。':b.accuracy==='建筑轮廓'?'按开放地理数据中的建筑范围绘制，点位在建筑内部，入口请看现场指引。':b.accuracy==='合楼分区'?'整栋轮廓来自开放地理数据，楼座按校方平面图划分，分界为示意。':'该点包含相对位置或名称比对，楼座界线、出入口仍以现场为准。';
 modal('位置依据',`<h3>${esc(b.name)} · ${esc(b.accuracy)}</h3><p>${esc(hint)}</p><p>${sites[b.site].name}　${esc(sites[b.site].note)}</p>${b.ll?'<p>WGS84 参考点　'+b.ll.join('，')+'<br>经纬度仅对应开放地图，不能直接当作高德坐标。</p>':''}${links}${sourceLinks([b.site==='sp'?'pic':b.site+'map','campus',...(b.osm?['osm']:[])])}`);
}
function plainHelp(){
 return isLocal?'<p>微信聊天中的 HTML 附件可能仅预览文件。这个文件供电脑浏览器本地打开，分享到微信请用已部署的网页链接。</p>':'<p>页面加载受限，或只想翻看楼层表，可使用 <a href="./directory.html" class="plainLink">免脚本查阅版</a>。</p>';
}


function openPlan(){
 const r=state.site==='sp'?'pic':state.site+'map';
 modal('校方地图',`<h3>${esc(sites[state.site].name)}</h3><p>${esc(sites[state.site].address)}</p><p>${esc(sites[state.site].note)}</p>${sourceLinks([r,'map','campus'])}<p>链接前往同济大学官网，需联网。<a class="plainLink" href="./directory.html">免脚本查阅版</a></p>`);
}
function sharePlace(){
 if(!state.building)return;
 const b=get(state.building);
 let url=location.href;
 if(state.highlight?.k==='P')url=url.split('#')[0]+'#'+b.id;
 if(!/^https?:/i.test(url)){toast('网页版部署到网站后即可复制链接');return}
 copy(url);
}


let lastStaff;
function personDetail(i){
 const v=personIndex[i];
 if(!v||v.b)return;
 const r=v.r;
 if(by('pDept'))lastStaff={q:by('pQuery').value,dep:by('pDept').value,only:by('pOnly').checked,max:staffMax,y:$('.modalBody').scrollTop};
 const ids=all.flatMap(b=>b.r.map((e,j)=>e.k==='G'&&(r.groups||[]).includes(e.t)?[b,e,j]:null)).filter(Boolean);
 const links=ids.map(([b,e,j])=>button('linkedRoom',esc(e.t)+' '+icon('right',13),'personLink',`data-id="${b.id}" data-ri="${j}"`)).join('');
 const txt=r.n?'校方地址线索 · '+r.n:'未见能对应到楼宇的公开房号。可通过下方名录核对办公地点。';
 const label=`<div class="staffDetail">${button('returnStaff',icon('back',16)+' 返回名录','lite')}<h3>${esc(r.t)}</h3>
 <p>${esc(r.d)}</p><div class="staffMemo">${icon('pin',16)}<span>${esc(txt)}</span></div>
 ${r.ph?'<div class="phones">'+r.ph.split(' ').map(ph=>'<a href="tel:021'+ph+'">'+icon('tel',14)+'021-'+ph+'</a>').join('')+'</div>':''}
 ${links?'<h3>学术团队</h3><div class="groupMembers">'+links+'</div>':''}<h3>校方资料</h3>${sourceLinks(r.s)}</div>`;
 modal('人员信息',label);
}
function staffBack(){
 let z=lastStaff;
 people(z?.q||'');if(!z)return;
 by('pDept').value=z.dep;by('pOnly').checked=z.only;staffMax=z.max;staffResults(true);$('.modalBody').scrollTop=z.y;
}


/* School names follow the university unit list. A school link never implies an individual office. */
const schoolIndex=db.schools.map((u,i)=>{
 const dep=departList.find(d=>u.name===d||u.name.startsWith(d+'（')||u.name.startsWith(d+'、'))||'';
 const buildings=u.b.map(get).filter(Boolean);
 const staff=dep?personIndex.filter(z=>z.dept===dep).length:0;
 return {...u,i,dep,staff,buildings,hay:norm([u.name,u.aka,u.py,...buildings.map(b=>b.name)].join(' '))};
});
let schoolPrevious={q:'',s:'',offset:0};
function schoolSel(q,sc){
 const words=q.trim().split(/\s+/).map(norm).filter(Boolean);
 return schoolIndex.filter(u=>(!sc||u.buildings.some(b=>b.site===sc))&&words.every(w=>u.hay.includes(w)));
}
function schoolSuggest(txt){
 const p=parseScope(txt),q=norm(p.q);
 if(['学院','院系','学校院系','院部','院部设置','学院一览','院系设置','院系索引','查院系'].includes(q))return button('schools',icon('ed',15)+'查看全校 '+schoolIndex.length+' 个院部'+icon('right',14),'dialSuggest');
 if(q.length<2)return '';
 const u=schoolIndex.find(z=>norm(z.name)===q||z.aka.split(/\s+/).some(a=>norm(a)===q)||norm(z.name.split('（')[0])===q);
 if(!u)return '';
 return button('schoolPage',icon('ed',16)+esc(u.name)+' · 院系入口'+icon('right',15),'dialSuggest schoolLead','data-ri="'+u.i+'"');
}
function schools(q='',s='',restore=false){
 if(!restore)schoolPrevious={q,s,offset:0};
 const old=schoolPrevious;
 modal('按院系找',`<div class="unitSearch"><div class="search">${icon('search',15)}<input type="search" id="unitQuery" placeholder="学院、简称或楼名" aria-label="检索院系" value="${esc(old.q)}"></div><select aria-label="按校区筛选院系" id="unitScope">${optionList(Object.fromEntries(siteList.map(id=>[id,sites[id].name])),old.s,'所有校区')}</select></div>
 <p class="staffHint" id="uCount"></p><div id="unitList"></div>`,true);
 schoolList();$('.modalBody').scrollTop=old.offset;
}
function schoolList(){
 const q=by('unitQuery').value,s=by('unitScope').value,list=schoolSel(q,s);
 by('uCount').textContent=list.length+' 个院部 · 按学校组织机构页排序，含跨校区教学与服务点。';
 by('unitList').innerHTML=list.map(u=>{
  const campus=uniq(u.buildings.map(b=>siteShort(b.site))).join(' / ');
  return button('schoolPage',`<span class="unitNo">${String(u.i+1).padStart(2,'0')}</span><span><b>${esc(u.name)}</b><small>${esc(campus)}　·　${u.buildings.length} 处关联地点${u.staff?'　·　'+u.staff+' 条人员记录':''}</small></span>${icon('right',16)}`,'unitLine','data-ri="'+u.i+'"');
 }).join('')||(`<p class="staffMemo">暂无符合条件的院部。试试简称或切换校区。</p>`);
}
function schoolPage(i){
 const u=schoolIndex[i];if(!u)return;
 if(by('unitQuery'))schoolPrevious={q:by('unitQuery').value,s:by('unitScope').value,offset:$('.modalBody').scrollTop};
 else schoolPrevious={q:'',s:'',offset:0};
 const tels=(u.ph||'').split(' ').filter(Boolean).map(n=>`<a href="tel:021${n}">${icon('tel',14)}021-${n}</a>`).join('');
 const quick=(u.desk||[]).map(([key,ix])=>{
  const b=get(key),r=b.r[ix],n=r.n?(' '+r.n):'';
  return button('linkedRoom',`<span><b>${esc(b.name+n)}</b><small>${esc(r.t)}</small></span>${icon('right',15)}`,'deskLine',`data-id="${key}" data-ri="${ix}"`);
 }).join('');
 const entries=u.buildings.map(b=>{
  const count=b.r.length+' 条地点详情';
  const location=b.offmap?siteShort(b.site)+' · 文字地址':whereLabel(b);
  return button('schoolPlace',badge(b)+`<span><b>${esc(b.name)}</b><small>${esc(location)} · ${b.r.length?count:'位置示意'}</small></span>${icon('right',15)}`,'unitLine','data-id="'+b.id+'" data-ri="'+i+'"')
 }).join('');
 modal('院系索引',`<div class="schoolInfo">${button('schoolsBack',icon('back',15)+' 返回院部列表','lite')}<h3>${esc(u.name)}</h3>
 ${tels?'<div class="phones">'+esc(u.role||'公共联络')+tels+'</div>':''}
 ${quick?'<div class="desks">'+quick+'</div>':''}
 ${u.staff?button('schoolStaff',icon('user',15)+' 查本院人员 · '+u.staff+' 条'+icon('right',14),'uStaff','data-ri="'+i+'"'):''}
 <p class="schoolNote">${esc(u.note||'关联办公、教学、科研或办事地点。楼内含其他单位信息，个人办公地址请以姓名检索。')}</p>
 <div class="unitSub">相关地点　${u.buildings.length}</div>${entries}
 <div class="unitSub">官方网站与资料</div>${sourceLinks(u.s)}</div>`,true)
}
function openSchoolStaff(i){
 const u=schoolIndex[i];if(!u?.dep)return;
 people('');by('pDept').value=u.dep;staffResults();
}
