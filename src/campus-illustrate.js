// Compact vector vignettes, not reference photographs.
function drawing(id){
 const kind=({civil:'tower',lib:'library',xue:'dining',service:'service',ruian:'ruian',track:'sports',lake:'lake',aud:'hall',gate1:'gate',zhong:'high',xi:'dining',chem:'lab',south:'south',yan:'ruian',bridge:'lab',life:'high',windh:'lab',ocean:'service',jd_ningyuan:'tower',jd_jishi:'ruian',jd_lib:'high',jd_tongda:'lab',jd_zhixin:'ruian',jd_kaiwu:'tower',jd_quake:'hall',jd_chun:'dining',jd_qiu:'dining',jd_gym:'sports',jd_fu:'service',jd_decai:'tower',jd_south:'gate',jd_lake:'lake',hx_lib:'library',hx_cant:'dining',hx_two:'ruian',hx_three:'tower',hx_four:'service',hx_zhu:'lab',hx_office:'service',hx_energy:'tower',hb_lib:'library',hb_food:'dining',hb_tai:'ruian',hb_ji:'tower',hb_hui:'lab',hb_field:'sports',lg_lab:'lab',lg_data:'service',lg_live:'tower',lg_main:'gate',zj_wen:'high',zj_guang:'tower',zj_bo:'lab',zj_jian:'ruian',zj_north:'gate',zj_east:'gate',zj_srias:'high',zj_dining:'dining',lg_dining:'dining'})[id];
 if(!kind)return badge(get(id),22);
 const colors={tower:['#c8e5f4','#95c5e3','#d5ae89'],library:['#c7e6f6','#96cae5','#c99d78'],dining:['#feeac6','#9fc9db','#ce9367'],service:['#c0e4f5','#87b8d4','#538eaa'],ruian:['#c6e5ee','#b4d5e9','#af8869'],sports:['#d1e9f7','#90c6e4','#e1876b'],lake:['#fce8c0','#c9e1ed','#91bf72'],hall:['#b7e2fa','#aad3e9','#bc7258'],gate:['#b5dbed','#deeced','#b07d64'],high:['#a7cee5','#ddeff7','#447297'],lab:['#dee4f6','#bac2e8','#999bb2'],south:['#deeeed','#bbd8e8','#aa886b']};
 const [sky,back,face]=colors[kind];
 let body='',front='';
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 function row(x,y,n,step,w,h,c){return Array.from({length:n},(_,i)=>box(x+step*i,y,w,h,c)).join('')}
 function rows(x,y,n,step,w,h,m,dy,c){return Array.from({length:m},(_,i)=>row(x,y+dy*i,n,step,w,h,c)).join('')}
 function tree(x,y,k=1,a='#307e6c',b='#62a078'){return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-1 1L0-18 1 1" fill="#75573b"/><path d="M-1-5Q-11-6-7-16Q-3-27 2-24Q10-19 7-10Q6-5-1-5" fill="${a}"/><path d="M-2-11Q-10-12-5-21L-2-25Q4-29 4-19Q4-12-2-11Z" fill="${b}"/></g>`}
 if(kind==='tower'){
  body=box(10,27,76,33,'#d3a37e')+rows(12,30,14,5,3.6,2.8,5,5.4,'#6c8490')+box(24,14,47,44,'#f2dcc0')+box(24,14,47,2.5,'#a56851')+rows(27,19,8,5.3,3.6,3.2,6,5.8,'#476d83')+box(28,47,31,15,'#6b8797')+box(25,45,37,2,'#fff4e4')+row(27,47,6,6.3,1.6,15,'#f6e4cd')+`<path d="M61 23Q73 18 83 24V55L61 57Z" fill="#d19b77"/>`;
  for(let i=0;i<5;i++)body+=`<path d="M62 ${25+i*6}q10-5 20 0v3q-10-5-20 0Z" fill="#4d7988"/>`;
 }else if(kind==='library'){
  body=box(17,23,62,37,'#fdf0d8')+box(10,32,76,25,'#d7c7af')+rows(11,35,15,5,3,3,4,5,'#5c7781')+box(26,20,45,38,'#a36f51')+box(28,20,41,38,'#e5c6a1')+box(23,17,50,4,'#fff6df')+box(31,24,35,32,'#416478')+row(31,23,7,5.5,2,35,'#fcead4')+box(29,44,39,2.5,'#fff6e3')+box(28,57,42,2,'#cebaa4')+box(26,59,46,2,'#f1e1cc');
 }else if(kind==='dining'){
  body=box(12,30,74,30,'#b36443')+box(16,23,64,7,'#fff4d9')+rows(16,33,11,6,4.5,5.5,3,8,'#405d66')+box(10,30,78,2,'#c99663')+box(11,40,75,2.3,'#fff3da')+box(8,48,80,2.7,'#efb564')+row(12,49,8,10,2,11,'#fee6c7')+box(33,27,29,10,'#f5d196')+row(37,30,5,4.6,2,4,'#9a5237');
 }else if(kind==='lake'){
  body=box(0,42,96,22,'#65b5c5')+box(0,45,96,2,'#a8d8d9')+tree(20,45,1.45)+tree(29,43,1.2,'#619a68','#92b840')+tree(14,41,1.7)+tree(63,43,1.15)+tree(70,41,1.3,'#659e6a','#9abf68')+tree(83,43,1.47)+`<path d="M17 45Q48 23 76 45V48H63Q48 34 31 48H17Z" fill="#fbedd2"/><path d="M17 42Q48 21 76 42" fill="none" stroke="#936e50" stroke-width="1.3"/><path d="M19 53h22m3 5h29m-28-9h11" stroke="#c3ecde" stroke-width="1.5"/>`;
 }else if(kind==='sports'){
  body=box(1,30,94,11,'#d7cbbc')+row(2,31,11,9,6,5,'#a3b9cb')+box(0,38,96,26,'#62ad74')+`<path d="M0 59Q33 30 96 39V43Q36 39 20 64H0Z" fill="#be6153"/><path d="M0 50Q48 24 96 39M8 64Q23 36 96 41M28 64Q47 44 96 46M69 44L80 64M53 49L68 64M36 33V15m-5 0h11m36 18V18m-6 0h11" fill="none" stroke="#fff8ec" stroke-width="1.3"/>`;
 }else if(kind==='hall'){
  body=box(12,28,72,32,'#b56750')+box(24,24,48,36,'#cd7555')+`<path d="M8 30L28 19H67L89 30Z" fill="#9b4b3d"/><path d="M21 29L48 15L74 29Z" fill="#f0d6b0"/><path d="M27 28L48 18L68 28Z" fill="#b66a4e"/>`+box(27,31,42,25,'#634d4a')+row(25,29,8,6.2,3,30,'#f6e6d0')+box(21,28,54,3,'#fdf2e2')+box(22,58,51,3,'#ded0c2');
 }else if(kind==='gate'){
  body=tree(24,56,1.6)+tree(76,56,1.75)+tree(57,56,.9)+box(0,53,96,5,'#a8795a')+box(17,24,64,6,'#f6e7cb')+box(19,29,7,32,'#e8d9c0')+box(71,29,7,32,'#e8d9c0')+box(15,22,68,3,'#c77c55')+row(34,25,4,8,4,3,'#674930')+box(30,53,36,7,'#eee2cf');
 }else{
  const high=kind==='high'||kind==='ruian';
  body=box(12,31,72,27,face)+rows(14,34,11,6.3,4.5,4.5,3,7,'#375c72')+box(27,high?9:20,42,50,'#ffedd4')+box(30,high?12:23,36,47,'#93bbce')+rows(31,high?13:24,7,5,3.6,3.5,high?8:6,5.5,'#346687')+box(24,high?8:19,48,3,'#fff9ea')+box(26,49,46,2.5,face)+box(30,52,36,8,'#496474')+row(30,52,6,7,1.5,9,'#f6e9d7');
 }
 if(kind!=='sports')front=tree(5,63,1.52)+tree(13,64,1.13,'#2f7359','#87ae6b')+tree(90,64,1.6,'#317367','#55957d')+tree(80,65,.82,'#428869','#93be66');
 return `<svg class="thumb" viewBox="0 0 96 64" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${box(0,0,96,64,sky)}<circle cx="73" cy="13" r="7" fill="#fff6d5"/><path d="M0 34L24 26L42 35L63 24L96 29V52H0Z" fill="${back}"/><path d="M6 17h18M17 14h11M59 8h6" stroke="white" stroke-width="1.7" opacity=".78" stroke-linecap="round"/>${box(0,53,96,11,'#d5c6b4')}${body}${front}</svg>`;
}