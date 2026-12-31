# ESCAPE WORLDS (가칭) v1.3

테마를 골라 들어가는 웹 3D 방탈출 게임. three.js로 만들고 `dist/index.html` 한 파일로 묶는다. 이 파일만 있으면 브라우저에서 열린다.

| 테마 | 방 | 퍼즐 | 숨은 친구 |
|---|---|---|---|
| 시계장인의 공방 (`clockmaker`) | 5 | 19 | 황동 참새 |
| 잠겨버린 고서점 (`bookstore`) | 5 | 20 | 책방 고양이 |
| 사라진 한옥 (`hanok`) | 5 | 19 | 복두꺼비 |
| 무중력 우주정거장 (`station`) | 5 | 17 | 물곰 인형 |

지금 올라가 있는 페이지(만든 사람만 볼 수 있음): https://claude.ai/artifact/Cjmc9zjXTt1vfon65BahQP
고칠 때는 새 페이지를 만들지 말고 이 페이지에 새 판으로 올린다. 하던 게임은 브라우저 저장소에 있어서, 페이지가 바뀌면 이어 할 수 없다.

## 처음 받은 사람(또는 클로드)이 할 일
1. Node 20 이상과 파이썬 3이 필요하다.
2. `npm install`
3. `python3 -m pip install fonttools brotli` (글꼴에서 쓰는 글자만 남기는 데 쓴다)
4. `node build.mjs` → `dist/index.html`
5. 보기: `npm run serve` 뒤 http://localhost:8080 . 파일을 바로 열어도 된다. 같은 와이파이의 폰에서는 컴퓨터 주소와 8080으로 연다.

글자를 고치면 다시 묶을 때 글꼴도 저절로 다시 줄인다. `three-entry.js에 없음`이라는 줄이 나오면 그 이름을 `src/three-entry.js`에 더한다.

## 구조
- `src/core` 화면 엔진, 모형 만들기(`kit.js`), 소리(`audio.js`, 전부 합성음), 저장(`save.js`)
- `src/player` 시점, 걷기, 누르기와 끌기
- `src/stage/stage.js` 방 하나의 틀. 방 파일은 여기 있는 도구만 쓴다
- `src/puzzles` 여러 테마가 함께 쓰는 퍼즐: 회전, 광학, 배치, 그림자, 관찰, 논리, 책(자리 바꾸기, 뒤집기, 레일 사다리), 옛 놀이(`folk.js`: 칠교, 장작 밀기, 물 붓기, 윷판, 그림자 인형, 상 위의 자리 바꾸기)
- `src/themes/common.js` 벽, 바닥, 문틀처럼 어느 테마든 쓰는 것
- `src/themes/<테마>` 테마마다 `index.js`(방 목록), `parts.js`(색과 소품), `items.js`(가방 물건), `r1.js`~`r5.js`(방)
- `src/themes/index.js` 게임에 들어가는 테마 목록과 순서
- `src/text/ko.js`, `src/text/ko-bookstore.js`, `src/text/ko-hanok.js`, `src/text/ko-station.js` 화면에 나오는 모든 글자
- `src/ui`, `src/style.css`, `src/index.template.html` 메뉴와 화면
- `art` 게임 안을 찍은 표지 그림, `fonts` 송명, 고운바탕, IBM Plex Sans KR, 나눔손글씨 펜(모두 OFL)
- `tools` 점검과 사진 찍기

## 새 테마 더하기
1. `src/themes/새이름/`을 만들고 `bookstore`와 같은 모양으로 파일을 둔다. `index.js`의 `art`는 방 그림 이름의 앞 글자, `cover`는 테마 표지, `pet`은 숨은 친구의 아이콘 이름(`src/ui/icons.js`), `ach`는 업적 이름이다.
2. `src/themes/index.js`의 `THEMES`에 더한다. 물건 이름은 모든 테마를 통틀어 겹치면 안 된다.
3. `src/text/ko-새이름.js`에 글을 쓰고 `ko.js`에서 불러온다(`ko-bookstore.js`를 넣은 줄을 따라 하면 된다). `soon` 목록에서 그 테마를 빼고, `src/game.js`의 `SOON` 그림도 같은 순서로 하나 뺀다.
4. 방 그림: `tools/art.mjs`의 `V`에 자리를 적고 `node tools/art.mjs 이름들`.
5. 풀이 순서를 `tools/walk-b.mjs`, `tools/walk-h.mjs`처럼 적고 `tools/routes.mjs`에 한 줄을 더하면 자동으로 깨 볼 수 있다.

방 파일(`r*.js`)의 모양
- `init` 처음 상태, `start` 서는 자리 `[x, z, 방향, 고개, 높이]`, `carry` 처음부터 가진 물건, `keep` 다음 방 수첩에도 남는 쪽지, `notes` 이 방의 쪽지, `sound` 배경 소리
- `steps`와 글 파일의 `hints`는 이름이 같아야 하고, 그 이름은 `st.solve('이름')`과도 같아야 한다. 힌트는 아직 안 풀린 첫 단계의 것이 나온다.
- `st.focus` 가까이 보기, `st.ent` 만질 수 있는 것, `st.pickable` 줍기, `st.when('이름', 함수)` 풀린 뒤의 모습. 이어 하기 때 `when`은 움직임 없이 끝 모습으로 바로 불리므로, 풀린 뒤 달라지는 것은 모두 `when` 안에 넣는다.
- 저장에는 `st.s`의 값만 남는다. 이미 나간 방의 `init` 이름을 바꾸면 하던 저장이 깨진다.
- 중력이 없는 방은 `st.zerog = true`를 쓴다. 둥실 떠 있는 물건은 `station/parts.js`의 `drift`, 방을 통째로 굴리는 법은 `station/r2.js`에 있다.
- 층이 있는 방은 `st.floor(x, z)`와 `st.route`를 쓴다(`bookstore/r4.js`).
- 특수 렌즈로만 보이는 그림은 `ink()`로 그린다(`puzzles/optics.js`).

조심할 것
- 가까이 보는 화면은 폭 412, 높이 892의 폰에서 꼭 눈으로 본다. 손잡이가 화면 밖에 있거나 글씨가 앞판에 가려도 자동 플레이는 통과한다.
- 돌아가는 손잡이가 나란히 있으면 만지는 상자를 작게 한다. 돌아간 상자의 모서리가 옆 손잡이를 덮는다.
- 카메라가 물체를 따라가는 끌기는 `gain`을 키워야 손가락 한 번에 한 칸쯤 움직인다.
- 방 하나는 그리기 60번, 삼각형 13만 개 아래로 지켰다(`node tools/perf.mjs`).

## 점검
`npm install`에 들어 있는 브라우저를 쓴다(리눅스용). 맥이나 윈도우에서는 `tools/lib.mjs`의 `executablePath`를 설치된 크롬으로 바꾼다. 사진을 모으는 도구에는 파이썬 `pillow`가 필요하다. 앞에 `TH=bookstore`를 붙이면 고서점, `TH=hanok`을 붙이면 한옥, `TH=station`을 붙이면 우주정거장, 없으면 시계장인의 공방이다.
- `node tools/walk.mjs [0~4] [--reload] [--mk=횟수,번호]` 끝까지 깨 보기, 중간마다 껐다 켜기, 먼저 마구 누르기
- `node tools/flow.mjs A|B|C` 첫 화면부터 다음 방까지, 결말, 힌트 단추로 풀기
- `OLD=옛판.html node tools/oldsave.mjs` 옛 판에서 하던 저장이 이어지는지
- `node tools/look.mjs 방번호 자리나보기 ...` 원하는 곳 찍기, `node tools/side.mjs 방번호 보기 옆,위 ...` 가까이 본 채로 돌려 보기, `node tools/pets.mjs` 숨은 친구 찾기, `node tools/ui.mjs` 메뉴 화면, `node tools/lensshot.mjs` 렌즈 화면

## 지금까지 정한 것
- 사용자가 고른 것: 웹 3D로 계속 만든다. 테마는 다양할수록 좋다. 고서점까지 만들고 그 뒤는 클로드에서 이어 간다. 세 번째 테마는 기획서 순서대로 한옥을 만들었다.
- 사용자의 기획서에서 온 것: 자유롭게 걷다가 퍼즐 앞에서는 가까운 고정 시점으로 바뀐다. 한 테마는 방 5개, 퍼즐 15~20개. 앞방에서 얻은 단서를 마지막 방에서 함께 쓴다. 3D라서 되는 퍼즐을 넣고 번호 맞추기를 되풀이하지 않는다.
- 만들며 정해 사용자에게 알린 것: 상점, 광고, 결제는 아직 넣지 않는다. 우선 한국어만. 안드로이드 앱은 나중에 이 웹 게임을 감싸서 만든다. 기획서에 붙은 사진은 다른 게임의 그림이라 쓰지 않고, 그림과 모형과 소리는 모두 새로 만든다. 책 제목과 이야기도 지어낸 것이다.

## 다음 차례
기획서의 순서로는 수상한 미술관이다. 테마 고르기 화면에 「준비 중」으로 보인다.

## 아직 남은 것
- 실제 폰에서 속도, 손맛, 소리를 확인하지 못했다. 컴퓨터 안의 폰 크기 화면으로만 봤다.
- 이름. ARVI VR의 게임 이름과 거의 같아서 앱으로 내기 전에 새로 정해야 한다.

## 바뀐 것
- v1.3 무중력 우주정거장 테마(도킹실, 생활관, 온실, 로봇 작업실, 전망실), 떠다니는 움직임, 줄 세우기 퍼즐에서 자리를 떠나면 든 것을 내려놓음
- v1.2 사라진 한옥 테마(마당, 사랑방, 부엌, 대청, 안방), 옛 놀이 퍼즐, 가야금풍 배경 소리
- v1.1 고서점 테마, 특수 렌즈, 두 층을 오가는 방, 테마별 표지와 숨은 친구, 이어 하기가 마지막에 하던 테마로 감
- v1.0 첫 판, 시계장인의 공방
