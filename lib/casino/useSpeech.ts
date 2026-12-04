"use client";

// Thin wrapper around the SpeechSynthesis API. Off by default (we must never
// autoplay audio — WCAG 1.4.2). The toggle state is persisted; when ON the
// hook speaks the current line, picking a voice matching the locale and
// giving each character a distinct pitch/rate.
import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "a11yclub.audio";

type VoiceProfile = {
  rate: number;
  pitch: number;
  gender?: "female" | "male";
};

const PROFILES: Record<string, VoiceProfile> = {
  simone: { rate: 0.95, pitch: 1.1, gender: "female" },
  daltonien: { rate: 0.75, pitch: 0.5, gender: "male" },
};

function isSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice(locale: "fr" | "en", gender?: "female" | "male"): SpeechSynthesisVoice | null {
  if (!isSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const langPrefix = locale === "fr" ? "fr" : "en";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  if (matching.length === 0) return voices[0];
  if (!gender) return matching[0];
  const byGenderHint = matching.find((v) => {
    const n = v.name.toLowerCase();
    if (gender === "female") return /female|femme|woman|zira|amelie|audrey|julie|marie|sophie/.test(n);
    return /male|homme|man|david|thomas|paul|antoine|nicolas|guillaume/.test(n);
  });
  return byGenderHint ?? matching[0];
}

export function useAudioToggle(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (stored === "1") setOn(true);
  }, []);
  const set = useCallback((v: boolean) => {
    setOn(v);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, v ? "1" : "0");
    if (!v && isSupported()) window.speechSynthesis.cancel();
  }, []);
  return [on, set];
}

export function useSpeech(
  text: string,
  locale: "fr" | "en",
  enabled: boolean,
  characterId?: string,
) {
  const lastSpokenRef = useRef<string>("");

  useEffect(() => {
    if (!enabled || !isSupported() || !text) return;
    if (text === lastSpokenRef.current) return;
    lastSpokenRef.current = text;

    const synth = window.speechSynthesis;
    synth.cancel();

    const profile = (characterId && PROFILES[characterId]) || { rate: 1, pitch: 1 };
    const speak = () => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = locale === "fr" ? "fr-FR" : "en-US";
      u.rate = profile.rate;
      u.pitch = profile.pitch;
      const voice = pickVoice(locale, profile.gender);
      if (voice) u.voice = voice;
      synth.speak(u);
    };

    if (synth.getVoices().length === 0) {
      const once = () => {
        speak();
        synth.removeEventListener("voiceschanged", once);
      };
      synth.addEventListener("voiceschanged", once);
    } else {
      speak();
    }

    return () => {
      synth.cancel();
    };
  }, [text, enabled, locale, characterId]);
}
