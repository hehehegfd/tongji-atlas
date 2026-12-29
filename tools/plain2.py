"""Static companion. Pure Python 3.10+, no runtime JS, cookies, hidden services or network calls.
Takes the actual public map data that the interactive viewer reads.
"""
from pathlib import Path
from html import escape
from collections import defaultdict,Counter
from urllib.parse import urlsplit
import json,re,math,sys,os
HERE=Path(__file__).resolve().parent
sites=('sp','jd','hx','hb','lg','zj')
colors=dict(ed='#215fa4',lab='#5a4ea6',study='#087580',sv='#1471a8',food='#b05012',sport='#1a7651',place='#267951',home='#876150',gate='#475c88')
kinds=dict(T='教职工',G='团队',O='办公',M='会议',L='实验室',Q='仪器',F='教研',D='餐饮',S='学习',C='教学',V='场馆')
popular=['civil','yan','bridge','life','sipingA','lib','jd_jishi','jd_zhixin','hx_lib','hb_lib','lg_lab','zj_srias']
names={'life':'生命大楼 · 医学楼','sipingA':'东区 A 楼 · 生命科学','is':'南区二教 · 国交院','south2':'南区三教 · 艺传','gate1':'四平路正门','gate50':'赤峰路50号门','sp_space':'空间信息中心','jd_disaster':'多灾害防控工程馆','jd_tongda':'通达馆','jd_ningyuan':'宁远馆','hb_s2a':'二舍 A 楼','hb_s2b':'二舍 B 楼','sp_antis':'抗震楼','sp_centrifuge':'离心机试验楼'}
navlogo='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="24" cy="24" r="21.25"/><path d="M24 6v4m0 28v4M6 24h4m28 0h4M14 33l7-15 13-4-6 14Z"/><path d="M14 33l10-9-3-6Zm20-19L24 24l4 4Z" fill="white"/><circle cx="24" cy="24" r="2.8" fill="#074d8b"/></svg>'
def write(path,s):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(s.encode('utf8'))
def read(p):
 return p.read_text(encoding='utf-8-sig')
def e(x):return escape(str(x),quote=True)
def link(u,label,cls=''):
 return '<a href="'+e(u)+'"'+(' class="'+cls+'"' if cls else '')+'>'+e(label)+'</a>'
def many(rows,sep=''):return sep.join(filter(None,rows))
def unique(rows):return list(dict.fromkeys(rows))
def address(p):return names.get(p['id'],p['name'])
def link_no(b,i):
 # Keep fragment URLs stable when a published record is withdrawn.
 for gap in b.get('retired',[]):
  if i>=gap:i+=1
 return str(i)
def rec_url(b,i):return '#'+b['id']+'/'+b['r'][i]['f']+'/'+link_no(b,i)
def qs(s):
 return '#site/'+s if s!='sp'else''
from functools import lru_cache
@lru_cache(maxsize=1)
def revision_time(home):
 return e(json.loads(read(home/'assets'/'places.js').strip().split('=',1)[1].rstrip(';'))['updatedAt'])
def page(home,filename,title,screen,detail,back='',limit=''):
 stamp=revision_time(home)
 rel='../'if '/'in filename else ''
 top=many('<span aria-current="page">'+t+'</span>' if name==detail else link(rel+name,t) for name,t in [('directory.html','楼宇名录'),('schools.html','院系'),('people.html','教师'),('services.html','办事与餐饮'),('credits.html','资料说明')])
 osm=link('https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者')+' · ODbL 1.0'
 html=f'''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>{e(title)} · 同济校园地图</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="author" content="hehehegfd">
<meta name="theme-color" content="#01497e"><meta name="referrer" content="no-referrer"><meta name="format-detection" content="telephone=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><link rel="stylesheet" href="{rel}assets/plain.css"></head>
<body id="top"><header><div class="wrap"><a href="{rel}directory.html">{navlogo}同济校园地图</a><a href="{rel}index.html{back}">打开互动版 ↗</a></div></header>
<div class="wrap"><main><nav aria-label="目录导航">{top}</nav>{screen}</main>
<footer>同济校园地图 · 作者 hehehegfd · 非校方发布<br>更新于 <time datetime="{stamp}">{stamp[:16].replace("T"," ")}</time>（北京时间）{e(limit)}<br>{osm} · {link(rel+'credits.html','数据与使用说明')}</footer></div>
<a class="up" href="#top">回顶部 ↑</a></body></html>'''
 write(home/filename,html)
def fparts(f):
 m=re.fullmatch(r'([A-Z]?)(-?\d+)',f);return m[1],int(m[2])
def fname(b,f):
 wing,no=fparts(f);id=b['id']
 pre={'life':{'B':'医学楼辅楼'},'chem':{'A':'化学主楼','B':'化学南楼'},'hospital':{'A':'主楼','B':'辅楼'},'ocean':{'B':'实验楼 B 区'},'jd_tongxin':{'N':'北楼','S':'南楼'},'yifu':{'S':'南楼'}}.get(id,{}).get(wing,wing+(' 区'if id=='france'else' 楼')if wing else'')
 suf=str(no)+' 层' if no>0 else '地下 '+str(-no)+' 层' if no<0 else '未分层'
 return (pre+' · 'if pre else'')+suf
def order(index):
 i,r=index
 return fparts(r['f']),not r['n'],r['n'].upper(),r['k'],r['t']
def schedule(r):
 def hour(s):return '　'.join(re.sub(r'(\d\d)(\d\d)',r'\1:\2',q).replace('-','–')for q in s.split(','))
 if not r.get('hrs'):return ''
 return '<p class="timing">'+(('平日 '+hour(r['hrs'])+' · 周末 '+hour(r['weekend'])) if r.get('weekend')else hour(r['hrs']))+'</p>'
def phones(row):
 return many(link('tel:021'+v,'021-'+v) for v in row.get('ph','').split()if re.fullmatch(r'\d{8}',v))
def intro(k,title,desc,actions=None):
 return '<div class="intro"><div class="eyebrow">'+e(k)+'</div><h1>'+e(title)+'</h1><p>'+e(desc)+'</p>'+('<div class="shortcuts">'+many(link(u,l)for u,l in actions)+'</div>'if actions else '')+'</div>'
def center_label(p,n):
 return '<span class="number" style="--spot:'+colors[p['c']]+'">'+str(n).zfill(2)+'</span>'
def markers(s,rows,site):
 # Place annotation discs near the real anchor and draw a leader if offset.
 x1=min(b['x'] for b in rows);x2=max(b['x']for b in rows)
 y1=min(b['y'] for b in rows);y2=max(b['y']for b in rows)
 pad={'sp':175,'jd':180,'hx':160,'hb':180,'lg':225,'zj':210}[s]
 left,top=x1-pad,y1-pad
 dx,dy=x2-x1+2*pad,y2-y1+2*pad
 width={'sp':1770,'jd':1490,'hx':1270,'hb':790,'lg':820,'zj':820}[s]
 scale=width/dx;height=round(scale*dy)
 def px(x,y):return (x-left)*scale,(y-top)*scale
 used=[];result={};leaders=[]
 src=sorted(rows,key=lambda b:(b['p'],not b['r'],b['x']))
 for b in src:
  x,y=px(b['x'],b['y'])
  for i in range(1200):
   radius=2.8*math.sqrt(i);angle=2.39996323*i
   u=x+math.cos(angle)*radius;v=y+math.sin(angle)*radius
   if u<24 or u>width-24 or v<27 or v>height-24:continue
   if all((u-xx)**2+(v-yy)**2>=31**2 for xx,yy in used):break
  else:raise ValueError('Overlapping map labels: '+b['id'])
  result[b['id']]=round(u,1),round(v,1);used.append((u,v))
  if radius>15:
   leaders.append(f'<path d="M{x:.1f} {y:.1f}L{u:.1f} {v:.1f}" stroke="#456382" stroke-width="1.4"/><circle cx="{x:.1f}" cy="{y:.1f}" r="2.3" fill="#234b72"/>')
 roadlabels=[];blocks=[]
 for name,x,y,ang,rank,_ in sorted(site['roads'],key=lambda q:q[4]):
  sx,sy=px(x,y)
  if rank>2:continue
  approx=(len(name)+1)*7.7
  if sx<approx or sx+approx>width or sy<25 or sy+25>height:continue
  if any((xx-sx)**2+(yy-sy)**2<(184 if nm==name else 96)**2 for nm,xx,yy in blocks):continue
  c=math.cos(math.radians(ang));sn=math.sin(math.radians(ang))
  if any(abs((xx-sx)*c+(yy-sy)*sn)<approx+10 and abs((yy-sy)*c-(xx-sx)*sn)<21 for xx,yy in used):continue
  roadlabels.append(f'<text transform="translate({sx:.1f},{sy:.1f}) rotate({ang})">{e(name)}</text>');blocks.append((name,sx,sy))
 return width,height,scale,left,top,result,many(leaders),many(roadlabels)


class Book:
 def __init__(self,home):
  self.home=home
  def unpack(k,token):
   t=read(home/'assets'/(k+'.js')).strip()
   assert t.startswith(token)
   return json.loads(t[len(token):].rstrip(';'))
  self.v=v=unpack('places','window.TJDB=');assert v['edition']=='web'
  self.art=unpack('maps','window.TJMAP=')
  self.places={b['id']:b for b in v['places']}
  self.aliases={}
  for b in v['places']:
   for old,(target,floor,x)in b.get('moved',{}).items():
    aid=b['id']+'-'+old.split('/')[1]
    key=target+'-'+str(x)
    if key!=aid and self.places[target]['site']==b['site']:
     self.aliases.setdefault(key,[]).append(aid)
  self.byteam={r['t']:(b,i)for b in v['places']for i,r in enumerate(b['r'])if r['k']=='G'}
  self.people=[(p,None,0)for p in v['people']]+[(r,b,i)for b in v['places']for i,r in enumerate(b['r']) if r['k']=='T']
  self.names=defaultdict(list)
  self.zones=list(v['zones'])
  self.rows={s:sorted((b for b in self.places.values() if b['site']==s),key=lambda b:(b.get('offmap',False),self.zones.index(b['z']),b['p'],b['py']))for s in sites}
  self.num={b['id']:i+1 for s,ls in self.rows.items()for i,b in enumerate(ls)if not b.get('offmap')}
  self.hot={b['id']:b for b in self.places.values() if b['id']in popular}
  self.notes='地点仅作参考，门禁、开放时段和人员安排请先向所属单位确认。'
 def refs(self,keys,txt='查看来源'):
  links=[]
  for key in unique(keys):
   title,u=self.v['refs'][key]
   if u not in [q[0]for q in links]and u.startswith(('https://','http://')):links.append((u,title))
  if not links:return ''
  return '<details><summary>'+e(txt)+' · '+str(len(links))+'</summary><div class="refs">'+many(link(url,name)for url,name in links)+'</div></details>'
 def number(self,b):
  n=self.num.get(b['id'])
  if n:return center_label(b,n)
  return '<span class="tag">待定</span>'
 def plainrow(self,b,i,r):
  tag=r.get('tag','')
  if tag in ['名录','平台','教学']:tag=''
  stamp='<span class="tag'+(' flag'if tag in ('待核','线索','活动','公告','项目','多址','异址','变动','旧称','历史')else'')+'">'+e(tag)+'</span>'if tag else''
  line=('<p>'+e(r['d'])+'</p>')if r.get('d')else''
  p=phones(r);who=e(r.get('who',''))
  if p or who:line+='<div class="phones">'+who+p+'</div>'
  if r.get('members'):line+='<p>成员 · '+e('、'.join(r['members']))+'</p>'
  links=[]
  for team in r.get('groups',[]):
   if team in self.byteam:
    dest,x=self.byteam[team];links.append(link(dest['site']+'.html#'+dest['id']+'-'+link_no(dest,x),team))
  for name,k,no,flag in r.get('at',[]):
   dest=self.places[k];x=next((j for j,v in enumerate(dest['r'])if v['t'].lower()==name.lower() and v['n']==no and v['k']=='T'),-1)
   if x>=0:links.append(link(dest['site']+'.html#'+k+'-'+link_no(dest,x),name+' · '+(address(dest)+' 'if k!=b['id']else'')+no+(' *'if flag else'')))
  if links:line+='<div class="teams">'+many(links)+'</div>'
  key=b['id']+'-'+link_no(b,i)
  aliases=''.join('<span id="'+e(alias)+'" aria-hidden="true"></span>'for alias in self.aliases.get(key,[]))
  return f'<article class="entry" id="{key}"><aside>{aliases}{e(r["n"])}<small>{kinds[r["k"]]}</small></aside><div class="body"><h4>{e(r["t"])}{stamp}</h4>{schedule(r)}{line}{self.refs(r["s"])}</div></article>'
 def place(self,b):
  k=b['id'];s=b['site'];name=e(b['name']);r=b['r']
  at=link('map-'+s+'.html#m-'+k,'在图上查看','jump') if not b.get('offmap') else '<small>地图位置待定</small>'
  groups=defaultdict(list)
  for ix,row in sorted(enumerate(r),key=order):groups[row['f']].append(self.plainrow(b,ix,row))
  body=[]
  if groups:
   if len(groups)>1:
    body.append('<div class="floor">'+many(link('#'+k+'-f'+f,fname(b,f))for f in groups)+'</div>')
   for f,items in groups.items():
    body.append(f'<div class="group" id="{k}-f{f}"><h3>{fname(b,f)}<small>{len(items)} 条</small></h3>{many(items)}</div>')
  else:body.append('<p class="meta">仅标注楼栋和片区。宿舍不列个人房间。</p>' if b['c']=='home' else '<p class="meta">已标位置，暂缺可确认的楼内资料。</p>')
  data=self.refs(b['s']+(['pic'if s=='sp'else s+'map'] if not b.get('offmap')else[]),'地点依据')
  return f'<section class="building" id="{k}"><div class="bar">{self.number(b)}<h2>{name}</h2>{at}</div><p class="sub">{e(b["desc"])}</p><div class="meta">{self.v["zones"][b["z"]]} · {self.v["categories"][b["c"]]} · {e(b["accuracy"])}</div>{data}{many(body)}<div class="bottom">{link("#list","本区楼宇目录")}{link("../index.html#"+k,"互动版详情 ↗")}</div></section>'
 def lineup(self,s,guide=False):
  out=[];last=''
  for b in self.rows[s]:
   off=b.get('offmap')
   if guide and off:continue
   z='off'if off else b['z'];k=b['id'];n=len(b['r'])
   if z!=last:
    last=z;out.append('<h3 id="z-'+z+'">'+('仅有文字地址' if z=='off'else e(self.v['zones'][z]))+'</h3>')
   count='<small>'+str(n)+' 条</small>'if n else''
   if guide:
    out.append('<div class="each"><a href="#m-'+k+'" aria-label="定位'+e(address(b))+'">'+self.number(b)+'</a>'+link(s+'.html#'+k,address(b))+count+'</div>')
   else:out.append('<a href="#'+k+'">'+self.number(b)+e(address(b))+count+'</a>')
  return '<div class="lineup">'+many(out)+'</div>'
 def make_map(self,s,site):
  home=self.home;ls=[b for b in self.rows[s]if not b.get('offmap')]
  w,h,scale,x,y,xy,leaders,roads=markers(s,ls,site)
  title=e(site['name'])
  north=''if s=='zj'else f'<g transform="translate({w-44} 49)"><circle r="29" fill="white" fill-opacity=".94" stroke="#adbdc9"/><text font-family="Arial" text-anchor="middle" y="-11" font-size="11" font-weight="700" fill="#16416b">N</text><path d="M0 -7 L-9 17 L0 11Z" fill="#20629c"/><path d="M0 -7 L9 17 L0 11Z" fill="#b82d3c"/></g>'
  credit='校方平面图相对位置示意'if s=='zj'else'© OpenStreetMap contributors · ODbL 1.0'
  source=f'<text font-size="13" fill="#345367" x="14" y="{h-13}" stroke="white" stroke-width="4" paint-order="stroke" font-family="Arial,Microsoft YaHei,sans-serif">{credit}</text>'
  svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><title>{title}位置示意</title><desc>{credit}</desc><g transform="scale({scale:.7f}) translate({-x:.2f},{-y:.2f})">{self.art[s]['art']}</g><g text-anchor="middle" fill="#455d73" font-weight="600" stroke="white" stroke-width="4" font-family="Microsoft YaHei,PingFang SC,sans-serif" font-size="14" paint-order="stroke" letter-spacing="1">{roads}</g>{north}{source}</svg>'''
  write(home/'maps'/(s+'.svg'),svg)
  pins=[]
  for b in ls:
   k=b['id'];a,c=xy[k];tip=e(address(b))
   pins.append(f'<a class="marker" id="m-{k}" href="{s}.html#{k}" aria-label="{tip}" style="left:{100*a/w:.3f}%;top:{100*c/h:.3f}%;--spot:{colors[b["c"]]}">{self.num[k]:02}</a>')
  art=f'<div class="mapwide" tabindex="0"><div class="mapinner" style="width:{w}px"><img alt="{title}位置示意" width="{w}" height="{h}" src="../maps/{s}.svg"><svg style="width:100%;position:absolute;inset:0;top:0;left:0;height:100%;pointer-events:none" viewBox="0 0 {w} {h}" aria-hidden="true">{leaders}</svg>{many(pins)}</div></div>'
  key='<div class="key">'+many('<span style="--spot:'+colors[c]+'">'+e(t)+'</span>'for c,t in self.v['categories'].items()if any(b['c']==c for b in ls))+'</div>'
  text=intro('位置索引 · '+str(len(ls))+' 处',site['name'],'左右滑动查看全图。点地图上的编号可查楼宇详情。也可以在下方目录点编号定位、点楼名看房间。',[('#list','查看编号目录'),(s+'.html','查楼层与房间')])
  text+=key+art+'<p class="mapbar">'+credit+' · '+e(site['note'])+'</p><div class="box" id="list"><h2>编号目录</h2>'+self.lineup(s,True)+'</div>'
  page(home,'read/map-'+s+'.html',site['name']+'编号图',text,'',qs(s),self.notes)


 def campus(self,s,site):
  self.make_map(s,site)
  rows=self.rows[s];zones=unique(b['z']for b in rows if not b.get('offmap'))
  actions=[('map-'+s+'.html','编号地图')]+[('#z-'+z,self.v['zones'][z])for z in zones]
  if any(b.get('offmap')for b in rows):actions.append(('#z-off','待定位'))
  src='pic'if s=='sp'else s+'map'
  actions.append((self.v['refs'][src][1],'学校平面图 ↗'))
  text=intro('楼宇名录 · '+site['address'],site['name'],'使用浏览器中的“查找页面内容”搜索人名、房间或仪器。点击楼名查看资料。',actions)
  text+='<p class="tip">'+e(site['note'])+' 楼层通常从房号首位推定。星号表示不同页面列有多个地址。</p>'
  text+='<section id="list" class="box"><h2>楼宇与服务</h2>'+self.lineup(s)+'</section>'
  text+=many(self.place(b)for b in rows)
  page(self.home,'read/'+s+'.html',site['name']+'楼宇名录',text,'',qs(s),self.notes)
 def home_page(self):
  important=[('read/'+self.places[k]['site']+'.html#'+k,address(self.places[k]))for k in ['civil','yan','bridge','life','sipingA','jd_jishi']]
  t=intro('六处校园 · 免脚本版','楼宇与房间名录','先选校区，再按楼名查房间和联系方式。也可以从教师姓名或办事事项开始查。',important)
  tiles=[];tot=0
  for s,site in self.v['sites'].items():
   label=e(site['name']);addr=e(site['address']);n=sum(1 for b in self.rows[s]if not b.get('offmap'));tot+=n
   tiles.append(f'''<article class="tile"><a class="hero" href="read/map-{s}.html"><img src="maps/{s}.svg" alt="{label}编号地图"></a>
<div><h2><a href="read/{s}.html">{label}</a><small>{n} 处地点</small></h2><p class="meta">{addr}</p></div>
<section class="editor"><a href="read/{s}.html">楼宇<span class="wide">与房间</span> ›</a><a href="read/map-{s}.html">编号地图 ›</a></section></article>''')
  t+='<div class="tileGrid">'+many(tiles)+'</div><p class="tip">地图已标注 '+str(tot)+' 个地点。每个校区的表末另列可确认地址、暂时无法在地图标点的机构。手机可用“查找页面内容”，电脑可按 Ctrl + F。</p>'
  page(self.home,'directory.html','楼宇与房间名录',t,'directory.html',limit=self.notes)
 def teachers(self):
  # A single, locally searchable, alphabetically grouped contact index.
  dep=defaultdict(list)
  for p,b,i in self.people:dep[p['dept'].split(' · ')[0]].append((p,b,i))
  items=sorted(dep,key=lambda k:(k!='土木工程学院',k!='建筑与城市规划学院',-len(dep[k]),k))
  t=intro('全校名录 · '+str(len(dep))+' 个院系或单位','教职工与研究人员','用“查找页面内容”或 Ctrl + F 搜姓名。点蓝色地址查看房间及资料。仅有院系名录的老师可直接查阅学校个人页或名录。')
  t+='<section class="box" id="list"><h2>按院系浏览</h2><div class="lineup">'+many('<a href="#unit-'+str(i)+'">'+e(n)+'<small>'+str(len(dep[n]))+'</small></a>'for i,n in enumerate(items))+'</div></section>'
  rows=[]
  for j,unit in enumerate(items):
   persons=[]
   for p,b,i in sorted(dep[unit],key=lambda z:(z[0].get('py',''),z[0]['t'],z[0]['n'])):
    src=link(self.v['refs'][p['s'][0]][1],'校方资料 ↗')
    if b:
     room=('辅楼 'if b['id']=='life'and p['f'].startswith('B') else '')+(p['n'] if p['n'] else '未列房号')+' · '+(self.v['sites'][b['site']]['name'] if not b.get('offmap')else'待定位')
     dest=link('read/'+b['site']+'.html#'+b['id']+'-'+link_no(b,i),address(b)+' '+room)
     if p.get('tag')in ['多址','异址']:dest+=' *'
    else:dest='<small>'+e(p['n']or'房间待确认')+'</small>'
    tag=many([e(p['dept'].removeprefix(unit).strip(' ·')),e(p.get('role','')),e(p.get('aka',''))],' · ')
    teams=[]
    for title in p.get('groups',[]):
     if title not in self.byteam:continue
     loc,x=self.byteam[title]
     teams.append(link('read/'+loc['site']+'.html#'+loc['id']+'-'+link_no(loc,x),title))
    tag+=('<div class="teams">'+many(teams)+'</div>'if teams else'')
    persons.append('<div class="person"><div class="name">'+e(p['t'])+'</div><div class="role">'+tag+'</div><div>'+dest+'<small>'+src+'</small></div></div>')
   rows.append('<section class="box" id="unit-'+str(j)+'"><div class="bar"><h2>'+e(unit)+'</h2>'+link('#list','回院系列表','jump')+'</div><div class="permalinks">'+str(len(persons))+' 条名录，含多处办公记录。不同来源有多址时以 * 标注。</div>'+many(persons)+'</section>')
  page(self.home,'people.html','教师名录',t+many(rows),'people.html',limit=self.notes)
 def schools(self):
  dep=Counter(p['dept'].split(' · ')[0]for p,b,i in self.people)
  items=sorted(dep,key=lambda k:(k!='土木工程学院',k!='建筑与城市规划学院',-dep[k],k))
  data=self.v['schools'];out=[]
  top=intro('全校 · '+str(len(data))+' 个院部','按院系找','按学校组织机构页排序。进入院系可查办公、教学、实验或服务地点。部分地点由多个单位共用。')
  top+='<section class="box" id="list"><div class="lineup">'+many(link('#unit-'+str(i),u['name'])for i,u in enumerate(data))+'</div></section>'
  for i,u in enumerate(data):
   h=u['name'];n=next((a for a in items if h==a or h.startswith(a+'（') or h.startswith(a+'、')),'')
   cols=[]
   for key in u['b']:
    b=self.places[key];point=address(b)
    where=self.v['sites'][b['site']]['name']+(' · 仅文字地址'if b.get('offmap')else'')
    cols.append('<a href="read/'+b['site']+'.html#'+key+'">'+e(point)+'<small>'+e(where)+'</small></a>')
   people=link('people.html#unit-'+str(items.index(n)),'本院人员 · '+str(dep[n])+' 条')if n else''
   desc='<p class="meta">'+e(u.get('note',''))+'</p>'if u.get('note')else''
   contacts='<div class="phones">'+e(u.get('role')or'公共联络')+phones(u)+'</div>'if u.get('ph')else''
   for key,ix in u.get('desk',[]):
    b=self.places[key];r=b['r'][ix];label=address(b)+' '+r['n']+' · '+r['t']
    people+=link('read/'+b['site']+'.html#'+key+'-'+link_no(b,ix),label)
   out.append('<section class="box" id="unit-'+str(i)+'"><div class="bar"><h2>'+e(h)+'</h2>'+link('#list','返回列表','jump')+'</div>'+desc+contacts+'<div class="permalinks">'+people+'</div><div class="lineup">'+many(cols)+'</div>'+self.refs(u['s'],'院系官网与依据')+'</section>')
  page(self.home,'schools.html','按院系找',top+many(out),'schools.html',limit=self.notes)
 def services(self):
  groups=[('food','食堂与餐饮',lambda b,r:r['k']=='D'),('office','办事窗口',lambda b,r:r['k']=='O'and (r.get('ph')or r.get('n'))),('books','图书与自习',lambda b,r:r['k']=='S'),('labs','实验室与仪器',lambda b,r:r['k']in 'LQ'),('teams','课题组与团队',lambda b,r:r['k']=='G')]
  t=intro('常用索引','办事与餐饮','供餐时段为校方常规安排，节假日、寒暑假及临时变更以食堂通知为准。办公电话含上海区号。',[('#'+k,name)for k,name,pred in groups])
  for k,label,pred in groups:
   text=[];count=0
   for s,site in self.v['sites'].items():
    rows=[]
    for b in self.rows[s]:
     for i,r in sorted(enumerate(b['r']),key=order):
      if not pred(b,r):continue
      tag=' · '.join(q for q in [address(b),fname(b,r['f'])if r['f']!='0' else '',r['n']]if q)
      loc=link('read/'+s+'.html#'+b['id']+'-'+link_no(b,i),tag)
      detail=e(r.get('who',''))+schedule(r)+('<div class="phones">'+phones(r)+'</div>'if r.get('ph')else'')
      rows.append('<div class="person"><div class="name">'+e(r['t'])+'</div><div>'+loc+'</div><div>'+detail+'</div></div>')
    count+=len(rows)
    if rows:text.append('<h3 class="permalinks">'+e(site['name'])+'</h3>'+many(rows))
   t+='<section class="box" id="'+k+'"><h2>'+label+' <small>'+str(count)+' 条</small></h2>'+many(text)+'</section>'
  page(self.home,'services.html','办事与餐饮',t,'services.html',limit=self.notes)
 def credits(self):
  t=intro('数据说明 · '+self.v['date'],'这份地图从哪里来','作者 hehehegfd。本地图由个人整理，独立于同济大学官方地图。请以学校最新公告、楼内标识和主管单位的回复为准。')
  t+='''<section class="box"><h2>查房间时需要注意</h2>
 <p>教学、办公与开放服务来自学校和各院系公开网页、公开场地表及机构工作电话。房号首位或前两位常用来推算楼层。未分层表示来源没有写明楼层。会议、考试和采购记录仅说明曾经的用途。</p>
 <p>同一事项优先采用更新的校方通知。没有可比日期时，教师办公室按个人主页、办事地址按负责部门的业务页整理。部分教师有多个校区的办公地点。人员记录数含同名、多址和历史资料，不等于在岗人数。课题组成员的办公室不作为团队的固定地址，设备按平台登记，未明确的存放位置请询平台。</p>
 <p>不列个人手机、电子邮箱或住宿房间。收藏和补充信息保存在打开互动版的浏览器中，不会自动出现在公开名录。</p></section>'''
  t+='<section class="box"><h2>学校地图和公开资料</h2><p>每条房间信息下均可展开来源。资料涉及不同年份，最新位置仍需现场核对。</p><div class="refs">'+many(link(self.v['refs'][k][1],self.v['refs'][k][0])for k in ['campus','map','pic','jdmap','hxmap','hbmap','lgmap','zjmap','hotline'])+'</div></section>'
  t+='''<section class="box"><h2>地图数据与开放项目</h2>
<p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a>。地理数据按 <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a> 提供。使用 <a href="https://download.geofabrik.de/asia/china/shanghai.html">Geofabrik 上海区域</a> 2026-12-28 快照。公开数据文件可在<a href="data/index.html">地理数据页</a>下载。</p>
<p>参考 <a href="https://github.com/WALKERKILLER/YourTJ-Pulse">YourTJ Pulse</a> 的公开地点资料进行同一 OSM 对象的版本对照。保留 <a href="data/YourTJ-Pulse-LICENSE.txt">MIT 许可与署名</a>。未使用该项目的导航代码。</p>
<p>校区位置图按学校平面图和开放地理资料重新整理。详细程度分校区标注，合楼分区、校门、示意点不能用于实地测量，未覆盖实时施工或通行管制。张江基地仅按校方相对位置示意。</p></section>'''
  page(self.home,'credits.html','资料说明',t,'credits.html')
 def geo_downloads(self):
  s0=intro('数据下载 · WGS 84','地点与街道','地理数据包含校园建筑、合楼分区、校门以及街道。数据用于校园导览，示意点不可作为精确导航坐标。张江基地只保留平面图相对位置，不提供推算经纬度。')
  lines=[]
  for code,meta in self.v['sites'].items():
   if code=='zj':continue
   count=sum(not b.get('offmap') for b in self.rows[code])
   txt=link('places-'+code+'.geojson','地图地点')+link('base-'+code+'.geojson','周边底图')+link('streets-'+code+'.json','路名与 OSM 编号')
   lines.append('<section class="box"><h2>'+e(meta['name'])+'</h2><p>'+str(count)+' 个地点 · '+str(len(meta['roadNames']))+' 个路名</p><p>'+e(meta['note'])+'</p><div class="shortcuts">'+txt+'</div></section>')
  s0+='<p class="tip">地点属性 base 说明精度。部分道路按校图和校方公告命名，原名或分段说明见属性 osm_name、label_source。部分楼栋从整体轮廓分区，示意多边形仅供选择。OSM 编号前缀 n、w、r 分别代表节点、路径和关系。</p>'+many(lines)
  s0+='<p>底图取自 Geofabrik 上海街道和建筑快照，截至 2026 年 12 月 28 日。地理派生数据库采用 '+link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')+'。地点对照参考 YourTJ Pulse 项目的开放数据，保留 '+link('YourTJ-Pulse-LICENSE.txt','MIT 许可')+'。如使用公开平台的地图配额，请遵守各自政策。</p>'
  page(self.home,'data/index.html','下载开放地理数据',s0,'')
 def run(self):
  self.geo_downloads()
  write(self.home/'assets/plain.css',read(HERE/'plain.css'))
  self.home_page();self.teachers();self.schools();self.services();self.credits()
  for k,site in self.v['sites'].items():self.campus(k,site)
  print('Plain pages',len(self.places),len(self.people),'staff records,',len(self.num),'map markers')
if __name__=='__main__':
 target=Path(sys.argv[1])if len(sys.argv)>1 else (HERE.parent/'docs'if (HERE.parent/'docs').is_dir()else HERE/'preview/docs')
 Book(target).run()
