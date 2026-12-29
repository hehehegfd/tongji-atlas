function redrawDetail(){
 renderPanel();syncLocation();
}
function listSelect(k,r){
 const act=k==='listzone'?'zone':k==='listkind'?'filter':'';
 if(k==='unitScope'){schoolList();return}
 if(k==='pDept'||k==='pOnly'){staffResults();return}
 if(k==='listzone'||k==='dirZone'){
  const dir=k==='dirZone';
  state[dir?'dirSite':'scope']=r==='*'?(dir?'':'*'):r.startsWith('@')?r.slice(1):'';
  state[dir?'dirZone':'zone']=r==='*'||r.startsWith('@')?'':r;
  if(dir)indexResults();else renderPanel(true);
  return;
 }
 if(act){state[act]=r;renderPanel(true);return}
 if(['dirZone','dirKind','dirCat','dirDetail','dirContact'].includes(k)){state[k]=r;indexResults()}
}
document.addEventListener('change',e=>listSelect(e.target.id,e.target.type==='checkbox'?e.target.checked:e.target.value));
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button[data-act]');
 if(!ev.target.closest('.areas,#legend,.legendBtn'))closePop();
 if(!el)return;
 ev.preventDefault();
 const {act,id,ri,value,term,c,area}=el.dataset;
 const b=get(state.building),r=b?records(b):[],target=get(id);
 switch(act){
  case 'site':changeSite(id);break;
  case 'geoInfo':if(b)geoInfo(b);break;
  case 'road':streetFocus(id,term);break;
  case 'schools':schools();break;
  case 'schoolsBack':schools('','',true);break;
  case 'schoolPage':schoolPage(+ri);break;
  case 'schoolStaff':openSchoolStaff(+ri);break;
  case 'schoolPlace':dlg.close();showPlace(id);break;
  case 'people':people(term||'');break;
  case 'personDetail':personDetail(+ri);break;
  case 'returnStaff':staffBack();break;
  case 'moreStaff':staffMax+=48;staffResults(true);break;
  case 'linkedRoom':goRoom(id,+ri);break;
  case 'moreRefs':sourceLimit+=80;showSources(by('srcQuery').value,true);break;
  case 'browseType':headPage();state.filter=value;state.scope=value==='G'?'*':'';if(mobile())setSheet('large');renderPanel(true);break;
  case 'mapLink':if(isLocal)layer('real');else openPlan();break;
  case 'switchNames':{const show=map.classList.toggle('nolabel');el.classList.toggle('on',show);el.setAttribute('aria-pressed',String(show));el.innerHTML=icon('layers',15)+(show?'显示楼名':'隐藏楼名');break}
  case 'share':sharePlace();break;
  case 'home':case 'explore':headPage();break;
  case 'index':
   if(state.nav!=='index'){
    state.dirSite=state.scope==='*'?'':state.scope||(!state.q&&state.cat?state.site:'');state.dirQuery=state.q;state.dirCat=state.cat;state.dirKind=state.filter;state.dirZone=state.zone;state.dirDetail=false;state.dirFlat=false;state.dirContact=false;state.dirLimit=90;
   }
   headPage('index');break;
  case 'fav':headPage('fav');break;
  case 'help':help();break;
  case 'phonebook':phonebook(term||'');break;
  case 'linePlace':dlg.close();showPlace(id,null,'related');break;
  case 'dataInfo':dataInfo();break;
  case 'allRefs':allRefs();break;
  case 'dbExport':publicExport();break;
  case 'dismiss':dlg.close();break;
  case 'popular':case 'recent':state.tab=act;renderPanel();break;
  case 'clearRecent':stored.recent=[];persist();renderPanel();break;
  case 'cat':case 'lcat':quickCat(c==='place'?'sport':c);break;
  case 'place':showPlace(id,null,el.closest('#pins')?'map':'list');break;
  case 'hit':showPlace(id,records(target)[+ri]||null);break;
  case 'allhits':showPlace(id,null,'list',previousResults.find(v=>v.b.id===id)?.hits||[]);break;
  case 'related':showPlace(id,null,'related');break;
  case 'back':back();break;
  case 'star':starClick(id);break;
  case 'saved':case 'notes':state.favMode=act==='notes'?'notes':'favorites';renderPanel(true);break;
  case 'around':aroundToggle();break;
  case 'nearType':state.nearType=value;renderPanel();fitHits(areaContext(b));break;
  case 'recenter':if(b){if(mobile())setSheet('mid');if(state.around)fitHits(areaContext(b));else toB(b)}break;
  case 'serve':state.openNow=!state.openNow;renderPanel(true);break;
  case 'wing':state.wing=value;state.floor='*';state.kind='';state.highlight=null;redrawDetail();break;
  case 'floorChart':if(b)floorChart(b);break;
  case 'toFloor':dlg.close();state.wing=wing(value);state.highlightList=[];if(mobile())setSheet('large');
  case 'floor':state.floor=value;state.kind='';state.highlight=null;redrawDetail();break;
  case 'kind':state.kind=value;state.highlight=null;redrawDetail();break;
  case 'showAll':state.highlight=null;state.wing=state.floor='*';state.kind='';state.highlightList=[];redrawDetail();break;
  case 'removeFilter':state.scope=state.cat=state.zone=state.filter='';state.openNow=false;renderPanel(true);if(startTab())fitArea();break;
  case 'clear':
   if(state.building){clearDetail();state.fromIndex=false}
   query.value=state.q='';renderPanel(true);if(startTab())fitArea();query.focus();break;
  case 'byEntry':case 'byPlace':state.dirFlat=act==='byEntry';state.dirLimit=90;renderIndex();break;
  case 'moreItems':{
   const old=by('dirScroll').scrollTop;state.dirLimit+=90;entryList(previousResults);by('dirScroll').scrollTop=old;break
  }
  case 'dirReset':state.dirSite='';state.dirContact=false;state.dirLimit=90;state.dirQuery=state.dirZone=state.dirKind=state.dirCat='';state.dirDetail=false;renderIndex();break;
  case 'example':if(dlg.open)dlg.close();headPage();query.value=term;displaySearch();break;
  case 'legend':pop(by('legend'),el);break;
  case 'district':if(mobile()&&state.sheet==='large'){setSheet('mid')}pop(by('arealist'),el);break;
  case 'area':closePop();fitArea(area);if(mobile()&&state.sheet==='large'){setSheet('mid');fitArea(area)}break;
  case 'plus':case 'minus':zoomAt(view.w/2,view.h/2,act==='plus'?1.42:1/1.42);break;
  case 'reset':case 'allmap':fitArea(act==='reset'?'m':'all');break;
  case 'draw':case 'real':layer(act);break;
  case 'expand':togglePanel();break;
  case 'pull':if(!grip?.moved)setSheet(state.sheet==='mid'?'large':'mid');break;
  case 'collapse':setSheet('small');break;
  case 'sources':detailSources(ri===undefined?-1:+ri);break;
  case 'copyRoom':if(r[+ri])copy('同济大学'+areaName(b)+' · '+address(b,r[+ri],true)+' · '+r[+ri].t+(r[+ri].ph?' · '+r[+ri].ph.split(' ').map(v=>'021-'+v).join(' / '):''));break;
  case 'copyB':copy('同济大学'+areaName(b)+' · '+(b.offmap?'未落图':zones[b.z])+' · '+b.name+(state.floor!=='*'?' · '+(wing(state.floor)?wingName(b,wing(state.floor))+' ':'')+floorName(state.floor):'')+'\n'+b.desc);break;
  case 'note':noteDialog(-1);break;
  case 'editNote':noteDialog(+ri);break;
  case 'deleteNote':deleteNote();break;
  case 'confirmDelete':confirmDelete();break;
  case 'backup':backup();break;
  case 'export':download('同济地图个人备份_'+stamp()+'_v2.json',{type:'tongji-user-v2',favorites:stored.favorites,entries:stored.entries});break;
  case 'import':by('importfile').click();break;
 }
});
let composing=false;
query.addEventListener('compositionstart',()=>composing=true);
query.addEventListener('compositionend',()=>{composing=false;displaySearch()});
query.addEventListener('input',()=>{if(!composing)displaySearch()});
query.addEventListener('focus',()=>{if(mobile())setSheet('large')});
directory.addEventListener('input',e=>{if(e.target.id==='dirQuery'){state.dirQuery=e.target.value;indexResults()}});
dlg.addEventListener('input',e=>{if(e.target.id==='unitQuery')schoolList();if(e.target.id==='pQuery')staffResults();if(e.target.id==='srcQuery')showSources(e.target.value);if(e.target.id==='telQuery')lineResults()});
panel.addEventListener('mouseover',e=>{if(e.pointerType==='touch')return;hoverAt(e.target.closest('[data-hid]')?.dataset.hid)});
panel.addEventListener('mouseleave',()=>hoverAt(null));
document.addEventListener('keydown',ev=>{
 if(dlg.open||ev.isComposing||ev.altKey||ev.metaKey||ev.ctrlKey)return;
 const input=ev.target.closest('input,select,textarea');
 if(ev.key==='Enter'&&['query','dirQuery'].includes(ev.target.id)&&previousResults.length){
  ev.preventDefault();let r=previousResults[0];showPlace(r.b.id,r.direct?null:r.hits[0]||null);return;
 }
 if(ev.key==='Enter'&&ev.target===query&&!previousResults.length&&$('.dialSuggest')){ev.preventDefault();$('.dialSuggest').click();return}
 if(ev.key==='Escape'){
  ev.preventDefault();
  if(!by('arealist').hidden||!by('legend').hidden)closePop();
  else if(state.building)back();
  else if(state.nav!=='explore'||!startTab())headPage();
  else{document.activeElement?.blur();if(mobile())setSheet('mid')}
  return;
 }
 if(input)return;
 if(ev.key==='/'){
  ev.preventDefault();if(state.nav==='index'){by('dirQuery').focus();by('dirQuery').select()}else{togglePanel(false);query.focus();query.select()}return;
 }
 if(state.nav==='index')return;
 if(['-','+','_','='].includes(ev.key)){ev.preventDefault();zoomAt(view.w/2,view.h/2,'=+'.includes(ev.key)?1.4:1/1.4)}
 if(ev.key==='0')fitArea('m');
});
window.addEventListener('hashchange',openRoute);
function adapt(){setSheet('mid');togglePanel(false);layoutMap()}
if(screenQ.addEventListener)screenQ.addEventListener('change',adapt);else screenQ.addListener(adapt);
makeLabels();setSheet('mid');viewRead();fitArea('m');renderPanel();openRoute();
if(window.ResizeObserver){const watchSize=new ResizeObserver(()=>layoutMap());watchSize.observe(viewport)}
else window.addEventListener('resize',()=>layoutMap());
document.documentElement.classList.add('ready');by('boot').hidden=true;
setInterval(()=>{
 if(state.nav==='index'||dlg.open)return;
 if(state.cat==='food'||get(state.building)?.c==='food'){
  const y=$('.scrollbox')?.scrollTop;renderPanel();if(y)$('.scrollbox').scrollTop=y;
 }
},60000);