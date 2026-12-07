package com.pallav.plates;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Plates 84: a single offline page in a WebView, plus a small native bridge. */
public class MainActivity extends Activity {
    private static final String APP_URL = "file:///android_asset/index.html";
    private static final int REQ_EXPORT = 41;
    private static final int REQ_IMPORT = 42;

    private WebView web;
    private volatile String pendingExport;
    private boolean paused;
    private boolean webPaused;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#0E1420"));
        getWindow().setNavigationBarColor(Color.parseColor("#0B111B"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0E1420"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("file".equals(u.getScheme())) return false;
                openExternal(u);
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl(APP_URL);
    }

    private void pauseWeb() {
        if (web != null && !webPaused) {
            webPaused = true;
            web.onPause();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        paused = true;
        if (web != null) {
            web.evaluateJavascript("window.ENG && window.ENG.saveNow && window.ENG.saveNow()", v -> {
                if (paused) pauseWeb();
            });
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (paused) pauseWeb();
    }

    @Override
    protected void onResume() {
        super.onResume();
        paused = false;
        if (web != null && webPaused) {
            webPaused = false;
            web.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("Android");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(window.appBack && window.appBack()) ? '1' : '0'", value -> {
            if (!"\"1\"".equals(value)) moveTaskToBack(true);
        });
    }

    private void openExternal(Uri u) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, u);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (ActivityNotFoundException ignored) {
            // nothing can open it
        }
    }

    private void callJs(final String js) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private File stateFile() { return new File(getFilesDir(), "state.json"); }

    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        return bo.toString("UTF-8");
    }

    @SuppressWarnings("deprecation")
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri u = (data != null) ? data.getData() : null;
        if (requestCode == REQ_EXPORT) {
            String json = pendingExport;
            pendingExport = null;
            if (resultCode != RESULT_OK || u == null || json == null) { callJs("window.onExported && window.onExported(false)"); return; }
            try (OutputStream os = getContentResolver().openOutputStream(u, "wt")) {
                if (os == null) throw new Exception("no stream");
                os.write(json.getBytes(StandardCharsets.UTF_8));
                callJs("window.onExported && window.onExported(true)");
            } catch (Exception e) {
                callJs("window.onExported && window.onExported(false)");
            }
        } else if (requestCode == REQ_IMPORT) {
            if (resultCode != RESULT_OK || u == null) return;
            try (InputStream is = getContentResolver().openInputStream(u)) {
                if (is == null) return;
                String text = readAll(is);
                callJs("window.onImport && window.onImport(" + JSONObject.quote(text) + ")");
            } catch (Exception e) {
                callJs("window.onImport && window.onImport('')");
            }
        }
    }

    /** Methods the page can call as window.Android.*  */
    public class Bridge {
        @JavascriptInterface
        public void vibrate(String pattern) {
            try {
                Vibrator v;
                if (Build.VERSION.SDK_INT >= 31) {
                    VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                    v = vm != null ? vm.getDefaultVibrator() : null;
                } else {
                    v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                }
                if (v == null || !v.hasVibrator()) return;
                String[] p = pattern.split(",");
                if (p.length == 1) {
                    long ms = Math.max(1, Math.min(2000, Long.parseLong(p[0].trim())));
                    if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                    else v.vibrate(ms);
                } else {
                    long[] t = new long[p.length + 1];
                    t[0] = 0;
                    for (int i = 0; i < p.length; i++) t[i + 1] = Math.max(0, Math.min(2000, Long.parseLong(p[i].trim())));
                    if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(t, -1));
                    else v.vibrate(t, -1);
                }
            } catch (Exception ignored) {
                // vibration is a nice-to-have
            }
        }

        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        @JavascriptInterface
        public void saveState(String json) {
            File tmp = new File(getFilesDir(), "state.json.tmp");
            try (FileOutputStream fo = new FileOutputStream(tmp)) {
                fo.write(json.getBytes(StandardCharsets.UTF_8));
                fo.getFD().sync();
            } catch (Exception e) {
                return;
            }
            //noinspection ResultOfMethodCallIgnored
            tmp.renameTo(stateFile());
        }

        @JavascriptInterface
        public String loadState() {
            File f = stateFile();
            if (!f.exists()) return "";
            try (FileInputStream fi = new FileInputStream(f)) {
                return readAll(fi);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void exportBackup(String json, final String name) {
            pendingExport = json;
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(i, REQ_EXPORT);
                } catch (ActivityNotFoundException e) {
                    pendingExport = null;
                    callJs("window.onExported && window.onExported(false)");
                }
            });
        }

        @JavascriptInterface
        public void importBackup() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
                try {
                    startActivityForResult(i, REQ_IMPORT);
                } catch (ActivityNotFoundException ignored) {
                    // no picker
                }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(() -> openExternal(Uri.parse(url)));
        }
    }
}
