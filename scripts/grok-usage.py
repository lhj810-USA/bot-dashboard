#!/usr/bin/env python3
"""그록봇·그록(grok.com) 사용량 스냅샷 기록 (신뢰 영역에서만 실행).

그록봇 (계정 사용량 보고서):
  python3 scripts/grok-usage.py --used 26.5 --reset 2026-12-11T22:05:00-06:00 \\
    --shares 2026-12-05=64,2026-12-06=36 --last7 2026-11-29=1,... --plan "SuperGrok Heavy"

그록 소비자 (grok.com → 설정 → 사용량, 주간 한도는 그록봇과 리셋이 다름):
  python3 scripts/grok-usage.py --grok-used 6 --grok-reset 2026-12-10T23:11:00-06:00 \\
    --grok-breakdown "Grok Build=6" --grok-plan "SuperGrok Heavy"

둘 다 한 번에 넣어도 된다. --used / --grok-used 중 하나만 있어도 된다.
secrets/grok-usage.json 에 각각 스냅샷을 누적(최근 120개)하고, build-payload.py 가
암호화 payload 의 grokUsage 로 넣는다. 앱 코드는 건드리지 말 것.
"""
import json, os, argparse, datetime as dt
S = "/workspace/bot-dashboard-secrets"; F = os.path.join(S, "grok-usage.json")
ap = argparse.ArgumentParser()
ap.add_argument("--used", type=float, help="그록봇 이번 주 한도 대비 사용 %")
ap.add_argument("--reset", help="그록봇 리셋 시각 ISO (오프셋 포함)")
ap.add_argument("--shares", default="", help="그록봇 이번 주 날짜별 비중 YYYY-MM-DD=%%")
ap.add_argument("--last7", default="", help="그록봇 최근 7일 날짜별 비중")
ap.add_argument("--plan", default=None, help="그록봇이 포함된 플랜 이름")
ap.add_argument("--grok-used", dest="grok_used", type=float, help="그록(grok.com) 이번 주 한도 대비 사용 %")
ap.add_argument("--grok-reset", dest="grok_reset", help="그록 리셋 시각 ISO (오프셋 포함)")
ap.add_argument("--grok-breakdown", dest="grok_breakdown", default="", help="그록 구성 항목 이름=%% (예: 'Grok Build=6')")
ap.add_argument("--grok-plan", dest="grok_plan", default="SuperGrok Heavy")
ap.add_argument("--grok-credits", dest="grok_credits", default=None, help="추가 크레딧 달러 (예: 0 또는 0.00)")
ap.add_argument("--ts", default=None)
a = ap.parse_args()
if a.used is None and a.grok_used is None:
    ap.error("--used 또는 --grok-used 중 하나는 필요합니다")
if a.used is not None and not a.reset:
    ap.error("그록봇을 넣을 때는 --reset 이 필요합니다")
if a.grok_used is not None and not a.grok_reset:
    ap.error("그록을 넣을 때는 --grok-reset 이 필요합니다")

def kv(s):
    out = {}
    for p in [x for x in s.split(",") if x.strip()]:
        k, v = p.split("=", 1); out[k.strip()] = float(v)
    return out

try:
    d = json.load(open(F))
except Exception:
    d = {"snapshots": []}

ts = a.ts or dt.datetime.now().astimezone().isoformat(timespec="seconds")
msgs = []

if a.used is not None:
    snap = {"ts": ts, "weekUsedPct": a.used, "resetAt": a.reset, "dayShares": kv(a.shares)}
    d["snapshots"] = [x for x in d.get("snapshots", []) if x.get("ts") != ts] + [snap]
    d["snapshots"] = sorted(d["snapshots"], key=lambda x: x["ts"])[-120:]
    d.update({"source": "Grok Bot 계정 사용량 보고서 (자동)", "updated": ts, "resetAt": a.reset, "weekUsedPct": a.used, "dayShares": snap["dayShares"]})
    if a.plan: d["plan"] = a.plan
    elif not d.get("plan"): d["plan"] = "SuperGrok Heavy"
    if a.last7: d["last7Shares"] = kv(a.last7)
    msgs.append(f"bot {a.used}% reset {a.reset} ({len(d['snapshots'])} snaps)")

if a.grok_used is not None:
    g = d.get("grok") if isinstance(d.get("grok"), dict) else {}
    bd = kv(a.grok_breakdown)
    gsnap = {"ts": ts, "weekUsedPct": a.grok_used, "resetAt": a.grok_reset}
    if bd: gsnap["breakdown"] = bd
    snaps = [x for x in g.get("snapshots", []) if x.get("ts") != ts] + [gsnap]
    g["snapshots"] = sorted(snaps, key=lambda x: x["ts"])[-120:]
    g.update({"plan": a.grok_plan, "source": "grok.com 설정 · 사용량 (자동)", "updated": ts, "resetAt": a.grok_reset, "weekUsedPct": a.grok_used})
    if bd: g["breakdown"] = bd
    if a.grok_credits is not None:
        try: g["credits"] = float(a.grok_credits)
        except Exception: pass
    d["grok"] = g
    msgs.append(f"grok {a.grok_used}% reset {a.grok_reset} ({len(g['snapshots'])} snaps)")

os.makedirs(S, exist_ok=True)
tmp = F + ".tmp"
json.dump(d, open(tmp, "w"), ensure_ascii=False, indent=1)
os.chmod(tmp, 0o600)
os.replace(tmp, F)
print("grok-usage: " + " · ".join(msgs))
