# App Store Connect 입력값

App Store Connect의 각 칸에 그대로 붙여 넣을 수 있게 정리했어요. 글자 수 제한은 Apple 기준이에요.

## 기본 정보

| 항목 | 값 |
|---|---|
| 앱 이름 (30자) | 궤도점프: 원터치 우주 점프 |
| 부제목 (30자) | 탭 한 번으로 행성을 건너요 |
| 번들 ID | `com.oojoo.orbithop` |
| SKU | ORBITHOP001 |
| 기본 언어 | 한국어 |
| 1차 카테고리 | 게임 > 아케이드 |
| 2차 카테고리 | 게임 > 캐주얼 |
| 연령 등급 | 4+ (설문에서 모든 항목 "없음") |
| 가격 | 무료 |
| 저작권 | `2026 본인 이름` (예: 2026 Hong Gildong). App Store에 그대로 표시돼요 |

## 프로모션 텍스트 (170자, 심사 없이 언제든 수정 가능)

한 손가락이면 충분해요. 행성 궤도를 돌다가 탭 한 번으로 다음 행성까지 날아가세요. 가장자리를 스치면 PERFECT 콤보가 터집니다.

## 설명 (4,000자)

탭 한 번이면 시작하는 우주 점프 게임, 궤도점프.

행성 주위를 도는 작은 빛이 되어, 탭하는 순간 궤도를 벗어나 직선으로 날아갑니다. 다음 행성의 궤도 안으로 들어가면 착지 성공. 타이밍이 전부예요.

■ 이렇게 놀아요
• 화면 아무 곳이나 탭하면 지금 도는 방향 그대로 날아가요
• 다음 행성의 점선 궤도 안으로 들어가면 성공
• 궤도 가장자리를 스치듯 들어가면 PERFECT, 연속으로 성공하면 점수가 커져요
• 다음 행성을 건너뛰고 그 너머에 착지하면 보너스 점수
• 행성 바깥의 링이 사라지기 전에 뛰어야 해요

■ 이런 게임이에요
• 규칙은 10초면 익히고, 기록은 계속 갱신하고 싶어지는 게임
• 10행성마다 하늘과 음악이 바뀌는 10개의 우주 구역
• 올라갈수록 행성은 작아지고, 회전은 빨라지고, 행성이 좌우로 움직이기 시작해요
• Game Center 랭킹으로 친구와 전 세계 플레이어와 점수 경쟁
• 점수에 따라 열리는 다섯 가지 꼬리 색상
• 콤보마다 높아지는 효과음, 잔잔한 배경 음악, 손끝에 전해지는 진동
• 눈이 편한 색감, 화면 효과를 줄이는 설정
• 인터넷 연결 없이 플레이할 수 있어요
• 광고 없음, 회원가입 없음, 개인정보 수집 없음

오늘의 최고 기록은 몇 점인가요?

## 키워드 (100자, 쉼표로 구분, 띄어쓰기 없이)

우주,행성,점프,원터치,하이퍼캐주얼,캐주얼,아케이드,타이밍,궤도,중독성,킬링타임,무료게임,오프라인,한손,탭

## URL

| 항목 | 값 |
|---|---|
| 지원 URL (필수) | https://joo-ooh.github.io/orbit-hop/support/ |
| 개인정보처리방침 URL (필수) | https://joo-ooh.github.io/orbit-hop/privacy/ |
| 마케팅 URL (선택) | https://joo-ooh.github.io/orbit-hop/ (웹에서 바로 플레이) |

## 앱 개인정보 보호 (App Privacy)

"데이터를 수집하지 않음"을 선택하세요. 게임은 기록과 설정을 기기 안에만 저장해요. Game Center 점수는 Apple의 Game Center로 바로 가고, 개발자 서버는 없어요. 제출 화면에서 Apple 안내를 한 번 확인하세요. 광고나 분석 SDK를 나중에 넣으면 이 답을 바꿔야 해요.

## 스크린샷

App Store Connect의 iPhone 칸은 **"Dynamic Island 지원 iPhone (중형 디스플레이)"**를 고르고, 아래 폴더의 PNG 다섯 장(메뉴, PERFECT, 건너뛰기 보너스, 구역, 게임 방법)을 순서대로 올리세요. 크기는 1206×2622이에요.

| 언어 | 폴더 |
|---|---|
| 한국어 | `store/screenshots/6.3/` |
| 영어(미국) | `store/screenshots/en/6.3/` |

- 폴더 안의 `preview.png`는 미리보기용이라 올리지 마세요.
- 6.9인치(1320×2868) 칸이 따로 보이면 `store/screenshots/`와 `store/screenshots/en/` 바로 아래 파일을 쓰면 돼요.
- iPhone 전용 앱이라 iPad, Apple Watch 칸은 비워 두세요.

## 헤더 및 검색 결과 이미지 (선택)

App Store 상품 페이지 위쪽과 검색 결과에 나오는 큰 그림이에요. 글자가 없어서 한국어/영어 페이지에 같은 파일을 쓰면 돼요. 다시 만들려면 `npm run store-art`.

| 칸 | 파일 |
|---|---|
| 헤더 | `store/app-store-art/header-3840x1646.png` |
| 검색 결과 | `store/app-store-art/search-3840x2560.png` |
| 두 곳 모두에 쓰는 이미지(유니버설)를 고를 수 있으면 | `store/app-store-art/universal-5244x2950.png` |

## 심사 메모 (App Review Information > Notes)

This is an offline game with no login. The app follows the device language (Korean on Korean devices, English otherwise). Tap "Play" ("게임 시작" in Korean) on the first screen, then tap anywhere to jump to the next planet's orbit. The leaderboard uses Game Center (leaderboard ID orbithop.best).
로그인이 없는 오프라인 게임입니다. 기기 언어를 따라 한국어 또는 영어로 표시됩니다. 첫 화면에서 "게임 시작"(영어: Play)을 누르고, 화면을 탭해 다음 행성의 궤도로 점프하면 됩니다.

---

# English (U.S.) listing

- **Name**: Orbit Hop: One-Tap Space Jump
- **Subtitle**: One tap to hop between worlds
- **Promotional text**: One finger is all it takes. Circle a planet, tap, and fly to the next orbit. Graze the edge for a PERFECT combo.
- **Keywords**: orbit,planet,space,jump,one tap,hyper casual,arcade,timing,offline,casual,reflex,combo
- **Description**:

Orbit Hop is a one-tap space jumping game.

You are a small spark circling a planet. Tap and you break orbit, flying in a straight line. Land inside the next planet's orbit to keep climbing. Timing is everything.

HOW TO PLAY
• Tap anywhere to launch in the direction you are moving
• Enter the next planet's dotted orbit to land
• Graze the edge for a PERFECT; chain them for bigger scores
• Skip a planet and land on the one beyond it for bonus points
• Jump before the ring around your planet runs out

FEATURES
• Learn it in seconds, chase your best score for weeks
• 10 cosmic zones: the sky and music change every 10 planets
• Planets shrink, spin faster and start drifting as you climb
• Game Center leaderboard to compete with friends and players worldwide
• Five trail colors to unlock
• Combo sounds that rise with every PERFECT, calm background music and haptic feedback
• Easy-on-the-eyes colors and a setting to reduce screen effects
• Plays offline
• No ads, no account, no data collected

The game itself is in Korean and English (it follows the phone's language; every language other than Korean gets English), so this listing matches what English-speaking players see.
