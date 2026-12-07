package com.pallav.plates;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

/** Fires an offline local notification + vibration when a rest or cook timer ends in the background. */
public class TimerReceiver extends BroadcastReceiver {
    static final String ACTION_FIRED = "com.pallav.plates.TIMER_FIRED";
    static final String EXTRA_ID = "id";
    static final String EXTRA_LABEL = "label";
    static final String EXTRA_SUB = "sub";
    static final String EXTRA_SOUND = "sound";
    static final String EXTRA_HAPTICS = "haptics";

    private static final String CH_ALERT = "plates84_timers_alert";
    private static final String CH_SOUND = "plates84_timers_sound";
    private static final String CH_QUIET = "plates84_timers_quiet";
    private static final long[] VIB_PATTERN = new long[]{0, 350, 150, 350, 150, 500};

    static int notifId(String id) {
        if (id == null) return 1001;
        return 1000 + ((id.hashCode() & 0x7fffffff) % 100000);
    }

    static void ensureChannels(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (nm.getNotificationChannel(CH_ALERT) == null) {
            NotificationChannel ch = new NotificationChannel(CH_ALERT, "Rest and cook timers", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Alerts when a rest, cook or mobility timer finishes");
            AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), aa);
            ch.enableVibration(true);
            ch.setVibrationPattern(VIB_PATTERN);
            nm.createNotificationChannel(ch);
        }

        if (nm.getNotificationChannel(CH_SOUND) == null) {
            NotificationChannel ch = new NotificationChannel(CH_SOUND, "Timers (sound only)", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Timer alerts when vibration is off");
            AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION), aa);
            ch.enableVibration(false);
            nm.createNotificationChannel(ch);
        }

        if (nm.getNotificationChannel(CH_QUIET) == null) {
            NotificationChannel ch = new NotificationChannel(CH_QUIET, "Silent timers", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Timer alerts when in-app sound is muted");
            ch.setSound(null, null);
            ch.enableVibration(false);
            nm.createNotificationChannel(ch);
        }
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (intent == null || !ACTION_FIRED.equals(intent.getAction())) return;
        // Foreground WebView handles its own tone/vibration/toast.
        if (MainActivity.isForeground()) return;

        String id = intent.getStringExtra(EXTRA_ID);
        String label = intent.getStringExtra(EXTRA_LABEL);
        String sub = intent.getStringExtra(EXTRA_SUB);
        boolean sound = intent.getBooleanExtra(EXTRA_SOUND, true);
        boolean haptics = intent.getBooleanExtra(EXTRA_HAPTICS, true);

        if (label == null || label.trim().isEmpty()) label = "Timer";
        String body = (sub != null && !sub.trim().isEmpty()) ? ("Time's up. " + sub) : "Time's up";

        if (haptics && !sound) buzz(ctx);

        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            if (haptics && sound) buzz(ctx);
            return;
        }

        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        ensureChannels(ctx);

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentPi = PendingIntent.getActivity(ctx, notifId(id), open, piFlags);

        String chId = sound ? (haptics ? CH_ALERT : CH_SOUND) : CH_QUIET;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, chId)
                : new Notification.Builder(ctx);
        b.setSmallIcon(R.drawable.ic_stat_timer)
                .setContentTitle(label)
                .setContentText(body)
                .setCategory(Notification.CATEGORY_ALARM)
                .setAutoCancel(true)
                .setContentIntent(contentPi);

        if (Build.VERSION.SDK_INT < 26) {
            b.setPriority(Notification.PRIORITY_HIGH);
            if (sound) b.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION));
            if (haptics) b.setVibrate(VIB_PATTERN);
        }

        nm.notify(notifId(id), b.build());
    }

    private static void buzz(Context ctx) {
        try {
            Vibrator v;
            if (Build.VERSION.SDK_INT >= 31) {
                VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                v = vm != null ? vm.getDefaultVibrator() : null;
            } else {
                v = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
            }
            if (v == null || !v.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(VIB_PATTERN, -1));
            else v.vibrate(VIB_PATTERN, -1);
        } catch (Exception ignored) {
            // vibration is best-effort
        }
    }
}
