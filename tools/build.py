"""Rebuild the public atlas. Python >= 3.10, standard library only."""
import argparse,json,re,sys,tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote,urlsplit
from xml.etree import ElementTree as ET
import plain2
ROOT=Path(__file__).resolve().parents[1]
WEB=ROOT/'docs';SRC=ROOT/'src';DATA=ROOT/'data'
def read(p):return p.read_text(encoding='utf8')
def put(p,txt):p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(txt.encode('utf8'))
def check(test,desc):
 if not test:raise ValueError(str(desc))
def jsobj(data):
 return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('\u2028','\\u2028').replace('\u2029','\\u2029')
def csscompat(x):
 def f(m):
  v=re.findall(r'(?:\S+\([^()]+\)|[^\s]+)',m[2]);n=len(v)
  if n>4 or not n:return m[0]
  vals={1:v*4,2:v*2,3:v+[v[1]if n>1 else ''],4:v}[n]
  return m[1]+''.join(side+':'+val+';'for side,val in zip(('top','right','bottom','left'),vals))+'inset:'+m[2]
 return re.sub(r'([;{])inset:([^;}]+)',f,x)
def payload():
 d=json.loads(read(DATA/'places.json'));art=json.loads(read(DATA/'maps.json'))
 check(d['edition']=='web' and d['schema']=='TongjiCampus-2' and 'user' not in d['refs'],'public edition only')
 check(set(art)==set(d['sites'])==set(plain2.sites),'campuses')
 check(all(set(x)=={'art'}and not re.search(r'<(?:image|script|foreignObject|html)\b|on\w+\s*=|javascript:',x['art'],re.I) for x in art.values()),'invalid map payload')
 from datetime import datetime
 stamp=datetime.fromisoformat(d['updatedAt'])
 check(stamp.strftime('%z')=='+0800'and d['date']==f'{stamp.year} 年 {stamp.month} 月 {stamp.day} 日','data timestamp (Asia/Shanghai)')
 ids={};refs=d['refs']
 for key,(title,url)in refs.items():
  check(title and url.startswith(('https://','http://'))and '@'not in url and not re.search(r'[?&](?:token|key|password|session|access_token)=',url,re.I),key)
 def verify(r):
  check(r['s']and set(r['s'])<=set(refs),r.get('t',r.get('id')))
  check(not r.get('ph')or all(re.fullmatch(r'[0-9]{8}',n)for n in r['ph'].split()),'work number')
 for b in d['places']:
  bid=b['id'];check(re.fullmatch('[A-Za-z0-9_-]+',bid)and bid not in ids,bid);ids[bid]=b;verify(b)
  check(b['site']in d['sites']and b['z'] in d['zones']and b['c']in d['categories'],bid)
  if b.get('offmap'):check('x'not in b,bid)
  else:
   check(all(isinstance(b[t],(float,int)) for t in ['x','y']),bid)
   check('data-b="'+bid+'"' in art[b['site']]['art'],'missing footprint '+bid)
  gaps=b.get('retired',[])
  check(isinstance(gaps,list)and all(type(k)==int and 0<=k<len(b['r'])+len(gaps)for k in gaps)and gaps==sorted(set(gaps)),bid+' retired links')
  for r in b['r']:
   verify(r);check(r['k']in plain2.kinds and re.fullmatch(r'[A-Z]?-?\d{1,2}',r['f'])and r['t'] and isinstance(r['n'],str),bid)
 for bid,b in ids.items():
  for old,target in b.get('moved',{}).items():
   check(re.fullmatch(r'[A-Z]?-?\d{1,2}/\d+',old)and len(target)==3,bid+' old link')
   key,floor,n=target;source=int(old.split('/')[1])
   check(source in b.get('retired',[])or (key==bid and source==n and old.split('/')[0]!=floor),bid+' redirect would mask a current link')
   check(key in ids and type(n)==int and any(plain2.link_no(ids[key],i)==str(n)and row['f']==floor for i,row in enumerate(ids[key]['r'])),bid+' relocation')
   check(floor+'/'+str(n)not in ids[key].get('moved',{}),bid+' chained relocation')
 for r in d['people']:verify(r)
 for row in d['schools']:
  verify(row);check(row['name'] and set(row['b'])<=set(ids),row['name'])
  for key,i in row.get('desk',[]):
   check(key in row['b'] and 0<=i<len(ids[key]['r']) and ids[key]['r'][i]['k'] in ('O','S','V','L','D'),row['name']+' office')
 for b in d['places']:
  for r in b['r']:
   for name,key,num,*_ in r.get('at',[]):check(key in ids and any(z['k']=='T' and z['t'].casefold()==name.casefold() and z['n']==num for z in ids[key]['r']),r['t'])
 body=json.dumps([d['places'],d['people']],ensure_ascii=False)
 check(not re.search(r'[\w.-]+@[\w.-]+|(?<![n0-9])1[3-9]\d{9}(?!\d)|[a-zA-Z]:\\|api[-_]?key|access_token',body,re.I),'check for personal contacts, local paths or access keys')
 return d,art,ids
class Doc(HTMLParser):
 def __init__(self,p):
  super().__init__();self.ids=set();self.refs=[];self.path=p;self.feed(read(p));self.close()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):
   v=a['id'];check(v not in self.ids,'duplicate id '+v+' in '+self.path.name);self.ids.add(v)
  for key in ['src','href']:
   if key in a:self.refs.append(a[key])
  if tag=='script':check(self.path==WEB/'index.html'and 'src'in a,'unexpected script')
def verify_files(d,art,ids):
 doc={p.resolve():Doc(p)for p in WEB.rglob('*.html')};total=0;external=set()
 for rel,x in doc.items():
  for ref in x.refs:
   u=urlsplit(ref)
   if u.scheme in ['https','http','tel','data']:
    if u.scheme in ['https','http']:external.add(ref)
    if u.scheme=='tel':check(re.fullmatch(r'[0-9+-]+',u.path),ref)
    continue
   check(not u.scheme and not u.netloc and not u.path.startswith('/'),ref)
   dst=(rel.parent/unquote(u.path)).resolve() if u.path else rel
   if dst.is_dir():dst=dst/'index.html'
   check(dst.is_relative_to(WEB)and dst.is_file()and dst.stat().st_size,rel.name+' → '+ref)
   total+=1;f=unquote(u.fragment)
   if f and dst==WEB/'index.html':
    loc=f.split('/')
    if loc[0]=='site':check(loc[1]in d['sites'],f)
    else:
     b=ids[loc[0]]
     if len(loc)>1:check(any(r['f']==loc[1]for r in b['r']),f)
     if len(loc)>2:check(any(plain2.link_no(b,j)==loc[2]and row['f']==loc[1]for j,row in enumerate(b['r'])),f)
   elif f:check(dst in doc and f in doc[dst].ids,rel.name+' → '+ref)
 for s in d['sites']:
  ET.parse(WEB/'maps'/(s+'.svg'))
  if s=='zj':continue
  geo=json.loads(read(WEB/'data'/('places-'+s+'.geojson')))['features']
  expected={b['id']for b in d['places']if b['site']==s and not b.get('offmap')}
  check(set(f['id']for f in geo)==expected,s+' location features')
  for f in geo:check(f['properties']['name']==ids[f['id']]['name'],f['id']+' geographic label')
 for p in WEB.rglob('*'):
  if not p.is_file():continue
  check(0<p.stat().st_size<24*1024*1024,p.name)
  check(p.suffix in ['.geojson','.txt','.json','.css','.js','.svg','.html']or p.name=='.nojekyll',p.name)
  check(not re.search(r'file:///|://(?:localhost|127[.]0[.]0[.]1)|[CD]:\\{1,2}(?:Users|Codex)|data:image/(?:jpeg|png);base64,[a-z0-9+/]{48}',read(p),re.I),str(p.name))
 check((WEB/'assets/campus.js').stat().st_size>20000,'missing JS')
 check(read(WEB/'data/YourTJ-Pulse-LICENSE.txt').startswith('MIT License'),'credit')
 print('Checked',len(doc),'pages,',total,'internal references,',len(external),'distinct external URLs (format only)')
 print('Places',len(ids),'with geometry',sum(not b.get('offmap')for b in ids.values()),'entries',sum(len(b['r'])for b in ids.values()),'directory only',len(d['people']))
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args()
 d,art,ids=payload()
 files={'assets/places.js':'window.TJDB='+jsobj(d)+';\n','assets/maps.js':'window.TJMAP='+jsobj(art)+';\n',
        'assets/campus.css':csscompat('\n'.join(read(SRC/(n+'.css'))for n in ['style','detail','mobile','campus'])),
        'index.html':read(SRC/'index.html'),'assets/plain.css':read(ROOT/'tools/plain.css')}
 if not args.check:
  for name,txt in files.items():put(WEB/name,txt)
  plain2.Book(WEB).run()
 for name,txt in files.items():check(read(WEB/name)==txt,'out of date '+name)
 if args.check:
  with tempfile.TemporaryDirectory(prefix='atlas-check-') as tmp:
   stage=Path(tmp)
   for n,v in files.items():put(stage/n,v)
   plain2.Book(stage).run()
   for p in stage.rglob('*'):
    if p.is_file():check(read(WEB/p.relative_to(stage))==read(p),'out of date '+str(p.relative_to(stage)))
 verify_files(d,art,ids)
if __name__=='__main__':main()
