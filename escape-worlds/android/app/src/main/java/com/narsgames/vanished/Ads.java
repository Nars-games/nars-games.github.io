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
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import java.util.function.Consumer;

/** 힌트를 열 때 보는 보상형 광고, 방을 깨고 나갈 때 나오는 전면 광고, 유럽 등에 필요한 광고 동의. 게임(src/core/ads.js)이 부른다. */
public class Ads {
    private static final long FRESH = 55 * 60 * 1000L; // 불러온 광고는 한 시간이 지나면 못 쓴다
    private final Activity at;
    private final Consumer<String> done;
    private final ConsentInformation consent;
    private RewardedAd ad;
    private InterstitialAd end;
    private volatile long endUntil;
    private boolean started, inited, loading, earned, wantEnd, endLoading;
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
        new Thread(() -> MobileAds.initialize(at.getApplicationContext(), s -> at.runOnUiThread(() -> {
            inited = true;
            load();
            if (wantEnd) prepareEnd();
        }))).start();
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

    /** 방에 들어왔으니 나갈 때 쓸 전면 광고를 불러 둔다. */
    @JavascriptInterface
    public void loadEnd() {
        at.runOnUiThread(() -> {
            wantEnd = true;
            if (inited) prepareEnd();
        });
    }

    private void prepareEnd() {
        if (endLoading || (end != null && endUntil > SystemClock.elapsedRealtime()) || at.isDestroyed()) return;
        endLoading = true;
        InterstitialAd.load(at, BuildConfig.INTERSTITIAL, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override
            public void onAdLoaded(InterstitialAd a) {
                endLoading = false;
                end = a;
                endUntil = SystemClock.elapsedRealtime() + FRESH;
            }

            @Override
            public void onAdFailedToLoad(LoadAdError e) {
                endLoading = false;
                end = null;
                endUntil = 0;
            }
        });
    }

    @JavascriptInterface
    public boolean endReady() {
        return endUntil > SystemClock.elapsedRealtime();
    }

    /** 방을 깨고 나갈 때. 언제 부를지는 게임(ads.js)이 정하고, 준비된 광고가 없으면 그냥 지나간다. */
    @JavascriptInterface
    public void showEnd() {
        at.runOnUiThread(() -> {
            InterstitialAd a = end;
            end = null;
            wantEnd = false;
            boolean ok = endReady();
            endUntil = 0;
            if (a != null && ok) a.show(at);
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
