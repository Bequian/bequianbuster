import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Registro } from './registro';
import { Auth } from '../../services/auth';

function formulario(valido = true): NgForm {
  return { invalid: !valido, control: { markAllAsTouched: vi.fn() } } as unknown as NgForm;
}

describe('Registro', () => {
  const auth = { registrar: vi.fn(), login: vi.fn() };
  let fixture: ComponentFixture<Registro>;
  let component: Registro;
  let router: Router;

  /** Completa el formulario con datos ficticios válidos. */
  function completar(confirmacion = 'Clave#2026'): void {
    component['datos'] = { username: ' jugador1 ', email: ' jugador@duoc.cl ', password: 'Clave#2026' };
    component['confirmacion'] = confirmacion;
  }

  beforeEach(async () => {
    auth.registrar.mockReset();
    auth.login.mockReset();
    await TestBed.configureTestingModule({
      imports: [Registro],
      providers: [provideRouter([]), { provide: Auth, useValue: auth }]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Registro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('con el formulario inválido no envía nada', () => {
    const f = formulario(false);
    component['registrar'](f);
    expect(f.control.markAllAsTouched).toHaveBeenCalled();
    expect(auth.registrar).not.toHaveBeenCalled();
  });

  it('si las contraseñas no coinciden no envía nada', () => {
    completar('Distinta#2026');
    const f = formulario();

    component['registrar'](f);

    expect(f.control.markAllAsTouched).toHaveBeenCalled();
    expect(auth.registrar).not.toHaveBeenCalled();
  });

  it('registra la cuenta, inicia sesión automáticamente y va al catálogo', () => {
    auth.registrar.mockReturnValue(of({ id: 9, username: 'jugador1', email: 'jugador@duoc.cl', rol: 'CLIENTE' }));
    auth.login.mockReturnValue(of({ usuario: 'jugador1', rol: 'CLIENTE', credenciales: 'ficticia' }));
    completar();

    component['registrar'](formulario());

    expect(auth.registrar).toHaveBeenCalledWith({
      username: 'jugador1', email: 'jugador@duoc.cl', password: 'Clave#2026'
    });
    expect(auth.login).toHaveBeenCalledWith('jugador1', 'Clave#2026');
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
  });

  it('un 400 muestra el mensaje y los errores por campo del backend', () => {
    auth.registrar.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 400, error: { mensaje: 'Solicitud inválida', campos: { email: 'Correo inválido' } }
    })));
    completar();

    component['registrar'](formulario());

    expect(component['error']()).toBe('Solicitud inválida');
    expect(component['erroresCampos']()).toEqual({ email: 'Correo inválido' });
    expect(auth.login).not.toHaveBeenCalled();
  });

  it.each([
    { status: 400, mensaje: 'Revisa los datos ingresados.' },
    { status: 409, mensaje: 'El nombre de usuario o el correo ya están registrados.' },
    { status: 0,   mensaje: 'No se pudo conectar con el servicio de usuarios.' },
    { status: 500, mensaje: 'Error inesperado (500).' }
  ])('un error $status muestra "$mensaje"', ({ status, mensaje }) => {
    auth.registrar.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));
    completar();

    component['registrar'](formulario());
    fixture.detectChanges();

    expect(component['enviando']()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(mensaje);
  });
});