import type { AssistantVoiceNote } from './conversation';

/**
 * Voice notes for the assistant composer. A recorder starts on demand,
 * reports the input level about eleven times a second (0–1) for the live
 * waveform, and either stops into an `AssistantVoiceNote` or cancels.
 *
 * `createMicrophoneRecorder()` records for real with `getUserMedia` and
 * `MediaRecorder`; `start()` rejects when the browser has no microphone or the
 * person refuses access (the composer then says so and stays usable).
 * `createSimulatedRecorder()` draws a believable waveform without asking for
 * the microphone, for demos and tests.
 */
export interface AssistantVoiceRecording {
  /** Stops and returns the note. */
  stop(): Promise<AssistantVoiceNote>;
  /** Stops and throws the recording away. */
  cancel(): void;
}

export interface AssistantVoiceRecorder {
  start(onLevel: (level: number) => void): Promise<AssistantVoiceRecording>;
}

/** Why recording could not start: the person said no, or there is no way to record here. */
export type AssistantVoiceError = 'denied' | 'unavailable';

/** Reads a recorder's rejection as `denied` (permission refused) or `unavailable`. */
export function assistantVoiceError(error: unknown): AssistantVoiceError {
  const name = (error as { name?: string } | null)?.name ?? '';
  return name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError' ? 'denied' : 'unavailable';
}

/** Folds level samples into `count` waveform bars (the loudest sample of each slice). */
function assistantVoiceBars(samples: readonly number[], count = 30): number[] {
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i * samples.length) / count);
    const to = Math.floor(((i + 1) * samples.length) / count) || undefined;
    const slice = samples.slice(from, to);
    return slice.length ? Math.max(...slice) : 0.15;
  });
}

/** A duration as the voice note shows it: "0:03", "1:12". */
export function formatAssistantVoiceTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const SAMPLE_MS = 90;

/** Records from the microphone. Each note carries an object URL of the audio. */
export function createMicrophoneRecorder(): AssistantVoiceRecorder {
  return {
    async start(onLevel) {
      const media = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
      if (!media?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw Object.assign(new Error('Recording is not supported here'), { name: 'NotSupportedError' });
      }
      const stream = await media.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const AudioCtx: typeof AudioContext | undefined =
        typeof window !== 'undefined' ? window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : undefined;
      const ctx = AudioCtx ? new AudioCtx() : null;
      const analyser = ctx?.createAnalyser();
      if (ctx && analyser) {
        analyser.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(analyser);
      }
      const buf = analyser ? new Uint8Array(analyser.fftSize) : null;
      const samples: number[] = [];
      const started = Date.now();
      const timer = setInterval(() => {
        let level = 0;
        if (analyser && buf) {
          analyser.getByteTimeDomainData(buf);
          let sum = 0;
          for (const v of buf) sum += ((v - 128) / 128) ** 2;
          level = Math.min(1, Math.sqrt(sum / buf.length) * 4);
        }
        samples.push(level);
        onLevel(level);
      }, SAMPLE_MS);
      recorder.start();
      const release = () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        void ctx?.close();
      };
      return {
        stop: () =>
          new Promise<AssistantVoiceNote>((resolve) => {
            const duration = Math.max(1, Math.round((Date.now() - started) / 1000));
            recorder.onstop = () => {
              release();
              const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
              resolve({ duration, bars: assistantVoiceBars(samples), url: URL.createObjectURL(blob) });
            };
            recorder.stop();
          }),
        cancel: () => {
          recorder.onstop = release;
          if (recorder.state !== 'inactive') recorder.stop();
          else release();
        },
      };
    },
  };
}

/** Draws a waveform without the microphone (demos, tests and previews). */
export function createSimulatedRecorder(random: () => number = Math.random): AssistantVoiceRecorder {
  return {
    async start(onLevel) {
      const samples: number[] = [];
      const started = Date.now();
      let level = 0.3;
      const timer = setInterval(() => {
        level = Math.max(0.08, Math.min(1, level + (random() - 0.5) * 0.55));
        const v = random() < 0.15 ? 0.08 : level;
        samples.push(v);
        onLevel(v);
      }, SAMPLE_MS);
      return {
        stop: async () => {
          clearInterval(timer);
          return { duration: Math.max(1, Math.round((Date.now() - started) / 1000)), bars: assistantVoiceBars(samples) };
        },
        cancel: () => clearInterval(timer),
      };
    },
  };
}
