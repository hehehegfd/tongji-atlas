const keyStore='tongji.campuses.v2';
let localOK=true,stored={favorites:[],recent:[],entries:[]};
function validateEntry(a){
  if(!a||!ids.has(a.b)||typeof a.t!=='string'||!a.t.trim()||typeof a.f!=='string'||!/^[A-Z]?-?\d{1,2}$/.test(a.f))return;
  const text=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
  return {b:a.b,n:text(a.n,22),f:a.f,t:text(a.t,76),d:text(a.d,650),k:'P',s:[],tag:'我的补充'};
}
function persist(quiet=false){
  try{localStorage.setItem(keyStore,JSON.stringify(stored));localOK=true}
  catch{localOK=false;if(!quiet)toast('浏览器未允许保存，请在「我的收藏」中导出备份。')}
}
try{
  const value=JSON.parse(localStorage.getItem(keyStore)||'null');
  if(value){
    for(let k of ['favorites','recent'])if(Array.isArray(value[k]))stored[k]=uniq(value[k].filter(key=>ids.has(key)));
    if(Array.isArray(value.entries))stored.entries=value.entries.map(validateEntry).filter(Boolean).slice(0,3000);
  }
}catch{localOK=false}
const isFav=id=>stored.favorites.includes(id),records=b=>[...b.r,...stored.entries.filter(e=>e.b===b.id)];
const query=by('query'),content=by('content'),panel=by('panel'),directory=by('directory'),dlg=by('modal');
const state={site:'sp',scope:'',dirSite:'',nav:'explore',cat:'',q:'',tab:'popular',district:'m',building:null,around:false,wing:'',floor:'*',kind:'',highlight:null,highlightList:[],filter:'',openNow:false,layer:'draw',zone:'',dirKind:'',dirZone:'',dirCat:'',dirQuery:'',dirDetail:false,dirFlat:false,dirContact:false,dirLimit:90,sheet:'mid',favMode:'favorites',back:[],scrollY:0};
const counts=all.reduce((a,b)=>{a.records+=b.r.length;a.active+=+!!b.r.length;return a},{records:0,active:0});
function wing(f){return f.match(/^[A-Z]/)?.[0]||''}
function floorNum(f){return Number(f.replace(/^[A-Z]/,''))}
function floorName(f,short=false){
 const v=floorNum(f);return v===0?(short?'其他':'未分层'):v<0?('地下'+(-v)+'层'):v+(short?'F':'层');
}
function wingName(b,w){
 if(b.id==='jd_tongxin')return w==='N'?'北楼':w==='S'?'南楼':'其他';
 if(b.id==='life')return w==='B'?'医学楼辅楼':'医学楼及其他';
 if(b.id==='hospital')return w==='A'?'主楼':w==='B'?'辅楼':'院区服务';
 if(b.id==='ocean')return w==='B'?'实验楼 B 区':'海洋楼及其他';
 if(b.id==='chem')return w==='B'?'化学南楼':w==='A'?'化学主楼':'其他';
 if(b.id==='yifu')return w==='S'?'南楼':w?w+' 区':'主楼';
 return w?w+' '+(b.id==='france'?'区':'楼'):'公共信息';
}
function address(b,q,withName=false){
 let info=[],w=wing(q.f);
 if(withName)info.push(b.name);
 if(w||b.id==='yifu')info.push(wingName(b,w));
 if(floorNum(q.f))info.push(floorName(q.f));
 if(q.n&&q.n!=='地下')info.push(q.n);
 return info.join(' · ');
}
function floorCmp(a,b){return sortName(wing(a),wing(b))||floorNum(a)-floorNum(b)}
function rankRoom(a,b){return floorCmp(a.f,b.f)||(a.k==='F')-(b.k==='F')||Number(!a.n)-Number(!b.n)||sortName(a.n||'',b.n||'')||sortName(a.t,b.t)}
function hoursToday(e){return e.weekend&&[0,6].includes(new Date(Date.now()+28800000).getUTCDay())?e.weekend:e.hrs}
function timeCN(){
 return new Date(Date.now()+28800000).toISOString().slice(11,16);
}
function isServing(r,time=timeCN()){
 const t=time.replace(':','');
 return !!r.hrs&&hoursToday(r).split(',').some(s=>{const [a,b]=s.split('-');return a<=t&&t<b});
}
function hours(r){
 return hoursToday(r)?.split(',').map(x=>x.replace(/(\d\d)(\d\d)/g,'$1:$2').replace('-','–')).join('　')||'';
}
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[·.\-———_，,、：:（）()\/\\？?&+°\s]+/g,'').replaceAll('一二九','129').replaceAll('试验室','实验室').replaceAll('硏','研');
const zhFloor='零一二三四五六七八九十';
const phraseKeys=['土木工程学院','南区三教','南区二教','南三教','南二教','三教','二教','桥梁系','岩土楼','南区第三教学楼','北苑食堂','学苑食堂','生命大楼','医学楼','同济大厦','土木','土木楼','建工系','岩土','桥梁','防灾系','教务处','同济大学','同济大厦a楼','同济大厦a座','图书馆','学苑','西苑','北苑','东苑','三好坞','教学北楼','教学南楼','国康路','物理馆','化学','环境学院','城规','外院','法学院','研招办','经管','东区','四平路校区','彰武','生活区','四平路','后勤处','后勤','樱花大道','生科','教一','南二教'];
const specialTerms={__proto__:null,
 '活动室':'活动室','实验室联系方式':'实验室电话','校园卡自助补卡':'补卡','校园卡补办地点':'补卡','补卡机':'补卡','查老师':'教师','找老师':'教师','自助补办校园卡':'自助补卡','校园卡丢了':'补卡','丢了校园卡':'补卡','校园卡挂失':'挂失','取快递':'快递','寄快递':'快递','收快递':'快递','快递站':'快递','快递点':'快递','拿快递':'快递','打印店':'文印','哪里打印':'文印','文印店':'文印','自助文印':'文印','寄存行李':'存包','物品寄存':'寄包柜','补办学生卡':'补卡','洗澡':'浴室','电费充值':'圈存机','交电费':'圈存机','交水电费':'圈存机',
 '中午吃饭':'食堂','晚上吃饭':'食堂','哪里吃饭':'食堂','吃什么':'食堂','午餐':'食堂','晚餐':'食堂','早餐':'早饭','宵夜':'夜宵','夜饭':'夜宵','夜间食堂':'夜宵','深夜食堂':'夜宵','夜市':'夜宵','夜餐':'夜宵','食堂夜宵':'夜宵','午饭':'食堂','晚饭':'食堂',
 '食堂早餐':'早饭','夜宵食堂':'夜宵','通宵自习':'24小时','通宵自习室':'24小时','24h':'24小时','24小时自习室':'24小时','24小时自习':'24小时','全天自习':'24小时',
 '宿舍浴室报修':'浴室维保','宿舍报修':'浴室维保','水电维修':'水电报修','补办校园卡':'补卡','校园卡补办':'补卡','补办一卡通':'补卡','挂失补卡':'补卡',
 '办校园卡':'校园卡','报销发票':'报销','开发票':'发票','查档案':'档案','退寝':'退宿','校医院急诊':'校内急诊','学费缴纳':'学杂费','打印成绩单':'成绩单',
 '扫描电镜':'扫描电子显微镜','扫面电镜':'扫描电子显微镜','透射电镜':'透射电子显微镜','核磁':'核磁共振','同济图书馆':'图书馆','会议室预约':'会议室',
 '报销投递机':'报账投递机','自助报销机':'报账投递机','自助报销投递机':'报账投递机','财务投递机':'报账投递机','报销机':'报账投递机','报销投递点':'报账投递机','校车站':'校车','班车站':'班车','嘉定校车':'嘉定方向','电瓶车上牌':'电动自行车上牌','电动车上牌':'电动自行车上牌','教务和团委':'教务团委',
 '教务办公室':'教务','教务办':'教务','团委办':'团委','实验仪器':'仪器','土木工程系':'土木工程学院','土木院':'土木工程学院','团委办公室':'团委','本科生院教务处':'本科教务','政国学院':'政治与国际关系学院'
};
const synonyms={__proto__:null,
 '班车站':['校车站'],'打印资料':['自助打印','文印'],'就餐':['食堂','餐饮'],'饭堂':['餐厅','食堂'],'桥梁系':['桥梁工程系','桥梁馆'],'财务处':['财务'],'仪器预约':['仪器设备'],'实验平台':['实验室','平台目录'],'课题组':['团队','研究室'],'机房位置':['机房'],'水利系':['水利工程系'],
 '校车':['班车'],'班车':['校车'],'教务团委':['教务','团委'],'实验设备':['仪器设备'],'自助打印':['自助打印机','自助打印服务'],'开证明':['证明'],'校医院挂号':['挂号'],
 '文印':['自助打印','复印'],'打印':['文印'],'充饭卡':['圈存机'],'饭卡':['校园卡'],'伙食':['餐饮'],'吃饭':['食堂','餐饮'],'早饭':['早餐'],'电话':['联系方式'],'负责人':['联系人'],'设备':['仪器'],'仪器':['实验设备'],'咖啡厅':['咖啡'],'系办公室':['系办'],
 '教务处':['教务'],'学院办':['学院办公室'],'院办':['学院办公室','综合办公室'],'食堂':['饮食广场'],'夜宵':['宵夜'],
 '校园卡':['一卡通'],'电镜':['电子显微镜'],'打印机':['打印'],'取件':['快递'],'健身房':['健身区'],'学工办':['学生工作'],'教研室':['教研'],
 '系办':['系办公室'],'餐厅':['食堂'],'辅导员':['导员'],'主门':['正门'],'本科教务':['本科生教务'],'本科生教务':['本科教务'],'实验仪器':['仪器设备'],
 '本科教学':['本科生教务'],'团委':['分团委'],'自习':['学习空间','阅览'],'自习室':['学习空间','自习'],'抢座':['座位'],
 '研究生院':['研究生教务'],'研究团队':['课题组','团队'],'土木工程学院':['土木大楼'],'办公室':['办公','院办'],'会议室':['报告厅'],'实验室':['重点实验室','实验中心','实验科研'],'博士生楼':['博思楼'],'一站式':['综合服务大厅'],'院长':['学院领导'],
 '门诊':['校医院'],'住院':['校医院'],'一卡通':['校园卡'],'失物':['失物招领'],'快递':['菜鸟驿站'],'咖啡店':['咖啡'],'办卡':['补卡'],
 '健身':['体育馆'],'核磁共振':['核磁'],'建筑学院':['建筑与城市规划'],'校团委':['共青团同济大学委员会'],'名人':['纪念像'],
 '建工':['建筑工程系'],'防灾系':['结构防灾减灾工程系'],'教学楼':['教学南楼','教学北楼'],'西餐':['西式简餐'],
 '研究生教务':['研究生培养'],'电子扫描显微镜':['扫描电子显微镜'],'sem':['扫描电子显微镜'],'tem':['透射电子显微镜'],'xrd':['x射线衍射','x射线粉末衍射'],
 '导员':['辅导员'],'宵夜':['夜宵'],'机房':['计算机教学'],'报告厅':['演讲厅'],'答辩':['答辩场地'],'报修':['维修','维保']
};
function prep(t){
 const line=t.normalize('NFKC').toLowerCase().trim();
 if(!line)return '';
 const match=norm(line);
 if(known.has(match))return match;
 return line.replace(/^[请您]*问(?:一下|下)?\s*|^请问|^我想(?:查一下|找一下|找)|^帮我(?:查一下|找一下|找)|^怎么去|^哪里(?:能|可以|有)|^在哪[里儿]?(?:能|可以)?/,'').replace(/(?:里面|里边|内|上面|里)?(?:都)?(?:有什么|有哪些|有啥)(?:办公室和部门|地方|单位|房间|部门)?(?:啊|呢|呀|吗)?[?？。!！ ]*$/,'').replace(/(?:的)?(?:在哪[儿里]?|在什么地方|几楼|怎么走|坐标|的地址|的位置)(?:啊|呢|呀|吗)?[?？。!！ ]*$/,'').replace(/[?？。!！]+$/,'').replace(/^同济大学\s*(?=.{2})/,'').replace(/([a-z])\s*(?:座|栋|楼)\s*(?:b1\b|负[一1][楼层]?|地下一[楼层]?|地下1[楼层]?|地下室)/g,'$1地下1层').replace(/([ab])栋/g,'$1楼').replace(/同济大厦\s*a\s*(?:楼|座|栋)?\s*(?=[一二三四五六七八九十\d])/g,'同济大厦 ').replace(/同济大学四平路校区|四平路校区/g,' ').replace(/([a-z])\s*(?:座|栋|楼|区)\s*(?=[一二三四五六七八九十\d])/g,'$1')
 .replace(/([a-z])\s+(?=\d{3,4}|[楼座])/g,'$1')
 .replace(/(\d)\s+(?=[层楼])/g,'$1')
 .replace(/([a-z])座/g,'$1楼')
 .replace(/([一二三四五六七八九]?)十([一二三四五六七八九]?)(?=[楼层])/g,(m,a,b)=>String((a?zhFloor.indexOf(a):1)*10+(b?zhFloor.indexOf(b):0))).replace(/([一二三四五六七八九十])(?=[楼层])/g,(c,cap,p,str)=>/西南|西北|学$/.test(str.slice(Math.max(0,p-2),p))?c:zhFloor.indexOf(c))
 .replace(/(\d{1,2})(?:楼|层|f)(?![a-z0-9])/g,(g,n,p,str)=>/西南|西北|彰园|岭园|宿舍|学$/.test(str.slice(Math.max(0,p-2),p))?n+'楼':n+'层')
 .replace(/([a-z]?\d{3,4})(?:会议室|房间|室|教室|办公室|号房|号室)(?=\s|$)/g,'$1').trim();
}
let cache=new WeakMap();
function indices(b,e){
 if(cache.has(e))return cache.get(e);
 let v;
 if(b===e){
  v=[b.name,b.aka,b.py,b.desc,cats[b.c],zones[b.z],b.c==='food'?'餐饮食堂餐厅吃饭美食饭堂早餐早饭中饭晚饭午餐晚餐':b.c==='home'?'住宿宿舍':b.c==='gate'?'交通出入口':b.c==='lab'?'实验室':''].map(norm);
 }else{
  let a=wing(e.f),f=floorNum(e.f),place=(a?wingName(b,a)+' '+a+'座 ':'')+(f?floorName(e.f)+' '+f+'F':'');
  v=[e.n,e.t,e.who,e.ph,types[e.k],place,[e.py,e.cp].filter(Boolean).join(' '),e.d+(b.id==='sem'&&e.n?' A'+e.n:''),e.k==='M'?'开会会场':'',e.k==='Q'?'仪器设备':'',a?(' '+a+(f<0?'地下'+(-f):(f||''))+'层'):'',e.k==='D'&&e.hrs&&parseInt(e.hrs.slice(0,4),10)<901?'早饭早餐':'',e.hrs?hours(e):'',e.ph||e.who?(e.ph?'联系电话电话号码':'')+(e.who?'联系人负责人':'联络人'):'',e.k==='T'?'教师教授老师办公室师资人员':e.k==='G'?'团队课题组研究室':'',(e.groups||e.members||[]).join(' '),(e.dept||'')+(e.k==='G'?groupAlias(e.t):'')].map(norm);
 }
 cache.set(e,v);return v;
}
const known=new Set(all.flatMap(b=>[norm(b.name),...b.aka.split(' ').map(norm)]));
const buildingNames=uniq([...phraseKeys.map(norm),...all.flatMap(b=>[b.name,...b.aka.split(' ')].map(n=>norm(n)).filter(n=>n.length>=2&&!(n.match(/^[a-z]+$/))&&!['a楼','b楼','c楼','d楼'].includes(n)))]).sort((a,b)=>b.length-a.length);
function words(q){
 const whole=norm(q);
 if(whole&&all.some(b=>norm(b.name)===whole))return [whole];
 const list=prep(q).split(/[\s,，;；、]+/).map(norm).filter(Boolean);
 const tokens=[];
 for(let str of list){
  str=specialTerms[str]||str;
  if(!known.has(str)&&!specialTerms[str]){
   let prefix=buildingNames.find(n=>str.length>n.length&&str.startsWith(n));
   if(prefix&&(/^[a-z]?\d/.test(str.slice(prefix.length))||prefix.length>=3||phraseKeys.includes(prefix))&&!['同济大学','四平路'].includes(prefix)){
    tokens.push(prefix);str=str.slice(prefix.length)
   }
  }
  str=specialTerms[str]||str;
  if(/^(?:实验室|仪器|实验设备|设备|办公室|会议室|院办|系办|教务)(?:的)?(?:负责人|联系方式|电话|联系人)$/.test(str)){let [,subject,how]=str.match(/^(.*?)(?:的)?(负责人|联系方式|电话|联系人)$/);tokens.push(subject);str=how==='联系方式'?'电话':how}
  let m=str.match(/^([a-z]?\d{3,4})(?:会议室|室|教室|办公室|号房|号)?$/);
  if(m)str=m[1];
  m=str.match(/^([a-z]?\d{1,2}层|[abcd]楼)(.+)$/);
  if(m)tokens.push(m[1],specialTerms[m[2]]||m[2]);else tokens.push(str);
 }
 return uniq(tokens.filter(Boolean));
}
function score(fields,tok,bld=false){
 if(!bld&&/^[a-z]地下\d层$/.test(tok))return fields[10]===tok?164:0;
 if(!bld&&/^\d{1,2}层$/.test(tok)&&fields[5].includes('地下'))return 0;
 if(!bld&&/^\d{1,2}层$/.test(tok))return fields[5].includes(tok)&&!fields[5].match(new RegExp('\\d'+tok))?142:0;
 if(!bld&&/^[a-z]\d{1,2}层$/.test(tok))return fields[10]===tok?156:0;
 if(!bld&&/^\d{3,4}$/.test(tok)&&fields[0].replace(/^[a-z]/,'')===tok)return fields[0]===tok?193:162;
 if(!bld&&/^[a-z]楼$/.test(tok)&&fields[5].startsWith(tok))return 152;
 let best=0;
 for(let i=0;i<fields.length;i++){
  const q=fields[i];if(!q)continue;
  const priority=bld?[191,102,69,49,45,38,36]:[187,155,105,112,70,82,76,48,31,31,66,48,42,40,46,56,60];
  if(q===tok)best=Math.max(best,priority[i]+42);
  else if(q.includes(tok)){
   if(!bld&&i===0&&/^\d{3,4}$/.test(tok)&&/\d{4}/.test(q)&&q.length>tok.length)continue;
   best=Math.max(best,priority[i]+(q.startsWith(tok)?6:0));
  }else if(synonyms[tok]?.some?.(n=>q.includes(n)))best=Math.max(best,Math.floor(priority[i]*.69));
 }
 return best;
}
function categoryMatches(b,c,rr){
 if(!c)return true;
 if(c==='sport')return b.c==='sport'||b.c==='place';
 if(c==='food')return b.c==='food'||rr.some(e=>e.k==='D');
 return b.c===c||c==='lab'&&rr.some(q=>['L','Q'].includes(q.k))||c==='study'&&rr.some(q=>q.k==='S')||c==='ed'&&b.c==='lab'&&b.desc.includes('学院');
}
const staffRecords=all.flatMap(b=>b.r.filter(r=>r.k==='T').map(r=>({r,b}))).concat(db.people.map(r=>({r,b:null})));
const staffNames=new Set(staffRecords.map(v=>norm(v.r.t)));
function groupAlias(n){return n.replace(/(?:副教授|教授|老师|研究员)(?=课题组)/g,'').replace(/^([A-Z]\d|CF)\s+/,'')}
const groupNames=new Set(all.flatMap(b=>b.r.filter(r=>r.k==='G').flatMap(r=>[norm(r.t),norm(groupAlias(r.t))])));
const campusWords=[['sp','四平路校区|四平校区|四平路|四平|本部'],['jd','嘉定校区|嘉定'],['hx','沪西校区|沪西'],['hb','沪北校区|沪北'],['lg','临港基地|临港校区|临港'],['zj','张江基地|张江校区|张江']];
function parseScope(q,filter=''){
 let clean=q.trim().replace(/^(?:请问|我想找|帮我找|查一下|查询|帮我查)(?:一下)?\s*/,'').replace(/^同济大学(?=.)/,'').replace(/(?:的)?(?:楼层(?:分布|信息|介绍|目录|表)?|平面图|各层分布|每层都有什么|各层都有什么|里面有什么|里面有哪些(?:部门|单位)?)\s*[?？。!！]*$/,'').replace(/(?:教授|老师)(?:的)?课题组/,'课题组').replace(/(?:有哪[些几](?:台|种)?|都有什么)(?=仪器|设备|实验室|课题组|办公室)/,'').replace(/[?？。!！]+$/,'').trim();
 let site=filter;
 for(const [s,words] of campusWords){
  let re=new RegExp('^(?:'+words+')(?:的|校区)?[ ·，,]*','i');
  if(re.test(clean)&&!/四平路\d|四平路正门|四平路站/.test(clean)){site=s;clean=clean.replace(re,'');break}
 }
 const stem=clean.replace(/(?:的)?(?:教授|老师|副教授|教师)?(?:的)?(?:办公地点|办公室|电话|房间号|在哪(?:儿|里)?|几楼|地址|怎么找|办公地址|联系方式|在哪个办公室|在哪个房间|办公位置|的办公室在哪[里儿]?|办公室在哪里|的办公室在哪里|办公室在哪)[?？。!！ ]*$/,'').replace(/^(?:查找|找|查询|查|搜索)/,'').replace(/(?:老师|副教授|教授|研究员|的)$/,'').trim();
 if(stem&&(staffNames.has(norm(stem))||groupNames.has(norm(stem))||/^[a-z]+$/i.test(stem)))clean=stem;
 clean=clean.replace(/(楼|馆|室|校区|学院)的(?=教务|电话|会议室|院办|办事|团委|领导|教师|仪器|实验室)/g,'$1').replace(/(实验室|仪器|设备)(?:有哪些|有什么|怎么预约|都有什么)$/,'$1');
 clean=clean.replace(/([\u3400-\u9fff]{2,4})老师(?:的)?办公室/g,'$1').replace(/(课题组|研究室)(?:在哪[儿里]?|有什么人|有哪些人|成员|办公室|在哪里|联系人)$/,'$1');
 return {q:clean,site};
}
function assistWords(q){
 if(!q)return [];
 let exact=norm(q);
 if(staffNames.has(exact)||groupNames.has(exact))return [exact];
 return words(q);
}
function find(q,opts={}){
 const z=parseScope(q,opts.site||''),tokens=assistWords(z.q),res=[],time=timeCN();
 for(const b of all){
  if(z.site&&b.site!==z.site||opts.zone&&b.z!==opts.zone)continue;
  const rr=records(b);
  if(opts.details&&!rr.length||!categoryMatches(b,opts.cat,rr))continue;
  const fields=indices(b,b);
  const bs=tokens.map(t=>(/^[ab]楼$/.test(t)&&tokens.length>=2&&b.id==='civil')?0:score(fields,t,true));
  let baseline=bs.reduce((a,c)=>a+c,0);
  let full=bs.every(Boolean)&&!opts.kind&&!opts.serve&&!opts.entries;
  let hits=[];
  if(tokens.length||opts.kind||opts.serve||opts.entries){
   for(const e of rr){
    if(opts.kind&&e.k!==opts.kind||opts.serve&&!isServing(e,time)||opts.contact&&!e.who&&!e.ph)continue;
    const ef=indices(b,e);
    const es=tokens.map(t=>score(ef,t)),total=es.map((s,i)=>Math.max(s,bs[i]));
    if(total.some(v=>!v))continue;
    if(full&&es.every((s,i)=>s<=bs[i])&&!(b.c==='food'&&es.some(s=>s)&&!tokens.some(t=>t===fields[0])))continue;
    hits.push({r:e,score:total.reduce((a,c)=>a+c,0)+(e.k==='T'&&tokens.includes(ef[1])?154:0)+(e.k==='G'&&(tokens.includes(ef[1])||tokens.includes(norm(groupAlias(e.t))))?180:0)+(e.tag==='历史'?-15:0)+(e.k==='F'?-4:0)+(e.tag==='线索'?-17:0)+(e.t.includes('机关表地址')?-48:0)});
   }
  }
  if(!full&&!hits.length)continue;
  hits.sort((a,b)=>b.score-a.score||rankRoom(a.r,b.r));
  let best=hits[0]?.score||0;
  res.push({b,hits:hits.map(h=>h.r),score:Math.max(best,baseline)+(full?6:0)+(b.site===state.site?1:0)-(b.offmap?3:0)+(b.c==='food'&&b.site===state.site&&['吃饭','餐饮','食堂','饭堂','餐厅','早餐','早饭','就餐'].includes(tokens[0])?160:0)+(b.id==='life'&&['生命大楼','生命科学大楼','生命科学楼','生科院'].includes(tokens[0])?90:0)+(b.id==='gate1'&&['正门','四平路正门'].includes(tokens[0])?150:0)+(b.id==='civil'&&tokens.includes('土木工程学院')?52:0)+(tokens[0]==='宿舍'&&b.c==='home'?125:0)+(tokens[0]==='宿舍'&&b.id==='dormsw3'?260:0)+(tokens[0]==='浴室维保'&&b.id==='xi'?95:0),direct:full&&baseline>=best});
 }
 return res.sort((a,b)=>b.score-a.score||a.b.p-b.b.p||sortName(a.b.name,b.b.name));
}
function currentResults(){
 if(state.nav==='fav'){
  const list=state.favMode==='notes'?uniq(stored.entries.map(e=>e.b)):stored.favorites;
  const ranked=find(state.q).filter(v=>list.includes(v.b.id));
  if(!state.q)ranked.sort((a,b)=>list.indexOf(a.b.id)-list.indexOf(b.b.id));
  return ranked;
 }
 return find(state.q,{site:state.scope==='*'?'':state.scope||(!state.q&&!state.zone?state.site:''),cat:state.cat,serve:state.openNow,zone:state.zone,kind:state.filter});
}
function startTab(){return state.nav==='explore'&&!state.building&&!state.q&&!state.cat&&!state.zone&&!state.filter}
function download(filename,obj){
 const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6000);
}
let notification;
function toast(t){
 const n=by('toast');n.textContent=t;n.classList.add('visible');
 clearTimeout(notification);notification=setTimeout(()=>n.classList.remove('visible'),2900);
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);toast('已复制到剪贴板')}
 catch{
 const tmp=document.createElement('textarea');tmp.value=t;tmp.style.position='fixed';tmp.style.top='-900px';document.body.append(tmp);tmp.select();
 const ok=document.execCommand('copy');tmp.remove();if(ok)toast('已复制到剪贴板');else modal('复制地点',`<textarea readonly>${esc(t)}</textarea>`);
 }
}