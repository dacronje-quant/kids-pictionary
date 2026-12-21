package com.dacronje.kidspictionary;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.graphics.Rect;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.util.Collections;

public class MainActivity extends Activity {

    // Keep this address. Saved names and settings from earlier versions are stored against it.
    private static final String GAME_URL = "file:///android_asset/www/index.html";
    private static final int SKY = Color.parseColor("#5AC5F8");
    private static final long SPLASH_LIMIT_MS = 4000L;

    private WebView webView;
    private DoodleVoice voice;
    private boolean gameLoaded;
    private long lastBackPressMs;
    private OnBackInvokedCallback backInvokedCallback;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        window.getDecorView().setBackgroundColor(SKY);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = window.getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            window.setAttributes(lp);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(SKY);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setHapticFeedbackEnabled(false);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(v -> true);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); // Bundled android_asset files remain accessible.
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        webView.setWebViewClient(new GameClient());
        webView.setWebChromeClient(new WebChromeClient());
        voice = new DoodleVoice(this, () -> runOnUiThread(() ->
                runInGame("window.onDoodleVoiceReady && window.onDoodleVoiceReady()")));
        webView.addJavascriptInterface(voice, "DoodleVoice");

        setContentView(webView);
        applyImmersiveFullscreen();
        registerBackHandler();
        keepSplashUntilLoaded();
        protectScreenEdges();

        if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
            webView.loadUrl(GAME_URL);
        }
    }

    private final class GameClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return true; // The game is one bundled page. Nothing else may open.
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            gameLoaded = true;
            view.invalidate();
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // Android may reclaim the WebView in the background. Start the game again instead of closing.
            if (view == webView) {
                webView.destroy();
                webView = null;
                recreate();
            }
            return true;
        }
    }

    private void runInGame(String script) {
        if (webView != null) {
            webView.evaluateJavascript(script, null);
        }
    }

    /** Holds the splash picture until the first screen is ready, so there is no blank flash. */
    private void keepSplashUntilLoaded() {
        long deadline = SystemClock.uptimeMillis() + SPLASH_LIMIT_MS;
        View content = findViewById(android.R.id.content);
        content.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                if (!gameLoaded && SystemClock.uptimeMillis() < deadline) {
                    return false;
                }
                content.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
    }

    /** Drawing right up to the edge must not trigger Android's Back gesture. */
    private void protectScreenEdges() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            webView.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) ->
                    v.setSystemGestureExclusionRects(
                            Collections.singletonList(new Rect(0, 0, r - l, b - t))));
        }
    }

    private void registerBackHandler() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backInvokedCallback = this::dispatchBackToGame;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    backInvokedCallback
            );
        }
    }

    private void dispatchBackToGame() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "window.handleAndroidBack ? window.handleAndroidBack() : false",
                value -> {
                    if ("true".equals(value)) {
                        return;
                    }
                    long now = SystemClock.uptimeMillis();
                    if (lastBackPressMs > 0 && now - lastBackPressMs < 2200L) {
                        finish();
                    } else {
                        lastBackPressMs = now;
                        Toast.makeText(this, R.string.press_back_again, Toast.LENGTH_SHORT).show();
                    }
                }
        );
    }

    @Override
    @SuppressWarnings("deprecation")
    @SuppressLint("GestureBackNavigation") // Android 13 and later use the callback above.
    public void onBackPressed() {
        dispatchBackToGame();
    }

    private void applyImmersiveFullscreen() {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                );
            }
        } else {
            applyLegacyFullscreen(window.getDecorView());
        }
    }

    @SuppressWarnings("deprecation")
    private void applyLegacyFullscreen(View decorView) {
        decorView.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyImmersiveFullscreen();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            runInGame("window.pauseDoodleParty && window.pauseDoodleParty()");
            webView.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
        applyImmersiveFullscreen();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backInvokedCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backInvokedCallback);
        }
        if (voice != null) {
            voice.shutdown();
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
