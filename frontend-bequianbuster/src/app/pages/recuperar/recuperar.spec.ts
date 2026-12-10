import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Recuperar } from './recuperar';

describe('Recuperar contraseña (simulada)', () => {
  let fixture: ComponentFixture<Recuperar>;
  let vista: HTMLElement;

  async function escribirCorreo(valor: string): Promise<void> {
    const input = vista.querySelector('#email') as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  function enviar(): void {
    vista.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recuperar],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Recuperar);
    fixture.detectChanges();
    await fixture.whenStable();
    vista = fixture.nativeElement;
  });

  afterEach(() => vi.useRealTimers());

  it('sin correo no envía y pide ingresarlo', () => {
    enviar();

    expect(vista.querySelector('#email')!.classList).toContain('is-invalid');
    expect(vista.textContent).toContain('Ingresa tu correo.');
    expect(vista.textContent).not.toContain('recibirás un correo');
  });

  it('un correo con formato inválido no se envía', async () => {
    await escribirCorreo('jugador@duoc');

    enviar();

    expect(vista.textContent).toContain('Ingresa un correo válido');
    expect(vista.textContent).not.toContain('Enviando...');
  });

  it('con un correo válido simula el envío y muestra la confirmación', async () => {
    await escribirCorreo('jugador@duoc.cl');
    vi.useFakeTimers();

    enviar();
    expect(vista.textContent).toContain('Enviando...');
    expect((vista.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(true);

    vi.advanceTimersByTime(1200);
    fixture.detectChanges();

    expect(vista.textContent).toContain('recibirás un correo');
    expect(vista.textContent).toContain('jugador@duoc.cl');
  });
});