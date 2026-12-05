import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Início');
    expect(compiled.querySelector('.operator-summary')?.textContent).toContain('Débora');
    expect(compiled.querySelector('.week-summary strong')?.textContent).toContain('Semana');
  });

  it('should update the selected bottom navigation item', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const checklistButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('nav button'),
    ).find((button) => button.textContent?.includes('Checklist')) as HTMLButtonElement;

    checklistButton.click();
    fixture.detectChanges();

    expect(checklistButton.getAttribute('aria-current')).toBe('page');
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Checklist');
  });
});
