package com.dacronje.kidspictionary;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;

import java.util.Locale;
import java.util.Set;

/**
 * Spoken instructions, using only voices already stored on the tablet.
 * A voice that needs the internet is never chosen.
 */
final class DoodleVoice {

    private final Runnable onReady;
    private final TextToSpeech tts;
    private volatile boolean ready;

    DoodleVoice(Context context, Runnable onReady) {
        this.onReady = onReady;
        tts = new TextToSpeech(context.getApplicationContext(), this::start);
    }

    private void start(int status) {
        if (status != TextToSpeech.SUCCESS || tts == null) {
            return;
        }
        Voice voice = null;
        try {
            voice = bestOfflineEnglish(tts.getVoices());
        } catch (RuntimeException ignored) {
            // Some speech engines fail while listing voices. The game works without one.
        }
        if (voice == null || tts.setVoice(voice) != TextToSpeech.SUCCESS) {
            return;
        }
        tts.setSpeechRate(0.92f);
        tts.setPitch(1.12f);
        ready = true;
        onReady.run();
    }

    private static Voice bestOfflineEnglish(Set<Voice> voices) {
        if (voices == null) {
            return null;
        }
        Voice best = null;
        int bestScore = -1;
        String country = Locale.getDefault().getCountry();
        for (Voice voice : voices) {
            Set<String> features = voice.getFeatures();
            if (voice.isNetworkConnectionRequired()
                    || !"en".equals(voice.getLocale().getLanguage())
                    || (features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) {
                continue;
            }
            int score = voice.getQuality() + (voice.getLocale().getCountry().equals(country) ? 1000 : 0);
            if (score > bestScore) {
                best = voice;
                bestScore = score;
            }
        }
        return best;
    }

    @JavascriptInterface
    public boolean isReady() {
        return ready;
    }

    @JavascriptInterface
    public void speak(String text) {
        if (ready && text != null) {
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "doodle");
        }
    }

    @JavascriptInterface
    public void stop() {
        if (ready) {
            tts.stop();
        }
    }

    void shutdown() {
        ready = false;
        tts.shutdown();
    }
}
