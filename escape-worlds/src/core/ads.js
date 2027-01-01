// 안드로이드 앱에서만 켜지는 보상형 광고. 웹에는 window.AndroidAds가 없어 광고 없이 그대로 돈다 (앱 쪽은 android의 Ads.java)
const A = window.AndroidAds; let wait = null;
export const ads = {
  // 지금 보여 줄 광고가 있는가. 인터넷이 없거나 아직 못 불러왔으면 false이고, 그때 힌트는 그냥 열린다
  ready: () => !!A && A.ready(),
  // 끝까지 보면 'ok', 중간에 닫으면 'no', 띄우지 못하면 'fail'
  show: () => new Promise(r => { if (wait) return r('no'); wait = r; A.show(); }),
  // 테마를 다 깼을 때 한 번 나오는 전면 광고. 마지막 방에 들어가면 미리 부르고, 준비가 안 됐으면 아무 일도 없다
  prepEnd: () => { A && A.loadEnd(); }, end: () => { A && A.showEnd(); },
  privacy: () => !!A && A.privacyNeeded(), openPrivacy: () => A.privacy()
};
window.EWAds = { done(s) { const r = wait; wait = null; r && r(s); } };
