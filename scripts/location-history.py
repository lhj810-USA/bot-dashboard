#!/usr/bin/env python3
"""v22 위치 히스토리 (신뢰 영역 전용).

입력 (모두 secrets/, 평문은 절대 저장소에 올리지 않음):
  photos-meta.json  사진 EXIF GPS + 촬영 시각  (정확, src=photo)
  tx-full.json      카드·은행 가맹점명 → 지오코딩 (추정, src=card)
  geocode-cache.json  Nominatim 결과 캐시 (가맹점명/좌표만 전송, 금액·신원 정보 전송 안 함, ≤1 req/s)
출력: secrets/location-history.json (mode 600) → build-payload.py 가 payload 'locHist' 로 암호화.
집계(장소·도시·여행·월별 랩)는 앱이 기기에서 Google 타임라인 가져오기·현재 위치 기록과 합쳐 다시 계산하고,
여기서는 루틴/AI 인사이트용 요약(stats·insights)도 함께 만든다.

옵션: --max-new N  (이번 실행에서 새로 지오코딩할 최대 건수, 기본 40) · --no-net (캐시만 사용)
"""
import json, os, sys, time, math, re, datetime as dt, urllib.request, urllib.parse, collections

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.environ.get("JARVIS_SECRETS", "/workspace/bot-dashboard-secrets")
OUT = os.path.join(S, "location-history.json")
CACHE = os.path.join(S, "geocode-cache.json")
UA = "JARVIS-personal-dashboard/1.0 (lhj810-USA@users.noreply.github.com)"
HOME = {"label": "Cedar Park TX 78613", "lat": 30.5052, "lon": -97.8203, "cc": "US", "st": "TX", "city": "Cedar Park"}
KR_HOME = {"label": "용인 생활권", "lat": 37.30, "lon": 127.09, "cc": "KR", "st": "경기", "city": "용인"}
METRO = (30.10, -98.15, 30.80, -97.40)   # Austin 광역 viewbox (S, W, N, E)

def J(n, d=None):
    try: return json.load(open(os.path.join(S, n)))
    except Exception: return d

def hav(a, b, c, d):
    R = 6371.0; p1, p2 = math.radians(a), math.radians(c); dp = p2 - p1; dl = math.radians(d - b)
    x = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(x))

# ---- 가맹점 분류 ----
SKIP_PRIMARY = {"TRANSFER_OUT", "TRANSFER_IN", "LOAN_PAYMENTS", "RENT_AND_UTILITIES", "BANK_FEES", "INCOME"}
ONLINE = re.compile(r"^(amazon|youtube|lemonade|tesla|at&t|google|apple|netflix|spotify|uber|lyft|metropolis|honk|treering|act$|southwest|act |wca |educational products|excel tire|chargepoint|supercharger|zelle|mobile banking|online scheduled|bkofamerica|instacart|doordash|paypal|openai|x corp)", re.I)
# 이름에 도시가 들어 있거나 지오코더가 못 찾는 가맹점 (도시 중심 = 추정). 개인 가맹점명이라 secrets/ 에만 둔다.
OVERRIDE = {k: (tuple(v) if v else None) for k, v in (J("geo-overrides.json", {}) or {}).items()}
CITY_WORDS = [  # 가맹점명 속 도시 단어 → 도시 중심 (추정)
    (r"round rock|roround", 30.5083, -97.6789, "Round Rock"), (r"cedar park", 30.5052, -97.8203, "Cedar Park"),
    (r"leander", 30.5788, -97.8531, "Leander"), (r"georgetown", 30.6333, -97.6780, "Georgetown"),
    (r"waco", 31.5493, -97.1467, "Waco"), (r"san antonio", 29.4241, -98.4936, "San Antonio"),
    (r"fredericksburg", 30.2752, -98.8720, "Fredericksburg"), (r"johnson city", 30.2768, -98.4119, "Johnson City"),
    (r"dallas", 32.7767, -96.7970, "Dallas"), (r"houston", 29.7604, -95.3698, "Houston"), (r"austin", 30.2672, -97.7431, "Austin"),
]

POI = {"theme_park", "attraction", "museum", "zoo", "aquarium", "water_park", "national_park", "cave_entrance", "viewpoint", "park", "nature_reserve"}
EN_CITY = {"오스틴": "Austin", "라운드락": "Round Rock", "샌안토니오": "San Antonio", "포트워스": "Fort Worth", "휴스턴": "Houston", "더우들랜즈": "The Woodlands",
           "캐럴턴": "Carrollton", "댈러스": "Dallas", "러레이도": "Laredo", "프리스코": "Frisco", "리처드슨": "Richardson", "그랜드프레리": "Grand Prairie",
           "엘파소": "El Paso", "웨이코": "Waco", "앨런": "Allen", "플레이노": "Plano", "조지타운": "Georgetown", "시더파크": "Cedar Park", "리앤더": "Leander"}
ST_ABBR = {"뉴멕시코": "NM", "텍사스": "TX", "New Mexico": "NM", "Texas": "TX"}
def clean_city(c, cc):
    if not c: return None
    c = EN_CITY.get(c, c)
    return re.sub(r"(특별자치시|특별시|광역시|시)$", "", c) if cc == "KR" and len(c) > 2 else c

def cat_of(x):
    p, d, n = x.get("primary", ""), x.get("detailed", ""), x.get("name", "")
    if p == "FOOD_AND_DRINK":
        if "COFFEE" in d or re.search(r"coffee|cafe|caf\b|roast|bagel|donut|bakery|baguette|tous les jours|85 degrees", n, re.I): return "coffee"
        if "GROCER" in d or re.search(r"h mart|h-e-b|trader joe|whole foods|central market|han yang|market", n, re.I): return "grocery"
        return "food"
    if p in ("GENERAL_MERCHANDISE", "HOME_IMPROVEMENT"): return "shop"
    if p == "PERSONAL_CARE": return "food" if re.search(r"barbecue|bbq", n, re.I) else "care"
    if p == "ENTERTAINMENT": return "outing"
    if p == "TRAVEL": return "travel"
    if p == "TRANSPORTATION": return "car"
    if p == "MEDICAL" or re.search(r"baylor|quest diag|urgent care", n, re.I): return "health"
    if p == "GENERAL_SERVICES" and re.search(r"car wash|carmax", n, re.I): return "car"
    if re.search(r"fedex|ups store|usps|post office", n, re.I): return "errand"
    if p == "GOVERNMENT_AND_NON_PROFIT": return "outing"
    return None

def norm_name(n):
    n = re.sub(r"\s+#?\d{3,}.*$", "", n).strip()
    return n

class Geo:
    def __init__(self, net, max_new):
        self.c = J("geocode-cache.json", {}) or {}
        self.net, self.left, self.last, self.dirty = net, max_new, 0.0, False
    def _get(self, url):
        wait = 1.15 - (time.time() - self.last)
        if wait > 0: time.sleep(wait)
        self.last = time.time()
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ko,en"})
        with urllib.request.urlopen(req, timeout=15) as r: return json.loads(r.read().decode())
    def search(self, q, bounded):
        k = ("B|" if bounded else "T|") + q
        if k in self.c: return self.c[k]
        if not self.net or self.left <= 0: return "pending"
        self.left -= 1
        par = {"q": q, "format": "jsonv2", "limit": 1, "addressdetails": 1, "countrycodes": "us"}
        if bounded: par.update(viewbox=f"{METRO[1]},{METRO[2]},{METRO[3]},{METRO[0]}", bounded=1)
        try: res = self._get("https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(par))
        except Exception as e:
            print("geocode err", e, file=sys.stderr); return "pending"
        v = None
        if res:
            r = res[0]; a = r.get("address", {})
            v = {"lat": round(float(r["lat"]), 4), "lon": round(float(r["lon"]), 4), "city": a.get("city") or a.get("town") or a.get("village") or a.get("county"),
                 "st": (a.get("ISO3166-2-lvl4") or "US-?").split("-")[-1], "cc": (a.get("country_code") or "us").upper(), "osm": r.get("type")}
        self.c[k] = v; self.dirty = True
        return v
    def reverse(self, lat, lon):
        k = f"R|{lat:.3f},{lon:.3f}"
        if k in self.c: return self.c[k]
        if not self.net or self.left <= 0: return None
        self.left -= 1
        try: r = self._get(f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&addressdetails=1&lat={lat:.3f}&lon={lon:.3f}")
        except Exception as e:
            print("reverse err", e, file=sys.stderr); return None
        a = r.get("address", {}) if isinstance(r, dict) else {}
        v = {"name": a.get("tourism") or a.get("leisure") or a.get("suburb") or a.get("quarter") or a.get("neighbourhood") or a.get("city_district") or a.get("town") or a.get("city"),
             "city": a.get("city") or a.get("town") or a.get("county") or a.get("province"), "st": a.get("state") or a.get("province"), "cc": (a.get("country_code") or "").upper()}
        self.c[k] = v; self.dirty = True
        return v
    def save(self):
        if self.dirty:
            json.dump(self.c, open(CACHE, "w"), ensure_ascii=False); os.chmod(CACHE, 0o600)

def geocode_merchant(g, name):
    if name in OVERRIDE:
        o = OVERRIDE[name]
        return None if o is None else {"lat": o[0], "lon": o[1], "city": o[2], "st": o[3], "cc": o[4], "how": "city"}
    nm = norm_name(name)
    v = g.search(nm, True)                      # 1) 생활권(오스틴 광역) 안에서 먼저
    if v == "pending": return "pending"
    if v: return dict(v, how="local")
    v = g.search(nm + ", Texas", False)          # 2) 텍사스 전체
    if v == "pending": return "pending"
    if v and v.get("cc") == "US":
        strong = any(re.search(rx, name, re.I) and (city.lower() in str(v.get("city", "")).lower() or EN_CITY.get(v.get("city"), "") == city) for rx, la, lo, city in CITY_WORDS)
        return dict(v, how="city" if strong else ("poi" if v.get("osm") in POI else "texas"))
    for rx, la, lo, city in CITY_WORDS:          # 3) 이름 속 도시
        if re.search(rx, name, re.I): return {"lat": la, "lon": lo, "city": city, "st": "TX", "cc": "US", "how": "city"}
    return None

def main():
    net = "--no-net" not in sys.argv
    mx = 40
    if "--max-new" in sys.argv: mx = int(sys.argv[sys.argv.index("--max-new") + 1])
    g = Geo(net, mx)
    events = []
    # 1) 사진 GPS
    pm = J("photos-meta.json", {}) or {}
    rev_done = {}
    for it in pm.get("items", []):
        if it.get("lat") is None or it.get("lon") is None: continue
        la, lo = round(float(it["lat"]), 4), round(float(it["lon"]), 4)
        # 집 좌표 보호: 홈 2km 이내 사진은 생활권 중심으로 스냅
        if hav(la, lo, HOME["lat"], HOME["lon"]) < 2.0: la, lo = HOME["lat"], HOME["lon"]
        rk = f"{la:.3f},{lo:.3f}"
        if rk not in rev_done: rev_done[rk] = g.reverse(la, lo)
        r = rev_done[rk] or {}
        events.append({"d": it.get("date"), "t": (it.get("ts") or "")[:16] or None, "lat": la, "lon": lo, "src": "photo", "cat": "photo",
                       "name": r.get("name") or it.get("loc") or "사진 위치", "city": r.get("city") or it.get("loc"), "st": r.get("st"), "cc": r.get("cc") or ("KR" if lo > 100 else "US"),
                       "pid": it.get("id"), "est": False})
    # 2) 카드 가맹점
    tx = J("tx-full.json", []) or []
    names = collections.Counter()
    for x in tx:
        if x.get("amount", 0) >= 0 or x.get("primary") in SKIP_PRIMARY: continue
        if ONLINE.search(x.get("name", "")): continue
        if not cat_of(x): continue
        names[x["name"]] += 1
    gm, pending = {}, 0
    for nm, _ in names.most_common():           # 자주 간 곳부터 지오코딩
        v = geocode_merchant(g, nm)
        if v == "pending": pending += 1; continue
        gm[nm] = v
    for x in tx:
        v = gm.get(x.get("name"))
        if not v: continue
        events.append({"d": x["date"], "t": None, "lat": v["lat"], "lon": v["lon"], "src": "card", "cat": cat_of(x), "name": norm_name(x["name"]),
                       "city": v.get("city"), "st": v.get("st"), "cc": v.get("cc", "US"), "amt": round(-x["amount"], 2), "how": v.get("how"), "est": True})
    g.save()
    events.sort(key=lambda e: (e["d"] or "", e.get("t") or ""))
    # ---- 검증: 텍사스 전역 매칭으로 생활권 밖(60km+)에 찍힌 체인점은 같은 시기(±2일) 근처(150km) 다른 증거가 있을 때만 채택 ----
    def far(e): return hav(e["lat"], e["lon"], HOME["lat"], HOME["lon"]) > 60 and e.get("cc") == "US"
    def dd(a, b): return abs((dt.date.fromisoformat(a) - dt.date.fromisoformat(b)).days)
    keep, plans, dropped = [], [], 0
    for e in events:
        if e["src"] == "card" and e.get("cc") == "KR" and e["cat"] == "travel":
            plans.append({"d": e["d"], "name": e["name"], "city": e.get("city"), "cc": "KR", "amt": e.get("amt"), "lat": e["lat"], "lon": e["lon"], "why": "해외 숙소 결제 · 당시 텍사스 체류 → 예정 여행으로 분류 (추정)"}); continue
        if e["src"] == "card" and e.get("how") == "texas" and far(e):
            ok = any(o is not e and o["name"] != e["name"] and dd(o["d"], e["d"]) <= 2 and hav(o["lat"], o["lon"], e["lat"], e["lon"]) < 150 and o.get("how") != "local"
                     and (o.get("how") in ("city", "poi") or o["src"] == "photo" or o.get("how") == "texas") for o in events)
            if not ok: dropped += 1; continue
        keep.append(e)
    events = keep
    for e in events:
        e["city"] = clean_city(e.get("city"), e.get("cc"))
        if e.get("st") in ST_ABBR: e["st"] = ST_ABBR[e["st"]]
        if e["src"] == "photo" and e.get("cc") == "US" and str(e.get("city") or "").endswith("County") and "White Sands" in str(e.get("name") or "") + str(e.get("city")):
            e["city"] = "White Sands"
        if e["src"] == "photo" and "White Sands" in str(e.get("city")) : e["name"] = "White Sands National Park"; e["st"] = "NM"

    # ---- 요약 (루틴·AI 인사이트용; 앱은 기기에서 다시 계산) ----
    def base_of(e): return KR_HOME if e.get("cc") == "KR" else HOME
    places = {}
    for e in events:
        k = e["name"] if e["src"] == "card" else f"ph:{e['lat']:.3f},{e['lon']:.3f}"
        p = places.setdefault(k, {"name": e["name"], "lat": e["lat"], "lon": e["lon"], "cat": e["cat"], "days": set(), "city": e.get("city"), "cc": e.get("cc"), "spend": 0.0})
        p["days"].add(e["d"]); p["spend"] += e.get("amt") or 0
    plist = sorted(({**p, "n": len(p["days"]), "first": min(p["days"]), "last": max(p["days"])} for p in places.values()), key=lambda p: -p["n"])
    for p in plist: p.pop("days")
    cities = collections.Counter((e.get("city") or "?", e.get("st") or "", e.get("cc") or "") for e in events)
    states = {(e.get("cc"), e.get("st")) for e in events if e.get("st")}
    far = max(events, key=lambda e: hav(e["lat"], e["lon"], base_of(e)["lat"], base_of(e)["lon"]), default=None)
    months = collections.defaultdict(lambda: {"visits": 0, "places": set()})
    for e in events:
        m = months[e["d"][:7]]; m["visits"] += 1; m["places"].add(e["name"])
    km_total = 0.0
    byday = collections.defaultdict(list)
    for e in events: byday[e["d"]].append(e)
    for d0, es in byday.items():
        b = base_of(es[0]); pts = list({(e["lat"], e["lon"]) for e in es})
        cur, tot = (b["lat"], b["lon"]), 0.0
        while pts:
            nx = min(pts, key=lambda q: hav(cur[0], cur[1], q[0], q[1])); tot += hav(cur[0], cur[1], nx[0], nx[1]); cur = nx; pts.remove(nx)
        tot += hav(cur[0], cur[1], b["lat"], b["lon"]); km_total += tot * 1.25
    stats = {"events": len(events), "photoEvents": sum(e["src"] == "photo" for e in events), "cardEvents": sum(e["src"] == "card" for e in events),
             "merchantsGeocoded": len({e["name"] for e in events if e["src"] == "card"}), "droppedUnverified": dropped, "plans": len(plans), "merchantsTotal": len(names), "pending": pending,
             "places": len(plist), "cities": len([c for c in cities if c[0] != "?"]), "states": len(states), "countries": len({e.get("cc") for e in events if e.get("cc")}),
             "kmEst": round(km_total), "range": [events[0]["d"], events[-1]["d"]] if events else None}
    ins = []
    if plist:
        p = plist[0]; ins.append({"t": f"가장 자주 간 곳: {p['name']}", "b": f"{p['n']}일 방문 · 처음 {p['first']} · 최근 {p['last']}", "src": "카드 내역" if p['cat'] != 'photo' else "사진 GPS", "est": p['cat'] != 'photo'})
    if far:
        dkm = hav(far["lat"], far["lon"], base_of(far)["lat"], base_of(far)["lon"])
        ins.append({"t": f"가장 먼 곳: {far.get('city') or far['name']}", "b": f"{far['d']} · 생활권에서 약 {dkm:,.0f}km", "src": "사진 GPS" if far["src"] == "photo" else "카드 내역", "est": far["src"] != "photo"})
    wk = sum(1 for e in events if dt.date.fromisoformat(e["d"]).weekday() >= 5)
    if events: ins.append({"t": f"주말 방문 비중 {round(wk * 100 / len(events))}%", "b": f"전체 {len(events)}건 중 주말 {wk}건", "src": "카드·사진", "est": True})
    out = {"v": 1, "generatedAt": dt.datetime.now().astimezone().isoformat(timespec="minutes"), "home": HOME, "homeKR": KR_HOME, "events": events,
           "stats": stats, "topPlaces": plist[:12], "cities": [{"city": c[0], "st": c[1], "cc": c[2], "n": n} for c, n in cities.most_common() if c[0] != "?"],
           "plans": plans, "months": [{"ym": k, "visits": v["visits"], "places": len(v["places"])} for k, v in sorted(months.items())], "insights": ins,
           "sources": {"photo": "사진 EXIF GPS (정확)", "card": "카드 가맹점명 → OpenStreetMap 지오코딩 (추정)", "note": "캘린더 개인 일정 없음 · 위치 기록(Google 타임라인)은 앱에서 파일 가져오기"}}
    json.dump(out, open(OUT, "w"), ensure_ascii=False); os.chmod(OUT, 0o600)
    print(json.dumps(stats, ensure_ascii=False))

if __name__ == "__main__":
    main()
