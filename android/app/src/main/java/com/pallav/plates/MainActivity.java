package com.pallav.plates;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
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
import android.window.OnBackInvokedDispatcher;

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
    private static final int REQ_NOTIF = 43;
    private static final int MAX_IMPORT_BYTES = 5 * 1024 * 1024;
    private static volatile boolean foreground;

    private WebView web;
    private volatile String pendingExport;
    private boolean paused;
    private boolean webPaused;
    private volatile boolean askedNotif;

    static boolean isForeground() { return foreground; }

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
        syncFontScale(getResources().getConfiguration());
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
        TimerReceiver.ensureChannels(this);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        web.loadUrl(APP_URL);
    }

    private void syncFontScale(Configuration cfg) {
        if (web == null || cfg == null) return;
        int zoom = Math.max(85, Math.min(200, Math.round(cfg.fontScale * 100f)));
        web.getSettings().setTextZoom(zoom);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        syncFontScale(newConfig);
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
        foreground = false;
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
        foreground = true;
        paused = false;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancelAll();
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

    private void handleBack() {
        if (web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("(window.appBack && window.appBack()) ? '1' : '0'", value -> {
            if (!"\"1\"".equals(value)) moveTaskToBack(true);
        });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBack();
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

    private static String readAll(InputStream in, int maxBytes) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n, total = 0;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (maxBytes > 0 && total > maxBytes) throw new IllegalArgumentException("file too large");
            bo.write(buf, 0, n);
        }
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
                String text = readAll(is, MAX_IMPORT_BYTES);
                callJs("window.onImport && window.onImport(" + JSONObject.quote(text) + ")");
            } catch (IllegalArgumentException e) {
                callJs("window.onImport && window.onImport('__TOO_LARGE__')");
            } catch (Exception e) {
                callJs("window.onImport && window.onImport('')");
            }
        }
    }

    private PendingIntent timerPendingIntent(String id, String label, String sub, boolean sound, boolean haptics, int flags) {
        Intent i = new Intent(this, TimerReceiver.class);
        i.setAction(TimerReceiver.ACTION_FIRED);
        i.setData(Uri.parse("plates84://timer/" + Uri.encode(id)));
        i.putExtra(TimerReceiver.EXTRA_ID, id);
        if (label != null) i.putExtra(TimerReceiver.EXTRA_LABEL, label);
        if (sub != null) i.putExtra(TimerReceiver.EXTRA_SUB, sub);
        i.putExtra(TimerReceiver.EXTRA_SOUND, sound);
        i.putExtra(TimerReceiver.EXTRA_HAPTICS, haptics);
        int piFlags = flags | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getBroadcast(this, TimerReceiver.notifId(id), i, piFlags);
    }

    private void maybeRequestNotifPermission() {
        if (Build.VERSION.SDK_INT < 33 || askedNotif) return;
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        askedNotif = true;
        runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF));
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
                return readAll(fi, 0);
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
                    callJs("window.U && window.U.toast && window.U.toast('No file picker found on this device')");
                }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(() -> openExternal(Uri.parse(url)));
        }

        @JavascriptInterface
        public void scheduleTimer(String id, String label, String sub, long triggerAtMs, boolean sound, boolean haptics) {
            if (id == null || id.isEmpty() || triggerAtMs <= System.currentTimeMillis()) return;
            maybeRequestNotifPermission();
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (am == null) return;
                PendingIntent pi = timerPendingIntent(id, label, sub, sound, haptics, PendingIntent.FLAG_UPDATE_CURRENT);
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            } catch (Exception ignored) {
                // alarm scheduling is best-effort
            }
        }

        @JavascriptInterface
        public void cancelTimer(String id) {
            if (id == null || id.isEmpty()) return;
            try {
                AlarmManager am = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                PendingIntent pi = timerPendingIntent(id, null, null, false, false, PendingIntent.FLAG_NO_CREATE);
                if (am != null && pi != null) {
                    am.cancel(pi);
                    pi.cancel();
                }
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null) nm.cancel(TimerReceiver.notifId(id));
            } catch (Exception ignored) {
                // ignore
            }
        }
    }
}
