// 개인정보처리방침. 공개 페이지(저장소 맨 위 vanished/index.html)와 같은 글이다. 앱에 인터넷이 없어 링크 대신 글로 보여 준다.
// 한쪽을 고치면 다른 쪽도 고친다. node tools/lang.mjs가 두 글이 같은지 본다
export const POLICY = {
  ko: { title: "「방문객: 사라진 사람들의 방」 개인정보처리방침", meta: "시행일: 2026년 12월 31일<br>개발자: NARS GAMES<br>문의: shingood100@naver.com", items: [
    ["모으는 정보", "없습니다. 이 앱은 회원 가입이 없고 이름, 이메일, 연락처, 사진, 위치를 요구하지 않습니다. 광고, 결제, 분석 도구가 들어 있지 않으며 인터넷 권한도 쓰지 않습니다. 개발자가 운영하는 서버도 없습니다."],
    ["기기에 저장되는 게임 기록", "진행 상황, 업적, 소리와 언어 설정은 사용자의 기기 안에만 저장되며 개발자에게 전송되지 않습니다. 기기의 백업 기능을 켜 두면 사용자의 Google 계정에 백업될 수 있습니다."],
    ["보관과 삭제", "개발자가 보관하는 개인정보는 없습니다. 게임의 설정에서 기록을 모두 지울 수 있고, 앱을 삭제하거나 앱 데이터를 지워도 기기의 기록이 지워집니다."],
    ["Google Play", "앱을 내려받을 때 Google Play가 처리하는 정보는 Google 개인정보처리방침을 따릅니다."],
    ["어린이", "이 앱은 어린이를 포함해 누구의 개인정보도 모으지 않습니다."],
    ["변경 안내", "내용이 바뀌면 이 페이지에 새 시행일과 함께 알립니다."],
  ] },
  en: { title: "Rooms of the Vanished Privacy Policy", meta: "Effective date: December 31, 2026<br>Developer: NARS GAMES<br>Contact: shingood100@naver.com", items: [
    ["Information collected", "None. The app has no accounts and does not ask for your name, email, contacts, photos or location. It contains no ads, purchases or analytics tools and does not use the internet permission. The developer does not run any server for it."],
    ["Game progress on your device", "Progress, achievements, and sound and language settings are saved only on your device and are not sent to the developer. If device backup is turned on, they may be backed up to your own Google account."],
    ["Retention and deletion", "The developer keeps no personal information. You can erase all progress in the game’s settings. Deleting the app or clearing its data also removes the progress stored on the device."],
    ["Google Play", "Information Google Play processes when you download the app is covered by the Google Privacy Policy."],
    ["Children", "The app does not collect personal information from anyone, including children."],
    ["Changes", "Any change will be posted on this page with a new effective date."],
  ] },
};
