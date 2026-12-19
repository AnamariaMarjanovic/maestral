import { TestBed } from '@angular/core/testing';
import { MsLiveAnnouncer } from './live-announcer';

describe('MsLiveAnnouncer', () => {
  const region = (politeness: string) =>
    document.querySelector<HTMLElement>(`[data-ms-live-announcer="${politeness}"]`);

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('creates one hidden polite live region and fills it after a short delay', () => {
    const announcer = TestBed.inject(MsLiveAnnouncer);
    announcer.announce('Message sent');
    const polite = region('polite')!;
    expect(polite.getAttribute('aria-live')).toBe('polite');
    expect(polite.getAttribute('aria-atomic')).toBe('true');
    expect(polite.classList).toContain('ms-visually-hidden');
    expect(polite.textContent).toBe('');
    vi.advanceTimersByTime(100);
    expect(polite.textContent).toBe('Message sent');
  });

  it('reuses the region and repeats the same message', () => {
    const announcer = TestBed.inject(MsLiveAnnouncer);
    announcer.announce('Saved');
    vi.advanceTimersByTime(100);
    announcer.announce('Saved');
    expect(region('polite')!.textContent).toBe('');
    vi.advanceTimersByTime(100);
    expect(region('polite')!.textContent).toBe('Saved');
    expect(document.querySelectorAll('[data-ms-live-announcer="polite"]').length).toBe(1);
  });

  it('uses a separate assertive region for urgent messages', () => {
    TestBed.inject(MsLiveAnnouncer).announce('Connection lost', 'assertive');
    vi.advanceTimersByTime(100);
    expect(region('assertive')!.getAttribute('aria-live')).toBe('assertive');
    expect(region('assertive')!.textContent).toBe('Connection lost');
  });

  it('removes its regions when the app is destroyed', () => {
    TestBed.inject(MsLiveAnnouncer).announce('Hello');
    TestBed.resetTestingModule();
    expect(region('polite')).toBeNull();
  });
});
