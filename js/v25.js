/* v25 — 일별 차트에 누적 사용량 선 + 누적 한도(균등 페이스) 선 */
const APP_VER25 = "v25";
document.documentElement.classList.add("v25");
try { APP_VER24 = APP_VER25; APP_VER23 = APP_VER25; } catch (e) {}
verBadge21 = function () {
  const t = $("fresh");
  if (t && !$("ver21")) t.insertAdjacentHTML("afterend", `<button class="ver21" id="ver21" data-act="ver21" title="버전 · 업데이트 확인">${APP_VER25}</button>`);
  const b = $("ver21"); if (b && b.textContent !== APP_VER25) b.textContent = APP_VER25;
  const lk = $("lock");
  if (lk && !$("lockver21")) lk.insertAdjacentHTML("beforeend", `<div class="lockver21" id="lockver21">JARVIS ${APP_VER25}</div>`);
  const l2 = $("lockver21"); if (l2 && l2.textContent !== "JARVIS " + APP_VER25) l2.textContent = "JARVIS " + APP_VER25;
};

function dayEnd25(W, i) {
  if (i >= W.keys.length - 1) return W.reset;
  return new Date(W.keys[i + 1] + "T00:00:00").getTime();
}
function allow25(W, i, nowToday) {
  const t = (nowToday && W.keys[i] === W.today) ? Date.now() : dayEnd25(W, i);
  return Math.min(100, Math.max(0, (t - W.start) / (W.reset - W.start) * 100));
}
function cum25(s, k) {
  let sum = 0, any = false;
  for (const d of s.W.keys) {
    if (d > k) break;
    if (s.days[d] != null) { sum += +s.days[d]; any = true; }
    else if (d <= s.W.today) { /* 기록 없는 지난날은 0으로 이어감 */ }
  }
  return any || k <= s.W.today ? sum : null;
}
function hasDays25(s) { return s && s.W.keys.some(k => s.days[k] != null && k <= s.W.today); }
function gap25(used, allow) {
  if (used == null || allow == null) return null;
  const d = used - allow, und = d <= 0.05;
  const lab = `한도 대비 ${d > 0 ? "+" : "−"}${pct24(Math.abs(d), 1).replace("%", "")}%p`;
  return { d, und, lab };
}

chart24 = function (svcs, W) {
  const keys = W.keys, n = keys.length, w = 360, h = 228, pl = 10, pr = 30, pt = 22, pb = 36, cw = (w - pl - pr) / n;
  const y = v => pt + (h - pt - pb) * (1 - Math.max(0, Math.min(v, 100)) / 100);
  const x = i => pl + cw * i + cw / 2;
  const bot = svcs[0], grok = svcs[1], grokOn = hasDays25(grok);
  const bw = Math.min(14, (cw - 12) / (grokOn ? 2 : 1));
  let g = `<defs>
    <linearGradient id="sh25u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ADE80" stop-opacity=".22"/><stop offset="1" stop-color="#4ADE80" stop-opacity=".02"/></linearGradient>
    <linearGradient id="sh25o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBBF24" stop-opacity=".22"/><stop offset="1" stop-color="#FBBF24" stop-opacity=".02"/></linearGradient>
  </defs>`;
  [0, 25, 50, 75, 100].forEach(v => {
    g += `<line x1="${pl}" x2="${w - pr}" y1="${y(v)}" y2="${y(v)}" class="grid25"/><text x="${w - pr + 4}" y="${y(v) + 3}" class="yl25">${v}</text>`;
  });
  const gp = gap25(bot && bot.used, allow25(W, keys.indexOf(W.today), true));
  keys.forEach((k, i) => {
    const today = k === W.today, fut = k > W.today, L = dlab24(k), cx = x(i);
    if (today) g += `<rect x="${pl + cw * i + 1}" y="${pt - 8}" width="${cw - 2}" height="${h - pt - pb + 8}" rx="9" class="td24"/>`;
    (grokOn ? svcs : [bot]).forEach((s, j) => {
      if (!s) return;
      const v = s.days[k], bx = cx - ((grokOn ? 2 : 1) * bw) / 2 + j * bw + 1;
      if (v == null) { if (!fut) g += `<rect x="${bx}" y="${h - pb - 2}" width="${Math.max(2, bw - 2)}" height="2" rx="1" class="b24 nil"/>`; return; }
      const hh = Math.max(v > 0 ? 3 : 2, (h - pt - pb) * Math.min(100, v) / 100);
      g += `<rect x="${bx}" y="${h - pb - hh}" width="${Math.max(2, bw - 2)}" height="${hh}" rx="${Math.min(4, (bw - 2) / 2)}" class="b24 s${j}"><title>${esc(s.name)} 하루 ${pct24(v, 1)}</title></rect>`;
      if (v > 0) g += `<text x="${bx + (bw - 2) / 2}" y="${h - pb - hh - 4}" class="v24 s${j}">${pct24(v, v < 10)}</text>`;
    });
    g += `<text x="${cx}" y="${h - pb + 15}" class="dl24${today ? " on" : ""}">${L.dow}</text><text x="${cx}" y="${h - pb + 28}" class="dm24">${L.md}</text>`;
  });
  // 누적 한도: 주 시작 0% → 각 날 끝(오늘은 지금) → 리셋 100%. 미래는 점선
  const aNow = [], aFut = [];
  aNow.push([pl, y(0)]);
  keys.forEach((k, i) => {
    const ptA = [x(i), y(allow25(W, i, true))];
    if (k <= W.today) aNow.push(ptA); else aFut.push(ptA);
  });
  if (aFut.length) aFut.unshift(aNow[aNow.length - 1]);
  const toP = pts => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const lineSvc = s => {
    const pts = [];
    keys.forEach((k, i) => { if (k <= W.today) { const c = cum25(s, k); if (c != null) pts.push([x(i), y(c)]); } });
    return pts;
  };
  const uBot = lineSvc(bot);
  // 페이스 대비 영역 (그록봇): 누적 사용 ↔ 누적 한도, 오늘까지
  if (uBot.length && aNow.length > 1) {
    const aCut = aNow.slice(1);
    const poly = uBot.concat(aCut.slice().reverse());
    g += `<polygon class="sh25" fill="url(#${gp && !gp.und ? "sh25o" : "sh25u"})" points="${poly.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}"/>`;
  }
  g += `<path class="al25" d="${toP(aNow)}"/>`;
  if (aFut.length > 1) g += `<path class="al25 al25f" d="${toP(aFut)}"/>`;
  if (uBot.length) {
    g += `<path class="cu25 s0" d="${toP(uBot)}"/>`;
    uBot.forEach((p, i) => g += `<circle class="cu25d s0${keys[i] === W.today ? " on" : ""}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${keys[i] === W.today ? 3.6 : 2.4}"/>`);
  }
  if (grokOn) {
    const uG = lineSvc(grok);
    if (uG.length) {
      g += `<path class="cu25 s1" d="${toP(uG)}"/>`;
      uG.forEach((p, i) => g += `<circle class="cu25d s1${keys.filter(k => k <= W.today)[i] === W.today ? " on" : ""}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4"/>`);
    }
  }
  // 오늘 대비 라벨: 점 오른쪽, 차트 상단과 안 겹치게
  if (gp && keys.indexOf(W.today) >= 0) {
    const i = keys.indexOf(W.today), cx = x(i), uy = uBot[uBot.length - 1] ? uBot[uBot.length - 1][1] : y(bot.used || 0);
    const ay = y(allow25(W, i, true));
    const mid = (uy + ay) / 2;
    let ly = Math.min(Math.max(pt + 11, mid), h - pb - 16), lx = cx + 10, anchor = "start";
    if (lx > w - pr - 70) { lx = cx - 10; anchor = "end"; }
    g += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="gap25t ${gp.und ? "und" : "ovr"}" text-anchor="${anchor}">${esc(gp.lab)}</text>`;
  }
  return `<svg class="ch24 ch25" viewBox="0 0 ${w} ${h}" role="img" aria-label="하루 사용량과 누적 사용량·누적 한도 차트">${g}</svg>`;
};

function legend25(g) {
  const grokOn = hasDays25(g);
  return `<span class="lg24 lg25"><i class="s0"></i>그록봇 하루${grokOn ? ` <i class="s1"></i>그록 하루` : ""} <i class="cu"></i>누적 사용량 <i class="al"></i>누적 한도(균등 페이스)</span>`;
}
function chip25(b, W) {
  const i = W.keys.indexOf(W.today), al = allow25(W, i, true), gp = gap25(b.used, al);
  if (!gp) return "";
  const early = W.elapsed < .2;
  return `<div class="gap25 ${gp.und ? "und" : "ovr"}"><b>${esc(gp.lab)}</b><span>지금 균등 페이스 ${pct24(al, 1)} · 누적 사용 ${pct24(b.used, 1)}${gp.und ? " · 한도 안쪽" : " · 페이스를 웃돎"}${early ? " · 주 초반이라 오차 큼" : ""} (추정)</span></div>`;
}
function table25(b, g, W) {
  const grokOn = hasDays25(g);
  const rows = W.keys.map((k, i) => {
    const L = dlab24(k), fut = k > W.today, today = k === W.today;
    const cu = fut ? null : cum25(b, k), al = allow25(W, i, today), gp = (!fut && cu != null) ? gap25(cu, today ? allow25(W, i, true) : al) : null;
    const gDay = g.days[k], gCu = fut || !grokOn ? null : cum25(g, k);
    return `<tr class="${today ? "on" : ""}${fut ? " fut" : ""}"><th>${L.dow} <span>${L.md}</span>${i === 0 ? `<em>${new Date(W.start).getHours()}:${String(new Date(W.start).getMinutes()).padStart(2, "0")}~</em>` : i === W.keys.length - 1 ? `<em>~${new Date(W.reset).getHours()}:${String(new Date(W.reset).getMinutes()).padStart(2, "0")}</em>` : ""}</th>
      <td class="s0">${fut ? "" : pct24(b.days[k] || 0, 1)}</td>
      <td class="cm">${fut ? "" : pct24(cu || 0, 1)}</td>
      <td class="al">${fut ? pct24(al, 1) : pct24(today ? allow25(W, i, true) : al, 1)}</td>
      <td class="gp ${gp ? (gp.und ? "und" : "ovr") : ""}">${gp && !fut ? (gp.d > 0 ? "+" : "−") + pct24(Math.abs(gp.d), 1).replace("%", "") + "%p" : fut ? "—" : ""}</td>
      ${grokOn ? `<td class="s1">${fut ? "" : (gDay == null ? "—" : pct24(gDay, 1))}</td><td class="cm s1">${fut || gCu == null ? (fut ? "" : "—") : pct24(gCu, 1)}</td>` : ""}</tr>`;
  }).join("");
  return `<table class="tb24 tb25"><thead><tr><th>날짜</th><th class="s0">하루</th><th class="cm">누적 사용</th><th class="al">누적 한도</th><th class="gp">대비</th>${grokOn ? `<th class="s1">그록 하루</th><th class="s1">그록 누적</th>` : ""}</tr></thead><tbody>${rows}</tbody></table>`;
}

const _vusage24_v25 = V.usage24;
V.usage24 = function () {
  const h0 = _vusage24_v25.apply(this, arguments);
  const b = bot24(), g = grok24(); if (!b) return h0;
  const W = b.W;
  return h0
    .replace("일별 사용량 · 주간 한도 대비 %", "하루 사용량 · 누적 사용량 · 누적 한도")
    .replace(/<span class="lg24">[\s\S]*?<\/span>/, legend25(g) + chip25(b, W))
    .replace(/<table class="tb24">[\s\S]*?<\/table>/, table25(b, g, W))
    .replace("그록봇 일별 % = 보고서의 그날 비중 × 이번 주 사용률(자동).", "막대는 그날 사용량, 실선은 누적 사용량, 점선·회색 선은 균등 페이스 누적 한도(시간 비례, 리셋 때 100%. 첫날·마지막날은 부분 요일). 그록봇 일별 % = 보고서의 그날 비중 × 이번 주 사용률(자동).");
};

try { verBadge21(); } catch (e) {}
