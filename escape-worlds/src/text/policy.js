// 개인정보처리방침. 공개 페이지(저장소 맨 위 vanished/index.html)와 같은 글이다. 앱에 인터넷이 없어 링크 대신 글로 보여 준다.
// 한쪽을 고치면 다른 쪽도 고친다. node tools/lang.mjs가 두 글이 같은지 본다
export const POLICY = {
  ko: { title: "「방문객: 사라진 사람들의 방」 개인정보처리방침", meta: "시행일: 2027년 1월 1일<br>개발자: NARS GAMES<br>문의: shingood100@naver.com", items: [
    ["개발자가 직접 모으는 정보", "없습니다. 이 앱은 회원 가입이 없고 이름, 이메일, 연락처, 사진, 정확한 위치를 요구하지 않습니다. 결제도 없으며 개발자가 운영하는 서버도 없습니다."],
    ["광고를 위해 Google이 처리하는 정보", "이 앱은 힌트를 더 볼 때와 방을 깨고 나갈 때 Google AdMob 광고를 보여 줍니다. 광고를 불러올 때 Google이 IP 주소와 이를 통해 짐작한 대략적인 위치, 광고 ID와 앱 세트 ID 같은 기기 식별자, 앱 실행과 광고 시청 같은 사용 정보, 오류와 실행 속도 같은 진단 정보를 자동으로 수집하고 공유할 수 있습니다. 이 정보는 광고 제공과 측정, 분석, 부정 사용 방지에 쓰이며 암호화되어 전송됩니다. 개발자는 광고 수익과 횟수 같은 통계만 볼 수 있습니다. Google이 정보를 다루고 보관하는 방법은 Google 개인정보처리방침(policies.google.com/privacy)에서 확인할 수 있습니다."],
    ["사용자의 선택", "기기의 설정에서 광고 ID를 재설정하거나 삭제할 수 있습니다. 일부 지역에서는 게임의 설정에 있는 광고 개인정보 설정에서 동의를 바꿀 수 있습니다. 인터넷에 연결하지 않아도 게임을 할 수 있으며, 이때는 광고가 나오지 않습니다."],
    ["기기에 저장되는 게임 기록", "진행 상황, 업적, 소리와 언어 설정은 사용자의 기기 안에만 저장되며 개발자에게 전송되지 않습니다. 기기의 백업 기능을 켜 두면 사용자의 Google 계정에 백업될 수 있습니다."],
    ["보관과 삭제", "개발자가 보관하는 개인정보는 없습니다. 게임의 설정에서 기록을 모두 지울 수 있고, 앱을 삭제하거나 앱 데이터를 지워도 기기의 기록이 지워집니다. 광고 정보는 Google의 보관 기준을 따릅니다."],
    ["Google Play", "앱을 내려받을 때 Google Play가 처리하는 정보는 Google 개인정보처리방침을 따릅니다."],
    ["어린이", "이 앱은 만 13세 미만 어린이를 대상으로 만들지 않았습니다. 어린이의 정보가 처리되었다고 생각되면 위 이메일로 알려 주세요."],
    ["변경 안내", "내용이 바뀌면 이 페이지에 새 시행일과 함께 알립니다."],
  ] },
  en: { title: "Rooms of the Vanished Privacy Policy", meta: "Effective date: January 1, 2027<br>Developer: NARS GAMES<br>Contact: shingood100@naver.com", items: [
    ["Information the developer collects", "None. The app has no accounts and does not ask for your name, email, contacts, photos or precise location. It has no purchases, and the developer does not run any server for it."],
    ["Information Google processes for ads", "The app shows Google AdMob ads when you open more hints and when you leave a room you have escaped. When an ad loads, Google may automatically collect and share your IP address and the approximate location estimated from it, device identifiers such as the advertising ID and app set ID, usage information such as app launches and ad views, and diagnostic information such as errors and launch time. This information is used to serve and measure ads, for analytics and to prevent fraud, and it is encrypted in transit. The developer only sees statistics such as ad revenue and ad counts. See the Google Privacy Policy (policies.google.com/privacy) for how Google handles and keeps this information."],
    ["Your choices", "You can reset or delete your advertising ID in your device settings. In some regions you can change your consent under Ad privacy settings in the game’s settings. You can play without an internet connection, and no ads are shown then."],
    ["Game progress on your device", "Progress, achievements, and sound and language settings are saved only on your device and are not sent to the developer. If device backup is turned on, they may be backed up to your own Google account."],
    ["Retention and deletion", "The developer keeps no personal information. You can erase all progress in the game’s settings. Deleting the app or clearing its data also removes the progress stored on the device. Ad information follows Google’s retention rules."],
    ["Google Play", "Information Google Play processes when you download the app is covered by the Google Privacy Policy."],
    ["Children", "This app is not made for children under 13. If you believe a child’s information has been processed, please write to the email above."],
    ["Changes", "Any change will be posted on this page with a new effective date."],
  ] },
};
