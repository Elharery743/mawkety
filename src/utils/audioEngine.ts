let sharedCtx: AudioContext | null = null;
let activeTimer: number | null = null;
let activeOscillators: OscillatorNode[] = [];

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx) {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function stopAllSynthesizedAudio(): void {
  if (activeTimer !== null) {
    window.clearTimeout(activeTimer);
    activeTimer = null;
  }
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Oscillator already ended
    }
  });
  activeOscillators = [];
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel error
    }
  }
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffsetSec;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.22), now + 0.14);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.14), now + durationSec * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.05);
  activeOscillators.push(osc);
}

/**
 * Gentle Hijaz-inspired chime fallback when no custom Adhan audio/video file is selected.
 */
export function playDefaultAdhanChime(
  isFajr: boolean,
  volume: number,
  onEnded: () => void
): () => void {
  stopAllSynthesizedAudio();
  const ctx = getAudioContext();
  if (!ctx) {
    activeTimer = window.setTimeout(onEnded, 5500);
    return stopAllSynthesizedAudio;
  }

  // Calm Hijaz scale phrases (D4, Eb4, F#4, G4, A4)
  const melody: [number, number, number][] = isFajr
    ? [
        [293.66, 0.0, 1.3],
        [311.13, 1.15, 0.9],
        [369.99, 1.95, 1.4],
        [392.0, 3.25, 1.5],
        [369.99, 4.75, 1.1],
        [311.13, 5.75, 1.1],
        [293.66, 6.75, 2.1],
        [440.0, 8.8, 1.4],
        [392.0, 10.1, 1.2],
        [369.99, 11.2, 1.3],
        [293.66, 12.4, 2.5],
      ]
    : [
        [293.66, 0.0, 1.2],
        [369.99, 1.1, 1.2],
        [392.0, 2.2, 1.5],
        [440.0, 3.6, 1.6],
        [392.0, 5.1, 1.1],
        [369.99, 6.1, 1.3],
        [311.13, 7.3, 1.0],
        [293.66, 8.2, 2.2],
      ];

  melody.forEach(([freq, offset, dur]) => {
    playNote(ctx, freq, offset, dur, volume);
  });

  const lastNote = melody[melody.length - 1];
  const totalMs = Math.ceil((lastNote[1] + lastNote[2] + 0.4) * 1000);
  activeTimer = window.setTimeout(() => {
    activeOscillators = [];
    onEnded();
  }, totalMs);

  return stopAllSynthesizedAudio;
}

/**
 * Plays a gentle two-tone chime and speaks an Arabic reminder message using Web Speech API.
 */
export function playVoiceAlert(
  messageAr: string,
  volume: number,
  onEnded: () => void
): () => void {
  stopAllSynthesizedAudio();
  const ctx = getAudioContext();

  if (ctx) {
    playNote(ctx, 523.25, 0.0, 0.75, volume);
    playNote(ctx, 659.25, 0.45, 1.0, volume * 0.9);
    playNote(ctx, 783.99, 0.95, 1.25, volume * 0.85);
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (activeTimer !== null) {
      window.clearTimeout(activeTimer);
      activeTimer = null;
    }
    onEnded();
  };

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  if (canSpeak) {
    activeTimer = window.setTimeout(() => {
      try {
        const utterance = new SpeechSynthesisUtterance(messageAr);
        utterance.lang = 'ar-EG';
        utterance.rate = 0.92;
        utterance.pitch = 1.0;
        utterance.volume = Math.max(0.1, Math.min(1, volume));

        const voices = window.speechSynthesis.getVoices();
        const arabicVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arabicVoice) {
          utterance.voice = arabicVoice;
        }

        utterance.onend = () => {
          window.setTimeout(finish, 1200);
        };
        utterance.onerror = () => {
          window.setTimeout(finish, 2600);
        };

        window.speechSynthesis.speak(utterance);

        // Safety auto-close if browser speech callbacks stall
        activeTimer = window.setTimeout(finish, 8500);
      } catch {
        activeTimer = window.setTimeout(finish, 3600);
      }
    }, 950);
  } else {
    activeTimer = window.setTimeout(finish, 4200);
  }

  return stopAllSynthesizedAudio;
}
