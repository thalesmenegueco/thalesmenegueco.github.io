import { Injectable, InjectionToken, OnDestroy, inject, signal } from '@angular/core';

export const MAX_RECORDING_SECONDS = 10;
export type CaptureState = 'idle' | 'requesting' | 'preparing' | 'recording' | 'finishing';
export interface VoiceAttempt {
  id: number;
  context: string;
  url: string;
  blob: Blob;
  duration: number;
}

/** Browser boundary. Access is deferred until a user explicitly requests capture. */
export interface VoiceCapturePlatform {
  open(): Promise<MediaStream>;
  createRecorder(stream: MediaStream): MediaRecorder;
  createUrl(blob: Blob): string;
  revokeUrl(url: string): void;
  now(): number;
}
export const VOICE_CAPTURE_PLATFORM = new InjectionToken<VoiceCapturePlatform>('Voice capture', {
  providedIn: 'root',
  factory: () => ({
    async open() {
      if (typeof window === 'undefined' || !window.isSecureContext ||
          !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('unsupported');
      }
      return navigator.mediaDevices.getUserMedia({ audio: { channelCount: { ideal: 1 } }, video: false });
    },
    // Let the browser select its supported audio container/codec.
    createRecorder: stream => new MediaRecorder(stream),
    createUrl: blob => URL.createObjectURL(blob),
    revokeUrl: url => URL.revokeObjectURL(url),
    now: () => performance.now(),
  }),
});

interface Capture {
  context: string;
  stream?: MediaStream;
  recorder?: MediaRecorder;
  chunks: Blob[];
  started: number;
  duration: number;
  timer?: ReturnType<typeof setInterval>;
  deadline?: ReturnType<typeof setTimeout>;
}

@Injectable()
export class VoiceRecorder implements OnDestroy {
  private readonly platform = inject(VOICE_CAPTURE_PLATFORM);
  private readonly stateValue = signal<CaptureState>('idle');
  private readonly secondsValue = signal(0);
  private readonly errorValue = signal('');
  private readonly attemptsValue = signal<readonly VoiceAttempt[]>([]);
  readonly state = this.stateValue.asReadonly();
  readonly seconds = this.secondsValue.asReadonly();
  readonly error = this.errorValue.asReadonly();
  readonly attempts = this.attemptsValue.asReadonly();
  private active?: Capture;
  private nextId = 0;
  private destroyed = false;

  async start(context = 'explore'): Promise<void> {
    if (this.destroyed || this.active) return;
    const capture: Capture = { context, chunks: [], started: 0, duration: 0 };
    this.active = capture;
    this.secondsValue.set(0);
    this.errorValue.set('');
    this.stateValue.set('requesting');
    try {
      const stream = await this.platform.open();
      if (this.active !== capture) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      capture.stream = stream;
      const recorder = this.platform.createRecorder(stream);
      capture.recorder = recorder;
      recorder.ondataavailable = event => {
        if (this.active === capture && event.data.size) capture.chunks.push(event.data);
      };
      recorder.onerror = () => this.fail(capture, 'A gravação foi interrompida. Tente novamente.');
      recorder.onstop = () => this.finish(capture);
      stream.getTracks().forEach(track => {
        track.onended = () => this.fail(capture, 'O microfone foi desconectado ou interrompido.');
      });
      // MediaRecorder.start() returning is not the same as the recording
      // having started. Wait for the start event before telling the learner to speak.
      recorder.onstart = () => {
        if (this.active !== capture || this.state() !== 'preparing') return;
        this.clearTimers(capture);
        const updateElapsed = () => {
          if (this.active === capture) this.secondsValue.set(Math.min(MAX_RECORDING_SECONDS,
            Math.floor((this.platform.now() - capture.started) / 100) / 10));
        };
        this.stateValue.set('recording');
        updateElapsed();
        capture.timer = setInterval(updateElapsed, 100);
        const remaining = Math.max(0, MAX_RECORDING_SECONDS * 1000 - (this.platform.now() - capture.started));
        capture.deadline = setTimeout(() => this.stop(), remaining);
      };
      this.stateValue.set('preparing');
      capture.started = this.platform.now();
      capture.deadline = setTimeout(() => this.fail(capture, 'O microfone não ficou pronto. Tente novamente.'), 3000);
      recorder.start();
    } catch (error) {
      if (this.active === capture) this.fail(capture, this.describeError(error));
    }
  }

  stop(): void {
    const capture = this.active;
    if (!capture) return;
    if (this.state() === 'requesting' || this.state() === 'preparing') {
      this.release(capture);
      return;
    }
    if (this.state() !== 'recording') return;
    capture.duration = Math.min(MAX_RECORDING_SECONDS, Math.max(0, (this.platform.now() - capture.started) / 1000));
    this.secondsValue.set(Math.floor(capture.duration * 10) / 10);
    this.stateValue.set('finishing');
    this.clearTimers(capture);
    try {
      capture.recorder!.stop();
      // Release hardware as soon as the user stops. Final data arrives asynchronously.
      this.stopTracks(capture);
      if (this.active === capture) {
        capture.deadline = setTimeout(() => this.fail(capture, 'Não foi possível finalizar a gravação. Tente novamente.'), 3000);
      }
    } catch {
      this.fail(capture, 'Não foi possível finalizar a gravação. Tente novamente.');
    }
  }

  discard(id: number): void {
    const attempt = this.attempts().find(item => item.id === id);
    if (!attempt) return;
    this.platform.revokeUrl(attempt.url);
    this.attemptsValue.update(items => items.filter(item => item.id !== id));
  }

  reset(): void {
    if (this.active) this.release(this.active);
    this.attempts().forEach(item => this.platform.revokeUrl(item.url));
    this.attemptsValue.set([]);
    this.errorValue.set('');
    this.secondsValue.set(0);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.reset();
  }

  private finish(capture: Capture): void {
    if (this.active !== capture) return;
    if (this.state() !== 'finishing') {
      this.fail(capture, 'A gravação foi interrompida. Tente novamente.');
      return;
    }
    try {
      const blob = new Blob(capture.chunks, { type: capture.recorder?.mimeType || capture.chunks[0]?.type });
      if (!blob.size) {
        this.fail(capture, 'Nenhum áudio foi capturado. Tente novamente.');
        return;
      }
      const attempt = { id: ++this.nextId, context: capture.context, url: this.platform.createUrl(blob), blob, duration: capture.duration };
      const items = [...this.attempts(), attempt];
      if (items.length > 2) this.platform.revokeUrl(items.shift()!.url);
      this.attemptsValue.set(items);
      this.release(capture);
    } catch {
      this.fail(capture, 'Não foi possível preparar o áudio para reprodução.');
    }
  }

  private fail(capture: Capture, message: string): void {
    if (this.active !== capture) return;
    this.release(capture);
    this.errorValue.set(message);
  }

  private clearTimers(capture: Capture): void {
    clearInterval(capture.timer);
    clearTimeout(capture.deadline);
  }

  private stopTracks(capture: Capture): void {
    capture.stream?.getTracks().forEach(track => {
      track.onended = null;
      track.stop();
    });
    capture.stream = undefined;
  }

  private release(capture: Capture): void {
    this.active = undefined;
    this.clearTimers(capture);
    const recorder = capture.recorder;
    if (recorder) {
      recorder.onstart = null;
      recorder.ondataavailable = null;
      recorder.onerror = null;
      recorder.onstop = null;
      if (recorder.state !== 'inactive') {
        try { recorder.stop(); } catch { /* Hardware still released below. */ }
      }
    }
    this.stopTracks(capture);
    capture.chunks = [];
    this.stateValue.set('idle');
    this.secondsValue.set(0);
  }

  private describeError(error: unknown): string {
    const name = (error as { name?: string } | null)?.name;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      return 'A permissão do microfone não foi concedida. Confira as permissões do navegador.';
    }
    if (name === 'NotFoundError') return 'Nenhum microfone foi encontrado. Conecte um e tente novamente.';
    if (name === 'NotReadableError') return 'Não foi possível acessar o microfone. Confira se está disponível.';
    if ((error as Error | null)?.message === 'unsupported') {
      return 'A gravação precisa de um navegador compatível e uma conexão segura (HTTPS ou localhost).';
    }
    return 'Não foi possível iniciar a gravação. Tente novamente.';
  }
}
