# 우당탕 분식대전 안드로이드 앱

`../bunsik-wars` 의 게임을 그대로 담고, AdMob 보상형 광고를 보여 줍니다. 인앱결제는 없습니다.
게임을 고친 뒤 이 앱을 다시 빌드하면 바뀐 게임이 들어갑니다.

## 광고를 켜는 순서

1. [AdMob](https://apps.admob.com) → 앱 → 앱 추가 → Android → "우당탕 분식대전"
2. 그 앱의 광고 단위 → 추가 → **보상형** (보상 수량 1, 이름 아무거나)
3. `gradle.properties` 에 두 번호를 적습니다.
   - `ADMOB_APP_ID=` 앱 ID (`~` 가 든 번호)
   - `ADMOB_REWARDED_ID=` 광고 단위 ID (`/` 가 든 번호)
4. AdMob → 개인정보 보호 및 메시지에서 유럽(GDPR) 동의 메시지를 만듭니다. 앱이 자동으로 띄웁니다.

광고가 나오는 곳은 뽑기권, 피로도, 승리 동전 2배 세 군데이고, 하루 한도는 `../bunsik-wars/js/ads.js` 의 `ADPLACE` 에 있습니다.

## 빌드

Android Studio 로 이 폴더를 열거나 명령으로:

- 시험용: `./gradlew :app:assembleDebug` — 늘 구글의 시험 광고만 나옵니다. **내 실제 광고를 직접 눌러 시험하면 계정이 정지될 수 있으니 시험은 꼭 이 앱으로 하세요.**
- 스토어용: `./gradlew :app:bundleRelease` — 광고 번호가 없으면 멈춥니다.

스토어용 서명은 `keystore.properties` 에 `storeFile`, `storePassword`, `keyAlias`, `keyPassword` 를 적습니다.
이 파일과 키는 `.gitignore` 에 있어 저장소에 올라가지 않습니다.

## 출시 전에 확인할 것

- 패키지 이름 `com.narsgames.bunsikwars` 는 한 번 올리면 바꿀 수 없습니다 (`app/build.gradle` 의 `applicationId`).
- 새로 올릴 때마다 `versionCode` 를 1씩 올립니다.
- Play Console: 광고 있음, 광고 ID 사용(광고), 데이터 보안, 대상 연령, 뽑기(무작위 아이템)가 있다는 콘텐츠 등급 질문에 답합니다.
- 개인정보처리방침: https://nars-games.github.io/bunsik-wars/privacy.html
