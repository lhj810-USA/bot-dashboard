/* v24 — 그록 · 그록봇 사용량 추세 (주간 한도 대비 · 일별 · 페이스 · 리셋 카운트다운 · 그록 수동 입력) */
const APP_VER24 = "v24";
document.documentElement.classList.add("v24");
try { APP_VER23 = APP_VER24; } catch (e) {}
verBadge21 = function () {
  const t = $("fresh");
  if (t && !$("ver21")) t.insertAdjacentHTML("afterend", `<button class="ver21" id="ver21" data-act="ver21" title="버전 · 업데이트 확인">${APP_VER24}</button>`);
  const b = $("ver21"); if (b && b.textContent !== APP_VER24) b.textContent = APP_VER24;
  const lk = $("lock");
  if (lk && !$("lockver21")) lk.insertAdjacentHTML("beforeend", `<div class="lockver21" id="lockver21">JARVIS ${APP_VER24}</div>`);
  const l2 = $("lockver21"); if (l2 && l2.textContent !== "JARVIS " + APP_VER24) l2.textContent = "JARVIS " + APP_VER24;
};

Object.assign(IC21, {
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/><circle cx="12" cy="16" r="1.4"/>'
});
/* ---------- 1. 데이터 ---------- */
const TZ24 = "America/Chicago", WK24 = 7 * 864e5;
const ymd24 = d => new Intl.DateTimeFormat("en-CA", { timeZone: TZ24 }).format(d);
const DOW24 = ["일", "월", "화", "수", "목", "금", "토"];
const dlab24 = k => { const d = new Date(k + "T12:00:00"); return { dow: DOW24[d.getDay()], md: `${d.getMonth() + 1}/${d.getDate()}` }; };
const pct24 = (v, dg) => v == null || !isFinite(v) ? "—" : (Math.round(v * (dg ? 10 : 1)) / (dg ? 10 : 1)).toLocaleString("ko-KR", { maximumFractionDigits: dg ? 1 : 0 }) + "%";
let _gman24 = null, _gmanLoaded24 = false;
async function loadMan24() {
  if (_gmanLoaded24) return _gman24;
  try { const rows = await all22(); _gman24 = rows.find(r => r.id === "grokman24") || null; } catch (e) { _gman24 = null; }
  _gmanLoaded24 = true; return _gman24;
}
try { const lb = $("lockBtn"); if (lb) lb.addEventListener("click", () => { _gman24 = null; _gmanLoaded24 = false; }); } catch (e) {}

function week24(gu) {
  const reset = gu && gu.resetAt ? new Date(gu.resetAt) : null;
  if (!reset || isNaN(reset)) return null;
  let r = reset.getTime(); const now = Date.now();
  while (r - WK24 > now) r -= WK24;                      // 오래된 스냅샷이면 현재 주로 맞춤
  while (r < now) r += WK24;
  const start = r - WK24, keys = [];
  for (let t = start; ymd24(new Date(t)) <= ymd24(new Date(r)); t += 864e5) { const k = ymd24(new Date(t)); if (!keys.includes(k)) keys.push(k); }
  return { start, reset: r, keys, elapsed: Math.min(1, Math.max(0, (now - start) / WK24)), today: ymd24(new Date()) };
}
function bot24() {
  const gu = (typeof D === "object" && D && D.grokUsage) || null; if (!gu) return null;
  const W = week24(gu); if (!W) return null;
  const snaps = (gu.snapshots || []).filter(s => { const t = new Date(s.ts).getTime(); return t >= W.start && t <= W.reset; }).sort((a, b) => a.ts < b.ts ? -1 : 1);
  const last = snaps[snaps.length - 1];
  const used = last ? +last.weekUsedPct : 0;                // 이번 주 스냅샷이 없으면 리셋 후 0%
  const days = {}; W.keys.forEach(k => days[k] = null);
  const sh = last ? (last.dayShares || {}) : {};
  let via = "share";
  if (Object.keys(sh).length) Object.entries(sh).forEach(([k, v]) => { if (k in days) days[k] = (days[k] || 0) + v / 100 * used; else if (W.keys.length) days[W.keys[Math.min(1, W.keys.length - 1)]] = (days[W.keys[Math.min(1, W.keys.length - 1)]] || 0) + v / 100 * used; });
  else if (snaps.length) {                                    // 비중이 없으면 스냅샷 차이를 그날로 귀속
    via = "delta"; let prev = 0;
    snaps.forEach(s => { const k = ymd24(new Date(s.ts)); if (k in days) days[k] = (days[k] || 0) + Math.max(0, s.weekUsedPct - prev); prev = s.weekUsedPct; });
  }
  W.keys.forEach(k => { if (days[k] == null && k <= W.today) days[k] = 0; });
  // 교차 검증: 스냅샷 차이 합계 vs 비중 합계
  let chk = null;
  if (snaps.length >= 2) { const dsum = snaps[snaps.length - 1].weekUsedPct - snaps[0].weekUsedPct; chk = { snaps: snaps.length, deltaSum: dsum }; }
  return { name: "그록봇", sub: gu.plan ? `${gu.plan} 포함` : "", used, days, W, auto: true, ts: last ? last.ts : gu.updated, via, chk, last7: gu.last7Shares || null, snapsN: (gu.snapshots || []).length };
}
function grok24() {
  const m = _gman24; const gu = (typeof D === "object" && D && D.grokUsage) || null;
  const W = week24(m && m.resetAt ? m : gu) || week24({ resetAt: new Date(Date.now() + 3 * 864e5).toISOString() });
  const days = {}; W.keys.forEach(k => days[k] = null);
  if (!m) return { name: "그록", sub: "grok.com · SuperGrok", used: null, days, W, auto: false, empty: true };
  if (m.wkStart && Math.abs(m.wkStart - W.start) > 36e5) return { name: "그록", sub: "grok.com · SuperGrok", used: null, days, W, auto: false, empty: true, stale: m.ts };
  let sum = 0, any = false; Object.entries(m.days || {}).forEach(([k, v]) => { if (k in days && v != null && v !== "") { days[k] = +v; sum += +v; any = true; } });
  const used = m.weekPct != null && m.weekPct !== "" ? +m.weekPct : (any ? sum : null);
  return { name: "그록", sub: "grok.com · SuperGrok", used, days, W, auto: false, ts: m.ts };
}
function pace24(s) {
  if (s.used == null) return null;
  const e = s.W.elapsed; if (e < .02) return { proj: null, early: true };
  return { proj: s.used / e, early: e < .2 };
}
function left24(W) {
  const ms = Math.max(0, W.reset - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), mi = Math.floor(ms % 36e5 / 6e4);
  return d ? `${d}일 ${h}시간` : h ? `${h}시간 ${mi}분` : `${mi}분`;
}
const resetLab24 = W => { const r = new Date(W.reset); return `${DOW24[r.getDay()]} ${r.getMonth() + 1}/${r.getDate()} ${String(r.getHours()).padStart(2, "0")}:${String(r.getMinutes()).padStart(2, "0")}`; };
const tone24 = v => v == null ? "" : v >= 90 ? " hot" : v >= 70 ? " warm" : "";

/* ---------- 2. 차트 ---------- */
function chart24(svcs, W) {
  const keys = W.keys, n = keys.length, w = 340, h = 168, pl = 8, pr = 8, pt = 26, pb = 34, cw = (w - pl - pr) / n;
  const vals = svcs.map(s => keys.map(k => s.days[k]));
  const mx = Math.max(10, ...vals.flat().filter(v => v != null).map(v => v * 1.25));
  const y = v => pt + (h - pt - pb) * (1 - v / mx), bw = Math.min(16, (cw - 10) / svcs.length);
  let g = `<line x1="${pl}" x2="${w - pr}" y1="${h - pb}" y2="${h - pb}" class="ax24"/>`;
  keys.forEach((k, i) => {
    const cx = pl + cw * i + cw / 2, L = dlab24(k), today = k === W.today, fut = k > W.today;
    if (today) g += `<rect x="${pl + cw * i + 2}" y="${pt - 18}" width="${cw - 4}" height="${h - pt - pb + 18}" rx="9" class="td24"/>`;
    svcs.forEach((s, j) => {
      const v = vals[j][i], x = cx - (svcs.length * bw) / 2 + j * bw + 1;
      if (v == null) { if (!fut) g += `<rect x="${x}" y="${h - pb - 2}" width="${bw - 2}" height="2" rx="1" class="b24 nil"/>`; return; }
      const yy = y(v), hh = Math.max(2, h - pb - yy);
      g += `<rect x="${x}" y="${h - pb - hh}" width="${bw - 2}" height="${hh}" rx="${Math.min(5, (bw - 2) / 2)}" class="b24 s${j}"><title>${esc(s.name)} ${pct24(v, 1)}</title></rect>`;
      if (v > 0) g += `<text x="${x + (bw - 2) / 2}" y="${h - pb - hh - 5}" class="v24 s${j}">${pct24(v, v < 10)}</text>`;
    });
    g += `<text x="${cx}" y="${h - pb + 15}" class="dl24${today ? " on" : ""}">${L.dow}</text><text x="${cx}" y="${h - pb + 28}" class="dm24">${L.md}</text>`;
  });
  return `<svg class="ch24" viewBox="0 0 ${w} ${h}" role="img" aria-label="일별 사용량 차트">${g}</svg>`;
}
function spark24(s) {
  const ks = s.W.keys, mx = Math.max(4, ...ks.map(k => s.days[k] || 0));
  return `<span class="sp24">${ks.map(k => `<i class="${k === s.W.today ? "on" : ""}${k > s.W.today ? " fut" : ""}" style="height:${s.days[k] ? Math.max(12, s.days[k] / mx * 100) : 8}%"></i>`).join("")}</span>`;
}
function ring24(v) {
  const r = 46, c = 2 * Math.PI * r, p = Math.min(100, Math.max(0, v || 0));
  return `<svg class="rg24" viewBox="0 0 112 112"><defs><linearGradient id="rg24g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DD3FC"/><stop offset="1" stop-color="#A78BFA"/></linearGradient></defs><circle cx="56" cy="56" r="${r}" class="rgb24"/><circle cx="56" cy="56" r="${r}" class="rgf24" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 56 56)"/></svg>`;
}

/* ---------- 3. 서비스 카드 ---------- */
function svc24(s, i) {
  const p = pace24(s), u = s.used, rem = u == null ? null : Math.max(0, 100 - u);
  const tag = s.auto ? `<span class="tg24 auto">자동</span>` : `<span class="tg24 man">수동 입력</span>`;
  if (u == null) return `<article class="sv24 s${i} empty"><div class="svh24"><b>${esc(s.name)}</b>${tag}<span class="mut">${esc(s.sub)}</span></div>
    <p class="mut">${s.stale ? "지난 주에 입력한 값이라 이번 주엔 비어 있어요." : "grok.com 사용량은 가져올 수 있는 API가 없어요."} grok.com 설정 → 사용량에서 본 숫자를 아래에 넣어 주세요.</p>
    <button class="pill" data-act="gman24open">${ic21("plus", 14)} 이번 주 사용량 입력</button></article>`;
  return `<article class="sv24 s${i}${tone24(u)}"><div class="svh24"><b>${esc(s.name)}</b>${tag}<span class="mut">${esc(s.sub)}</span></div>
    <div class="svn24"><strong>${pct24(u, 1)}</strong><span>사용 · 남은 한도 <b>${pct24(rem, 1)}</b></span></div>
    <div class="bar24" role="progressbar" aria-valuenow="${u}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(s.name)} 주간 한도 사용률"><i style="width:${Math.min(100, u)}%"></i>${p && p.proj != null ? `<em style="left:${Math.min(100, p.proj)}%" title="리셋 전 예상"></em>` : ""}<u style="left:${(s.W.elapsed * 100).toFixed(1)}%" title="주간 경과"></u></div>
    <div class="svf24"><span>주간 경과 ${pct24(s.W.elapsed * 100)}</span><span>${p && p.proj != null ? `이 속도면 리셋 전 <b class="${p.proj > 100 && !p.early ? "hot" : ""}">${pct24(p.proj)}</b> 추정${p.early ? " · 주 초반이라 오차 큼" : ""}` : "페이스 계산엔 기록이 더 필요해요"}</span></div>
    ${p && p.proj != null && p.proj > 100 && !p.early ? `<p class="wn24">${ic21("alert", 13)} 이 속도면 리셋 전에 한도에 닿을 수 있어요 · 하루 ${pct24(rem / Math.max(.25, (s.W.reset - Date.now()) / 864e5), 1)} 이하로 쓰면 안전 (추정)</p>` : ""}
    <p class="src24">${s.auto ? `출처: 계정 사용량 보고서 · ${s.ts ? esc(new Date(s.ts).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })) + " 기준" : ""}` : `혁진님이 직접 입력 · ${s.ts ? esc(new Date(s.ts).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })) : ""}`}</p></article>`;
}

/* ---------- 4. 홈 타일 ---------- */
function homeUse24() {
  const b = bot24(), g = grok24(); if (!b) return "";
  const row = (s, i) => `<div class="hr24 s${i}"><span class="hn24">${esc(s.name)}<em>${s.auto ? "자동" : "수동"}</em></span>${s.used == null ? `<span class="hb24 nil"><i></i></span><span class="hv24 mut">입력 필요</span>` : `<span class="hb24${tone24(s.used)}"><i style="width:${Math.min(100, s.used)}%"></i></span><span class="hv24"><b>${pct24(s.used, 1)}</b></span>`}</div>`;
  const today = b.days[b.W.today];
  return `<section class="sect21 use24h" data-go="usage24" role="button" tabindex="0" aria-label="AI 사용량 자세히">
    <div class="uh24"><p class="ey">${ic21("gauge", 12)} AI 사용량 · 이번 주</p><span class="mut">리셋까지 ${left24(b.W)}</span></div>
    <div class="ub24"><div class="ul24">${row(b, 0)}${row(g, 1)}</div>${spark24(b)}</div>
    <div class="uf24"><span>오늘 ${pct24(today || 0, 1)} · 남은 한도 <b>${pct24(100 - b.used, 1)}</b></span><span class="lk24">자세히 ${ic21("arrow", 12)}</span></div></section>`;
}
const _vhome23_v24 = V.home;
V.home = function () {
  let h = _vhome23_v24.apply(this, arguments);
  try {
    if (!_gmanLoaded24) loadMan24().then(() => { if (cur() === "home") render(); }).catch(() => {});
    const t = homeUse24();
    if (t) { const i = h.indexOf('<section class="sect21 loc22'); const j = i >= 0 ? i : h.indexOf('<section class="loc22'); h = j >= 0 ? h.slice(0, j) + t + h.slice(j) : h + t; }
  } catch (e) {}
  return h;
};

/* ---------- 5. 전체 화면 ---------- */
let _gform24 = false;
V.usage24 = function () {
  if (!_gmanLoaded24) loadMan24().then(() => { if (cur() === "usage24") render(); }).catch(() => {});
  const b = bot24(), g = grok24();
  if (!b) return `<section class="use24"><p class="mut">아직 사용량 스냅샷이 없어요. 다음 자동 수집 때 채워져요.</p>${form24(g)}</section>`;
  const svcs = [b, g], W = b.W, ti = W.keys.indexOf(W.today), today = b.days[W.today] || 0;
  const tbl = W.keys.map(k => { const L = dlab24(k), fut = k > W.today, cum = W.keys.filter(x => x <= k).reduce((a, x) => a + (b.days[x] || 0), 0);
    return `<tr class="${k === W.today ? "on" : ""}${fut ? " fut" : ""}"><th>${L.dow} <span>${L.md}</span>${k === W.keys[0] ? `<em>${new Date(W.start).getHours()}:${String(new Date(W.start).getMinutes()).padStart(2, "0")}~</em>` : k === W.keys[W.keys.length - 1] ? `<em>~${new Date(W.reset).getHours()}:${String(new Date(W.reset).getMinutes()).padStart(2, "0")}</em>` : ""}</th><td class="s0">${fut ? "" : pct24(b.days[k] || 0, 1)}</td><td class="cm">${fut ? "" : pct24(cum, 1)}</td><td class="s1">${g.days[k] == null ? (fut ? "" : "—") : pct24(g.days[k], 1)}</td></tr>`; }).join("");
  return `<section class="use24">
    <div class="uhero24">${ring24(b.used)}<div class="uhn24"><span class="uhp24">${pct24(b.used, 1)}</span><span class="uhl24">그록봇 주간 한도 사용</span></div>
      <div class="uhs24"><div><span>지금까지</span><b>${pct24(b.used, 1)}</b></div><div><span>남은 한도</span><b class="ok">${pct24(100 - b.used, 1)}</b></div><div><span>오늘 (${ti + 1}일째)</span><b>${pct24(today, 1)}</b></div><div><span>리셋까지</span><b>${left24(W)}</b></div></div>
      <p class="uhr24">${ic21("clock", 12)} ${resetLab24(W)} 리셋 · 주간은 금 ${new Date(W.start).getHours()}:${String(new Date(W.start).getMinutes()).padStart(2, "0")} → 다음 금 같은 시각</p></div>
    <div class="sv24w">${svc24(b, 0)}${svc24(g, 1)}</div>
    <section class="uc24"><div class="sh21"><p class="ey">일별 사용량 · 주간 한도 대비 %</p><span class="lg24"><i class="s0"></i>그록봇 <i class="s1"></i>그록</span></div>${chart24(svcs, W)}
      <table class="tb24"><thead><tr><th>날짜</th><th class="s0">그록봇</th><th class="cm">누적</th><th class="s1">그록</th></tr></thead><tbody>${tbl}</tbody></table>
      <p class="src24">그록봇 일별 % = 보고서의 그날 비중 × 이번 주 사용률(자동). 보고서의 날짜는 UTC 기준이라 밤 6시(CT) 이후 사용은 다음 날로 잡힐 수 있어요.${b.chk ? ` 스냅샷 ${b.chk.snaps}개 차이 합 ${pct24(b.chk.deltaSum, 1)}로 교차 확인.` : ""}</p></section>
    ${b.last7 ? `<section class="uc24"><div class="sh21"><p class="ey">최근 7일 · 그록봇 사용 비중</p><span class="tg24 auto">자동</span></div><div class="l724">${Object.entries(b.last7).map(([k, v]) => { const L = dlab24(k); return `<div><i style="height:${Math.max(6, v / Math.max(...Object.values(b.last7)) * 100)}%"></i><b>${Math.round(v)}%</b><span>${L.dow}</span></div>`; }).join("")}</div><p class="src24">지난 주 한도 사용률은 보고서에 없어 비중만 보여요 (가장 많이 쓴 날 ${(() => { const e = Object.entries(b.last7).sort((x, y) => y[1] - x[1])[0]; const L = dlab24(e[0]); return `${L.dow} ${L.md} · ${Math.round(e[1])}%`; })()}).</p></section>` : ""}
    ${form24(g)}
  </section>`;
};
try { TITLE.usage24 = "AI 사용량 · 그록 · 그록봇"; } catch (e) {}

function form24(g) {
  const m = _gman24 || {}, W = g.W, open = _gform24 || g.empty;
  return `<section class="uc24 gm24" id="gm24"><div class="sh21"><p class="ey">그록 사용량 · 수동 입력</p><span class="tg24 man">수동 입력</span></div>
    <p class="mut">grok.com은 사용량 API가 없어 직접 넣어요. 이번 주 전체 % 또는 날짜별 %만 넣어도 돼요. 이 기기 안에서 암호화해서 저장해요.</p>
    ${open ? `<div class="gf24"><label class="gw24"><span>이번 주 사용률 (한도 대비 %)</span><input id="gm24w" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${m.weekPct != null && m.weekPct !== "" && !g.empty ? esc(String(m.weekPct)) : ""}" placeholder="예: 31"></label>
      <div class="gd24">${W.keys.filter(k => k <= W.today).map(k => { const L = dlab24(k); return `<label><span>${L.dow} ${L.md}</span><input data-k="${k}" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${g.days[k] != null ? esc(String(g.days[k])) : ""}" placeholder="%"></label>`; }).join("")}</div>
      <div class="gb24"><button class="pill on22" data-act="gman24save">${ic21("check", 14)} 저장</button>${_gman24 ? `<button class="pill" data-act="gman24del">삭제</button>` : ""}${!g.empty ? `<button class="pill" data-act="gman24open">닫기</button>` : ""}</div></div>`
      : `<button class="pill" data-act="gman24open">${ic21("edit", 14)} 그록 사용량 수정</button>`}
  </section>`;
}
ACT.gman24open = () => { _gform24 = !_gform24; render(); setTimeout(() => { const f = $("gm24"); if (f && _gform24) f.scrollIntoView({ block: "center", behavior: "smooth" }); }, 80); };
ACT.gman24save = async () => {
  const g = grok24(), w = ($("gm24w") || {}).value, days = {};
  document.querySelectorAll("#gm24 .gd24 input").forEach(i => { if (i.value !== "") days[i.dataset.k] = Math.max(0, Math.min(100, +i.value)); });
  const wk = w === "" || w == null ? null : Math.max(0, Math.min(100, +w));
  if (wk == null && !Object.keys(days).length) return T("주간 % 또는 날짜별 %를 하나 이상 넣어 주세요");
  const rec = { id: "grokman24", weekPct: wk, days, resetAt: new Date(g.W.reset).toISOString(), wkStart: g.W.start, ts: new Date().toISOString() };
  try { await put22("grokman24", rec); _gman24 = rec; _gmanLoaded24 = true; _gform24 = false; T("그록 사용량을 저장했어요 (기기 안 암호화)"); render(); }
  catch (e) { T(String(e.message || e)); }
};
ACT.gman24del = async () => {
  if (!confirm("이 기기에 저장한 그록 사용량 입력을 지울까요?")) return;
  await del22("grokman24"); _gman24 = null; _gform24 = false; T("그록 수동 입력을 지웠어요"); render();
};

/* ---------- 6. 런처 · 비서 ---------- */
if (typeof palItems === "function") { const _p24 = palItems; palItems = function () { const it = _p24(); it.unshift({ l: "AI 사용량 · 그록 · 그록봇 한도", s: "usage24", go: "usage24" }); return it; }; }
if (typeof ask21 === "function") {
  const _ask21_v24 = ask21;
  ask21 = function (q) {
    try {
      if (/사용량|한도|쿼터|리셋|usage/i.test(String(q || "")) && /그록|grok|봇|ai/i.test(String(q || "")) && !/^[@/]/.test(String(q || "").trim())) {
        const b = bot24(), g = grok24();
        if (b) { const p = pace24(b); return { a: `그록봇은 이번 주 한도의 ${pct24(b.used, 1)}를 썼고 ${pct24(100 - b.used, 1)} 남았어요. 리셋까지 ${left24(b.W)} (${resetLab24(b.W)}).${p && p.proj != null ? ` 이 속도면 리셋 전 약 ${pct24(p.proj)} 예상 (추정).` : ""}${g.used != null ? `\n그록(수동 입력)은 ${pct24(g.used, 1)} 사용.` : "\n그록은 아직 수동 입력이 없어요."}`, src: ["계정 사용량 보고서 (자동)", "그록 수동 입력"], sug: ["사용량 자세히", "오늘 뭐부터 하면 돼?"] }; }
      }
    } catch (e) {}
    return _ask21_v24.apply(this, arguments);
  };
}
try { verBadge21(); } catch (e) {}
