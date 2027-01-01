package com.narsgames.vanished;

import android.app.Activity;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;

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

import java.util.function.Consumer;

/** 힌트를 열 때 보는 보상형 광고와, 유럽 등에 필요한 광고 동의. 게임(src/core/ads.js)이 부른다. */
public class Ads {
    private static final long FRESH = 55 * 60 * 1000L; // 불러온 광고는 한 시간이 지나면 못 쓴다
    private final Activity at;
    private final Consumer<String> done;
    private final ConsentInformation consent;
    private RewardedAd ad;
    private boolean started, loading, earned;
    private volatile long until; // 이 시각까지 보여 줄 수 있는 광고가 있다. 0이면 없음

    Ads(Activity at, Consumer<String> done) {
        this.at = at;
        this.done = done;
        consent = UserMessagingPlatform.getConsentInformation(at);
    }

    void start() {
        consent.requestConsentInfoUpdate(at, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(at, e -> begin()),
                e -> begin());
        begin(); // 지난번에 이미 동의했으면 기다리지 않는다
    }

    private void begin() {
        if (!consent.canRequestAds()) return;
        if (started) { load(); return; }
        started = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
                .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
        new Thread(() -> MobileAds.initialize(at.getApplicationContext(), s -> at.runOnUiThread(this::load))).start();
    }

    private void load() {
        if (loading || (ad != null && until > SystemClock.elapsedRealtime()) || at.isDestroyed()) return;
        loading = true;
        RewardedAd.load(at, BuildConfig.REWARDED, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd a) {
                loading = false;
                ad = a;
                until = SystemClock.elapsedRealtime() + FRESH;
            }

            @Override
            public void onAdFailedToLoad(LoadAdError e) {
                loading = false;
                ad = null;
                until = 0;
            }
        });
    }

    /** 보여 줄 광고가 있는가. 없으면 다음을 위해 불러 둔다. */
    @JavascriptInterface
    public boolean ready() {
        boolean ok = until > SystemClock.elapsedRealtime();
        if (!ok) at.runOnUiThread(() -> { if (started) load(); else begin(); });
        return ok;
    }

    @JavascriptInterface
    public void show() {
        at.runOnUiThread(() -> {
            RewardedAd a = ad;
            ad = null;
            until = 0;
            if (a == null) { done.accept("fail"); load(); return; }
            earned = false;
            a.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override
                public void onAdDismissedFullScreenContent() {
                    done.accept(earned ? "ok" : "no");
                    load();
                }

                @Override
                public void onAdFailedToShowFullScreenContent(AdError e) {
                    done.accept("fail");
                    load();
                }
            });
            a.show(at, r -> earned = true);
        });
    }

    @JavascriptInterface
    public boolean privacyNeeded() {
        return consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    @JavascriptInterface
    public void privacy() {
        at.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(at, e -> begin()));
    }
}
