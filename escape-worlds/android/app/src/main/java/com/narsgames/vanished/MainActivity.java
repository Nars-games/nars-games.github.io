package com.narsgames.vanished;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

/** 웹 게임 한 파일을 화면 가득 보여 주는 앱. 게임 내용은 모두 assets/index.html 안에 있다. */
public class MainActivity extends Activity {
    private static final String GAME = "file:///android_asset/index.html";
    private WebView web;
    private Ads ads;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        ads = new Ads(this, s -> web.evaluateJavascript("window.EWAds && EWAds.done('" + s + "')", null));
        open();
        ads.start();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void open() {
        web = new WebView(this);
        web.setBackgroundColor(0xFF15121A);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true); // 게임 화면은 인터넷을 쓰지 않는다. 광고는 따로 뜬다
        web.addJavascriptInterface(ads, "AndroidAds");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(GAME);
            }

            // 메모리가 모자라 화면이 꺼지면 앱을 끝내지 않고 다시 연다. 진행은 저장되어 있다
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                if (v != web) return true;
                ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                open();
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(GAME);
        fullScreen();
    }

    private void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /** 뒤로: 게임이 먼저 처리하고, 첫 화면이면 앱을 내린다. */
    private void back() {
        web.evaluateJavascript("!!(window.EW && EW.game.hwBack())", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    // 안드로이드 12 이하에서만 불린다. 13부터는 위에서 등록한 콜백이 맡는다
    @SuppressWarnings({"deprecation", "GestureBackNavigation"})
    public void onBackPressed() {
        back();
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullScreen();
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
        web.destroy();
        super.onDestroy();
    }
}
