import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Login } from './login';
import { Auth } from '../../services/auth';

/** NgForm de prueba: solo lo que usa el componente. */
function formulario(valido = true): NgForm {
  return { invalid: !valido, control: { markAllAsTouched: vi.fn() } } as unknown as NgForm;
}

describe('Login', () => {
  const auth = { login: vi.fn() };
  let fixture: ComponentFixture<Login>;
  let component: Login;
  let router: Router;

  beforeEach(async () => {
    auth.login.mockReset();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), { provide: Auth, useValue: auth }]
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('con el formulario inválido marca los campos y no llama al backend', () => {
    const f = formulario(false);

    component['ingresar'](f);

    expect(f.control.markAllAsTouched).toHaveBeenCalled();
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('con credenciales válidas inicia sesión (usuario sin espacios) y va al catálogo', () => {
    auth.login.mockReturnValue(of({ usuario: 'admin', rol: 'ADMIN', credenciales: 'ficticia' }));
    component['usuario'] = '  admin ';
    component['password'] = 'Clave#2026';

    component['ingresar'](formulario());

    expect(auth.login).toHaveBeenCalledWith('admin', 'Clave#2026');
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
  });

  it.each([
    { status: 401, mensaje: 'Usuario o contraseña incorrectos.' },
    { status: 0,   mensaje: 'No se pudo conectar con el servicio de usuarios.' },
    { status: 500, mensaje: 'Error inesperado (500).' }
  ])('un error $status muestra "$mensaje" en la pantalla', ({ status, mensaje }) => {
    auth.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

    component['ingresar'](formulario());
    fixture.detectChanges();

    expect(component['enviando']()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(mensaje);
    expect(router.navigate).not.toHaveBeenCalled();
  });
});