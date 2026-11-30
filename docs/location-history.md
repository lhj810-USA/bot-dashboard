# v22 위치 히스토리 — 데이터 흐름 · 루틴 연동

## 소스 (모두 신뢰 영역, 평문은 secrets/ 에만)
| 소스 | 위치 정확도 | 스크립트 |
|---|---|---|
| 사진 EXIF GPS + 촬영 시각 (OneDrive/Drive/Gmail 사진 캐시) | 정확 | `collect-photos.py` → `photos-meta.json` (GPS 사진은 갤러리 상한과 무관하게 항상 보존) |
| 카드·은행 가맹점명 → OpenStreetMap Nominatim 지오코딩 | 추정 | `location-history.py` (가맹점 **이름만** 전송, 금액·신원 전송 없음, ≤1 req/s, `secrets/geocode-cache.json` 캐시) |
| 사진 좌표 → 동네 이름 (소수 3자리로 반올림 후 역지오코딩) | — | 같은 스크립트, 캐시 |
| Google 지도 타임라인 (Timeline.json · Records.json · Semantic Location History) | 정확 | **앱에서 기기 안 파싱**, IndexedDB `jarvis_v22_loc` 에 기기 키 AES-GCM 저장, 서버로 안 감 |
| ‘지금 위치 기록하기’ (선택) | 정확 | 앱, 기기에만 저장 (집 1.5km 이내는 생활권 중심으로 스냅) |

검증 규칙: 생활권(Cedar Park) 60km 밖에 찍힌 체인점 매칭은 ±2일 안에 150km 이내 다른 증거(도시명 포함 가맹점, 관광지 POI, 사진, 다른 원거리 결제)가 있을 때만 채택. 해외 숙소 결제가 텍사스 체류 중이면 ‘예정 여행’으로 분류.
홈 보호: 사진이 집 2km 이내면 Cedar Park 생활권 중심으로 스냅. 집 주소는 어디에도 저장하지 않음.

출력: `secrets/location-history.json` (600) → `build-payload.py` 가 payload `locHist` 로 암호화 → 앱이 사진·카드·타임라인·직접 기록을 합쳐 장소·도시·여행·이주·월간 랩을 기기에서 계산.

## 자동 갱신
- `publish-loop.sh` (5분): `location-history.py --max-new 15` (캐시 우선, 새 가맹점만 최대 15건 지오코딩)
- 루틴 (7AM/6PM): 아래 프롬프트 추가분 참고

## 루틴 프롬프트에 추가할 문장 (JARVIS 자동 정보·패턴 수집)
수집 단계에서 `collect-photos.py` 와 `ai-insights.py` 사이에 다음을 넣는다:

> 사진 수집 직후 `cd /workspace/bot-dashboard && python3 scripts/location-history.py --max-new 60` 을 실행해 위치 히스토리를 갱신한다 (사진 EXIF GPS + 카드 가맹점명 지오코딩; 가맹점 이름만 OpenStreetMap에 보내고 금액·개인정보는 보내지 않음; 결과는 secrets/location-history.json, 저장소에 평문 커밋 금지). 출력 JSON의 stats(events, places, cities, pending)를 확인하고, pending > 0 이면 다음 실행에서 이어서 처리되니 그대로 둔다. 새 여행(생활권 60km 밖)이나 새 도시가 생기면 ai-insights 의 agent.picks 에 ‘이동·방문’ 관련 제안 1개를 넣어도 된다 (source: locHist, 추정 표시). 앱 코드(index.html, js/, css/, sw.js, lib/)는 건드리지 않는다.
