function modal(title,html,wide=false){
 dlg.classList.toggle('wideDialog',!!wide);
 dlg.innerHTML=`<div class="modalTitle"><h2 id="dialogTitle">${esc(title)}</h2>${button('dismiss',icon('x',19),'close','aria-label="关闭"')}</div><div class="modalBody">${html}</div>`;
 if(!dlg.open)dlg.showModal();
 $('.modalBody').scrollTop=0;
}
function sourceLinks(arr){
 return `<div class="links">${uniq(arr).filter(id=>db.refs[id]).map(id=>{
 const [title,url]=db.refs[id];
 return /^https?:\/\//i.test(url)?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span>${esc(title)}<small>${esc(new URL(url).hostname)}${id==='yan2'?' · 可能需要校内登录':''}</small></span>${icon('out',15)}</a>`:`<p>${esc(title)} · 不是校方公布的房间目录</p>`;
 }).join('')}</div>`;
}
function detailSources(index){
 const b=get(state.building);if(!b)return;
 const e=records(b)[index],keys=e?e.s:uniq([...b.s,b.site==='sp'?'pic':b.site+'map',...(b.osm?['osm']:[]),...b.r.flatMap(v=>v.s)]);
 modal(e?'条目来源':'地点资料',`<h3>${esc(e?[address(b,e,true),e.t].join(' · '):b.name)}</h3>${e?.tag?'<p>信息类型 · '+esc(marks[e.tag]||e.tag)+'</p>':''}
 <p>${e?'房间号中的楼层按常规编号整理，具体位置和开放安排以相应单位为准。':'楼名和位置参考校方平面图，以下链接也包括该地点的详情资料。'}打开原网页需要联网。有些院系页面可能要求校园网或统一身份登录。</p>${sourceLinks(keys)}<div class="modalActions">${button('dataInfo','整理说明','lite')}${button('dismiss','完成','primary')}</div>`);
}
function revisionStamp(){
 const time=esc(db.updatedAt||'');
 return time?`<span class="atlasStamp">更新于 <time datetime="${time}">${time.slice(0,16).replace('T',' ')}</time>（北京时间）</span>`:'';
}
function help(){
 modal('使用说明',`<p class="authorLine">同济校园地图　·　作者 <strong>hehehegfd</strong>　·　非官方<br>${revisionStamp()}</p><div class="guide"><div>${icon('search',22)}<section><h3>按楼名、教师、房间或服务找地点</h3><p>点「院系」可按学院找相关楼宇和人员。搜索支持拼音首字母、部门、仪器名称和房间号。点击匹配条目会直接进入楼层。</p>${chips()}${plainHelp()}</section></div>
 <div>${icon('map',22)}<section><h3>查看地图</h3><p>拖动地图，用滚轮或双指缩放。左上角切换校区与片区，右上角可查看校方地图。搜索框默认检索全校，例“嘉定教务”。点楼名或建筑查看详情，用「周边」找附近的校门、地铁、餐饮和自习地点。手机上拖动面板上沿调整高度。</p>
 <p class="shortcut"><kbd>/</kbd> 搜索　<kbd>+</kbd> <kbd>−</kbd> 缩放　<kbd>0</kbd> 主区　<kbd>Esc</kbd> 返回</p></section></div>
 <div>${icon('layers',22)}<section><h3>看楼内信息</h3><p>选择「楼层一览」查看整栋楼的分布，或在校园名录中按类型筛选。名录中点「按条目」可直接对照房间、仪器和联系人。「来源」列出公开依据，活动记录不能保证房间的日常用途。</p></section></div>
 <div>${icon('star',22)}<section><h3>收藏与个人补充</h3><p>点击星标收藏地点，在详情底部记录房间和备注。数据仅留在当前浏览器。移动文件、换设备或清理浏览器前请导出备份。</p></section></div></div>
 <div class="modalActions">${button('phonebook','常用电话','lite')}${button('dataInfo','数据与来源','lite')}${button('backup','备份与导入','lite')}${button('dismiss','知道了','primary')}</div>`);
}
function dataInfo(){
 const n=new Set(Object.values(db.refs).map(v=>v[1]).filter(Boolean)).size;
 modal('数据与来源',`<h3>同济校园地图 · 非官方</h3><p>作者 <strong>hehehegfd</strong><br>${revisionStamp()}</p><p>共 ${drawn.length} 处地图位置和 ${all.length-drawn.length} 处文字地址，${counts.records} 条地点详情，${db.people.length} 条未落图名录或补充地址。链接按地址去重后共 ${n} 个。</p>
 <h3>${sites[state.site].name} · 位置依据</h3><p>${esc(sites[state.site].note)} 位置标签可打开建筑的具体来源。楼座、楼内位置与餐饮营业状态请以现场为准。</p>
 <h3>版权与许可</h3><p>© <a class="plainLink" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a>，地理数据采用 ODbL 1.0。底图取自 Geofabrik 上海区域 2026-12-28 数据。通过 YourTJ Pulse 地点文件核对 78 个相同 OSM 要素，项目采用 MIT 许可。校区分布、楼名和院系信息参考同济大学公示资料。${isLocal?'校名、标志与校方平面图权利归原权利人，供个人核对。':'<a class="plainLink" href="./credits.html">项目与数据许可</a>'}</p>
 <h3>地址怎样更新</h3><p>同一事项有多个门牌时，优先采用较新的校方通知。没有可比日期时，教师看本人主页的办公室栏，办事看负责部门的业务页。多校区办公、实验室和通信地址分开列出。更新时间指地图版本，实际办公安排请以所在单位为准。</p><h3>如何看房间和仪器</h3><p>楼层来自学校表格或按房号归类。未列楼层表示查到其他信息，无法确定物理楼层。课题组的人员地点仅代表各自办公室。仪器为公开目录和预约项目，一台设备可能有多项服务。“平台目录”和“联络地点”只确认所属单位。带有“活动记录”“历史地址”或“地址有分歧”的地点请事先确认。</p>${plainHelp()}
 <h3>常用资料</h3>${sourceLinks(['campus','map','hotline','osm','ytj','cc','cdept','time','food','chemlab','am','lib','hall','wifi','gate'])}
 <div class="modalActions">${button('allRefs','全部来源','lite')}${button('dbExport',icon('download',15)+'导出公开目录','lite')}${button('dismiss','关闭','primary')}</div>`,true);
}
function allRefs(){
 modal('公开资料索引',`<p>链接需要联网。点击各楼房间右下方的「来源」可查看对应资料。</p><div class="search">${icon('search',18)}<input id="srcQuery" type="search" placeholder="按资料名称或域名筛选" aria-label="查找来源"></div><div id="srcList"></div>`,true);showSources('');
}
let sourceLimit=80;
function showSources(q,more=false){
 if(!more)sourceLimit=80;
 const found=new Set();
 const keys=Object.keys(db.refs).filter(k=>{
 const [name,url]=db.refs[k];if(!url||found.has(url)||!norm(name+url).includes(norm(q)))return false;
 found.add(url);return true;
 }).sort((k,l)=>sortName(db.refs[k][0],db.refs[l][0]));
 by('srcList').innerHTML=`<p>${keys.length} 个资料链接</p>`+sourceLinks(keys.slice(0,sourceLimit))+(keys.length>sourceLimit?button('moreRefs','再看一页','moreStaff'):'');
}
let editEntry=null;
function noteDialog(ix){
 const b=get(state.building);if(!b)return;
 const prior=records(b)[ix];editEntry=prior?.k==='P'?prior:null;
 const e=editEntry||{},f=e.f||state.floor;
 const part=f==='*'?(state.wing==='*'?'':state.wing):wing(f);
 modal(editEntry?'编辑我的补充':'补充信息',`<form id="editForm"><h3>${esc(b.name)}</h3><p>只记录你了解的地点信息。补充内容留在此浏览器，可搜索和导出。</p>
 <div class="noteFields"><label>楼座<select name="wing">${optionList(b.id==='life'?{B:'医学楼辅楼'}:b.id==='hospital'?{A:'主楼',B:'辅楼'}:b.id==='chem'?{A:'化学主楼',B:'化学南楼'}:{A:'A 楼',B:'B 楼',C:'C 楼',D:'D 楼',E:'E 楼',S:'南楼',N:'北楼'},part,'不分楼座')}</select></label>
 <label>楼层<input name="floor" type="number" min="-9" max="99" placeholder="例 2" value="${f==='*'||!floorNum(f)?'':floorNum(f)}"></label>
 <label>房间或方位<input name="no" maxlength="22" placeholder="例 A218" value="${esc(e.n)}"></label></div>
 <label>名称<input name="title" required maxlength="76" placeholder="办公室、实验室或服务名称" value="${esc(e.t)}"></label>
 <label>说明<textarea name="details" rows="4" maxlength="650" placeholder="所属单位、仪器、开放时间或其他备注">${esc(e.d)}</textarea></label>
 <div class="modalActions">${editEntry?button('deleteNote',icon('trash',16)+'删除','danger','type="button"'):''}${button('dismiss','取消','lite','type="button"')}<button type="submit" class="primary">保存补充</button></div></form>`);
 $('#editForm').addEventListener('submit',ev=>{
 ev.preventDefault();const fd=new FormData(ev.target);
 const f=Number(fd.get('floor'))||0;
 const e=validateEntry({b:b.id,f:fd.get('wing')+f,n:fd.get('no'),t:fd.get('title'),d:fd.get('details')});
 if(!e){toast('请填写有效的地点名称');return}
 if(editEntry)stored.entries=stored.entries.map(old=>old===editEntry?e:old);
 else stored.entries.push(e);
 persist();dlg.close();showPlace(b.id,e);if(localOK)toast('个人补充已保存');
 });
}
function deleteNote(){
 if(!editEntry)return;
 modal('删除这条个人补充？',`<p>${esc(editEntry.t)} · 只会移除此条个人记录。</p><div class="modalActions">${button('dismiss','取消','lite')}${button('confirmDelete','删除','danger')}</div>`);
}
function confirmDelete(){
 if(!editEntry)return;
 stored.entries=stored.entries.filter(e=>e!==editEntry);editEntry=null;persist();dlg.close();showPlace(state.building);toast('已移除这条个人补充');
}
function backup(){
 modal('备份与导入',`<h3>${stored.favorites.length} 个收藏 · ${stored.entries.length} 条个人补充</h3><p>导出 JSON 文件保留收藏和个人补充。导入时会按地点和内容合并，跳过重复项。不会导出浏览记录，也不会上传任何内容。</p>
 <p>浏览器对本地 HTML 的存储支持各异。请在换浏览器、移动文件或清理缓存前保存备份。</p>
 <div class="modalActions">${button('import',icon('upload',16)+'导入备份','lite')}${button('export',icon('download',16)+'导出备份','primary')}</div>`);
}
function stamp(){
 const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')).join('');
}
function publicExport(){
 const meta={...db,places:db.places.map(b=>({...b,...(b.mapxy?{x:b.mapxy[0],y:b.mapxy[1]}:{}),r:b.r.filter(e=>!e.s.includes('user'))})),refs:Object.fromEntries(Object.entries(db.refs).filter(([k])=>k!=='user')),zones,types,notes:'同济校园地图，作者 hehehegfd。x、y 为分校区导览图坐标。若有 ll，其顺序为 WGS84 经度、纬度。地理数据 © OpenStreetMap contributors（ODbL 1.0）。f 为楼座与楼层，0 为未注明。n 为房号或位置，k 为类型，t 为标题，d 为说明，s 为来源编号。'};
 // The offline edition includes private context. Strip it without shifting public desk links.
 if(isLocal){
  const offsets=new Map(db.places.map(b=>[b.id,b.r.filter(e=>e.s.includes('user')).length]));
  meta.schools=db.schools.map(row=>row.desk?{...row,desk:row.desk.map(([id,i])=>[id,i-offsets.get(id)])}:row);
  for(const b of meta.places){
   const shift=offsets.get(b.id);
   if(b.retired)b.retired=b.retired.map(n=>n-shift);
   if(b.moved)b.moved=Object.fromEntries(Object.entries(b.moved).map(([key,[id,f,n]])=>{
    const [oldFloor,old]=key.split('/');
    return [oldFloor+'/'+(Number(old)-shift),[id,f,n-offsets.get(id)]];
   }));
  }
 }
 download('同济校园公开目录_'+stamp()+'_v3.json',meta);
}
by('importfile').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
 if(file.size>6000000)throw Error();
 const raw=JSON.parse(await file.text());
 if(!['siping-user-v1','tongji-user-v2'].includes(raw.type)||!Array.isArray(raw.favorites)||!Array.isArray(raw.entries))throw Error();
 let fav=uniq(raw.favorites.filter(k=>ids.has(k)&&!stored.favorites.includes(k)));
 let known=new Set(stored.entries.map(e=>JSON.stringify(e)));
 let items=raw.entries.map(validateEntry).filter(e=>{if(!e)return false;let s=JSON.stringify(e);if(known.has(s))return false;known.add(s);return true});
 if(stored.entries.length+items.length>3000)throw Error();
 stored.favorites.push(...fav);stored.entries.push(...items);persist();dlg.close();renderPanel();if(localOK)toast('已合并 '+fav.length+' 个收藏和 '+items.length+' 条个人补充。');
 }catch{modal('无法导入','<p>请使用此地图导出的个人备份 JSON，文件应小于 6 MB，合并后不超过 3000 条补充。</p>'+button('backup','返回','primary'))}
});
dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return;
 const r=dlg.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
});

const civilSummary={
 'A-1':'教学创新基地与观摩空间',A1:'教务、团委、学工、A101 报告厅',A2:'学院办公室、A205 和 A218 会议室',A3:'建工系办、A305 和 A313 研讨会场',A4:'建筑工程系教研办公',A5:'钢结构期刊编辑部、建工系教研办公',A6:'建筑工程系教研办公',A7:'建筑工程系教研办公',A8:'A804 会议室、建工系教研办公',
 B1:'辅导员办公室、CAI 实验室',B2:'防灾系、期刊中心、B203 会议室',B3:'学院综合管理、防灾系教研办公',B4:'结构防灾减灾工程系教研办公',B5:'B504 会议室、防灾系教研办公',B6:'B605 团学活动记录',B7:'地质与水利工程系教研办公'
};
function floorChart(b){
 const rr=records(b);
 const wings=uniq(rr.map(e=>wing(e.f))).sort((a,b)=>b?(!a?1:sortName(a,b)):-1);
 const blocks=wings.map(w=>{
  const section=rr.filter(q=>wing(q.f)===w);
  const levels=uniq(section.map(q=>q.f)).sort((a,c)=>Number(!floorNum(a))-Number(!floorNum(c))||floorCmp(a,c));
  const rows=levels.map(f=>{
   const group=section.filter(q=>q.f===f).sort((a,c)=>(a.tag==='线索')-(c.tag==='线索')||rankRoom(a,c));
   const rooms=uniq(group.map(q=>q.n).filter(Boolean)).sort(sortName).join('、');
   const names=uniq(group.slice().sort((x,y)=>Number(x.k==='T')-Number(y.k==='T')).map(q=>q.t.split(' · ')[0]));
   const label=b.id==='civil'&&civilSummary[f]||names.slice(0,3).join('、')+(names.length>3?'等':'');
   const nn=group.filter(x=>x.k==='T').length;
   const sub=(nn?nn+' 条教师记录 · ':'')+(rooms||group.length+' 条详情');
   return button('toFloor',`<strong>${floorNum(f)?floorNum(f)<0?'−'+Math.abs(floorNum(f))+'F':floorName(f,true):'其他'}</strong><span><b>${esc(label)}</b><small>${esc(sub)}</small></span>${icon('right',14)}`,'chartLine'+(state.floor===f?' current':''),`data-value="${f}" title="${esc(label+'　'+sub)}"`);
  }).join('');
  return `<section>${wings.length>1||w?`<h3>${esc(wingName(b,w))}<small>${section.length} 条</small></h3>`:''}${rows}</section>`;
 }).join('');
 modal(b.name+' · 楼层一览',`<p class="chartTip">选择楼层可查办公室、教师与来源。楼层按校方说明或房间编号归类，仅展示有资料的楼层。</p><div class="floorChart${wings.length>1?' split':''}">${blocks}</div>`,true);
 dlg.classList.add('chartBox');
}


const campusLines=[
 ['学校总机','65982200','总机 查号 联系电话 大学总机'],
 ['校园安全求助','65982404 65980110','保卫处 校内报警 保安','police'],
 ['校内急诊','65980120','急诊电话 医院','hospital'],
 ['门诊服务台','65988837','校医院 门诊部','hospital'],
 ['大学生医保咨询','65988823','医保政策 医保卡 报销','hospital'],
 ['失物招领','65987516','失物招领 丢东西 捡到 寻物 丢失 遗失'],
 ['户籍业务','65982850','户口 户政','police'],
 ['学生心理咨询','65983723','心理健康 预约 心理中心','jingwei'],
 ['学生资助','65983932','助学金 奖学金 贷款 勤工助学','shan'],
 ['学业发展与指导','65984544','同舟助飞 学业指导','shan'],
 ['就业指导','65981173 65983558','就业中心 毕业 就业咨询','jingwei'],
 ['学生社区管理育人','65982977','社区服务'],
 ['学工系统咨询','65983280','学工部 信息化 学生大数据'],
 ['四平路宿舍','65983080','宿舍 退宿 入住 调宿 门禁 转宿','dormsw3'],
 ['彰武宿舍','65980564','宿舍 退宿 入住 调宿 门禁 彰园'],
 ['住宿费查询','65983518','住宿费 宿舍缴费','dormsw3'],
 ['留学生住宿','65983001','留学生公寓 国际学生住宿 总台','international'],
 ['后勤服务','65981234','后勤热线 报修 保障','xi'],
 ['水电保障值班','65982640','24小时 水电报修 漏水 停电 断电 没水','xi'],
 ['网络咨询','65989006','上网 网络 校园网 Wi-Fi 无线网','info'],
 ['图书馆咨询','65983994','借书 还书 阅读','lib'],
 ['经费报销与付款','65985989','财务处 经费 付款 财务报销'],
 ['学杂费缴纳','65981532 65984345','学费 缴费 财务处'],
 ['本科生招生','65982643','本科招生 招生办 本招办'],
 ['研究生招生','65982944','研究生招生办 研招办 招生咨询'],
 ['嘉定网络咨询','69584635','校园网 网络','jd_fu'],
 ['沪西网络咨询','51030217','校园网 网络','hx_net'],
 ['沪西能源办','51030551','用水 用电','hx_energy'],
 ['临港基地行政','20926950','海洋','lg_lab']
];
function dialLine([label,numbers,terms,id]){
 const b=get(id);
 return `<div class="dialLine"><span>${esc(label)}</span><div>${numbers.split(' ').map(n=>`<a href="tel:021${n}">${icon('tel',12)}021-${n}</a>`).join('')}</div>${b?button('linePlace',icon('pin',15),'lite',`data-id="${id}" aria-label="查看${esc(b.name)}" title="相关地点 · ${esc(b.name)}"`):'<i></i>'}</div>`;
}
function lookupLines(q){
 const word=norm(q).replace(/(联系电话|电话号码|咨询电话|电话|号码)$/,'').replace(/^021/,'');
 if(!word)return q?[]:campusLines;
 return campusLines.filter(([k,n,t])=>norm(k+n+t).includes(word));
}
function lineResults(){
 const ls=lookupLines(by('telQuery').value);
 by('telRows').innerHTML=ls.map(dialLine).join('')||'<p>未找到号码，请试试服务名称。</p>';
}
function phonebook(t=''){
 modal('常用电话',`<div class="search">${icon('search',18)}<input id="telQuery" type="search" placeholder="搜索事项或号码" value="${esc(t)}" aria-label="搜索常用电话"></div><p>未注明校区的号码以校本部或校级部门为主。点击号码可拨号。定位图标会打开相关楼宇，部分咨询电话没有固定接待窗口。</p><div id="telRows"></div><h3 class="dialRef">电话来源</h3>${sourceLinks(['hot','hotline','campusline','dorm','dorm1','hxnet','hxpower','mlabadm'])}`);lineResults();
}
function dormLines(b){
 if(b.site!=='sp'||b.c!=='home'||['international','dormsw3'].includes(b.id))return '';
 const codes=b.z==='z'?['65980564','65981234']:['65983080','65983518','65981234'];
 return `<section class="room dormGuide"><b>${b.z==='z'?'彰武片区':'四平路校区'}住宿服务</b><p>入住、调宿、退宿及门禁请先联系公寓服务。下方号码供片区咨询使用。</p>${codes.map(k=>dialLine(campusLines.find(l=>l[1]===k))).join('')}<div class="roomFoot">${button('phonebook',icon('tel',13)+'所有常用电话与来源','source')}</div></section>`;
}