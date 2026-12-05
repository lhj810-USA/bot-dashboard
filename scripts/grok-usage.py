#!/usr/bin/env python3
"""그록봇 사용량 스냅샷 기록 (신뢰 영역에서만 실행). 사용:
  grok-usage.py --used 7.4 --reset 2026-12-11T22:05:00-06:00 --shares 2026-12-05=100 [--last7 2026-11-28=11,...] [--plan "SuperGrok Heavy"]
secrets/grok-usage.json 에 스냅샷을 누적(최근 120개 유지)하고, build-payload.py 가 암호화 payload 의 grokUsage 로 넣는다."""
import json, os, sys, argparse, datetime as dt
S = "/workspace/bot-dashboard-secrets"; F = os.path.join(S, "grok-usage.json")
ap = argparse.ArgumentParser()
ap.add_argument("--used", type=float, required=True, help="이번 주 한도 대비 사용 %")
ap.add_argument("--reset", required=True, help="리셋 시각 ISO (오프셋 포함)")
ap.add_argument("--shares", default="", help="이번 주 날짜별 비중 YYYY-MM-DD=%%,... (UTC 날짜)")
ap.add_argument("--last7", default="", help="최근 7일 날짜별 비중")
ap.add_argument("--plan", default="SuperGrok Heavy")
ap.add_argument("--ts", default=None)
a = ap.parse_args()
def kv(s):
    out = {}
    for p in [x for x in s.split(",") if x.strip()]:
        k, v = p.split("="); out[k.strip()] = float(v)
    return out
try: d = json.load(open(F))
except Exception: d = {"snapshots": []}
ts = a.ts or dt.datetime.now().astimezone().isoformat(timespec="seconds")
snap = {"ts": ts, "weekUsedPct": a.used, "resetAt": a.reset, "dayShares": kv(a.shares)}
d["snapshots"] = [x for x in d.get("snapshots", []) if x.get("ts") != ts] + [snap]
d["snapshots"] = sorted(d["snapshots"], key=lambda x: x["ts"])[-120:]
d.update({"plan": a.plan, "source": "Grok Bot 계정 사용량 보고서 (자동)", "updated": ts, "resetAt": a.reset, "weekUsedPct": a.used, "dayShares": snap["dayShares"]})
if a.last7: d["last7Shares"] = kv(a.last7)
os.makedirs(S, exist_ok=True)
tmp = F + ".tmp"; json.dump(d, open(tmp, "w"), ensure_ascii=False, indent=1); os.chmod(tmp, 0o600); os.replace(tmp, F)
print(f"grok-usage: {len(d['snapshots'])} snapshots · {a.used}% · reset {a.reset}")
