/* Small compatibility helpers for embedded web views. */
(function () {
    if (!Object.fromEntries)
        Object.fromEntries = function (it) { var obj = Object.create(null); Array.from(it).forEach(function (p) { obj[p[0]] = p[1]; }); return obj; };
    if (!Array.prototype.flat)
        Array.prototype.flat = function () { return Array.prototype.concat.apply([], this); };
    if (!Array.prototype.flatMap)
        Array.prototype.flatMap = function (fn, ctx) { return this.map(fn, ctx).flat(); };
    if (!String.prototype.replaceAll)
        String.prototype.replaceAll = function (a, b) { return typeof a === 'string' ? this.split(a).join(b) : this.replace(a, b); };
    if (!String.prototype.normalize)
        String.prototype.normalize = function () { return String(this); };
    if (!Element.prototype.replaceChildren)
        Element.prototype.replaceChildren = function () { this.innerHTML = ''; for (var a of arguments)
            this.append(a); };
    if (!Element.prototype.setPointerCapture)
        Element.prototype.setPointerCapture = function () { };
    if (window.Blob && !Blob.prototype.text)
        Blob.prototype.text = function () { var blob = this; return new Promise(function (resolve, reject) { var f = new FileReader(); f.onload = function () { resolve(f.result); }; f.onerror = reject; f.readAsText(blob); }); };
    var modal = document.getElementById('modal');
    if (!modal.showModal) {
        modal.showModal = function () { modal.classList.add('legacy'); modal.open = true; modal.setAttribute('open', ''); modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); };
        modal.close = function () { modal.open = false; modal.removeAttribute('open'); };
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.open) {
            e.stopImmediatePropagation();
            modal.close();
        } });
    }
})();
'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s)), by = id => document.getElementById(id);
const paths = {
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6 2V5',
    book: 'M12 6C10 4 6 3 2 4v15c4-1 8 0 10 2 2-2 6-3 10-2V4c-4-1-8 0-10 2v15',
    star: 'M12 2l3.2 6.4 7.1 1-5.2 5 .9 7.1-6-3.35-6.25 3.4 1.15-7.1-5.2-5 7.1-1z',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6C12.3 12.3 12 13 12 14m0 3h.01',
    pin: 'M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 0 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    down: 'M6 9l6 6 6-6', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', arrow: 'M4 12h16m-6-6 6 6-6 6', back: 'M20 12H4m6-6-6 6 6 6',
    layers: 'M12 3l10 5-10 5L2 8l10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', fit: 'M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5',
    legend: 'M9 5h12M9 12h12M9 19h12M3 5H5M3 12H5M3 19H5',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5.5 5.5', x: 'M6 6l12 12M6 18 18 6',
    ed: 'M2 9l10-6 10 6H2Zm3 3v6m4.7-6v6m4.6-6v6m4.7-6v6m-17 3h20',
    lab: 'M9 3h6M10 3v6L3.5 19A1.4 1.4 0 0 0 5 21h14a1.4 1.4 0 0 0 1.5-2L14 9V3 M7 14h10m-6 3.5h.01',
    study: 'M4 4h4v16H4zM8 4h4v16H8zM13 5l4-1 4 15-4 1ZM5 16h2m2 0h2m5-7 2-.5',
    sv: 'M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM2 12c6 2 14 2 20 0M12 12v3',
    food: 'M3.5 3v5a3.5 3.5 0 0 0 7 0V3M7 3v18M20 3c-4.5 1.5-5.5 6.5-5.5 10H20M20 3v18',
    sport: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20M12 2v20M5 5c4 4 4 10 0 14M19 5c-4 4-4 10 0 14',
    place: 'M12 22V11m0 7c-4 1-10-1-9-6a4 4 0 0 1 3-3 6 6 0 1 1 12 0 4 4 0 0 1 3 3c1 5-5 7-9 6Zm0-3-3-3m3 4 4-4',
    home: 'M3 21h18M5 21V4q0-1 1-1h12q1 0 1 1v17M9 21v-5h6v5M9 7h1m4 0h1m-6 5h1m4 0h1',
    gate: 'M3 21V5l18-2v18M3 8l18-2M7 8v13M17 7v14M2 21h6m8 0h6',
    metro: 'M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM4 11h16M12 3v8M7 14h.2m9.6 0h.2M8 18l-3 3m11-3 3 3',
    cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    water: 'M2 8Q5 4 8 7T16 7Q19 4 22 8M2 13Q5 9 8 12T16 12Q19 9 22 13M2 18Q5 14 8 17T16 17Q19 14 22 18',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    copy: 'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2ZM4 16c-1 0-1-.5-1-2V5q0-2 2-2h9q2 0 2 2',
    link: 'M9 15l6-6M8 11l-3 3a4 4 0 1 0 5 6l3-3m-2-10 3-3a4 4 0 1 1 6 5l-3 3',
    out: 'M14 3h7v7M21 3l-9 9M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
    tel: 'M5 3h3l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z',
    check: 'M4 12l5 5 11-11', target: 'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M12 1v3m0 16v3M1 12h3m16 0h3',
    pen: 'M5 15L17 3q1-1 2 0l2 2q1 1 0 2L9 19l-6 2zM14 6l4 4',
    download: 'M12 2v13m-5-5 5 5 5-5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
    upload: 'M12 15V2M7 7l5-5 5 5M3 16v3q0 2 2 2h14q2 0 2-2v-3',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    user: 'M3 21a9 7 0 0 1 18 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    gear: 'M9 2h4v4H9zM6 7h10v9H6zM2 21h20M12 16v5M3 11h3m10 0h5',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-10h.01',
};
function icon(name, size = 18, solid = false) { return `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${solid ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.pin}"/></svg>`; }
$$('i[data-icon]').forEach(i => i.outerHTML = icon(i.dataset.icon));
function esc(txt) { return String(txt !== null && txt !== void 0 ? txt : '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function button(action, label, cls = '', attrs = '') { return `<button data-act="${action}" class="${cls}" ${attrs}>${label}</button>`; }
const db = window.TJDB, sites = db.sites, geoArt = window.TJMAP, photos = window.TJPHOTOS || {}, isLocal = db.edition === 'local', all = db.places, ids = new Map(all.map(b => [b.id, b])), get = k => ids.get(k);
const hues = { ed: ['#2468b1', '#e6f0fe'], lab: ['#6155ae', '#efedfc'], study: ['#057f91', '#e2f5f6'], sv: ['#237cc0', '#e7f4fe'], food: ['#d56a22', '#fff0df'], sport: ['#19835c', '#e6f5ed'], place: ['#27845d', '#ddf3e4'], home: ['#876150', '#f7ede6'], gate: ['#475e91', '#eaf0fa'] };
const cats = db.categories, zones = db.zones;
const siteList = Object.keys(sites), areaName = b => sites[b.site].name, siteShort = s => sites[s].name.replace(/校区|基地/g, ''), whereLabel = b => siteShort(b.site) + ' · ' + (b.offmap ? '未落图' : zones[b.z]);
const drawn = all.filter(b => !b.offmap), sitePoints = Object.fromEntries(siteList.map(s => [s, drawn.filter(b => b.site === s)]));
const categories = { ed: '学院楼宇', lab: '实验科研', study: '学习空间', sv: '办事服务', food: '校园餐饮', sport: '文体景观', home: '生活住宿', gate: '校门交通' };
const types = { T: '教职工办公', G: '课题组与团队', O: '办公与服务', M: '会议与活动', L: '实验室', Q: '仪器与平台', F: '教研办公', D: '餐饮与便利店', S: '学习空间', C: '教学教室', V: '场馆与参观', P: '我的补充' };
const marks = { 多址: '多处办公地点', 旧址: '历史地址', 旧称: '旧版楼名', 项目: '建设项目', 公告: '校方公告', 采购: '采购公告', 历史: '历史记录', 活动: '活动记录', 线索: '个人线索', 异址: '地址有分歧', 楼群: '仅定位至楼群', 联络: '联络地点', 变动: '近期变动', 平台: '平台目录', 名录: '院系名录', 旧录: '历史资料', 楼间: '楼间公共区域', 周边: '周边商户', 教学: '授课记录', 场馆: '学期开放表', 院级: '院级信息' };
function hue(k) { return `style="--hue:${hues[k][0]};--tint:${hues[k][1]}"`; }
function sym(b) { return ({ lib: 'book', jd_lib: 'book', hx_lib: 'book', hb_lib: 'book', metro: 'metro', fushun: 'metro', hospital: 'cross', lake: 'water', pool: 'water', jd_pool: 'water', jd_clinic: 'cross', jd_urgent: 'cross' })[b.id] || b.c; }
function badge(b, size = 19) { return `<span class="badge" ${hue(b.c)}>${icon(sym(b), size)}</span>`; }
const screenQ = matchMedia('(max-width: 740px)'), mobile = () => screenQ.matches;
const uniq = ar => [...new Set(ar)], sortName = (a, b) => a.localeCompare(b, 'zh-CN', { numeric: true });
const keyStore = 'tongji.campuses.v2';
let localOK = true, stored = { favorites: [], recent: [], entries: [] };
function validateEntry(a) {
    if (!a || !ids.has(a.b) || typeof a.t !== 'string' || !a.t.trim() || typeof a.f !== 'string' || !/^[A-Z]?-?\d{1,2}$/.test(a.f))
        return;
    const text = (s, n) => typeof s === 'string' ? s.trim().slice(0, n) : '';
    return { b: a.b, n: text(a.n, 22), f: a.f, t: text(a.t, 76), d: text(a.d, 650), k: 'P', s: [], tag: '我的补充' };
}
function persist(quiet = false) {
    try {
        localStorage.setItem(keyStore, JSON.stringify(stored));
        localOK = true;
    }
    catch (_a) {
        localOK = false;
        if (!quiet)
            toast('浏览器未允许保存，请在「我的收藏」中导出备份。');
    }
}
try {
    const value = JSON.parse(localStorage.getItem(keyStore) || 'null');
    if (value) {
        for (let k of ['favorites', 'recent'])
            if (Array.isArray(value[k]))
                stored[k] = uniq(value[k].filter(key => ids.has(key)));
        if (Array.isArray(value.entries))
            stored.entries = value.entries.map(validateEntry).filter(Boolean).slice(0, 3000);
    }
}
catch (_a) {
    localOK = false;
}
const isFav = id => stored.favorites.includes(id), records = b => [...b.r, ...stored.entries.filter(e => e.b === b.id)];
const query = by('query'), content = by('content'), panel = by('panel'), directory = by('directory'), dlg = by('modal');
const state = { site: 'sp', scope: '', dirSite: '', nav: 'explore', cat: '', q: '', tab: 'popular', district: 'm', building: null, around: false, wing: '', floor: '*', kind: '', highlight: null, highlightList: [], filter: '', openNow: false, layer: 'draw', zone: '', dirKind: '', dirZone: '', dirCat: '', dirQuery: '', dirDetail: false, dirFlat: false, dirContact: false, dirLimit: 90, sheet: 'mid', favMode: 'favorites', back: [], scrollY: 0 };
const counts = all.reduce((a, b) => { a.records += b.r.length; a.active += +!!b.r.length; return a; }, { records: 0, active: 0 });
function wing(f) { var _a; return ((_a = f.match(/^[A-Z]/)) === null || _a === void 0 ? void 0 : _a[0]) || ''; }
function floorNum(f) { return Number(f.replace(/^[A-Z]/, '')); }
function floorName(f, short = false) {
    const v = floorNum(f);
    return v === 0 ? (short ? '其他' : '未分层') : v < 0 ? ('地下' + (-v) + '层') : v + (short ? 'F' : '层');
}
function wingName(b, w) {
    if (b.id === 'jd_tongxin')
        return w === 'N' ? '北楼' : w === 'S' ? '南楼' : '其他';
    if (b.id === 'life')
        return w === 'B' ? '医学楼辅楼' : '医学楼及其他';
    if (b.id === 'hospital')
        return w === 'A' ? '主楼' : w === 'B' ? '辅楼' : '院区服务';
    if (b.id === 'ocean')
        return w === 'B' ? '实验楼 B 区' : '海洋楼及其他';
    if (b.id === 'chem')
        return w === 'B' ? '化学南楼' : w === 'A' ? '化学主楼' : '其他';
    if (b.id === 'yifu')
        return w === 'S' ? '南楼' : w ? w + ' 区' : '主楼';
    return w ? w + ' ' + (b.id === 'france' ? '区' : '楼') : '公共信息';
}
function address(b, q, withName = false) {
    let info = [], w = wing(q.f);
    if (withName)
        info.push(b.name);
    if (w || b.id === 'yifu')
        info.push(wingName(b, w));
    if (floorNum(q.f))
        info.push(floorName(q.f));
    if (q.n && q.n !== '地下')
        info.push(q.n);
    return info.join(' · ');
}
function floorCmp(a, b) { return sortName(wing(a), wing(b)) || floorNum(a) - floorNum(b); }
function rankRoom(a, b) { return floorCmp(a.f, b.f) || (a.k === 'F') - (b.k === 'F') || Number(!a.n) - Number(!b.n) || sortName(a.n || '', b.n || '') || sortName(a.t, b.t); }
function hoursToday(e) { return e.weekend && [0, 6].includes(new Date(Date.now() + 28800000).getUTCDay()) ? e.weekend : e.hrs; }
function timeCN() {
    return new Date(Date.now() + 28800000).toISOString().slice(11, 16);
}
function isServing(r, time = timeCN()) {
    const t = time.replace(':', '');
    return !!r.hrs && hoursToday(r).split(',').some(s => { const [a, b] = s.split('-'); return a <= t && t < b; });
}
function hours(r) {
    var _a;
    return ((_a = hoursToday(r)) === null || _a === void 0 ? void 0 : _a.split(',').map(x => x.replace(/(\d\d)(\d\d)/g, '$1:$2').replace('-', '–')).join('　')) || '';
}
const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[·.\-———_，,、：:（）()\/\\？?&+°\s]+/g, '').replaceAll('一二九', '129').replaceAll('试验室', '实验室').replaceAll('硏', '研');
const zhFloor = '零一二三四五六七八九十';
const phraseKeys = ['土木工程学院', '南区三教', '南区二教', '南三教', '南二教', '三教', '二教', '桥梁系', '岩土楼', '南区第三教学楼', '北苑食堂', '学苑食堂', '生命大楼', '医学楼', '同济大厦', '土木', '土木楼', '建工系', '岩土', '桥梁', '防灾系', '教务处', '同济大学', '同济大厦a楼', '同济大厦a座', '图书馆', '学苑', '西苑', '北苑', '东苑', '三好坞', '教学北楼', '教学南楼', '国康路', '物理馆', '化学', '环境学院', '城规', '外院', '法学院', '研招办', '经管', '东区', '四平路校区', '彰武', '生活区', '四平路', '后勤处', '后勤', '樱花大道', '生科', '教一', '南二教'];
const specialTerms = { __proto__: null,
    '活动室': '活动室', '实验室联系方式': '实验室电话', '校园卡自助补卡': '补卡', '校园卡补办地点': '补卡', '补卡机': '补卡', '查老师': '教师', '找老师': '教师', '自助补办校园卡': '自助补卡', '校园卡丢了': '补卡', '丢了校园卡': '补卡', '校园卡挂失': '挂失', '取快递': '快递', '寄快递': '快递', '收快递': '快递', '快递站': '快递', '快递点': '快递', '拿快递': '快递', '打印店': '文印', '哪里打印': '文印', '文印店': '文印', '自助文印': '文印', '寄存行李': '存包', '物品寄存': '寄包柜', '补办学生卡': '补卡', '洗澡': '浴室', '电费充值': '圈存机', '交电费': '圈存机', '交水电费': '圈存机',
    '中午吃饭': '食堂', '晚上吃饭': '食堂', '哪里吃饭': '食堂', '吃什么': '食堂', '午餐': '食堂', '晚餐': '食堂', '早餐': '早饭', '宵夜': '夜宵', '夜饭': '夜宵', '夜间食堂': '夜宵', '深夜食堂': '夜宵', '夜市': '夜宵', '夜餐': '夜宵', '食堂夜宵': '夜宵', '午饭': '食堂', '晚饭': '食堂',
    '食堂早餐': '早饭', '夜宵食堂': '夜宵', '通宵自习': '24小时', '通宵自习室': '24小时', '24h': '24小时', '24小时自习室': '24小时', '24小时自习': '24小时', '全天自习': '24小时',
    '宿舍浴室报修': '浴室维保', '宿舍报修': '浴室维保', '水电维修': '水电报修', '补办校园卡': '补卡', '校园卡补办': '补卡', '补办一卡通': '补卡', '挂失补卡': '补卡',
    '办校园卡': '校园卡', '报销发票': '报销', '开发票': '发票', '查档案': '档案', '退寝': '退宿', '校医院急诊': '校内急诊', '学费缴纳': '学杂费', '打印成绩单': '成绩单',
    '扫描电镜': '扫描电子显微镜', '扫面电镜': '扫描电子显微镜', '透射电镜': '透射电子显微镜', '核磁': '核磁共振', '同济图书馆': '图书馆', '会议室预约': '会议室',
    '报销投递机': '报账投递机', '自助报销机': '报账投递机', '自助报销投递机': '报账投递机', '财务投递机': '报账投递机', '报销机': '报账投递机', '报销投递点': '报账投递机', '校车站': '校车', '班车站': '班车', '嘉定校车': '嘉定方向', '电瓶车上牌': '电动自行车上牌', '电动车上牌': '电动自行车上牌', '教务和团委': '教务团委',
    '教务办公室': '教务', '教务办': '教务', '团委办': '团委', '实验仪器': '仪器', '土木工程系': '土木工程学院', '土木院': '土木工程学院', '团委办公室': '团委', '本科生院教务处': '本科教务', '政国学院': '政治与国际关系学院'
};
const synonyms = { __proto__: null,
    '班车站': ['校车站'], '打印资料': ['自助打印', '文印'], '就餐': ['食堂', '餐饮'], '饭堂': ['餐厅', '食堂'], '桥梁系': ['桥梁工程系', '桥梁馆'], '财务处': ['财务'], '仪器预约': ['仪器设备'], '实验平台': ['实验室', '平台目录'], '课题组': ['团队', '研究室'], '机房位置': ['机房'], '水利系': ['水利工程系'],
    '校车': ['班车'], '班车': ['校车'], '教务团委': ['教务', '团委'], '实验设备': ['仪器设备'], '自助打印': ['自助打印机', '自助打印服务'], '开证明': ['证明'], '校医院挂号': ['挂号'],
    '文印': ['自助打印', '复印'], '打印': ['文印'], '充饭卡': ['圈存机'], '饭卡': ['校园卡'], '伙食': ['餐饮'], '吃饭': ['食堂', '餐饮'], '早饭': ['早餐'], '电话': ['联系方式'], '负责人': ['联系人'], '设备': ['仪器'], '仪器': ['实验设备'], '咖啡厅': ['咖啡'], '系办公室': ['系办'],
    '教务处': ['教务'], '学院办': ['学院办公室'], '院办': ['学院办公室', '综合办公室'], '食堂': ['饮食广场'], '夜宵': ['宵夜'],
    '校园卡': ['一卡通'], '电镜': ['电子显微镜'], '打印机': ['打印'], '取件': ['快递'], '健身房': ['健身区'], '学工办': ['学生工作'], '教研室': ['教研'],
    '系办': ['系办公室'], '餐厅': ['食堂'], '辅导员': ['导员'], '主门': ['正门'], '本科教务': ['本科生教务'], '本科生教务': ['本科教务'], '实验仪器': ['仪器设备'],
    '本科教学': ['本科生教务'], '团委': ['分团委'], '自习': ['学习空间', '阅览'], '自习室': ['学习空间', '自习'], '抢座': ['座位'],
    '研究生院': ['研究生教务'], '研究团队': ['课题组', '团队'], '土木工程学院': ['土木大楼'], '办公室': ['办公', '院办'], '会议室': ['报告厅'], '实验室': ['重点实验室', '实验中心', '实验科研'], '博士生楼': ['博思楼'], '一站式': ['综合服务大厅'], '院长': ['学院领导'],
    '门诊': ['校医院'], '住院': ['校医院'], '一卡通': ['校园卡'], '失物': ['失物招领'], '快递': ['菜鸟驿站'], '咖啡店': ['咖啡'], '办卡': ['补卡'],
    '健身': ['体育馆'], '核磁共振': ['核磁'], '建筑学院': ['建筑与城市规划'], '校团委': ['共青团同济大学委员会'], '名人': ['纪念像'],
    '建工': ['建筑工程系'], '防灾系': ['结构防灾减灾工程系'], '教学楼': ['教学南楼', '教学北楼'], '西餐': ['西式简餐'],
    '研究生教务': ['研究生培养'], '电子扫描显微镜': ['扫描电子显微镜'], 'sem': ['扫描电子显微镜'], 'tem': ['透射电子显微镜'], 'xrd': ['x射线衍射', 'x射线粉末衍射'],
    '导员': ['辅导员'], '宵夜': ['夜宵'], '机房': ['计算机教学'], '报告厅': ['演讲厅'], '答辩': ['答辩场地'], '报修': ['维修', '维保']
};
function prep(t) {
    const line = t.normalize('NFKC').toLowerCase().trim();
    if (!line)
        return '';
    const match = norm(line);
    if (known.has(match))
        return match;
    return line.replace(/^[请您]*问(?:一下|下)?\s*|^请问|^我想(?:查一下|找一下|找)|^帮我(?:查一下|找一下|找)|^怎么去|^哪里(?:能|可以|有)|^在哪[里儿]?(?:能|可以)?/, '').replace(/(?:里面|里边|内|上面|里)?(?:都)?(?:有什么|有哪些|有啥)(?:办公室和部门|地方|单位|房间|部门)?(?:啊|呢|呀|吗)?[?？。!！ ]*$/, '').replace(/(?:的)?(?:在哪[儿里]?|在什么地方|几楼|怎么走|坐标|的地址|的位置)(?:啊|呢|呀|吗)?[?？。!！ ]*$/, '').replace(/[?？。!！]+$/, '').replace(/^同济大学\s*(?=.{2})/, '').replace(/([a-z])\s*(?:座|栋|楼)\s*(?:b1\b|负[一1][楼层]?|地下一[楼层]?|地下1[楼层]?|地下室)/g, '$1地下1层').replace(/([ab])栋/g, '$1楼').replace(/同济大厦\s*a\s*(?:楼|座|栋)?\s*(?=[一二三四五六七八九十\d])/g, '同济大厦 ').replace(/同济大学四平路校区|四平路校区/g, ' ').replace(/([a-z])\s*(?:座|栋|楼|区)\s*(?=[一二三四五六七八九十\d])/g, '$1')
        .replace(/([a-z])\s+(?=\d{3,4}|[楼座])/g, '$1')
        .replace(/(\d)\s+(?=[层楼])/g, '$1')
        .replace(/([a-z])座/g, '$1楼')
        .replace(/([一二三四五六七八九]?)十([一二三四五六七八九]?)(?=[楼层])/g, (m, a, b) => String((a ? zhFloor.indexOf(a) : 1) * 10 + (b ? zhFloor.indexOf(b) : 0))).replace(/([一二三四五六七八九十])(?=[楼层])/g, (c, cap, p, str) => /西南|西北|学$/.test(str.slice(Math.max(0, p - 2), p)) ? c : zhFloor.indexOf(c))
        .replace(/(\d{1,2})(?:楼|层|f)(?![a-z0-9])/g, (g, n, p, str) => /西南|西北|彰园|岭园|宿舍|学$/.test(str.slice(Math.max(0, p - 2), p)) ? n + '楼' : n + '层')
        .replace(/([a-z]?\d{3,4})(?:会议室|房间|室|教室|办公室|号房|号室)(?=\s|$)/g, '$1').trim();
}
let cache = new WeakMap();
function indices(b, e) {
    if (cache.has(e))
        return cache.get(e);
    let v;
    if (b === e) {
        v = [b.name, b.aka, b.py, b.desc, cats[b.c], zones[b.z], b.c === 'food' ? '餐饮食堂餐厅吃饭美食饭堂早餐早饭中饭晚饭午餐晚餐' : b.c === 'home' ? '住宿宿舍' : b.c === 'gate' ? '交通出入口' : b.c === 'lab' ? '实验室' : ''].map(norm);
    }
    else {
        let a = wing(e.f), f = floorNum(e.f), place = (a ? wingName(b, a) + ' ' + a + '座 ' : '') + (f ? floorName(e.f) + ' ' + f + 'F' : '');
        v = [e.n, e.t, e.who, e.ph, types[e.k], place, [e.py, e.cp].filter(Boolean).join(' '), e.d + (b.id === 'sem' && e.n ? ' A' + e.n : ''), e.k === 'M' ? '开会会场' : '', e.k === 'Q' ? '仪器设备' : '', a ? (' ' + a + (f < 0 ? '地下' + (-f) : (f || '')) + '层') : '', e.k === 'D' && e.hrs && parseInt(e.hrs.slice(0, 4), 10) < 901 ? '早饭早餐' : '', e.hrs ? hours(e) : '', e.ph || e.who ? (e.ph ? '联系电话电话号码' : '') + (e.who ? '联系人负责人' : '联络人') : '', e.k === 'T' ? '教师教授老师办公室师资人员' : e.k === 'G' ? '团队课题组研究室' : '', (e.groups || e.members || []).join(' '), (e.dept || '') + (e.k === 'G' ? groupAlias(e.t) : '')].map(norm);
    }
    cache.set(e, v);
    return v;
}
const known = new Set(all.flatMap(b => [norm(b.name), ...b.aka.split(' ').map(norm)]));
const buildingNames = uniq([...phraseKeys.map(norm), ...all.flatMap(b => [b.name, ...b.aka.split(' ')].map(n => norm(n)).filter(n => n.length >= 2 && !(n.match(/^[a-z]+$/)) && !['a楼', 'b楼', 'c楼', 'd楼'].includes(n)))]).sort((a, b) => b.length - a.length);
function words(q) {
    const whole = norm(q);
    if (whole && all.some(b => norm(b.name) === whole))
        return [whole];
    const list = prep(q).split(/[\s,，;；、]+/).map(norm).filter(Boolean);
    const tokens = [];
    for (let str of list) {
        str = specialTerms[str] || str;
        if (!known.has(str) && !specialTerms[str]) {
            let prefix = buildingNames.find(n => str.length > n.length && str.startsWith(n));
            if (prefix && (/^[a-z]?\d/.test(str.slice(prefix.length)) || prefix.length >= 3 || phraseKeys.includes(prefix)) && !['同济大学', '四平路'].includes(prefix)) {
                tokens.push(prefix);
                str = str.slice(prefix.length);
            }
        }
        str = specialTerms[str] || str;
        if (/^(?:实验室|仪器|实验设备|设备|办公室|会议室|院办|系办|教务)(?:的)?(?:负责人|联系方式|电话|联系人)$/.test(str)) {
            let [, subject, how] = str.match(/^(.*?)(?:的)?(负责人|联系方式|电话|联系人)$/);
            tokens.push(subject);
            str = how === '联系方式' ? '电话' : how;
        }
        let m = str.match(/^([a-z]?\d{3,4})(?:会议室|室|教室|办公室|号房|号)?$/);
        if (m)
            str = m[1];
        m = str.match(/^([a-z]?\d{1,2}层|[abcd]楼)(.+)$/);
        if (m)
            tokens.push(m[1], specialTerms[m[2]] || m[2]);
        else
            tokens.push(str);
    }
    return uniq(tokens.filter(Boolean));
}
function score(fields, tok, bld = false) {
    var _a, _b;
    if (!bld && /^[a-z]地下\d层$/.test(tok))
        return fields[10] === tok ? 164 : 0;
    if (!bld && /^\d{1,2}层$/.test(tok) && fields[5].includes('地下'))
        return 0;
    if (!bld && /^\d{1,2}层$/.test(tok))
        return fields[5].includes(tok) && !fields[5].match(new RegExp('\\d' + tok)) ? 142 : 0;
    if (!bld && /^[a-z]\d{1,2}层$/.test(tok))
        return fields[10] === tok ? 156 : 0;
    if (!bld && /^\d{3,4}$/.test(tok) && fields[0].replace(/^[a-z]/, '') === tok)
        return fields[0] === tok ? 193 : 162;
    if (!bld && /^[a-z]楼$/.test(tok) && fields[5].startsWith(tok))
        return 152;
    let best = 0;
    for (let i = 0; i < fields.length; i++) {
        const q = fields[i];
        if (!q)
            continue;
        const priority = bld ? [191, 102, 69, 49, 45, 38, 36] : [187, 155, 105, 112, 70, 82, 76, 48, 31, 31, 66, 48, 42, 40, 46, 56, 60];
        if (q === tok)
            best = Math.max(best, priority[i] + 42);
        else if (q.includes(tok)) {
            if (!bld && i === 0 && /^\d{3,4}$/.test(tok) && /\d{4}/.test(q) && q.length > tok.length)
                continue;
            best = Math.max(best, priority[i] + (q.startsWith(tok) ? 6 : 0));
        }
        else if ((_b = (_a = synonyms[tok]) === null || _a === void 0 ? void 0 : _a.some) === null || _b === void 0 ? void 0 : _b.call(_a, n => q.includes(n)))
            best = Math.max(best, Math.floor(priority[i] * .69));
    }
    return best;
}
function categoryMatches(b, c, rr) {
    if (!c)
        return true;
    if (c === 'sport')
        return b.c === 'sport' || b.c === 'place';
    if (c === 'food')
        return b.c === 'food' || rr.some(e => e.k === 'D');
    return b.c === c || c === 'lab' && rr.some(q => ['L', 'Q'].includes(q.k)) || c === 'study' && rr.some(q => q.k === 'S') || c === 'ed' && b.c === 'lab' && b.desc.includes('学院');
}
const staffRecords = all.flatMap(b => b.r.filter(r => r.k === 'T').map(r => ({ r, b }))).concat(db.people.map(r => ({ r, b: null })));
const staffNames = new Set(staffRecords.map(v => norm(v.r.t)));
function groupAlias(n) { return n.replace(/(?:副教授|教授|老师|研究员)(?=课题组)/g, '').replace(/^([A-Z]\d|CF)\s+/, ''); }
const groupNames = new Set(all.flatMap(b => b.r.filter(r => r.k === 'G').flatMap(r => [norm(r.t), norm(groupAlias(r.t))])));
const campusWords = [['sp', '四平路校区|四平校区|四平路|四平|本部'], ['jd', '嘉定校区|嘉定'], ['hx', '沪西校区|沪西'], ['hb', '沪北校区|沪北'], ['lg', '临港基地|临港校区|临港'], ['zj', '张江基地|张江校区|张江']];
function parseScope(q, filter = '') {
    let clean = q.trim().replace(/^(?:请问|我想找|帮我找|查一下|查询|帮我查)(?:一下)?\s*/, '').replace(/^同济大学(?=.)/, '').replace(/(?:的)?(?:楼层(?:分布|信息|介绍|目录|表)?|平面图|各层分布|每层都有什么|各层都有什么|里面有什么|里面有哪些(?:部门|单位)?)\s*[?？。!！]*$/, '').replace(/(?:教授|老师)(?:的)?课题组/, '课题组').replace(/(?:有哪[些几](?:台|种)?|都有什么)(?=仪器|设备|实验室|课题组|办公室)/, '').replace(/[?？。!！]+$/, '').trim();
    let site = filter;
    for (const [s, words] of campusWords) {
        let re = new RegExp('^(?:' + words + ')(?:的|校区)?[ ·，,]*', 'i');
        if (re.test(clean) && !/四平路\d|四平路正门|四平路站/.test(clean)) {
            site = s;
            clean = clean.replace(re, '');
            break;
        }
    }
    const stem = clean.replace(/(?:的)?(?:教授|老师|副教授|教师)?(?:的)?(?:办公地点|办公室|电话|房间号|在哪(?:儿|里)?|几楼|地址|怎么找|办公地址|联系方式|在哪个办公室|在哪个房间|办公位置|的办公室在哪[里儿]?|办公室在哪里|的办公室在哪里|办公室在哪)[?？。!！ ]*$/, '').replace(/^(?:查找|找|查询|查|搜索)/, '').replace(/(?:老师|副教授|教授|研究员|的)$/, '').trim();
    if (stem && (staffNames.has(norm(stem)) || groupNames.has(norm(stem)) || /^[a-z]+$/i.test(stem)))
        clean = stem;
    clean = clean.replace(/(楼|馆|室|校区|学院)的(?=教务|电话|会议室|院办|办事|团委|领导|教师|仪器|实验室)/g, '$1').replace(/(实验室|仪器|设备)(?:有哪些|有什么|怎么预约|都有什么)$/, '$1');
    clean = clean.replace(/([\u3400-\u9fff]{2,4})老师(?:的)?办公室/g, '$1').replace(/(课题组|研究室)(?:在哪[儿里]?|有什么人|有哪些人|成员|办公室|在哪里|联系人)$/, '$1');
    return { q: clean, site };
}
function assistWords(q) {
    if (!q)
        return [];
    let exact = norm(q);
    if (staffNames.has(exact) || groupNames.has(exact))
        return [exact];
    return words(q);
}
function find(q, opts = {}) {
    var _a;
    const z = parseScope(q, opts.site || ''), tokens = assistWords(z.q), res = [], time = timeCN();
    for (const b of all) {
        if (z.site && b.site !== z.site || opts.zone && b.z !== opts.zone)
            continue;
        const rr = records(b);
        if (opts.details && !rr.length || !categoryMatches(b, opts.cat, rr))
            continue;
        const fields = indices(b, b);
        const bs = tokens.map(t => (/^[ab]楼$/.test(t) && tokens.length >= 2 && b.id === 'civil') ? 0 : score(fields, t, true));
        let baseline = bs.reduce((a, c) => a + c, 0);
        let full = bs.every(Boolean) && !opts.kind && !opts.serve && !opts.entries;
        let hits = [];
        if (tokens.length || opts.kind || opts.serve || opts.entries) {
            for (const e of rr) {
                if (opts.kind && e.k !== opts.kind || opts.serve && !isServing(e, time) || opts.contact && !e.who && !e.ph)
                    continue;
                const ef = indices(b, e);
                const es = tokens.map(t => score(ef, t)), total = es.map((s, i) => Math.max(s, bs[i]));
                if (total.some(v => !v))
                    continue;
                if (full && es.every((s, i) => s <= bs[i]) && !(b.c === 'food' && es.some(s => s) && !tokens.some(t => t === fields[0])))
                    continue;
                hits.push({ r: e, score: total.reduce((a, c) => a + c, 0) + (e.k === 'T' && tokens.includes(ef[1]) ? 154 : 0) + (e.k === 'G' && (tokens.includes(ef[1]) || tokens.includes(norm(groupAlias(e.t)))) ? 180 : 0) + (e.tag === '历史' ? -15 : 0) + (e.k === 'F' ? -4 : 0) + (e.tag === '线索' ? -17 : 0) + (e.t.includes('机关表地址') ? -48 : 0) });
            }
        }
        if (!full && !hits.length)
            continue;
        hits.sort((a, b) => b.score - a.score || rankRoom(a.r, b.r));
        let best = ((_a = hits[0]) === null || _a === void 0 ? void 0 : _a.score) || 0;
        res.push({ b, hits: hits.map(h => h.r), score: Math.max(best, baseline) + (full ? 6 : 0) + (b.site === state.site ? 1 : 0) - (b.offmap ? 3 : 0) + (b.c === 'food' && b.site === state.site && ['吃饭', '餐饮', '食堂', '饭堂', '餐厅', '早餐', '早饭', '就餐'].includes(tokens[0]) ? 160 : 0) + (b.id === 'life' && ['生命大楼', '生命科学大楼', '生命科学楼', '生科院'].includes(tokens[0]) ? 90 : 0) + (b.id === 'gate1' && ['正门', '四平路正门'].includes(tokens[0]) ? 150 : 0) + (b.id === 'civil' && tokens.includes('土木工程学院') ? 52 : 0) + (tokens[0] === '宿舍' && b.c === 'home' ? 125 : 0) + (tokens[0] === '宿舍' && b.id === 'dormsw3' ? 260 : 0) + (tokens[0] === '浴室维保' && b.id === 'xi' ? 95 : 0), direct: full && baseline >= best });
    }
    return res.sort((a, b) => b.score - a.score || a.b.p - b.b.p || sortName(a.b.name, b.b.name));
}
function currentResults() {
    if (state.nav === 'fav') {
        const list = state.favMode === 'notes' ? uniq(stored.entries.map(e => e.b)) : stored.favorites;
        const ranked = find(state.q).filter(v => list.includes(v.b.id));
        if (!state.q)
            ranked.sort((a, b) => list.indexOf(a.b.id) - list.indexOf(b.b.id));
        return ranked;
    }
    return find(state.q, { site: state.scope === '*' ? '' : state.scope || (!state.q && !state.zone ? state.site : ''), cat: state.cat, serve: state.openNow, zone: state.zone, kind: state.filter });
}
function startTab() { return state.nav === 'explore' && !state.building && !state.q && !state.cat && !state.zone && !state.filter; }
function download(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}
let notification;
function toast(t) {
    const n = by('toast');
    n.textContent = t;
    n.classList.add('visible');
    clearTimeout(notification);
    notification = setTimeout(() => n.classList.remove('visible'), 2900);
}
async function copy(t) {
    try {
        await navigator.clipboard.writeText(t);
        toast('已复制到剪贴板');
    }
    catch (_a) {
        const tmp = document.createElement('textarea');
        tmp.value = t;
        tmp.style.position = 'fixed';
        tmp.style.top = '-900px';
        document.body.append(tmp);
        tmp.select();
        const ok = document.execCommand('copy');
        tmp.remove();
        if (ok)
            toast('已复制到剪贴板');
        else
            modal('复制地点', `<textarea readonly>${esc(t)}</textarea>`);
    }
}
// Compact vector vignettes, not reference photographs.
function drawing(id) {
    const kind = ({ civil: 'tower', lib: 'library', xue: 'dining', service: 'service', ruian: 'ruian', track: 'sports', lake: 'lake', aud: 'hall', gate1: 'gate', zhong: 'high', xi: 'dining', chem: 'lab', south: 'south', yan: 'ruian', bridge: 'lab', life: 'high', windh: 'lab', ocean: 'service', jd_ningyuan: 'tower', jd_jishi: 'ruian', jd_lib: 'high', jd_tongda: 'lab', jd_zhixin: 'ruian', jd_kaiwu: 'tower', jd_quake: 'hall', jd_chun: 'dining', jd_qiu: 'dining', jd_gym: 'sports', jd_fu: 'service', jd_decai: 'tower', jd_south: 'gate', jd_lake: 'lake', hx_lib: 'library', hx_cant: 'dining', hx_two: 'ruian', hx_three: 'tower', hx_four: 'service', hx_zhu: 'lab', hx_office: 'service', hx_energy: 'tower', hb_lib: 'library', hb_food: 'dining', hb_tai: 'ruian', hb_ji: 'tower', hb_hui: 'lab', hb_field: 'sports', lg_lab: 'lab', lg_data: 'service', lg_live: 'tower', lg_main: 'gate', zj_wen: 'high', zj_guang: 'tower', zj_bo: 'lab', zj_jian: 'ruian', zj_north: 'gate', zj_east: 'gate', zj_srias: 'high', zj_dining: 'dining', lg_dining: 'dining' })[id];
    if (!kind)
        return badge(get(id), 22);
    const colors = { tower: ['#c8e5f4', '#95c5e3', '#d5ae89'], library: ['#c7e6f6', '#96cae5', '#c99d78'], dining: ['#feeac6', '#9fc9db', '#ce9367'], service: ['#c0e4f5', '#87b8d4', '#538eaa'], ruian: ['#c6e5ee', '#b4d5e9', '#af8869'], sports: ['#d1e9f7', '#90c6e4', '#e1876b'], lake: ['#fce8c0', '#c9e1ed', '#91bf72'], hall: ['#b7e2fa', '#aad3e9', '#bc7258'], gate: ['#b5dbed', '#deeced', '#b07d64'], high: ['#a7cee5', '#ddeff7', '#447297'], lab: ['#dee4f6', '#bac2e8', '#999bb2'], south: ['#deeeed', '#bbd8e8', '#aa886b'] };
    const [sky, back, face] = colors[kind];
    let body = '', front = '';
    const box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    function row(x, y, n, step, w, h, c) { return Array.from({ length: n }, (_, i) => box(x + step * i, y, w, h, c)).join(''); }
    function rows(x, y, n, step, w, h, m, dy, c) { return Array.from({ length: m }, (_, i) => row(x, y + dy * i, n, step, w, h, c)).join(''); }
    function tree(x, y, k = 1, a = '#307e6c', b = '#62a078') { return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-1 1L0-18 1 1" fill="#75573b"/><path d="M-1-5Q-11-6-7-16Q-3-27 2-24Q10-19 7-10Q6-5-1-5" fill="${a}"/><path d="M-2-11Q-10-12-5-21L-2-25Q4-29 4-19Q4-12-2-11Z" fill="${b}"/></g>`; }
    if (kind === 'tower') {
        body = box(10, 27, 76, 33, '#d3a37e') + rows(12, 30, 14, 5, 3.6, 2.8, 5, 5.4, '#6c8490') + box(24, 14, 47, 44, '#f2dcc0') + box(24, 14, 47, 2.5, '#a56851') + rows(27, 19, 8, 5.3, 3.6, 3.2, 6, 5.8, '#476d83') + box(28, 47, 31, 15, '#6b8797') + box(25, 45, 37, 2, '#fff4e4') + row(27, 47, 6, 6.3, 1.6, 15, '#f6e4cd') + `<path d="M61 23Q73 18 83 24V55L61 57Z" fill="#d19b77"/>`;
        for (let i = 0; i < 5; i++)
            body += `<path d="M62 ${25 + i * 6}q10-5 20 0v3q-10-5-20 0Z" fill="#4d7988"/>`;
    }
    else if (kind === 'library') {
        body = box(17, 23, 62, 37, '#fdf0d8') + box(10, 32, 76, 25, '#d7c7af') + rows(11, 35, 15, 5, 3, 3, 4, 5, '#5c7781') + box(26, 20, 45, 38, '#a36f51') + box(28, 20, 41, 38, '#e5c6a1') + box(23, 17, 50, 4, '#fff6df') + box(31, 24, 35, 32, '#416478') + row(31, 23, 7, 5.5, 2, 35, '#fcead4') + box(29, 44, 39, 2.5, '#fff6e3') + box(28, 57, 42, 2, '#cebaa4') + box(26, 59, 46, 2, '#f1e1cc');
    }
    else if (kind === 'dining') {
        body = box(12, 30, 74, 30, '#b36443') + box(16, 23, 64, 7, '#fff4d9') + rows(16, 33, 11, 6, 4.5, 5.5, 3, 8, '#405d66') + box(10, 30, 78, 2, '#c99663') + box(11, 40, 75, 2.3, '#fff3da') + box(8, 48, 80, 2.7, '#efb564') + row(12, 49, 8, 10, 2, 11, '#fee6c7') + box(33, 27, 29, 10, '#f5d196') + row(37, 30, 5, 4.6, 2, 4, '#9a5237');
    }
    else if (kind === 'lake') {
        body = box(0, 42, 96, 22, '#65b5c5') + box(0, 45, 96, 2, '#a8d8d9') + tree(20, 45, 1.45) + tree(29, 43, 1.2, '#619a68', '#92b840') + tree(14, 41, 1.7) + tree(63, 43, 1.15) + tree(70, 41, 1.3, '#659e6a', '#9abf68') + tree(83, 43, 1.47) + `<path d="M17 45Q48 23 76 45V48H63Q48 34 31 48H17Z" fill="#fbedd2"/><path d="M17 42Q48 21 76 42" fill="none" stroke="#936e50" stroke-width="1.3"/><path d="M19 53h22m3 5h29m-28-9h11" stroke="#c3ecde" stroke-width="1.5"/>`;
    }
    else if (kind === 'sports') {
        body = box(1, 30, 94, 11, '#d7cbbc') + row(2, 31, 11, 9, 6, 5, '#a3b9cb') + box(0, 38, 96, 26, '#62ad74') + `<path d="M0 59Q33 30 96 39V43Q36 39 20 64H0Z" fill="#be6153"/><path d="M0 50Q48 24 96 39M8 64Q23 36 96 41M28 64Q47 44 96 46M69 44L80 64M53 49L68 64M36 33V15m-5 0h11m36 18V18m-6 0h11" fill="none" stroke="#fff8ec" stroke-width="1.3"/>`;
    }
    else if (kind === 'hall') {
        body = box(12, 28, 72, 32, '#b56750') + box(24, 24, 48, 36, '#cd7555') + `<path d="M8 30L28 19H67L89 30Z" fill="#9b4b3d"/><path d="M21 29L48 15L74 29Z" fill="#f0d6b0"/><path d="M27 28L48 18L68 28Z" fill="#b66a4e"/>` + box(27, 31, 42, 25, '#634d4a') + row(25, 29, 8, 6.2, 3, 30, '#f6e6d0') + box(21, 28, 54, 3, '#fdf2e2') + box(22, 58, 51, 3, '#ded0c2');
    }
    else if (kind === 'gate') {
        body = tree(24, 56, 1.6) + tree(76, 56, 1.75) + tree(57, 56, .9) + box(0, 53, 96, 5, '#a8795a') + box(17, 24, 64, 6, '#f6e7cb') + box(19, 29, 7, 32, '#e8d9c0') + box(71, 29, 7, 32, '#e8d9c0') + box(15, 22, 68, 3, '#c77c55') + row(34, 25, 4, 8, 4, 3, '#674930') + box(30, 53, 36, 7, '#eee2cf');
    }
    else {
        const high = kind === 'high' || kind === 'ruian';
        body = box(12, 31, 72, 27, face) + rows(14, 34, 11, 6.3, 4.5, 4.5, 3, 7, '#375c72') + box(27, high ? 9 : 20, 42, 50, '#ffedd4') + box(30, high ? 12 : 23, 36, 47, '#93bbce') + rows(31, high ? 13 : 24, 7, 5, 3.6, 3.5, high ? 8 : 6, 5.5, '#346687') + box(24, high ? 8 : 19, 48, 3, '#fff9ea') + box(26, 49, 46, 2.5, face) + box(30, 52, 36, 8, '#496474') + row(30, 52, 6, 7, 1.5, 9, '#f6e9d7');
    }
    if (kind !== 'sports')
        front = tree(5, 63, 1.52) + tree(13, 64, 1.13, '#2f7359', '#87ae6b') + tree(90, 64, 1.6, '#317367', '#55957d') + tree(80, 65, .82, '#428869', '#93be66');
    return `<svg class="thumb" viewBox="0 0 96 64" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${box(0, 0, 96, 64, sky)}<circle cx="73" cy="13" r="7" fill="#fff6d5"/><path d="M0 34L24 26L42 35L63 24L96 29V52H0Z" fill="${back}"/><path d="M6 17h18M17 14h11M59 8h6" stroke="white" stroke-width="1.7" opacity=".78" stroke-linecap="round"/>${box(0, 53, 96, 11, '#d5c6b4')}${body}${front}</svg>`;
}
const viewport = by('viewport'), svg = by('base'), raster = $('#raster img'), pins = by('pins'), focusmarker = by('focusmarker'), map = by('map'), tip = by('tip'), streets = by('streets');
const view = { x: 0, y: 0, s: .55, w: 0, h: 0, auto: 'm', dirty: true, site: 'sp', layer: 'draw' };
let areas = {}, sorted = [], bounds = [], feet = new Map(), roadNodes = [], geomScale = 1;
const labelNodes = new Map(), pad = 6;
const compactName = { gate1: '四平路正门', gate50: '赤峰路50号门', eastfood: '东苑食堂', xue: '学苑食堂', bei: '北苑食堂', xi: '西苑食堂', san: '三好坞餐厅', life: '生科大楼', zhong: '衷和楼', envres: '国家工程中心', epc: '工程实践中心', water: '水利港口试验室', sipingA: '东区 A 楼', press2: '沿街楼', sem: '同济大厦 A 楼', tjad: '建筑设计研究院', southstruct: '建筑结构试验楼', caupc: '城规 C 楼', caupd: '城规 D 楼', is: '南区二教 · 国交院', south2: '南区三教 · 艺传', museum: '同济博物馆', hospital: '校医院', metro: '同济大学站', wind: '风工程实验室' };
Object.assign(compactName, { life: '生命大楼 · 医学楼', sipingA: '东区 A 楼 · 生命科学', sp_parcel: '北区菜鸟驿站', sp_space: '空间信息中心', jd_disaster: '多灾害防控工程馆', jd_rail: '轨道交通试验中心', jd_ningyuan: '宁远馆', jd_lib: '嘉定图书馆', jd_gym: '同济体育中心', jd_smart: '网联汽车基地', jd_bus: '校车站', jd_rail2: '磁浮配套区', hx_lib: '沪西图书馆', hx_westlab: '装配化研究中心', hx_optics: '精密光学中心', hb_lib: '沪北图书馆', hb_food: '同苑食堂', lg_main: '海洋七路入口' });
let lastFocus = '', highlightSet = null, previousHover = '', frameID;
const pinName = b => compactName[b.id] || b.name.replace(/（.+楼）$/, '');
const limiter = (v, a, b) => Math.max(a, Math.min(b, v));
for (const b of drawn)
    b.mapxy = [b.x, b.y];
function makeLabels() {
    const frag = document.createDocumentFragment();
    for (const b of drawn) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.act = 'place';
        btn.dataset.id = b.id;
        btn.setAttribute('aria-label', b.name + '，' + whereLabel(b) + '，' + cats[b.c]);
        btn.setAttribute('tabindex', '-1');
        btn.style.setProperty('--hue', hues[b.c][0]);
        btn.className = 'label';
        btn.hidden = true;
        btn.innerHTML = `<span class="mark">${icon(sym(b), 15)}</span><span class="tag">${esc(pinName(b))}</span>`;
        labelNodes.set(b.id, btn);
        frag.append(btn);
    }
    pins.append(frag);
    by('legend').innerHTML = '<strong>地点分类</strong>' + Object.keys(cats).map(c => button('lcat', icon(c, 16) + cats[c], '', hue(c) + ' data-c="' + c + '"')).join('') + '<small>点击轮廓或名称看详情。浅色建筑为周边底图。楼宇边界、合楼分区及出入口仅供参考。</small>' + button('dataInfo', '底图与精度' + icon('right', 14), 'more');
    loadSite('sp', true);
}
function siteMenu() {
    const main = siteList.map(s => button('site', `<span>${esc(sites[s].name)}</span><small>${sitePoints[s].length} 处</small>`, 'siteOpt' + (s === state.site ? ' chosen' : ''), 'data-id="' + s + '"')).join('');
    const places = Object.keys(areas).map(k => button('area', areas[k][0] + icon('check', 15), '', 'data-area="' + k + '"')).join('');
    by('arealist').innerHTML = `<strong>切换校区</strong><div class="siteGrid">${main}</div><strong>${esc(sites[state.site].name)} · 地图范围</strong><div class="areaGrid">${places}</div><div class="mapMemo">${esc(sites[state.site].address)}<br>${esc(sites[state.site].note)}</div>`;
}
function loadSite(site, force = false) {
    if (!sites[site] || !force && site === state.site && view.layer === state.layer)
        return;
    const real = state.layer === 'real' && isLocal;
    for (const btn of labelNodes.values())
        btn.hidden = true;
    state.site = site;
    view.site = site;
    view.layer = state.layer;
    view.auto = 'm';
    state.district = 'm';
    const meta = sites[site], [mw, mh] = meta.dimensions;
    areas = real ? meta.photoAreas : meta.areas;
    bounds = real ? [0, 0, mw, mh] : meta.bounds;
    geomScale = meta.scale;
    if (real) {
        raster.width = mw;
        raster.height = mh;
        raster.alt = meta.name + ' · 同济大学官网平面图';
        if (raster.dataset.site !== site) {
            raster.src = 'data:image/jpeg;base64,' + photos[site];
            raster.dataset.site = site;
        }
    }
    map.classList.toggle('real', real);
    svg.innerHTML = real ? geoArt[site].real : geoArt[site].art;
    feet = new Map($$('#base .foot').map(el => [el.dataset.b, el]));
    sorted = sitePoints[site].slice().sort((a, b) => a.p - b.p);
    for (const b of sorted) {
        const pair = real ? b.photo : b.mapxy;
        b.x = pair[0];
        b.y = pair[1];
    }
    streets.innerHTML = '';
    roadNodes = [];
    if (!real)
        for (const [label, x, y, degs, rank] of meta.roads) {
            const tag = document.createElement('span');
            tag.textContent = label;
            tag.className = 'roadLbl r' + rank;
            tag.hidden = true;
            streets.append(tag);
            roadNodes.push({ label, x, y, degs, rank, tag });
        }
    by('attrib').textContent = (real ? '原图 © 同济大学 · ' : site === 'zj' ? '校图示意 · ' : '') + '作者 hehehegfd';
    by('attrib').dataset.time = ' · 更新 ' + db.updatedAt.slice(0, 16).replace('T', ' ');
    by('attrib').title = by('attrib').textContent + by('attrib').dataset.time + '（北京时间） · 查看数据来源';
    by('attrib').setAttribute('aria-label', by('attrib').title);
    by('osmCredit').hidden = real || site === 'zj';
    by('measure').hidden = real || site === 'zj';
    by('map').setAttribute('aria-label', meta.name + '互动地图');
    siteMenu();
    hoverAt(null);
    lastFocus = '';
    tip.hidden = true;
    focusmarker.innerHTML = '';
}
function changeSite(s) {
    if (!sites[s])
        return;
    if (dlg.open)
        dlg.close();
    loadSite(s, true);
    state.scope = '';
    headPage();
    syncLocation();
}
function viewRead() {
    view.w = viewport.clientWidth;
    view.h = viewport.clientHeight;
}
function minZoom() { const [l, t, r, b] = bounds; return Math.max(.005, Math.min((view.w - 12) / (r - l), (view.h - 16) / (b - t)) * .9); }
function bounded() {
    view.s = limiter(view.s, minZoom(), 6.5);
    const [a, b, c, d] = bounds, dx = Math.min((c - a) * .25, view.w * .17 / view.s), dy = Math.min((d - b) * .25, view.h * .17 / view.s);
    view.x = limiter(view.x, a + dx, c - dx);
    view.y = limiter(view.y, b + dy, d - dy);
}
function xy(x, y) { return [(x - view.x) * view.s + view.w / 2, (y - view.y) * view.s + view.h / 2]; }
function inverse(x, y) { return [view.x + (x - view.w / 2) / view.s, view.y + (y - view.h / 2) / view.s]; }
function centerToBox(x0, y0, x1, y1, margin = 0, maxZoom = 4) {
    viewRead();
    const mob = mobile(), axisX = mob ? 13 : 35, top = mob ? 49 : 69, bot = mob ? 14 : 32;
    let w = Math.max(30, view.w - axisX * 2), h = Math.max(30, view.h - top - bot);
    view.s = Math.min(w / (x1 - x0 + margin * 2), h / (y1 - y0 + margin * 2), maxZoom);
    view.x = (x0 + x1) * .5;
    view.y = (y0 + y1) * .5 - (top - bot) / 2 / view.s;
    bounded();
    paint();
}
function fitArea(which = 'm') {
    if (!areas[which])
        which = 'm';
    view.auto = which;
    state.district = which;
    viewRead();
    if (view.w <= 0 || view.h <= 0)
        return;
    const [, x0, y0, x1, y1] = areas[which];
    if (which === 'all' && state.layer === 'real')
        centerToBox(0, 0, ...sites[state.site].dimensions);
    else {
        centerToBox(x0, y0, x1, y1);
        if (mobile() && which === 'm' && state.layer !== 'real' && view.h > view.w * .82 && ['sp', 'jd', 'hx'].includes(state.site)) {
            view.s *= Math.min(1.23, view.h / view.w * 1.13);
            if (state.site === 'sp')
                view.x += 7;
            bounded();
            paint();
        }
    }
}
function toB(b, keep = false) {
    if (!b)
        return;
    if (b.site !== state.site)
        loadSite(b.site);
    if (b.offmap) {
        fitArea();
        return;
    }
    viewRead();
    view.auto = '';
    state.district = b.z;
    const f = Math.min(view.w / 520, view.h / 385);
    view.s = limiter(keep ? Math.max(view.s, f * .85) : f, .62, 2.6);
    view.x = b.x;
    view.y = b.y - (mobile() ? (view.h < 148 ? 8 : 20) : 27) / view.s;
    bounded();
    paint();
}
function fitHits(res) {
    var _a, _b;
    if (!res.length)
        return;
    let first = res[0].b;
    const selected = res.filter(r => r.b.site === state.site && !r.b.offmap);
    if (!selected.length || state.q && first.site !== state.site && res[0].score > (((_a = selected[0]) === null || _a === void 0 ? void 0 : _a.score) || 0) + 6) {
        if (first.site !== state.site) {
            loadSite(first.site);
            refreshMarks(res);
        }
    }
    res = res.filter(r => r.b.site === state.site && !r.b.offmap);
    if (!res.length) {
        fitArea();
        return;
    }
    if (res.length === 1 || !state.around && ((_b = res[0]) === null || _b === void 0 ? void 0 : _b.b) && norm(res[0].b.name) === norm(parseScope(state.q).q)) {
        toB(res[0].b);
        return;
    }
    view.auto = '';
    const bx = res.map(i => i.b.x), byy = res.map(i => i.b.y);
    const regions = uniq(res.map(i => i.b.z));
    state.district = regions.length === 1 ? regions[0] : 'all';
    centerToBox(Math.min(...bx), Math.min(...byy), Math.max(...bx), Math.max(...byy), Math.max(60, ...[Math.max(...bx) - Math.min(...bx), Math.max(...byy) - Math.min(...byy)].map(k => k * .07)), 1.55);
}
function zoomAt(x, y, factor) {
    view.auto = '';
    let [u, v] = inverse(x, y);
    view.s = limiter(view.s * factor, Math.max(.032, minZoom()), 5.5);
    view.x = u - (x - view.w / 2) / view.s;
    view.y = v - (y - view.h / 2) / view.s;
    bounded();
    requestPaint();
}
function updateDistrict() {
    const z = state.district, sub = !['all', 'm'].includes(z) && areas[z] ? areas[z][0] : '';
    by('where').textContent = sub ? siteShort(state.site) + ' · ' + sub : sites[state.site].name;
    $$('#arealist [data-area]').forEach(el => el.classList.toggle('chosen', el.dataset.area === z));
}
function drawRoads(occupied, w, h, s, mob) {
    const used = [];
    if (state.layer === 'real')
        return;
    for (const r of roadNodes) {
        const [x, y] = xy(r.x, r.y), rad = r.degs * Math.PI / 180;
        const fs = mob ? 10 : r.rank === 0 ? 12 : 11, a = (textWidth(r.label, fs) + r.label.length * 2) * .52, c = Math.abs(Math.cos(rad)), d = Math.abs(Math.sin(rad));
        const dw = c * a + 8 * d, dh = d * a + 8 * c;
        const box = [x - dw - 2, y - dh - 2, x + dw + 2, y + dh + 2];
        let hide = s < (r.rank === 0 ? .105 : r.rank === 1 ? .28 : .48) || box[0] < 1 || box[2] > w - 1 || box[1] < 7 || box[3] > h - 15 ||
            used.some(k => k[0] === r.label && Math.hypot(k[1] - x, k[2] - y) < (mob ? 190 : 300)) ||
            occupied.some(v => v[0] < box[2] && v[1] < box[3] && v[2] > box[0] && v[3] > box[1]);
        r.tag.hidden = hide;
        if (hide)
            continue;
        r.tag.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%) rotate(${r.degs}deg)`;
        occupied.push(box);
        used.push([r.label, x, y]);
    }
    const meter = by('measure'), ruler = geomScale * s, step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(n => n * ruler <= (mob ? 57 : 86)).pop() || 1;
    if (!meter.hidden) {
        meter.textContent = step + ' m';
        meter.style.width = Math.round(step * ruler) + 'px';
    }
}
function refreshMarks(res) {
    highlightSet = res ? new Set(res.map(v => v.b.id)) : null;
    for (const [id, el] of feet) {
        el.classList.toggle('hit', !!(highlightSet === null || highlightSet === void 0 ? void 0 : highlightSet.has(id)));
        el.classList.toggle('selected', state.building === id);
    }
    const b = get(state.building);
    if (b && !b.offmap && b.id !== lastFocus) {
        focusmarker.innerHTML = button('recenter', `<span class="bubble">${icon(sym(b), 18)}${esc(b.name)}</span><span class="needle"></span>`, '', 'aria-label="重新居中 ' + esc(b.name) + '"');
    }
    else if (!b || b.offmap)
        focusmarker.replaceChildren();
    lastFocus = state.building || '';
    paint();
}
const widthCache = new Map(), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
function textWidth(s, font) {
    const k = s + font;
    if (widthCache.has(k))
        return widthCache.get(k);
    ctx.font = '600 ' + font + 'px "Microsoft YaHei","PingFang SC",sans-serif';
    const w = Math.ceil(ctx.measureText(s).width);
    widthCache.set(k, w);
    return w;
}
// During a gesture keep roads, labels and footprints on the same compositor layer.
// The SVG extends beyond the viewport so an ordinary pan needs no viewBox updates.
const mapPlane = by('mapPlane');
let painted = null;
function movePlane() {
    const a = painted;
    if (!a || a.w !== view.w || a.h !== view.h || a.site !== view.site || a.layer !== view.layer)
        return false;
    const k = view.s / a.s, dx = (a.x - view.x) * view.s, dy = (a.y - view.y) * view.s;
    if (k < .84 || k > 1.18 || Math.abs(dx) + Math.max(0, 1 - k) * a.w / 2 > a.pad * k - 2 ||
        Math.abs(dy) + Math.max(0, 1 - k) * a.h / 2 > a.pad * k - 2)
        return false;
    const x = dx + (1 - k) * a.w / 2, y = dy + (1 - k) * a.h / 2;
    mapPlane.style.transform = `translate3d(${x}px,${y}px,0) scale(${k})`;
    return true;
}
function paint() {
    if (!view.w || !view.h)
        return;
    const { x, y, s, w, h } = view, real = state.layer === 'real', mob = mobile();
    const pad = Math.max(64, Math.min(132, Math.ceil(Math.min(w, h) * .28)));
    if (!painted || painted.pad !== pad) {
        svg.style.left = svg.style.top = -pad + 'px';
        svg.style.width = svg.style.height = `calc(100% + ${pad * 2}px)`;
    }
    painted = { x, y, s, w, h, pad, site: view.site, layer: view.layer };
    mapPlane.style.transform = '';
    svg.setAttribute('viewBox', [x - (w / 2 + pad) / s, y - (h / 2 + pad) / s, (w + 2 * pad) / s, (h + 2 * pad) / s].join(' '));
    if (real)
        raster.style.transform = `translate(${w / 2 - x * s}px,${h / 2 - y * s}px) scale(${s})`;
    updateDistrict();
    const occupied = [[0, 0, mob ? 135 : 190, mob ? 50 : 72], [w - (mob ? 155 : 216), 0, w, mob ? 50 : 72], [w - (mob ? 49 : 70), h - (mob ? 193 : 256), w, h], [0, h - (mob ? 62 : 78), mob ? 132 : 222, h], [w - (mob ? 204 : 239), h - (mob ? 35 : 20), w, h]];
    let active = get(state.building);
    if (active && !active.offmap) {
        let [a, b] = xy(active.x, active.y);
        focusmarker.style.transform = `translate(${Math.round(a)}px,${Math.round(b)}px)`;
        const l = textWidth(active.name, 15) / 2 + 25;
        const shift = limiter(limiter(a, l + 9, w - l - 9) - a, -l + 17, l - 17);
        focusmarker.style.setProperty('--shift', shift + 'px');
        occupied.push([a + shift - l - 10, b - 74, a + shift + l + 10, b + 19]);
    }
    const threshold = s < .135 ? 1 : s < .232 ? 2 : s < .31 ? 3 : s < .43 ? 4 : s < .55 ? 5 : s < .7 ? 6 : s < .89 ? 7 : 9;
    for (const b of sorted) {
        const btn = labelNodes.get(b.id);
        const matched = !!(highlightSet === null || highlightSet === void 0 ? void 0 : highlightSet.has(b.id));
        if ((real || highlightSet && highlightSet.size) && !matched || b.id === state.building || (!matched && b.p > threshold)) {
            btn.hidden = true;
            continue;
        }
        const [cx, cy] = xy(b.x, b.y), short = pinName(b);
        if (cx < -8 || cy < -8 || cx > w + 8 || cy > h + 8) {
            btn.hidden = true;
            continue;
        }
        const major = matched || b.p <= 2 || s >= 1.1;
        const mid = major || b.p <= 3 || s >= .73;
        const font = mob ? (major ? 12 : 11) : (major ? 13 : 12);
        const z = major ? (mob ? 21 : 23) : mid ? 18 : 9;
        const tw = textWidth(short, font) + (matched ? 15 : 1), th = font + 5;
        const gap = major ? 4 : 3;
        const lower = [cx - tw / 2, cy + z / 2 + gap, cx + tw / 2, cy + z / 2 + gap + th, 'bottom'];
        const upper = [cx - tw / 2, cy - z / 2 - gap - th, cx + tw / 2, cy - z / 2 - gap, 'top'];
        const after = [cx + z / 2 + gap, cy - th / 2, cx + z / 2 + gap + tw, cy + th / 2, 'after'];
        const before = [cx - z / 2 - gap - tw, cy - th / 2, cx - z / 2 - gap, cy + th / 2, 'before'];
        const dot = [cx - z / 2, cy - z / 2, cx + z / 2, cy + z / 2, 'dot'];
        let options = real ? [dot] : major ? [lower, after, upper, before] : [after, before, lower, upper];
        if (!real && (matched || b.p <= 3 && s > .26 || s > 1.2))
            options.push(dot);
        let result = null;
        for (const o of options) {
            let box = [Math.min(dot[0], o[0]) - 4, Math.min(dot[1], o[1]) - 3, Math.max(dot[2], o[2]) + 4, Math.max(dot[3], o[3]) + 3];
            if (box[0] < 1 || box[2] > w - 1 || box[1] < 1 || box[3] > h - 9)
                continue;
            if (occupied.some(v => v[0] < box[2] && v[1] < box[3] && v[2] > box[0] && v[3] > box[1]))
                continue;
            occupied.push(box);
            result = o[4];
            break;
        }
        if (!result) {
            btn.hidden = true;
            continue;
        }
        const cls = 'label ' + result + (major ? ' major' : mid ? ' mid' : ' minor') + (matched ? ' found' : '') + (isFav(b.id) ? ' saved' : '');
        if (btn.className !== cls)
            btn.className = cls;
        btn.hidden = false;
        btn.style.transform = `translate(${Math.round(cx)}px,${Math.round(cy)}px)`;
    }
    drawRoads(occupied, w, h, s, mob);
}
function requestPaint() {
    if (!frameID)
        frameID = requestAnimationFrame(() => {
            frameID = 0;
            if (((drag === null || drag === void 0 ? void 0 : drag.moved) || pinch) && movePlane())
                return;
            paint();
        });
}
function layoutMap() {
    const oldW = view.w, oldH = view.h;
    viewRead();
    if (!view.w || !view.h)
        return;
    if (view.auto)
        fitArea(view.auto);
    else {
        bounded();
        paint();
    }
}
function layer(which) {
    if (which === 'real' && !isLocal)
        return;
    if (state.layer === which)
        return;
    const zone = view.auto || state.district;
    state.layer = which;
    loadSite(state.site, true);
    $$('.layer button[data-act="draw"],.layer button[data-act="real"]').forEach(b => { b.setAttribute('aria-pressed', String(which === b.dataset.act)); b.classList.toggle('on', which === b.dataset.act); });
    const b = get(state.building);
    if (b) {
        refreshMarks(null);
        toB(b);
    }
    else if (previousResults.length && !startTab()) {
        refreshMarks(previousResults);
        fitHits(previousResults);
    }
    else
        fitArea(zone);
    if (which === 'real')
        toast('校方平面图已打开，可继续点选建筑和搜索。');
}
function hoverAt(id) {
    if (previousHover === id)
        return;
    [labelNodes.get(previousHover), feet.get(previousHover)].forEach(e => e === null || e === void 0 ? void 0 : e.classList.remove('hover'));
    [labelNodes.get(id), feet.get(id)].forEach(e => e === null || e === void 0 ? void 0 : e.classList.add('hover'));
    previousHover = id;
}
function closePop() {
    for (const x of ['arealist', 'legend'])
        by(x).hidden = true;
    by('district').setAttribute('aria-expanded', 'false');
    $('.legendBtn').setAttribute('aria-expanded', 'false');
}
function pop(el, trigger) {
    const open = el.hidden;
    closePop();
    if (open)
        el.hidden = false;
    trigger.setAttribute('aria-expanded', String(open));
}
const pointers = new Map();
let drag = null, pinch = null, cancelUntil = 0, gestureRect = null;
function coords(e, r = viewport.getBoundingClientRect()) {
    return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function twoPoints() {
    const [one, two] = Array.from(pointers.values());
    return { x: (one.x + two.x) / 2, y: (one.y + two.y) / 2, len: Math.max(4, Math.hypot(one.x - two.x, one.y - two.y)) };
}
function captureMapPointer(id) {
    var _a;
    // The browser implicitly captures a touch on the child it starts on. Keep that
    // target for taps. Only transfer capture once we know it is a drag or pinch.
    try {
        (_a = viewport.setPointerCapture) === null || _a === void 0 ? void 0 : _a.call(viewport, id);
    }
    catch ( /* A released pointer may be gone already. */_b) { /* A released pointer may be gone already. */ }
}
function startMotion() {
    viewport.classList.add('dragging');
    hoverAt(null);
    cancelUntil = Infinity;
}
viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0)
        return;
    if (pointers.has(e.pointerId))
        finishGesture();
    if (pointers.size >= 2)
        return;
    closePop();
    tip.hidden = true;
    if (!pointers.size) {
        gestureRect = viewport.getBoundingClientRect();
        cancelUntil = 0;
    }
    const p = coords(e, gestureRect);
    pointers.set(e.pointerId, p);
    if (pointers.size === 2) {
        const t = twoPoints();
        pinch = Object.assign(Object.assign({}, t), { origin: inverse(t.x, t.y), s: view.s });
        drag = null;
        startMotion();
        for (const id of pointers.keys())
            captureMapPointer(id);
    }
    else
        drag = { p, x: view.x, y: view.y, moved: false };
});
function movePointer(e) {
    if (!pointers.has(e.pointerId))
        return;
    if (e.pointerType === 'mouse' && e.buttons === 0) {
        release(e);
        return;
    }
    const p = coords(e, gestureRect);
    pointers.set(e.pointerId, p);
    if (pinch && pointers.size === 2) {
        const t = twoPoints();
        view.auto = '';
        view.s = limiter(pinch.s * t.len / pinch.len, minZoom(), 5.5);
        view.x = pinch.origin[0] - (t.x - view.w / 2) / view.s;
        view.y = pinch.origin[1] - (t.y - view.h / 2) / view.s;
        bounded();
        requestPaint();
        return;
    }
    if (!drag)
        return;
    const dx = p.x - drag.p.x, dy = p.y - drag.p.y;
    if (!drag.moved) {
        if (Math.hypot(dx, dy) < 5)
            return;
        drag.moved = true;
        startMotion();
        captureMapPointer(e.pointerId);
    }
    view.auto = '';
    view.x = drag.x - dx / view.s;
    view.y = drag.y - dy / view.s;
    bounded();
    requestPaint();
}
// Listen on the window for WebViews without reliable explicit capture. Ignore
// pointers which started outside the map so lists keep native scrolling.
window.addEventListener('pointermove', movePointer, { passive: true });
viewport.addEventListener('pointermove', e => {
    if (pointers.size || e.pointerType === 'touch')
        return;
    const hit = e.target.closest('[data-b],.label'), id = (hit === null || hit === void 0 ? void 0 : hit.dataset.b) || (hit === null || hit === void 0 ? void 0 : hit.dataset.id);
    hoverAt(id);
    const b = get(id), show = b && (state.layer === 'real' || labelNodes.get(id).hidden || labelNodes.get(id).classList.contains('dot'));
    tip.hidden = !show;
    if (show) {
        const p = coords(e);
        tip.textContent = b.name;
        tip.style.left = Math.min(view.w - tip.offsetWidth - 8, p.x + 14) + 'px';
        tip.style.top = Math.max(8, p.y - 40) + 'px';
    }
});
function finishGesture() {
    const moved = (drag === null || drag === void 0 ? void 0 : drag.moved) || pinch;
    pointers.clear();
    drag = pinch = gestureRect = null;
    viewport.classList.remove('dragging');
    if (moved) {
        cancelUntil = performance.now() + 180;
        // Resolve label collisions and reset the temporary transform once, on lift.
        requestPaint();
    }
}
function release(e) {
    if (!pointers.delete(e.pointerId))
        return;
    if (!pointers.size) {
        finishGesture();
        return;
    }
    // Continue panning with the remaining finger, without moving the pinch centre.
    drag = { p: pointers.values().next().value, x: view.x, y: view.y, moved: true };
    pinch = null;
}
// Capture moves from the touched child to the viewport. A lostpointercapture
// event can bubble, or arrive on WebKit after the next touch reuses the ID.
// Only a real up/cancel (or the page losing focus) ends a tracked contact.
for (const event of ['pointerup', 'pointercancel'])
    window.addEventListener(event, release, { capture: true, passive: true });
window.addEventListener('blur', finishGesture);
window.addEventListener('pagehide', finishGesture);
document.addEventListener('visibilitychange', () => { if (document.hidden)
    finishGesture(); });
viewport.addEventListener('pointerleave', () => { tip.hidden = true; hoverAt(null); });
viewport.addEventListener('wheel', e => {
    e.preventDefault();
    let p = coords(e);
    tip.hidden = true;
    closePop();
    zoomAt(p.x, p.y, Math.exp(-limiter(e.deltaY * (e.deltaMode === 1 ? 18 : 1), -160, 160) * (e.ctrlKey ? .012 : .0028)));
}, { passive: false });
viewport.addEventListener('dblclick', e => {
    if (e.target.closest('[data-b],button'))
        return;
    const p = coords(e);
    zoomAt(p.x, p.y, 1.65);
});
viewport.addEventListener('click', e => {
    if (e.detail && performance.now() < cancelUntil) {
        e.preventDefault();
        e.stopPropagation();
        return;
    }
    const foot = e.target.closest('[data-b]');
    if (foot) {
        e.stopPropagation();
        showPlace(foot.dataset.b, null, 'map');
        return;
    }
    if (!e.target.closest('button')) {
        if (mobile() && state.sheet === 'large')
            setSheet('mid');
        if (document.activeElement === query)
            query.blur();
    }
}, true);
viewport.addEventListener('keydown', e => {
    if (!e.key.startsWith('Arrow'))
        return;
    e.preventDefault();
    view.auto = '';
    const shift = (e.shiftKey ? 220 : 84) / view.s;
    if (e.key === 'ArrowUp')
        view.y -= shift;
    if (e.key === 'ArrowDown')
        view.y += shift;
    if (e.key === 'ArrowLeft')
        view.x -= shift;
    if (e.key === 'ArrowRight')
        view.x += shift;
    bounded();
    paint();
});
function setSheet(mode) {
    state.sheet = mode;
    by('main').dataset.sheet = mode;
    if (mode === 'small')
        query.blur();
    if (mobile() && areas.m) {
        layoutMap();
        if (state.around && get(state.building))
            fitHits(areaContext(get(state.building)));
        else if (get(state.building))
            toB(get(state.building));
        else if (!startTab() && state.nav !== 'index' && previousResults.length && !view.auto && previousResults.some(v => { var _a; return ((_a = v.b) === null || _a === void 0 ? void 0 : _a.site) === state.site; }))
            fitHits(previousResults.filter(v => { var _a; return ((_a = v.b) === null || _a === void 0 ? void 0 : _a.site) === state.site; }));
    }
}
let grip;
by('pull').addEventListener('pointerdown', e => {
    grip = { y: e.clientY, mode: state.sheet };
    by('pull').setPointerCapture(e.pointerId);
});
by('pull').addEventListener('pointerup', e => {
    if (!grip)
        return;
    const d = e.clientY - grip.y;
    if (Math.abs(d) > 20) {
        setSheet(d > 0 ? (grip.mode === 'large' && d < 125 ? 'mid' : 'small') : (grip.mode === 'small' && d > -125 ? 'mid' : 'large'));
        grip = { moved: true };
        setTimeout(() => { if (grip === null || grip === void 0 ? void 0 : grip.moved)
            grip = null; }, 350);
    }
    else
        grip = null;
});
function togglePanel(force) {
    const main = by('main');
    main.classList.toggle('closed', force === undefined ? !main.classList.contains('closed') : force);
    layoutMap();
}
function zoneOptions(zone, site) {
    const sel = (key, label, ok) => '<option value="' + key + '" ' + (ok ? 'selected' : '') + '>' + esc(label) + '</option>';
    return sel('*', '所有校区', site === '*' || !site && !zone) + siteList.map(k => {
        const zs = uniq(sitePoints[k].map(b => b.z));
        return `<optgroup label="${sites[k].name}">${sel('@' + k, sites[k].name + ' · 全部', site === k && !zone)}${zs.length <= 1 ? '' : zs.map(z => sel(z, siteShort(k) + ' · ' + zones[z], zone === z)).join('')}</optgroup>`;
    }).join('');
}
function roadSuggest(word) {
    const s = parseScope(word), q = norm(s.q).replace(/在哪里$|在哪$/, '');
    if (q.length < 2)
        return '';
    let exact = [], fuzzy = [];
    for (const k of siteList)
        if (!s.site || s.site === k) {
            const roads = uniq(sites[k].roads.map(v => v[0]));
            for (let n of roads)
                if (norm(n) === q)
                    exact.push([n, k]);
                else if (norm(n).includes(q) && q.length >= 2 && !/校区|校$|馆|楼/.test(q))
                    fuzzy.push([n, k]);
        }
    if (!exact.length && fuzzy.length > 2)
        return '';
    return (exact.length ? exact : fuzzy).map(([n, k]) => button('road', icon('map', 15) + esc(n) + ' · ' + sites[k].name + icon('right', 14), 'dialSuggest', 'data-term="' + esc(n) + '" data-id="' + k + '"')).join('');
}
function streetFocus(k, n) {
    const choices = sites[k].roads.filter(r => r[0] === n);
    if (!choices.length)
        return;
    if (state.layer !== 'draw')
        layer('draw');
    changeSite(k);
    const [, a, b, c, d] = areas.m;
    choices.sort((p, q) => Math.hypot(p[1] - (a + c) / 2, p[2] - (b + d) / 2) - Math.hypot(q[1] - (a + c) / 2, q[2] - (b + d) / 2));
    const [, x, y] = choices[0];
    view.auto = '';
    view.x = x;
    view.y = y;
    view.s = mobile() ? 1 : 1.25;
    bounded();
    paint();
    for (const r of roadNodes)
        if (r.label === n) {
            r.tag.hidden = false;
            r.tag.classList.add('marked');
            const [u, v] = xy(r.x, r.y);
            r.tag.style.transform = `translate(${u}px,${v}px) translate(-50%,-50%) rotate(${r.degs}deg)`;
        }
    toast(n + ' · ' + sites[k].name);
}
function goRoom(id, ix, origin = 'related') {
    var _a;
    const b = get(id);
    if (!b)
        return;
    const r = records(b)[ix];
    if (dlg.open)
        dlg.close();
    if (id === state.building && r) {
        state.back.push({ id, around: false, scroll: ((_a = $('.scrollbox')) === null || _a === void 0 ? void 0 : _a.scrollTop) || 0, floor: state.floor, wing: state.wing, kind: state.kind, ls: state.highlightList, highlight: state.highlight, view: Object.assign({}, view) });
    }
    showPlace(id, r, origin);
}
function staffLinks(b, r) {
    const key = norm(r.t);
    const links = (name, id, n, warning, kind = 'T') => {
        const dest = get(id);
        if (!dest)
            return '';
        const ix = dest.r.findIndex(t => t.k === kind && norm(t.t) === norm(name) && (!n || t.n === n));
        if (ix < 0)
            return '';
        const label = (kind === 'T' && r.k === 'T' ? '' : name) + (n ? ' · ' + (id !== b.id ? pinName(dest) + ' ' : '') + n : '') + (warning ? ' ↗' : '');
        return button('linkedRoom', esc(label.replace(/^ · /, '')), 'personLink', `data-id="${id}" data-ri="${ix}"`);
    };
    let html = '';
    if (r.k === 'G') {
        const placed = new Set((r.at || []).map(x => norm(x[0])));
        const pins = (r.at || []).map(v => links(...v)).join('');
        const names = uniq([...(r.who || '').split('、').filter(n => n && personIndex.some(p => p.key === norm(n))), ...(r.members || [])]).filter(n => !placed.has(norm(n)));
        html += (pins ? '<label>成员的公开办公地点</label>' + pins : '');
        html += names.length ? '<label>相关成员 · 查教师名录</label>' + names.map(n => button('people', esc(n), 'personLink loose', 'data-term="' + esc(n) + '"')).join('') : '';
    }
    else {
        for (let team of r.groups || []) {
            const group = all.find(u => u.r.some(e => e.k === 'G' && e.t === team));
            if (group)
                html += links(team, group.id, '', false, 'G');
        }
        for (const u of all) {
            for (const alt of u.r)
                if (alt !== r && alt.k === 'T' && norm(alt.t) === key && alt.dept === r.dept)
                    html += links(alt.t, u.id, alt.n, false);
        }
    }
    return html ? '<div class="groupMembers">' + html + '</div>' : '';
}
const personIndex = staffRecords.map(({ b, r }, i) => { var _a; return ({ b, r, i, key: norm(r.t), text: norm(r.t + ' ' + r.d + ' ' + r.n + ' ' + (r.ph || '') + ' ' + (r.groups || []).join(' ') + (b ? b.name + ' ' + b.aka : '')), py: norm(r.py), dept: ((_a = r.dept) === null || _a === void 0 ? void 0 : _a.split(' · ')[0]) || '其他' }); });
const departList = uniq(personIndex.map(t => t.dept)).sort(sortName);
let staffMax = 48;
function personList(q, dep = '', located = false) {
    const z = parseScope(q), tok = z.q.split(/\s+/).map(norm).filter(Boolean);
    let a = personIndex.filter(v => { var _a; return (!dep || dep === v.dept) && (!located || v.b && v.r.n) && (!z.site || ((_a = v.b) === null || _a === void 0 ? void 0 : _a.site) === z.site) && tok.every(t => v.key === t || v.text.includes(t) || t.length > 1 && v.py.includes(t)); });
    a.sort((p, t) => Number(tok.includes(t.key)) - Number(tok.includes(p.key)) || Number(!!t.b) - Number(!!p.b) || Number(!!t.r.n) - Number(!!p.r.n) || sortName(p.r.t, t.r.t));
    return a;
}
function staffSuggest(q, res) {
    const z = parseScope(q), tok = norm(z.q);
    if (tok.length < 2 || z.site || state.scope && state.scope !== '*')
        return '';
    const hit = personIndex.filter(v => !v.b && (v.key === tok || v.key.startsWith(tok) || v.r.n && norm(v.r.n).includes(tok) || v.r.aka && norm(v.r.aka) === tok || tok.length > 2 && v.py.includes(tok)));
    if (!hit.length || res.length > 3 && !hit.some(t => t.key === tok))
        return '';
    const name = hit.length === 1 ? hit[0].r.t + ' · ' + hit[0].dept : hit.length + ' 条教师名录';
    return button('people', icon('user', 16) + esc(name) + ' · 地址未落图' + icon('right', 15), 'dialSuggest', 'data-term="' + esc(z.q) + '"');
}
function people(q = '') {
    staffMax = 48;
    modal('教职工与研究人员', `<div class="staffBar"><div class="search">${icon('search', 16)}<input type="search" id="pQuery" placeholder="姓名、拼音、院系、研究室或房间" value="${esc(q)}" maxlength="80" aria-label="查教师"></div>
 <div class="stFilter"><select id="pDept" aria-label="选择院系">${optionList(Object.fromEntries(departList.map(n => [n, n])), '', '全部院系')}</select><label><input id="pOnly" type="checkbox"> 有房号</label></div></div>
 <p class="staffHint" id="pCount"></p><div id="pHits"></div>`, true);
    staffResults();
}
function staffResults(more = false) {
    if (!more)
        staffMax = 48;
    const list = personList(by('pQuery').value, by('pDept').value, by('pOnly').checked);
    by('pCount').textContent = list.length + ' 条名录与办公线索 · 同一人可能有多个地点，未注明办公房间的记录保留官网入口。';
    const parent = $('.modalBody'), y = parent.scrollTop;
    by('pHits').innerHTML = list.slice(0, staffMax).map(({ b, r, i }) => {
        const label = b ? whereLabel(b) + ' · ' + b.name + (b.id === 'life' && r.f.startsWith('B') ? ' 辅楼' : '') + (r.n ? ' ' + r.n : '（未列房号）') : (r.n || '未见可定位房号');
        const data = `<span><b>${esc(r.t)}</b><small>${esc(r.d)}</small><span class="personAddr">${icon(b ? 'pin' : 'link', 13)}${esc(label)}</span></span>${icon('right', 14)}`;
        return b ? button('linkedRoom', data, 'staffHit', `data-id="${b.id}" data-ri="${b.r.indexOf(r)}"`) : button('personDetail', data, 'staffHit', 'data-ri="' + i + '"');
    }).join('') + (list.length > staffMax ? button('moreStaff', '查看更多 · 还有 ' + (list.length - staffMax) + ' 条', 'moreStaff') : '') + (list.length ? '' : '<p>没有匹配的公开记录。可尝试姓名或院系简称。</p>');
    if (more)
        parent.scrollTop = y;
    else
        parent.scrollTop = 0;
}
function geoInfo(b) {
    const links = (b.osm || []).map(k => {
        const typ = ({ n: 'node', w: 'way', r: 'relation' })[k[0]];
        if (!typ)
            return '';
        return `<a href="https://www.openstreetmap.org/${typ}/${k.slice(1)}" class="osmLink" rel="noopener noreferrer" target="_blank">查看 OpenStreetMap · ${esc(k)} ${icon('out', 13)}</a>`;
    }).join('');
    const hint = b.offmap ? '校方公开信息只能确认文字地址或所属机构，暂无对应点位。' : b.accuracy === '建筑轮廓' ? '按开放地理数据中的建筑范围绘制，点位在建筑内部，入口请看现场指引。' : b.accuracy === '合楼分区' ? '整栋轮廓来自开放地理数据，楼座按校方平面图划分，分界为示意。' : '该点包含相对位置或名称比对，楼座界线、出入口仍以现场为准。';
    modal('位置依据', `<h3>${esc(b.name)} · ${esc(b.accuracy)}</h3><p>${esc(hint)}</p><p>${sites[b.site].name}　${esc(sites[b.site].note)}</p>${b.ll ? '<p>WGS84 参考点　' + b.ll.join('，') + '<br>经纬度仅对应开放地图，不能直接当作高德坐标。</p>' : ''}${links}${sourceLinks([b.site === 'sp' ? 'pic' : b.site + 'map', 'campus', ...(b.osm ? ['osm'] : [])])}`);
}
function plainHelp() {
    return isLocal ? '<p>微信聊天中的 HTML 附件可能仅预览文件。这个文件供电脑浏览器本地打开，分享到微信请用已部署的网页链接。</p>' : '<p>页面加载受限，或只想翻看楼层表，可使用 <a href="./directory.html" class="plainLink">免脚本查阅版</a>。</p>';
}
function openPlan() {
    const r = state.site === 'sp' ? 'pic' : state.site + 'map';
    modal('校方地图', `<h3>${esc(sites[state.site].name)}</h3><p>${esc(sites[state.site].address)}</p><p>${esc(sites[state.site].note)}</p>${sourceLinks([r, 'map', 'campus'])}<p>链接前往同济大学官网，需联网。<a class="plainLink" href="./directory.html">免脚本查阅版</a></p>`);
}
function sharePlace() {
    var _a;
    if (!state.building)
        return;
    const b = get(state.building);
    let url = location.href;
    if (((_a = state.highlight) === null || _a === void 0 ? void 0 : _a.k) === 'P')
        url = url.split('#')[0] + '#' + b.id;
    if (!/^https?:/i.test(url)) {
        toast('网页版部署到网站后即可复制链接');
        return;
    }
    copy(url);
}
let lastStaff;
function personDetail(i) {
    const v = personIndex[i];
    if (!v || v.b)
        return;
    const r = v.r;
    if (by('pDept'))
        lastStaff = { q: by('pQuery').value, dep: by('pDept').value, only: by('pOnly').checked, max: staffMax, y: $('.modalBody').scrollTop };
    const ids = all.flatMap(b => b.r.map((e, j) => e.k === 'G' && (r.groups || []).includes(e.t) ? [b, e, j] : null)).filter(Boolean);
    const links = ids.map(([b, e, j]) => button('linkedRoom', esc(e.t) + ' ' + icon('right', 13), 'personLink', `data-id="${b.id}" data-ri="${j}"`)).join('');
    const txt = r.n ? '校方地址线索 · ' + r.n : '未见能对应到楼宇的公开房号。可通过下方名录核对办公地点。';
    const label = `<div class="staffDetail">${button('returnStaff', icon('back', 16) + ' 返回名录', 'lite')}<h3>${esc(r.t)}</h3>
 <p>${esc(r.d)}</p><div class="staffMemo">${icon('pin', 16)}<span>${esc(txt)}</span></div>
 ${r.ph ? '<div class="phones">' + r.ph.split(' ').map(ph => '<a href="tel:021' + ph + '">' + icon('tel', 14) + '021-' + ph + '</a>').join('') + '</div>' : ''}
 ${links ? '<h3>学术团队</h3><div class="groupMembers">' + links + '</div>' : ''}<h3>校方资料</h3>${sourceLinks(r.s)}</div>`;
    modal('人员信息', label);
}
function staffBack() {
    let z = lastStaff;
    people((z === null || z === void 0 ? void 0 : z.q) || '');
    if (!z)
        return;
    by('pDept').value = z.dep;
    by('pOnly').checked = z.only;
    staffMax = z.max;
    staffResults(true);
    $('.modalBody').scrollTop = z.y;
}
/* School names follow the university unit list. A school link never implies an individual office. */
const schoolIndex = db.schools.map((u, i) => {
    const dep = departList.find(d => u.name === d || u.name.startsWith(d + '（') || u.name.startsWith(d + '、')) || '';
    const buildings = u.b.map(get).filter(Boolean);
    const staff = dep ? personIndex.filter(z => z.dept === dep).length : 0;
    return Object.assign(Object.assign({}, u), { i, dep, staff, buildings, hay: norm([u.name, u.aka, u.py, ...buildings.map(b => b.name)].join(' ')) });
});
let schoolPrevious = { q: '', s: '', offset: 0 };
function schoolSel(q, sc) {
    const words = q.trim().split(/\s+/).map(norm).filter(Boolean);
    return schoolIndex.filter(u => (!sc || u.buildings.some(b => b.site === sc)) && words.every(w => u.hay.includes(w)));
}
function schoolSuggest(txt) {
    const p = parseScope(txt), q = norm(p.q);
    if (['学院', '院系', '学校院系', '院部', '院部设置', '学院一览', '院系设置', '院系索引', '查院系'].includes(q))
        return button('schools', icon('ed', 15) + '查看全校 ' + schoolIndex.length + ' 个院部' + icon('right', 14), 'dialSuggest');
    if (q.length < 2)
        return '';
    const u = schoolIndex.find(z => norm(z.name) === q || z.aka.split(/\s+/).some(a => norm(a) === q) || norm(z.name.split('（')[0]) === q);
    if (!u)
        return '';
    return button('schoolPage', icon('ed', 16) + esc(u.name) + ' · 院系入口' + icon('right', 15), 'dialSuggest schoolLead', 'data-ri="' + u.i + '"');
}
function schools(q = '', s = '', restore = false) {
    if (!restore)
        schoolPrevious = { q, s, offset: 0 };
    const old = schoolPrevious;
    modal('按院系找', `<div class="unitSearch"><div class="search">${icon('search', 15)}<input type="search" id="unitQuery" placeholder="学院、简称或楼名" aria-label="检索院系" value="${esc(old.q)}"></div><select aria-label="按校区筛选院系" id="unitScope">${optionList(Object.fromEntries(siteList.map(id => [id, sites[id].name])), old.s, '所有校区')}</select></div>
 <p class="staffHint" id="uCount"></p><div id="unitList"></div>`, true);
    schoolList();
    $('.modalBody').scrollTop = old.offset;
}
function schoolList() {
    const q = by('unitQuery').value, s = by('unitScope').value, list = schoolSel(q, s);
    by('uCount').textContent = list.length + ' 个院部 · 按学校组织机构页排序，含跨校区教学与服务点。';
    by('unitList').innerHTML = list.map(u => {
        const campus = uniq(u.buildings.map(b => siteShort(b.site))).join(' / ');
        return button('schoolPage', `<span class="unitNo">${String(u.i + 1).padStart(2, '0')}</span><span><b>${esc(u.name)}</b><small>${esc(campus)}　·　${u.buildings.length} 处关联地点${u.staff ? '　·　' + u.staff + ' 条人员记录' : ''}</small></span>${icon('right', 16)}`, 'unitLine', 'data-ri="' + u.i + '"');
    }).join('') || (`<p class="staffMemo">暂无符合条件的院部。试试简称或切换校区。</p>`);
}
function schoolPage(i) {
    const u = schoolIndex[i];
    if (!u)
        return;
    if (by('unitQuery'))
        schoolPrevious = { q: by('unitQuery').value, s: by('unitScope').value, offset: $('.modalBody').scrollTop };
    else
        schoolPrevious = { q: '', s: '', offset: 0 };
    const tels = (u.ph || '').split(' ').filter(Boolean).map(n => `<a href="tel:021${n}">${icon('tel', 14)}021-${n}</a>`).join('');
    const quick = (u.desk || []).map(([key, ix]) => {
        const b = get(key), r = b.r[ix], n = r.n ? (' ' + r.n) : '';
        return button('linkedRoom', `<span><b>${esc(b.name + n)}</b><small>${esc(r.t)}</small></span>${icon('right', 15)}`, 'deskLine', `data-id="${key}" data-ri="${ix}"`);
    }).join('');
    const entries = u.buildings.map(b => {
        const count = b.r.length + ' 条地点详情';
        const location = b.offmap ? siteShort(b.site) + ' · 文字地址' : whereLabel(b);
        return button('schoolPlace', badge(b) + `<span><b>${esc(b.name)}</b><small>${esc(location)} · ${b.r.length ? count : '位置示意'}</small></span>${icon('right', 15)}`, 'unitLine', 'data-id="' + b.id + '" data-ri="' + i + '"');
    }).join('');
    modal('院系索引', `<div class="schoolInfo">${button('schoolsBack', icon('back', 15) + ' 返回院部列表', 'lite')}<h3>${esc(u.name)}</h3>
 ${tels ? '<div class="phones">' + esc(u.role || '公共联络') + tels + '</div>' : ''}
 ${quick ? '<div class="desks">' + quick + '</div>' : ''}
 ${u.staff ? button('schoolStaff', icon('user', 15) + ' 查本院人员 · ' + u.staff + ' 条' + icon('right', 14), 'uStaff', 'data-ri="' + i + '"') : ''}
 <p class="schoolNote">${esc(u.note || '关联办公、教学、科研或办事地点。楼内含其他单位信息，个人办公地址请以姓名检索。')}</p>
 <div class="unitSub">相关地点　${u.buildings.length}</div>${entries}
 <div class="unitSub">官方网站与资料</div>${sourceLinks(u.s)}</div>`, true);
}
function openSchoolStaff(i) {
    const u = schoolIndex[i];
    if (!(u === null || u === void 0 ? void 0 : u.dep))
        return;
    people('');
    by('pDept').value = u.dep;
    staffResults();
}
const popular = {
    sp: ['civil', 'yan', 'bridge', 'lib', 'xue', 'service', 'life', 'sipingA', 'ruian', 'ocean', 'chem', 'windh', 'wen', 'gate1', 'zhong', 'lake'],
    jd: ['jd_lib', 'jd_jishi', 'jd_ningyuan', 'jd_quake', 'jd_zhixin', 'jd_chun', 'jd_fu', 'jd_disaster', 'jd_decai', 'jd_tongda', 'jd_er', 'jd_kaiwu', 'jd_gym', 'jd_qiu', 'jd_xia', 'jd_south'],
    hx: ['hx_lib', 'hx_cant', 'hx_two', 'hx_three', 'hx_four', 'hx_zhu', 'hx_net', 'hx_card', 'hx_office', 'hx_energy'],
    hb: ['hb_lib', 'hb_food', 'hb_tai', 'hb_ji', 'hb_hui', 'hb_field'],
    lg: ['lg_lab', 'lg_dining', 'lg_data', 'lg_live', 'lg_main'],
    zj: ['zj_srias', 'zj_dining', 'zj_services', 'zj_wen', 'zj_guang', 'zj_bo', 'zj_jian', 'zj_north', 'zj_east']
};
const highlights = { civil: 'A、B 楼 · 教务、院办、教师与会议室', yan: '地下建筑与工程系 · 教师、团队与会议室', bridge: '桥梁工程系 · 办公室、研究室与图书分馆', life: '主区医学楼 · 教学与学院事务', sipingA: '四平路 1230 号 · 东区科研空间', jd_quake: '多功能振动台试验室 · 四台联动', jd_lib: '借还、研习、讲座和文榷堂', jd_jishi: '计算机、中德工程与职业技术教育', jd_chun: '嘉苑快餐、饺子馆、教师餐厅与面包房', lg_lab: '岩芯扫描、同位素、海洋化学与电镜平台', zj_srias: '上海自主智能无人系统科学中心', service: '校园卡、报销与综合办事窗口', lib: '总馆 · 阅览、研讨与图书借还', xue: '中点、快餐、风味与自选', ruian: '本科生院、研究生院与教学管理', zhong: '国际学生、知识产权与法政院系', chem: '化学学院、教学中心与仪器平台' };
const helpSearch = ['A218', '隧道二室', '桥梁馆', '嘉定教务', '电子显微镜', '夜宵'];
const related = [
    ['life', 'sipingA', 'sipingB'], ['ocean', 'sp_deep', 'lg_lab'], ['jd_quake', 'jd_disaster', 'windh', 'struct', 'bridge', 'quake'], ['jd_chun', 'jd_qiu', 'jd_xia', 'jd_bread', 'jd_yijia', 'jd_an'], ['jd_zhixin', 'jd_jishi', 'jd_tongxin', 'jd_fu'], ['jd_tongda', 'jd_ningyuan', 'jd_ninghe', 'jd_ningxin', 'jd_ningtuo'], ['jd_kaiwu', 'zhong'], ['hx_lib', 'hx_three', 'hx_four', 'hx_two', 'hx_card', 'hx_net'], ['hb_ji', 'hb_lib', 'hb_hui', 'hb_tai'], ['lg_lab', 'lg_live', 'lg_data', 'lg_dining'], ['zj_srias', 'zj_services', 'zj_dining'],
    ['civil', 'gate50', 'hospital'], ['bridge', 'struct', 'gate200'], ['dormsw3', 'dormsw9', 'shan'], ['jingwei', 'shan'], ['civil', 'bridge', 'yan', 'windh', 'struct', 'quake', 'wind', 'southstruct', 'water', 'base', 'geo', 'structi'],
    ['lib', 'eastlib', 'hui', 'german', 'design', 'bridge', 'museum'], ['service', 'hui', 'env', 'ocean'], ['info', 'service', 'pc'],
    ['physics', 'southlab', 'acoustic'], ['chem', 'analysis', 'chemeng', 'englab'], ['env', 'jiyang', 'eco', 'envres'], ['life', 'daojiao', 'animals'],
    ['math', 'math2', 'b129'], ['history', 'b129', 'museum', 'xuri', 'hall129'], ['wen', 'ming', 'caupc', 'caupd', 'abc'], ['zhong', 'wind', 'quake', 'struct'], ['zhong', 'jingwei', 'shan', 'international'], ['tongwen', 'hui'],
    ['epc', 'tongfei', 'water'], ['sipingA', 'sipingB', 'sipingC', 'sipingD', 'eastlib', 'design'], ['is', 'south2', 'south1'], ['gann', 'gan', 'bakery'], ['ruian', 'shan', 'service', 'adn', 'ads', 'archive'],
    ['gate1', 'metro', 'gate1230', 'gate281', 'gate67', 'gate50'], ['fushun', 'gate2239', 'gate100', 'eastfood'], ['track', 'gym', 'bad', 'climb', 'pool', 'tennis', 'basket'], ['san', 'lake'], ['xue', 'bei', 'xi', 'san', 'gan', 'eastfood', 'bakery']
];
const favSymbol = (b, size = 18) => button('star', icon('star', size, isFav(b.id)), 'star' + (isFav(b.id) ? ' active' : ''), `data-id="${b.id}" aria-label="${isFav(b.id) ? '取消收藏' : '收藏'}${esc(b.name)}" title="${isFav(b.id) ? '取消收藏' : '收藏'}" aria-pressed="${isFav(b.id)}"`);
const sidefoot = by('sidefoot');
let previousResults = [];
function controls() {
    const on = state.nav;
    $$('#nav button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.act === on);
        if (btn.dataset.act === on)
            btn.setAttribute('aria-current', 'page');
        else
            btn.removeAttribute('aria-current');
    });
    by('starCount').textContent = stored.favorites.length || '';
    const has = !!query.value;
    $('#find [data-act=clear]').hidden = !has;
    $('#find kbd').hidden = has;
    panel.classList.toggle('detail', !!state.building);
    directory.hidden = on !== 'index';
    if (on === 'index') {
        map.setAttribute('inert', '');
        panel.setAttribute('inert', '');
    }
    else {
        map.removeAttribute('inert');
        panel.removeAttribute('inert');
    }
    by('main').classList.toggle('directoryOpen', on === 'index');
    query.placeholder = on === 'fav' ? '搜索我的收藏和补充' : '查楼宇、教师、房号、课题组或仪器';
}
function chips(terms = helpSearch) { return `<div class="chips">${terms.map(t => button('example', esc(t), 'chip', `data-term="${esc(t)}"`)).join('')}</div>`; }
function quick() {
    return `<div class="quick">${Object.entries(categories).map(([k, v]) => button('cat', `<span>${icon(k, 22)}</span>${v}`, '', hue(k) + ' data-c="' + k + '"')).join('')}</div>`;
}
function placeLine(b, extra = '', draw = false, action = 'place', ri = -1) {
    const desc = (!draw && (state.q || state.nav === 'fav' || b.site !== state.site) || b.offmap ? whereLabel(b) + ' · ' : '') + (extra || (draw && highlights[b.id]) || b.desc);
    return `<article class="placeLine${draw ? ' illustrated' : ''}" data-hid="${b.id}">${button(action, `${draw ? drawing(b.id) : badge(b)}<span class="placeWords"><b>${esc(b.name)}</b><small>${esc(desc)}</small></span>`, 'placeBtn', `data-id="${b.id}" data-ri="${ri}"`)}${favSymbol(b)}</article>`;
}
function hitLine(b, hit, act = 'hit', cls = '') {
    const ix = records(b).indexOf(hit);
    const sub = address(b, hit);
    return button(act, `<span>${esc(hit.n || sub || types[hit.k])}</span><span>${esc(hit.t)}${hit.who ? ' · ' + esc(hit.who) : ''}</span>${icon('right', 13)}`, 'hitLine ' + cls, `data-id="${b.id}" data-ri="${ix}" title="${esc([sub, hit.t, hit.d].filter(Boolean).join(' · '))}"`);
}
function noResult(msg = '没有找到匹配的地点', detail = '', terms = helpSearch) {
    return `<section class="empty">${icon('search', 33)}<b>${esc(msg)}</b><p>${esc(detail || '可以换用短词、别名、拼音首字母或房间号。')}</p>${chips(terms)}</section>`;
}
function homePanel() {
    const recent = state.tab === 'recent';
    const list = (recent ? stored.recent : popular[state.site]).map(get).filter(Boolean);
    const fast = `<div class="quickRow">${button('schools', icon('book', 15) + '院系', 'softLink')}${button('people', icon('user', 15) + '查教师', 'softLink')}${button('browseType', icon('ed', 15) + '课题组', 'softLink', 'data-value="G"')}${button('browseType', icon('lab', 15) + '找设备', 'softLink', 'data-value="Q"')}</div>`;
    content.innerHTML = quick() + fast + `<div class="divider"></div><div class="homeHead">${button('popular', '常用地点', recent ? '' : 'active')}${button('recent', '最近浏览', recent ? 'active' : '')}${recent ? (list.length ? button('clearRecent', '清空', 'more') : '') : button('index', '全部地点' + icon('right', 14), 'more')}</div>
 <div class="scrollbox placeList">${list.length ? list.map(b => placeLine(b, '', !recent)).join('') : noResult('还没有浏览记录', '在地图上选一个地点，或试试下面的搜索。')}</div>`;
    sidefoot.innerHTML = button('dataInfo', icon('info', 15) + '数据与来源', 'lite') + `<span>${sites[state.site].name} · ${sitePoints[state.site].length} 处</span>`;
}
function optionList(opts, cur, first = '全部') {
    return `<option value="">${first}</option>` + Object.entries(opts).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(v)}</option>`).join('');
}
function foodTag(rec) {
    if (!rec.hrs)
        return '';
    return `<em class="hoursFlag${isServing(rec) ? ' serving' : ''}">${isServing(rec) ? '供餐时段内' : '非供餐时段'}</em>`;
}
function resultCard(v) {
    const { b, hits, direct } = v, food = state.cat === 'food', ss = records(b);
    const live = food ? ss.filter(e => isServing(e)) : [], meal = food ? (live.length ? live.length + ' 个窗口处于表列供餐时段' : ss.some(e => e.hrs) ? '目前不在表列时段' : '未公布常规时段') : '';
    const sub = meal || (!state.q && state.nav === 'fav' && state.favMode === 'notes' ? '我的补充 · ' + ss.filter(a => a.k === 'P').length + ' 条' : '');
    const show = state.nav === 'fav' && state.favMode === 'notes' && !state.q ? ss.filter(a => a.k === 'P') : hits;
    return `<div class="result">${placeLine(b, sub, false, (!direct && hits.length ? 'hit' : 'place'), ss.indexOf(hits[0]))}
 ${show.length ? `<div class="matches">${show.slice(0, 3).map(e => hitLine(b, e)).join('')}${show.length > 3 ? button('allhits', '查看全部 ' + show.length + ' 条匹配' + icon('right', 13), 'more', `data-id="${b.id}"`) : ''}</div>` : ''}</div>`;
}
function listPanel(res) {
    const fav = state.nav === 'fav';
    let title = state.q ? '搜索结果' : categories[state.cat] || types[state.filter] || zones[state.zone] || '全部地点';
    if (fav)
        title = '我的收藏';
    const food = state.cat === 'food';
    let top = `<div class="listTop">${button('explore', icon('back', 19), 'back', 'aria-label="返回地图探索"')}<h2>${title}</h2><span class="num">${res.length} 处</span>${!fav && (state.cat || state.filter || state.zone) ? button('removeFilter', '清除筛选', 'more') : ''}</div>`;
    if (fav)
        top += `<div class="tabs">${button('saved', '收藏地点 ' + stored.favorites.length, state.favMode === 'favorites' ? 'on' : '')}${button('notes', '我的补充 ' + stored.entries.length, state.favMode === 'notes' ? 'on' : '')}</div>`;
    if (food)
        top += `<div class="meal"><b>${icon('clock', 15)}上海时间 ${timeCN()}</b>${button('serve', icon('check', 13) + '供餐时段内', state.openNow ? 'on' : '', 'aria-pressed="' + state.openNow + '"')}<small>按校方公布的常规时间表推算。节假日、寒暑假及临时安排请以现场为准。</small></div>`;
    if (!fav && !food)
        top += `<div class="subfilters"><select aria-label="校区或片区" id="listzone">${zoneOptions(state.zone, state.scope || (!state.q ? state.site : ''))}</select><select aria-label="详情类型" id="listkind">${optionList(types, state.filter, '所有类型')}</select></div>`;
    let empty = fav && !state.q ? `<div class="empty">${icon('star', 32)}<b>${state.favMode === 'favorites' ? '收藏常去的地点' : '还没有个人补充'}</b><p>${state.favMode === 'favorites' ? '在地点旁点亮星标，就能在这里快速打开。' : '打开一个地点，选择「补充信息」，即可记录你知道的房间和部门。'}</p>${button('explore', '浏览地图', 'primary')}</div>` : noResult('没有符合条件的地点', state.cat || state.zone || state.filter || food ? '试试清除筛选条件或换个关键词。' : '');
    const lines = !fav && !state.cat && !state.filter && !state.zone && state.q && (/电话|热线|号码|总机|招领|寻物|丢失|门禁|咨询|遗失|^\d{6}/.test(state.q) || !res.length) ? lookupLines(state.q) : [];
    const showLines = lines.length || ['电话', '联系方式', '热线', '常用电话'].includes(state.q) && !fav;
    const suggest = showLines ? button('phonebook', icon('tel', 15) + (lines.length ? '相关咨询电话 · ' + lines.length + ' 项' : '查看常用电话') + icon('right', 13), 'dialSuggest', 'data-term="' + (lines.length ? esc(state.q) : '') + '"') : '';
    const peopleBox = !fav && !food && state.q && (!state.filter || state.filter === 'T') ? staffSuggest(state.q, res) : '';
    const schoolBox = !fav && !food && state.q && !state.filter ? schoolSuggest(state.q) : '';
    const roadsBox = !fav && !food && state.q && !state.filter ? roadSuggest(state.q) : '';
    content.innerHTML = top + `<div class="scrollbox placeList results">${suggest}${schoolBox}${peopleBox}${roadsBox}${res.map(resultCard).join('') || (showLines || peopleBox || schoolBox || roadsBox ? '' : empty)}</div>`;
    sidefoot.innerHTML = fav ? button('backup', icon('download', 15) + '备份与导入', 'lite') + '<span>' + (localOK ? '仅在此浏览器保存' : '未能本地保存') + '</span>' : button('index', icon('book', 15) + '校园名录', 'lite') + button('explore', '返回首页' + icon('right', 14), 'lite');
}
function bIntro(b) {
    const n = b.r.length, m = stored.entries.filter(e => e.b === b.id).length;
    return `<div class="bIntro">${badge(b, 24)}<div><h1>${esc(b.name)}</h1><span>${whereLabel(b)}<i>·</i>${cats[b.c]}<i>·</i>${n ? n + ' 条详情' : '点位信息'}${m ? ' + ' + m + ' 条补充' : ''}</span></div>${favSymbol(b, 21)}</div>`;
}
function floorControls(b, rr) {
    const wings = uniq(rr.map(e => wing(e.f))).sort(sortName);
    const showWings = wings.length > 1;
    const scope = rr.filter(e => state.wing === '*' || !showWings || wing(e.f) === state.wing);
    const floors = uniq(scope.map(e => e.f)).sort(floorCmp);
    const showFloors = floors.length > 1 || floors.length === 1 && floorNum(floors[0]) !== 0;
    const available = uniq(scope.filter(e => state.floor === '*' || e.f === state.floor).map(e => e.k));
    let html = '';
    if (showWings)
        html += `<div class="wings">${['*', ...wings].map(w => button('wing', w === '*' ? '全部楼座' : esc(wingName(b, w)), w === state.wing ? 'on' : '', 'data-value="' + w + '"')).join('')}</div>`;
    if (showFloors && (!showWings || state.wing !== '*')) {
        html += `<div class="floors${floors.length === 9 ? ' compact' : ''}">${['*', ...floors].map(f => button('floor', f === '*' ? '全部' : (floorNum(f) < 0 ? '−' + Math.abs(floorNum(f)) + 'F' : floorName(f, true)), f === state.floor ? 'on' : '', `data-value="${f}" title="${f === '*' ? '所有楼层' : floorName(f)}"`)).join('')}</div>`;
    }
    if (available.length > 1 && rr.length > 9)
        html += `<div class="kinds">${['', ...available.sort()].map(k => button('kind', k ? types[k] : '所有类型', k === state.kind ? 'on' : '', 'data-value="' + k + '"')).join('')}</div>`;
    return html ? '<section class="floorControls">' + html + '</section>' : '';
}
function recordCard(b, e, ix) {
    var _a;
    const selected = state.highlight === e || state.highlightList.includes(e), personal = e.k === 'P', warn = ['历史', '异址', '线索', '变动', '多址', '项目', '旧址', '旧称', '待核'].includes(e.tag);
    const ph = e.ph ? e.ph.split(' ').map(v => `<a href="tel:021${v}">${icon('tel', 13)}021-${v}</a>`).join('') : '';
    let body = `<div class="roomTitle">${e.n ? `<strong>${esc(e.n)}</strong>` : ''}<b>${esc(e.t)}</b></div>`;
    const tag = e.tag || '';
    const stamps = `<div class="stamp">${tag && tag !== '名录' ? `<small class="status ${warn ? 'warn' : ''}">${esc(marks[tag] || tag)}</small>` : ''}${foodTag(e)}</div>`;
    if (e.hrs)
        body += `<div class="schedule">${icon('clock', 14)}<span>${hours(e)}</span></div>`;
    if (e.d)
        body += `<p>${esc(e.d)}</p>`;
    if (ph || e.who)
        body += `<div class="phones">${e.who ? '<span>' + icon('user', 13) + esc(e.who) + '</span>' : ''}${ph}</div>`;
    if (e.k === 'G' || ((_a = e.groups) === null || _a === void 0 ? void 0 : _a.length) || e.k === 'T' && e.tag === '多址')
        body += staffLinks(b, e);
    body += `<div class="roomFoot">${stamps}${personal ? button('editNote', icon('pen', 13) + '编辑', 'source', 'data-ri="' + ix + '"') : button('sources', icon('link', 12) + '来源', 'source', 'data-ri="' + ix + '"')}${button('copyRoom', icon('copy', 13) + '复制', 'source', 'data-ri="' + ix + '"')}</div>`;
    return `<article class="room${selected ? ' selected' : ''}" data-row="${ix}">${body}</article>`;
}
function facultyGroup(b, group, rr) {
    const selected = group.some(e => state.highlight === e || state.highlightList.includes(e));
    const idx = rr.indexOf(group[0]);
    return `<article class="room faculty${selected ? ' selected' : ''}" data-row="${idx}"><b>${esc(group[0].t)}</b>${group[0].k === 'F' && group[0].d && !group[0].d.startsWith('院系目录中的工作地点') ? '<p>' + esc(group[0].d) + '</p>' : ''}<div class="officeRooms">${group.map(e => button('copyRoom', esc(e.n), state.highlight === e ? 'on' : '', 'data-ri="' + rr.indexOf(e) + '" title="复制 ' + esc(e.n) + ' 位置"')).join('')}</div><div class="roomFoot"><span>${group[0].k === 'C' ? '考场表曾列教室 · 以当前课表为准' : '按院系名录整理 · 来访请先联系'}</span>${button('sources', icon('link', 12) + '来源', 'source', 'data-ri="' + idx + '"')}</div></article>`;
}
function groupRows(b, filtered, rr, multi) {
    const keys = uniq(filtered.map(q => q.f)).sort((a, c) => (!wing(a) && multi) - (!wing(c) && multi) || sortName(wing(a), wing(c)) || (!floorNum(a)) - (!floorNum(c)) || (floorNum(a) < 0) - (floorNum(c) < 0) || floorCmp(a, c));
    return keys.map(f => {
        const rows = filtered.filter(o => o.f === f).sort((a, c) => (a.tag === '线索') - (c.tag === '线索') || rankRoom(a, c));
        const title = [multi ? wingName(b, wing(f)) : '', floorNum(f) ? floorName(f) : keys.length > 1 ? '未标楼层' : b.c === 'food' ? '餐饮窗口' : '地点详情'].filter(Boolean).join(' · ');
        let groups = new Map(), html = '';
        for (let e of rows) {
            if (e.k !== 'F' && !(e.k === 'C' && e.tag === '历史')) {
                html += recordCard(b, e, rr.indexOf(e));
                continue;
            }
            const key = e.t + e.s.join() + e.d;
            if (!groups.has(key))
                groups.set(key, []);
            groups.get(key).push(e);
        }
        for (let g of groups.values())
            html += facultyGroup(b, g, rr);
        return `<section class="story"><h3>${esc(title)}<span>${rows.length} 条</span></h3>${html}</section>`;
    }).join('');
}
function detailPanel(b) {
    const rr = records(b);
    const multi = uniq(rr.map(e => wing(e.f))).length > 1;
    const filtered = rr.filter(e => (!multi || state.wing === '*' || wing(e.f) === state.wing) && (state.floor === '*' || e.f === state.floor) && (!state.kind || e.k === state.kind) && (!state.highlightList.length || state.highlightList.includes(e)));
    const neighbors = uniq(related.filter(g => g.includes(b.id)).flat()).filter(k => k !== b.id && get(k));
    const extras = neighbors.length ? `<section class="near"><h3>相关地点</h3><div class="chips">${neighbors.map(k => button('related', esc(get(k).name), 'chip', 'data-id="' + k + '"')).join('')}</div></section>` : '';
    const chart = uniq(rr.map(q => q.f)).length > 1;
    const actions = `<div class="detailHead">${button('back', icon('back', 17) + (state.back.length ? '返回上一处' : state.nav === 'fav' ? '返回收藏' : state.q || state.cat || state.zone || state.filter ? '返回结果' : '返回探索'), 'back')}${chart ? button('floorChart', icon('layers', 15) + '楼层一览', 'lite chartOpen') : button('copyB', icon('copy', 14) + '复制地点', 'lite')}${b.offmap ? '' : button('around', icon('pin', 15) + '周边', 'lite') + button('recenter', icon('target', 15) + '定位', 'lite')}</div>`;
    const notice = b.offmap ? '仅有校方文字地址或校区级信息，暂不在地图上标点。' : b.c === 'food' ? '供应时段根据常规表推算，节假日和临时调整请以现场为准。' : b.id === 'hospital' ? '主楼和辅楼按校医院楼层表区分。沿街科室与医保咨询见「院区服务」，当日开放情况请联系服务台。' : b.id === 'physics' ? '仪器目录覆盖物理馆和南区第一实验楼，未逐台指定机房。' : b.id === 'civil' ? '会议室等场地按公开记录整理，借用前请向相应办公室确认。' : rr.some(x => x.k === 'C' && x.s.some(k => k === 'exam' || k === 'exam21')) ? '教室号来自往年考场表，供查楼层参考。点击房号可复制位置。' : '';
    let hdr = actions + bIntro(b) + `<p class="bDesc">${esc(b.desc)} <button class="accuracy" data-act="geoInfo">${esc(b.accuracy)} ${icon('info', 12)}</button></p>`;
    if (state.highlightList.length) {
        hdr += `<div class="searchWithin">${icon('search', 15)}<b>${filtered.length} 条匹配</b>${button('showAll', '查看整栋楼', 'more')}</div>`;
    }
    else
        hdr += floorControls(b, rr);
    let listing = groupRows(b, filtered, rr, multi || b.id === 'chem' || b.id === 'yifu');
    if (!listing)
        listing = `<section class="empty minorEmpty">${icon(b.c, 26)}<b>${rr.length ? '没有相符的信息' : '已标注位置'}</b><p>${rr.length ? '切换楼层或类型试试。' : b.c === 'home' ? '宿舍仅标注楼栋和片区，不收录个人房间。' : b.c === 'gate' ? '出入条件与时段请查看校方访客说明。' : '暂未查到更详细的公开目录。你可以补充在这里，信息保存在自己的浏览器中。'}</p>${button('sources', icon('link', 14) + '查看地点资料', 'lite')}</section>`;
    content.innerHTML = hdr + `<div class="scrollbox detailList">${notice ? `<div class="notice">${icon('info', 14)}<span>${esc(notice)}</span></div>` : ''}${listing}${dormLines(b)}${extras}<p class="endcap">仅列已收录信息，楼层和房间可能不完整。<br>来访、借用及设备预约，请先向相关单位确认。</p></div>`;
    sidefoot.innerHTML = button('sources', icon('link', 15) + '地点资料', 'lite') + (!isLocal ? button('share', icon('copy', 14) + '链接', 'lite') : '') + (chart && isLocal ? button('copyB', icon('copy', 14) + '复制地点', 'lite') : '') + button('note', icon('plus', 15) + '补充信息', 'primary');
    const singleScroll = getComputedStyle(content).display === 'block';
    if (singleScroll) {
        content.scrollTop = 0;
        for (const area of $$('.floorControls .floors,.floorControls .kinds')) {
            const el = area.querySelector('button.on');
            if (el && area.scrollWidth > area.clientWidth)
                area.scrollLeft = el.getBoundingClientRect().left - area.getBoundingClientRect().left + area.scrollLeft - area.clientWidth / 2 + el.offsetWidth / 2;
        }
    }
    if (state.highlight) {
        const chosen = $('.detailList .selected'), sc = $('.detailList');
        if (chosen && sc) {
            if (singleScroll) {
                const rect = chosen.getBoundingClientRect(), p = content.getBoundingClientRect();
                if (rect.bottom > p.bottom - 12)
                    content.scrollTop = Math.max(0, rect.top - p.top - 62);
            }
            else
                sc.scrollTop = Math.max(0, chosen.getBoundingClientRect().top - sc.getBoundingClientRect().top - 7);
        }
    }
}
function renderPanel(center = false) {
    controls();
    if (state.nav === 'index') {
        renderIndex();
        return;
    }
    const b = get(state.building);
    let res = null;
    if (b && state.around) {
        aroundList(b);
        res = areaContext(b);
    }
    else if (b)
        detailPanel(b);
    else if (startTab())
        homePanel();
    else {
        res = currentResults();
        listPanel(res);
    }
    if (!b)
        previousResults = res || [];
    refreshMarks(res);
    if (center && res) {
        fitHits(res);
        if (!state.building)
            syncLocation();
    }
}
function showPlace(id, entry = null, origin = 'list', hits = [], noLink = false) {
    var _a, _b, _c;
    const b = get(id);
    if (!b)
        return;
    const fromWord = state.nav === 'index' ? state.dirQuery : state.q;
    const prev = get(state.building);
    if (prev && prev !== b) {
        if (origin === 'related' || origin === 'map')
            state.back.push({ id: prev.id, around: state.around, nearType: state.nearType, context: state.beforeAround, floor: state.floor, wing: state.wing, kind: state.kind, highlight: state.highlight, ls: state.highlightList, scroll: ((_a = $('.scrollbox')) === null || _a === void 0 ? void 0 : _a.scrollTop) || 0, view: Object.assign({}, view) });
        if (state.back.length > 25)
            state.back.shift();
    }
    else if (!prev && origin !== 'route') {
        state.scrollY = state.nav === 'index' ? ((_b = by('dirScroll')) === null || _b === void 0 ? void 0 : _b.scrollTop) || 0 : ((_c = $('.scrollbox')) === null || _c === void 0 ? void 0 : _c.scrollTop) || 0;
        state.oldView = Object.assign({}, view);
        state.prevDistrict = state.district;
    }
    if (state.nav === 'index') {
        state.fromIndex = true;
        state.nav = 'explore';
        query.value = state.q = '';
        state.cat = state.zone = state.filter = '';
        state.openNow = false;
    }
    const fromFood = state.openNow && origin === 'list' && !entry;
    if (state.site !== b.site)
        loadSite(b.site);
    state.around = false;
    state.building = id;
    state.highlight = entry;
    state.highlightList = hits;
    state.kind = '';
    state.floor = entry ? entry.f : '*';
    const rr = records(b), wings = uniq(rr.map(q => wing(q.f)));
    state.wing = entry ? wing(entry.f) : hits.length ? '*' : wings.length > 1 && wings.includes('A') && b.id === 'civil' ? 'A' : '*';
    if (!entry && !hits.length && origin === 'list' && b.id === 'chem' && norm(fromWord).includes('化学南楼'))
        state.wing = 'B';
    if (!entry && !hits.length && origin === 'list' && b.id === 'civil' && /b(座|楼|栋)/.test(norm(fromWord)))
        state.wing = 'B';
    if (fromFood)
        state.highlightList = rr.filter(q => isServing(q));
    closePop();
    togglePanel(false);
    query.blur();
    if (mobile())
        setSheet('large');
    hoverAt(null);
    tip.hidden = true;
    stored.recent = uniq([id, ...stored.recent]).slice(0, 22);
    persist(true);
    renderPanel();
    toB(b, origin === 'map');
    if (!noLink)
        syncLocation();
}
function back() {
    if (state.around) {
        aroundToggle();
        return;
    }
    const last = state.back.pop();
    if (last) {
        if (state.site !== get(last.id).site)
            loadSite(get(last.id).site);
        Object.assign(state, { building: last.id, around: last.around, nearType: last.nearType, beforeAround: last.context, wing: last.wing, floor: last.floor, kind: last.kind, highlight: last.highlight, highlightList: last.ls, district: get(last.id).z });
        renderPanel();
        $('.scrollbox').scrollTop = last.scroll;
        restoreMap(last.view);
        syncLocation();
        return;
    }
    clearDetail();
    if (state.oldView && state.oldView.site !== state.site) {
        loadSite(state.oldView.site);
        syncLocation();
    }
    if (state.fromIndex) {
        state.nav = 'index';
        state.fromIndex = false;
        renderPanel();
        by('dirScroll').scrollTop = state.scrollY || 0;
        return;
    }
    if (mobile())
        setSheet(startTab() ? 'mid' : 'large');
    renderPanel();
    const scroll = $('.scrollbox');
    if (scroll)
        scroll.scrollTop = state.scrollY || 0;
    if (state.oldView) {
        state.district = state.prevDistrict || 'm';
        restoreMap(state.oldView);
    }
    else
        fitArea();
}
function restoreMap(v) {
    if (state.site !== v.site)
        loadSite(v.site);
    if (v.layer !== state.layer) {
        fitArea();
        return;
    }
    if (v.auto) {
        fitArea(v.auto);
        return;
    }
    Object.assign(view, { x: v.x, y: v.y, s: v.s, auto: '' });
    layoutMap();
}
function clearDetail() {
    state.building = null;
    state.around = false;
    state.beforeAround = null;
    state.wing = state.floor = '*';
    state.kind = '';
    state.highlight = null;
    state.highlightList = [];
    state.back = [];
    syncLocation();
}
function headPage(nav = 'explore', keep = false) {
    clearDetail();
    state.fromIndex = false;
    state.nav = nav;
    state.scope = '';
    state.oldView = null;
    previousResults = [];
    state.tab = 'popular';
    state.favMode = 'favorites';
    if (!keep) {
        query.value = state.q = state.cat = state.zone = state.filter = '';
        state.openNow = false;
    }
    togglePanel(false);
    closePop();
    if (mobile())
        setSheet(nav === 'explore' ? 'mid' : 'large');
    renderPanel(nav === 'fav');
    if (nav === 'explore')
        fitArea();
}
function displaySearch() {
    if (state.building) {
        clearDetail();
        state.fromIndex = false;
    }
    state.q = query.value.trim();
    if (mobile() && state.sheet !== 'large')
        setSheet('large');
    renderPanel(true);
}
function quickCat(c) {
    headPage('explore');
    state.cat = c;
    if (mobile())
        setSheet('large');
    renderPanel(true);
}
// A removed record must not make existing shared links point to its neighbour.
function routeNumber(b, index) {
    for (const gap of b.retired || [])
        if (index >= gap)
            index++;
    return index;
}
function routeEntry(b, value) {
    if (!/^\d+$/.test(value !== null && value !== void 0 ? value : ''))
        return null;
    const id = Number(value), gaps = b.retired || [];
    if (gaps.includes(id))
        return null;
    return records(b)[id - gaps.filter(index => index < id).length] || null;
}
function syncLocation() {
    if (state.noSync)
        return;
    const hash = state.building ? '#' + state.building + (state.floor !== '*' ? '/' + state.floor : '') + (state.highlight ? '/' + routeNumber(get(state.building), records(get(state.building)).indexOf(state.highlight)) : '') : (state.site === 'sp' ? '' : '#site/' + state.site);
    if (location.hash === hash)
        return;
    try {
        history.replaceState(null, '', location.href.split('#')[0] + hash);
    }
    catch (_a) { }
}
function openRoute() {
    var _a;
    const [id, f, idx] = location.hash.slice(1).split('/');
    if (id === 'site' && sites[f]) {
        changeSite(f);
        return;
    }
    const b = get(id);
    if (!b)
        return;
    // Follow an explicit relocation once. Removed people have no forwarding target.
    const target = (_a = b.moved) === null || _a === void 0 ? void 0 : _a[f + '/' + idx];
    if (target) {
        const [key, floor, number] = target, dest = get(key), row = dest && routeEntry(dest, number);
        if (row && row.f === floor) {
            showPlace(key, row, 'route', [], true);
            syncLocation();
            return;
        }
    }
    const rr = records(b), entry = routeEntry(b, idx);
    state.noSync = true;
    showPlace(id, entry && entry.f === f ? entry : null, 'route', [], true);
    if (rr.some(e => e.f === f) && !state.highlight) {
        state.wing = wing(f);
        state.floor = f;
        renderPanel();
    }
    state.noSync = false;
}
function starClick(id) {
    if (!ids.has(id))
        return;
    const current = isFav(id);
    stored.favorites = current ? stored.favorites.filter(k => k !== id) : [id, ...stored.favorites];
    persist();
    by('starCount').textContent = stored.favorites.length || '';
    if (state.nav === 'fav' && !state.building) {
        let scroll = $('.scrollbox').scrollTop;
        renderPanel();
        $('.scrollbox').scrollTop = scroll;
    }
    else
        $$('button.star[data-id="' + id + '"]').forEach(st => st.outerHTML = favSymbol(get(id), state.building ? 21 : 18));
    if (localOK)
        toast((current ? '已取消收藏 · ' : '已收藏 · ') + get(id).name);
    paint();
}
function renderIndex() {
    const memo = state.dirQuery;
    directory.innerHTML = `<div class="dirWrap"><div class="dirHeading"><div><h1>校园名录</h1><p>四校区与两基地 · ${drawn.length} 个地图点，${all.length - drawn.length} 个地点仅有文字信息</p></div>${button('explore', icon('map', 17) + '返回地图', 'primary')}</div>
 <div class="dirSearch"><div class="search">${icon('search', 18)}<input aria-label="搜索校园名录" id="dirQuery" type="search" placeholder="搜索校区、楼名、教师、房号或设备" maxlength="80" value="${esc(memo)}" autocomplete="off"></div>
 <select id="dirZone" aria-label="选择片区">${zoneOptions(state.dirZone, state.dirSite)}</select><select id="dirCat" aria-label="选择分类">${optionList(categories, state.dirCat, '地点分类')}</select><select id="dirKind" aria-label="选择详情类型">${optionList(types, state.dirKind, '详情类型')}</select>
 ${button('dirReset', '重置', 'lite')}</div>
 <div class="dirBar">
 <div class="dirModes">${button('byPlace', icon('pin', 15) + '按地点', state.dirFlat ? '' : 'on', 'aria-pressed="' + !state.dirFlat + '"')}${button('byEntry', icon('legend', 15) + '按条目', state.dirFlat ? 'on' : '', 'aria-pressed="' + !!state.dirFlat + '"')}</div>
 <span id="dirCount" role="status"></span>${state.dirFlat ? '<label><input type="checkbox" id="dirContact" ' + (state.dirContact ? 'checked' : '') + '> 仅看有联系信息</label>' : '<label><input type="checkbox" id="dirDetail" ' + (state.dirDetail ? 'checked' : '') + '> 仅看有详情的地点</label>'}</div><div id="dirScroll" class="scrollbox"><div id="dirRows"></div></div></div>`;
    indexResults(false);
}
function indexResults(refresh = true) {
    if (refresh)
        state.dirLimit = 90;
    const res = find(state.dirQuery, { site: state.dirSite, zone: state.dirZone, cat: state.dirCat, kind: state.dirKind, details: state.dirDetail || state.dirFlat, entries: state.dirFlat, contact: state.dirFlat && state.dirContact });
    if (!state.dirQuery)
        res.sort((u, v) => sortName(u.b.name, v.b.name));
    previousResults = res;
    by('dirRows').classList.toggle('flatList', state.dirFlat);
    if (state.dirFlat) {
        entryList(res);
        return;
    }
    by('dirCount').textContent = res.length + ' 处地点' + (res.some(e => e.hits.length) ? ' · ' + res.reduce((a, v) => a + v.hits.length, 0) + ' 条详情匹配' : '');
    by('dirRows').innerHTML = res.map(v => {
        const { b, hits, direct } = v, rr = records(b), iy = direct ? -1 : rr.indexOf(hits[0]);
        const floors = uniq(rr.filter(q => floorNum(q.f)).map(q => q.f));
        return `<article class="dirItem"><div class="dirTitle">${button(iy < 0 ? 'place' : 'hit', badge(b, 20) + `<span><b>${esc(b.name)}</b><small>${whereLabel(b)} · ${cats[b.c]}</small></span>`, 'placeBtn', `data-id="${b.id}" data-ri="${iy}"`)}${favSymbol(b)}</div>
 <p>${esc(b.desc)}</p>${hits.slice(0, 3).map(h => hitLine(b, h)).join('')}<div class="dirEnd"><span>${rr.length ? (floors.length ? (uniq(floors.map(wing)).length > 1 ? floors.length + ' 个楼层分组' : floors.length + ' 个楼层') + ' · ' : '') + rr.length + ' 条详情' : '位置与简介'}</span>${button(hits.length ? 'allhits' : 'place', (hits.length ? '查看匹配 ' + hits.length : (b.offmap ? '查看详情' : '地图定位')) + icon('right', 14), 'more', 'data-id="' + b.id + '"')}</div></article>`;
    }).join('') || noResult('名录中没有匹配', '更换搜索词，或重置上方的筛选条件。', []);
    by('dirScroll').scrollTop = 0;
}
function entryList(res) {
    const total = res.reduce((n, r) => n + r.hits.length, 0);
    by('dirCount').textContent = total + ' 条详情 · ' + res.length + ' 处地点';
    let num = 0;
    let list = `<div class="flatHead"><span>部门、房间或设备</span><span>地点</span><span>楼层与位置</span><span>联系人或电话</span><span></span></div>`;
    for (const { b, hits } of res) {
        if (num >= state.dirLimit)
            break;
        const rr = records(b);
        for (const e of hits) {
            if (num >= state.dirLimit)
                break;
            const floor = address(b, e);
            const contact = [e.who, (e.ph || '').split(' ').filter(Boolean).map(x => '021-' + x).join('　')].filter(Boolean);
            const tag = e.tag && e.tag !== '名录' ? marks[e.tag] || e.tag : '';
            const hint = e.hrs ? hours(e) : e.d;
            const detail = e.k === 'Q' && b.id === 'chem' && e.d && !e.d.endsWith('化学实验教学中心') ? ' · ' + e.d.split(' · ').slice(-1)[0].split('。')[0] : '';
            list += button('hit', `<span class="flatTitle"><b>${esc(e.t + detail)}</b><small>${siteShort(b.site)} · ${esc(types[e.k])}${tag ? ' · ' + esc(tag) : ''}</small></span>
   <span class="flatPlace">${badge(b, 16)}<span>${esc(b.name)}</span></span>
   <span class="flatFloor">${esc(floor || '未标楼层')}</span>
   <span class="flatContact${contact.length ? '' : ' blank'}">${contact.length ? contact.map(t => '<span>' + esc(t) + '</span>').join('') : '—'}</span>${icon('right', 16)}`, 'flatLine', `data-id="${b.id}" data-ri="${rr.indexOf(e)}" title="${esc([b.name, floor, e.t, hint].filter(Boolean).join(' · '))}"`);
            num++;
        }
    }
    if (num < total)
        list += button('moreItems', '再看 ' + Math.min(90, total - num) + ' 条' + icon('down', 16), 'moreRows');
    if (!num)
        list = noResult('没有符合条件的条目', '试试其他关键词，或重置当前筛选。', []);
    by('dirRows').innerHTML = list;
    by('dirScroll').scrollTop = 0;
}
function aroundGroups(b) {
    const towards = (c) => Math.hypot(c.x - b.x, c.y - b.y);
    const pick = (test, n, prefer = false) => sitePoints[b.site].filter(c => c !== b && test(c)).sort((u, v) => (prefer ? Number(u.z !== b.z) - Number(v.z !== b.z) : 0) || towards(u) - towards(v)).slice(0, n);
    const stops = ['metro', 'fushun'];
    return [
        ['校门和地铁', pick(c => c.c === 'gate' && !stops.includes(c.id), 2, true).concat(pick(c => stops.includes(c.id), 1))],
        ['食堂和简餐', pick(c => (c.c === 'food' || c.r.some(e => e.k === 'D')) && c.id !== 'bakery', 2)],
        ['阅读和自习', pick(c => ['lib', 'eastlib', 'german', 'hui', 'jd_lib', 'hx_lib', 'hb_lib'].includes(c.id), 2)]
    ];
}
function areaContext(b) {
    const groups = aroundGroups(b).filter((_, i) => state.nearType === '' || Number(state.nearType) === i);
    return [{ b }, ...groups.flatMap(([_, ls]) => ls.map(b => ({ b })))];
}
function aroundList(b) {
    const groups = aroundGroups(b);
    const arr = groups.filter((_, i) => state.nearType === '' || Number(state.nearType) === i);
    const dir = c => ['东', '东南', '南', '西南', '西', '西北', '北', '东北'][(Math.round(Math.atan2(c.y - b.y, c.x - b.x) / (Math.PI / 4)) + 8) % 8];
    content.innerHTML = `<div class="detailHead">${button('around', icon('back', 17) + '返回地点', 'back')}${button('recenter', icon('target', 15) + '显示周边', 'lite')}</div>
 ${bIntro(b)}<p class="bDesc">以${esc(b.name)}为中心，按图上方位选取附近地点。校门优先显示同片区入口，步行路线请看现场指引。</p>
 <div class="aroundTabs">${['全部', '交通', '餐饮', '自习'].map((label, i) => button('nearType', label, (i ? String(i - 1) : '') === state.nearType ? 'on' : '', `data-value="${i ? i - 1 : ''}"`)).join('')}</div>
 <div class="scrollbox detailList nearby">${arr.map(([title, ls]) => `<section class="story"><h3>${title}</h3>${ls.length ? '' : '<p class="nearEmpty">此类地点暂无可定位资料。</p>'}${ls.map(c => `<article data-hid="${c.id}">${button('related', badge(c) + `<span class="placeWords"><b>${esc(c.name)}</b><small>${esc(zones[c.z])} · ${esc(c.desc)}</small></span><span class="headingDir">${dir(c)}</span>${icon('right', 14)}`, 'placeBtn', `data-id="${c.id}"`)}</article>`).join('')}</section>`).join('')}
 <p class="endcap">临近的门可能仅限校内人员通行。<br>请点击校门，查看通行说明及公告来源。</p></div>`;
    sidefoot.innerHTML = button('phonebook', icon('tel', 14) + '常用电话', 'lite') + button('around', '返回地点详情', 'primary');
}
function aroundToggle() {
    var _a, _b;
    const b = get(state.building);
    if (!b)
        return;
    if (!state.around) {
        state.nearType = '';
        state.beforeAround = { scroll: ((_a = $('.scrollbox')) === null || _a === void 0 ? void 0 : _a.scrollTop) || 0, view: Object.assign({}, view) };
        state.around = true;
    }
    else
        state.around = false;
    if (mobile())
        setSheet('large');
    renderPanel();
    if (state.around)
        fitHits(areaContext(b));
    else {
        toB(b);
        $('.scrollbox').scrollTop = ((_b = state.beforeAround) === null || _b === void 0 ? void 0 : _b.scroll) || 0;
    }
}
function modal(title, html, wide = false) {
    dlg.classList.toggle('wideDialog', !!wide);
    dlg.innerHTML = `<div class="modalTitle"><h2 id="dialogTitle">${esc(title)}</h2>${button('dismiss', icon('x', 19), 'close', 'aria-label="关闭"')}</div><div class="modalBody">${html}</div>`;
    if (!dlg.open)
        dlg.showModal();
    $('.modalBody').scrollTop = 0;
}
function sourceLinks(arr) {
    return `<div class="links">${uniq(arr).filter(id => db.refs[id]).map(id => {
        const [title, url] = db.refs[id];
        return /^https?:\/\//i.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span>${esc(title)}<small>${esc(new URL(url).hostname)}${id === 'yan2' ? ' · 可能需要校内登录' : ''}</small></span>${icon('out', 15)}</a>` : `<p>${esc(title)} · 不是校方公布的房间目录</p>`;
    }).join('')}</div>`;
}
function detailSources(index) {
    const b = get(state.building);
    if (!b)
        return;
    const e = records(b)[index], keys = e ? e.s : uniq([...b.s, b.site === 'sp' ? 'pic' : b.site + 'map', ...(b.osm ? ['osm'] : []), ...b.r.flatMap(v => v.s)]);
    modal(e ? '条目来源' : '地点资料', `<h3>${esc(e ? [address(b, e, true), e.t].join(' · ') : b.name)}</h3>${(e === null || e === void 0 ? void 0 : e.tag) ? '<p>信息类型 · ' + esc(marks[e.tag] || e.tag) + '</p>' : ''}
 <p>${e ? '房间号中的楼层按常规编号整理，具体位置和开放安排以相应单位为准。' : '楼名和位置参考校方平面图，以下链接也包括该地点的详情资料。'}打开原网页需要联网。有些院系页面可能要求校园网或统一身份登录。</p>${sourceLinks(keys)}<div class="modalActions">${button('dataInfo', '整理说明', 'lite')}${button('dismiss', '完成', 'primary')}</div>`);
}
function revisionStamp() {
    const time = esc(db.updatedAt || '');
    return time ? `<span class="atlasStamp">更新于 <time datetime="${time}">${time.slice(0, 16).replace('T', ' ')}</time>（北京时间）</span>` : '';
}
function help() {
    modal('使用说明', `<p class="authorLine">同济校园地图　·　作者 <strong>hehehegfd</strong>　·　非官方<br>${revisionStamp()}</p><div class="guide"><div>${icon('search', 22)}<section><h3>按楼名、教师、房间或服务找地点</h3><p>点「院系」可按学院找相关楼宇和人员。搜索支持拼音首字母、部门、仪器名称和房间号。点击匹配条目会直接进入楼层。</p>${chips()}${plainHelp()}</section></div>
 <div>${icon('map', 22)}<section><h3>查看地图</h3><p>拖动地图，用滚轮或双指缩放。左上角切换校区与片区，右上角可查看校方地图。搜索框默认检索全校，例“嘉定教务”。点楼名或建筑查看详情，用「周边」找附近的校门、地铁、餐饮和自习地点。手机上拖动面板上沿调整高度。</p>
 <p class="shortcut"><kbd>/</kbd> 搜索　<kbd>+</kbd> <kbd>−</kbd> 缩放　<kbd>0</kbd> 主区　<kbd>Esc</kbd> 返回</p></section></div>
 <div>${icon('layers', 22)}<section><h3>看楼内信息</h3><p>选择「楼层一览」查看整栋楼的分布，或在校园名录中按类型筛选。名录中点「按条目」可直接对照房间、仪器和联系人。「来源」列出公开依据，活动记录不能保证房间的日常用途。</p></section></div>
 <div>${icon('star', 22)}<section><h3>收藏与个人补充</h3><p>点击星标收藏地点，在详情底部记录房间和备注。数据仅留在当前浏览器。移动文件、换设备或清理浏览器前请导出备份。</p></section></div></div>
 <div class="modalActions">${button('phonebook', '常用电话', 'lite')}${button('dataInfo', '数据与来源', 'lite')}${button('backup', '备份与导入', 'lite')}${button('dismiss', '知道了', 'primary')}</div>`);
}
function dataInfo() {
    const n = new Set(Object.values(db.refs).map(v => v[1]).filter(Boolean)).size;
    modal('数据与来源', `<h3>同济校园地图 · 非官方</h3><p>作者 <strong>hehehegfd</strong><br>${revisionStamp()}</p><p>共 ${drawn.length} 处地图位置和 ${all.length - drawn.length} 处文字地址，${counts.records} 条地点详情，${db.people.length} 条未落图名录或补充地址。链接按地址去重后共 ${n} 个。</p>
 <h3>${sites[state.site].name} · 位置依据</h3><p>${esc(sites[state.site].note)} 位置标签可打开建筑的具体来源。楼座、楼内位置与餐饮营业状态请以现场为准。</p>
 <h3>版权与许可</h3><p>© <a class="plainLink" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a>，地理数据采用 ODbL 1.0。底图取自 Geofabrik 上海区域 2026-12-28 数据。通过 YourTJ Pulse 地点文件核对 78 个相同 OSM 要素，项目采用 MIT 许可。校区分布、楼名和院系信息参考同济大学公示资料。${isLocal ? '校名、标志与校方平面图权利归原权利人，供个人核对。' : '<a class="plainLink" href="./credits.html">项目与数据许可</a>'}</p>
 <h3>地址怎样更新</h3><p>同一事项有多个门牌时，优先采用较新的校方通知。没有可比日期时，教师看本人主页的办公室栏，办事看负责部门的业务页。多校区办公、实验室和通信地址分开列出。更新时间指地图版本，实际办公安排请以所在单位为准。</p><h3>如何看房间和仪器</h3><p>楼层来自学校表格或按房号归类。未列楼层表示查到其他信息，无法确定物理楼层。课题组的人员地点仅代表各自办公室。仪器为公开目录和预约项目，一台设备可能有多项服务。“平台目录”和“联络地点”只确认所属单位。带有“活动记录”“历史地址”或“地址有分歧”的地点请事先确认。</p>${plainHelp()}
 <h3>常用资料</h3>${sourceLinks(['campus', 'map', 'hotline', 'osm', 'ytj', 'cc', 'cdept', 'time', 'food', 'chemlab', 'am', 'lib', 'hall', 'wifi', 'gate'])}
 <div class="modalActions">${button('allRefs', '全部来源', 'lite')}${button('dbExport', icon('download', 15) + '导出公开目录', 'lite')}${button('dismiss', '关闭', 'primary')}</div>`, true);
}
function allRefs() {
    modal('公开资料索引', `<p>链接需要联网。点击各楼房间右下方的「来源」可查看对应资料。</p><div class="search">${icon('search', 18)}<input id="srcQuery" type="search" placeholder="按资料名称或域名筛选" aria-label="查找来源"></div><div id="srcList"></div>`, true);
    showSources('');
}
let sourceLimit = 80;
function showSources(q, more = false) {
    if (!more)
        sourceLimit = 80;
    const found = new Set();
    const keys = Object.keys(db.refs).filter(k => {
        const [name, url] = db.refs[k];
        if (!url || found.has(url) || !norm(name + url).includes(norm(q)))
            return false;
        found.add(url);
        return true;
    }).sort((k, l) => sortName(db.refs[k][0], db.refs[l][0]));
    by('srcList').innerHTML = `<p>${keys.length} 个资料链接</p>` + sourceLinks(keys.slice(0, sourceLimit)) + (keys.length > sourceLimit ? button('moreRefs', '再看一页', 'moreStaff') : '');
}
let editEntry = null;
function noteDialog(ix) {
    const b = get(state.building);
    if (!b)
        return;
    const prior = records(b)[ix];
    editEntry = (prior === null || prior === void 0 ? void 0 : prior.k) === 'P' ? prior : null;
    const e = editEntry || {}, f = e.f || state.floor;
    const part = f === '*' ? (state.wing === '*' ? '' : state.wing) : wing(f);
    modal(editEntry ? '编辑我的补充' : '补充信息', `<form id="editForm"><h3>${esc(b.name)}</h3><p>只记录你了解的地点信息。补充内容留在此浏览器，可搜索和导出。</p>
 <div class="noteFields"><label>楼座<select name="wing">${optionList(b.id === 'life' ? { B: '医学楼辅楼' } : b.id === 'hospital' ? { A: '主楼', B: '辅楼' } : b.id === 'chem' ? { A: '化学主楼', B: '化学南楼' } : { A: 'A 楼', B: 'B 楼', C: 'C 楼', D: 'D 楼', E: 'E 楼', S: '南楼', N: '北楼' }, part, '不分楼座')}</select></label>
 <label>楼层<input name="floor" type="number" min="-9" max="99" placeholder="例 2" value="${f === '*' || !floorNum(f) ? '' : floorNum(f)}"></label>
 <label>房间或方位<input name="no" maxlength="22" placeholder="例 A218" value="${esc(e.n)}"></label></div>
 <label>名称<input name="title" required maxlength="76" placeholder="办公室、实验室或服务名称" value="${esc(e.t)}"></label>
 <label>说明<textarea name="details" rows="4" maxlength="650" placeholder="所属单位、仪器、开放时间或其他备注">${esc(e.d)}</textarea></label>
 <div class="modalActions">${editEntry ? button('deleteNote', icon('trash', 16) + '删除', 'danger', 'type="button"') : ''}${button('dismiss', '取消', 'lite', 'type="button"')}<button type="submit" class="primary">保存补充</button></div></form>`);
    $('#editForm').addEventListener('submit', ev => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const f = Number(fd.get('floor')) || 0;
        const e = validateEntry({ b: b.id, f: fd.get('wing') + f, n: fd.get('no'), t: fd.get('title'), d: fd.get('details') });
        if (!e) {
            toast('请填写有效的地点名称');
            return;
        }
        if (editEntry)
            stored.entries = stored.entries.map(old => old === editEntry ? e : old);
        else
            stored.entries.push(e);
        persist();
        dlg.close();
        showPlace(b.id, e);
        if (localOK)
            toast('个人补充已保存');
    });
}
function deleteNote() {
    if (!editEntry)
        return;
    modal('删除这条个人补充？', `<p>${esc(editEntry.t)} · 只会移除此条个人记录。</p><div class="modalActions">${button('dismiss', '取消', 'lite')}${button('confirmDelete', '删除', 'danger')}</div>`);
}
function confirmDelete() {
    if (!editEntry)
        return;
    stored.entries = stored.entries.filter(e => e !== editEntry);
    editEntry = null;
    persist();
    dlg.close();
    showPlace(state.building);
    toast('已移除这条个人补充');
}
function backup() {
    modal('备份与导入', `<h3>${stored.favorites.length} 个收藏 · ${stored.entries.length} 条个人补充</h3><p>导出 JSON 文件保留收藏和个人补充。导入时会按地点和内容合并，跳过重复项。不会导出浏览记录，也不会上传任何内容。</p>
 <p>浏览器对本地 HTML 的存储支持各异。请在换浏览器、移动文件或清理缓存前保存备份。</p>
 <div class="modalActions">${button('import', icon('upload', 16) + '导入备份', 'lite')}${button('export', icon('download', 16) + '导出备份', 'primary')}</div>`);
}
function stamp() {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join('');
}
function publicExport() {
    const meta = Object.assign(Object.assign({}, db), { places: db.places.map(b => (Object.assign(Object.assign(Object.assign({}, b), (b.mapxy ? { x: b.mapxy[0], y: b.mapxy[1] } : {})), { r: b.r.filter(e => !e.s.includes('user')) }))), refs: Object.fromEntries(Object.entries(db.refs).filter(([k]) => k !== 'user')), zones, types, notes: '同济校园地图，作者 hehehegfd。x、y 为分校区导览图坐标。若有 ll，其顺序为 WGS84 经度、纬度。地理数据 © OpenStreetMap contributors（ODbL 1.0）。f 为楼座与楼层，0 为未注明。n 为房号或位置，k 为类型，t 为标题，d 为说明，s 为来源编号。' });
    // The offline edition includes private context. Strip it without shifting public desk links.
    if (isLocal) {
        const offsets = new Map(db.places.map(b => [b.id, b.r.filter(e => e.s.includes('user')).length]));
        meta.schools = db.schools.map(row => row.desk ? Object.assign(Object.assign({}, row), { desk: row.desk.map(([id, i]) => [id, i - offsets.get(id)]) }) : row);
        for (const b of meta.places) {
            const shift = offsets.get(b.id);
            if (b.retired)
                b.retired = b.retired.map(n => n - shift);
            if (b.moved)
                b.moved = Object.fromEntries(Object.entries(b.moved).map(([key, [id, f, n]]) => {
                    const [oldFloor, old] = key.split('/');
                    return [oldFloor + '/' + (Number(old) - shift), [id, f, n - offsets.get(id)]];
                }));
        }
    }
    download('同济校园公开目录_' + stamp() + '_v3.json', meta);
}
by('importfile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file)
        return;
    try {
        if (file.size > 6000000)
            throw Error();
        const raw = JSON.parse(await file.text());
        if (!['siping-user-v1', 'tongji-user-v2'].includes(raw.type) || !Array.isArray(raw.favorites) || !Array.isArray(raw.entries))
            throw Error();
        let fav = uniq(raw.favorites.filter(k => ids.has(k) && !stored.favorites.includes(k)));
        let known = new Set(stored.entries.map(e => JSON.stringify(e)));
        let items = raw.entries.map(validateEntry).filter(e => { if (!e)
            return false; let s = JSON.stringify(e); if (known.has(s))
            return false; known.add(s); return true; });
        if (stored.entries.length + items.length > 3000)
            throw Error();
        stored.favorites.push(...fav);
        stored.entries.push(...items);
        persist();
        dlg.close();
        renderPanel();
        if (localOK)
            toast('已合并 ' + fav.length + ' 个收藏和 ' + items.length + ' 条个人补充。');
    }
    catch (_a) {
        modal('无法导入', '<p>请使用此地图导出的个人备份 JSON，文件应小于 6 MB，合并后不超过 3000 条补充。</p>' + button('backup', '返回', 'primary'));
    }
});
dlg.addEventListener('click', e => {
    if (e.target !== dlg)
        return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dlg.close();
});
const civilSummary = {
    'A-1': '教学创新基地与观摩空间', A1: '教务、团委、学工、A101 报告厅', A2: '学院办公室、A205 和 A218 会议室', A3: '建工系办、A305 和 A313 研讨会场', A4: '建筑工程系教研办公', A5: '钢结构期刊编辑部、建工系教研办公', A6: '建筑工程系教研办公', A7: '建筑工程系教研办公', A8: 'A804 会议室、建工系教研办公',
    B1: '辅导员办公室、CAI 实验室', B2: '防灾系、期刊中心、B203 会议室', B3: '学院综合管理、防灾系教研办公', B4: '结构防灾减灾工程系教研办公', B5: 'B504 会议室、防灾系教研办公', B6: 'B605 团学活动记录', B7: '地质与水利工程系教研办公'
};
function floorChart(b) {
    const rr = records(b);
    const wings = uniq(rr.map(e => wing(e.f))).sort((a, b) => b ? (!a ? 1 : sortName(a, b)) : -1);
    const blocks = wings.map(w => {
        const section = rr.filter(q => wing(q.f) === w);
        const levels = uniq(section.map(q => q.f)).sort((a, c) => Number(!floorNum(a)) - Number(!floorNum(c)) || floorCmp(a, c));
        const rows = levels.map(f => {
            const group = section.filter(q => q.f === f).sort((a, c) => (a.tag === '线索') - (c.tag === '线索') || rankRoom(a, c));
            const rooms = uniq(group.map(q => q.n).filter(Boolean)).sort(sortName).join('、');
            const names = uniq(group.slice().sort((x, y) => Number(x.k === 'T') - Number(y.k === 'T')).map(q => q.t.split(' · ')[0]));
            const label = b.id === 'civil' && civilSummary[f] || names.slice(0, 3).join('、') + (names.length > 3 ? '等' : '');
            const nn = group.filter(x => x.k === 'T').length;
            const sub = (nn ? nn + ' 条教师记录 · ' : '') + (rooms || group.length + ' 条详情');
            return button('toFloor', `<strong>${floorNum(f) ? floorNum(f) < 0 ? '−' + Math.abs(floorNum(f)) + 'F' : floorName(f, true) : '其他'}</strong><span><b>${esc(label)}</b><small>${esc(sub)}</small></span>${icon('right', 14)}`, 'chartLine' + (state.floor === f ? ' current' : ''), `data-value="${f}" title="${esc(label + '　' + sub)}"`);
        }).join('');
        return `<section>${wings.length > 1 || w ? `<h3>${esc(wingName(b, w))}<small>${section.length} 条</small></h3>` : ''}${rows}</section>`;
    }).join('');
    modal(b.name + ' · 楼层一览', `<p class="chartTip">选择楼层可查办公室、教师与来源。楼层按校方说明或房间编号归类，仅展示有资料的楼层。</p><div class="floorChart${wings.length > 1 ? ' split' : ''}">${blocks}</div>`, true);
    dlg.classList.add('chartBox');
}
const campusLines = [
    ['学校总机', '65982200', '总机 查号 联系电话 大学总机'],
    ['校园安全求助', '65982404 65980110', '保卫处 校内报警 保安', 'police'],
    ['校内急诊', '65980120', '急诊电话 医院', 'hospital'],
    ['门诊服务台', '65988837', '校医院 门诊部', 'hospital'],
    ['大学生医保咨询', '65988823', '医保政策 医保卡 报销', 'hospital'],
    ['失物招领', '65987516', '失物招领 丢东西 捡到 寻物 丢失 遗失'],
    ['户籍业务', '65982850', '户口 户政', 'police'],
    ['学生心理咨询', '65983723', '心理健康 预约 心理中心', 'jingwei'],
    ['学生资助', '65983932', '助学金 奖学金 贷款 勤工助学', 'shan'],
    ['学业发展与指导', '65984544', '同舟助飞 学业指导', 'shan'],
    ['就业指导', '65981173 65983558', '就业中心 毕业 就业咨询', 'jingwei'],
    ['学生社区管理育人', '65982977', '社区服务'],
    ['学工系统咨询', '65983280', '学工部 信息化 学生大数据'],
    ['四平路宿舍', '65983080', '宿舍 退宿 入住 调宿 门禁 转宿', 'dormsw3'],
    ['彰武宿舍', '65980564', '宿舍 退宿 入住 调宿 门禁 彰园'],
    ['住宿费查询', '65983518', '住宿费 宿舍缴费', 'dormsw3'],
    ['留学生住宿', '65983001', '留学生公寓 国际学生住宿 总台', 'international'],
    ['后勤服务', '65981234', '后勤热线 报修 保障', 'xi'],
    ['水电保障值班', '65982640', '24小时 水电报修 漏水 停电 断电 没水', 'xi'],
    ['网络咨询', '65989006', '上网 网络 校园网 Wi-Fi 无线网', 'info'],
    ['图书馆咨询', '65983994', '借书 还书 阅读', 'lib'],
    ['经费报销与付款', '65985989', '财务处 经费 付款 财务报销'],
    ['学杂费缴纳', '65981532 65984345', '学费 缴费 财务处'],
    ['本科生招生', '65982643', '本科招生 招生办 本招办'],
    ['研究生招生', '65982944', '研究生招生办 研招办 招生咨询'],
    ['嘉定网络咨询', '69584635', '校园网 网络', 'jd_fu'],
    ['沪西网络咨询', '51030217', '校园网 网络', 'hx_net'],
    ['沪西能源办', '51030551', '用水 用电', 'hx_energy'],
    ['临港基地行政', '20926950', '海洋', 'lg_lab']
];
function dialLine([label, numbers, terms, id]) {
    const b = get(id);
    return `<div class="dialLine"><span>${esc(label)}</span><div>${numbers.split(' ').map(n => `<a href="tel:021${n}">${icon('tel', 12)}021-${n}</a>`).join('')}</div>${b ? button('linePlace', icon('pin', 15), 'lite', `data-id="${id}" aria-label="查看${esc(b.name)}" title="相关地点 · ${esc(b.name)}"`) : '<i></i>'}</div>`;
}
function lookupLines(q) {
    const word = norm(q).replace(/(联系电话|电话号码|咨询电话|电话|号码)$/, '').replace(/^021/, '');
    if (!word)
        return q ? [] : campusLines;
    return campusLines.filter(([k, n, t]) => norm(k + n + t).includes(word));
}
function lineResults() {
    const ls = lookupLines(by('telQuery').value);
    by('telRows').innerHTML = ls.map(dialLine).join('') || '<p>未找到号码，请试试服务名称。</p>';
}
function phonebook(t = '') {
    modal('常用电话', `<div class="search">${icon('search', 18)}<input id="telQuery" type="search" placeholder="搜索事项或号码" value="${esc(t)}" aria-label="搜索常用电话"></div><p>未注明校区的号码以校本部或校级部门为主。点击号码可拨号。定位图标会打开相关楼宇，部分咨询电话没有固定接待窗口。</p><div id="telRows"></div><h3 class="dialRef">电话来源</h3>${sourceLinks(['hot', 'hotline', 'campusline', 'dorm', 'dorm1', 'hxnet', 'hxpower', 'mlabadm'])}`);
    lineResults();
}
function dormLines(b) {
    if (b.site !== 'sp' || b.c !== 'home' || ['international', 'dormsw3'].includes(b.id))
        return '';
    const codes = b.z === 'z' ? ['65980564', '65981234'] : ['65983080', '65983518', '65981234'];
    return `<section class="room dormGuide"><b>${b.z === 'z' ? '彰武片区' : '四平路校区'}住宿服务</b><p>入住、调宿、退宿及门禁请先联系公寓服务。下方号码供片区咨询使用。</p>${codes.map(k => dialLine(campusLines.find(l => l[1] === k))).join('')}<div class="roomFoot">${button('phonebook', icon('tel', 13) + '所有常用电话与来源', 'source')}</div></section>`;
}
function redrawDetail() {
    renderPanel();
    syncLocation();
}
function listSelect(k, r) {
    const act = k === 'listzone' ? 'zone' : k === 'listkind' ? 'filter' : '';
    if (k === 'unitScope') {
        schoolList();
        return;
    }
    if (k === 'pDept' || k === 'pOnly') {
        staffResults();
        return;
    }
    if (k === 'listzone' || k === 'dirZone') {
        const dir = k === 'dirZone';
        state[dir ? 'dirSite' : 'scope'] = r === '*' ? (dir ? '' : '*') : r.startsWith('@') ? r.slice(1) : '';
        state[dir ? 'dirZone' : 'zone'] = r === '*' || r.startsWith('@') ? '' : r;
        if (dir)
            indexResults();
        else
            renderPanel(true);
        return;
    }
    if (act) {
        state[act] = r;
        renderPanel(true);
        return;
    }
    if (['dirZone', 'dirKind', 'dirCat', 'dirDetail', 'dirContact'].includes(k)) {
        state[k] = r;
        indexResults();
    }
}
document.addEventListener('change', e => listSelect(e.target.id, e.target.type === 'checkbox' ? e.target.checked : e.target.value));
document.addEventListener('click', ev => {
    var _a;
    const el = ev.target.closest('button[data-act]');
    if (!ev.target.closest('.areas,#legend,.legendBtn'))
        closePop();
    if (!el)
        return;
    ev.preventDefault();
    const { act, id, ri, value, term, c, area } = el.dataset;
    const b = get(state.building), r = b ? records(b) : [], target = get(id);
    switch (act) {
        case 'site':
            changeSite(id);
            break;
        case 'geoInfo':
            if (b)
                geoInfo(b);
            break;
        case 'road':
            streetFocus(id, term);
            break;
        case 'schools':
            schools();
            break;
        case 'schoolsBack':
            schools('', '', true);
            break;
        case 'schoolPage':
            schoolPage(+ri);
            break;
        case 'schoolStaff':
            openSchoolStaff(+ri);
            break;
        case 'schoolPlace':
            dlg.close();
            showPlace(id);
            break;
        case 'people':
            people(term || '');
            break;
        case 'personDetail':
            personDetail(+ri);
            break;
        case 'returnStaff':
            staffBack();
            break;
        case 'moreStaff':
            staffMax += 48;
            staffResults(true);
            break;
        case 'linkedRoom':
            goRoom(id, +ri);
            break;
        case 'moreRefs':
            sourceLimit += 80;
            showSources(by('srcQuery').value, true);
            break;
        case 'browseType':
            headPage();
            state.filter = value;
            state.scope = value === 'G' ? '*' : '';
            if (mobile())
                setSheet('large');
            renderPanel(true);
            break;
        case 'mapLink':
            if (isLocal)
                layer('real');
            else
                openPlan();
            break;
        case 'switchNames': {
            const show = map.classList.toggle('nolabel');
            el.classList.toggle('on', show);
            el.setAttribute('aria-pressed', String(show));
            el.innerHTML = icon('layers', 15) + (show ? '显示楼名' : '隐藏楼名');
            break;
        }
        case 'share':
            sharePlace();
            break;
        case 'home':
        case 'explore':
            headPage();
            break;
        case 'index':
            if (state.nav !== 'index') {
                state.dirSite = state.scope === '*' ? '' : state.scope || (!state.q && state.cat ? state.site : '');
                state.dirQuery = state.q;
                state.dirCat = state.cat;
                state.dirKind = state.filter;
                state.dirZone = state.zone;
                state.dirDetail = false;
                state.dirFlat = false;
                state.dirContact = false;
                state.dirLimit = 90;
            }
            headPage('index');
            break;
        case 'fav':
            headPage('fav');
            break;
        case 'help':
            help();
            break;
        case 'phonebook':
            phonebook(term || '');
            break;
        case 'linePlace':
            dlg.close();
            showPlace(id, null, 'related');
            break;
        case 'dataInfo':
            dataInfo();
            break;
        case 'allRefs':
            allRefs();
            break;
        case 'dbExport':
            publicExport();
            break;
        case 'dismiss':
            dlg.close();
            break;
        case 'popular':
        case 'recent':
            state.tab = act;
            renderPanel();
            break;
        case 'clearRecent':
            stored.recent = [];
            persist();
            renderPanel();
            break;
        case 'cat':
        case 'lcat':
            quickCat(c === 'place' ? 'sport' : c);
            break;
        case 'place':
            showPlace(id, null, el.closest('#pins') ? 'map' : 'list');
            break;
        case 'hit':
            showPlace(id, records(target)[+ri] || null);
            break;
        case 'allhits':
            showPlace(id, null, 'list', ((_a = previousResults.find(v => v.b.id === id)) === null || _a === void 0 ? void 0 : _a.hits) || []);
            break;
        case 'related':
            showPlace(id, null, 'related');
            break;
        case 'back':
            back();
            break;
        case 'star':
            starClick(id);
            break;
        case 'saved':
        case 'notes':
            state.favMode = act === 'notes' ? 'notes' : 'favorites';
            renderPanel(true);
            break;
        case 'around':
            aroundToggle();
            break;
        case 'nearType':
            state.nearType = value;
            renderPanel();
            fitHits(areaContext(b));
            break;
        case 'recenter':
            if (b) {
                if (mobile())
                    setSheet('mid');
                if (state.around)
                    fitHits(areaContext(b));
                else
                    toB(b);
            }
            break;
        case 'serve':
            state.openNow = !state.openNow;
            renderPanel(true);
            break;
        case 'wing':
            state.wing = value;
            state.floor = '*';
            state.kind = '';
            state.highlight = null;
            redrawDetail();
            break;
        case 'floorChart':
            if (b)
                floorChart(b);
            break;
        case 'toFloor':
            dlg.close();
            state.wing = wing(value);
            state.highlightList = [];
            if (mobile())
                setSheet('large');
        case 'floor':
            state.floor = value;
            state.kind = '';
            state.highlight = null;
            redrawDetail();
            break;
        case 'kind':
            state.kind = value;
            state.highlight = null;
            redrawDetail();
            break;
        case 'showAll':
            state.highlight = null;
            state.wing = state.floor = '*';
            state.kind = '';
            state.highlightList = [];
            redrawDetail();
            break;
        case 'removeFilter':
            state.scope = state.cat = state.zone = state.filter = '';
            state.openNow = false;
            renderPanel(true);
            if (startTab())
                fitArea();
            break;
        case 'clear':
            if (state.building) {
                clearDetail();
                state.fromIndex = false;
            }
            query.value = state.q = '';
            renderPanel(true);
            if (startTab())
                fitArea();
            query.focus();
            break;
        case 'byEntry':
        case 'byPlace':
            state.dirFlat = act === 'byEntry';
            state.dirLimit = 90;
            renderIndex();
            break;
        case 'moreItems': {
            const old = by('dirScroll').scrollTop;
            state.dirLimit += 90;
            entryList(previousResults);
            by('dirScroll').scrollTop = old;
            break;
        }
        case 'dirReset':
            state.dirSite = '';
            state.dirContact = false;
            state.dirLimit = 90;
            state.dirQuery = state.dirZone = state.dirKind = state.dirCat = '';
            state.dirDetail = false;
            renderIndex();
            break;
        case 'example':
            if (dlg.open)
                dlg.close();
            headPage();
            query.value = term;
            displaySearch();
            break;
        case 'legend':
            pop(by('legend'), el);
            break;
        case 'district':
            if (mobile() && state.sheet === 'large') {
                setSheet('mid');
            }
            pop(by('arealist'), el);
            break;
        case 'area':
            closePop();
            fitArea(area);
            if (mobile() && state.sheet === 'large') {
                setSheet('mid');
                fitArea(area);
            }
            break;
        case 'plus':
        case 'minus':
            zoomAt(view.w / 2, view.h / 2, act === 'plus' ? 1.42 : 1 / 1.42);
            break;
        case 'reset':
        case 'allmap':
            fitArea(act === 'reset' ? 'm' : 'all');
            break;
        case 'draw':
        case 'real':
            layer(act);
            break;
        case 'expand':
            togglePanel();
            break;
        case 'pull':
            if (!(grip === null || grip === void 0 ? void 0 : grip.moved))
                setSheet(state.sheet === 'mid' ? 'large' : 'mid');
            break;
        case 'collapse':
            setSheet('small');
            break;
        case 'sources':
            detailSources(ri === undefined ? -1 : +ri);
            break;
        case 'copyRoom':
            if (r[+ri])
                copy('同济大学' + areaName(b) + ' · ' + address(b, r[+ri], true) + ' · ' + r[+ri].t + (r[+ri].ph ? ' · ' + r[+ri].ph.split(' ').map(v => '021-' + v).join(' / ') : ''));
            break;
        case 'copyB':
            copy('同济大学' + areaName(b) + ' · ' + (b.offmap ? '未落图' : zones[b.z]) + ' · ' + b.name + (state.floor !== '*' ? ' · ' + (wing(state.floor) ? wingName(b, wing(state.floor)) + ' ' : '') + floorName(state.floor) : '') + '\n' + b.desc);
            break;
        case 'note':
            noteDialog(-1);
            break;
        case 'editNote':
            noteDialog(+ri);
            break;
        case 'deleteNote':
            deleteNote();
            break;
        case 'confirmDelete':
            confirmDelete();
            break;
        case 'backup':
            backup();
            break;
        case 'export':
            download('同济地图个人备份_' + stamp() + '_v2.json', { type: 'tongji-user-v2', favorites: stored.favorites, entries: stored.entries });
            break;
        case 'import':
            by('importfile').click();
            break;
    }
});
let composing = false;
query.addEventListener('compositionstart', () => composing = true);
query.addEventListener('compositionend', () => { composing = false; displaySearch(); });
query.addEventListener('input', () => { if (!composing)
    displaySearch(); });
query.addEventListener('focus', () => { if (mobile())
    setSheet('large'); });
directory.addEventListener('input', e => { if (e.target.id === 'dirQuery') {
    state.dirQuery = e.target.value;
    indexResults();
} });
dlg.addEventListener('input', e => { if (e.target.id === 'unitQuery')
    schoolList(); if (e.target.id === 'pQuery')
    staffResults(); if (e.target.id === 'srcQuery')
    showSources(e.target.value); if (e.target.id === 'telQuery')
    lineResults(); });
panel.addEventListener('mouseover', e => { var _a; if (e.pointerType === 'touch')
    return; hoverAt((_a = e.target.closest('[data-hid]')) === null || _a === void 0 ? void 0 : _a.dataset.hid); });
panel.addEventListener('mouseleave', () => hoverAt(null));
document.addEventListener('keydown', ev => {
    var _a;
    if (dlg.open || ev.isComposing || ev.altKey || ev.metaKey || ev.ctrlKey)
        return;
    const input = ev.target.closest('input,select,textarea');
    if (ev.key === 'Enter' && ['query', 'dirQuery'].includes(ev.target.id) && previousResults.length) {
        ev.preventDefault();
        let r = previousResults[0];
        showPlace(r.b.id, r.direct ? null : r.hits[0] || null);
        return;
    }
    if (ev.key === 'Enter' && ev.target === query && !previousResults.length && $('.dialSuggest')) {
        ev.preventDefault();
        $('.dialSuggest').click();
        return;
    }
    if (ev.key === 'Escape') {
        ev.preventDefault();
        if (!by('arealist').hidden || !by('legend').hidden)
            closePop();
        else if (state.building)
            back();
        else if (state.nav !== 'explore' || !startTab())
            headPage();
        else {
            (_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.blur();
            if (mobile())
                setSheet('mid');
        }
        return;
    }
    if (input)
        return;
    if (ev.key === '/') {
        ev.preventDefault();
        if (state.nav === 'index') {
            by('dirQuery').focus();
            by('dirQuery').select();
        }
        else {
            togglePanel(false);
            query.focus();
            query.select();
        }
        return;
    }
    if (state.nav === 'index')
        return;
    if (['-', '+', '_', '='].includes(ev.key)) {
        ev.preventDefault();
        zoomAt(view.w / 2, view.h / 2, '=+'.includes(ev.key) ? 1.4 : 1 / 1.4);
    }
    if (ev.key === '0')
        fitArea('m');
});
window.addEventListener('hashchange', openRoute);
function adapt() { setSheet('mid'); togglePanel(false); layoutMap(); }
if (screenQ.addEventListener)
    screenQ.addEventListener('change', adapt);
else
    screenQ.addListener(adapt);
makeLabels();
setSheet('mid');
viewRead();
fitArea('m');
renderPanel();
openRoute();
if (window.ResizeObserver) {
    const watchSize = new ResizeObserver(() => layoutMap());
    watchSize.observe(viewport);
}
else
    window.addEventListener('resize', () => layoutMap());
document.documentElement.classList.add('ready');
by('boot').hidden = true;
setInterval(() => {
    var _a, _b;
    if (state.nav === 'index' || dlg.open)
        return;
    if (state.cat === 'food' || ((_a = get(state.building)) === null || _a === void 0 ? void 0 : _a.c) === 'food') {
        const y = (_b = $('.scrollbox')) === null || _b === void 0 ? void 0 : _b.scrollTop;
        renderPanel();
        if (y)
            $('.scrollbox').scrollTop = y;
    }
}, 60000);
