/* v23 — 날씨 레이더·위성·기온·바람·구름·강수·번개·대기질 지도 + 현재 날씨 카드 + 이동 경로 vs 사진 구분 지도 + 실시간 이동 기록 */
"use strict";
const APP_VER23 = "v23";
document.documentElement.classList.add("v23");
try { Object.assign(TITLE, { wx: "날씨 · 레이더 및 지도" }); } catch (e) {}
Object.assign(IC21, {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.6 4.5 4.5 0 0 0 7 18.5z"/>',
  pcloud: '<path d="M9 5.2a4 4 0 0 1 6.9 2.3"/><path d="M5 9.8 3.8 9M8.5 3V1.8"/><path d="M8 20h9.5a3.5 3.5 0 0 0 .5-6.96A5.2 5.2 0 0 0 8.1 12 3.9 3.9 0 0 0 8 20z"/>',
  rain: '<path d="M7 15h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 6.1 4.5 4.5 0 0 0 7 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  snow: '<path d="M7 14.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 5.6 4.5 4.5 0 0 0 7 14.5z"/><path d="M8 18h.01M12 19.5h.01M16 18h.01M10 21.5h.01M14 21.5h.01"/>',
  storm: '<path d="M7 14.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 5.6 4.5 4.5 0 0 0 7 14.5z"/><path d="M12.5 14 10 18h3.5L11 22"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14M8 21h8"/>',
  temp: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
  bolt: '<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12z"/>',
  air: '<path d="M4 8h9a2.5 2.5 0 1 0-2.5-2.5M4 12h14a2.5 2.5 0 1 1-2.5 2.5M4 16h7"/><circle cx="19" cy="7" r="1"/>',
  drop: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 18.5 5.5"/><circle cx="12" cy="12" r="1.2"/>',
  sat: '<path d="m7 7 4 4M13 13l4 4"/><rect x="2.5" y="5.5" width="6" height="4" rx="1" transform="rotate(-45 5.5 7.5)"/><rect x="15.5" y="14.5" width="6" height="4" rx="1" transform="rotate(-45 18.5 16.5)"/><rect x="9" y="9" width="6" height="6" rx="1.2" transform="rotate(-45 12 12)"/><path d="M5 19a3 3 0 0 0 3 0"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  shrink: '<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  cam: '<path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  live: '<circle cx="12" cy="12" r="3"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  uv: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  sunrise: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 4l2.5 2.5M3 14l1.5.6M21 14l-1.5.6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'
});

/* ---------- 0. 버전 배지 v23 ---------- */
verBadge21 = function () {
  const t = $("fresh");
  if (t && !$("ver21")) t.insertAdjacentHTML("afterend", `<button class="ver21" id="ver21" data-act="ver21" title="버전 · 업데이트 확인">${APP_VER23}</button>`);
  const b = $("ver21"); if (b && b.textContent !== APP_VER23) b.textContent = APP_VER23;
  const lk = $("lock");
  if (lk && !$("lockver21")) lk.insertAdjacentHTML("beforeend", `<div class="lockver21" id="lockver21">JARVIS ${APP_VER23}</div>`);
  const l2 = $("lockver21"); if (l2 && l2.textContent !== "JARVIS " + APP_VER23) l2.textContent = "JARVIS " + APP_VER23;
};
ACT.ver21 = () => {
  const sw = navigator.serviceWorker;
  if (!sw) return T(`JARVIS ${APP_VER23}`);
  sw.getRegistration().then(r => { if (r) r.update().catch(() => {}); });
  const ctl = sw.controller;
  if (!ctl) return T(`JARVIS ${APP_VER23} · 업데이트 확인 중`);
  const once = e => { if (e.data && e.data.type === "sw-ver") { T(`JARVIS ${APP_VER23} · 오프라인 캐시 ${e.data.ver} · 최신 버전 확인함`); sw.removeEventListener("message", once); } };
  sw.addEventListener("message", once); ctl.postMessage("ver");
  setTimeout(() => sw.removeEventListener("message", once), 3000);
};

/* ---------- 1. 날씨 데이터 (Open-Meteo, 키 없음 · 좌표만 전송) ---------- */
const WMO23 = { 0: ["맑음", "sun"], 1: ["대체로 맑음", "sun"], 2: ["구름 조금", "pcloud"], 3: ["흐림", "cloud"], 45: ["안개", "fog"], 48: ["서리 안개", "fog"],
  51: ["약한 이슬비", "rain"], 53: ["이슬비", "rain"], 55: ["강한 이슬비", "rain"], 56: ["어는 이슬비", "rain"], 57: ["어는 이슬비", "rain"],
  61: ["약한 비", "rain"], 63: ["비", "rain"], 65: ["강한 비", "rain"], 66: ["어는 비", "rain"], 67: ["강한 어는 비", "rain"],
  71: ["약한 눈", "snow"], 73: ["눈", "snow"], 75: ["강한 눈", "snow"], 77: ["싸락눈", "snow"], 80: ["소나기", "rain"], 81: ["소나기", "rain"], 82: ["강한 소나기", "rain"],
  85: ["눈 소나기", "snow"], 86: ["강한 눈 소나기", "snow"], 95: ["뇌우", "storm"], 96: ["우박 뇌우", "storm"], 99: ["강한 우박 뇌우", "storm"] };
function wmo23(c, day) { const w = WMO23[+c] || ["날씨", "cloud"]; let ic = w[1]; if (day === 0 && (ic === "sun")) ic = "moon"; return { t: w[0], ic }; }
function aqi23(v) { if (v == null) return ["—", "#9aa3b2"]; return v <= 50 ? ["좋음", "#34D399"] : v <= 100 ? ["보통", "#FACC15"] : v <= 150 ? ["민감군 나쁨", "#FB923C"] : v <= 200 ? ["나쁨", "#F87171"] : v <= 300 ? ["매우 나쁨", "#C084FC"] : ["위험", "#9F1239"]; }
function uv23(v) { if (v == null) return "—"; return v < 3 ? "낮음" : v < 6 ? "보통" : v < 8 ? "높음" : v < 11 ? "매우 높음" : "위험"; }
function dir23(d) { return d == null ? "" : ["북", "북동", "동", "남동", "남", "남서", "서", "북서"][Math.round(((+d % 360) + 360) % 360 / 45) % 8]; }
function hm23(iso) { if (!iso) return ""; const h = +iso.slice(11, 13), m = iso.slice(14, 16); return `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}:${m}`; }
function hh23(iso) { const h = +String(iso).slice(11, 13); return h === 0 ? "자정" : h === 12 ? "정오" : `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시`; }
const _wxc23 = {};
let _wxLoc23 = null;            // { lat, lon, label, src: "home" | "live" }
function wxLoc23() {
  if (_wxLoc23) return _wxLoc23;
  try { const s = JSON.parse(sessionStorage.jv_wxloc23 || "null"); if (s && isFinite(s.lat)) return (_wxLoc23 = s); } catch (e) {}
  return { lat: 30.5052, lon: -97.8203, label: "시더파크, 텍사스", src: "home" };
}
async function wxFetch23(lat, lon, force) {
  const k = lat.toFixed(2) + "," + lon.toFixed(2), c = _wxc23[k];
  if (c && !force && Date.now() - c.at < 10 * 60e3) return c;
  const q = `latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}`;
  const u = `https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,cloud_cover,uv_index,pressure_msl,visibility`
    + `&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max,wind_speed_10m_max`
    + `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=7&forecast_hours=25`;
  const ua = `https://air-quality-api.open-meteo.com/v1/air-quality?${q}&current=us_aqi,pm2_5,pm10,ozone&timezone=auto`;
  const [w, a] = await Promise.all([fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error("날씨 " + r.status))), fetch(ua).then(r => r.ok ? r.json() : null).catch(() => null)]);
  const out = { at: Date.now(), w, a: a && a.current ? a.current : null };
  _wxc23[k] = out;
  return out;
}
function wxNearHome23(lat, lon) { try { return hav22(lat, lon, HOME22().lat, HOME22().lon) < 2; } catch (e) { return false; } }
ACT.wxhere23 = () => {
  if (!navigator.geolocation) return T("이 브라우저는 위치 기능을 지원하지 않아요");
  T("현재 위치 확인 중… (좌표는 날씨 조회에만 쓰고 저장하지 않아요)");
  navigator.geolocation.getCurrentPosition(pos => {
    const la = pos.coords.latitude, lo = pos.coords.longitude, nh = wxNearHome23(la, lo);
    _wxLoc23 = nh ? { lat: 30.5052, lon: -97.8203, label: "시더파크, 텍사스 · 현재 위치", src: "live" } : { lat: +la.toFixed(2), lon: +lo.toFixed(2), label: "현재 위치", src: "live" };
    try { sessionStorage.jv_wxloc23 = JSON.stringify(_wxLoc23); } catch (e) {}
    if (cur() === "wx") render(); else T("현재 위치 날씨로 바꿨어요");
  }, err => T("위치 확인 실패: " + (err.code === 1 ? "위치 권한을 허용해 주세요" : (err.message || "다시 시도"))), { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
};
ACT.wxhome23 = () => { _wxLoc23 = null; try { delete sessionStorage.jv_wxloc23; } catch (e) {} render(); };

/* ---------- 2. 날씨 지도 레이어 (레이더·위성·번개 = 공개 타일, 기온·구름·강수·바람·대기질 = Open-Meteo 격자) ---------- */
const WXDEF23 = {
  radar: { lab: "레이더", ic: "radar", sub: "강수 반사도" }, sat: { lab: "위성", ic: "sat", sub: "적외선 · 가시" },
  cloud: { lab: "구름", ic: "cloud", sub: "운량 %" }, temp: { lab: "기온", ic: "temp", sub: "지상 °F" },
  precip: { lab: "강수", ic: "drop", sub: "1시간 확률" }, wind: { lab: "바람", ic: "wind", sub: "mph · 방향" },
  bolt: { lab: "번개", ic: "bolt", sub: "낙뢰 밀도" }, aqi: { lab: "대기질", ic: "air", sub: "US AQI" }
};
const WXORD23 = ["radar", "sat", "cloud", "temp", "precip", "wind", "bolt", "aqi"];
const RAMP23 = {
  temp: [[-10, "#5b2a86"], [10, "#3b4cc0"], [32, "#4ea5ff"], [50, "#36c5a0"], [65, "#a5d65a"], [75, "#f5d547"], [85, "#f59a3b"], [95, "#e8463a"], [110, "#9b1b48"]],
  wind: [[0, "#1f3b63"], [5, "#2f7fb8"], [10, "#36c5a0"], [15, "#a5d65a"], [20, "#f5d547"], [30, "#f59a3b"], [40, "#e8463a"], [60, "#9b1b48"]],
  precip: [[0, "#0b1220"], [15, "#1d4e89"], [35, "#3b82f6"], [60, "#7c3aed"], [85, "#d946ef"], [100, "#f0abfc"]],
  cloud: [[0, "#0b1220"], [30, "#3a4558"], [60, "#8792a6"], [85, "#d5dbe6"], [100, "#f5f7fb"]],
  aqi: [[0, "#34D399"], [50, "#34D399"], [75, "#FACC15"], [125, "#FB923C"], [175, "#F87171"], [250, "#C084FC"], [350, "#9F1239"]]
};
const ALPHA23 = { temp: v => .62, wind: v => .58, precip: v => Math.min(.75, v / 60), cloud: v => Math.min(.82, v / 110), aqi: v => .5 };
function hex23(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function ramp23(kind, v) {
  const R = RAMP23[kind]; if (v <= R[0][0]) return hex23(R[0][1]); if (v >= R[R.length - 1][0]) return hex23(R[R.length - 1][1]);
  for (let i = 1; i < R.length; i++) if (v <= R[i][0]) { const a = R[i - 1], b = R[i], f = (v - a[0]) / (b[0] - a[0]), x = hex23(a[1]), y = hex23(b[1]); return x.map((c, j) => Math.round(c + (y[j] - c) * f)); }
  return [128, 128, 128];
}
function inUS23(c) { return c.lng > -128 && c.lng < -64 && c.lat > 23 && c.lat < 51; }
let _rv23 = null;
async function rvFrames23() {
  if (_rv23 && Date.now() - _rv23.at < 5 * 60e3) return _rv23;
  const d = await fetch("https://api.rainviewer.com/public/weather-maps.json", { cache: "no-store" }).then(r => r.json());
  _rv23 = { at: Date.now(), host: d.host, frames: ((d.radar || {}).past || []).concat((d.radar || {}).nowcast || []) };
  return _rv23;
}
function wxPane23(map) {
  if (!map.getPane("wx23")) { const p = map.createPane("wx23"); p.style.zIndex = 380; p.style.pointerEvents = "none"; }
  if (!map.getPane("wx23lab")) { const p = map.createPane("wx23lab"); p.style.zIndex = 395; p.style.pointerEvents = "none"; }
  return "wx23";
}
function wxClear23(map) {
  const s = map._wx23; if (!s) return;
  clearInterval(s.timer); (s.layers || []).forEach(l => { try { map.removeLayer(l); } catch (e) {} });
  if (s.grid) { try { map.removeLayer(s.grid); } catch (e) {} } if (s.labs) { try { map.removeLayer(s.labs); } catch (e) {} }
  if (s.onMove) map.off("moveend", s.onMove);
  const pn = map.getPane("wx23"); if (pn) pn.className = "leaflet-pane leaflet-wx23-pane";
  map._wx23 = null;
}
let _wxOp23 = (() => { try { return +localStorage.jv_wxop23 || .78; } catch (e) { return .78; } })();
let _satm23 = "ir";
function wxTile23(map, url, o) {
  if (!map._mapPane || !map._wx23) return null;
  const s = map._wx23, lyr = (o && o.wms) ? L.tileLayer.wms(url, Object.assign({ format: "image/png", transparent: true, version: "1.3.0", pane: "wx23", opacity: 0, crossOrigin: true, maxZoom: 19 }, o.wms))
    : L.tileLayer(url, Object.assign({ pane: "wx23", opacity: 0, crossOrigin: true, maxZoom: 19, keepBuffer: 1 }, o || {}));
  lyr.on("tileload", () => { s.ok = (s.ok || 0) + 1; }); lyr.on("tileerror", () => { s.err = (s.err || 0) + 1; if (s.err > 8 && !s.ok && s.fb && !s.fbUsed) { s.fbUsed = 1; s.fb(); } });
  lyr.addTo(map); s.layers.push(lyr); return lyr;
}
function wxShow23(map, i) {
  const s = map._wx23; if (!s || !s.layers.length) return;
  s.idx = Math.max(0, Math.min(s.layers.length - 1, i));
  s.layers.forEach((l, j) => l.setOpacity(j === s.idx ? _wxOp23 : 0));
  const hud = s.hud && s.hud.isConnected ? s.hud : null;
  if (hud) {
    const r = hud.querySelector(".wxtr23"), lb = hud.querySelector(".wxtl23");
    if (r) r.value = s.idx; if (lb && s.times) lb.textContent = s.times[s.idx] || "";
  }
}
async function wxSet23(map, kind, hudEl) {
  wxClear23(map); if (!kind) { wxHud23(map, hudEl); return; }
  wxPane23(map);
  if (!map._unl23) { map._unl23 = 1; map.once("unload", () => { const o = map._wx23; if (o) { clearInterval(o.timer); clearTimeout(o.mt); } map._wx23 = null; }); }   // 지도가 제거되면 비동기 그리기·재생 타이머 중단
  const s = map._wx23 = { kind, layers: [], idx: 0, hud: hudEl || null, times: null, src: "" };
  const pn = map.getPane("wx23"); pn.className = "leaflet-pane leaflet-wx23-pane wxk-" + kind + (kind === "sat" ? " sat-" + _satm23 : "");
  if (kind === "radar") {
    const useRV = async () => {
      s.layers.forEach(l => { try { map.removeLayer(l); } catch (e) {} }); s.layers = []; s.ok = 0; s.err = 0;
      try {
        const rv = await rvFrames23(); if (map._wx23 !== s) return;
        rv.frames.forEach(f => wxTile23(map, `${rv.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`, { maxNativeZoom: 7, tileSize: 256 }));
        s.times = rv.frames.map(f => { const d = new Date(f.time * 1000); return `${d.getHours() < 12 ? "오전" : "오후"} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`; });
        s.src = "RainViewer 전 세계 레이더 · 최근 2시간"; s.region = "world";
      } catch (e) { s.src = "레이더 데이터를 불러오지 못했어요"; }
      wxShow23(map, s.layers.length - 1); wxHud23(map, s.hud);
    };
    const useIEM = () => {
      const now = new Date(Math.floor(Date.now() / 300e3) * 300e3);
      const offs = [50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 0];
      offs.forEach(o => wxTile23(map, `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913${o ? "-m" + String(o).padStart(2, "0") + "m" : ""}/{z}/{x}/{y}.png`, { maxNativeZoom: 12 }));
      s.times = offs.map(o => { const d = new Date(now - o * 60e3); return `${d.getHours() < 12 ? "오전" : "오후"} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`; });
      s.src = "NOAA NEXRAD (Iowa State Mesonet) · 최근 50분"; s.region = "us"; s.fb = useRV;
      wxShow23(map, s.layers.length - 1); wxHud23(map, s.hud);
    };
    if (inUS23(map.getCenter())) useIEM(); else await useRV();
    s.onMove = () => { if (map._wx23 !== s) return; const us = inUS23(map.getCenter()); if ((us && s.region === "world" && !s.fbUsed) || (!us && s.region === "us")) { if (us) { s.layers.forEach(l => map.removeLayer(l)); s.layers = []; useIEM(); } else useRV(); } };
    map.on("moveend", s.onMove);
    return;
  }
  if (kind === "sat") {
    const us = inUS23(map.getCenter()), lay = us ? (_satm23 === "vis" ? "goes_visible_imagery" : "goes_longwave_imagery") : (_satm23 === "vis" ? "global_visible_imagery_mosaic" : "global_longwave_imagery_mosaic");
    s.fb = () => { s.layers.forEach(l => map.removeLayer(l)); s.layers = []; wxTile23(map, `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/${_satm23 === "vis" ? "goes-east-vis-1km-900913" : "goes-east-ir-4km-900913"}/{z}/{x}/{y}.png`, { maxNativeZoom: 9 }); s.src = "NOAA GOES-East (Iowa State Mesonet)"; wxShow23(map, 0); wxHud23(map, s.hud); };
    wxTile23(map, "https://nowcoast.noaa.gov/geoserver/satellite/wms", { wms: { layers: lay } });
    s.src = `NOAA nowCOAST ${us ? "GOES" : "전 지구 위성 합성"} · ${_satm23 === "vis" ? "가시광(낮에만 밝음)" : "적외선(밤낮 구름)"}`;
    wxShow23(map, 0); wxHud23(map, s.hud); return;
  }
  if (kind === "bolt") {
    wxTile23(map, "https://nowcoast.noaa.gov/geoserver/lightning_detection/wms", { wms: { layers: "ldn_lightning_strike_density" } });
    s.src = "NOAA nowCOAST 낙뢰 탐지 · 최근 15분 밀도"; wxShow23(map, 0); wxHud23(map, s.hud); return;
  }
  // 격자 레이어
  s.src = kind === "aqi" ? "Open-Meteo 대기질 (CAMS) · 현재" : "Open-Meteo 예보 모델 · 현재";
  const draw = () => wxGrid23(map, s).catch(e => { s.src = "격자 데이터를 불러오지 못했어요"; wxHud23(map, s.hud); });
  s.onMove = () => { clearTimeout(s.mt); s.mt = setTimeout(() => { if (map._wx23 === s) draw(); }, 450); };
  map.on("moveend", s.onMove);
  wxHud23(map, s.hud); await draw();
}
const _gc23 = {};
async function wxGrid23(map, s) {
  const b = map.getBounds().pad(.12), crs = map.options.crs, nx = 12, ny = 10;
  const n = Math.min(84, b.getNorth()), so = Math.max(-84, b.getSouth()), w = b.getWest(), e = b.getEast();
  const pN = crs.project(L.latLng(n, 0)).y, pS = crs.project(L.latLng(so, 0)).y;
  const lats = [], lons = [];
  for (let j = 0; j < ny; j++) lats.push(crs.unproject(L.point(0, pN + (pS - pN) * j / (ny - 1))).lat);
  for (let i = 0; i < nx; i++) lons.push(w + (e - w) * i / (nx - 1));
  const pts = []; lats.forEach(la => lons.forEach(lo => pts.push([+la.toFixed(2), +((((lo + 180) % 360) + 360) % 360 - 180).toFixed(2)])));
  const key = s.kind + "|" + pts[0].join() + "|" + pts[pts.length - 1].join();
  let vals = _gc23[key] && Date.now() - _gc23[key].at < 15 * 60e3 ? _gc23[key] : null;
  if (!vals) {
    const q = `latitude=${pts.map(p => p[0]).join(",")}&longitude=${pts.map(p => p[1]).join(",")}`;
    const u = s.kind === "aqi" ? `https://air-quality-api.open-meteo.com/v1/air-quality?${q}&current=us_aqi`
      : `https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,cloud_cover,wind_speed_10m,wind_direction_10m&hourly=precipitation_probability&forecast_hours=2&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;
    const r = await fetch(u); if (!r.ok) throw new Error("grid " + r.status);
    let d = await r.json(); if (!Array.isArray(d)) d = [d];
    const pick = x => { const c = x.current || {}; return s.kind === "temp" ? c.temperature_2m : s.kind === "cloud" ? c.cloud_cover : s.kind === "wind" ? c.wind_speed_10m : s.kind === "aqi" ? c.us_aqi : ((x.hourly || {}).precipitation_probability || [])[1]; };
    vals = { at: Date.now(), v: d.map(pick), dir: d.map(x => (x.current || {}).wind_direction_10m) };
    _gc23[key] = vals;
  }
  if (map._wx23 !== s || !map._mapPane) return;
  // 쌍선형 보간으로 부드러운 색 면
  const sc = 8, W = (nx - 1) * sc + 1, Hh = (ny - 1) * sc + 1, cv = document.createElement("canvas"); cv.width = W; cv.height = Hh;
  const cx = cv.getContext("2d"), img = cx.createImageData(W, Hh), V = (i, j) => { const x = vals.v[j * nx + i]; return x == null ? NaN : +x; };
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const gx = x / sc, gy = y / sc, i0 = Math.min(nx - 2, Math.floor(gx)), j0 = Math.min(ny - 2, Math.floor(gy)), fx = gx - i0, fy = gy - j0;
    const a = V(i0, j0), bq = V(i0 + 1, j0), c = V(i0, j0 + 1), dq = V(i0 + 1, j0 + 1);
    const v = (a * (1 - fx) + bq * fx) * (1 - fy) + (c * (1 - fx) + dq * fx) * fy, o = (y * W + x) * 4;
    if (!isFinite(v)) { img.data[o + 3] = 0; continue; }
    const col = ramp23(s.kind, v); img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = Math.round(255 * ALPHA23[s.kind](v));
  }
  cx.putImageData(img, 0, 0);
  const bb = L.latLngBounds([lats[ny - 1], lons[0]], [lats[0], lons[nx - 1]]);
  const ov = L.imageOverlay(cv.toDataURL(), bb, { pane: "wx23", opacity: _wxOp23, className: "wxgrid23", interactive: false });
  const labs = L.layerGroup();
  for (let j = 1; j < ny - 1; j += 2) for (let i = 1; i < nx - 1; i += 2) {
    const v = V(i, j); if (!isFinite(v)) continue;
    const t = s.kind === "temp" ? Math.round(v) + "°" : s.kind === "wind" ? Math.round(v) + "" : s.kind === "aqi" ? Math.round(v) + "" : Math.round(v) + "%";
    const dir = vals.dir[j * nx + i];
    const html = s.kind === "wind" && dir != null ? `<span class="wxv23 w"><i style="transform:rotate(${(dir + 180) % 360}deg)">➜</i>${t}</span>` : `<span class="wxv23">${t}</span>`;
    L.marker([lats[j], lons[i]], { pane: "wx23lab", interactive: false, keyboard: false, icon: L.divIcon({ className: "wxvw23", iconSize: [48, 22], iconAnchor: [24, 11], html }) }).addTo(labs);
  }
  if (s.grid) map.removeLayer(s.grid); if (s.labs) map.removeLayer(s.labs);
  s.grid = ov.addTo(map); s.labs = labs.addTo(map); s.layers = [ov]; s.idx = 0;
  const vv = vals.v.filter(x => x != null); s.range = vv.length ? [Math.min(...vv), Math.max(...vv)] : null;
  wxHud23(map, s.hud);
}

/* ---------- 3. 범례 · 투명도 · 레이더 타임라인 HUD ---------- */
const RADARC23 = { us: ["#04e9e7", "#019ff4", "#02fd02", "#01c501", "#fdf802", "#e5bc00", "#fd9500", "#fd0000", "#bc0000", "#f800fd"], world: ["#9ae2ff", "#56c0f5", "#1e90e8", "#1268c9", "#0b3fa0", "#f6d743", "#f59a3b", "#e8463a"] };
function legend23(s) {
  const k = s.kind, grad = cs => `linear-gradient(90deg,${cs.join(",")})`;
  let g = "", lo = "", hi = "";
  if (k === "radar") { g = grad(RADARC23[s.region === "us" ? "us" : "world"]); lo = "약한 비"; hi = "강한 비·우박"; }
  else if (k === "sat") { g = _satm23 === "vis" ? grad(["#0b0f17", "#6b7280", "#f5f7fb"]) : grad(["#0b0f17", "#4b5563", "#cbd5e1", "#ffffff"]); lo = _satm23 === "vis" ? "맑음" : "낮은 구름"; hi = _satm23 === "vis" ? "두꺼운 구름" : "높고 찬 구름"; }
  else if (k === "bolt") { g = grad(["#fff3b0", "#ffd166", "#ff9f1c", "#ff4d00", "#d00000"]); lo = "적음"; hi = "잦은 낙뢰"; }
  else { const R = RAMP23[k]; g = grad(R.map(x => x[1])); const u = k === "temp" ? "°F" : k === "wind" ? " mph" : k === "aqi" ? "" : "%"; lo = R[0][0] + u; hi = R[R.length - 1][0] + u; if (k === "aqi") { lo = "좋음"; hi = "위험"; } }
  const rg = s.range ? `<em class="wxrg23">이 화면 ${Math.round(s.range[0])}–${Math.round(s.range[1])}${k === "temp" ? "°F" : k === "wind" ? " mph" : k === "aqi" ? " AQI" : "%"}</em>` : "";
  return `<div class="wxlg23"><span>${esc(lo)}</span><i style="background:${g}"></i><span>${esc(hi)}</span></div>${rg}`;
}
function wxHud23(map, el) {
  if (!el || !el.isConnected) return;
  const s = map._wx23;
  if (!s) { el.hidden = true; el.innerHTML = ""; el.closest(".mapwrap21,.wxmw23")?.classList.remove("wx23on"); return; }
  el.hidden = false; el.closest(".mapwrap21,.wxmw23")?.classList.add("wx23on");
  const mid = el.dataset.mid, d = WXDEF23[s.kind], multi = s.layers.length > 1;
  el.innerHTML = `<div class="wxh23"><span class="wxk23">${ic21(d.ic, 14)} ${esc(d.lab)}</span>
      ${s.kind === "sat" ? `<span class="seg23"><button class="${_satm23 === "ir" ? "on" : ""}" data-act="wxsatm23:${mid}|ir">적외선</button><button class="${_satm23 === "vis" ? "on" : ""}" data-act="wxsatm23:${mid}|vis">가시</button></span>` : ""}
      <label class="wxop23" title="투명도">${ic21("layers", 13)}<input type="range" min="20" max="100" value="${Math.round(_wxOp23 * 100)}" aria-label="날씨 레이어 투명도"></label>
      <button class="wxx23" data-act="wxk23:${mid}|off" aria-label="날씨 레이어 끄기">✕</button></div>
    ${multi ? `<div class="wxt23"><button class="wxpl23" data-act="wxplay23:${mid}" aria-label="재생/일시정지">${ic21(s.timer ? "pause" : "play", 15)}</button><input class="wxtr23" type="range" min="0" max="${s.layers.length - 1}" value="${s.idx}" aria-label="레이더 시간"><b class="wxtl23">${esc((s.times || [])[s.idx] || "")}</b></div>` : ""}
    ${legend23(s)}<p class="wxsrc23">${esc(s.src || "")}</p>`;
  const tr = el.querySelector(".wxtr23"); if (tr) tr.addEventListener("input", () => { wxStop23(map); wxShow23(map, +tr.value); });
  const op = el.querySelector(".wxop23 input"); if (op) op.addEventListener("input", () => { _wxOp23 = +op.value / 100; try { localStorage.jv_wxop23 = _wxOp23; } catch (e) {} wxShow23(map, s.idx); });
  try { L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el); } catch (e) {}
}
function wxStop23(map) { const s = map && map._wx23; if (s && s.timer) { clearInterval(s.timer); s.timer = 0; const b = s.hud && s.hud.querySelector(".wxpl23"); if (b) b.innerHTML = ic21("play", 15); } }
ACT.wxplay23 = mid => {
  const map = _maps20[mid], s = map && map._wx23; if (!s || s.layers.length < 2) return;
  if (s.timer) return wxStop23(map);
  let hold = 0;
  if (s.idx >= s.layers.length - 1) wxShow23(map, 0);
  s.timer = setInterval(() => { if (!map._wx23 || map._wx23 !== s) return clearInterval(s.timer); if (s.idx >= s.layers.length - 1) { if (++hold < 3) return; hold = 0; wxShow23(map, 0); } else wxShow23(map, s.idx + 1); }, RM21() ? 900 : 520);
  const b = s.hud && s.hud.querySelector(".wxpl23"); if (b) b.innerHTML = ic21("pause", 15);
};
const _wxK23 = {};
ACT.wxk23 = a => {
  const [mid, k] = String(a).split("|"), map = _maps20[mid]; if (!map) return;
  const kind = k === "off" || _wxK23[mid] === k && mid !== "map23_wx" ? null : k;
  _wxK23[mid] = kind; try { if (mid === "map23_wx") localStorage.jv_wxk23 = kind || ""; } catch (e) {}
  document.querySelectorAll(`[data-act^="wxk23:${mid}|"]`).forEach(b => b.classList.toggle("on", b.dataset.act === `wxk23:${mid}|${kind}`));
  wxSet23(map, kind, $(mid + "_hud"));
  if (mid === "map20_main") { const sh = $("wxsheet23"); if (sh && kind) sh.classList.remove("open"); }
};
ACT.wxsatm23 = a => { const [mid, m] = String(a).split("|"); _satm23 = m === "vis" ? "vis" : "ir"; const map = _maps20[mid]; if (map) wxSet23(map, "sat", $(mid + "_hud")); };
function wxChips23(mid, active) {
  return `<div class="wxchips23" role="group" aria-label="날씨 레이어">${WXORD23.map(k => { const d = WXDEF23[k]; return `<button class="wxc23${active === k ? " on" : ""}" data-act="wxk23:${mid}|${k}"><span class="wxci23">${ic21(d.ic, 18)}</span><b>${esc(d.lab)}</b><em>${esc(d.sub)}</em></button>`; }).join("")}</div>`;
}
ACT.wxfs23 = mid => {
  const w = $(mid) && $(mid).closest(".wxmw23"); if (!w) return;
  const on = !w.classList.contains("fs23"); w.classList.toggle("fs23", on); document.documentElement.classList.toggle("wxfs23", on);
  const b = w.querySelector(".wxfsb23"); if (b) { b.innerHTML = ic21(on ? "shrink" : "expand", 18); b.setAttribute("aria-label", on ? "전체화면 닫기" : "전체화면"); }
  [60, 260].forEach(t => setTimeout(() => { try { _maps20[mid].invalidateSize(); } catch (e) {} }, t));
};
document.addEventListener("keydown", e => { if (e.key === "Escape") { const w = document.querySelector(".wxmw23.fs23 .wxmap23"); if (w) ACT.wxfs23(w.id); } });
window.addEventListener("hashchange", () => { document.documentElement.classList.remove("wxfs23"); });

/* ---------- 4. 날씨 화면 (현재 · 시간별 · 7일 · 레이더 및 지도) ---------- */
const _vwx_old23 = V.wx;
V.wxold = function () { return _vwx_old23 ? _vwx_old23.apply(this, arguments) : ""; };
function wxMapCard23(mid, title, kind) {
  return `<section class="wxmc23">
    <div class="sh21"><p class="ey">${esc(title)}</p><span class="mut wxlive23">${ic21("radar", 12)} 실시간</span></div>
    <div class="wxmw23"><div id="${mid}" class="wxmap23 skel21" aria-label="날씨 지도"></div>
      <button class="wxfsb23" data-act="wxfs23:${mid}" aria-label="전체화면">${ic21("expand", 18)}</button>
      <button class="wxloc23" data-act="maplocate:${mid}" aria-label="내 위치">${ic21("locate", 17)}</button>
      <div class="wxhud23" id="${mid}_hud" data-mid="${mid}" hidden></div>
      ${wxChips23(mid, kind)}</div></section>`;
}
V.wx = function (arg) {
  const loc = wxLoc23(), k0 = (() => { try { const v = localStorage.jv_wxk23; return v === "" ? null : (v && WXDEF23[v] ? v : "radar"); } catch (e) { return "radar"; } })();
  _wxK23.map23_wx = k0;
  setTimeout(() => mountWx23(loc, k0), 40);
  return `<div class="wx23">
    <div class="wxtop23"><button class="wxpill23" data-act="${loc.src === "live" ? "wxhome23" : "wxhere23"}">${ic21("pin", 14)} <b>${esc(loc.label)}</b><em>${loc.src === "live" ? "집으로" : "현재 위치"}</em></button>
      <button class="pill" data-act="wxref23" aria-label="새로고침">${ic21("radar", 14)} 새로고침</button></div>
    <section class="wxnow23" id="wxnow23"><div class="wxsk23"><i></i><i></i><i></i></div></section>
    <section class="wxdet23" id="wxdet23"></section>
    <section class="wxhr23"><div class="sh21"><p class="ey">시간별 예보</p><span class="mut">24시간</span></div><div class="wxhrs23" id="wxhr23"></div></section>
    ${wxMapCard23("map23_wx", `${loc.src === "live" && loc.label === "현재 위치" ? "현재 위치" : "시더파크"} 기상 레이더 및 지도`, k0)}
    <section class="wxday23"><div class="sh21"><p class="ey">7일 예보</p><span class="mut">최저 · 최고 °F</span></div><div id="wxd23"></div></section>
    <div class="qstrip19"><button class="qpill19" data-act="wxold23:30"><span>지난 30일</span><b>관측 + 예보 →</b></button><button class="qpill19" data-go="globe"><span>내 지도</span><b>이동 · 사진 + 날씨 →</b></button></div>
    <p class="mut note21">날씨: Open-Meteo(현재·시간별·7일·대기질) · 레이더: NOAA NEXRAD(미국) / RainViewer(그 외) · 위성·번개: NOAA nowCOAST. 날씨 서버엔 지도 좌표만 가고, 현재 위치는 저장하지 않아요. 집 근처면 시더파크 좌표로 바꿔 조회해요.</p>
  </div>`;
};
ACT.wxold23 = r => { window._wr = r || "30"; go("wxold"); };
ACT.wxref23 = () => { Object.keys(_wxc23).forEach(k => delete _wxc23[k]); _rv23 = null; render(); };
function mountWx23(loc, kind) {
  const el = $("map23_wx");
  if (el && typeof L !== "undefined") {
    if (!el.clientHeight) { el._w23 = (el._w23 || 0) + 1; if (el._w23 < 40) return setTimeout(() => mountWx23(loc, kind), 80); }
    try { if (_maps20.map23_wx) { wxClear23(_maps20.map23_wx); _maps20.map23_wx.remove(); } } catch (e) {}
    const map = L.map(el, { center: [loc.lat, loc.lon], zoom: 6.5, zoomControl: false, attributionControl: true, zoomSnap: .25, worldCopyJump: true, tap: false });
    map.attributionControl.setPrefix(false);
    _maps20.map23_wx = map; setTiles21(map, "dark", el);
    L.marker([loc.lat, loc.lon], { icon: L.divIcon({ className: "dot22w", iconSize: [18, 18], iconAnchor: [9, 9], html: `<span class="me23"></span>` }), interactive: false, zIndexOffset: 900 }).addTo(map);
    wxSet23(map, kind, $("map23_wx_hud"));
    try { if (window.ResizeObserver) { const ro = new ResizeObserver(() => { try { map.invalidateSize({ pan: false }); } catch (e) {} }); ro.observe(el); map.on("unload", () => ro.disconnect()); } } catch (e) {}
  }
  wxFetch23(loc.lat, loc.lon).then(d => { if (cur() === "wx") paintWx23(d, loc); }).catch(e => { const n = $("wxnow23"); if (n) n.innerHTML = `<p class="mut">날씨를 불러오지 못했어요 · ${esc(String(e.message || e))}</p>`; });
}
function paintWx23(d, loc) {
  const w = d.w || {}, c = w.current || {}, dl = w.daily || {}, hr = w.hourly || {}, a = d.a || {};
  const cw = wmo23(c.weather_code, c.is_day), aq = aqi23(a.us_aqi), C = f => Math.round((f - 32) * 5 / 9);
  const n = $("wxnow23");
  if (n) n.innerHTML = `<div class="wxn23 ${c.is_day === 0 ? "night" : "day"} wc-${cw.ic}">
      <div class="wxbig23"><span class="wxic23">${ic21(cw.ic, 64)}</span><div><b class="num">${Math.round(c.temperature_2m)}°</b><em>${C(c.temperature_2m)}°C</em></div></div>
      <div class="wxtx23"><h2>${esc(cw.t)}</h2><p>체감 ${Math.round(c.apparent_temperature)}° · 최고 ${Math.round((dl.temperature_2m_max || [])[0])}° · 최저 ${Math.round((dl.temperature_2m_min || [])[0])}°</p>
        <p class="mut">${esc(loc.label)} · ${esc(hm23(c.time))} 기준 · Open-Meteo</p></div></div>`;
  const det = $("wxdet23");
  const rows = [["wind", "바람", `${Math.round(c.wind_speed_10m)} mph`, `${dir23(c.wind_direction_10m)}풍 · 돌풍 ${Math.round(c.wind_gusts_10m || 0)}`],
    ["drop", "습도", `${Math.round(c.relative_humidity_2m)}%`, `강수 ${(c.precipitation || 0).toFixed(2)} in`],
    ["rain", "강수 확률", `${(dl.precipitation_probability_max || [])[0] ?? "—"}%`, `오늘 ${((dl.precipitation_sum || [])[0] || 0).toFixed(2)} in`],
    ["uv", "자외선", `${Math.round(c.uv_index ?? (dl.uv_index_max || [])[0] ?? 0)}`, `${uv23(c.uv_index)} · 최고 ${Math.round((dl.uv_index_max || [])[0] || 0)}`],
    ["air", "대기질", `${a.us_aqi ?? "—"}`, `${aq[0]}${a.pm2_5 != null ? " · PM2.5 " + Math.round(a.pm2_5) : ""}`, aq[1]],
    ["sunrise", "일출 · 일몰", `${hm23((dl.sunrise || [])[0]).replace("오전 ", "")}`, `일몰 ${hm23((dl.sunset || [])[0])}`]];
  if (det) det.innerHTML = rows.map(r => `<div class="wxd23"${r[4] ? ` style="--c:${r[4]}"` : ""}><span>${ic21(r[0], 15)} ${esc(r[1])}</span><b class="num">${esc(r[2])}</b><em>${esc(r[3])}</em></div>`).join("");
  const h = $("wxhr23");
  if (h && hr.time) h.innerHTML = hr.time.slice(0, 25).map((t, i) => { const x = wmo23(hr.weather_code[i], hr.is_day[i]), p = hr.precipitation_probability[i]; return `<div class="wxh1${i === 0 ? " now" : ""}"><em>${i === 0 ? "지금" : esc(hh23(t))}</em><span>${ic21(x.ic, 22)}</span><b class="num">${Math.round(hr.temperature_2m[i])}°</b><i class="${p >= 30 ? "hi" : ""}">${p != null ? p + "%" : ""}</i></div>`; }).join("");
  const dd = $("wxd23");
  if (dd && dl.time) {
    const lo = Math.min(...dl.temperature_2m_min), hi = Math.max(...dl.temperature_2m_max), sp = Math.max(1, hi - lo);
    dd.innerHTML = dl.time.map((t, i) => { const x = wmo23(dl.weather_code[i], 1), dt = new Date(t + "T12:00"), a0 = (dl.temperature_2m_min[i] - lo) / sp * 100, a1 = (dl.temperature_2m_max[i] - lo) / sp * 100;
      return `<div class="wxdy23"><b>${i === 0 ? "오늘" : "일월화수목금토"[dt.getDay()] + "요일"}<em>${dt.getMonth() + 1}/${dt.getDate()}</em></b><span class="wxdi23">${ic21(x.ic, 20)}<em>${esc(x.t)}</em></span><i class="${dl.precipitation_probability_max[i] >= 30 ? "hi" : ""}">${dl.precipitation_probability_max[i] ?? 0}%</i>
        <span class="wxbar23"><em class="num">${Math.round(dl.temperature_2m_min[i])}°</em><span><i style="left:${a0}%;right:${100 - a1}%"></i></span><em class="num">${Math.round(dl.temperature_2m_max[i])}°</em></span></div>`; }).join("");
  }
}

/* ---------- 5. 실시간 이동 기록 (옵트인 · 앱이 열려 있을 때만 · 기기 암호화 저장) ---------- */
try { SRCLAB22.live = "실시간 기록"; } catch (e) {}
const _loadLoc22_v23 = loadLoc22;
loadLoc22 = async function (force) {
  const r = await _loadLoc22_v23(force);
  if (r && r.imports) { const i = r.imports.findIndex(x => x && x.id === "live"); if (i >= 0) r.live = r.imports.splice(i, 1)[0]; }
  if (r && !r.live) r.live = { id: "live", pts: [] };
  return r;
};
function livePts23() { return ((_loc22 && _loc22.live) || {}).pts || []; }
function liveEv23() {
  const seen = {}, out = [];
  livePts23().forEach(p => {
    const a = localD22(p.ts), k = a.d + "|" + Math.round(p.lat / .003) + "," + Math.round(p.lon / .003);
    if (seen[k]) return; seen[k] = 1;
    out.push({ d: a.d, t: a.t, lat: p.lat, lon: p.lon, src: "live", cat: "visit", name: p.home ? "집 근처(생활권)" : "실시간 기록 지점", est: false, cc: p.lon > 100 ? "KR" : "US", city: p.home ? "Cedar Park" : "" });
  });
  return out;
}
const _allEv22_v23 = allEv22;
allEv22 = function () {
  const out = _allEv22_v23.apply(this, arguments), lv = liveEv23();
  if (!lv.length) return out;
  return out.concat(lv).sort((a, b) => (a.d + (a.t || "")).localeCompare(b.d + (b.t || "")));
};
let _live23 = { watch: null, last: null, saveT: 0, fix: null };
function liveOn23() { try { return localStorage.jv_live23 === "1"; } catch (e) { return false; } }
function liveSnap23(lat, lon) { const h = HOME22(); return hav22(lat, lon, h.lat, h.lon) < 1.5 ? { lat: h.lat, lon: h.lon, home: true } : { lat: +lat.toFixed(5), lon: +lon.toFixed(5), home: false }; }
function liveStart23(quiet) {
  if (!navigator.geolocation) { if (!quiet) T("이 브라우저는 위치 기능을 지원하지 않아요"); return; }
  if (_live23.watch != null) return;
  _live23.watch = navigator.geolocation.watchPosition(async pos => {
    const c = pos.coords; _live23.fix = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, ts: Date.now() };
    paintMe23(_maps20.map20_main, _live23.fix, false);
    if (c.accuracy > 250) return;
    await loadLoc22();
    const pts = _loc22.live.pts, last = pts[pts.length - 1], sp = liveSnap23(c.latitude, c.longitude), now = Date.now();
    if (last && hav22(last.lat, last.lon, sp.lat, sp.lon) < .12 && now - last.ts < 10 * 60e3) return;
    pts.push({ ts: now, lat: sp.lat, lon: sp.lon, acc: Math.round(c.accuracy), home: sp.home });
    if (pts.length > 20000) pts.splice(0, pts.length - 20000);
    _agg22 = null;
    clearTimeout(_live23.saveT); _live23.saveT = setTimeout(() => put22("live", _loc22.live).catch(e => T(String(e.message || e))), 2500);
    const st = $("live23st"); if (st) st.innerHTML = liveStat23();
    const m = _maps20.map20_main; if (m && m._mvDraw23) m._mvDraw23();
  }, err => {
    if (err.code === 1) { liveStop23(true); try { localStorage.jv_live23 = "0"; } catch (e) {} T("위치 권한이 꺼져 있어요 · 브라우저/설정에서 이 사이트의 위치를 허용해 주세요"); }
  }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  try { localStorage.jv_live23 = "1"; } catch (e) {}
  document.documentElement.classList.add("live23");
  if (!quiet) T("실시간 이동 기록 시작 · 앱이 열려 있는 동안만 · 이 기기에만 암호화 저장");
}
function liveStop23(quiet) {
  if (_live23.watch != null) { try { navigator.geolocation.clearWatch(_live23.watch); } catch (e) {} }
  _live23.watch = null; document.documentElement.classList.remove("live23");
  if (_loc22 && _loc22.live && _loc22.live.pts.length) put22("live", _loc22.live).catch(() => {});
  if (!quiet) T("실시간 이동 기록을 멈췄어요");
}
function liveResume23() { if (liveOn23() && _live23.watch == null) { try { liveStart23(true); } catch (e) {} } }
function liveStat23() {
  const p = livePts23(); if (!p.length) return `<b>아직 기록이 없어요</b><em>켜 두면 앱이 열려 있는 동안 120m 이상 움직일 때마다 지점을 남겨요</em>`;
  let km = 0; for (let i = 1; i < p.length; i++) km += hav22(p[i - 1].lat, p[i - 1].lon, p[i].lat, p[i].lon);
  const days = new Set(p.map(x => localD22(x.ts).d)).size, la = localD22(p[p.length - 1].ts);
  return `<b class="num">${p.length.toLocaleString()}개 지점 · ${days}일 · ${km < 10 ? km.toFixed(1) : Math.round(km)}km</b><em>마지막 ${esc(dLab22(la.d))} ${esc((la.t || "").slice(11, 16))} · 집 1.5km 안은 생활권 중심으로 뭉개서 저장</em>`;
}
function liveCard23() {
  const on = _live23.watch != null || liveOn23();
  return `<section class="live23c${on ? " on" : ""}"><div class="lvh23"><span class="lvdot23"></span><div><p class="ey">실시간 이동 기록 · 옵트인</p><div id="live23st" class="lvs23">${liveStat23()}</div></div></div>
    <div class="lvb23"><button class="pill${on ? " on22" : ""}" data-act="live23">${ic21(on ? "stop" : "live", 15)} ${on ? "기록 멈추기" : "기록 시작"}</button>
      <button class="pill" data-act="mvopen23:live">${ic21("route", 15)} 지도에서 보기</button>
      ${livePts23().length ? `<button class="pill" data-act="livedel23">기록 삭제</button>` : ""}</div></section>`;
}
ACT.live23 = () => { if (_live23.watch != null || liveOn23()) { liveStop23(); try { localStorage.jv_live23 = "0"; } catch (e) {} } else liveStart23(); setTimeout(render, 60); };
ACT.livedel23 = async () => {
  if (!confirm("이 기기에 저장된 실시간 이동 기록을 모두 지울까요?")) return;
  await del22("live"); if (_loc22) _loc22.live = { id: "live", pts: [] }; _agg22 = null; T("실시간 기록을 지웠어요"); render();
};
try { const lb = $("lockBtn"); if (lb) lb.addEventListener("click", () => liveStop23(true)); } catch (e) {}

/* 내 위치 버튼: 권한 요청 → 정확도 원과 함께 가운데로 */
function paintMe23(map, f, center) {
  if (!map || !f || !map._mapPane) return;   // 이미 제거된 지도면 무시
  try { if (map._me23) map.removeLayer(map._me23); } catch (e) {}
  const g = L.layerGroup([
    L.circle([f.lat, f.lon], { radius: Math.max(8, f.acc || 30), color: "#38BDF8", weight: 1, opacity: .6, fillColor: "#38BDF8", fillOpacity: .12, interactive: false }),
    L.marker([f.lat, f.lon], { icon: L.divIcon({ className: "dot22w", iconSize: [22, 22], iconAnchor: [11, 11], html: '<span class="me23"><i></i></span>' }), zIndexOffset: 1000, title: "현재 위치" })
      .bindPopup(`<div class="pp22"><b>현재 위치</b><em>정확도 ±${Math.round(f.acc || 0)}m · 이 기기에서만 표시</em></div>`, { className: "pop21 pop22" })
  ]).addTo(map);
  map._me23 = g;
  if (center) { try { map.flyToBounds(L.latLng(f.lat, f.lon).toBounds(Math.max(400, (f.acc || 50) * 4)), { maxZoom: 16, duration: RM21() ? 0 : .8 }); } catch (e) { map.setView([f.lat, f.lon], 15); } }
}
ACT.maplocate = mid => {
  const map = _maps20[mid || "map20_main"] || _maps20.map20_main;
  if (!navigator.geolocation) return T("이 브라우저는 위치 기능을 지원하지 않아요");
  T("현재 위치 확인 중… (기기에서만 처리)");
  navigator.geolocation.getCurrentPosition(pos => {
    const f = { lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy, ts: Date.now() };
    _live23.fix = f; paintMe23(map, f, true); T(`현재 위치 · 정확도 ±${Math.round(f.acc)}m`);
  }, err => T(err.code === 1 ? "위치 권한이 꺼져 있어요 · 허용하면 현재 위치를 보여 드려요" : "위치 확인 실패: " + (err.message || "다시 시도")), { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 });
};

/* ---------- 6. 이동 경로 vs 사진 — 색·모양으로 구분 ---------- */
const MOVEC23 = ["#6366F1", "#7C83FD", "#38BDF8", "#22D3EE", "#2DD4BF", "#A3E635"];   // 오래됨 → 최근
const PHOTOC23 = "#FB7185", LIVEC23 = "#4ADE80";
let _mvm23 = "trip", _mvday23 = null, _mvt23 = { track: true, stops: true, photo: true, trail: true, live: true };
try { const s = JSON.parse(localStorage.jv_mvt23 || "null"); if (s) Object.assign(_mvt23, s); } catch (e) {}
function mvCol23(f) { f = Math.max(0, Math.min(1, f)); const n = MOVEC23.length - 1, i = Math.min(n - 1, Math.floor(f * n)), t = f * n - i, a = hex23(MOVEC23[i]), b = hex23(MOVEC23[i + 1]); return "rgb(" + a.map((c, j) => Math.round(c + (b[j] - c) * t)).join(",") + ")"; }
function curve23(map, a, b, bend) {      // 투영 좌표에서 2차 베지어 곡선
  const crs = map.options.crs, p0 = crs.project(L.latLng(a[0], a[1])), p2 = crs.project(L.latLng(b[0], b[1]));
  const dx = p2.x - p0.x, dy = p2.y - p0.y, len = Math.hypot(dx, dy) || 1, k = (bend == null ? .18 : bend) * len;
  const p1 = L.point((p0.x + p2.x) / 2 - dy / len * k, (p0.y + p2.y) / 2 + dx / len * k), out = [];
  for (let i = 0; i <= 18; i++) { const t = i / 18, x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x, y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y; out.push(crs.unproject(L.point(x, y))); }
  const ang = Math.atan2(p2.y - p0.y, p2.x - p0.x) * 180 / Math.PI;    // 곡선 중간 접선 = p0→p2 방향 (투영 y는 아래로 증가 → 화면 각도와 같음)
  return { pts: out, mid: out[9], ang: -ang };
}
function order23(base, list) {          // 시간 → 없으면 가까운 순서
  const hasT = list.some(e => e.t && e.t.length > 10);
  if (hasT) return list.slice().sort((a, b) => (a.d + (a.t || "")).localeCompare(b.d + (b.t || "")));
  const rest = list.slice(), out = []; let cur = base;
  while (rest.length) { let bi = 0, bd = 1e9; rest.forEach((e, i) => { const d = hav22(cur.lat, cur.lon, e.lat, e.lon); if (d < bd) { bd = d; bi = i; } }); cur = rest.splice(bi, 1)[0]; out.push(cur); }
  return out;
}
function uniqStops23(evs) { const seen = {}, out = []; evs.forEach(e => { const k = placeKey22(e); if (seen[k]) { seen[k].n++; return; } seen[k] = Object.assign({ n: 1 }, e); out.push(seen[k]); }); return out; }
function mvDays23(evs) { const by = {}; evs.filter(e => e.src !== "photo").forEach(e => (by[e.d] = by[e.d] || []).push(e)); return Object.keys(by).sort().filter(d => uniqStops23(by[d]).length >= 2).map(d => ({ d, ev: by[d] })); }
function arrow23(ll, ang, col) { return L.marker(ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: "dot22w", iconSize: [16, 16], iconAnchor: [8, 8], html: `<svg class="arw23" viewBox="0 0 16 16" style="transform:rotate(${ang}deg)"><path d="M3 3.2 13.5 8 3 12.8 5.6 8z" fill="${col}" stroke="#05070b" stroke-width="1.4" stroke-linejoin="round"/></svg>` }) }); }
function stopIcon23(n, col) { return L.divIcon({ className: "dot22w", iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -11], html: `<span class="stop23" style="--c:${col}">${n}</span>` }); }
function camIcon23() { return L.divIcon({ className: "dot22w", iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14], html: `<span class="cam23">${ic21("cam", 15)}</span>` }); }
function flagIcon23(txt, kind) { return L.divIcon({ className: "dot22w flagw23", iconSize: [10, 10], iconAnchor: [5, 5], html: `<span class="flag23 ${kind}"><i>${ic21("flag", 12)}</i>${esc(txt)}</span>` }); }
function stopPop23(e, extra) { return `<div class="pp22"><b>${esc(e.name || "방문")}</b><em>${esc(dLab22(e.d))}${e.t && e.t.length > 10 ? " " + esc(e.t.slice(11, 16)) : ""}${e.city ? " · " + esc(e.city) : ""}</em><div class="pprow22">${catChip22(e.cat || "visit")}<span class="src22">${esc(SRCLAB22[e.src] || e.src)}${e.est ? " · 위치 추정" : ""}</span></div>${extra ? `<p class="mut">${extra}</p>` : ""}</div>`; }
function drawMoves23(map, elId) {
  if (!map || !map._mapPane) return;
  if (map._mvg23) map._mvg23.clearLayers(); else map._mvg23 = L.layerGroup().addTo(map);
  if (map._pcl23) map._pcl23.clearLayers(); else map._pcl23 = (L.markerClusterGroup ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 36, spiderfyOnMaxZoom: true,
    iconCreateFunction: c => { const n = c.getChildCount(); return L.divIcon({ className: "cl22w", iconSize: [36, 36], html: `<span class="cl23p">${ic21("cam", 13)}<b>${n}</b></span>` }); } }) : L.layerGroup()).addTo(map);
  const G = map._mvg23, evs = inRng22(), nonP = evs.filter(e => e.src !== "photo" && e.src !== "live"), photos = evs.filter(e => e.src === "photo"), pts = [];
  const lastCC = (nonP[nonP.length - 1] || evs[evs.length - 1] || {}).cc || "US", home = base22({ cc: lastCC });
  const sum = { trips: 0, km: 0, stops: 0, photos: photos.length, live: 0, title: "" };
  const t0 = evs.length ? new Date(evs[0].d).getTime() : 0, t1 = evs.length ? new Date(evs[evs.length - 1].d).getTime() : 1, tf = d => t1 > t0 ? (new Date(d).getTime() - t0) / (t1 - t0) : 1;
  const leg = (a, b, col, w, bend) => { const c = curve23(map, a, b, bend); L.polyline(c.pts, { color: col, weight: w + 6, opacity: .14, interactive: false, lineCap: "round" }).addTo(G); L.polyline(c.pts, { color: col, weight: w, opacity: .95, interactive: false, lineCap: "round", lineJoin: "round" }).addTo(G); arrow23(c.mid, c.ang, col).addTo(G); return hav22(a[0], a[1], b[0], b[1]); };
  if (_mvm23 === "trip") {
    const trips = trips22(nonP.filter(e => e.cc === lastCC)).slice().reverse();     // 오래된 것부터
    const labs = [];
    sum.trips = trips.length;
    trips.forEach((t, ti) => {
      const days = nonP.filter(e => e.d >= t.start && e.d <= t.end && e.cc === lastCC && hav22(e.lat, e.lon, home.lat, home.lon) > 25);
      const st = order23(home, uniqStops23(days)); if (!st.length) return;
      const seq = [[home.lat, home.lon]].concat(st.map(e => [e.lat, e.lon])).concat([[home.lat, home.lon]]);
      let km = 0;
      for (let i = 0; i < seq.length - 1; i++) { const f = tf(t.start) * .85 + (i / (seq.length - 1)) * .15; if (_mvt23.track) km += leg(seq[i], seq[i + 1], mvCol23(f), 3, i % 2 ? -.16 : .16); else km += hav22(seq[i][0], seq[i][1], seq[i + 1][0], seq[i + 1][1]); }
      km *= 1.25; sum.km += km; sum.stops += st.length;
      const col = mvCol23(tf(t.start));
      if (_mvt23.stops) st.forEach((e, i) => L.marker([e.lat, e.lon], { icon: stopIcon23(i + 1, col), zIndexOffset: 300 }).bindPopup(stopPop23(e, `${esc(t.dest)} 여행 · ${i + 1}번째 정류장`), { className: "pop21 pop22", maxWidth: 260 }).addTo(G));
      const fx = st.reduce((a, b) => hav22(b.lat, b.lon, home.lat, home.lon) > hav22(a.lat, a.lon, home.lat, home.lon) ? b : a);
      labs.push({ lat: fx.lat, lon: fx.lon, far: hav22(fx.lat, fx.lon, home.lat, home.lon), txt: `${t.dest} · ${+t.start.slice(5, 7)}/${+t.start.slice(8, 10)} · ~${fmtKm22(km)}km` });
      st.forEach(e => pts.push([e.lat, e.lon]));
    });
    if (_mvt23.track) {                     // 라벨 겹침 방지: 멀리 간 곳부터, 서로 150km 이상 떨어진 곳만 최대 3개
      const pick = [];
      labs.filter(x => x.far > 80).sort((a, b) => b.far - a.far).forEach(x => { if (pick.length < 3 && pick.every(y => hav22(x.lat, x.lon, y.lat, y.lon) > 150)) pick.push(x); });
      const midLon = pick.concat([{ lon: home.lon }]).reduce((a, x) => a + x.lon, 0) / (pick.length + 1);
      pick.forEach((x, i) => L.marker([x.lat, x.lon], { icon: flagIcon23(x.txt, i ? "end zl" : "end"), interactive: false, zIndexOffset: -200 }).addTo(G));
      if (!map._zl23) { map._zl23 = 1; const zl = () => map.getContainer().classList.toggle("zl23on", map.getZoom() >= 6.5); map.on("zoomend", zl); setTimeout(zl, 50); }
    }
    sum.title = trips.length ? `여행 ${trips.length}회 · 약 ${fmtKm22(sum.km)}km 추정` : "이 기간엔 생활권(25km) 밖 여행이 없어요";
  } else {
    const days = mvDays23(nonP.concat(evs.filter(e => e.src === "live")));
    if (!_mvday23 || !days.some(x => x.d === _mvday23)) _mvday23 = days.length ? days[days.length - 1].d : null;
    const day = days.find(x => x.d === _mvday23);
    if (day) {
      const st = order23(home, uniqStops23(day.ev)), seq = [[home.lat, home.lon]].concat(st.map(e => [e.lat, e.lon])).concat([[home.lat, home.lon]]);
      let km = 0; for (let i = 0; i < seq.length - 1; i++) { const f = i / Math.max(1, seq.length - 2); if (_mvt23.track) km += leg(seq[i], seq[i + 1], mvCol23(f), 3.4, .2); else km += hav22(seq[i][0], seq[i][1], seq[i + 1][0], seq[i + 1][1]); }
      km *= 1.25; sum.km = km; sum.stops = st.length;
      if (_mvt23.stops) st.forEach((e, i) => L.marker([e.lat, e.lon], { icon: stopIcon23(i + 1, mvCol23(i / Math.max(1, st.length - 1))), zIndexOffset: 300 }).bindPopup(stopPop23(e, `${i + 1}번째 정류장${e.n > 1 ? ` · 같은 곳 ${e.n}건` : ""}`), { className: "pop21 pop22", maxWidth: 260 }).addTo(G));
      st.forEach(e => pts.push([e.lat, e.lon]));
      sum.title = `${dLab22(day.d)} · 정류장 ${st.length}곳 · 약 ${km < 10 ? km.toFixed(1) : Math.round(km)}km 추정`;
    } else sum.title = "이 기간엔 하루 경로로 그릴 기록이 부족해요";
    map._mvdays23 = days.map(x => x.d);
  }
  L.marker([home.lat, home.lon], { icon: flagIcon23("집", "start"), interactive: false, zIndexOffset: 500 }).addTo(G);
  pts.push([home.lat, home.lon]);
  // 사진: 카메라 핀 + 시간순 점선 트레일
  if (_mvt23.photo) photos.forEach(e => { map._pcl23.addLayer(L.marker([e.lat, e.lon], { icon: camIcon23(), title: e.name, zIndexOffset: 600 }).bindPopup(() => popHtml22({ kind: "photo", e }), { className: "pop21 pop22", maxWidth: 280, minWidth: 220 })); pts.push([e.lat, e.lon]); });
  if (_mvt23.trail && photos.length > 1) {
    const ps = photos.slice().sort((a, b) => (a.d + (a.t || "")).localeCompare(b.d + (b.t || ""))); let seg = [[ps[0].lat, ps[0].lon]];
    const flush = () => { if (seg.length > 1) { L.polyline(seg, { color: PHOTOC23, weight: 2.2, opacity: .9, dashArray: "2 7", lineCap: "round", interactive: false }).addTo(G); } };
    for (let i = 1; i < ps.length; i++) { if (hav22(ps[i - 1].lat, ps[i - 1].lon, ps[i].lat, ps[i].lon) > 600) { flush(); seg = []; } seg.push([ps[i].lat, ps[i].lon]); }
    flush();
  }
  // 실시간 기록
  const lp = livePts23().filter(p => { const d = localD22(p.ts).d, [y0, y1] = rngYm22(); return !y0 || (d.slice(0, 7) >= y0 && d.slice(0, 7) <= y1); });
  sum.live = lp.length;
  if (_mvt23.live && lp.length > 1) { const ll = lp.map(p => [p.lat, p.lon]); L.polyline(ll, { color: LIVEC23, weight: 9, opacity: .18, interactive: false }).addTo(G); L.polyline(ll, { color: LIVEC23, weight: 3, opacity: .95, interactive: false, lineJoin: "round" }).addTo(G); ll.forEach(x => pts.push(x)); }
  map._pts22 = pts; map._mvsum23 = sum;
  const c = $((elId || "map20_main") + "_cnt"); if (c) c.innerHTML = `${ic21("route", 12)} ${esc(sum.title)}`;
  mvHud23(map);
}
function mvHud23(map) {
  const el = $("mvhud23"); if (!el) return; const s = map._mvsum23 || {};
  const days = map._mvdays23 || [], di = days.indexOf(_mvday23);
  const tg = (k, sw, lab, n) => `<button class="mvt23${_mvt23[k] ? " on" : ""}" data-act="mvt23:${k}" aria-pressed="${_mvt23[k]}">${sw}<b>${lab}</b>${n != null ? `<em>${n}</em>` : ""}</button>`;
  el.innerHTML = `<div class="mvr23"><span class="seg23"><button class="${_mvm23 === "trip" ? "on" : ""}" data-act="mvm23:trip">여행 경로</button><button class="${_mvm23 === "day" ? "on" : ""}" data-act="mvm23:day">하루 경로</button></span>
      ${_mvm23 === "day" && days.length ? `<span class="mvday23"><button data-act="mvday23:-1" ${di <= 0 ? "disabled" : ""} aria-label="이전 날">‹</button><b>${esc(dLab22(_mvday23 || ""))}</b><button data-act="mvday23:1" ${di >= days.length - 1 ? "disabled" : ""} aria-label="다음 날">›</button></span>` : ""}</div>
    <div class="mvlg23">${tg("track", `<i class="sw23 trk"></i>`, "이동 경로", null)}${tg("stops", `<i class="sw23 stp">1</i>`, "방문 정류장", s.stops)}${tg("photo", `<i class="sw23 cam">${ic21("cam", 11)}</i>`, "사진", s.photos)}${tg("trail", `<i class="sw23 trl"></i>`, "사진 트레일", null)}${tg("live", `<i class="sw23 liv"></i>`, "실시간", s.live)}</div>
    <p class="mvn23"><i class="sw23 trk"></i> 과거 → 최근 색 · 화살표는 진행 방향 · 경로는 카드·사진 기록을 이은 <b>추정</b>이에요</p>`;
  try { L.DomEvent.disableClickPropagation(el); L.DomEvent.disableScrollPropagation(el); } catch (e) {}
}
ACT.mvm23 = k => { _mvm23 = k === "day" ? "day" : "trip"; const m = _maps20.map20_main; if (m && m._mvDraw23) { m._mvDraw23(); ACT.mapfit22(); } };
ACT.mvday23 = dlt => { const m = _maps20.map20_main; if (!m) return; const ds = m._mvdays23 || [], i = ds.indexOf(_mvday23) + (+dlt || 0); if (ds[i]) { _mvday23 = ds[i]; m._mvDraw23(); ACT.mapfit22(); } };
ACT.mvt23 = k => { _mvt23[k] = !_mvt23[k]; try { localStorage.jv_mvt23 = JSON.stringify(_mvt23); } catch (e) {} const m = _maps20.map20_main; if (m && m._mvDraw23) m._mvDraw23(); };
ACT.mvopen23 = k => { _mapLayer20 = "moves"; if (k === "day" || k === "live") _mvm23 = "day"; if (k === "live") { _mvt23.live = true; } go("globe"); };
ACT.mvmonth23 = ym => { const ms = months22(), i = ms.indexOf(ym); if (i >= 0) _rng22 = [i, i]; _mapLayer20 = "moves"; _mvm23 = "trip"; go("globe"); };

/* ---------- 7. 메인 지도 연결 (이동 vs 사진 레이어 · 날씨 시트 · HUD) ---------- */
const _mountMain22_v23 = mountMain22;
mountMain22 = function (elId, opts) {
  const r = _mountMain22_v23.apply(this, arguments);
  const map = _maps20[elId]; if (!map || map._v23) return r; map._v23 = 1;
  if ((_mapLayer20 || "all") === "moves") {
    try { if (map._cl22) map._cl22.clearLayers(); } catch (e) {}
    map._mvDraw23 = () => { try { if (map._cl22) map._cl22.clearLayers(); } catch (e) {} drawMoves23(map, elId); };
    map._draw22 = map._mvDraw23;
    map._mvDraw23();
    setTimeout(() => { try { if (!_mapFocus20) ACT.mapfit22(); } catch (e) {} }, 60);
    loadLoc22().then(() => { if (_maps20[elId] === map) map._mvDraw23(); }).catch(() => {});
  }
  if (elId === "map20_main") {
    const k = _wxK23.map20_main; if (k) setTimeout(() => wxSet23(map, k, $("map20_main_hud")), 30);
    if (_live23.fix) paintMe23(map, _live23.fix, false);
  }
  return r;
};
const _renderMapView20_v23 = renderMapView20;
renderMapView20 = function () {
  liveResume23();
  let h = _renderMapView20_v23.apply(this, arguments);
  const mv = (_mapLayer20 || "all") === "moves";
  try {
    h = h.replace(/(<button class="mpill20[^"]*" data-act="maplayer:all">[\s\S]*?<\/button>)/, `$1<button class="mpill20${mv ? " on" : ""}" data-act="maplayer:moves"><i style="background:linear-gradient(135deg,#6366F1,#22D3EE 55%,#FB7185 56%)"></i>이동 vs 사진</button>`);
    if (mv) h = h.replace(/(<button class="mpill20) on(" data-act="maplayer:all">)/, "$1$2");
    h = h.replace('<button class="pill" data-act="mapfit22"', `<button class="pill wxbtn23${_wxK23.map20_main ? " on22" : ""}" data-act="wxsheet23" aria-label="날씨 레이어">${ic21("cloud", 15)} 날씨</button><button class="pill" data-act="mapfit22"`);
    h = h.replace('<div class="playhud22"', `<div class="wxhud23 main" id="map20_main_hud" data-mid="map20_main" hidden></div>
      <div class="wxsheet23" id="wxsheet23"><div class="wxsh23"><b>${ic21("layers", 15)} 날씨 레이어</b><span class="mut">탭하면 지도 위에 겹쳐 보여요</span><button class="pill" data-act="wxsheet23">닫기</button></div>${wxChips23("map20_main", _wxK23.map20_main)}</div>
      <div class="playhud22"`);
    if (mv) {
      const a = h.indexOf('<div class="rng22" id="rng22">'), z = a >= 0 ? h.indexOf("</div></div>", h.indexOf('class="rngs22"', a)) : -1;
      let rng = "";
      if (a >= 0 && z > a) { rng = h.slice(a, z + 12); h = h.slice(0, a) + h.slice(z + 12); }
      h = h.replace('id="map20_wrap" class="map20-wrap mapwrap21', 'id="map20_wrap" class="map20-wrap mapwrap21 mv23');
      h = h.replace('<div class="maplg22">', `<div class="mvhud23" id="mvhud23"></div>${rng ? `<div class="mvrng23">${rng}</div>` : ""}<div class="maplg22" hidden>`);
    }
    h = h.replace('<div class="qstrip19">', `${liveCard23()}<div class="qstrip19"><button class="qpill19" data-go="wx"><span>날씨</span><b>레이더 · 위성 · 7일 →</b></button>`);
  } catch (e) {}
  return h;
};
ACT.wxsheet23 = () => { const s = $("wxsheet23"); if (!s) return; s.classList.toggle("open"); try { L.DomEvent.disableClickPropagation(s); L.DomEvent.disableScrollPropagation(s); } catch (e) {} };
const _maplayer_v23 = ACT.maplayer;
ACT.maplayer = k => { if (k === "moves" && (_mapLayer20 || "all") === "moves") return; _maplayer_v23(k); };

/* 위치 히스토리 · 월간 랩 · 홈 연결 */
const _vplaces22_v23 = V.places22;
V.places22 = function () {
  liveResume23();
  let h = _vplaces22_v23.apply(this, arguments);
  const strip = `<div class="mvstrip23"><button class="mvb23 trk" data-act="mvopen23:trip"><i class="sw23 trk"></i><span><b>이동 경로 지도</b><em>여행·하루 경로 · 방향 · 거리 추정</em></span></button>
    <button class="mvb23 cam" data-act="mapopen22:photo"><i class="sw23 cam">${ic21("cam", 12)}</i><span><b>사진 지도</b><em>찍은 곳 · 사진 트레일</em></span></button></div>${liveCard23()}`;
  const i = h.indexOf("</section>");
  return i > 0 ? h.slice(0, i + 10) + strip + h.slice(i + 10) : strip + h;
};
const _vwrapped22_v23 = V.wrapped22;
V.wrapped22 = function (arg) {
  let h = _vwrapped22_v23.apply(this, arguments);
  try {
    const ym = arg || (Object.keys(agg22("all").months).sort().pop());
    const btn = `<div class="mvstrip23 wr"><button class="mvb23 trk" data-act="mvmonth23:${esc(ym)}"><i class="sw23 trk"></i><span><b>${esc(ymLab22(ym))} 이동 경로 지도</b><em>여행 경로 · 사진 · 실시간 기록을 구분해서</em></span></button></div>`;
    const j = h.lastIndexOf("</div>"); h = j > 0 ? h.slice(0, j) + btn + h.slice(j) : h + btn;
  } catch (e) {}
  return h;
};
const _vhome22_v23 = V.home;
V.home = function () { liveResume23(); return _vhome22_v23.apply(this, arguments); };
try { TITLE.wxold = "지난 30일 날씨"; } catch (e) {}
if (typeof palItems === "function") { const _p23 = palItems; palItems = function () { const it = _p23(); it.unshift({ l: "날씨 · 레이더 · 위성 지도", s: "wx", go: "wx" }, { l: "이동 경로 vs 사진 지도", s: "moves", go: "globe" }); return it; }; }
try { verBadge21(); } catch (e) {}

const _mapfit22_v23 = ACT.mapfit22;
ACT.mapfit22 = function () {
  const m = _maps20.map20_main;
  if (m && m._mvDraw23 && m._pts22 && m._pts22.length) { try { m.fitBounds(L.latLngBounds(m._pts22), { paddingTopLeft: [70, 96], paddingBottomRight: [80, 40], maxZoom: _mvm23 === "day" ? 13 : 11, animate: !RM21() }); } catch (e) {} return; }
  return _mapfit22_v23.apply(this, arguments);
};
