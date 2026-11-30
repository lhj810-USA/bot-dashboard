/* v22 — 위치 히스토리(이동·방문·도시·여행·월간 랩) + 지도 업그레이드(클러스터·히트맵·기간 슬라이더·경로 재생·맞춤·필터) */
"use strict";
const APP_VER22 = "v22";
document.documentElement.classList.add("v22");
try { Object.assign(TITLE, { places22: "위치 히스토리", wrapped22: "월간 랩" }); } catch (e) {}
Object.assign(IC21, {
  route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4zM4 16v2M20 16v2M7 13h.01M17 13h.01"/>',
  plane: '<path d="M2 16l20-8-6 12-3-5z"/><path d="M13 15l9-7"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  heat: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1 1.5 2 1.5 3 1-1.5 1.5-4 1.5-8z"/>',
  locate: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7.5"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  globe2: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
});

/* ---------- 0. 버전 배지 v22 ---------- */
verBadge21 = function () {
  const t = $("fresh");
  if (t && !$("ver21")) t.insertAdjacentHTML("afterend", `<button class="ver21" id="ver21" data-act="ver21" title="버전 · 업데이트 확인">${APP_VER22}</button>`);
  const b = $("ver21"); if (b && b.textContent !== APP_VER22) b.textContent = APP_VER22;
  const lk = $("lock");
  if (lk && !$("lockver21")) lk.insertAdjacentHTML("beforeend", `<div class="lockver21" id="lockver21">JARVIS ${APP_VER22}</div>`);
  const l2 = $("lockver21"); if (l2 && l2.textContent !== "JARVIS " + APP_VER22) l2.textContent = "JARVIS " + APP_VER22;
};
ACT.ver21 = () => {
  const sw = navigator.serviceWorker;
  if (!sw) return T(`JARVIS ${APP_VER22}`);
  sw.getRegistration().then(r => { if (r) r.update().catch(() => {}); });
  const ctl = sw.controller;
  if (!ctl) return T(`JARVIS ${APP_VER22} · 업데이트 확인 중`);
  const once = e => { if (e.data && e.data.type === "sw-ver") { T(`JARVIS ${APP_VER22} · 오프라인 캐시 ${e.data.ver} · 최신 버전 확인함`); sw.removeEventListener("message", once); } };
  sw.addEventListener("message", once); ctl.postMessage("ver");
  setTimeout(() => sw.removeEventListener("message", once), 3000);
};

/* ---------- 1. 기기 로컬 저장 (Google 타임라인 가져오기 · 직접 기록) — 기기 키로 AES-GCM 암호화 ---------- */
const DB22 = "jarvis_v22_loc";
function db22() {
  return new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error("IndexedDB 없음"));
    const q = indexedDB.open(DB22, 1);
    q.onupgradeneeded = () => { const d = q.result; if (!d.objectStoreNames.contains("loc")) d.createObjectStore("loc", { keyPath: "id" }); };
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}
async function put22(id, obj) {
  const key = await getDeviceAesKey20(); if (!key) throw new Error("잠금 해제 후에 저장할 수 있어요");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
  const d = await db22();
  return new Promise((res, rej) => { const t = d.transaction("loc", "readwrite"); t.objectStore("loc").put({ id, iv: u8ToB64_20(iv), ct: u8ToB64_20(ct), ts: Date.now() }); t.oncomplete = () => res(true); t.onerror = () => rej(t.error); });
}
async function del22(id) { const d = await db22(); return new Promise(res => { const t = d.transaction("loc", "readwrite"); t.objectStore("loc").delete(id); t.oncomplete = () => res(true); t.onerror = () => res(false); }); }
async function all22() {
  const key = await getDeviceAesKey20(); if (!key) return [];
  const d = await db22();
  const rows = await new Promise((res, rej) => { const t = d.transaction("loc", "readonly"); const q = t.objectStore("loc").getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); });
  const out = [];
  for (const r of rows) { try { out.push(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToU8_20(r.iv) }, key, b64ToU8_20(r.ct))))); } catch (e) {} }
  return out;
}
let _loc22 = { loaded: false, imports: [], rec: { id: "rec", events: [] } };
async function loadLoc22(force) {
  if (_loc22.loaded && !force) return _loc22;
  try {
    const rows = await all22();
    _loc22 = { loaded: true, imports: rows.filter(r => r.id !== "rec"), rec: rows.find(r => r.id === "rec") || { id: "rec", events: [] } };
    _agg22 = null;
  } catch (e) { _loc22.loaded = true; }
  return _loc22;
}
try { const lb = $("lockBtn"); if (lb) lb.addEventListener("click", () => { _loc22 = { loaded: false, imports: [], rec: { id: "rec", events: [] } }; _agg22 = null; }); } catch (e) {}

/* ---------- 2. Google 지도 타임라인 파서 (기기 안에서만) ---------- */
function ll22(v) {
  if (!v) return null;
  if (typeof v === "object") {
    if (v.latitudeE7 != null) return [v.latitudeE7 / 1e7, v.longitudeE7 / 1e7];
    if (v.latLng) return ll22(v.latLng);
    if (v.lat != null && (v.lng != null || v.lon != null)) return [+v.lat, +(v.lng != null ? v.lng : v.lon)];
    return null;
  }
  const m = String(v).match(/(-?\d+(?:\.\d+)?)°?\s*,\s*(-?\d+(?:\.\d+)?)/);
  return m ? [+m[1], +m[2]] : null;
}
const SEM22 = { HOME: "집(생활권)", INFERRED_HOME: "집(생활권)", WORK: "직장", INFERRED_WORK: "직장", SEARCHED_ADDRESS: "검색한 장소", ALIASED_LOCATION: "저장된 장소", UNKNOWN: "방문 장소" };
function localD22(ts) {
  const d = new Date(ts); if (isNaN(d)) return null;
  const p = n => String(n).padStart(2, "0");
  return { d: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, t: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` };
}
function tev22(p, start, end, name, extra) {
  const a = localD22(start); if (!a || !p) return null;
  const dur = end ? Math.max(0, Math.round((new Date(end) - new Date(start)) / 60000)) : null;
  return Object.assign({ d: a.d, t: a.t, lat: +p[0].toFixed(5), lon: +p[1].toFixed(5), src: "timeline", cat: "visit", name: name || "방문 장소", dur, est: false, cc: p[1] > 100 ? "KR" : "US" }, extra || {});
}
function parseTimeline22(obj) {
  const ev = [], mv = [];
  const segs = Array.isArray(obj) ? obj : (obj && (obj.semanticSegments || obj.timelineObjects)) || null;
  if (Array.isArray(segs)) {
    for (const s of segs) {
      if (s.placeVisit) {                                     // Takeout · Semantic Location History
        const v = s.placeVisit, loc = v.location || {}, du = v.duration || {};
        const e = tev22(ll22(loc), du.startTimestamp || (du.startTimestampMs && +du.startTimestampMs), du.endTimestamp || (du.endTimestampMs && +du.endTimestampMs), loc.name || SEM22[loc.semanticType] || loc.address);
        if (e) ev.push(e);
      } else if (s.activitySegment) {
        const a = s.activitySegment, du = a.duration || {}, d0 = localD22(du.startTimestamp || +du.startTimestampMs);
        if (d0 && a.distance) mv.push({ d: d0.d, km: a.distance / 1000, mode: a.activityType || "" });
      } else if (s.visit) {                                   // 기기 내보내기 Timeline.json
        const c = s.visit.topCandidate || {}, p = ll22(c.placeLocation);
        const e = tev22(p, s.startTime, s.endTime, SEM22[c.semanticType] || (c.semanticType && c.semanticType !== "UNKNOWN" ? c.semanticType : "방문 장소"));
        if (e) ev.push(e);
      } else if (s.activity) {
        const d0 = localD22(s.startTime), a = s.activity;
        let km = a.distanceMeters ? +a.distanceMeters / 1000 : null;
        if (km == null) { const p1 = ll22(a.start), p2 = ll22(a.end); if (p1 && p2) km = hav22(p1[0], p1[1], p2[0], p2[1]) * 1.2; }
        if (d0 && km) mv.push({ d: d0.d, km, mode: (a.topCandidate || {}).type || "" });
      }
    }
  }
  const recs = obj && Array.isArray(obj.locations) ? obj.locations : null;   // Records.json (원시 위치)
  if (recs) {
    let cur = null, last = null; const dayKm = {};
    const flush = () => { if (cur && cur.n >= 3 && (cur.t1 - cur.t0) >= 10 * 60000) { const e = tev22([cur.la / cur.n, cur.lo / cur.n], cur.t0, cur.t1, "머문 곳"); if (e) ev.push(e); } };
    for (const r of recs) {
      const p = ll22(r); const ts = r.timestamp ? new Date(r.timestamp).getTime() : +r.timestampMs;
      if (!p || !ts) continue;
      if (last) { const k = hav22(last[0], last[1], p[0], p[1]); if (k < 300) { const d = localD22(ts).d; dayKm[d] = (dayKm[d] || 0) + k; } }
      last = p;
      if (cur && hav22(cur.la / cur.n, cur.lo / cur.n, p[0], p[1]) < 0.15) { cur.la += p[0]; cur.lo += p[1]; cur.n++; cur.t1 = ts; }
      else { flush(); cur = { la: p[0], lo: p[1], n: 1, t0: ts, t1: ts }; }
    }
    flush();
    Object.entries(dayKm).forEach(([d, km]) => mv.push({ d, km, mode: "raw" }));
  }
  return { events: ev.slice(-30000), moves: mv.slice(-30000) };
}

/* ---------- 3. 집계 ---------- */
function hav22(a, b, c, d) { const R = 6371, p1 = a * Math.PI / 180, p2 = c * Math.PI / 180, dp = p2 - p1, dl = (d - b) * Math.PI / 180; const x = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
const LH22 = () => (D && D.locHist) || { events: [], home: { lat: 30.5052, lon: -97.8203, label: "Cedar Park TX 78613" } };
const HOME22 = () => LH22().home || { lat: 30.5052, lon: -97.8203, label: "Cedar Park TX 78613" };
const KRH22 = () => LH22().homeKR || { lat: 37.30, lon: 127.09, label: "용인 생활권" };
const base22 = e => (e.cc === "KR" ? KRH22() : HOME22());
const CAT22 = {
  grocery: ["장보기", "cart", "#6EE7B7"], food: ["외식", "food", "#FDBA74"], coffee: ["카페", "coffee", "#E9D8A6"], shop: ["쇼핑", "bag", "#F9A8D4"],
  outing: ["나들이·아이들", "kids", "#8AB4FF"], travel: ["여행·숙박", "plane", "#C4B5FD"], car: ["차·주차", "car", "#94A3B8"], health: ["병원", "heart", "#FB7185"],
  care: ["관리·운동", "heart", "#FDA4AF"], errand: ["볼일", "pin", "#A5B4FC"], photo: ["사진", "photo", "#FCA5A5"], visit: ["방문", "pin", "#7DD3FC"]
};
const DWELL22 = { errand: 15, grocery: 35, coffee: 25, food: 60, shop: 40, outing: 150, travel: 720, car: 15, health: 60, care: 60, photo: 90, visit: 60 };
const SRCLAB22 = { photo: "사진 GPS", card: "카드 내역", timeline: "Google 타임라인", me: "직접 기록" };
let _agg22 = null, _per22 = "all";
function allEv22() {
  const L = LH22(), out = (L.events || []).slice();
  (_loc22.imports || []).forEach(im => (im.events || []).forEach(e => out.push(e)));
  ((_loc22.rec || {}).events || []).forEach(e => out.push(e));
  return out.filter(e => e && e.d && isFinite(e.lat) && isFinite(e.lon)).sort((a, b) => (a.d + (a.t || "")).localeCompare(b.d + (b.t || "")));
}
function allMoves22() { const m = []; (_loc22.imports || []).forEach(im => (im.moves || []).forEach(x => m.push(x))); return m; }
function perRange22(per, evs) {
  if (!evs.length) return ["0000-00-00", "9999-99-99"];
  const now = new Date(), p = n => String(n).padStart(2, "0");
  const td = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  if (per === "month") return [td.slice(0, 7) + "-01", "9999-99-99"];
  if (per === "90") { const d = new Date(Date.now() - 90 * 864e5); return [`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, "9999-99-99"]; }
  if (per === "year") return [td.slice(0, 4) + "-01-01", "9999-99-99"];
  return ["0000-00-00", "9999-99-99"];
}
function placeKey22(e) { return e.src === "card" ? "c:" + e.name : "g:" + Math.round(e.lat / 0.002) + "," + Math.round(e.lon / 0.002); }
function places22(evs) {
  const m = new Map();
  for (const e of evs) {
    const k = placeKey22(e); let p = m.get(k);
    if (!p) { p = { k, name: e.name, lat: e.lat, lon: e.lon, cat: e.cat, city: e.city, st: e.st, cc: e.cc, days: new Set(), n: 0, spend: 0, srcs: new Set(), pids: [], dur: 0, durN: 0, est: true, first: e.d, last: e.d, ts: {} }; m.set(k, p); }
    p.days.add(e.d); p.n++; p.spend += +e.amt || 0; p.srcs.add(e.src);
    if (e.pid && p.pids.length < 6 && !p.pids.includes(e.pid)) p.pids.push(e.pid);
    if (e.dur) { p.dur += e.dur; p.durN++; }
    if (e.t) (p.ts[e.d] = p.ts[e.d] || []).push(e.t);
    if (e.d < p.first) p.first = e.d; if (e.d > p.last) p.last = e.d;
    if (!e.est) p.est = false;
    if ((!p.name || /방문 장소|머문 곳/.test(p.name)) && e.name) p.name = e.name;
    if (!p.city && e.city) p.city = e.city;
  }
  return [...m.values()].map(p => {
    let dwell = p.durN ? Math.round(p.dur / p.durN) : null;
    const dwEst = !p.durN;
    if (dwell == null) {
      const spans = Object.values(p.ts).filter(a => a.length > 1).map(a => { a.sort(); return (new Date(a[a.length - 1]) - new Date(a[0])) / 60000; });
      dwell = spans.length ? Math.round(spans.reduce((s, x) => s + x, 0) / spans.length) + 15 : (DWELL22[p.cat] || 45);
    }
    return Object.assign(p, { visits: p.days.size, dwell, dwEst, srcs: [...p.srcs] });
  }).sort((a, b) => b.visits - a.visits || b.n - a.n);
}
function dayKm22(evs, moves) {
  const byDay = {}; evs.forEach(e => (byDay[e.d] = byDay[e.d] || []).push(e));
  const real = {}; (moves || []).forEach(m => { real[m.d] = (real[m.d] || 0) + (+m.km || 0); });
  const out = {};
  for (const [d, es] of Object.entries(byDay)) {
    if (real[d]) { out[d] = { km: real[d], est: false }; continue; }
    const b = base22(es[0]); const pts = []; const seen = new Set();
    es.forEach(e => { const k = e.lat.toFixed(3) + "," + e.lon.toFixed(3); if (!seen.has(k)) { seen.add(k); pts.push([e.lat, e.lon]); } });
    let cur = [b.lat, b.lon], tot = 0;
    while (pts.length) { let bi = 0, bd = 1e9; pts.forEach((q, i) => { const dd = hav22(cur[0], cur[1], q[0], q[1]); if (dd < bd) { bd = dd; bi = i; } }); tot += bd; cur = pts.splice(bi, 1)[0]; }
    tot += hav22(cur[0], cur[1], b.lat, b.lon);
    out[d] = { km: tot * 1.25, est: true };
  }
  return out;
}
function trips22(evs) {
  const far = {}; evs.forEach(e => { const b = base22(e), k = hav22(e.lat, e.lon, b.lat, b.lon); if (k > 60) (far[e.d] = far[e.d] || []).push(Object.assign({ _k: k }, e)); });
  const days = Object.keys(far).sort(), out = [];
  let cur = null;
  const dd = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  for (const d of days) {
    if (cur && dd(cur.end, d) <= 2) { cur.end = d; cur.ev.push(...far[d]); }
    else { if (cur) out.push(cur); cur = { start: d, end: d, ev: far[d].slice() }; }
  }
  if (cur) out.push(cur);
  return out.map(t => {
    const fx = t.ev.reduce((a, b) => (b._k > a._k ? b : a));
    const cities = [...new Set(t.ev.map(e => e.city).filter(Boolean))];
    return { start: t.start, end: t.end, days: dd(t.start, t.end) + 1, dest: fx.city || fx.name, destName: fx.name, lat: fx.lat, lon: fx.lon, maxKm: fx._k, km: Math.round(fx._k * 2 * 1.25),
      cities, photos: t.ev.filter(e => e.pid).map(e => e.pid), spend: t.ev.reduce((s, e) => s + (+e.amt || 0), 0), n: t.ev.length,
      srcs: [...new Set(t.ev.map(e => SRCLAB22[e.src] || e.src))], est: t.ev.every(e => e.est) };
  }).sort((a, b) => b.start.localeCompare(a.start));
}
function moves22(evs) {             // 국가가 바뀐 장기 이동 (예: 한국 → 텍사스)
  const runs = []; let run = null;
  for (const e of evs) { if (!run || run.cc !== e.cc) { run = { cc: e.cc, first: e, last: e }; runs.push(run); } else run.last = e; }
  const res = [];
  for (let i = 0; i < runs.length - 1; i++) {
    const a = runs[i], b = runs[i + 1];
    const spanA = (new Date(a.last.d) - new Date(a.first.d)) / 864e5, spanB = (new Date(b.last.d) - new Date(b.first.d)) / 864e5;
    const lab = e => { const h = base22(e); return hav22(e.lat, e.lon, h.lat, h.lon) < 40 ? (e.cc === "KR" ? "용인" : "Cedar Park") : (e.city || (e.cc === "KR" ? "한국" : "미국")); };
    if (spanA >= 30 && spanB >= 30) res.push({ from: lab(a.last), fromCC: a.cc, to: lab(b.first), toCC: b.cc, toCC: b.cc, after: a.last.d, before: b.first.d, km: Math.round(hav22(a.last.lat, a.last.lon, b.first.lat, b.first.lon)) });
  }
  return res;
}
function agg22(per) {
  per = per || _per22;
  const all = allEv22(), mv = allMoves22();
  const key = per + "|" + all.length + "|" + mv.length;
  if (_agg22 && _agg22.key === key) return _agg22;
  const [a, b] = perRange22(per, all);
  const evs = all.filter(e => e.d >= a && e.d <= b);
  const allPlaces = places22(all), firstOf = {}; allPlaces.forEach(p => { firstOf[p.k] = p.first; });
  const pl = places22(evs), km = dayKm22(evs, mv.filter(m => m.d >= a && m.d <= b));
  const cities = {}; evs.forEach(e => { if (!e.city) return; const k = e.city + "|" + (e.cc || ""); const c = cities[k] = cities[k] || { city: e.city, st: e.st, cc: e.cc, n: 0, days: new Set(), last: e.d }; c.n++; c.days.add(e.d); if (e.d > c.last) c.last = e.d; });
  const cl = Object.values(cities).map(c => Object.assign(c, { visits: c.days.size })).sort((x, y) => y.visits - x.visits);
  const months = {};
  evs.forEach(e => { const ym = e.d.slice(0, 7); const m = months[ym] = months[ym] || { ym, ev: [], days: new Set(), places: new Set(), wk: new Set() }; m.ev.push(e); m.days.add(e.d); m.places.add(placeKey22(e)); const wd = new Date(e.d + "T12:00").getDay(); if (wd === 0 || wd === 6) m.wk.add(e.d); });
  Object.values(months).forEach(m => {
    m.newPlaces = [...m.places].filter(k => (firstOf[k] || "").slice(0, 7) === m.ym);
    m.km = [...m.days].reduce((s, d) => s + ((km[d] || {}).km || 0), 0);
    m.kmEst = [...m.days].some(d => (km[d] || {}).est !== false);
  });
  const cats = {}; pl.forEach(p => { cats[p.cat] = (cats[p.cat] || 0) + p.visits; });
  const states = new Set(evs.filter(e => e.st).map(e => (e.cc || "") + ":" + e.st)), ccs = new Set(evs.map(e => e.cc).filter(Boolean));
  const kmTot = Object.values(km).reduce((s, x) => s + x.km, 0), kmEst = Object.values(km).some(x => x.est);
  _agg22 = { key, per, range: [a, b], evs, all, places: pl, allPlaces, firstOf, km, kmTot, kmEst, cities: cl, months, trips: trips22(evs), moves: moves22(all), cats, states: states.size, countries: ccs.size, outDays: new Set(evs.map(e => e.d)).size };
  return _agg22;
}
function fmtKm22(k) { return Math.round(k).toLocaleString(); }
function ymLab22(ym) { return ym ? `${+ym.slice(5, 7)}월` : ""; }
function ymFull22(ym) { return ym ? `${ym.slice(0, 4)}년 ${+ym.slice(5, 7)}월` : ""; }
function dLab22(d) { const x = new Date(d + "T12:00"); return `${x.getMonth() + 1}/${x.getDate()}(${"일월화수목금토"[x.getDay()]})`; }
function flag22(cc) { return cc === "KR" ? "🇰🇷" : cc === "US" ? "🇺🇸" : "📍"; }
function catChip22(c) { const x = CAT22[c] || CAT22.visit; return `<span class="cat22" style="--c:${x[2]}">${ic21(x[1], 12)} ${esc(x[0])}</span>`; }
function estTag22(est, src) { return `<span class="src22">${esc(src)}${est ? " · 추정" : ""}</span>`; }
function insights22(A) {
  const out = [], pl = A.places, mk = Object.keys(A.months).sort(), lastM = mk[mk.length - 1];
  if (pl[0]) out.push({ ic: (CAT22[pl[0].cat] || CAT22.visit)[1], t: `가장 자주 간 곳은 ${pl[0].name}`, b: `${pl[0].visits}일 방문 · ${pl[0].first.slice(2).replace(/-/g, ".")} 첫 방문 · 최근 ${pl[0].last.slice(5).replace("-", "/")}`, s: pl[0].srcs.map(s => SRCLAB22[s] || s).join("·"), est: pl[0].est });
  const cof = pl.find(p => p.cat === "coffee"); if (cof) out.push({ ic: "coffee", t: `단골 카페: ${cof.name}`, b: `${cof.visits}번 · 한 번에 약 ${cof.dwell}분 머무는 편`, s: "카드 내역", est: true });
  if (lastM) { const m = A.months[lastM]; if (m.newPlaces.length) out.push({ ic: "spark", t: `${ymLab22(lastM)}에 새로 간 곳 ${m.newPlaces.length}곳`, b: m.newPlaces.slice(0, 4).map(k => (A.allPlaces.find(p => p.k === k) || {}).name).filter(Boolean).join(" · "), s: "카드·사진", est: true }); }
  const isWk = e => { const w = new Date(e.d + "T12:00").getDay(); return w === 0 || w === 6; };
  if (A.evs.length) {
    const wk = A.evs.filter(isWk), outing = A.evs.filter(e => e.cat === "outing" || e.cat === "photo"), wo = outing.filter(isWk);
    out.push({ ic: "kids", t: `나들이의 ${outing.length ? Math.round(wo.length * 100 / outing.length) : 0}%는 주말`, b: `전체 방문 중 주말 ${Math.round(wk.length * 100 / A.evs.length)}% · 평일엔 장보기·카페 위주`, s: "카드·사진", est: true });
  }
  const t0 = A.trips.slice().sort((a, b) => b.maxKm - a.maxKm)[0];
  if (t0) out.push({ ic: "plane", t: `가장 먼 여행: ${t0.dest}`, b: `${t0.start.slice(5).replace("-", "/")}${t0.end !== t0.start ? "–" + t0.end.slice(5).replace("-", "/") : ""} · 생활권에서 약 ${Math.round(t0.maxKm).toLocaleString()}km`, s: t0.srcs.join("·"), est: t0.est });
  (A.moves || []).slice(-1).forEach(m => out.push({ ic: "globe2", t: `${m.fromCC === "KR" ? "한국" : "미국"} → ${m.toCC === "US" ? "텍사스" : "한국"} 이주`, b: `${m.after.slice(0, 7).replace("-", ".")} ~ ${m.before.slice(0, 7).replace("-", ".")} 사이 · 약 ${m.km.toLocaleString()}km`, s: "사진 GPS·카드", est: true }));
  const gro = pl.filter(p => p.cat === "grocery"); if (gro.length >= 2) out.push({ ic: "cart", t: `장보기 루틴: ${gro[0].name} · ${gro[1].name}`, b: `두 곳 합쳐 ${gro[0].visits + gro[1].visits}일 · 번갈아 다니는 패턴`, s: "카드 내역", est: true });
  const plan = (LH22().plans || [])[0]; if (plan) out.push({ ic: "plane", t: `다가오는 여행 예약: ${plan.city || plan.name}`, b: `${plan.d.slice(5).replace("-", "/")} 숙소 결제 · 당시 텍사스에 있어서 예정 여행으로 봤어요`, s: "카드 내역", est: true });
  return out;
}
function bars22(A, opts) {
  const o = opts || {}, mk = Object.keys(A.months).sort().slice(-(o.n || 12));
  if (!mk.length) return "";
  const W = o.w || 320, H = o.h || 90, mx = Math.max(...mk.map(k => A.months[k].days.size), 1), bw = W / mk.length;
  return `<svg class="bars22" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="월별 외출일">
    <defs><linearGradient id="bg22" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9A6FF"/><stop offset="1" stop-color="#8AB4FF" stop-opacity=".35"/></linearGradient></defs>
    ${mk.map((k, i) => { const v = A.months[k].days.size, h = Math.max(3, v / mx * H); return `<g ${o.click ? `data-go="wrapped22:${k}"` : ""} class="b22"><rect x="${(i * bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${H + 16}" fill="transparent"/><rect class="br22" x="${(i * bw + bw * .2).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw * .6).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(5, bw * .25).toFixed(1)}" fill="url(#bg22)" style="--i:${i}"/><text x="${(i * bw + bw / 2).toFixed(1)}" y="${H + 13}" text-anchor="middle">${+k.slice(5)}</text>${o.val ? `<text class="v" x="${(i * bw + bw / 2).toFixed(1)}" y="${Math.max(9, H - h - 4).toFixed(1)}" text-anchor="middle">${v}</text>` : ""}</g>`; }).join("")}
  </svg>`;
}

/* ---------- 4. 위치 히스토리 화면 ---------- */
let _tlMore22 = 2;
V.places22 = function () {
  setTimeout(() => {
    if (!_loc22.loaded) loadLoc22().then(() => { if (cur().split(":")[0] === "places22" && (_loc22.imports.length || _loc22.rec.events.length)) render(); });
    bindLoc22(); mountHist22(); hydrateThumbs22();
  }, 40);
  const A = agg22(), mk = Object.keys(A.months).sort(), lastM = mk[mk.length - 1];
  if (!A.all.length) return `<div class="hub18 lh22"><section class="hero21 lhhero22 empty22"><p class="ey">LOCATION HISTORY</p><h2 class="h18">아직 위치 기록이 없어요</h2><p class="mut">사진 GPS·카드 가맹점을 루틴이 모으면 여기에 쌓여요. 아래에서 Google 지도 타임라인 파일을 가져올 수도 있어요.</p></section>${importCard22()}</div>`;
  const ins = insights22(A), lm = lastM ? A.months[lastM] : null, AA = agg22("all") === A ? A : null;
  const pers = [["all", "전체"], ["year", "올해"], ["90", "90일"], ["month", "이번 달"]];
  const catTot = Object.values(A.cats).reduce((s, x) => s + x, 0) || 1;
  const catsSorted = Object.entries(A.cats).sort((a, b) => b[1] - a[1]);
  const byMonth = {}; A.evs.forEach(e => { const ym = e.d.slice(0, 7); const bm = byMonth[ym] = byMonth[ym] || {}; (bm[e.d] = bm[e.d] || []).push(e); });
  const tripOf = d => A.trips.find(t => d >= t.start && d <= t.end);
  const tlMonths = Object.keys(byMonth).sort().reverse();
  const tl = tlMonths.slice(0, _tlMore22).map(ym => {
    const days = Object.keys(byMonth[ym]).sort().reverse(), m = A.months[ym];
    return `<div class="tlm22"><div class="tlmh22"><b>${ymFull22(ym)}</b><span>${m.days.size}일 · ${m.places.size}곳 · ~${fmtKm22(m.km)}km</span><button class="lnk21" data-go="wrapped22:${ym}">랩 ${ic21("arrow", 12)}</button></div>
      ${days.map(d => { const es = byMonth[ym][d], tp = tripOf(d), ps = places22(es), k = (A.km[d] || {}).km || 0;
        return `<div class="tld22${tp ? " trip" : ""}"><span class="tldd22"><b>${dLab22(d)}</b><em>${Math.round(k)}km</em></span><span class="tlp22">${tp && tp.start === d ? `<i class="trp22">${ic21("plane", 11)} ${esc(tp.dest)} 여행</i>` : ""}${ps.slice(0, 5).map(p => `<button class="tpc22" data-act="mapgo22:${p.lat},${p.lon},14" style="--c:${(CAT22[p.cat] || CAT22.visit)[2]}">${ic21((CAT22[p.cat] || CAT22.visit)[1], 11)}${esc(String(p.name).slice(0, 18))}</button>`).join("")}${ps.length > 5 ? `<i class="mut">+${ps.length - 5}</i>` : ""}</span></div>`; }).join("")}</div>`;
  }).join("");
  const tops = A.places.slice(0, 10), maxV = tops[0] ? tops[0].visits : 1;
  const r0 = A.evs.length ? A.evs[0].d : A.all[0].d, r1 = A.evs.length ? A.evs[A.evs.length - 1].d : A.all[A.all.length - 1].d;
  return `<div class="hub18 lh22">
    <section class="hero21 lhhero22">
      <div id="map22_hero" class="lhmap22" role="button" aria-label="지도에서 이동 경로 보기" data-act="mapopen22:hist"></div>
      <div class="lhov22">
        <p class="ey">LOCATION HISTORY · ${esc(r0.slice(0, 7).replace("-", "."))} – ${esc(r1.slice(0, 7).replace("-", "."))}</p>
        <div class="lhbig22"><b class="num" data-count="${A.places.length}">${A.places.length}</b><span>곳을 다녀왔어요</span></div>
        <div class="lhkpi22">
          <div><b class="num">${A.cities.length}</b><span>도시</span></div>
          <div><b class="num">${A.states}<small>·${A.countries}</small></b><span>주·도 · 국가</span></div>
          <div><b class="num">${fmtKm22(A.kmTot)}</b><span>km${A.kmEst ? " 추정" : ""}</span></div>
          <div><b class="num">${A.outDays}</b><span>외출일</span></div>
        </div>
      </div>
    </section>
    <div class="seg22" role="tablist">${pers.map(([k, l]) => `<button class="${_per22 === k ? "on" : ""}" data-act="per22:${k}">${l}</button>`).join("")}</div>
    ${lm ? `<button class="wrapc22" data-go="wrapped22:${lastM}">
      <span class="wk22">${ic21("spark", 13)} ${ymLab22(lastM)} 랩 · WRAPPED</span>
      <span class="wn22"><span><b class="num">${lm.places.size}</b><em>곳</em></span><span><b class="num">${lm.newPlaces.length}</b><em>새로운 곳</em></span><span><b class="num">${fmtKm22(lm.km)}</b><em>km</em></span></span>
      <span class="wgo22">이번 달 이야기 보기 ${ic21("arrow", 14)}</span></button>` : ""}
    <section class="sect21 glass2 pad22"><div class="sh21"><p class="ey">월별 외출일</p><span class="mut sm22">막대를 탭하면 그 달의 랩</span></div>${bars22(A, { click: 1, val: 1, n: 14, h: 96 })}</section>
    <section class="sect21"><div class="sh21"><p class="ey">AI 인사이트 · 위치</p><span class="mut sm22">${ic21("spark", 12)} 기기에서 계산</span></div>
      <div class="ins22">${ins.map(x => `<div class="in22"><span class="ii22">${ic21(x.ic, 18)}</span><span><b>${esc(x.t)}</b><em>${esc(x.b)}</em>${estTag22(x.est, x.s)}</span></div>`).join("")}</div></section>
    ${A.trips.length || A.moves.length ? `<section class="sect21"><div class="sh21"><p class="ey">여행 · 이동</p><span class="mut sm22">${A.trips.length}번 · 생활권 60km 밖</span></div>
      <div class="car21 trips22">${A.moves.map(m => `<div class="trc22 mv"><span class="trk22">${ic21("globe2", 13)} 이주 · 추정</span><b>${flag22(m.fromCC)} ${esc(m.from)} → ${flag22(m.toCC)} ${esc(m.to)}</b><em>${esc(m.after.slice(0, 7))} ~ ${esc(m.before.slice(0, 7))}</em><span class="trs22">약 ${m.km.toLocaleString()}km · 사진 GPS·카드</span></div>`).join("")}
      ${A.trips.slice(0, 14).map(t => `<button class="trc22${t.photos.length ? " hasph" : ""}" data-act="mapgo22:${t.lat},${t.lon},${t.maxKm > 400 ? 8 : 9}">${t.photos.length ? `<span class="trimg22" data-pid="${esc(t.photos[0])}"></span>` : ""}<span class="trk22">${ic21("plane", 13)} ${esc(t.start.slice(5).replace("-", "/"))}${t.end !== t.start ? "–" + esc(t.end.slice(5).replace("-", "/")) : ""} · ${t.days}일</span>
        <b>${esc(t.dest)}</b><em>${esc(t.cities.slice(0, 3).join(" · "))}</em><span class="trs22">왕복 ~${t.km.toLocaleString()}km${t.spend ? " · $" + Math.round(t.spend).toLocaleString() : ""} · ${esc(t.srcs.join("·"))}${t.est ? " · 추정" : ""}</span></button>`).join("")}</div></section>` : ""}
    <section class="sect21 glass2 pad22"><div class="sh21"><p class="ey">자주 간 곳 TOP ${tops.length}</p><button class="lnk21" data-act="mapopen22:hist">지도 ${ic21("arrow", 14)}</button></div>
      <ol class="top22">${tops.map((p, i) => `<li><button data-act="mapgo22:${p.lat},${p.lon},15"><i class="rk22">${i + 1}</i><span class="tpm22"><b>${esc(p.name)}</b><em>${catChip22(p.cat)} ${esc(p.city || "")} · 처음 ${esc(p.first.slice(2).replace(/-/g, "."))} · 최근 ${esc(p.last.slice(5).replace("-", "/"))} · ~${p.dwell}분${p.dwEst ? "(추정)" : ""}${p.spend ? " · $" + Math.round(p.spend).toLocaleString() : ""}</em><span class="tbar22"><i style="width:${Math.max(6, p.visits / maxV * 100).toFixed(0)}%;--c:${(CAT22[p.cat] || CAT22.visit)[2]}"></i></span></span><span class="tpv22"><b class="num">${p.visits}</b><em>일</em></span></button></li>`).join("")}</ol>
      <p class="mut sm22">카드 가맹점 위치는 이름으로 찾은 지점이라 추정이에요 (체인점은 가까운 지점 기준). 사진 GPS는 정확한 위치예요.</p></section>
    <section class="sect21 glass2 pad22"><div class="sh21"><p class="ey">카테고리</p><span class="mut sm22">방문일 기준</span></div>
      <div class="stk22">${catsSorted.map(([c, v]) => `<i style="flex:${v};background:${(CAT22[c] || CAT22.visit)[2]}"></i>`).join("")}</div>
      <div class="lg22">${catsSorted.map(([c, v]) => `<span>${catChip22(c)} <b class="num">${Math.round(v * 100 / catTot)}%</b></span>`).join("")}</div></section>
    <section class="sect21 glass2 pad22"><div class="sh21"><p class="ey">도시 ${A.cities.length}곳</p><span class="mut sm22">${A.countries}개국 · ${A.states}개 주·도</span></div>
      <div class="cty22">${A.cities.slice(0, 24).map(c => `<span>${flag22(c.cc)} ${esc(c.city)}<b class="num">${c.visits}</b></span>`).join("")}</div></section>
    <section class="sect21"><div class="sh21"><p class="ey">이동 타임라인</p><span class="mut sm22">날짜별 방문 · 탭하면 지도</span></div>
      <div class="tl22">${tl}</div>${tlMonths.length > _tlMore22 ? `<button class="more22" data-act="tlmore22">이전 달 더 보기 · ${tlMonths.length - _tlMore22}개월</button>` : ""}</section>
    ${importCard22()}
  </div>`;
};
function importCard22() {
  const L = LH22(), st = L.stats || {}, im = _loc22.imports || [], rec = (_loc22.rec || {}).events || [];
  return `<section class="sect21 glass2 pad22 imp22"><div class="sh21"><p class="ey">데이터 출처 · 가져오기</p><span class="mut sm22">${esc(String(L.generatedAt || "").slice(5, 16).replace("T", " "))} 갱신</span></div>
    <div class="srcs22">
      <div><b class="num">${st.photoEvents || 0}</b><span>사진 GPS<br>정확</span></div>
      <div><b class="num">${st.merchantsGeocoded || 0}</b><span>가맹점 위치<br>추정</span></div>
      <div><b class="num">${im.reduce((s, x) => s + (x.events || []).length, 0)}</b><span>타임라인<br>방문</span></div>
      <div><b class="num">${rec.length}</b><span>직접<br>기록</span></div>
    </div>
    <label class="upl22">${ic21("upload", 18)}<span><b>Google 지도 타임라인 가져오기</b><em>휴대폰에서 내보낸 Timeline.json, 또는 Takeout의 Records.json · Semantic Location History(월별 JSON). 이 기기 안에서만 읽고 암호화해 저장해요.</em></span><input type="file" id="tlfile22" accept=".json,application/json" multiple></label>
    <button class="btn22" data-act="rec22">${ic21("locate", 16)} 지금 위치 기록하기 <em>선택 · 기기에만 저장</em></button>
    ${im.length ? `<div class="iml22">${im.map(x => `<div><span>${esc(x.name)} · ${(x.events || []).length}곳 · ${esc(String(x.range || ""))}</span><button class="pill" data-act="imdel22:${esc(x.id)}">삭제</button></div>`).join("")}</div>` : ""}
    <p class="mut sm22">휴대폰 Google 지도 → 프로필 → 내 타임라인 → ⋮ → 위치 및 개인정보 보호 설정 → ‘타임라인 데이터 내보내기’. 위치 데이터는 외부 AI로 보내지 않고, 집은 Cedar Park 생활권까지만 표시해요. 확인 안 된 먼 체인점 결제 ${st.droppedUnverified || 0}건은 위치에서 뺐어요.</p>
  </section>`;
}
ACT.per22 = k => { _per22 = k || "all"; _agg22 = null; render(); };
ACT.tlmore22 = () => { _tlMore22 += 4; render(); };
ACT.mapgo22 = a => { const [la, lo, z] = String(a).split(",").map(Number); _mapFocus20 = { lat: la, lon: lo, zoom: z || 13 }; _mapLayer20 = "hist"; go("globe"); };
ACT.mapopen22 = k => { _mapLayer20 = k || "hist"; go("globe"); };
ACT.imdel22 = async id => { if (!confirm("이 타임라인 가져오기를 삭제할까요?")) return; await del22(id); await loadLoc22(true); _agg22 = null; T("삭제했어요"); render(); };
ACT.rec22 = () => {
  if (!navigator.geolocation) return T("이 브라우저는 위치 기능을 지원하지 않아요");
  T("현재 위치 확인 중… (기기에만 저장)");
  navigator.geolocation.getCurrentPosition(async pos => {
    const a = localD22(Date.now());
    let lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4), name = "직접 기록";
    if (hav22(lat, lon, HOME22().lat, HOME22().lon) < 1.5) { lat = HOME22().lat; lon = HOME22().lon; name = "집 근처(생활권)"; }
    await loadLoc22();
    const r = _loc22.rec || { id: "rec", events: [] };
    r.events.push({ d: a.d, t: a.t, lat, lon, src: "me", cat: "visit", name, est: false, cc: lon > 100 ? "KR" : "US" });
    try { await put22("rec", r); _loc22.rec = r; _agg22 = null; T("기록했어요 · 이 기기에만 암호화 저장"); render(); } catch (e) { T(String(e.message || e)); }
  }, err => T("위치 확인 실패: " + (err.message || "권한 필요")), { enableHighAccuracy: true, timeout: 10000 });
};
function bindLoc22() {
  const f = $("tlfile22"); if (!f || f._b22) return; f._b22 = 1;
  f.addEventListener("change", async () => {
    const files = [...(f.files || [])]; if (!files.length) return;
    let addE = 0, addM = 0;
    for (const file of files) {
      if (file.size > 250 * 1024 * 1024) { T(`${file.name}: 250MB 넘는 파일은 휴대폰에서 읽기 어려워요`); continue; }
      T(`${file.name} 읽는 중…`);
      try {
        const r = parseTimeline22(JSON.parse(await file.text()));
        if (!r.events.length && !r.moves.length) { T(`${file.name}: 타임라인 형식을 찾지 못했어요`); continue; }
        const ds = r.events.map(e => e.d).sort(), id = "tl_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        await put22(id, { id, name: file.name, at: new Date().toISOString(), range: ds.length ? ds[0] + "~" + ds[ds.length - 1] : "", events: r.events, moves: r.moves });
        addE += r.events.length; addM += r.moves.length;
      } catch (e) { T(`${file.name}: ${e.message || e}`); }
    }
    await loadLoc22(true); _agg22 = null;
    T(`타임라인 방문 ${addE.toLocaleString()}건 · 이동 ${addM.toLocaleString()}건 추가 (기기 암호화)`); render();
  });
}
function hydrateThumbs22() {
  const fill = () => document.querySelectorAll(".trimg22[data-pid],.wph22[data-pid]").forEach(s => { if (!s.firstChild) { const h = photoThumb21(s.dataset.pid); if (h) s.innerHTML = h; } });
  fill(); if (typeof loadCloudPhotos20 === "function") loadCloudPhotos20().then(fill).catch(() => {});
}
function mountHist22() {
  const el = $("map22_hero"); if (!el || typeof L === "undefined") return;
  if (!el.clientHeight) { el._w = (el._w || 0) + 1; if (el._w < 40) setTimeout(mountHist22, 80); return; }
  try { if (_maps20.map22_hero) { _maps20.map22_hero.remove(); delete _maps20.map22_hero; } } catch (e) {}
  const A = agg22(), us = A.evs.filter(e => e.cc !== "KR"), pts = us.length ? us : A.evs;
  const map = L.map(el, { zoomControl: false, attributionControl: true, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false, zoomSnap: .25 });
  map.attributionControl.setPrefix(false);
  _maps20.map22_hero = map; setTiles21(map, "dark", el);
  const pl = places22(pts);
  if (!pl.length) { map.setView([HOME22().lat, HOME22().lon], 9); return; }
  const near = pl.filter(p => hav22(p.lat, p.lon, HOME22().lat, HOME22().lon) < 55);
  const b = L.latLngBounds((near.length > 4 ? near : pl).map(p => [p.lat, p.lon]));
  const fit = () => { try { map.fitBounds(b, { padding: [18, 18], maxZoom: 11 }); } catch (e) {} };
  fit();
  if (L.heatLayer) L.heatLayer(pts.map(e => [e.lat, e.lon, e.src === "card" ? .5 : 1]), { radius: 18, blur: 20, minOpacity: .3, gradient: { .2: "#3b4cca", .45: "#8AB4FF", .7: "#B9A6FF", 1: "#F5D48A" } }).addTo(map);
  pl.slice(0, 40).forEach(p => L.circleMarker([p.lat, p.lon], { radius: Math.min(6, 2.2 + Math.sqrt(p.visits) * .7), color: "rgba(5,7,11,.85)", weight: 1.2, fillColor: (CAT22[p.cat] || CAT22.visit)[2], fillOpacity: .95, interactive: false }).addTo(map));
  el.onclick = () => ACT.mapopen22("hist");
  [80, 400].forEach(t => setTimeout(() => { try { map.invalidateSize(); fit(); } catch (e) {} }, t));
}

/* ---------- 5. 월간 랩 (Wrapped) ---------- */
V.wrapped22 = function (arg) {
  const A = agg22("all"), mk = Object.keys(A.months).sort();
  const ym = /^\d{4}-\d{2}$/.test(arg || "") && A.months[arg] ? arg : mk[mk.length - 1];
  setTimeout(() => { hydrateThumbs22(); const on = document.querySelector(".wrm22 .on"); if (on) try { on.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {} }, 40);
  if (!ym) return `<div class="hub18"><p class="mut">아직 랩을 만들 기록이 없어요.</p></div>`;
  const m = A.months[ym], i = mk.indexOf(ym), prev = mk[i - 1] ? A.months[mk[i - 1]] : null;
  const pl = places22(m.ev), top = pl[0], np = m.newPlaces.map(k => A.allPlaces.find(p => p.k === k)).filter(Boolean);
  const cats = {}; pl.forEach(p => { cats[p.cat] = (cats[p.cat] || 0) + p.visits; }); const tc = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const wkDays = m.wk.size, wdDays = m.days.size - wkDays;
  const wkTop = places22(m.ev.filter(e => { const w = new Date(e.d + "T12:00").getDay(); return w === 0 || w === 6; }))[0];
  const trips = A.trips.filter(t => t.start.slice(0, 7) === ym || t.end.slice(0, 7) === ym);
  const cities = [...new Set(m.ev.map(e => e.city).filter(Boolean))];
  const photos = [...new Set(m.ev.filter(e => e.pid).map(e => e.pid))];
  const spend = m.ev.reduce((s, e) => s + (+e.amt || 0), 0);
  const dPrev = prev ? m.days.size - prev.days.size : null;
  const cards = [];
  cards.push(`<div class="wcard22 w1"><p class="wey22">${esc(ymFull22(ym))} · JARVIS WRAPPED</p><h3>이번 달 혁진님은<br><b class="num" data-count="${m.places.size}">${m.places.size}</b>곳을 다녀왔어요</h3>
    <div class="wst22"><span><b class="num">${m.days.size}</b>외출일</span><span><b class="num">${cities.length}</b>도시</span><span><b class="num">${m.newPlaces.length}</b>새로운 곳</span></div>
    ${dPrev != null ? `<p class="wsub22">${dPrev >= 0 ? "지난달보다 " + dPrev + "일 더" : "지난달보다 " + (-dPrev) + "일 덜"} 외출했어요</p>` : ""}${estTag22(true, "카드·사진")}</div>`);
  if (top) cards.push(`<div class="wcard22 w2"><p class="wey22">${ic21((CAT22[top.cat] || CAT22.visit)[1], 13)} 이달의 단골</p><h3>${esc(top.name)}</h3><p class="wbig22"><b class="num">${top.visits}</b>번</p>
    <p class="wsub22">${pl.slice(1, 4).map(p => esc(p.name) + " " + p.visits + "번").join(" · ")}</p>${estTag22(top.est, top.srcs.map(s => SRCLAB22[s] || s).join("·"))}</div>`);
  if (np.length) cards.push(`<div class="wcard22 w3"><p class="wey22">${ic21("spark", 13)} 처음 가 본 곳</p><h3><b class="num">${np.length}</b>곳을 새로 발견</h3>
    <ul>${np.slice(0, 6).map(p => `<li>${catChip22(p.cat)}<span>${esc(p.name)}</span><em>${esc(p.city || "")}</em></li>`).join("")}</ul>${estTag22(true, "카드·사진")}</div>`);
  cards.push(`<div class="wcard22 w4"><p class="wey22">${ic21("route", 13)} 움직인 거리</p><h3>약 <b class="num">${Math.round(m.km).toLocaleString()}</b>km</h3>
    <p class="wsub22">서울↔부산 ${(m.km / 325).toFixed(1)}번 거리${trips.length ? ` · 여행 ${trips.length}번 (${esc(trips.map(t => t.dest).join(", "))})` : ""}</p>${estTag22(m.kmEst, m.kmEst ? "생활권에서 방문지 순회 × 도로계수 1.25" : "Google 타임라인")}</div>`);
  cards.push(`<div class="wcard22 w5"><p class="wey22">${ic21("kids", 13)} 주말 vs 평일</p><h3>주말 <b class="num">${wkDays}</b>일 · 평일 <b class="num">${wdDays}</b>일</h3>
    <div class="wsplit22"><i style="flex:${Math.max(wkDays, .2)}"></i><i style="flex:${Math.max(wdDays, .2)}"></i></div>
    <p class="wsub22">${wkTop ? `주말엔 주로 ${esc(wkTop.name)}` : "주말 외출 기록이 적어요"}${tc[0] ? ` · 가장 많은 건 ${esc((CAT22[tc[0][0]] || CAT22.visit)[0])}` : ""}</p>${estTag22(true, "카드·사진")}</div>`);
  if (photos.length) cards.push(`<div class="wcard22 w6"><p class="wey22">${ic21("photo", 13)} 사진으로 남은 순간</p><div class="wph22g">${photos.slice(0, 4).map(p => `<span class="wph22" data-pid="${esc(p)}"></span>`).join("")}</div><p class="wsub22">${photos.length}장 · ${esc(cities.slice(0, 2).join(", "))}</p>${estTag22(false, "사진 GPS")}</div>`);
  if (spend) cards.push(`<div class="wcard22 w7"><p class="wey22">${ic21("card", 13)} 다닌 곳에서 쓴 돈</p><h3><b class="num">$${Math.round(spend).toLocaleString()}</b></h3><p class="wsub22">${tc.slice(0, 3).map(([c, v]) => esc((CAT22[c] || CAT22.visit)[0]) + " " + v + "일").join(" · ")}</p><span class="src22">카드 내역 · 위치가 연결된 결제만 · 금융 조언 아님</span></div>`);
  return `<div class="hub18 wr22">
    <div class="wrhd22"><button class="pill" data-go="places22" aria-label="위치 히스토리로">← 히스토리</button><div class="chips21 wrm22">${mk.slice().reverse().map(k => `<button class="mpill20${k === ym ? " on" : ""}" data-go="wrapped22:${k}">${k.slice(2, 4)}.${k.slice(5)}</button>`).join("")}</div></div>
    <div class="wst22s">${cards.join("")}</div>
  </div>`;
};

/* ---------- 5b. 타일: 네이티브 최대 줌 이후에도 확대(오버줌) 허용 — 빈 회색 화면 방지 ---------- */
setTiles21 = function (map, key, el) {
  const p = TILES21[key] || TILES21.dark;
  (map._t21 || []).forEach(l => { try { map.removeLayer(l); } catch (e) {} });
  map._t21 = []; map._t21key = key; map._t21ok = 0; map._t21err = 0;
  const base = L.tileLayer(p.url, { maxZoom: 19, maxNativeZoom: p.max, attribution: p.attr, crossOrigin: true, keepBuffer: 3, updateWhenIdle: false });
  base.on("tileload", () => { map._t21ok++; if (el) { el.classList.remove("skel21"); el.dataset.tiles = key; } });
  base.on("tileerror", () => { map._t21err++; if (map._t21err >= 4 && map._t21err > map._t21ok * 2) nextTiles21(map, el, "오류"); });
  base.addTo(map); map._t21.push(base);
  if (p.labels) { const lb = L.tileLayer(p.labels, { maxZoom: 19, maxNativeZoom: p.max, opacity: .9, crossOrigin: true }); lb.addTo(map); map._t21.push(lb); }
  clearTimeout(map._t21wd);
  map._t21wd = setTimeout(() => { if (!map._t21ok && document.visibilityState === "visible" && el && el.isConnected && el.clientHeight > 0) nextTiles21(map, el, "응답 없음"); }, 8000);
};

/* ---------- 6. 지도: 클러스터 · 히트맵 · 기간 슬라이더 · 경로 재생 · 맞춤 ---------- */
PINCOL21.spend = "#F5D48A"; PINCOL21.event = "#8AB4FF";
const _collect20_v22 = collectMapPins20;
collectMapPins20 = function () {
  const pins = _collect20_v22.apply(this, arguments);
  try { const lim = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10); places22(agg22("all").all.filter(e => e.cc !== "KR" && e.d >= lim)).slice(0, 40).forEach(p => pins.push({ id: "h_" + p.k, layer: "hist", color: (CAT22[p.cat] || CAT22.visit)[2], radius: 5, lat: p.lat, lon: p.lon, title: p.name, sub: `${p.visits}일 방문 · ${p.city || ""}`, go: "places22" })); } catch (e) {}
  return pins;
};
let _rng22 = null, _heat22 = false, _play22 = null;
function months22() { return [...new Set(agg22("all").all.map(e => e.d.slice(0, 7)))].sort(); }
function rngYm22() {
  const ms = months22(); if (!ms.length) return [null, null, ms];
  if (!_rng22) {                                      // 기본: 최근 12개월, 단 마지막 국가 이동(이주) 이후부터
    const mv = agg22("all").moves || [], lastMv = mv[mv.length - 1];
    let i0 = Math.max(0, ms.length - 12);
    if (lastMv) { const k = ms.findIndex(m => m >= lastMv.before.slice(0, 7)); if (k > i0) i0 = k; }
    _rng22 = [i0, ms.length - 1];
  }
  _rng22 = [Math.min(_rng22[0], ms.length - 1), Math.min(_rng22[1], ms.length - 1)];
  return [ms[_rng22[0]], ms[_rng22[1]], ms];
}
function inRng22() { const [y0, y1] = rngYm22(); return agg22("all").all.filter(e => !y0 || (e.d.slice(0, 7) >= y0 && e.d.slice(0, 7) <= y1)); }
function mapPins22(layer) {
  const evs = inRng22(), base = _collect20_v22(), out = { cl: [], plain: [], evs };
  const want = k => layer === "all" || layer === k;
  if (layer === "spend") places22(evs.filter(e => e.amt)).forEach(p => out.cl.push({ kind: "spend", p }));
  else if (want("hist")) places22(evs.filter(e => e.src !== "photo")).forEach(p => out.cl.push({ kind: "hist", p }));
  if (want("photo")) evs.filter(e => e.src === "photo").forEach(e => out.cl.push({ kind: "photo", e }));
  base.forEach(p => {
    if (String(p.id).startsWith("ph_")) { if (want("photo") && String(p.photoId || "").startsWith("l")) out.plain.push(p); return; }
    const lyr = p.layer === "near" || p.layer === "travel" ? "event" : p.layer === "interest" ? "world" : p.layer;
    if (layer === "all" ? lyr !== "world" : want(lyr)) out.plain.push(p);
  });
  return out;
}
function dot22(col, size, label, cls) {
  return L.divIcon({ className: "dot22w", iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2],
    html: `<span class="dot22 ${cls || ""}" style="--c:${col};width:${size}px;height:${size}px">${label || ""}</span>` });
}
function popHtml22(x) {
  if (x.kind === "photo") {
    const e = x.e, th = photoThumb21(e.pid);
    return `<div class="pp22">${th ? `<div class="ppimg22">${th}</div>` : ""}<b>${esc(e.name || "사진")}</b><em>${esc(e.d)}${e.t ? " " + esc(e.t.slice(11)) : ""} · ${esc(e.city || "")}</em><div class="pprow22">${catChip22("photo")}<span class="src22">사진 GPS · 정확</span></div><button class="pill" data-go="photos">사진첩 →</button></div>`;
  }
  const p = x.p, ths = p.pids.slice(0, 3).map(photoThumb21).filter(Boolean);
  return `<div class="pp22">${ths.length ? `<div class="ppimg22 n${ths.length}">${ths.join("")}</div>` : ""}<b>${esc(p.name)}</b><em>${esc(p.city || "")}${p.st ? ", " + esc(p.st) : ""}</em>
    <div class="ppst22"><span><b class="num">${p.visits}</b>일 방문</span><span><b class="num">~${p.dwell}</b>분 체류</span>${p.spend ? `<span><b class="num">$${Math.round(p.spend).toLocaleString()}</b>지출</span>` : ""}</div>
    <div class="pprow22">${catChip22(p.cat)}<span class="src22">${esc(p.srcs.map(s => SRCLAB22[s] || s).join("·"))}${p.est ? " · 위치 추정" : ""}${p.dwEst ? " · 체류 추정" : ""}</span></div>
    <em class="ppd22">처음 ${esc(p.first)} · 최근 ${esc(p.last)}</em><button class="pill" data-go="places22">히스토리 →</button></div>`;
}
function mountMain22(elId, opts) {
  const el = $(elId); if (!el || typeof L === "undefined") return;
  if (!el.clientHeight || !el.clientWidth) { el._w22 = (el._w22 || 0) + 1; if (el._w22 < 40) setTimeout(() => mountMain22(elId, opts), 75); return; }
  try { if (_maps20[elId]) { _maps20[elId].remove(); delete _maps20[elId]; } } catch (e) {}
  stopPlay22();
  const o = opts || {}, focus = _mapFocus20; _mapFocus20 = null;
  el.classList.add("skel21");
  const map = L.map(el, { center: focus ? [focus.lat, focus.lon] : (o.center || [30.5052, -97.8203]), zoom: focus ? focus.zoom || 12 : (o.zoom != null ? o.zoom : 9),
    zoomControl: false, attributionControl: true, worldCopyJump: true, tap: false, zoomSnap: .25, zoomDelta: .75, wheelPxPerZoomLevel: 90, bounceAtZoomLimits: false, inertiaDeceleration: 2600 });
  map.attributionControl.setPrefix(false);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  _maps20[elId] = map; setTiles21(map, tilePref21(), el);
  const layer = _mapLayer20 || "all";
  const cl = L.markerClusterGroup ? L.markerClusterGroup({ showCoverageOnHover: false, spiderfyOnMaxZoom: true, maxClusterRadius: z => (z < 8 ? 56 : z < 11 ? 38 : 28), animate: !RM21(), chunkedLoading: true,
    iconCreateFunction: c => { const n = c.getChildCount(), s = n < 10 ? 34 : n < 50 ? 42 : 52; return L.divIcon({ className: "cl22w", iconSize: [s, s], html: `<span class="cl22" style="width:${s}px;height:${s}px"><b>${n}</b></span>` }); } }) : L.layerGroup();
  const plain = L.layerGroup();
  map.addLayer(cl); map.addLayer(plain); map._cl22 = cl; map.setMaxZoom(18);
  { const w = el.parentElement; map.on("popupopen", () => w && w.classList.add("pop22on")); map.on("popupclose", () => w && w.classList.remove("pop22on")); }
  let heat = null;
  map._draw22 = () => {
    cl.clearLayers(); plain.clearLayers(); if (heat) { map.removeLayer(heat); heat = null; }
    const P = mapPins22(layer), pts = [];
    P.cl.forEach(x => {
      let mk;
      if (x.kind === "photo") { mk = L.marker([x.e.lat, x.e.lon], { icon: dot22("#FCA5A5", 16, "", "ph"), title: x.e.name }); pts.push([x.e.lat, x.e.lon]); }
      else {
        const p = x.p, col = x.kind === "spend" ? "#F5D48A" : (CAT22[p.cat] || CAT22.visit)[2];
        const s = Math.round(x.kind === "spend" ? Math.min(30, 12 + Math.sqrt(p.spend) / 2.2) : Math.min(28, 12 + Math.sqrt(p.visits) * 3));
        mk = L.marker([p.lat, p.lon], { icon: dot22(col, s, p.visits >= 5 && x.kind !== "spend" ? p.visits : "", x.kind), title: p.name }); pts.push([p.lat, p.lon]);
      }
      mk.bindPopup(() => popHtml22(x), { className: "pop21 pop22", maxWidth: 280, minWidth: 220, autoPanPaddingTopLeft: [16, 16], autoPanPaddingBottomRight: [16, 16] });
      cl.addLayer(mk);
    });
    P.plain.forEach(p => {
      const col = PINCOL21[p.layer === "near" || p.layer === "travel" ? "event" : p.layer] || p.color || "#8AB4FF";
      if (p.circleKm) L.circle([p.lat, p.lon], { radius: p.circleKm * 1000, color: col, weight: 1, fillColor: col, fillOpacity: .06, interactive: false }).addTo(plain);
      const mk = L.marker([p.lat, p.lon], { icon: dot22(col, p.layer === "home" ? 18 : 13, "", p.layer), title: p.title, zIndexOffset: p.layer === "home" ? 900 : 0 }).bindPopup(pinPopupHtml20(p), { className: "pop21 pop22", maxWidth: 280 });
      if (p.layer === "home" || p.layer === "world" || p.layer === "interest" || p.circleKm) mk.addTo(plain); else cl.addLayer(mk);   // 행사 핀도 묶어서 겹침 방지
      if (p.layer !== "world" && p.layer !== "interest") pts.push([p.lat, p.lon]);
    });
    if (_heat22 && L.heatLayer) heat = L.heatLayer(P.evs.map(e => [e.lat, e.lon, e.src === "card" ? .55 : 1]), { radius: 24, blur: 22, maxZoom: 13, minOpacity: .3, gradient: { .15: "#2d3a9e", .4: "#8AB4FF", .65: "#B9A6FF", .85: "#F9A8D4", 1: "#F5D48A" } }).addTo(map);
    map._pts22 = pts;
    const c = $(elId + "_cnt"); if (c) c.innerHTML = `${ic21("pin", 12)} ${P.cl.length + P.plain.length}개 · ${new Set(P.evs.map(e => e.d)).size}일 · ${new Set(P.evs.map(e => e.city).filter(Boolean)).size}개 도시`;
  };
  map._draw22();
  const fitHome = () => {
    if (focus || o.fit === false || !map._pts22 || !map._pts22.length || layer === "world") return;
    const pts = map._pts22, nearPts = pts.filter(q => hav22(q[0], q[1], HOME22().lat, HOME22().lon) < 55);
    try { map.fitBounds(L.latLngBounds(layer === "photo" || nearPts.length < 4 ? pts : nearPts), { padding: [46, 46], maxZoom: 12 }); } catch (e) {}
  };
  fitHome();
  try { if (window.ResizeObserver) { const ro = new ResizeObserver(() => { try { map.invalidateSize({ pan: false }); } catch (e) {} }); ro.observe(el); map.on("unload", () => ro.disconnect()); } } catch (e) {}
  [60, 250, 800].forEach(t => setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, t));
  Promise.all([loadLocalData20(), loadCloudPhotos20(), loadLoc22()]).then(() => { if (_maps20[elId] === map) { _agg22 = null; map._draw22(); } }).catch(() => {});
}
renderMapView20 = function (defaultFilter, defaultCenter, defaultZoom) {
  const layerDefs = [["all", "전체", "#F2F4F8"], ["hist", "방문 히스토리", "#7DD3FC"], ["photo", "사진", "#FCA5A5"], ["spend", "소비", "#F5D48A"], ["event", "행사·여행", "#8AB4FF"], ["world", "세계·관심사", "#C4B5FD"], ["home", "홈", "#F5D48A"]];
  if (_mapLayer20 === "near" || _mapLayer20 === "travel") _mapLayer20 = "event";
  if (_mapLayer20 === "interest") _mapLayer20 = "world";
  const f = _mapLayer20 || defaultFilter || "all", tp = tilePref21(), [y0, y1, ms] = rngYm22();
  setTimeout(() => { mountMain22("map20_main", { center: defaultCenter || [30.5052, -97.8203], zoom: defaultZoom != null ? defaultZoom : 9 }); bindRange22(); }, 30);
  return `<div class="hub18 map21 map22">
    <div class="row18 maphd21"><div><p class="ey">LIVE MAP · ${esc(TILES21[tp].name)}</p><h2 class="h18">실제 지도</h2></div></div>
    <div class="map20-layers chips21">${layerDefs.map(([k, lbl, col]) => `<button class="mpill20${f === k ? " on" : ""}" data-act="maplayer:${k}"><i style="background:${col}"></i>${lbl}</button>`).join("")}</div>
    <div id="map20_wrap" class="map20-wrap mapwrap21">
      <div id="map20_main" class="map20-box mapbox21" aria-label="실제 인터랙티브 지도"></div>
      <span class="pill cnt21" id="map20_main_cnt">로딩…</span>
      <div class="map20-bar mapbar21">
        <button class="pill" data-act="mapfit22" aria-label="모두 보이게 맞춤">${ic21("fit", 15)}</button>
        <button class="pill${_heat22 ? " on22" : ""}" data-act="mapheat22" aria-label="히트맵">${ic21("heat", 15)} 히트맵</button>
        <button class="pill" data-act="mapplay22" id="play22" aria-label="경로 재생">${ic21("route", 15)} 경로 재생</button>
        <button class="pill" data-act="maplocate" aria-label="내 위치">${ic21("locate", 15)}</button>
        <button class="pill" data-act="maptile21" aria-label="지도 종류">${esc(TILES21[tp].name)}</button>
        <button class="pill" data-act="mapfocus:cp">시더파크</button><button class="pill" data-act="mapfocus:kr">한국</button><button class="pill" data-act="mapfocus:wld">세계</button>
        <button class="pill" data-act="mapfs" aria-label="전체화면">⛶</button>
      </div>
      <div class="playhud22" id="playhud22" hidden><b id="playd22"></b><span id="playp22"></span><i id="playbar22"></i></div>
      ${ms.length > 1 ? `<div class="rng22" id="rng22"><div class="rngl22"><span>${ic21("cal", 13)} 기간</span><b id="rnglab22">${esc(ymFull22(y0))} – ${esc(ymFull22(y1))}</b></div>
        <div class="rngs22"><i class="rngt22"></i><i id="rngfill22"></i><input type="range" id="rng22a" min="0" max="${ms.length - 1}" value="${_rng22[0]}" aria-label="시작 월"><input type="range" id="rng22b" min="0" max="${ms.length - 1}" value="${_rng22[1]}" aria-label="끝 월"></div></div>` : ""}
    </div>
    <div class="maplg22">${Object.entries(CAT22).filter(([k]) => k !== "visit" && k !== "care").map(([k, v]) => `<span><i style="background:${v[2]}"></i>${esc(v[0])}</span>`).join("")}</div>
    <p class="mut note21">방문 히스토리는 사진 GPS(정확)와 카드 가맹점 위치(추정)로 만들어요. 숫자 원은 가까운 장소 묶음이라 탭하면 펼쳐져요. 집은 Cedar Park 생활권까지만 보여 주고, ‘내 위치’는 이 기기에서만 처리해요.</p>
    <div class="qstrip19"><button class="qpill19" data-go="places22"><span>위치 히스토리</span><b>이동 · 방문 요약 →</b></button><button class="qpill19" data-go="wrapped22"><span>월간 랩</span><b>이번 달 이야기 →</b></button><button class="qpill19" data-go="photos"><span>사진 지도</span><b>EXIF 위치 →</b></button></div>
  </div>`;
};
function rngFill22() {
  const a = $("rng22a"), b = $("rng22b"), f = $("rngfill22"); if (!a || !b || !f) return;
  const mx = +a.max || 1, lo = Math.min(+a.value, +b.value), hi = Math.max(+a.value, +b.value);
  f.style.left = (lo / mx * 100) + "%"; f.style.right = (100 - hi / mx * 100) + "%";
}
function bindRange22() {
  const a = $("rng22a"), b = $("rng22b"); if (!a || !b || a._b) return; a._b = b._b = 1;
  const upd = fin => {
    const lo = Math.min(+a.value, +b.value), hi = Math.max(+a.value, +b.value); _rng22 = [lo, hi];
    const ms = months22(), lab = $("rnglab22"); if (lab) lab.textContent = `${ymFull22(ms[lo])} – ${ymFull22(ms[hi])}`;
    rngFill22();
    clearTimeout(upd.t); upd.t = setTimeout(() => { const m = _maps20.map20_main; if (m && m._draw22) { stopPlay22(); m._draw22(); if (fin) ACT.mapfit22(); } }, fin ? 0 : 140);
  };
  [a, b].forEach(x => { x.addEventListener("input", () => upd(false)); x.addEventListener("change", () => upd(true)); });
  try { L.DomEvent.disableClickPropagation($("rng22")); L.DomEvent.disableScrollPropagation($("rng22")); } catch (e) {}
  rngFill22();
}
ACT.mapfit22 = () => {
  const m = _maps20.map20_main; if (!m || !m._pts22 || !m._pts22.length) return;
  try { m.flyToBounds(L.latLngBounds(m._pts22), { padding: [46, 46], maxZoom: 13, duration: RM21() ? 0 : .8 }); } catch (e) {}
};
ACT.mapheat22 = (a, btn) => {
  _heat22 = !_heat22; const m = _maps20.map20_main; if (m && m._draw22) m._draw22();
  const b = (btn && btn.dataset && btn.dataset.act === "mapheat22") ? btn : document.querySelector("[data-act='mapheat22']"); if (b) b.classList.toggle("on22", _heat22);
  T(_heat22 ? "히트맵 켜짐 · 자주 간 곳일수록 밝게" : "히트맵 꺼짐");
};
function stopPlay22() {
  if (!_play22) return;
  cancelAnimationFrame(_play22.raf); try { _play22.map.removeLayer(_play22.grp); _play22.map.getContainer().classList.remove("playing22"); } catch (e) {}
  _play22 = null; const h = $("playhud22"); if (h) h.hidden = true;
  const b = $("play22"); if (b) { b.classList.remove("on22"); b.innerHTML = `${ic21("route", 15)} 경로 재생`; }
}
ACT.mapplay22 = () => {
  const m = _maps20.map20_main; if (!m) return;
  if (_play22) return stopPlay22();
  const rr = inRng22(), cc = (rr[rr.length - 1] || {}).cc;      // 국가를 넘는 점프는 빼고 마지막 국가 기준으로 재생
  const byDay = {}; rr.filter(e => e.cc === cc).forEach(e => (byDay[e.d] = byDay[e.d] || []).push(e));
  const pts = [];
  Object.keys(byDay).sort().forEach(d => {
    const es = byDay[d], b = base22(es[0]);
    places22(es).slice(0, 3).sort((p, q) => hav22(b.lat, b.lon, p.lat, p.lon) - hav22(b.lat, b.lon, q.lat, q.lon)).forEach(p => {
      const lp = pts[pts.length - 1]; if (!lp || hav22(lp.lat, lp.lon, p.lat, p.lon) > .5) pts.push({ lat: p.lat, lon: p.lon, d, name: p.name, city: p.city });
    });
  });
  if (pts.length < 2) return T("이 기간엔 경로를 그릴 기록이 부족해요");
  const grp = L.layerGroup().addTo(m);
  const glow = L.polyline([], { color: "#8AB4FF", weight: 10, opacity: .16, lineCap: "round", interactive: false }).addTo(grp);
  const line = L.polyline([], { color: "#CFE0FF", weight: 2.4, opacity: .95, lineCap: "round", lineJoin: "round", interactive: false }).addTo(grp);
  const head = L.marker([pts[0].lat, pts[0].lon], { icon: L.divIcon({ className: "dot22w", iconSize: [22, 22], iconAnchor: [11, 11], html: '<span class="head22"></span>' }), interactive: false }).addTo(grp);
  const hb = base22({ cc }), nearP = pts.filter(p => hav22(p.lat, p.lon, hb.lat, hb.lon) < 55);
  const nearB = L.latLngBounds((nearP.length > 3 ? nearP : pts).map(p => [p.lat, p.lon]));
  let away = false;
  try { m.fitBounds(nearB, { padding: [56, 56], maxZoom: 12, animate: false }); } catch (e) {}
  m.getContainer().classList.add("playing22");
  const follow = p => {                                   // 생활권 밖(여행)으로 나가면 카메라가 따라가고, 돌아오면 생활권으로 복귀
    const far = hav22(p.lat, p.lon, hb.lat, hb.lon) > 55;
    if (far && !m.getBounds().pad(-.08).contains([p.lat, p.lon])) { away = true; try { m.flyToBounds(L.latLngBounds(nearB.getSouthWest(), nearB.getNorthEast()).extend([p.lat, p.lon]), { padding: [56, 56], maxZoom: 11, duration: RM21() ? 0 : .7 }); } catch (e) {} }
    else if (!far && away) { away = false; try { m.flyToBounds(nearB, { padding: [56, 56], maxZoom: 12, duration: RM21() ? 0 : .7 }); } catch (e) {} }
  };
  const hud = $("playhud22"); if (hud) hud.hidden = false;
  const btn = $("play22"); if (btn) { btn.classList.add("on22"); btn.innerHTML = `${ic21("stop", 15)} 정지`; }
  const total = RM21() ? 3000 : Math.min(20000, Math.max(6000, pts.length * 130)), t0 = performance.now();
  _play22 = { map: m, grp, raf: 0 };
  let shown = 0;
  const step = now => {
    if (!_play22) return;
    const f = Math.min(1, (now - t0) / total), idx = Math.floor(f * (pts.length - 1));
    while (shown <= idx) { const p = pts[shown]; line.addLatLng([p.lat, p.lon]); glow.addLatLng([p.lat, p.lon]); shown++; if (shown > idx) follow(p); }
    const p = pts[idx], q = pts[Math.min(idx + 1, pts.length - 1)], fr = f * (pts.length - 1) - idx;
    head.setLatLng([p.lat + (q.lat - p.lat) * fr, p.lon + (q.lon - p.lon) * fr]);
    const dd = $("playd22"), pp = $("playp22"), bar = $("playbar22");
    if (dd) dd.textContent = p.d.slice(0, 4) + " · " + dLab22(p.d);
    if (pp) pp.textContent = p.name + (p.city ? " · " + p.city : "");
    if (bar) bar.style.width = (f * 100).toFixed(1) + "%";
    if (f < 1) _play22.raf = requestAnimationFrame(step);
    else {
      const b2 = $("play22"); if (b2) { b2.classList.remove("on22"); b2.innerHTML = `${ic21("route", 15)} 다시 재생`; }
      const g = _play22; _play22 = null;
      setTimeout(() => { if (!_play22 && g) { try { m.removeLayer(g.grp); m.getContainer().classList.remove("playing22"); } catch (e) {} const h = $("playhud22"); if (h) h.hidden = true; } }, 7000);
    }
  };
  _play22.raf = requestAnimationFrame(step);
};
const _maplayer20_v22 = ACT.maplayer;
ACT.maplayer = k => { stopPlay22(); _maplayer20_v22(k); };
ACT.mapfocus = k => { const m = _maps20.map20_main; if (!m) return; const o = { duration: RM21() ? 0 : .8 }; if (k === "cp") m.flyTo([30.5052, -97.8203], 10.5, o); else if (k === "kr") m.flyTo([37.25, 127.1], 8, o); else m.flyTo([28, 10], 2, o); };
V.globe = () => renderMapView20("all", [30.5052, -97.8203], 9);
V.map = V.globe;

/* ---------- 7. 홈: 지도 카드 → 이동 히스토리 타일 ---------- */
function homeLoc22() {
  const A = agg22("all"), mk = Object.keys(A.months).sort(), ym = mk[mk.length - 1];
  if (!ym) return "";
  const m = A.months[ym];
  return `<section class="sect21 mapcard21 loc22"><div class="sh21"><p class="ey">이동 히스토리 · ${ymLab22(ym)}</p><button class="lnk21" data-go="places22">요약 ${ic21("arrow", 14)}</button></div>
    <div class="locg22"><div class="map20-wrap"><div id="map20_home" class="map20-mini home"></div></div>
      <button class="lochip22" data-go="places22"><span><b class="num">${m.places.size}</b><em>곳</em></span><span><b class="num">${m.newPlaces.length}</b><em>새로운 곳</em></span><span><b class="num">${fmtKm22(m.km)}</b><em>km 추정</em></span><span><b class="num">${A.places.length}</b><em>누적 장소</em></span></button>
      <button class="lowr22" data-go="wrapped22:${ym}">${ic21("spark", 13)} ${ymLab22(ym)} 랩 보기 ${ic21("arrow", 12)}</button></div></section>`;
}
const _vhome21_v22 = V.home;
V.home = function () {
  let h = _vhome21_v22.apply(this, arguments);
  try {
    const i = h.indexOf('<section class="sect21 mapcard21">');
    if (i >= 0) { const j = h.indexOf("</section>", i); const tile = homeLoc22(); if (tile && j > i) h = h.slice(0, i) + tile + h.slice(j + 10); }
    setTimeout(() => mountRealMap20("map20_home", { mini: true, center: [30.5052, -97.8203], zoom: 8.5, filter: ["home", "hist", "photo"] }), 70);
  } catch (e) {}
  return h;
};

/* ---------- 8. 대화 비서 · 런처 연결 ---------- */
function locAnswer22() {
  const A = agg22("all"), ins = insights22(A), mk = Object.keys(A.months).sort(), m = A.months[mk[mk.length - 1]] || null;
  const lines = [`지금까지 ${A.places.length}곳 · ${A.cities.length}개 도시 · ${A.countries}개국 기록이 있어요 (사진 GPS + 카드 가맹점 위치 추정).`];
  if (m) lines.push(`${ymLab22(m.ym)}엔 ${m.days.size}일 외출해서 ${m.places.size}곳, 새로운 곳 ${m.newPlaces.length}곳 · 약 ${Math.round(m.km)}km (추정).`);
  ins.slice(0, 3).forEach(x => lines.push("• " + x.t + " — " + x.b));
  return lines.join("\n");
}
const LOCQ22 = /어디\s*(갔|다녀|가봤|많이)|방문|이동\s*(이력|기록|거리)|위치\s*(기록|히스토리)|히스토리|자주\s*가|단골|여행\s*기록|몇\s*곳/;
if (typeof ask21 === "function") {
  const _ask21_v22 = ask21;
  ask21 = function (q) {
    try { if (LOCQ22.test(String(q || "")) && !/^[@/]/.test(String(q || "").trim())) return { a: locAnswer22(), src: ["locHist · 사진 GPS", "카드 가맹점(추정)"], sug: ["이번 달 어디 다녀왔어?", "자주 가는 곳 알려줘", "주말 어디 가?", "오늘 뭐부터 하면 돼?"] }; } catch (e) {}
    return _ask21_v22.apply(this, arguments);
  };
}
if (typeof palItems === "function") { const _p22 = palItems; palItems = function () { const it = _p22(); it.unshift({ l: "위치 히스토리 · 이동 · 방문", s: "places22", go: "places22" }, { l: "월간 랩 (Wrapped)", s: "wrapped22", go: "wrapped22" }); return it; }; }
if (typeof catalog19 === "function") {
  const _c22 = catalog19;
  catalog19 = function () {
    const cats = _c22();
    try {
      const A = agg22("all"), l = cats.find(c => c && /나 ·/.test(c.g || "")) || cats[0];
      if (l && Array.isArray(l.items)) [["wrapped22", "월간 랩 (Wrapped)", "이번 달 이야기"], ["places22", "위치 히스토리 · 이동 · 방문", A.places.length + "곳 · " + A.cities.length + "개 도시"]].forEach(r => { if (!l.items.some(x => x[0] === r[0])) l.items.unshift(r); });
    } catch (e) {}
    return cats;
  };
}
try { verBadge21(); } catch (e) {}
