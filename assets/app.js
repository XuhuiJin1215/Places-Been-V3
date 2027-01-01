/* Places Been — map, routes, journal and stats. Data comes from assets/data.js (built by build.py). */
(() => {
'use strict';
const D = window.DATA, B = window.BASEMAP, A1 = window.ADMIN1 || { features: [] };
let LANG = 'en';
let TAB = 'trips';
let SEL = null;            // {type:'trip'|'place', id}
let YR = null;             // [from,to] or null
const SHOW = { flight: 1, train: 1, road: 1, ferry: 1, unknown: 1, cities: 1, home: 1, sites: 1, transfer: 1, flags: 0, names: 1, divisions: 1 };   // what the map draws
try { Object.assign(SHOW, JSON.parse(localStorage.getItem('pb-show') || '{}')); } catch (e) {}
let OPEN = true;           // panel open
let OPENY = null;          // journal years left open; starts with the latest year only
let TILES = true;          // online detail tiles usable

const STR = {
  en: { title:'Places Been', tabTrips:'Journal', tabPlaces:'Places', tabLife:'Life', tabStats:'Stats', countries:'Countries', cities:'Cities', trips:'Trips', km:'km',
    back:'Journal', atHome:n=>n===1?'outing':'outings', away:n=>n===1?'trip':'trips', connections:'Connections', citiesIn2:(n,m)=>n+(n===1?' city':' cities')+' in '+m+(m===1?' country':' countries'), homeSpan:(a,b)=>b?'Home, '+a+' – '+b:'Home since '+a, regular:'Regular', nVisits:(n,y)=>n+' visits, last '+y, kmIn:(k,n)=>k+' km in '+n+(n===1?' trip':' trips'), regulars:'Regular haunts', sometime:'Sometime in', dayOut:'Day out', homeSince:'Home', livedHere:'Years here', tripsOut:'Trips out', inJournal:n=>'+'+n+' more in the Journal', yearsN:n=>n+(n===1?' year':' years'), outings:'outings', tripsFrom:'Trips from here', reached:'Places reached from here', firstV:'First visit', lastV:'Last visit', arrived:'Arrived by', linked:'Connected to', presence:'Presence by year', tripsHere:'Trips here', kLandmark:'Landmarks', kMuseum:'Museums and galleries', kCampus:'Universities', kPark:'Parks and gardens', kNature:'Nature and scenery', kStadium:'Stadiums', kReligious:'Temples and churches', kAirport:'Airports', kTown:'Towns and districts', kOther:'Other', partOf:'Includes', homeYear:'home', more:n=>'+'+n+' more', backPlaces:'All places', backLife:'Life', backStats:'Stats', route:'Route', places:'Places visited', visits:'Visits', sites:'Sites here',
    legs:'legs', stops:'places', allYears:'All years', clear:'Show all years', search:'Search a city or site', recurring:'Recurring', ret:'return',
    transfer:'Transfer only', present:'present', vague:'vague', undated:'Undated', hide:'Hide panel', show:'Show panel',
    flight:'Flight', train:'Train', road:'Road', ferry:'Ferry', unknown:'Unknown', city:'Visited city', transferPt:'Transfer point', home:'Home',
    tourism:'Tourism', personal:'Personal', matchday:'Matchday', business:'Business', school:'School', university:'University', work:'Work',
    visitsN:n=>n+(n===1?' visit':' visits'), tripsN:n=>n+(n===1?' trip':' trips'), citiesN:n=>n+(n===1?' city':' cities'), timesN:n=>n+(n===1?' time':' times'), onTrip:'Trip',
    routes:'Routes', flags:'Flags', placesG:'Places', other:'Also show', names:'Names', siteL:'Sites', divL:'Visited divisions', start:'start', end:'back home', transferS:'transfer', elsewhere:'Elsewhere', share:'Distance by transport', countriesN:n=>n+(n===1?' country':' countries'), sitesN:n=>n+(n===1?' site':' sites'), divisions:'Divisions', divVisited:'Divisions visited', notVisited:'Not yet visited', citiesIn:'Cities',
    sitesT:'Sites', flightsT:'Flights', daysT:'Days away', discovery:'Places discovered', cumCities:'Cities', cumCountries:'Countries',
    byMode:'Distance by transport', perYear:'Trips per year', why:'What the visits were for', topCities:'Most visited cities', topCountries:'Countries by cities visited',
    records:'Records', longestTrip:'Longest trip', longestFlight:'Longest flight', farthest:'Farthest from home', north:'Northernmost', south:'Southernmost', east:'Easternmost', west:'Westernmost',
    busiest:'Busiest year', topSite:'Most visited site', topAirport:'Most used airport', days:'days', daysNote:'Days away counts only trips with exact start and end dates.', table:'Year', flightsN:n=>n+' flights' },
  zh: { title:'足迹', tabTrips:'日志', tabPlaces:'地点', tabLife:'居住', tabStats:'统计', countries:'国家/地区', cities:'城市', trips:'旅程', km:'公里',
    back:'日志', atHome:n=>'次本地出行', away:n=>'次旅程', connections:'往来', citiesIn2:(n,m)=>m+' 个国家/地区的 '+n+' 座城市', homeSpan:(a,b)=>b?'居住：'+a+' – '+b:a+' 起居住', regular:'常去', nVisits:(n,y)=>n+' 次，最近 '+y, kmIn:(k,n)=>n+' 次旅程共 '+k+' 公里', regulars:'常去之处', sometime:'某时', dayOut:'一日游', homeSince:'居住', livedHere:'居住年数', tripsOut:'外出旅程', inJournal:n=>'另有 '+n+' 次，见日志', yearsN:n=>n+' 年', outings:'次本地出行', tripsFrom:'由此出发的旅程', reached:'由此到达的地方', firstV:'首次到访', lastV:'最近到访', arrived:'到达方式', linked:'往来城市', presence:'逐年足迹', tripsHere:'到此的旅程', kLandmark:'地标', kMuseum:'博物馆与美术馆', kCampus:'高校', kPark:'公园与园林', kNature:'自然风光', kStadium:'体育场', kReligious:'寺庙与教堂', kAirport:'机场', kTown:'城镇与街区', kOther:'其他', partOf:'包含', homeYear:'居住', more:n=>'另有 '+n+' 项', backPlaces:'全部地点', backLife:'居住', backStats:'统计', route:'路线', places:'到访地点', visits:'到访记录', sites:'此地景点',
    legs:'段', stops:'处', allYears:'全部年份', clear:'显示全部年份', search:'搜索城市或景点', recurring:'多次', ret:'返程',
    transfer:'仅中转', present:'至今', vague:'不确定', undated:'日期不详', hide:'收起面板', show:'展开面板',
    flight:'航班', train:'火车', road:'公路', ferry:'渡轮', unknown:'未知', city:'到访城市', transferPt:'中转点', home:'居住地',
    tourism:'游览', personal:'私人', matchday:'观赛', business:'商务', school:'中小学', university:'大学', work:'工作',
    visitsN:n=>n+' 次到访', tripsN:n=>n+' 次旅程', citiesN:n=>n+' 座城市', timesN:n=>n+' 次', onTrip:'旅程',
    routes:'路线', flags:'旗帜', placesG:'地点', other:'其他', names:'地名', siteL:'景点', divL:'到访行政区', start:'出发', end:'返回', transferS:'中转', elsewhere:'其他', share:'各交通方式里程', countriesN:n=>n+' 个国家/地区', sitesN:n=>n+' 处景点', divisions:'行政区', divVisited:'到访行政区', notVisited:'尚未到访', citiesIn:'城市',
    sitesT:'景点', flightsT:'航班', daysT:'在外天数', discovery:'新到访地点', cumCities:'城市', cumCountries:'国家/地区',
    byMode:'各交通方式里程', perYear:'每年旅程数', why:'到访目的', topCities:'到访最多的城市', topCountries:'各国到访城市数',
    records:'纪录', longestTrip:'最长旅程', longestFlight:'最长航班', farthest:'离家最远', north:'最北', south:'最南', east:'最东', west:'最西',
    busiest:'最繁忙年份', topSite:'到访最多的景点', topAirport:'最常用机场', days:'天', daysNote:'在外天数仅统计起止日期明确的旅程。', table:'年份', flightsN:n=>n+' 个航班' }
};
const t = k => STR[LANG][k] ?? k;
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const ISON = {cn:'156',us:'840',ca:'124',kr:'410',au:'036',nz:'554',hk:'344',mo:'446',ae:'784',gr:'300',it:'380',va:'336',es:'724',pt:'620',tr:'792',th:'764',gb:'826',ie:'372',fr:'250',ch:'756',nl:'528',fi:'246',jp:'392',ma:'504',mt:'470',gi:'292',gg:'831',je:'832',im:'833'};
const ISO3 = {cn:'CHN',us:'USA',ca:'CAN',kr:'KOR',au:'AUS',nz:'NZL',hk:'HKG',mo:'MAC',ae:'ARE',gr:'GRC',it:'ITA',va:'VAT',es:'ESP',pt:'PRT',tr:'TUR',th:'THA',gb:'GBR',ie:'IRL',fr:'FRA',ch:'CHE',nl:'NLD',fi:'FIN',jp:'JPN',ma:'MAR',mt:'MLT',gi:'GIB',gg:'GGY',je:'JEY',im:'IMN'};
const MODES = ['flight','train','road','ferry','unknown'];
const MCOL = {flight:'#b0442c',train:'#0f8a74',road:'#b88410',ferry:'#3572b8',unknown:'#7d7466'};
const MDASH = {flight:[3,2.2],ferry:[0.6,1.8]};
const INK = '#2b2620', ACC = '#b0442c';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const flag = (cc, cls = '') => ISO3[cc] ? `<img class="flag ${cls}" src="flags/${ISO3[cc]}.png" alt="" loading="lazy">` : '';

/* ---------- places ---------- */
const P = {};
D.places.forEach(p => { p.lat = p.lat ? +p.lat : null; p.lng = p.lng ? +p.lng : null; P[p.id] = p; });
const nm = p => (LANG === 'zh' && p.name_zh) ? p.name_zh : p.name_en;
const short = p => nm(p).replace(/^([A-Z]{3}) - .*/, '$1');
const up = (id, test) => { let p = P[id]; while (p && !test(p)) p = P[p.parent_id]; return p || null; };
const locOf = id => up(id, p => p.type === 'locality');
const cityOf = id => { const l = locOf(id); return l ? (l.city_id || l.id) : null; };
const countryOf = id => { let p = P[id]; while (p && p.parent_id) p = P[p.parent_id]; return p ? p.id : null; };
const coord = id => { const p = up(id, q => q.lat != null); return p ? [p.lng, p.lat] : null; };
const SEP = () => LANG === 'zh' ? '，' : ', ';
const crumbs = id => { const out = []; let p = P[P[id].parent_id]; while (p) { out.push(nm(p)); p = P[p.parent_id]; } return [...new Set(out)].join(SEP()); };
const sect = (label, n) => `<div class="sect"><span>${label}</span>${n != null ? `<b>${n}</b>` : ''}</div>`;
const homeSpan = st => t('homeSpan')(f1(st.ds.a), st.de ? f1(st.de.b || st.de.a) : '');

/* ---------- dates ---------- */
const lo = s => s.length === 4 ? s + '-01-01' : s.length === 7 ? s + '-01' : s;
const hi = s => s.length === 4 ? s + '-12-31' : s.length === 7 ? s + '-31' : s;
function parse(s) {
  if (!s) return null;
  const [a, b] = s.includes('~') ? s.split('~') : [s, s];
  return { a, b, from: lo(a), to: b ? hi(b) : '', open: s.endsWith('~') };
}
function f1(s) {
  const [y, m, d] = s.split('-');
  if (LANG === 'zh') return y + '年' + (m ? +m + '月' : '') + (d ? +d + '日' : '');
  return (d ? +d + ' ' : '') + (m ? MON[m - 1] + ' ' : '') + y;
}
// short form for a trip page: day and month only, unless the trip spans more than one year
function fmtS(d, tr) {
  const full = fmt(d); if (!d || !tr || tr.d.open || tr.d.a.slice(0, 4) !== tr.d.b.slice(0, 4)) return full;
  const y = tr.d.a.slice(0, 4); return LANG === 'en' ? full.replace(new RegExp('\\s*' + y + '$'), '') : full.replace(new RegExp('^' + y + '年'), '');
}
function fmt(d) {
  if (!d) return t('undated');
  if (d.open) return f1(d.a) + ' –';
  if (d.a === d.b) return f1(d.a);
  const [ya, ma, da] = d.a.split('-'), [yb, mb, db] = d.b.split('-');
  if (LANG === 'en') {
    if (da && db && ya === yb) return ma === mb ? `${+da}–${+db} ${MON[ma - 1]} ${ya}` : `${+da} ${MON[ma - 1]} – ${+db} ${MON[mb - 1]} ${ya}`;
    if (!da && !db && ma && mb && ya === yb) return `${MON[ma - 1]}–${MON[mb - 1]} ${ya}`;
    if (!ma && !mb) return `${ya}–${yb}`;
  } else {
    if (da && db && ya === yb) return ma === mb ? `${ya}年${+ma}月${+da}–${+db}日` : `${ya}年${+ma}月${+da}日–${+mb}月${+db}日`;
    if (!da && !db && ma && mb && ya === yb) return `${ya}年${+ma}–${+mb}月`;
    if (!ma && !mb) return `${ya}–${yb}年`;
  }
  return f1(d.a) + ' – ' + f1(d.b);
}
const exact = s => s && s.length === 10;

/* ---------- geometry ---------- */
const R = Math.PI / 180;
function hav(a, b) {
  const dφ = (b[1] - a[1]) * R, dλ = (b[0] - a[0]) * R;
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.sin(dλ / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function arc(a, b) {
  const km = hav(a, b), n = Math.max(2, Math.min(72, Math.ceil(km / 120)));
  const toV = p => [Math.cos(p[1] * R) * Math.cos(p[0] * R), Math.cos(p[1] * R) * Math.sin(p[0] * R), Math.sin(p[1] * R)];
  const A = toV(a), Bv = toV(b), w = Math.acos(Math.max(-1, Math.min(1, A[0] * Bv[0] + A[1] * Bv[1] + A[2] * Bv[2])));
  if (w < 1e-6) return [a, b];
  const out = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, s1 = Math.sin((1 - f) * w) / Math.sin(w), s2 = Math.sin(f * w) / Math.sin(w);
    const v = [s1 * A[0] + s2 * Bv[0], s1 * A[1] + s2 * Bv[1], s1 * A[2] + s2 * Bv[2]];
    let lng = Math.atan2(v[1], v[0]) / R; const lat = Math.atan2(v[2], Math.hypot(v[0], v[1])) / R;
    if (out.length) { const prev = out[out.length - 1][0]; while (lng - prev > 180) lng -= 360; while (lng - prev < -180) lng += 360; }
    out.push([+lng.toFixed(4), +lat.toFixed(4)]);
  }
  return out;
}
function inRing(pt, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function inGeom(pt, g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const off of [0, 360, -360]) { const q = [pt[0] + off, pt[1]]; for (const p of polys) if (inRing(q, p[0]) && !p.slice(1).some(h => inRing(q, h))) return true; }
  return false;
}

/* ---------- administrative divisions ---------- */
A1.features = A1.features.filter(f => !/Paracel/.test(f.properties.en));
const DIV = {}; A1.features.forEach(f => { DIV[f.properties.k] = f; (f.properties._c = null); });
const DIVCC = new Set(A1.features.map(f => f.properties.cc));
const locDiv = {};
D.places.forEach(p => {
  if ((p.type !== 'locality' && p.type !== 'area') || p.lat == null) return; const cc = countryOf(p.id); if (!DIVCC.has(cc)) return;      // areas too: a national park can be the only thing seen in a state
  const pt = [p.lng, p.lat], own = up(p.id, q => q.type === 'region');
  let f = own && A1.features.find(f => f.properties.cc === cc && f.properties.en === own.name_en);      // our own region wins: outlines are simplified, so border cities can fall next door
  if (!f) f = A1.features.find(f => f.properties.cc === cc && inGeom(pt, f.geometry));
  if (!f) { let best = 0.6; A1.features.forEach(g => { if (g.properties.cc !== cc) return; const polys = g.geometry.type === 'Polygon' ? [g.geometry.coordinates] : g.geometry.coordinates; polys.forEach(pl => pl[0].forEach(q => { const d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (d < best) { best = d; f = g; } })); }); }   // coastal towns can fall just outside the simplified outline
  if (f) { locDiv[p.id] = f.properties.k; const reg = up(p.id, q => q.type === 'region'); if (reg && !f.properties.reg) f.properties.reg = reg.id; }
});
// Where two outlines claim the same region of ours (Morocco's outlines predate its 2015 regions), each keeps the outline's own name.
const regUse = {}; A1.features.forEach(f => { if (f.properties.reg) regUse[f.properties.reg] = (regUse[f.properties.reg] || 0) + 1; });
const divName = f => (f.properties.reg && regUse[f.properties.reg] === 1) ? nm(P[f.properties.reg]) : (LANG === 'zh' && f.properties.zh) ? f.properties.zh : f.properties.en;

/* ---------- trips, legs, visits ---------- */
const TR = {};
D.trips.forEach(x => { x.d = parse(x.date); x.year = +x.d.a.slice(0, 4); x.legs = []; x.visits = []; TR[x.id] = x; });
D.journeys.forEach(j => { const tr = TR[j.trip_id]; if (tr) tr.legs.push({ from: j.from_id, to: j.to_id, mode: j.mode || 'unknown', d: parse(j.date), note: j.note, seq: +j.seq }); });
Object.values(TR).forEach(tr => {
  tr.legs.sort((a, b) => a.seq - b.seq);
  if (tr.round_trip === 'mirror') tr.legs = tr.legs.concat(tr.legs.slice().reverse().map(l => ({ from: l.to, to: l.from, mode: l.mode, d: null, note: '', ret: true })));
  tr.legs.forEach(l => { l.a = coord(l.from); l.b = coord(l.to); l.km = (l.a && l.b) ? hav(l.a, l.b) : 0; });
  tr.km = tr.legs.reduce((s, l) => s + l.km, 0);
  tr.days = (exact(tr.d.a) && exact(tr.d.b)) ? Math.round((new Date(tr.d.b) - new Date(tr.d.a)) / 864e5) + 1 : null;
});
D.visits.forEach(v => {
  const tr = TR[v.trip_id];
  v.d = parse(v.date) || (tr ? tr.d : null);
  v.year = v.d ? +v.d.a.slice(0, 4) : null;
  v.y1 = (v.recurring && v.d && v.d.b) ? +v.d.b.slice(0, 4) : v.year;      // a recurring visit covers every year of its window
  v.city = cityOf(v.place_id); v.country = countryOf(v.place_id);
  v.occ = v.trip_id || ('d:' + (v.date || v.id));       // one occasion = one trip, or one dated outing
  if (tr) tr.visits.push(v);
});
D.stays.forEach(s => { s.ds = parse(s.start); s.de = parse(s.end); });
const HOMES = D.stays.filter(s => s.type === 'home').sort((a, b) => a.ds.from < b.ds.from ? -1 : 1);
const TRIPS = Object.values(TR).sort((a, b) => a.d.from < b.d.from ? -1 : 1);
const STUDY = D.stays.filter(s => s.type !== 'home').sort((a, b) => a.ds.from < b.ds.from ? -1 : 1);
const YEARS = (() => { const ys = D.visits.map(v => v.year).filter(Boolean).concat(TRIPS.map(x => x.year), D.stays.filter(x => x.type === 'home').map(x => +x.start.slice(0, 4))); const a = Math.min(...ys)      /* the range opens with the first home, not the first trip */, b = Math.max(...ys); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })();
const inY = y => !YR || (y >= YR[0] && y <= YR[1]);
// a trip belongs to every year it touches, so one that runs over New Year shows in both
// the year a leg was made: its own date, or for an undated return leg the year the trip ended
const legYear = (l, tr) => l.d ? +l.d.from.slice(0, 4) : (l.ret && !tr.d.open && tr.d.to ? +tr.d.to.slice(0, 4) : tr.year);
const legIn = (l, tr) => inY(legYear(l, tr));
const tripIn = tr => !YR || (tr.year <= YR[1] && +(tr.d.open ? '9999' : tr.d.to.slice(0, 4)) >= YR[0]);
const vIn = v => v.year && (!YR || (v.year <= YR[1] && v.y1 >= YR[0]));

function tripCountries(tr) {
  const src = tr.visits.length ? tr.visits.map(v => v.place_id) : tr.legs.filter(l => !l.ret).map(l => l.to);
  return [...new Set(src.map(countryOf).filter(Boolean))];
}
function tripTitle(tr) {
  if (LANG === 'zh' && tr.name_zh) return tr.name_zh;
  if (tr.name_en && LANG === 'en') return tr.name_en;
  const cities = [];
  const src = tr.visits.length ? tr.visits.map(v => v.place_id) : tr.legs.filter(l => !l.ret).map(l => l.to);
  src.forEach(id => { const ar = up(id, q => q.type === 'area'), c = cityOf(id) || (ar && ar.id); if (c && !cities.includes(c)) cities.push(c); });      // a sight outside any town names the trip itself (Mount Rainier)
  const origin = cityOf(tr.origin_id);
  const list = cities.filter(c => c !== origin || cities.length === 1);
  if (!list.length) return tr.name_en || nm(P[tr.origin_id]);
  if (list.length <= 3) return list.map(c => nm(P[c])).join(' · ');
  const ks = [...new Set(list.map(countryOf))];
  if (ks.length > 1) return ks.slice(0, 4).map(k => nm(P[k])).join(' · ') + (ks.length > 4 ? ' +' + (ks.length - 4) : '');
  return list.slice(0, 3).map(c => nm(P[c])).join(' · ') + ' +' + (list.length - 3);
}
const tripModes = tr => MODES.filter(m => tr.legs.some(l => l.mode === m));

/* ---------- derived layers ---------- */
function build() {
  const trips = TRIPS.filter(tripIn);
  const visits = D.visits.filter(vIn);
  const routes = [], cityAgg = {}, siteAgg = {}, transfer = {};
  // a city is a home for the years selected only if you lived there in them; it shows even with no outing recorded
  const homesIn = HOMES.filter(s => !YR || (+s.ds.from.slice(0, 4) <= YR[1] && +stayEnd(s).slice(0, 4) >= YR[0]));
  const homeCities = new Set(homesIn.map(s => cityOf(s.place_id)));
  homeCities.forEach(id => { cityAgg[id] = { id, n: 0, occs: new Set() }; });
  visits.forEach(v => {
    if (v.city) { const c = cityAgg[v.city] ||= { id: v.city, n: 0, occs: new Set() }; c.n++; c.occs.add(v.occ); }
    const p = P[v.place_id];
    if (p.type === 'site' || p.type === 'area') { const s = siteAgg[p.id] ||= { id: p.id, n: 0, purpose: v.purpose }; s.n++; if (v.purpose === 'matchday') s.purpose = 'matchday'; }      // a ground seen on a match day keeps the matchday colour
  });
  // schools and universities attended in the years selected sit among the sites, in a colour of their own
  STUDY.filter(u => !YR || (+u.ds.from.slice(0, 4) <= YR[1] && +stayEnd(u).slice(0, 4) >= YR[0])).forEach(u => { const s = siteAgg[u.place_id] ||= { id: u.place_id, n: 0 }; s.purpose = 'study'; });
  trips.forEach(tr => tr.legs.forEach(l => {
    if (!l.a || !l.b) return;
    if (!legIn(l, tr)) return;      // of a trip that crosses years, draw only the legs made in the years selected
    routes.push({ type: 'Feature', properties: { trip: tr.id, mode: l.mode }, geometry: { type: 'LineString', coordinates: arc(l.a, l.b) } });
    [l.from, l.to].forEach(id => {
      const p = P[id];
      if (p.type === 'site' && !siteAgg[id]) transfer[id] = 1;
      else if (p.type === 'locality' && !cityAgg[cityOf(id)]) transfer[id] = 1;
    });
  }));
  const pt = (id, props) => ({ type: 'Feature', properties: { id, ...props }, geometry: { type: 'Point', coordinates: coord(id) } });
  const fc = f => ({ type: 'FeatureCollection', features: f });
  const cities = Object.values(cityAgg).filter(c => coord(c.id));
  // rank: homes first, then number of separate occasions, then number of recorded visits
  cities.forEach(c => { c.occ = c.occs.size; c.home = homeCities.has(c.id); c.rank = (c.home ? 1e6 : 0) + c.occ * 1000 + c.n; });
  cities.sort((a, b) => b.rank - a.rank);
  const sw8 = s => (s.purpose === 'study' ? 1e6 : 0) + s.n;      // schools are labelled first
  const sites = Object.values(siteAgg).filter(s => coord(s.id)).sort((a, b) => sw8(b) - sw8(a));
  const countries = new Set(visits.map(v => v.country).concat([...homeCities].map(countryOf)));
  // a division counts through the localities actually visited, so a grouped city can reach into a second division (East Rutherford: New Jersey)
  const divs = {}, divLocs = {}; visits.forEach(v => { const l = locOf(v.place_id) || up(v.place_id, q => q.type === 'area'), k = l && locDiv[l.id]; if (!k) return; divs[k] ||= new Set(); if (v.city) divs[k].add(v.city); (divLocs[k] ||= new Set()).add(l.id); });
  homeCities.forEach(id => { const k = locDiv[id]; if (k) { (divs[k] ||= new Set()).add(id); (divLocs[k] ||= new Set()).add(id); } });
  return {
    trips, visits, cities, sites, countries, divs, divLocs, km: trips.reduce((s, x) => s + x.legs.reduce((n, l) => n + (legIn(l, x) ? l.km : 0), 0), 0),
    visited: [...countries].map(c => ISON[c]).filter(Boolean),
    routes: fc(routes),
    cityFC: fc(cities.map(c => pt(c.id, { n: c.n, occ: c.occ, home: c.home ? 1 : 0 }))),
    siteFC: fc(sites.map(s => pt(s.id, { n: s.n, purpose: s.purpose }))),
    transferFC: fc(Object.keys(transfer).filter(coord).map(id => pt(id, {}))),
    cityCount: cities.length
  };
}
let S = build();

/* ---------- map ---------- */
const grat = (() => {
  const lines = [];
  for (let lng = -180; lng < 180; lng += 20) lines.push(Array.from({ length: 81 }, (_, i) => [lng, -80 + i * 2]));
  for (let lat = -80; lat <= 80; lat += 20) lines.push(Array.from({ length: 181 }, (_, i) => [-180 + i * 2, lat]));
  return { type: 'MultiLineString', coordinates: lines };
})();
const routeLayers = [];
MODES.forEach(m => {
  const base = { type: 'line', source: 'routes', filter: ['==', ['get', 'mode'], m], layout: { 'line-cap': m === 'ferry' ? 'round' : 'butt', 'line-join': 'round' } };
  const paint = w => ({ 'line-color': MCOL[m], 'line-width': w, ...(MDASH[m] ? { 'line-dasharray': MDASH[m] } : {}) });
  routeLayers.push({ ...base, id: 'r-' + m, paint: { ...paint(['interpolate', ['linear'], ['zoom'], 1, 1.1, 6, 2]), 'line-opacity': 0.7 } });
  routeLayers.push({ ...base, id: 'rh-' + m, filter: ['all', ['==', ['get', 'mode'], m], ['==', ['get', 'trip'], '']], paint: { ...paint(['interpolate', ['linear'], ['zoom'], 1, 2.2, 6, 3.4]), 'line-opacity': 1 } });
});
const FADE = ['interpolate', ['linear'], ['zoom'], 6.2, 1, 7.2, 0];
/* Zoomed-in detail: OpenFreeMap vector tiles (OpenStreetMap data), drawn in the atlas palette. Needs internet; see the error handler below. */
const RAMP = ['interpolate', ['linear'], ['zoom'], 6, 0, 7, 1];
const isLine = ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false], isPoly = ['match', ['geometry-type'], ['MultiPolygon', 'Polygon'], true, false];
const NAME = ['case', ['has', 'name:nonlatin'], ['concat', ['get', 'name:latin'], '\n', ['get', 'name:nonlatin']], ['coalesce', ['get', 'name_en'], ['get', 'name']]];
const dl = (id, type, layer, o) => ({ id: 'd-' + id, type, source: 'openmaptiles', 'source-layer': layer, minzoom: 7, ...o });
const roadW = (a, b) => ['interpolate', ['exponential', 1.4], ['zoom'], 7, a, 20, b];
const TXT = { 'text-color': '#6b6152', 'text-halo-color': '#f4eedf', 'text-halo-width': 1.4 };
const DETAIL = [
  { id: 'd-land', type: 'background', minzoom: 6, paint: { 'background-color': '#f4eedf', 'background-opacity': RAMP } },
  dl('park', 'fill', 'park', { filter: isPoly, paint: { 'fill-color': '#e2e6cd' } }),
  dl('residential', 'fill', 'landuse', { filter: ['all', isPoly, ['==', ['get', 'class'], 'residential']], paint: { 'fill-color': '#efe6d3', 'fill-opacity': 0.7 } }),
  dl('wood', 'fill', 'landcover', { minzoom: 9, filter: ['all', isPoly, ['==', ['get', 'class'], 'wood']], paint: { 'fill-color': '#dde3c8', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0, 12, 1] } }),
  dl('water', 'fill', 'water', { minzoom: 6, filter: ['all', isPoly, ['!=', ['get', 'brunnel'], 'tunnel']], paint: { 'fill-color': '#dbe6e6', 'fill-opacity': RAMP } }),
  dl('waterway', 'line', 'waterway', { filter: isLine, paint: { 'line-color': '#c3d5d7' } }),
  dl('building', 'fill', 'building', { minzoom: 13, paint: { 'fill-color': '#e9dfca', 'fill-outline-color': '#d8ccb3' } }),
  dl('runway', 'line', 'aeroway', { minzoom: 11, filter: ['all', isLine, ['match', ['get', 'class'], ['runway'], true, false]], paint: { 'line-color': '#e6dcc6', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 11, 4, 17, 50] } }),
  dl('road-minor', 'line', 'transportation', { minzoom: 11, filter: ['all', isLine, ['match', ['get', 'class'], ['minor', 'service', 'track'], true, false]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#e3d9c3', 'line-width': ['interpolate', ['exponential', 1.55], ['zoom'], 13, 1.2, 20, 18] } }),
  dl('road-major-case', 'line', 'transportation', { minzoom: 11, filter: ['all', isLine, ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false]], paint: { 'line-color': '#d3c6aa', 'line-width': ['interpolate', ['exponential', 1.3], ['zoom'], 10, 3, 20, 23] } }),
  dl('road-major', 'line', 'transportation', { filter: ['all', isLine, ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['interpolate', ['linear'], ['zoom'], 10, '#ddd1b8', 11, '#fffcf4'], 'line-width': ['interpolate', ['exponential', 1.3], ['zoom'], 7, 0.6, 10, 1.6, 20, 20] } }),
  dl('motorway-case', 'line', 'transportation', { filter: ['all', isLine, ['==', ['get', 'class'], 'motorway']], paint: { 'line-color': '#c9b995', 'line-width': roadW(2.2, 40) } }),
  dl('motorway', 'line', 'transportation', { filter: ['all', isLine, ['==', ['get', 'class'], 'motorway']], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fbf1d6', 'line-width': roadW(1.2, 30) } }),
  dl('rail', 'line', 'transportation', { minzoom: 9, filter: ['all', isLine, ['==', ['get', 'class'], 'rail'], ['!', ['has', 'service']]], paint: { 'line-color': '#bfb199', 'line-width': 1, 'line-dasharray': [4, 2] } }),
  dl('boundary', 'line', 'boundary', { filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1], ['!=', ['get', 'disputed'], 1], ['!', ['has', 'claimed_by']]], paint: { 'line-color': '#9c8e73', 'line-width': 1.2, 'line-dasharray': [3, 1.5] } }),
  dl('water-name', 'symbol', 'water_name', { minzoom: 8, filter: ['match', ['geometry-type'], ['MultiPoint', 'Point'], true, false], layout: { 'text-field': NAME, 'text-font': ['Noto Sans Italic'], 'text-size': 12, 'text-max-width': 6, 'text-letter-spacing': 0.15 }, paint: { 'text-color': '#6f8c90', 'text-halo-color': '#dbe6e6', 'text-halo-width': 1.2 } }),
  dl('road-name', 'symbol', 'transportation_name', { minzoom: 13, filter: ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk', 'minor'], true, false], layout: { 'symbol-placement': 'line', 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11 }, paint: TXT }),
  dl('place', 'symbol', 'place', { minzoom: 8.5, filter: ['match', ['get', 'class'], ['town', 'village', 'suburb', 'quarter', 'neighbourhood', 'island'], true, false], layout: { 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 8.5, 10, 13, 12], 'text-max-width': 8 }, paint: { ...TXT, 'text-color': '#8e8371' } })
];
const map = new maplibregl.Map({
  container: 'map', center: [108, 30], zoom: 1.7, minZoom: 0.8, maxZoom: 16, attributionControl: { compact: true, customAttribution: 'Natural Earth, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> Data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' },
  style: {
    version: 8, projection: { type: 'globe' }, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      countries: { type: 'geojson', data: B.countries }, coast: { type: 'geojson', data: B.coast }, borders: { type: 'geojson', data: B.borders },
      admin1: { type: 'geojson', data: A1 },
      openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      grat: { type: 'geojson', data: grat }, routes: { type: 'geojson', data: S.routes },
      cities: { type: 'geojson', data: S.cityFC }, sites: { type: 'geojson', data: S.siteFC }, transfer: { type: 'geojson', data: S.transferFC },
      hi: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-color': '#dbe6e6' } },
      { id: 'land', type: 'fill', source: 'countries', paint: { 'fill-color': '#f6f1e5' } },
      { id: 'visited', type: 'fill', source: 'countries', filter: ['in', ['get', 'id'], ['literal', S.visited]], paint: { 'fill-color': '#eddfc3' } },
      { id: 'adm-visited', type: 'fill', source: 'admin1', filter: ['in', ['get', 'k'], ['literal', Object.keys(S.divs)]], paint: { 'fill-color': '#dcc394', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 1.2, 0.55, 3, 0.9] } },
      ...DETAIL,
      { id: 'grat', type: 'line', source: 'grat', paint: { 'line-color': '#8fa5a8', 'line-width': 0.4, 'line-opacity': 0.35 } },
      { id: 'adm-lines', type: 'line', source: 'admin1', minzoom: 2.6, filter: ['in', ['get', 'cc'], ['literal', [...S.countries]]], paint: { 'line-color': '#a8997c', 'line-width': 0.5, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 2.6, 0, 3.6, 0.8, 6.5, 0.8, 8, 0] } },
      { id: 'coast', type: 'line', source: 'coast', paint: { 'line-color': '#8c7f66', 'line-width': 0.7, 'line-opacity': FADE } },
      { id: 'borders', type: 'line', source: 'borders', paint: { 'line-color': '#9c8e73', 'line-width': 0.8, 'line-dasharray': [3, 1.5], 'line-opacity': FADE } },
      ...routeLayers,
      { id: 'transfer', type: 'circle', source: 'transfer', minzoom: 2.2, paint: { 'circle-radius': 2.6, 'circle-color': '#fbf8f1', 'circle-stroke-color': '#8e8371', 'circle-stroke-width': 1.2 } },
      { id: 'sites', type: 'circle', source: 'sites', minzoom: 5.5, paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5.5, 2, 10, 4.5],
        'circle-color': ['match', ['get', 'purpose'], 'matchday', '#3f7d4e', 'personal', '#7a6a8f', 'study', '#3a6ea5', 'home', ACC, INK],
        'circle-stroke-color': '#fbf8f1', 'circle-stroke-width': 1 } },
      { id: 'cities', type: 'circle', source: 'cities', maxzoom: 8.5, paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['+', 1.6, ['*', 0.75, ['sqrt', ['max', ['get', 'occ'], ['case', ['==', ['get', 'home'], 1], 6, 0]]]]], 7, ['+', 3.5, ['*', 1.4, ['sqrt', ['max', ['get', 'occ'], ['case', ['==', ['get', 'home'], 1], 6, 0]]]]]],
        'circle-color': ['case', ['==', ['get', 'home'], 1], ACC, INK], 'circle-stroke-color': '#fbf8f1', 'circle-stroke-width': 1.2,
        'circle-opacity': ['interpolate', ['linear'], ['zoom'], 7, 1, 8.5, 0.25] } },
      { id: 'hi', type: 'circle', source: 'hi', paint: { 'circle-radius': 11, 'circle-color': 'rgba(176,68,44,0.12)', 'circle-stroke-color': ACC, 'circle-stroke-width': 1.6 } }
    ]
  }
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
map.dragRotate.disable(); map.touchZoomRotate.disableRotation();
window._map = map;
// if the online detail tiles cannot load (offline, blocked), keep the outline map at every zoom
map.on('error', e => {
  if (!TILES || !(e && e.sourceId === 'openmaptiles')) return; TILES = false;
  DETAIL.forEach(l => map.setLayoutProperty(l.id, 'visibility', 'none'));
  ['coast', 'borders'].forEach(l => map.setPaintProperty(l, 'line-opacity', 1));
  map.setPaintProperty('adm-lines', 'line-opacity', ['interpolate', ['linear'], ['zoom'], 2.6, 0, 3.6, 0.8]);
});

function refreshMap() {
  S = build();
  if (!map.getSource('routes')) return;
  map.getSource('routes').setData(S.routes); map.getSource('cities').setData(S.cityFC);
  map.getSource('sites').setData(S.siteFC); map.getSource('transfer').setData(S.transferFC);
  map.setFilter('visited', ['in', ['get', 'id'], ['literal', S.visited]]);
  map.setFilter('adm-visited', ['in', ['get', 'k'], ['literal', Object.keys(S.divs)]]);
  map.setFilter('adm-lines', ['in', ['get', 'cc'], ['literal', [...S.countries]]]);
  applySel();
}
let ONLY = null;
function tripPlaces(tr) {       // what a selected trip leaves on the map: its own cities, sites and transfer points
  const cities = new Set([cityOf(tr.origin_id)]), sites = new Set(), transfer = new Set();
  tr.visits.forEach(v => { if (v.city) cities.add(v.city); if (P[v.place_id].type !== 'locality') sites.add(v.place_id); });
  tr.legs.forEach(l => [l.from, l.to].forEach(id => { transfer.add(id); const c = cityOf(id); if (c) cities.add(c); }));
  // shading: only the countries and divisions this trip visited
  const cc = new Set(), dv = new Set();
  tr.visits.forEach(v => { cc.add(v.country); const l = locOf(v.place_id) || up(v.place_id, q => q.type === 'area'), k = l && locDiv[l.id]; if (k) dv.add(k); });
  return { cities, sites, transfer, countries: [...cc].map(c => ISON[c]).filter(Boolean), divs: [...dv] };
}
function applySel() {
  const trip = SEL && SEL.type === 'trip' ? SEL.id : '';
  const selCity = SEL && SEL.type === 'place' && P[SEL.id].type === 'locality' ? (P[SEL.id].city_id || SEL.id) : null;
  const cityTrips = selCity ? touching(selCity).map(x => x.id) : null;
  MODES.forEach(m => {
    map.setLayoutProperty('r-' + m, 'visibility', SHOW[m] && !trip ? 'visible' : 'none');
    map.setLayoutProperty('rh-' + m, 'visibility', SHOW[m] ? 'visible' : 'none');
    map.setPaintProperty('r-' + m, 'line-opacity', trip || (cityTrips && cityTrips.length) ? 0.13 : 0.7);
    map.setFilter('rh-' + m, ['all', ['==', ['get', 'mode'], m], cityTrips ? ['in', ['get', 'trip'], ['literal', cityTrips]] : ['==', ['get', 'trip'], trip]]);
  });
  const vis = (l, on) => map.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none');
  vis('transfer', SHOW.transfer); vis('sites', SHOW.sites); vis('adm-visited', SHOW.divisions); vis('adm-lines', SHOW.divisions);      // division borders go with the shading
  vis('cities', SHOW.cities || SHOW.home);
  const T = trip ? tripPlaces(TR[trip]) : null; ONLY = T;
  const inT = set => ['in', ['get', 'id'], ['literal', [...set]]];
  const hf = SHOW.cities && SHOW.home ? null : ['==', ['get', 'home'], SHOW.home ? 1 : 0];
  map.setFilter('cities', T ? (hf ? ['all', hf, inT(T.cities)] : inT(T.cities)) : hf);
  map.setFilter('visited', ['in', ['get', 'id'], ['literal', T ? T.countries : S.visited]]);
  map.setFilter('adm-visited', ['in', ['get', 'k'], ['literal', T ? T.divs : Object.keys(S.divs)]]);
  map.setFilter('sites', T ? inT(T.sites) : null); map.setFilter('transfer', T ? inT(T.transfer) : null);
  const hi = []; let cc = '';
  if (SEL && SEL.type === 'place') { const p = P[SEL.id]; if (p.type === 'country') cc = p.id; else if (coord(SEL.id)) hi.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: coord(SEL.id) } }); }
  map.getSource('hi').setData({ type: 'FeatureCollection', features: hi });
  drawLabels();
}
const wide = () => window.innerWidth > 760;
const panelW = () => (wide() && OPEN) ? 400 : 0;
const pad = () => wide() ? { left: panelW() + 30, top: 70, right: 200, bottom: 120 } : { left: 30, top: 40, right: 30, bottom: OPEN ? window.innerHeight * 0.56 + 50 : 110 };
function focus(pts, maxZoom = 9) {
  pts = pts.filter(Boolean); if (!pts.length) return;
  let ref = pts[0][0]; const xs = [], ys = [];
  pts.forEach(p => { let x = p[0]; while (x - ref > 180) x -= 360; while (x - ref < -180) x += 360; xs.push(x); ys.push(p[1]); });
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (x1 - x0 > 130 || y1 - y0 > 80) { map.flyTo({ center: [(x0 + x1) / 2, (y0 + y1) / 2], zoom: wide() ? 1.15 : 0.9, padding: pad(), duration: 1400 }); return; }
  if (x1 - x0 < 0.002 && y1 - y0 < 0.002) { map.flyTo({ center: [x0, y0], zoom: Math.min(maxZoom, 10.5), padding: pad(), duration: 1400 }); return; }
  map.fitBounds([[x0, y0], [x1, y1]], { padding: pad(), maxZoom, duration: 1400 });
}
function geomPts(g) { const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; return polys.flatMap(p => p[0].filter((_, i) => i % 6 === 0)); }

/* ---------- labels and flags (drawn as HTML so both languages work without map fonts) ---------- */
const labelBox = document.getElementById('labels'); let pool = [], fpool = [], raf = 0;
function drawLabels() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; _draw(); }); }
function _draw() {
  const z = map.getZoom(), W = innerWidth, H = innerHeight, tf = map.transform;
  const left = panelW() ? 395 : 0, bottom = wide() ? 80 : (OPEN ? H * 0.48 : 80);
  const vis = ll => { if (tf.isLocationOccluded && tf.isLocationOccluded(new maplibregl.LngLat(ll[0], ll[1]))) return null; const p = map.project(ll); return (p.x < left || p.x > W - 20 || p.y < 10 || p.y > H - bottom) ? null : p; };
  const placed = [];
  const hit = box => placed.some(b => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]));
  // flags first, so city names never sit on top of them
  const fout = [];
  if (SHOW.flags) {
    const cnt = {}; S.visits.forEach(v => cnt[v.country] = (cnt[v.country] || 0) + 1);
    Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach(cc => {
      const c = B.centers[ISON[cc]]; if (!c || !ISO3[cc]) return; const p = vis(c); if (!p) return;
      const s = z < 2.2 ? 26 : z < 4 ? 34 : 42, box = [p.x - s / 2, p.y - s / 3, p.x + s / 2, p.y + s / 3];
      if (hit(box)) return; placed.push(box); fout.push({ x: p.x, y: p.y, s, cc });
    });
  }
  while (fpool.length < fout.length) { const el = document.createElement('img'); el.className = 'mflag'; el.alt = ''; labelBox.appendChild(el); fpool.push(el); }
  fpool.forEach((el, i) => { const o = fout[i]; if (!o) { el.style.display = 'none'; return; } el.style.display = ''; const src = 'flags/' + ISO3[o.cc] + '.png'; if (el.dataset.src !== src) { el.src = src; el.dataset.src = src; } el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; el.style.width = el.style.height = o.s + 'px'; el.dataset.cc = o.cc; });
  // names: only the top-ranked cities are candidates at each zoom, so the most visited always win
  const top = z < 2.2 ? 7 : z < 3.2 ? 12 : z < 4.2 ? 22 : z < 5.5 ? 40 : z < 7 ? 70 : 400;
  let cand = [];
  if (SHOW.names && z < 8.5) cand = S.cities.filter(c => (c.home ? SHOW.home : SHOW.cities) && (!ONLY || ONLY.cities.has(c.id))).slice(0, top).map((c, i) => ({ id: c.id, cls: z < 3.5 && i < 4 ? 'big' : '', pr: 1e7 - i }));
  if (SHOW.names && SHOW.sites && z >= 7.5) cand = cand.concat(S.sites.filter(s => !ONLY || ONLY.sites.has(s.id)).map((s, i) => ({ id: s.id, cls: 'site', pr: 1e5 - i })));
  if (SEL && SEL.type === 'trip') { const tr = TR[SEL.id]; const ids = new Set(tr.visits.map(v => z >= 7.5 ? v.place_id : v.city)); S.cities.forEach(c => { if (ids.has(c.id) && !cand.some(x => x.id === c.id)) cand.push({ id: c.id, cls: '', pr: 0 }); }); cand.forEach(c => { if (ids.has(c.id)) c.pr += 5e7; }); }
  if (SEL && SEL.type === 'place') { if (!cand.some(x => x.id === SEL.id) && P[SEL.id].type !== 'country' && coord(SEL.id)) cand.push({ id: SEL.id, cls: P[SEL.id].type === 'locality' ? '' : 'site', pr: 0 }); cand.forEach(c => { if (c.id === SEL.id) c.pr += 9e7; }); }
  cand.sort((a, b) => b.pr - a.pr);
  const out = [];
  for (const c of cand) {
    const ll = coord(c.id); if (!ll) continue; const p = vis(ll); if (!p) continue;
    const text = short(P[c.id]); const w = [...text].reduce((s, ch) => s + (ch.charCodeAt(0) > 255 ? 13 : 7.2), 0) + 12, h = 17;
    const box = [p.x + 6, p.y - h / 2, p.x + 6 + w, p.y + h / 2];
    if (hit(box)) continue; placed.push(box); out.push({ x: p.x, y: p.y, text, cls: c.cls });
  }
  while (pool.length < out.length) { const el = document.createElement('div'); labelBox.appendChild(el); pool.push(el); }
  pool.forEach((el, i) => { const o = out[i]; if (!o) { el.style.display = 'none'; return; } el.style.display = ''; el.className = 'lbl ' + o.cls; el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; if (el.textContent !== o.text) el.textContent = o.text; });
}
labelBox.addEventListener('click', e => { const el = e.target.closest('.mflag'); if (el) { TAB = 'places'; go('place', el.dataset.cc); } });
map.on('move', drawLabels);
map.on('load', () => { if (!location.hash) map.jumpTo({ center: [108, 30], zoom: wide() ? 1.7 : 1.0, padding: wide() ? { left: 390, bottom: 70 } : { bottom: innerHeight * 0.52 } }); applySel(); route(); });

/* ---------- hover and click ---------- */
const tip = document.getElementById('tip');
const showTip = (text, x, y) => { tip.textContent = text; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.hidden = false; };
['cities', 'sites', 'transfer'].forEach(layer => {
  map.on('mousemove', layer, e => {
    const f = e.features[0]; map.getCanvas().style.cursor = 'pointer';
    const p = P[f.properties.id]; const n = layer === 'cities' ? f.properties.occ : f.properties.n;
    showTip(nm(p) + (layer === 'cities' && f.properties.home ? SEP() + t('home') : f.properties.purpose === 'study' ? SEP() + (LANG === 'zh' ? '曾在此就读' : 'Studied here') : n ? SEP() + t('timesN')(n) : layer === 'transfer' ? SEP() + t('transfer').toLowerCase() : ''), e.originalEvent.clientX, e.originalEvent.clientY);
  });
  map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; tip.hidden = true; });
  map.on('click', layer, e => { e.preventDefault(); go('place', e.features[0].properties.id); });
});
MODES.forEach(m => {
  map.on('mousemove', 'r-' + m, e => { if (map.queryRenderedFeatures(e.point, { layers: ['cities', 'sites', 'transfer'] }).length) return; map.getCanvas().style.cursor = 'pointer'; const tr = TR[e.features[0].properties.trip]; showTip(tripTitle(tr) + SEP() + fmt(tr.d), e.originalEvent.clientX, e.originalEvent.clientY); });
  map.on('mouseleave', 'r-' + m, () => { map.getCanvas().style.cursor = ''; tip.hidden = true; });
  map.on('click', 'r-' + m, e => { if (e.defaultPrevented) return; TAB = 'trips'; go('trip', e.features[0].properties.trip); });
});
document.addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el.dataset.tip, e.clientX, e.clientY); else if (!e.target.closest || !e.target.closest('.maplibregl-canvas')) tip.hidden = true; });

/* ---------- panel ---------- */
const body = document.getElementById('body');
const sw = m => `<i class="sw ${m}" title="${t(m)}"></i>`;
const num = n => Math.round(n).toLocaleString(LANG === 'zh' ? 'zh-CN' : 'en-GB');
function header() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hans' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.getElementById('lang').textContent = LANG === 'zh' ? 'EN' : '中文';
  document.title = t('title');
  document.getElementById('span').textContent = YR ? (YR[0] === YR[1] ? YR[0] : YR[0] + '–' + YR[1]) : YEARS[0] + '–' + YEARS[YEARS.length - 1];
  document.getElementById('stats').innerHTML = [[S.countries.size, t('countries')], [S.cityCount, t('cities')], [S.trips.length, t('trips')], [num(S.km), t('km')]]
    .map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === TAB));
  document.getElementById('collapse').title = t('hide'); document.getElementById('reopen').title = t('show');
  document.getElementById('reopen').lastElementChild.textContent = t('title');
  document.body.classList.toggle('collapsed', !OPEN);
  const tg = (k, sym, label) => `<button type="button" class="tg ${SHOW[k] ? '' : 'off'}" data-show="${k}" aria-pressed="${SHOW[k] ? 'true' : 'false'}"><span class="sy">${sym}</span>${label}</button>`;
  const grp = (label, keys) => `<button type="button" class="gh" data-group="${keys.join(',')}">${label}</button>`;
  const rk = MODES.filter(m => m !== 'unknown' || S.routes.features.some(f => f.properties.mode === 'unknown'));
  document.getElementById('legend').innerHTML =
    grp(t('routes'), rk) + rk.map(m => tg(m, sw(m), t(m))).join('') +
    grp(t('placesG'), ['cities', 'home', 'sites', 'transfer']) + tg('cities', '<i class="pt"></i>', t('city')) + tg('home', '<i class="pt" style="background:var(--accent)"></i>', t('home')) + tg('sites', '<i class="pt sm"></i>', t('siteL')) + tg('transfer', '<i class="pt h"></i>', t('transferPt')) +
    grp(t('other'), ['flags', 'names', 'divisions']) + tg('flags', '<i class="fl"></i>', t('flags')) + tg('names', '<i class="aa">Aa</i>', t('names')) + tg('divisions', '<i class="dv"></i>', t('divL'));
}
const tripCard = tr => `<button class="row trip" data-go="trip:${tr.id}"><div class="t">${esc(tripTitle(tr))}<span class="flags">${tripCountries(tr).map(c => flag(c)).join('')}</span></div><div class="m"><span>${fmt(tr.d)}</span><span>${num(tr.km)} ${t('km')}</span><span class="modes">${tripModes(tr).map(sw).join('')}</span></div></button>`;
const stayEnd = s => s.de ? lo(s.de.a) : '9999';
const homeAtDate = d => { let h = HOMES[0]; HOMES.forEach(s => { if (s.ds.from <= d) h = s; }); return h; };
function journal() {
  // one timeline by year; inside a year each home is a small section, with outings at home on the line and trips branching off it
  const items = S.trips.map(tr => ({ kind: 'trip', date: tr.d.from, year: tr.year, tr }));
  const groups = {};
  S.visits.filter(v => !v.trip_id).forEach(v => { const k = (v.date || v.id) + '|' + v.city + '|' + (v.recurring ? 'r' : ''); (groups[k] ||= { date: v.d.from, year: v.year, y1: v.y1, d: v.d, city: v.city, rec: !!v.recurring, multi: !!v.recurring && v.y1 > v.year, visits: [] }).visits.push(v); });
  const chapterOf = it => { const to = it.d && it.d.to ? it.d.to : it.date; const own = HOMES.find(s => cityOf(s.place_id) === it.city && s.ds.from <= to && stayEnd(s) >= it.date); return own || homeAtDate(it.date); };
  Object.values(groups).forEach(g => { const hm = chapterOf(g); g.home = hm; g.kind = g.city === cityOf(hm.place_id) ? 'home' : 'near'; if (g.kind === 'home' && g.date < hm.ds.from) { g.date = hm.ds.from; g.year = +g.date.slice(0, 4); } items.push(g); });
  items.filter(i => i.kind === 'trip').forEach(i => { const tr = i.tr;
    // a trip belongs to the home it started from; a move belongs to the home it arrived at, as that home's first entry
    const last = tr.legs[tr.legs.length - 1], dest = last && cityOf(last.to), near = c => last && coord(last.to) && coord(c) && hav(coord(last.to), coord(c)) < 80;      // an airport can sit in a neighbouring town
    const arrived = tr.round_trip === 'none' && HOMES.find(s => (cityOf(s.place_id) === dest || near(cityOf(s.place_id))) && s.ds.from >= tr.d.from && s.ds.from <= tr.d.to);
    i.home = arrived || chapterOf({ city: cityOf(tr.origin_id), date: tr.d.from, d: tr.d });
    if (arrived) { i.date = arrived.ds.from; i.year = +i.date.slice(0, 4); i.move = true; } });
  const ys = new Set(items.flatMap(i => i.multi ? [] : [i.year]));
  // every year since the first home is listed, so a quiet year still shows where home was
  { const y0 = YR ? YR[0] : +HOMES[0].ds.from.slice(0, 4), y1 = YR ? YR[1] : Math.max(...ys, y0); for (let y = y0; y <= y1; y++) ys.add(y); }
  const years = [...ys].sort((a, b) => b - a);
  const MON = LANG === 'zh' ? null : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const part = (s, y) => {      // the months of year y spent in this home, blank when it was the whole year
    const a = +s.ds.from.slice(0, 4) < y ? 0 : (+s.ds.from.slice(5, 7) || 1) - 1, e = s.de ? stayEnd(s) : '9999', b = +e.slice(0, 4) > y ? 11 : (+e.slice(5, 7) || 12) - 1;
    const f = m => MON ? MON[m] : (m + 1) + '月'; return a === 0 && b === 11 ? '' : a === b ? f(a) : f(a) + '–' + f(b); };
  const chip = v => `<button class="chip ${v.purpose}" data-go="place:${v.place_id}">${esc(nm(P[v.place_id]))}${v.purpose !== 'tourism' ? `<small>${t(v.purpose)}</small>` : ''}</button>`;
  const row = it => {
    if (it.kind === 'trip') {
      const tr = it.tr, day = tr.d.a.length === 10 && tr.d.a === tr.d.b;
      if (!day) return `<div class="jt">${tripCard(tr)}</div>`;
      // a same-day trip gets a compact row: destination, date, and any sites visited
      const sites = S.visits.filter(v => v.trip_id === tr.id && P[v.place_id].type === 'site');
      return `<div class="jt near"><button class="nt" data-go="trip:${tr.id}">${esc(tripTitle(tr))}<span class="flags">${tripCountries(tr).map(c => flag(c)).join('')}</span><small>${fmt(tr.d)}</small><span class="modes">${tripModes(tr).map(sw).join('')}</span></button>` +
        (sites.length ? `<div class="chips">${sites.map(chip).join('')}</div>` : '') + `</div>`;
    }
    const vague = it.d.a.length === 4 && it.d.a === it.d.b, label = (vague ? t('sometime') + ' ' : '') + fmt(it.d);
    if (it.kind === 'home') return `<div class="jh"><div class="jl">${label}</div><div class="chips">${it.visits.map(chip).join('')}</div></div>`;
    return `<div class="jt near"><button class="nt" data-go="place:${it.city}">${flag(countryOf(it.city))}${esc(nm(P[it.city]))}<small>${it.rec ? t('regular') + SEP() : ''}${label}</small></button><div class="chips">${it.visits.map(chip).join('')}</div></div>`;
  };
  // same day: a move first, then an outing from home, then a trip that left that day
  const jk = i => i.date + (i.move ? '0' : i.kind === 'trip' ? '2' : '1');
  let h = '';
  years.forEach(y => {
    const its = items.filter(i => !i.multi && i.year === y).sort((a, b) => (jk(a) < jk(b)) ? 1 : -1);
    const regs = its.filter(i => i.rec && i.kind === 'home').concat(items.filter(i => i.multi && i.year <= y && i.y1 >= y));
    const list = its.filter(i => !(i.rec && i.kind === 'home'));
    const key = String(y); if (OPENY === null) OPENY = new Set([key]);
    const homesY = HOMES.filter(s => +s.ds.from.slice(0, 4) <= y && (!s.de || +stayEnd(s).slice(0, 4) >= y)).sort((a, b) => a.ds.from < b.ds.from ? 1 : -1);
    const quiet = !list.length && !regs.length;      // nothing recorded: the year still opens, to show where home was
    h += `<details class="yr" data-key="${key}" ${OPENY.has(key) || (YR && YR[0] === YR[1]) ? 'open' : ''}><summary class="jy"><span>${y}</span></summary>`;
    homesY.forEach(s => {
      const c = cityOf(s.place_id), mine = list.filter(i => i.home === s), rg = regs.filter(g => g.home === s).flatMap(g => g.visits);
      if (!mine.length && !rg.length && !quiet && +s.ds.from.slice(0, 4) !== y) return;      // a home always shows in the year it begins
      h += `<button class="hsub" data-go="place:${c}">${flag(countryOf(c))}<b>${esc(nm(P[c]))}</b><small>${part(s, y)}</small></button>`;
      if (rg.length) h += `<div class="jh reg"><div class="jl">${t('regulars')}</div><div class="chips">${rg.map(v => `<button class="chip" data-go="place:${v.place_id}">${esc(nm(P[v.place_id]))}</button>`).join('')}</div></div>`;
      h += mine.map(row).join('');
    });
    h += `</details>`;
  });
  body.innerHTML = h || `<p class="note" style="margin:20px">—</p>`;
  body.querySelectorAll('details.yr').forEach(d => d.addEventListener('toggle', () => { d.open ? OPENY.add(d.dataset.key) : OPENY.delete(d.dataset.key); }));
}
const certTag = c => c === 'vague' ? `<span class="tag vague">${t('vague')}</span>` : '';
function visitItem(v) {
  const p = P[v.place_id];
  return `<button class="it" data-go="place:${p.id}"><span class="ic"><i class="dot ${v.purpose}"></i></span><span class="x">${esc(nm(p))}` +
    `<small>${t(v.purpose)}${v.recurring ? SEP() + t('regular').toLowerCase() : ''}</small> ${certTag(v.certainty)}</span></button>`;
}
function itinerary(tr) {
  // stops are cities; an airport counts as the nearest city on this trip (origin or a visited city) within 80 km
  const pool = [...new Set([cityOf(tr.origin_id), ...tr.visits.map(v => v.city)].filter(Boolean))];
  // an airport in another city you have visited stays a separate stop (Oxford to Heathrow: London); the home city's own airport folds into it (Zhengzhou and its airport in Xinzheng)
  const oc = cityOf(tr.origin_id), own = new Set(), seen = new Set(D.visits.map(v => v.city));
  tr.legs.forEach(l => { if (cityOf(l.from) === oc && P[l.from].kind !== 'airport') own.add(l.to); if (cityOf(l.to) === oc && P[l.to].kind !== 'airport') own.add(l.from); });
  const stopKey = id => {
    const p = P[id];
    if (p.kind === 'airport' || p.kind === 'station') { const c = coord(id); const cc = countryOf(id); let best = null, bd = 80; pool.forEach(k => { if (k === oc && own.has(id) && seen.has(cityOf(id))) return; const d = hav(c, coord(k)) + (countryOf(k) === cc ? 0 : 40); if (d < bd) { bd = d; best = k; } }); if (best) return best; }
    return cityOf(id) || id;
  };
  const stops = [{ key: cityOf(tr.origin_id) || tr.origin_id, arr: null, leg: null, visits: [], origin: true }];
  tr.legs.forEach(l => {
    const a = stopKey(l.from), b = stopKey(l.to);
    if (stops[stops.length - 1].key !== a) stops.push({ key: a, arr: null, leg: null, gap: true, visits: [] });
    if (a === b) return;
    stops.push({ key: b, arr: l.d ? l.d.from : null, leg: l, visits: [] });
  });
  const extra = [];
  tr.visits.forEach(v => {
    let cands = stops.filter(s => s.key === v.city && !s.origin);
    if (!cands.length) cands = stops.filter(s => s.key === v.city);
    if (!cands.length) { const c = coord(v.place_id); let best = null, bd = 150; stops.forEach(s => { if (s.origin || s.side || !coord(s.key) || !c) return; const d = hav(c, coord(s.key)); if (d < bd) { bd = d; best = s; } });
      if (best && v.city) { const ns = { key: v.city, arr: best.arr, leg: null, side: true, visits: [] }; let i = stops.indexOf(best) + 1; while (stops[i] && stops[i].side) i++; stops.splice(i, 0, ns); cands = [ns]; }
      else if (best) cands = [best]; }
    if (!cands.length) { extra.push(v); return; }
    let pick = cands[0]; if (cands.length > 1 && v.d) cands.forEach(s => { if (s.arr && s.arr <= v.d.from) pick = s; });      // a visit sits at the stop where it began
    pick.visits.push(v);
  });
  const vk = v => v.d.from + (P[v.place_id].type === 'locality' ? '0' : '1') + v.id;      // on the same day the city comes before its sites
  stops.forEach(s => s.visits.sort((a, b) => (vk(a) < vk(b) ? -1 : 1)));
  return { stops, extra };
}
function visitRows(vs, tr) {
  let h = '', day = null;
  vs.forEach(v => { const k = fmtS(v.d, tr), show = k !== day && fmt(v.d) !== fmt(tr.d); day = k; const p = P[v.place_id];
    h += `<button class="vr" data-go="place:${p.id}"><i class="dot ${v.purpose}"></i><span class="x">${esc(nm(p))}${v.purpose !== 'tourism' ? `<small>${t(v.purpose)}</small>` : ''}${v.recurring ? `<small>${t('recurring')}</small>` : ''} ${certTag(v.certainty)}</span>${show ? `<span class="d">${k}</span>` : ''}</button>`; });
  return h;
}
const one = (n, plural, singular) => (n === 1 && LANG === 'en') ? singular : plural;
function tripDetail(tr) {
  const ks = tripCountries(tr), cities = new Set(tr.visits.map(v => v.city).filter(c => c && c !== cityOf(tr.origin_id))), siteN = new Set(tr.visits.filter(v => P[v.place_id].type !== 'locality').map(v => v.place_id)).size;
  let h = `<div class="detail"><button class="back" data-go="list">← ${t('back')}</button><h2>${esc(tripTitle(tr))}</h2><p class="when">${fmt(tr.d)} <span class="flags">${ks.map(c => flag(c)).join('')}</span></p>`;
  h += `<div class="facts"><span><b>${num(tr.km)}</b>${t('km')}</span>${tr.days ? `<span><b>${tr.days}</b>${one(tr.days, t('days'), 'day')}</span>` : ''}<span><b>${cities.size}</b>${one(cities.size, t('cities').toLowerCase(), 'city')}</span><span><b>${siteN}</b>${one(siteN, t('sitesT').toLowerCase(), 'site')}</span></div>`;
  // share of distance by transport
  const km = {}; tr.legs.forEach(l => km[l.mode] = (km[l.mode] || 0) + l.km); const ms = MODES.filter(m => km[m] > 0);
  if (ms.length && tr.km > 0) h += `<div class="share" role="img" aria-label="${t('share')}">${ms.map(m => `<i style="flex:${Math.max(km[m] / tr.km, 0.02)};background:${MCOL[m]}" data-tip="${t(m)}: ${num(km[m])} ${t('km')}"></i>`).join('')}</div><div class="sharek">${ms.map(m => `<span>${sw(m)}${t(m)} ${Math.round(km[m] / tr.km * 100)}%</span>`).join('')}</div>`;
  const { stops, extra } = itinerary(tr);
  h += `<div class="itin">`;
  stops.forEach((s, i) => {
    if (s.leg) { const l = s.leg, codes = [l.from, l.to].every(id => P[id].kind === 'airport') ? short(P[l.from]) + ' → ' + short(P[l.to]) : '';
      h += `<div class="lg ${l.mode}"><span class="lm">${t(l.mode)}${codes ? `<i>${codes}</i>` : ''}</span><span class="lk">${num(l.km)} ${t('km')}</span><span class="ld">${l.d ? fmtS(l.d, tr) : ''}</span></div>`; }
    else if (i) h += `<div class="lg gap"></div>`;
    const p = P[s.key], last = i === stops.length - 1, isHome = s.key === stops[0].key, transfer = !s.visits.length && !isHome && !tr.visits.some(v => v.city === s.key);
    const role = transfer ? t('transferS') : '';
    const prevC = i ? countryOf(stops[i - 1].key) : null, cc = countryOf(s.key);
    h += `<div class="st ${isHome ? 'home' : ''} ${transfer ? 'tr' : ''}"><button class="sn" data-go="place:${s.key}">${flag(cc)}${esc(short(p))}${role ? `<small>${role}</small>` : ''}</button>${visitRows(s.visits.filter(v => v.place_id !== s.key || p.type === 'locality'), tr)}</div>`;      // a stop that is itself the sight (Mauna Kea) is not named twice
  });
  h += `</div>`;
  if (extra.length) h += `<div class="sect">${t('elsewhere')}</div><div class="itin flat">${visitRows(extra, tr)}</div>`;
  body.innerHTML = h + '</div>';
}
function placesList(q = '') {
  const byC = {}; S.cities.forEach(c => (byC[countryOf(c.id)] ||= []).push(c));
  const ql = q.trim().toLowerCase(); let h = `<input id="search" type="search" placeholder="${t('search')}" value="${esc(q)}">`;
  if (ql) {
    const hits = D.places.filter(p => (p.type === 'site' || p.type === 'locality' || p.type === 'area') && (p.name_en.toLowerCase().includes(ql) || (p.name_zh || '').includes(q.trim()))).slice(0, 40);
    hits.forEach(p => { h += `<button class="row city" data-go="place:${p.id}"><span class="t">${flag(countryOf(p.id))}${esc(nm(p))}</span><span class="n">${esc(P[p.parent_id] ? nm(P[p.parent_id]) : '')}</span></button>`; });
  } else {
    Object.keys(byC).sort((a, b) => byC[b].reduce((s, c) => s + c.occ, 0) - byC[a].reduce((s, c) => s + c.occ, 0)).forEach(k => {
      h += `<button class="country" data-go="place:${k}"><span>${flag(k)}${esc(nm(P[k]))}</span><span>›</span></button>`;
      byC[k].forEach(c => { h += `<button class="row city" data-go="place:${c.id}"><span class="t">${esc(nm(P[c.id]))}</span></button>`; });
    });
  }
  body.innerHTML = h;
  const inp = document.getElementById('search'); inp.addEventListener('input', () => { const pos = inp.selectionStart; placesList(inp.value); const n = document.getElementById('search'); n.focus(); n.setSelectionRange(pos, pos); });
}
function backLabel() { return t(TAB === 'life' ? 'backLife' : TAB === 'trips' ? 'back' : TAB === 'stats' ? 'backStats' : 'backPlaces'); }
function countryDetail(p) {
  const cities = S.cities.filter(c => countryOf(c.id) === p.id);
  const vs = S.visits.filter(v => v.country === p.id);
  const trips = new Set(vs.map(v => v.trip_id).filter(Boolean));
  let h = `<div class="detail city"><button class="back" data-go="list">← ${backLabel()}</button><div class="hero ctry">${ISO3[p.id] ? `<img class="bigflag" src="flags/${ISO3[p.id]}.png" alt="">` : ''}<h2>${esc(nm(p))}</h2></div>`;
  const feats = A1.features.filter(f => f.properties.cc === p.id);
  const vdiv = feats.filter(f => S.divs[f.properties.k]);
  const cf = [[cities.length, t('cities')], [new Set(vs.filter(v => P[v.place_id].type !== 'locality').map(v => v.place_id)).size, t('sitesT')], [trips.size, t('trips')]]; if (feats.length) cf.push([vdiv.length, t('divisions')]);
  h += `<dl class="tiles c4">${cf.map(f => `<div><dt>${f[1]}</dt><dd>${f[0]}</dd></div>`).join('')}</dl>`;
  if (feats.length) {
    vdiv.sort((a, b) => S.divs[b.properties.k].size - S.divs[a.properties.k].size).forEach(f => {
      h += `<div class="div">${esc(divName(f))}</div>`;
      const k = f.properties.k, locs = S.divLocs[k];
      cities.filter(c => S.divs[k].has(c.id)).forEach(c => {
        // list the city when the city itself lies in this division; otherwise the member localities that do
        const names = (locs.has(c.id) || locDiv[c.id] === k) ? [c.id] : [...locs].filter(id => cityOf(id) === c.id);
        names.forEach(id => { h += `<button class="row city subrow" data-go="place:${c.id}"><span class="t">${esc(nm(P[id]))}</span></button>`; });
      });
      // a division seen only through a park or another stand-alone sight lists that instead
      if (!S.divs[k].size) [...locs].filter(id => P[id].type === 'area').forEach(id => { h += `<button class="row city subrow" data-go="place:${id}"><span class="t">${esc(nm(P[id]))}</span></button>`; });
    });
  } else {
    h += sect(t('citiesIn'));
    cities.forEach(c => { h += `<button class="row city" data-go="place:${c.id}"><span class="t">${esc(nm(P[c.id]))}</span></button>`; });
  }
  body.innerHTML = h + '</div>';
}
const KGROUP = { landmark: 'kLandmark', museum: 'kMuseum', campus: 'kCampus', park: 'kPark', garden: 'kPark', natural: 'kNature', scenic: 'kNature', stadium: 'kStadium', religious: 'kReligious', temple: 'kReligious', airport: 'kAirport', town: 'kTown' };
const KORDER = ['kLandmark', 'kMuseum', 'kReligious', 'kPark', 'kNature', 'kCampus', 'kStadium', 'kTown', 'kOther', 'kAirport'];
const ALLC = [...new Set(D.visits.map(v => v.city).concat(HOMES.map(s => cityOf(s.place_id))).filter(Boolean))];
const servedMemo = {};
function served(id) {          // the city a place belongs to for route purposes; an airport serves the nearest known city within 80 km
  if (id in servedMemo) return servedMemo[id];
  const p = P[id]; let out = cityOf(id) || id;
  if (p.kind === 'airport') { const c = coord(id), cc = countryOf(id); let bd = 80; ALLC.forEach(k => { const d = hav(c, coord(k)) + (countryOf(k) === cc ? 0 : 40); if (d < bd) { bd = d; out = k; } }); }
  return servedMemo[id] = out;
}
function touching(cid) { return S.trips.filter(tr => tr.visits.some(v => v.city === cid) || tr.legs.some(l => served(l.from) === cid || served(l.to) === cid)); }
function strip(cid, homes) {
  const cnt = {}; S.visits.forEach(v => { if (v.city === cid && v.year) { if (v.recurring && v.d.b && v.d.b.slice(0, 4) !== v.d.a.slice(0, 4)) { for (let y = +v.d.a.slice(0, 4); y <= +v.d.b.slice(0, 4); y++) cnt[y] = (cnt[y] || 0) + 1; } else cnt[v.year] = (cnt[v.year] || 0) + 1; } });
  const max = Math.max(1, ...Object.values(cnt));
  const isHome = y => homes.some(s => +s.ds.a.slice(0, 4) <= y && (!s.de || +s.de.a.slice(0, 4) >= y));
  return `<div class="sect">${t('presence')}</div><div class="strip">${YEARS.map(y => `<i class="${isHome(y) ? 'hm' : ''} ${cnt[y] ? 'on' : ''}" style="${cnt[y] ? `--o:${(0.35 + 0.65 * cnt[y] / max).toFixed(2)}` : ''}" data-tip="${[isHome(y) ? t('homeYear') : '', cnt[y] ? t('visitsN')(cnt[y]) : ''].filter(Boolean).length ? y + ': ' + [isHome(y) ? t('homeYear') : '', cnt[y] ? t('visitsN')(cnt[y]) : ''].filter(Boolean).join(SEP()) : y}"></i>`).join('')}</div><div class="stripx"><span>${YEARS[0]}</span><span>${YEARS[YEARS.length - 1]}</span></div>`;
}
function yearsOf(vs) {
  const ys = new Set(); vs.forEach(v => { for (let y = v.year; y <= v.y1; y++) ys.add(y); });
  const a = [...ys].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length; i++) { let j = i; while (a[j + 1] === a[j] + 1) j++; out.push(j > i ? a[i] + '–' + a[j] : '' + a[i]); i = j; }
  return out.join(', ');
}
function siteGroups(vs, cid) {
  const by = {}; vs.forEach(v => { const p = P[v.place_id]; if (p.type === 'locality' || p.kind === 'school') return; (by[p.id] ||= []).push(v); });
  const groups = {}; Object.keys(by).forEach(id => { (groups[KGROUP[P[id].kind] || 'kOther'] ||= []).push(id); });
  let h = '';
  KORDER.filter(k => groups[k]).forEach(k => {
    h += `<div class="kg"><div class="kh">${t(k)}</div>`;
    groups[k].sort((a, b) => by[a][0].d.from < by[b][0].d.from ? -1 : 1).forEach(id => { const s = by[id];
      h += `<button class="srow" data-go="place:${id}"><i class="dot ${s[0].purpose}"></i><span class="x">${esc(nm(P[id]).replace(/^[A-Z]{3} - /, ''))}</span><span class="d">${yearsOf(s)}</span></button>`; });
    h += `</div>`;
  });
  return { h, n: Object.keys(by).length };
}
function cityPage(p0) {
  const cid = p0.city_id || p0.id, p = P[cid];
  const vs = S.visits.filter(v => v.city === cid).sort((a, b) => a.d.from < b.d.from ? -1 : 1);
  const homes = HOMES.filter(s => cityOf(s.place_id) === cid), isHome = homes.length > 0;
  const occ = new Set(vs.map(v => v.occ)).size, trips = touching(cid);
  const members = D.places.filter(q => q.type === 'locality' && q.city_id === cid);
  let h = `<div class="detail city"><button class="back" data-go="list">← ${backLabel()}</button><div class="hero ${isHome ? 'home' : ''}"><p class="crumbs">${flag(countryOf(cid))}${esc(crumbs(cid))}</p><h2>${esc(nm(p))}</h2>`;
  if (isHome) h += homes.map(s => `<p class="badge"><i class="dot home"></i>${homeSpan(s)}</p>`).join('');
  if (members.length) h += `<p class="incl">${t('partOf')}: ${members.map(m => esc(nm(m))).join(', ')}</p>`;
  h += `</div>`;
  const sg = siteGroups(vs, cid);
  // headline numbers
  const facts = [];
  if (isHome) {
    const yrs = homes.reduce((n, s) => n + ((s.de ? new Date(lo(s.de.a)) : new Date(YEARS[YEARS.length - 1] + '-12-31')) - new Date(s.ds.from)) / (365.25 * 864e5), 0);
    const from = S.trips.filter(tr => cityOf(tr.origin_id) === cid);
    facts.push([yrs.toFixed(yrs < 10 ? 1 : 0), t('livedHere')], [sg.n, t('sitesT')], [from.length, t('tripsOut')], [num(from.reduce((n, x) => n + x.km, 0)), t('km')]);
  } else if (vs.length) facts.push([occ, t('visits'), ''], [sg.n, t('sitesT')], [vs[0].d.a.slice(0, 4), t('firstV')], [vs[vs.length - 1].d.a.slice(0, 4), t('lastV')]);
  if (facts.length) h += `<dl class="tiles c4">${facts.map(f => `<div><dt>${f[1]}</dt><dd>${f[0]}</dd></div>`).join('')}</dl>`;
  if (!vs.length && !isHome) h += `<p class="note" style="margin:14px 20px">${t('transfer')}</p>`;
  if (vs.length || isHome) h += strip(cid, homes);
  // how this city connects
  const arr = {}, link = {};
  S.trips.forEach(tr => tr.legs.forEach(l => { const a = served(l.from), b = served(l.to); if (a === b) return; if (b === cid) arr[l.mode] = (arr[l.mode] || 0) + 1; if (a === cid) link[b] = (link[b] || 0) + 1; else if (b === cid) link[a] = (link[a] || 0) + 1; }));
  const ms = MODES.filter(m => arr[m]);
  if (ms.length) h += `<div class="sect">${t('arrived')}</div><div class="arr">${ms.map(m => `<span>${sw(m)}${t(m)} <b>${arr[m]}</b></span>`).join('')}</div>`;
  const lk = Object.keys(link).filter(k => P[k]).sort((a, b) => link[b] - link[a]);
  if (lk.length && !isHome) h += sect(t('connections'), t('citiesN')(lk.length)) + `<div class="chips pad">${lk.map(k => `<button class="chip" data-go="place:${k}">${flag(countryOf(k))}${esc(short(P[k]))}${link[k] > 1 ? `<small>×${link[k]}</small>` : ''}</button>`).join('')}</div>`;
  if (isHome) {
    const from = S.trips.filter(tr => cityOf(tr.origin_id) === cid), dest = {};
    from.forEach(tr => new Set(tr.visits.map(v => v.city).filter(c => c && c !== cid)).forEach(c => dest[c] = (dest[c] || 0) + 1));
    const ds = Object.keys(dest).sort((a, b) => dest[b] - dest[a]);
    if (ds.length) h += sect(t('connections'), t('citiesIn2')(ds.length, new Set(ds.map(countryOf)).size)) + `<div class="chips pad">${ds.map(k => `<button class="chip" data-go="place:${k}">${flag(countryOf(k))}${esc(nm(P[k]))}${dest[k] > 1 ? `<small>×${dest[k]}</small>` : ''}</button>`).join('')}</div>`;
  }
  if (sg.n) h += sect(t('sitesT')) + sg.h;
  // trips
  const here = trips.filter(tr => tr.visits.some(v => v.city === cid) && cityOf(tr.origin_id) !== cid).reverse();
  if (here.length) h += sect(t('tripsHere')) + here.map(tripCard).join('');
  if (isHome) { const from = S.trips.filter(tr => cityOf(tr.origin_id) === cid).reverse(); if (from.length) h += sect(t('tripsFrom')) + from.slice(0, 5).map(tripCard).join('') + (from.length > 5 ? `<div class="chips pad"><button class="chip ghost" data-go="list">${t('inJournal')(from.length - 5)}</button></div>` : ''); }
  body.innerHTML = h + '</div>';
}
function sitePage(p) {
  const vs = S.visits.filter(v => v.place_id === p.id || up(v.place_id, q => q.id === p.id)).sort((a, b) => a.d.from < b.d.from ? -1 : 1);
  const city = cityOf(p.id), kg = KGROUP[p.kind];
  let h = `<div class="detail city"><button class="back" data-go="list">← ${backLabel()}</button><div class="hero"><p class="crumbs">${flag(countryOf(p.id))}${esc(crumbs(p.id))}</p><h2>${esc(nm(p))}</h2>${kg ? `<p class="badge">${t(kg)}</p>` : ''}</div>`;
  if (vs.length) h += `<dl class="tiles c4">${[[vs.length, t('visits')], [vs[0].d.a.slice(0, 4), t('firstV')], [vs[vs.length - 1].d.a.slice(0, 4), t('lastV')]].map(f => `<div><dt>${f[1]}</dt><dd>${f[0]}</dd></div>`).join('')}</dl>`;
  const st = STUDY.filter(u => u.place_id === p.id || up(u.place_id, q => q.id === p.id));      // schools and universities attended here
  if (st.length) h += `<div class="sect">${LANG === 'zh' ? '曾在此就读' : 'Studied here'}</div>` + st.map(u => `<div class="it"><span class="ic"><i class="dot"></i></span><span class="x">${fmt(u.ds)} – ${u.de ? fmt(u.de) : t('present')}${u.place_id !== p.id ? `<small>${esc(nm(P[u.place_id]))}</small>` : ''}</span></div>`).join('');
  else if (!vs.length) h += `<p class="note" style="margin:14px 20px">${t('transfer')}</p>`;
  if (city) h += `<div class="chips pad" style="margin-top:12px"><button class="chip" data-go="place:${city}">${flag(countryOf(city))}${esc(nm(P[city]))} ›</button></div>`;
  if (p.type === 'area') { const sg = siteGroups(vs.filter(v => v.place_id !== p.id), null); if (sg.n) h += `<div class="sect">${t('sites')}</div>` + sg.h; }
  if (vs.length) { h += `<div class="sect">${t('visits')}</div>`; let last = null;
    vs.forEach(v => { const key = v.trip_id || 'x' + v.id; if (key === last) return; last = key;
      if (v.trip_id) { const tr = TR[v.trip_id]; h += `<button class="it" data-go="trip:${tr.id}"><span class="ic">${sw(tripModes(tr)[0] || 'unknown')}</span><span class="x">${fmt(v.d)}<small>${t('onTrip')}: ${esc(tripTitle(tr))}</small></span></button>`; }
      else h += `<div class="it"><span class="ic"><i class="dot ${v.purpose}"></i></span><span class="x">${fmt(v.d)}<small>${t(v.purpose)}${v.recurring ? SEP() + t('regular').toLowerCase() : ''}</small> ${certTag(v.certainty)}</span></div>`; }); }
  body.innerHTML = h + '</div>';
}
function placeDetail(p) {
  if (p.type === 'country') return countryDetail(p);
  if (p.type === 'locality') return cityPage(p);
  return sitePage(p);
}
function lifeList() {
  const y0 = YEARS[0], y1 = YEARS[YEARS.length - 1] + 1, span = y1 - y0;
  const frac = s => (new Date(s).getTime() - new Date(y0 + '-01-01').getTime()) / (span * 365.25 * 864e5);
  let h = '';
  HOMES.forEach(s => {
    const a = Math.max(0, frac(s.ds.from)), b = Math.min(1, s.de ? frac(lo(s.de.a)) : 1);
    h += `<button class="stay" data-go="place:${s.place_id}"><div class="t">${flag(countryOf(s.place_id))}${esc(nm(P[s.place_id]))}</div><div class="m">${f1(s.ds.a)} – ${s.de ? f1(s.de.b || s.de.a) : t('present')}</div><div class="bar"><i style="left:${(a * 100).toFixed(1)}%;width:${Math.max(1, (b - a) * 100).toFixed(1)}%"></i></div></button>`;
  });
  body.innerHTML = h;
}

/* ---------- stats ---------- */
function hbars(rows, max, color) {            // rows: [label html, value, value text, colour?, go?]
  return `<div class="hb">` + rows.map(r => `<${r[4] ? 'button data-go="' + r[4] + '"' : 'div'} class="hbr" data-tip="${esc(r[5] || '')}"><span class="l">${r[0]}</span><span class="b"><i style="width:${Math.max(1.5, r[1] / max * 100).toFixed(1)}%;background:${r[3] || color}"></i></span><span class="v">${r[2]}</span></${r[4] ? 'button' : 'div'}>`).join('') + `</div>`;
}
function cols(vals, labels, tips) {          // single-series column chart
  const W = 332, H = 96, n = vals.length, max = Math.max(1, ...vals), bw = (W - 2 * (n - 1)) / n;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H + 16}" role="img"><line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="#d8cfbc"/>`;
  vals.forEach((v, i) => { const h = v / max * (H - 14), x = i * (bw + 2);
    s += `<g data-tip="${esc(tips[i])}"><rect x="${x.toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="transparent"/>` + (v ? `<path d="M${x.toFixed(1)},${H} v${-(h - 2).toFixed(1)} q0,-2 2,-2 h${(bw - 4).toFixed(1)} q2,0 2,2 v${(h - 2).toFixed(1)} z" fill="${INK}"/>` : '') + `</g>`;
    if (labels[i]) s += `<text x="${(x + bw / 2).toFixed(1)}" y="${H + 12}" text-anchor="middle">${labels[i]}</text>`; });
  const top = vals.indexOf(max); s += `<text x="${(top * (bw + 2) + bw / 2).toFixed(1)}" y="${(H - max / max * (H - 14) - 3).toFixed(1)}" text-anchor="middle" class="val">${max}</text>`;
  return s + `</svg>`;
}
function lines(series, years) {              // cumulative lines with end labels
  const W = 332, H = 120, padR = 74, padT = 8, max = Math.max(1, ...series.flatMap(s => s.v)), n = years.length;
  const X = i => n > 1 ? i / (n - 1) * (W - padR) : 0, Y = v => padT + (1 - v / max) * (H - padT);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H + 16}" role="img">`;
  [0, 0.5, 1].forEach(f => { s += `<line x1="0" x2="${W - padR}" y1="${Y(max * f).toFixed(1)}" y2="${Y(max * f).toFixed(1)}" stroke="#e4dccb"/>`; });
  series.forEach(se => { s += `<path d="${se.v.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join('')}" fill="none" stroke="${se.c}" stroke-width="2" stroke-linejoin="round"${se.dash ? ' stroke-dasharray="5 3"' : ''}/>`;
    const lv = se.v[n - 1]; s += `<circle cx="${X(n - 1).toFixed(1)}" cy="${Y(lv).toFixed(1)}" r="3.5" fill="${se.c}" stroke="#fbf8f1" stroke-width="2"/><text x="${(X(n - 1) + 8).toFixed(1)}" y="${(Y(lv) + 4).toFixed(1)}" class="val">${lv} ${esc(se.name)}</text>`; });
  years.forEach((y, i) => { if (y % 5 === 0 || n <= 6) s += `<text x="${X(i).toFixed(1)}" y="${H + 12}" text-anchor="middle">${y}</text>`; s += `<rect x="${(X(i) - (W - padR) / n / 2).toFixed(1)}" y="0" width="${((W - padR) / n).toFixed(1)}" height="${H}" fill="transparent" data-tip="${y}: ${series.map(se => se.v[i] + ' ' + se.name.toLowerCase()).join(SEP())}"/>`; });
  return s + `</svg>`;
}
function statsTab() {
  const years = YEARS.filter(inY);
  const legs = S.trips.flatMap(tr => tr.legs.filter(l => legIn(l, tr)).map(l => ({ ...l, tr })));
  const flights = legs.filter(l => l.mode === 'flight');
  const siteIds = new Set(S.visits.filter(v => P[v.place_id].type !== 'locality').map(v => v.place_id));
  const days = S.trips.reduce((s, x) => s + (x.days || 0), 0);
  const tiles = [[S.countries.size, t('countries')], [S.cityCount, t('cities')], [siteIds.size, t('sitesT')], [Object.keys(S.divs).length, t('divisions')], [S.trips.length, t('trips')], [flights.length, t('flightsT')], [num(days), t('daysT')], [num(S.km), t('km')]];
  let h = `<div class="stats"><dl class="tiles">${tiles.map(([v, k]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  // discovery (first visit to each city / country, over all time, shown for the selected years)
  const firstCity = {}, firstCountry = {};
  D.visits.filter(v => v.year).sort((a, b) => a.year - b.year).forEach(v => { if (v.city && !(v.city in firstCity)) firstCity[v.city] = v.year; if (!(v.country in firstCountry)) firstCountry[v.country] = v.year; });
  const cum = m => years.map(y => Object.values(m).filter(fy => fy <= y).length);
  h += `<h3>${t('discovery')}</h3>` + lines([{ name: t('cumCities'), v: cum(firstCity), c: INK }, { name: t('cumCountries'), v: cum(firstCountry), c: ACC, dash: 1 }], years);
  // trips per year
  const tpy = years.map(y => S.trips.filter(x => x.year === y).length);
  h += `<h3>${t('perYear')}</h3>` + cols(tpy, years.map(y => y % 5 === 0 || years.length <= 6 ? y : ''), years.map((y, i) => y + ': ' + t('tripsN')(tpy[i])));
  // distance by mode
  const km = {}; legs.forEach(l => km[l.mode] = (km[l.mode] || 0) + l.km);
  const ms = MODES.filter(m => km[m]); const mk = Math.max(1, ...ms.map(m => km[m]));
  h += `<h3>${t('byMode')}</h3>` + hbars(ms.map(m => [`${sw(m)} ${t(m)}`, km[m], num(km[m]) + ' ' + t('km'), MCOL[m], '', legs.filter(l => l.mode === m).length + ' ' + t('legs')]), mk);
  // purpose
  const pc = {}; S.visits.forEach(v => pc[v.purpose] = (pc[v.purpose] || 0) + 1); const ps = Object.keys(pc).sort((a, b) => pc[b] - pc[a]);
  h += `<h3>${t('why')}</h3>` + hbars(ps.map(p => [t(p), pc[p], pc[p], '', '', Math.round(pc[p] / S.visits.length * 100) + '%']), pc[ps[0]] || 1, INK);
  // top cities, countries
  const tc = S.cities.filter(c => !c.home).slice(0, 8);
  if (tc.length) h += `<h3>${t('topCities')}</h3>` + hbars(tc.map(c => [flag(countryOf(c.id)) + esc(nm(P[c.id])), c.occ, t('timesN')(c.occ), '', 'place:' + c.id, t('visitsN')(c.n)]), tc[0].occ, INK);
  const cc = {}; S.cities.forEach(c => { const k = countryOf(c.id); cc[k] = (cc[k] || 0) + 1; }); const cs = Object.keys(cc).sort((a, b) => cc[b] - cc[a]).slice(0, 10);
  if (cs.length) h += `<h3>${t('topCountries')}</h3>` + hbars(cs.map(k => [flag(k) + esc(nm(P[k])), cc[k], cc[k], '', 'place:' + k, '']), cc[cs[0]], INK);
  // records
  const rec = [];
  const lt = S.trips.filter(x => x.days).sort((a, b) => b.days - a.days)[0]; if (lt) rec.push([t('longestTrip'), `${lt.days} ${t('days')}`, tripTitle(lt) + SEP() + lt.year, 'trip:' + lt.id]);
  const lf = flights.slice().sort((a, b) => b.km - a.km)[0]; if (lf) rec.push([t('longestFlight'), `${num(lf.km)} ${t('km')}`, short(P[lf.from]) + ' → ' + short(P[lf.to]), 'trip:' + lf.tr.id]);
  const homeAt = d => { let hme = HOMES[0]; HOMES.forEach(s => { if (s.ds.from <= d) hme = s; }); return hme; };
  let far = null; S.visits.forEach(v => { const c = coord(v.place_id), hm = v.d && homeAt(v.d.from); if (!c || !hm) return; const k = hav(c, coord(hm.place_id)); if (!far || k > far.k) far = { k, v, hm }; });
  if (far) rec.push([t('farthest'), `${num(far.k)} ${t('km')}`, nm(P[far.v.place_id]) + ' ← ' + nm(P[far.hm.place_id]), 'place:' + far.v.place_id]);
  const ext = (f, pick) => { let best = null; S.visits.forEach(v => { const c = coord(v.place_id); if (c && (!best || pick(c, best.c))) best = { c, v }; }); return best; };
  [['north', (a, b) => a[1] > b[1], c => Math.abs(c[1]).toFixed(1) + '°' + (c[1] >= 0 ? 'N' : 'S')], ['south', (a, b) => a[1] < b[1], c => Math.abs(c[1]).toFixed(1) + '°' + (c[1] >= 0 ? 'N' : 'S')],
   ['east', (a, b) => a[0] > b[0], c => Math.abs(c[0]).toFixed(1) + '°' + (c[0] >= 0 ? 'E' : 'W')], ['west', (a, b) => a[0] < b[0], c => Math.abs(c[0]).toFixed(1) + '°' + (c[0] >= 0 ? 'E' : 'W')]]
    .forEach(([k, pick, f]) => { const e = ext(null, pick); if (e) rec.push([t(k), f(e.c), nm(P[e.v.place_id]), 'place:' + e.v.place_id]); });
  const by = years.map((y, i) => [y, S.trips.filter(x => x.year <= y && +(x.d.open || !x.d.to ? '9999' : x.d.to.slice(0, 4)) >= y).length, legs.filter(l => legYear(l, l.tr) === y).reduce((s, l) => s + l.km, 0)]).sort((a, b) => b[2] - a[2])[0]; if (by && by[2]) rec.push([t('busiest'), by[0], t('kmIn')(num(by[2]), by[1]), '']);
  const ts = S.sites.filter(s => P[s.id].kind !== 'airport' && s.n).sort((a, b) => b.n - a.n)[0]; if (ts) rec.push([t('topSite'), t('timesN')(ts.n), nm(P[ts.id]), 'place:' + ts.id]);
  const ap = {}; flights.forEach(l => [l.from, l.to].forEach(id => ap[id] = (ap[id] || 0) + 1)); const ta = Object.keys(ap).sort((a, b) => ap[b] - ap[a])[0]; if (ta) rec.push([t('topAirport'), t('flightsN')(ap[ta]), nm(P[ta]).replace(/^[A-Z]{3} - /, ''), 'place:' + ta]);
  h += `<h3>${t('records')}</h3><div class="recs">` + rec.map(r => `<${r[3] ? 'button data-go="' + r[3] + '"' : 'div'} class="rec"><span class="k">${r[0]}</span><span class="v">${r[1]}</span><span class="s">${esc(r[2])}</span></${r[3] ? 'button' : 'div'}>`).join('') + `</div>`;
  h += `<p class="foot">${t('daysNote')}</p></div>`;
  body.innerHTML = h;
}

function render() {
  header();
  if (SEL && SEL.type === 'trip' && TR[SEL.id]) tripDetail(TR[SEL.id]);
  else if (SEL && SEL.type === 'place' && P[SEL.id]) placeDetail(P[SEL.id]);
  else if (TAB === 'places') placesList(); else if (TAB === 'stats') statsTab(); else journal();
  body.scrollTop = 0; timeline();
}
function go(type, id) {
  if (type === 'list') { SEL = null; history.replaceState(null, '', location.pathname + location.search); }
  else { SEL = { type, id }; history.replaceState(null, '', '#' + type + '/' + id); }
  render(); if (map.getSource('hi')) applySel();
  if (SEL && SEL.type === 'trip') { const tr = TR[id]; focus(tr.legs.flatMap(l => (l.a && l.b) ? arc(l.a, l.b) : []).concat(tr.visits.map(v => coord(v.place_id))), 10); }
  if (SEL && SEL.type === 'place') {
    const p = P[id];
    if (p.type === 'locality') focus(D.visits.filter(v => v.city === (p.city_id || p.id)).map(v => coord(v.place_id)).concat([coord(id)]), 11.5);
    else if (p.type === 'country') { const fs = A1.features.filter(f => f.properties.cc === id && S.divs[f.properties.k]); focus(fs.flatMap(f => geomPts(f.geometry)).concat(S.visits.filter(v => v.country === id).map(v => coord(v.place_id))), 6.5); }
    else if (p.type === 'region') focus(D.visits.filter(v => up(v.place_id, q => q.id === id)).map(v => coord(v.place_id)), 7);
    else focus([coord(id)], 12);
  }
}
function route() { const m = location.hash.match(/^#(trip|place)\/(.+)$/); if (m && (m[1] === 'trip' ? TR[m[2]] : P[m[2]])) go(m[1], decodeURIComponent(m[2])); }
body.addEventListener('click', e => { const el = e.target.closest('[data-go]'); if (!el) return; const [a, b] = el.dataset.go.split(':'); if (a === 'list') go('list'); else go(a, b); });
document.getElementById('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; TAB = b.dataset.tab; go('list'); });
document.getElementById('lang').addEventListener('click', () => { LANG = LANG === 'en' ? 'zh' : 'en'; try { localStorage.setItem('pb-lang', LANG); } catch (e) {} render(); drawLabels(); });
document.getElementById('legend').addEventListener('click', e => {
  const b = e.target.closest('[data-show]'), g = e.target.closest('[data-group]');
  if (b) SHOW[b.dataset.show] = SHOW[b.dataset.show] ? 0 : 1;
  else if (g) { const ks = g.dataset.group.split(','), on = ks.some(k => !SHOW[k]) ? 1 : 0; ks.forEach(k => SHOW[k] = on); }
  else return;
  try { localStorage.setItem('pb-show', JSON.stringify(SHOW)); } catch (err) {}
  header(); applySel();
});
const setOpen = v => { OPEN = v; header(); drawLabels(); };
document.getElementById('collapse').addEventListener('click', () => setOpen(false));
document.getElementById('reopen').addEventListener('click', () => setOpen(true));
// The language toggle is switched off for now (the button is hidden in index.html), so a saved choice is ignored.
// To bring it back: remove `hidden` from the button and restore the line below.
// try { const l = localStorage.getItem('pb-lang'); if (l === 'zh' || l === 'en') LANG = l; } catch (e) {}

/* ---------- timeline ---------- */
function timeline() {
  const counts = {}; D.visits.forEach(v => { if (v.year) for (let y = v.year; y <= v.y1; y++) counts[y] = (counts[y] || 0) + 1; });
  const max = Math.max(...Object.values(counts));
  document.getElementById('tl-bars').innerHTML = YEARS.map(y => `<div class="yb ${YR ? (inY(y) ? 'on' : 'off') : ''}" data-y="${y}" data-tip="${y}: ${t('visitsN')(counts[y] || 0)}"><i style="height:${((counts[y] || 0) / max * 30).toFixed(1)}px"></i><span>${y % 5 === 0 ? y : (wide() ? '’' + String(y).slice(2) : '')}</span></div>`).join('');
  document.getElementById('tl-label').textContent = YR ? (YR[0] === YR[1] ? YR[0] : YR[0] + '–' + YR[1]) : t('allYears');
  const c = document.getElementById('tl-clear'); c.hidden = !YR; c.textContent = t('clear');
}
let dragFrom = null;
const bars = document.getElementById('tl-bars');
const setYR = r => { YR = r; if (SEL && SEL.type === 'trip' && !tripIn(TR[SEL.id])) SEL = null; refreshMap(); render(); };
bars.addEventListener('mousedown', e => { const b = e.target.closest('.yb'); if (!b) return; dragFrom = +b.dataset.y; });
bars.addEventListener('mouseover', e => { if (dragFrom == null) return; const b = e.target.closest('.yb'); if (!b) return; const y = +b.dataset.y; YR = [Math.min(dragFrom, y), Math.max(dragFrom, y)]; timeline(); });
window.addEventListener('mouseup', e => { if (dragFrom == null) return; const b = e.target.closest && e.target.closest('.yb'); const y = b ? +b.dataset.y : dragFrom; const r = [Math.min(dragFrom, y), Math.max(dragFrom, y)];
  const same = r[0] === r[1] && bars.dataset.last === String(y); bars.dataset.last = (r[0] === r[1] && !same) ? String(y) : ''; dragFrom = null; setYR(same ? null : r); });
document.getElementById('tl-clear').addEventListener('click', () => { bars.dataset.last = ''; setYR(null); });
window.addEventListener('resize', drawLabels);

render();
})();
