package com.narsgames.bunsikwars;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import androidx.webkit.WebViewAssetLoader;

/** 게임(웹)을 담는 화면. 광고는 {@link Ads}, 게임과의 대화는 window.AdBridge 로 한다. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String POLICY = "https://nars-games.github.io/bunsik-wars/privacy.html";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private WebView web;
    private Ads ads;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bg));
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        root.addView(web);
        setContentView(root);
        // 카메라 구멍에 버튼이 가리지 않게 그만큼 안쪽으로 민다
        if (Build.VERSION.SDK_INT >= 30) root.setOnApplyWindowInsetsListener((v, in) -> {
            Insets c = in.getInsets(WindowInsets.Type.displayCutout());
            v.setPadding(c.left, c.top, c.right, c.bottom);
            return WindowInsets.CONSUMED;
        });
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return assets.shouldInterceptRequest(r.getUrl());
            }

            // 게임 밖 주소는 앱 안에서 열지 않는다 (AdBridge 는 게임 파일만 쓸 수 있다)
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (HOST.equals(r.getUrl().getHost())) return false;
                open(r.getUrl());
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                recreate();
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "AdBridge");
        ads = new Ads(this, this::adResult);
        web.loadUrl("https://" + HOST + "/index.html");

        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher()
                .registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    }

    private void adResult(int n, String result) {
        web.evaluateJavascript("window.onAdResult&&onAdResult(" + n + ",'" + result + "')", null);
    }

    /** 게임이 아직 안 떴으면 그냥 나간다. */
    private void back() {
        web.evaluateJavascript("!!window.onBack&&(onBack(),true)", ok -> {
            if (!"true".equals(ok)) finish();
        });
    }

    /** 안드로이드 12 이하용. 그 위로는 onCreate 에서 등록한 콜백이 불린다. */
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        back();
    }

    private void open(Uri u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException ignored) {
        }
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        ads.close();
        ((FrameLayout) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    /** 게임에서 부르는 것들. 다른 스레드에서 불리므로 화면 일은 ui 로 넘긴다. */
    private class Bridge {
        @JavascriptInterface
        public void showRewarded(int n) {
            ui.post(() -> ads.show(n));
        }

        @JavascriptInterface
        public boolean privacyNeeded() {
            return ads.privacyNeeded();
        }

        @JavascriptInterface
        public void openPrivacy() {
            ui.post(ads::openPrivacy);
        }

        @JavascriptInterface
        public void openPolicy() {
            ui.post(() -> open(Uri.parse(POLICY)));
        }

        @JavascriptInterface
        public void exit() {
            ui.post(MainActivity.this::finish);
        }
    }
}
