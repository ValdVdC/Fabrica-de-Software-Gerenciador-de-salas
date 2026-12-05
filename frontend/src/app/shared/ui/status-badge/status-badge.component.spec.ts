import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

@Component({
  standalone: true,
  imports: [StatusBadgeComponent],
  template: `
    <sigaas-status-badge variante="warning" texto="Sugestão pendente" icone="clock" />
    <sigaas-status-badge variante="danger" texto="Conflito de horário" icone="alert" />
  `,
})
class BadgeHostComponent {}

describe('StatusBadgeComponent (TDD)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BadgeHostComponent],
    }).compileComponents();
  });

  it('deve renderizar icone Lucide com aria-hidden e texto semantico sem emojis', () => {
    const fixture = TestBed.createComponent(BadgeHostComponent);
    fixture.detectChanges();

    const badges = fixture.nativeElement.querySelectorAll('.sigaas-badge');
    expect(badges.length).toBe(2);
    expect(badges[0].classList.contains('sigaas-badge--warning')).toBeTrue();
    expect(badges[0].textContent).toContain('Sugestão pendente');

    const icons = fixture.nativeElement.querySelectorAll('lucide-angular');
    expect(icons.length).toBe(2);
    icons.forEach((icon: Element) => {
      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
