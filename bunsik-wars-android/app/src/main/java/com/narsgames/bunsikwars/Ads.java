package com.narsgames.bunsikwars;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/** AdMob 보상형 광고: 동의를 먼저 확인하고, 한 편을 미리 받아 둔다. 모든 메서드는 메인 스레드에서 부른다. */
class Ads {
    interface Result {
        void on(int n, String result); // viewed: 끝까지 봄, dismissed: 중간에 닫음, none: 나올 광고가 없음
    }

    private static final String TAG = "Ads";
    private static final long WAIT = 6_000, FRESH = 55 * 60_000; // 받은 광고는 1시간이 지나면 못 쓴다
    private final Activity activity;
    private final Result result;
    private final ConsentInformation consent;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private RewardedAd ad;
    private long loadedAt;
    private boolean asking, started, ready, loading, closed;
    private int waiting; // 광고가 오기를 기다리는 요청 번호 (없으면 0)

    Ads(Activity activity, Result result) {
        this.activity = activity;
        this.result = result;
        consent = UserMessagingPlatform.getConsentInformation(activity);
        start(); // 지난번에 이미 동의했다면 기다리지 않는다
        askConsent();
    }

    private void askConsent() {
        if (asking || closed) return;
        asking = true;
        consent.requestConsentInfoUpdate(activity, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity, e -> {
                    if (e != null) Log.w(TAG, "consent form: " + e.getMessage());
                    asking = false;
                    start();
                }),
                e -> {
                    Log.w(TAG, "consent info: " + e.getMessage());
                    asking = false;
                    start();
                });
    }

    private void start() {
        if (started || closed || !consent.canRequestAds()) return;
        started = true;
        new Thread(() -> {
            MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
                    .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
            MobileAds.initialize(activity.getApplicationContext(), s -> ui.post(() -> {
                ready = true;
                load();
            }));
        }).start();
    }

    private void load() {
        if (!ready || loading || closed || ad != null || !consent.canRequestAds()) return;
        loading = true;
        RewardedAd.load(activity, BuildConfig.REWARDED_ID, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd a) {
                loading = false;
                ad = a;
                loadedAt = SystemClock.elapsedRealtime();
                if (waiting != 0) show(waiting);
            }

            @Override
            public void onAdFailedToLoad(LoadAdError e) {
                loading = false;
                Log.w(TAG, "load: " + e.getMessage());
                giveUp(waiting);
            }
        });
    }

    void show(int n) {
        if (closed) return;
        if (ad != null && SystemClock.elapsedRealtime() - loadedAt > FRESH) ad = null;
        if (ad == null) {
            waiting = n;
            if (!started) askConsent(); // 처음 켤 때 인터넷이 없었다면 지금 다시 준비한다
            load();
            if (loading || asking || started && !ready) ui.postDelayed(() -> giveUp(n), WAIT);
            else giveUp(n);
            return;
        }
        waiting = 0;
        RewardedAd now = ad;
        ad = null;
        boolean[] earned = {false};
        now.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                finish(n, earned[0] ? "viewed" : "dismissed");
            }

            @Override
            public void onAdFailedToShowFullScreenContent(AdError e) {
                Log.w(TAG, "show: " + e.getMessage());
                finish(n, "none");
            }
        });
        now.show(activity, reward -> earned[0] = true);
    }

    private void giveUp(int n) {
        if (n == 0 || waiting != n) return;
        waiting = 0;
        finish(n, "none");
    }

    private void finish(int n, String r) {
        if (closed) return;
        result.on(n, r);
        if (!"none".equals(r)) load(); // 다음 광고를 미리 받는다
    }

    boolean privacyNeeded() {
        return consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    void openPrivacy() {
        UserMessagingPlatform.showPrivacyOptionsForm(activity, e -> {
            if (e != null) Log.w(TAG, "privacy options: " + e.getMessage());
            if (!consent.canRequestAds()) ad = null;
            start();
        });
    }

    void close() {
        closed = true;
        ui.removeCallbacksAndMessages(null);
    }
}
