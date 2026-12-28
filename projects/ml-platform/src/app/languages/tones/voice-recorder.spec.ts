import { Injector, DestroyableInjector } from '@angular/core';
import { fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { MAX_RECORDING_SECONDS, VOICE_CAPTURE_PLATFORM, VoiceCapturePlatform, VoiceRecorder } from './voice-recorder';

describe('VoiceRecorder', () => {
  let voice: VoiceRecorder;
  let injector: DestroyableInjector;
  let platform: jasmine.SpyObj<VoiceCapturePlatform>;
  let track: { stop: jasmine.Spy; onended: (() => void) | null };
  let recorder: {
    state: string; mimeType: string; start: jasmine.Spy; stop: jasmine.Spy;
    onstart: (() => void) | null;
    ondataavailable: ((event: { data: Blob }) => void) | null;
    onstop: (() => void) | null; onerror: (() => void) | null;
  };
  let stream: MediaStream;
  let now: number;
  let urlId: number;

  beforeEach(() => {
    now = 0;
    urlId = 0;
    track = { stop: jasmine.createSpy('track.stop'), onended: null };
    stream = { getTracks: () => [track] } as unknown as MediaStream;
    recorder = {
      state: 'inactive', mimeType: 'audio/webm',
      start: jasmine.createSpy('start').and.callFake(() => { recorder.state = 'recording'; recorder.onstart?.(); }),
      stop: jasmine.createSpy('stop').and.callFake(() => { recorder.state = 'inactive'; }),
      onstart: null, ondataavailable: null, onstop: null, onerror: null,
    };
    platform = jasmine.createSpyObj<VoiceCapturePlatform>('platform', ['open', 'createRecorder', 'createUrl', 'revokeUrl', 'now']);
    platform.open.and.resolveTo(stream);
    platform.createRecorder.and.returnValue(recorder as unknown as MediaRecorder);
    platform.createUrl.and.callFake(() => 'blob:attempt-' + ++urlId);
    platform.now.and.callFake(() => now);
    injector = Injector.create({ providers: [VoiceRecorder, { provide: VOICE_CAPTURE_PLATFORM, useValue: platform }] });
    voice = injector.get(VoiceRecorder);
  });

  afterEach(() => injector.destroy());

  function start() {
    void voice.start();
    flushMicrotasks();
    expect(voice.state()).toBe('recording');
  }

  function finish() {
    recorder.ondataavailable?.({ data: new Blob(['audio'], { type: 'audio/webm' }) });
    recorder.onstop?.();
  }

  it('opens only on request and stops hardware before final data arrives', fakeAsync(() => {
    expect(platform.open).not.toHaveBeenCalled();
    start();
    now = 2100;
    tick(200);
    expect(voice.seconds()).toBe(2.1);
    voice.stop();
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(voice.state()).toBe('finishing');
    finish();
    expect(voice.state()).toBe('idle');
    expect(voice.attempts()).toEqual([jasmine.objectContaining({ id: 1, url: 'blob:attempt-1', duration: 2.1 })]);
    expect(voice.attempts()[0].blob.size).toBe(5);
    voice.discard(1);
    expect(platform.revokeUrl).toHaveBeenCalledWith('blob:attempt-1');
    expect(voice.attempts()).toEqual([]);
  }));

  it('waits for recorder readiness and accepts a subsecond recording', fakeAsync(() => {
    recorder.start.and.callFake(() => { recorder.state = 'recording'; });
    void voice.start('compare:02:v1');
    flushMicrotasks();
    expect(voice.state()).toBe('preparing');
    now = 180;
    recorder.onstart?.();
    expect(voice.state()).toBe('recording');
    now = 530;
    tick(100);
    expect(voice.seconds()).toBe(0.5);
    voice.stop();
    finish();
    expect(voice.attempts()[0].duration).toBeCloseTo(0.53, 2);
    expect(voice.attempts()[0].context).toBe('compare:02:v1');
    expect(track.stop).toHaveBeenCalledTimes(1);
  }));

  it('cancels initialization, ignoring a late start event', fakeAsync(() => {
    recorder.start.and.callFake(() => { recorder.state = 'recording'; });
    void voice.start();
    flushMicrotasks();
    const late = recorder.onstart!;
    expect(voice.state()).toBe('preparing');
    voice.stop();
    late();
    expect(voice.state()).toBe('idle');
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(voice.attempts()).toEqual([]);
  }));

  it('releases the microphone if the recorder never confirms readiness', fakeAsync(() => {
    recorder.start.and.callFake(() => { recorder.state = 'recording'; });
    void voice.start();
    flushMicrotasks();
    expect(voice.state()).toBe('preparing');
    tick(3000);
    expect(voice.state()).toBe('idle');
    expect(voice.error()).toContain('não ficou pronto');
    expect(track.stop).toHaveBeenCalledTimes(1);
  }));

  it('automatically stops at the recording limit and retains only two attempts', fakeAsync(() => {
    for (let i = 0; i < 3; i++) {
      start();
      now += MAX_RECORDING_SECONDS * 1000;
      tick(MAX_RECORDING_SECONDS * 1000);
      expect(voice.state()).toBe('finishing');
      finish();
    }
    expect(voice.attempts().map(attempt => attempt.id)).toEqual([2, 3]);
    expect(platform.revokeUrl).toHaveBeenCalledWith('blob:attempt-1');
    voice.ngOnDestroy();
    expect(platform.revokeUrl).toHaveBeenCalledWith('blob:attempt-2');
    expect(platform.revokeUrl).toHaveBeenCalledWith('blob:attempt-3');
  }));

  it('tags an attempt at capture time and keeps only the last two across modalities', fakeAsync(() => {
    for (const context of ['explore', 'compare:01:v1', 'compare:02:v1']) {
      void voice.start(context);
      flushMicrotasks();
      now += 500;
      voice.stop();
      finish();
    }
    expect(voice.attempts().map(attempt => attempt.context)).toEqual(['compare:01:v1', 'compare:02:v1']);
    expect(platform.revokeUrl).toHaveBeenCalledWith('blob:attempt-1');
  }));

  for (const [name, message] of [
    ['NotAllowedError', 'permissão'], ['NotFoundError', 'Nenhum microfone'], ['NotReadableError', 'acessar o microfone'],
  ]) {
    it('recovers from ' + name, fakeAsync(() => {
      platform.open.and.rejectWith({ name });
      void voice.start();
      flushMicrotasks();
      expect(voice.state()).toBe('idle');
      expect(voice.error()).toContain(message);
      platform.open.and.resolveTo(stream);
      start();
      voice.reset();
    }));
  }

  it('releases a late stream after cancel or navigation', fakeAsync(() => {
    let resolve!: (stream: MediaStream) => void;
    platform.open.and.returnValue(new Promise(done => { resolve = done; }));
    void voice.start();
    expect(voice.state()).toBe('requesting');
    voice.ngOnDestroy();
    resolve(stream);
    flushMicrotasks();
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(platform.createRecorder).not.toHaveBeenCalled();
  }));

  it('releases resources on recorder error or device interruption', fakeAsync(() => {
    start();
    track.onended?.();
    expect(voice.error()).toContain('interrompido');
    expect(track.stop).toHaveBeenCalledTimes(1);
    start();
    recorder.onerror?.();
    expect(voice.state()).toBe('idle');
    expect(track.stop).toHaveBeenCalledTimes(2);
    expect(voice.attempts()).toEqual([]);
  }));

  it('discards active capture when leaving and rejects empty audio', fakeAsync(() => {
    start();
    voice.stop();
    recorder.onstop?.();
    expect(voice.error()).toContain('Nenhum áudio');
    start();
    voice.ngOnDestroy();
    expect(track.stop).toHaveBeenCalledTimes(2);
    expect(recorder.ondataavailable).toBeNull();
    expect(voice.attempts()).toEqual([]);
  }));

  it('recovers when final data never arrives', fakeAsync(() => {
    start();
    voice.stop();
    tick(3000);
    expect(voice.state()).toBe('idle');
    expect(voice.error()).toContain('finalizar');
    expect(track.stop).toHaveBeenCalledTimes(1);
  }));
});
