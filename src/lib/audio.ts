export type AudioEngineMode = 'studio' | 'device';

const clientAudioCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;
let stopFlag = false;

export function stopAllAudio() {
  stopFlag = true;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function getAmericanVoice(hint?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const isMale = hint === 'Puck' || hint === 'Charon' || hint === 'Fenrir';
  if (isMale) {
    return (
      voices.find((v) => v.lang === 'en-US' && /alex|guy|david|mark|aaron|daniel|fred|tom/i.test(v.name)) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang.startsWith('en')) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang === 'en-US' && /samantha|allison|aria|google us|ava|zoe|victoria|karen/i.test(v.name)) ||
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
}

export function speakWithDevice(
  text: string,
  rate = 1,
  hint?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr'
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = Math.max(0.55, Math.min(1.4, rate));
    utterance.pitch = hint === 'Puck' || hint === 'Charon' ? 0.92 : hint === 'Zephyr' ? 1.08 : 1.0;
    const voice = getAmericanVoice(hint);
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export async function fetchStudioTtsUrl(params: {
  mode?: 'single' | 'dialogue';
  text?: string;
  voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  lines?: Array<{
    speaker: string;
    text: string;
    voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  }>;
}): Promise<string> {
  const cacheKey = JSON.stringify(params);
  const cached = clientAudioCache.get(cacheKey);
  if (cached) return cached;

  const res = await fetch('/api/ai/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode: params.mode || 'single',
      text: params.text,
      voice: params.voice || 'Kore',
      lines: params.lines,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.data) {
    throw new Error(payload.error || 'Studio audio unavailable right now.');
  }

  const dataUrl = `data:${payload.mimeType || 'audio/wav'};base64,${payload.data}`;
  clientAudioCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export function playAudioUrl(url: string, rate = 1): Promise<void> {
  return new Promise((resolve, reject) => {
    stopAllAudio();
    stopFlag = false;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.6, Math.min(1.5, rate));
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('Audio playback failed.'));
    };
    audio.play().catch((err) => {
      if (currentAudio === audio) currentAudio = null;
      reject(err);
    });
  });
}

export async function speakLine(options: {
  text: string;
  voice?: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  rate?: number;
  engine?: AudioEngineMode;
  onFallback?: (msg: string) => void;
}): Promise<void> {
  stopAllAudio();
  stopFlag = false;
  const rate = options.rate ?? 1;
  if (options.engine === 'device') {
    await speakWithDevice(options.text, rate, options.voice);
    return;
  }
  try {
    const url = await fetchStudioTtsUrl({
      mode: 'single',
      text: options.text,
      voice: options.voice || 'Kore',
    });
    if (stopFlag) return;
    await playAudioUrl(url, rate);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Studio voice unavailable.';
    options.onFallback?.(msg);
    await speakWithDevice(options.text, rate, options.voice);
  }
}

export async function playConversationSequence(options: {
  lines: Array<{
    id: string;
    speaker: string;
    text: string;
    voice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  }>;
  rate?: number;
  engine?: AudioEngineMode;
  onActiveLine?: (lineId: string | null) => void;
  onFallback?: (msg: string) => void;
}): Promise<void> {
  stopAllAudio();
  stopFlag = false;
  const rate = options.rate ?? 1;

  for (const line of options.lines) {
    if (stopFlag) break;
    options.onActiveLine?.(line.id);
    if (options.engine === 'device') {
      await speakWithDevice(line.text, rate, line.voice);
    } else {
      try {
        const url = await fetchStudioTtsUrl({
          mode: 'single',
          text: line.text,
          voice: line.voice,
        });
        if (stopFlag) break;
        await playAudioUrl(url, rate);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Studio voice unavailable.';
        options.onFallback?.(msg);
        await speakWithDevice(line.text, rate, line.voice);
      }
    }
    if (stopFlag) break;
    await new Promise((r) => setTimeout(r, 240));
  }
  options.onActiveLine?.(null);
}
