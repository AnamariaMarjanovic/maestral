import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MsLiveAnnouncer } from 'maestral/live-announcer';
import { MsButton } from './button';

@Component({
  imports: [MsButton],
  template: `
    <button msButton id="default">Save</button>
    <button msButton id="danger" variant="danger" size="lg">Delete</button>
    <a msButton id="link" variant="secondary" href="/docs">Docs</a>
  `,
})
class Host {}

describe('MsButton', () => {
  let root: HTMLElement;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    root = fixture.nativeElement;
  });

  const el = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;

  it('adds the button class to the native element', () => {
    expect(el('default').classList).toContain('ms-button');
    expect(el('default').tagName).toBe('BUTTON');
  });

  it('defaults to the primary variant and medium size', () => {
    expect(el('default').dataset['variant']).toBe('primary');
    expect(el('default').dataset['size']).toBe('md');
  });

  it('reflects variant and size as data attributes', () => {
    expect(el('danger').dataset['variant']).toBe('danger');
    expect(el('danger').dataset['size']).toBe('lg');
  });

  it('works on links and keeps them links', () => {
    expect(el('link').tagName).toBe('A');
    expect(el('link').getAttribute('href')).toBe('/docs');
    expect(el('link').classList).toContain('ms-button');
  });
});

@Component({
  imports: [MsButton],
  template: `
    <form (submit)="$event.preventDefault(); submits = submits + 1">
      <button msButton id="save" type="submit" [loading]="saving()" loadingLabel="Saving…" (click)="clicks = clicks + 1">
        Save
      </button>
    </form>
  `,
})
class LoadingHost {
  readonly saving = signal(false);
  clicks = 0;
  submits = 0;
}

describe('MsButton loading', () => {
  async function setup() {
    const announce = vi.fn();
    TestBed.configureTestingModule({ providers: [{ provide: MsLiveAnnouncer, useValue: { announce } }] });
    const fixture = TestBed.createComponent(LoadingHost);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const button = fixture.nativeElement.querySelector('#save') as HTMLButtonElement;
    const setLoading = async (value: boolean) => {
      fixture.componentInstance.saving.set(value);
      await fixture.whenStable();
    };
    return { fixture, button, announce, setLoading };
  }

  it('is not loading by default', async () => {
    const { button, announce } = await setup();
    expect(button.hasAttribute('data-loading')).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    expect(announce).not.toHaveBeenCalled();
  });

  it('marks the button busy without disabling it, so focus stays', async () => {
    const { button, setLoading } = await setup();
    button.focus();
    await setLoading(true);
    expect(button.hasAttribute('data-loading')).toBe(true);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.disabled).toBe(false);
    expect(document.activeElement).toBe(button);
    expect(button.textContent!.trim()).toBe('Save');
  });

  it('ignores clicks and does not submit the form again while loading', async () => {
    const { fixture, button, setLoading } = await setup();
    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);
    expect(fixture.componentInstance.submits).toBe(1);

    await setLoading(true);
    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);
    expect(fixture.componentInstance.submits).toBe(1);

    await setLoading(false);
    button.click();
    expect(fixture.componentInstance.clicks).toBe(2);
    expect(fixture.componentInstance.submits).toBe(2);
  });

  it('announces the loading label once each time loading starts', async () => {
    const { announce, setLoading } = await setup();
    await setLoading(true);
    expect(announce).toHaveBeenCalledExactlyOnceWith('Saving…');
    await setLoading(false);
    await setLoading(true);
    expect(announce).toHaveBeenCalledTimes(2);
  });
});
