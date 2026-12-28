# OkinawaProject

직접 다녀오고 숫자로 검증한 오키나와 — 소형 부동산 · 골프 · 자유여행.

- 사이트: <https://xcharlespark.github.io/OkinawaProject/>
- 저장소: <https://github.com/xCharlesPark/OkinawaProject>
- 정적 HTML/CSS/JS · 빌드 없음 · GitHub Pages(`main` 브랜치 `/` 루트) 바로 배포 가능

---

## 1. 페이지 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 홈. 히어로(모바일 3버튼: 여행 견적 뽑기 · 수익률 계산 · 실전 후기), 주요 기능 카드 4개, 원칙 스트립, 사진 미리보기, 관심 알림 CTA |
| `property.html` | 일본 소형 부동산 실수익률 계산기 + 나하 vs 우루마 비교 카드 + 비거주자 세금 체크리스트(접이식 아코디언) |
| `trip.html` | 오키나와 여행 견적 시뮬레이터 + 4박 5일 직항 항공 참고가 + 골프 현장 메모 + 파크골프 현장 메모(이용료 약 5,000원 · 채 대여·공 합계 ¥100) + 테마 일정 4코스(골프·파크골프 별도 코스) + **가고 싶은 곳 체크리스트**(localStorage) + 제휴 링크 자리 |
| `contact.html` | 임장·테마 여행 관심 알림 등록 안내 + 구글 폼/이메일 연결 자리 + 사업·협업 문의 |
| `blog/index.html` | 블로그 허브. 주제 필터(전체 · 골프 · 파크골프 · 로컬 맛집 · 온천·숙소 · 병원 방문 기록 · 부동산·세금) |
| `blog/okinawa-golf-taiyo.html` | 골프 — TAIYO Golf Club & Steakhouse(미군 운영·회원 예약제) 방문기와 영업시간표, 사진 7장 |
| `blog/okinawa-parkgolf-yuntanza.html` | 파크골프 — 윤탄자 파크골프장 18홀 PAR 66(849m) 코스 규격·매점 가격표·이용료, 사진 8장 |
| `blog/okinawa-golf-parkgolf.html` | 옛 통합 글 주소 → `blog/index.html`로 자동 이동(리다이렉트, `noindex`) |
| `blog/okinawa-food-spots.html` | 名代蕎麦処 美濃作(미노사쿠) 월도 소바 + THE GARLIC SHRIMP OKINAWA 갈릭쉬림프·메뉴 가격 |
| `blog/okinawa-onsen-stay.html` | 天然温泉アロマ(알칼리수 온천, 입장료 방문 당시 기준 약 ¥1,400) + EM 타마기 목장 병우유 + 메가 돈키호테·국제거리 동선 + 프라이빗 비치 민박집 |
| `blog/okinawa-clinic-visit-log.html` | 여행 중 현지 병원에서 상담받고 처방전을 받아온 개인 경험 메모(기관명·위치·약품·용량·금액·절차 미기재) |
| `blog/okinawa-property-tax-basics.html` | 비거주자 세금 기초 정리 글 |
| `blog/2026-12-okinawa-first-trip.html` | 옛 단일 글 주소 → `blog/index.html`로 자동 이동(리다이렉트, `noindex`) |
| `css/style.css` | 전체 스타일(오션 네이비 `#0f2940`, 샌드 `#faf9f6`, 틸 `#0e7c7b`, 코럴 `#e0715b`) |
| `js/calculators.js` | 실수익률 계산기 · 여행 견적 시뮬레이터 · 가고 싶은 곳 체크리스트 (외부 라이브러리 없음) |
| `images/` | 2026년 12월 오키나와 여행 사진 31장(웹용 리사이즈, EXIF/GPS 제거) |
| `.nojekyll` | GitHub Pages에서 Jekyll 처리 없이 그대로 서빙 |

공통 UI: 데스크톱 상단 내비게이션 + **모바일(≤768px) 하단 고정 5탭 바**(홈 · 부동산 · 여행 · 후기 · 신청), 사진 갤러리는 **가로 스와이프(scroll-snap) 캐러셀**, 긴 체크리스트는 `<details>` 아코디언.

---

## 2. 사용자가 나중에 채울 자리 (Placeholder)

모두 "연결 예정 / 준비 중"으로 표시해 두었습니다. 검색해서 바꾸면 됩니다.

| 위치 | 표시 | 바꿀 내용 |
|---|---|---|
| `trip.html` `#affiliate` | `data-placeholder="affiliate-flight"` | 항공권 제휴 링크 |
| `trip.html` `#affiliate` | `data-placeholder="affiliate-hotel"` | 숙소·호텔 제휴 링크 |
| `trip.html` `#affiliate` | `data-placeholder="affiliate-car"` | 렌터카 제휴 링크 |
| `trip.html` `#affiliate` | `data-placeholder="affiliate-esim"` | eSIM·로밍 제휴 링크 |
| `contact.html` `#form` | `data-placeholder="google-form"` · `PLACEHOLDER_GOOGLE_FORM_URL` | 구글 폼 링크 |
| `contact.html` `#partner` | `data-placeholder="contact-email"` · `PLACEHOLDER_EMAIL` | 사업·협업 문의 이메일 |

제휴 링크를 연결할 때는 아래처럼 `span`을 `a`로 바꾸고 `is-live` 클래스를 붙입니다(광고·제휴 사실은 같은 카드 안에 명시).

```html
<a class="aff-btn is-live" href="https://실제-제휴-URL" target="_blank" rel="nofollow sponsored noopener">항공권 최저가 보기</a>
```

폼/이메일:

```html
<a class="aff-btn is-live" href="https://forms.gle/실제폼ID" target="_blank" rel="noopener">관심 알림 등록하기</a>
<a class="aff-btn is-live" href="mailto:실제@이메일">제휴 문의 메일 보내기</a>
```

---

## 3. 새 글 추가하는 법

1. `blog/` 안에 기존 글 하나를 복사해 파일 이름을 바꿉니다(예: `blog/okinawa-new-post.html`).
2. `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<h1 class="article-title">`, 본문, 하단 "이 코스로 이어가기"의 링크를 고칩니다.
3. `blog/index.html`의 `#postList`에 카드(`<a class="card post-card" ... data-category="...">`)를 추가하고, 카테고리 필터에 맞는 `data-category`를 넣습니다.
   - 현재 카테고리: `golf`, `parkgolf`, `food`, `stay`, `clinic`, `property`
4. 사진은 `images/`에 넣고, 긴 변 기준 1200px·JPEG 품질 82 정도로 줄이고 EXIF/GPS를 제거합니다.
5. 링크는 반드시 상대경로(`../index.html`, `../trip.html` 등)로 확인합니다.

---

## 4. 계산기 동작 메모

- **실수익률 계산기(`property.html`)**
  - 입력: 매입가(만 엔), 월세(만 엔), 월 관리비·수선적립금(엔), 고정자산세·도시계획세(엔/년), 임대관리 수수료(%), 세리사·기타 비용(엔/년), 엔→원 환율(원/100엔, 기본 900), 취득 부대비용률(%).
  - 출력: 표면 수익률, 관리비 차감 수익률, 추정 실수익률(세전·취득비용 포함), 월/연 원화 환산 순수입, 상세 내역.
  - 기본값 = 나하 580만 엔 시뮬레이션 프리셋. 입력값은 브라우저 `localStorage`(`op:property:*`)에만 저장됩니다.
- **여행 견적 시뮬레이터(`trip.html`)**
  - 입력: 인원(1~8), 박수(2~7), 1인 항공권, 숙소 1박당(전체 기준 · 선택 안 함 0원), 렌터카 1일당(선택 안 함 0원), 유류·톨비 추정 토글, 식비 1인 1일 토글, 골프 라운딩 횟수·1인 1회 비용.
  - 출력: 총액, 1인당 예상 비용, 항목별 분해(렌터카 기간 = 박수+1일). `localStorage`(`op:trip:*`).
- **가고 싶은 곳 체크리스트(`trip.html#wishlist`)** — 8곳 체크박스, 선택 개수 표시, `localStorage`(`op:wish:*`), 관심 알림 등록(`contact.html`)으로 연결.

---

## 5. 법적·운영 체크리스트 (사이트 문구 유지)

- [x] 여행업 등록 전: **패키지 여행 상품의 판매·결제·참가 모집 문구 없음** — "관심 알림 등록 / 자유여행 정보"로만 안내.
- [x] 전문의약품: 판매·알선·구매 대행·복용 권유 문구 없음. 블로그 상단에 개인 기록·비판매·비알선·의료진 상담 안내문 상시 표시.
- [x] 개인정보: 예약 번호·카드 끝자리·추천 코드·환자 정보·개인 이름·연락처를 사이트에 넣지 않음.
- [x] 제휴 링크: 아직 없음. 연결 시 `rel="nofollow sponsored"`와 "광고·제휴" 표기.
- [x] 확인되지 않은 주소(580만 엔 매물)·민박집 이름·주소·요금·영업시간 임의 생성 금지.
- [ ] 여행업 등록 완료 후: 판매·모집 문구로 전환할 때 이 체크리스트와 `contact.html` 안내문을 다시 검토.

---

## 6. 사진 출처·처리

- 모두 2026년 12월 오키나와 여행 중 본인이 촬영한 사진입니다.
- 가로 최대 1200px, JPEG quality 82로 리사이즈했고 **EXIF/GPS 메타데이터는 제거**했습니다.
- 미노사쿠 얼굴 포함 사진 2장(`minosaku-toast.jpg`, `minosaku-front-photo.jpg`)은 사용자 확인("괜찮아") 후 포함했습니다. 캡션·alt에는 인물 이름을 적지 않았습니다.
- 영상 `.mp4`, 중복 컷, 전단지 등은 의도적으로 제외했습니다.
- 사진 목록(31장):
  - 미노사쿠 6: `minosaku-exterior`, `minosaku-shisa`, `minosaku-interior-art`, `minosaku-getto-soba`, `minosaku-toast`, `minosaku-front-photo`
  - 아로마 온천·우유 2: `aroma-onsen`, `em-tamagi-milk`
  - 윤탄자 파크골프 8: `yuntanza-exterior`, `yuntanza-course-map`, `yuntanza-course-palms`, `yuntanza-green`, `yuntanza-tee-shot`, `yuntanza-selfie`, `yuntanza-balls`, `yuntanza-clubs`
  - 갈릭쉬림프 4: `garlic-shrimp-table`, `garlic-shrimp-spicy`, `garlic-shrimp-classic`, `garlic-shrimp-menu`
  - 프라이빗 비치 민박 4: `guesthouse-private-beach`, `guesthouse-sign`, `guesthouse-exterior`, `guesthouse-veranda`
  - 타이요 골프 7: `taiyo-clubhouse`, `taiyo-carts-parked`, `taiyo-course-map`, `taiyo-course-rain`, `taiyo-steakhouse`, `taiyo-hours`, `taiyo-visit-pose` (※ `taiyo-steakhouse.jpg`는 매장이 아니라 클럽하우스 내부의 그림·기념 명판 사진, `taiyo-visit-pose.jpg`는 클럽하우스 앞 기념 사진)
