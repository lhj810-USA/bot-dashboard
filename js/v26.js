/* v26 — 그록(grok.com) 사용량 자동 기록 · 자체 주간·누적 한도 차트 */
const APP_VER26 = "v26";
document.documentElement.classList.add("v26");
try { APP_VER25 = APP_VER26; APP_VER24 = APP_VER26; APP_VER23 = APP_VER26; } catch (e) {}
verBadge21 = function () {
  const t = $("fresh");
  if (t && !$("ver21")) t.insertAdjacentHTML("afterend", `<button class="ver21" id="ver21" data-act="ver21" title="버전 · 업데이트 확인">${APP_VER26}</button>`);
  const b = $("ver21"); if (b && b.textContent !== APP_VER26) b.textContent = APP_VER26;
  const lk = $("lock");
  if (lk && !$("lockver21")) lk.insertAdjacentHTML("beforeend", `<div class="lockver21" id="lockver21">JARVIS ${APP_VER26}</div>`);
  const l2 = $("lockver21"); if (l2 && l2.textContent !== "JARVIS " + APP_VER26) l2.textContent = "JARVIS " + APP_VER26;
};

const FRESH26 = 36 * 3600e3;
function grokPayload26() {
  const gu = (typeof D === "object" && D && D.grokUsage) || null;
  return gu && gu.grok && typeof gu.grok === "object" ? gu.grok : null;
}
function lastSnap26(block) {
  const snaps = (block && block.snapshots) || [];
  return snaps.length ? snaps[snaps.length - 1] : null;
}
function isFresh26(block) {
  const last = lastSnap26(block); if (!last) return false;
  const t = new Date(last.ts).getTime();
  return isFinite(t) && Date.now() - t < FRESH26 && Date.now() - t >= 0;
}
function deriveDays26(snaps, W) {
  const days = {}, est = {};
  W.keys.forEach(k => { days[k] = null; });
  const inW = (snaps || []).filter(s => {
    const t = new Date(s.ts).getTime();
    return t >= W.start && t <= W.reset;
  }).sort((a, b) => a.ts < b.ts ? -1 : 1);
  let prev = 0;
  inW.forEach((s, i) => {
    const k = ymd24(new Date(s.ts));
    const dlt = Math.max(0, +s.weekUsedPct - prev);
    if (k in days) { days[k] = (days[k] || 0) + dlt; if (dlt > 0) est[k] = 1; }
    prev = +s.weekUsedPct;
  });
  if (inW.length) {
    const lastK = ymd24(new Date(inW[inW.length - 1].ts));
    W.keys.forEach(k => { if (k > lastK && k <= W.today) days[k] = 0; });
  }
  return { days, est };
}

grok24 = function () {
  const auto = grokPayload26(), m = _gman24;
  const gu = (typeof D === "object" && D && D.grokUsage) || null;
  if (auto && auto.resetAt && isFresh26(auto)) {
    const W = week24(auto); if (!W) return { name: "그록", sub: "grok.com", used: null, days: {}, W: week24({ resetAt: auto.resetAt }), auto: true, empty: true };
    const last = lastSnap26(auto);
    const { days, est } = deriveDays26(auto.snapshots, W);
    return {
      name: "그록", sub: auto.plan || "grok.com · SuperGrok Heavy",
      used: last ? +last.weekUsedPct : +auto.weekUsedPct,
      days, est, W, auto: true, fresh: true, ts: last ? last.ts : auto.updated,
      via: "delta", breakdown: auto.breakdown || (last && last.breakdown) || null,
      plan: auto.plan, source: "grok.com 설정 · 사용량", credits: auto.credits
    };
  }
  const W = week24(m && m.resetAt ? m : (auto && auto.resetAt ? auto : gu)) || week24({ resetAt: new Date(Date.now() + 3 * 864e5).toISOString() });
  const days = {}; W.keys.forEach(k => days[k] = null);
  const staleAuto = auto && lastSnap26(auto);
  if (!m) return { name: "그록", sub: "grok.com · SuperGrok Heavy", used: null, days, W, auto: false, empty: true, stale: staleAuto && staleAuto.ts };
  if (m.wkStart && Math.abs(m.wkStart - W.start) > 36e5) return { name: "그록", sub: "grok.com · SuperGrok Heavy", used: null, days, W, auto: false, empty: true, stale: m.ts };
  let sum = 0, any = false; Object.entries(m.days || {}).forEach(([k, v]) => { if (k in days && v != null && v !== "") { days[k] = +v; sum += +v; any = true; } });
  const used = m.weekPct != null && m.weekPct !== "" ? +m.weekPct : (any ? sum : null);
  return { name: "그록", sub: "grok.com · SuperGrok Heavy", used, days, W, auto: false, ts: m.ts };
};

function svc26(s, i) {
  const h = svc24(s, i);
  if (!s || !s.auto) return h;
  const bd = s.breakdown && Object.keys(s.breakdown).length
    ? `<p class="bd26">구성 ${Object.entries(s.breakdown).map(([k, v]) => `${esc(k)} ${pct24(v, v < 10)}`).join(" · ")}</p>`
    : "";
  const src = s.source ? h.replace("출처: 계정 사용량 보고서", `출처: ${esc(s.source)}`) : h;
  if (!bd) return src;
  return src.replace(/<p class="src24">/, bd + `<p class="src24">`);
}

function cum26(s, k) {
  let sum = 0, any = false;
  for (const d of s.W.keys) {
    if (d > k) break;
    if (s.days[d] != null) { sum += +s.days[d]; any = true; }
  }
  return any ? sum : null;   // 첫 스냅샷 이전 날은 비워 둠 (0으로 단정하지 않음)
}
function chart26(s, i) {
  if (!s || !s.W || s.used == null) return "";
  const W = s.W, keys = W.keys, n = keys.length, w = 360, h = 228, pl = 10, pr = 30, pt = 22, pb = 36, cw = (w - pl - pr) / n;
  const y = v => pt + (h - pt - pb) * (1 - Math.max(0, Math.min(v, 100)) / 100);
  const x = j => pl + cw * j + cw / 2;
  const bw = Math.min(16, cw - 14), uid = "c26" + i;
  const gp = gap25(s.used, allow25(W, keys.indexOf(W.today), true));
  let g = `<defs>
    <linearGradient id="${uid}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ADE80" stop-opacity=".22"/><stop offset="1" stop-color="#4ADE80" stop-opacity=".02"/></linearGradient>
    <linearGradient id="${uid}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBBF24" stop-opacity=".22"/><stop offset="1" stop-color="#FBBF24" stop-opacity=".02"/></linearGradient>
  </defs>`;
  [0, 25, 50, 75, 100].forEach(v => {
    g += `<line x1="${pl}" x2="${w - pr}" y1="${y(v)}" y2="${y(v)}" class="grid25"/><text x="${w - pr + 4}" y="${y(v) + 3}" class="yl25">${v}</text>`;
  });
  keys.forEach((k, j) => {
    const today = k === W.today, fut = k > W.today, L = dlab24(k), cx = x(j), v = s.days[k], bx = cx - bw / 2;
    if (today) g += `<line x1="${cx}" x2="${cx}" y1="${pt}" y2="${h - pb}" class="tn25"/>`;
    if (v == null) { if (!fut) g += `<rect x="${bx}" y="${h - pb - 2}" width="${Math.max(2, bw)}" height="2" rx="1" class="b24 nil"/>`; }
    else {
      const hh = Math.max(v > 0 ? 3 : 2, (h - pt - pb) * Math.min(100, v) / 100);
      g += `<rect x="${bx}" y="${h - pb - hh}" width="${Math.max(2, bw)}" height="${hh}" rx="${Math.min(5, bw / 2)}" class="b24 s${i}"><title>${esc(s.name)} 하루 ${pct24(v, 1)}${s.est && s.est[k] ? " (추정)" : ""}</title></rect>`;
      if (v > 0) g += `<text x="${cx}" y="${h - pb - hh - 4}" class="v24 s${i}">${pct24(v, 1)}${s.est && s.est[k] ? " 추정" : ""}</text>`;
    }
    g += `<text x="${cx}" y="${h - pb + 15}" class="dl24${today ? " on" : ""}">${L.dow}</text><text x="${cx}" y="${h - pb + 28}" class="dm24">${L.md}</text>`;
  });
  const aNow = [[pl, y(0)]], aFut = [];
  keys.forEach((k, j) => { const p = [x(j), y(allow25(W, j, true))]; if (k <= W.today) aNow.push(p); else aFut.push(p); });
  if (aFut.length) aFut.unshift(aNow[aNow.length - 1]);
  const toP = pts => pts.map((p, n) => `${n ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const uPts = [];
  keys.forEach((k, j) => { if (k <= W.today) { const c = cum26(s, k); if (c != null) uPts.push([x(j), y(c)]); } });
  const aMatch = [];
  keys.forEach((k, j) => { if (k <= W.today && cum26(s, k) != null) aMatch.push([x(j), y(allow25(W, j, true))]); });
  if (uPts.length && aMatch.length) {
    const poly = uPts.concat(aMatch.slice().reverse());
    g += `<polygon class="sh25" fill="url(#${uid}${gp && !gp.und ? "o" : "u"})" points="${poly.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}"/>`;
  }
  g += `<path class="al25" d="${toP(aNow)}"/>`;
  if (aFut.length > 1) g += `<path class="al25 al25f" d="${toP(aFut)}"/>`;
  if (uPts.length) {
    g += `<path class="cu25 s${i}" d="${toP(uPts)}"/>`;
    uPts.forEach((p, n) => { const k = keys.filter(d => d <= W.today)[n]; g += `<circle class="cu25d s${i}${k === W.today ? " on" : ""}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${k === W.today ? 3.6 : 2.4}"/>`; });
  }
  return `<svg class="ch24 ch25 ch26" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(s.name)} 하루 사용량과 누적 사용량·누적 한도 차트">${g}</svg>`;
}
function legend26() {
  return `<span class="lg24 lg25"><span><i class="bar"></i>하루</span><span><i class="cu"></i>누적 사용량</span><span><i class="al"></i>누적 한도(균등 페이스)</span></span>`;
}
function table26(s) {
  if (!s || !s.W || s.used == null) return "";
  const W = s.W;
  const rows = W.keys.map((k, i) => {
    const L = dlab24(k), fut = k > W.today, today = k === W.today;
    const cu = fut ? null : cum26(s, k), al = allow25(W, i, true), gp = (!fut && cu != null) ? gap25(cu, today ? allow25(W, i, true) : allow25(W, i, false)) : null;
    const est = !fut && s.est && s.est[k] && (s.days[k] || 0) > 0;
    return `<tr class="${today ? "on" : ""}${fut ? " fut" : ""}"><th>${L.dow} <span>${L.md}</span>${i === 0 ? `<em>${new Date(W.start).getHours()}:${String(new Date(W.start).getMinutes()).padStart(2, "0")}~</em>` : i === W.keys.length - 1 ? `<em>~${new Date(W.reset).getHours()}:${String(new Date(W.reset).getMinutes()).padStart(2, "0")}</em>` : ""}</th>
      <td class="s${s.auto && s.name === "그록" ? "1" : "0"}">${fut ? "" : (s.days[k] == null && cu == null ? "—" : pct24(s.days[k] || 0, 1))}${est ? `<em class="est26">추정</em>` : ""}</td>
      <td class="cm">${fut || cu == null ? (fut ? "" : "—") : pct24(cu, 1)}</td>
      <td class="al">${pct24(today || !fut ? al : allow25(W, i, false), 1)}</td>
      <td class="gp ${gp ? (gp.und ? "und" : "ovr") : ""}">${gp && !fut ? (gp.d > 0 ? "+" : "−") + pct24(Math.abs(gp.d), 1).replace("%", "") + "%p" : fut ? "—" : ""}</td></tr>`;
  }).join("");
  return `<table class="tb24 tb25"><thead><tr><th>날짜</th><th>하루</th><th class="cm">누적 사용</th><th class="al">누적 한도</th><th class="gp">대비</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function block26(s, i, cap) {
  if (!s || s.used == null) return "";
  const W = s.W, cls = i ? "uc26g" : "uc26b";
  return `<section class="uc24 ${cls}"><div class="sh21"><p class="ey">${esc(s.name)} · 하루 · 누적 사용 · 누적 한도</p>${legend26()}</div>
    ${chip25(s, W)}${chart26(s, i)}${table26(s)}
    <p class="src24">${cap}</p></section>`;
}

function form26(g) {
  const m = _gman24 || {}, W = g.W, fresh = !!(g && g.fresh);
  const open = _gform24 || (!fresh && g.empty);
  const note = fresh
    ? `<p class="mut gm26n">지금 화면은 <b>grok.com 설정 · 사용량</b> 자동 기록을 쓰고 있어요. 수동 입력은 스냅샷이 없거나 36시간이 지났을 때만 쓰여요 (예비).</p>`
    : `<p class="mut gm26n">${g.stale ? "자동 기록이 오래되었거나 이번 주 것이 아니에요. " : "자동 스냅샷이 아직 없어요. "}grok.com 설정 → 사용량에서 본 숫자를 넣을 수 있어요. 이 기기 안에서 암호화해서 저장해요.</p>`;
  return `<section class="uc24 gm24" id="gm24"><div class="sh21"><p class="ey">그록 사용량 · 수동 입력${fresh ? " (예비)" : ""}</p><span class="tg24 man">수동 입력</span></div>
    ${note}
    ${open ? `<div class="gf24"><label class="gw24"><span>이번 주 사용률 (한도 대비 %)</span><input id="gm24w" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${m.weekPct != null && m.weekPct !== "" && !g.empty ? esc(String(m.weekPct)) : ""}" placeholder="예: 31"></label>
      <div class="gd24">${W.keys.filter(k => k <= W.today).map(k => { const L = dlab24(k); return `<label><span>${L.dow} ${L.md}</span><input data-k="${k}" type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${!g.fresh && g.days[k] != null ? esc(String(g.days[k])) : ""}" placeholder="%"></label>`; }).join("")}</div>
      <div class="gb24"><button class="pill on22" data-act="gman24save">${ic21("check", 14)} 저장</button>${_gman24 ? `<button class="pill" data-act="gman24del">삭제</button>` : ""}${!open || fresh || !g.empty ? `<button class="pill" data-act="gman24open">닫기</button>` : ""}</div></div>`
      : `<button class="pill" data-act="gman24open">${ic21("edit", 14)} ${fresh ? "예비 입력 열기" : "그록 사용량 수정"}</button>`}
  </section>`;
}

V.usage24 = function () {
  if (!_gmanLoaded24) loadMan24().then(() => { if (cur() === "usage24") render(); }).catch(() => {});
  const b = bot24(), g = grok24();
  if (!b) return `<section class="use24"><p class="mut">아직 사용량 스냅샷이 없어요. 다음 자동 수집 때 채워져요.</p>${form26(g)}</section>`;
  const W = b.W, ti = W.keys.indexOf(W.today), today = b.days[W.today] || 0;
  const botCap = `막대는 그날 사용량, 실선은 누적 사용량, 점선·회색 선은 균등 페이스 누적 한도(시간 비례, 리셋 때 100%. 첫날·마지막날은 부분 요일). 그록봇 일별 % = 보고서의 그날 비중 × 이번 주 사용률(자동). 보고서의 날짜는 UTC 기준이라 밤 6시(CT) 이후 사용은 다음 날로 잡힐 수 있어요.${b.chk ? ` 스냅샷 ${b.chk.snaps}개 차이 합 ${pct24(b.chk.deltaSum, 1)}로 교차 확인.` : ""}`;
  const grokCap = g.fresh
    ? `그록 주간은 ${resetLab24(g.W)} 리셋 · 그록봇과 주기가 달라요. 일별 %는 스냅샷 차이로 나눈 값이라 모두 추정이에요. 첫 스냅샷 이전 사용량은 그날 막대에 모아 표시해요.`
    : `그록 일별 %는 수동 입력이에요.`;
  const gStrip = g.used != null
    ? `<p class="ug26">${ic21("gauge", 12)} 그록 ${pct24(g.used, 1)} · 남은 한도 ${pct24(100 - g.used, 1)} · 리셋 ${resetLab24(g.W)}${g.auto ? " · 자동" : " · 수동"}</p>`
    : "";
  return `<section class="use24">
    <div class="uhero24">${ring24(b.used)}<div class="uhn24"><span class="uhp24">${pct24(b.used, 1)}</span><span class="uhl24">그록봇 주간 한도 사용</span></div>
      <div class="uhs24"><div><span>지금까지</span><b>${pct24(b.used, 1)}</b></div><div><span>남은 한도</span><b class="ok">${pct24(100 - b.used, 1)}</b></div><div><span>오늘 (${ti + 1}일째)</span><b>${pct24(today, 1)}</b></div><div><span>리셋까지</span><b>${left24(W)}</b></div></div>
      <p class="uhr24">${ic21("clock", 12)} ${resetLab24(W)} 리셋 · 주간은 금 ${new Date(W.start).getHours()}:${String(new Date(W.start).getMinutes()).padStart(2, "0")} → 다음 금 같은 시각</p>
      ${gStrip}</div>
    <div class="sv24w">${svc26(b, 0)}${svc26(g, 1)}</div>
    ${block26(b, 0, botCap)}
    ${block26(g, 1, grokCap)}
    ${b.last7 ? `<section class="uc24"><div class="sh21"><p class="ey">최근 7일 · 그록봇 사용 비중</p><span class="tg24 auto">자동</span></div><div class="l724">${Object.entries(b.last7).map(([k, v]) => { const L = dlab24(k); return `<div><i style="height:${Math.max(6, v / Math.max(...Object.values(b.last7)) * 100)}%"></i><b>${Math.round(v)}%</b><span>${L.dow}</span></div>`; }).join("")}</div><p class="src24">지난 주 한도 사용률은 보고서에 없어 비중만 보여요 (가장 많이 쓴 날 ${(() => { const e = Object.entries(b.last7).sort((x, y) => y[1] - x[1])[0]; const L = dlab24(e[0]); return `${L.dow} ${L.md} · ${Math.round(e[1])}%`; })()}).</p></section>` : ""}
    ${form26(g)}
  </section>`;
};

if (typeof ask21 === "function") {
  const _ask21_v26 = ask21;
  ask21 = function (q) {
    try {
      if (/사용량|한도|쿼터|리셋|usage/i.test(String(q || "")) && /그록|grok|봇|ai/i.test(String(q || "")) && !/^[@/]/.test(String(q || "").trim())) {
        const b = bot24(), g = grok24();
        if (b) {
          const p = pace24(b);
          const gl = g.used != null
            ? `\n그록(${g.auto ? "자동 · grok.com 설정 · 사용량" : "수동 입력"})은 ${pct24(g.used, 1)} 사용, 리셋 ${resetLab24(g.W)}.`
            : "\n그록 사용량은 아직 없어요.";
          return { a: `그록봇은 이번 주 한도의 ${pct24(b.used, 1)}를 썼고 ${pct24(100 - b.used, 1)} 남았어요. 리셋까지 ${left24(b.W)} (${resetLab24(b.W)}).${p && p.proj != null ? ` 이 속도면 리셋 전 약 ${pct24(p.proj)} 예상 (추정).` : ""}${gl}`, src: ["계정 사용량 보고서 (자동)", g.auto ? "grok.com 설정 · 사용량 (자동)" : "그록 수동 입력"], sug: ["사용량 자세히", "오늘 뭐부터 하면 돼?"] };
        }
      }
    } catch (e) {}
    return _ask21_v26.apply(this, arguments);
  };
}
try { verBadge21(); } catch (e) {}
