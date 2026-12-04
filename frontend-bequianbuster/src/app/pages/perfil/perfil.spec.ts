import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';

import { Perfil } from './perfil';
import { Auth } from '../../services/auth';
import { Cuenta } from '../../models/cuenta';

function formulario(valido = true): NgForm {
  return {
    invalid: !valido,
    control: { markAllAsTouched: vi.fn() },
    resetForm: vi.fn()
  } as unknown as NgForm;
}

describe('Perfil', () => {
  const cuenta: Cuenta = { id: 2, username: 'cliente1', email: 'c1@duoc.cl', rol: 'CLIENTE' };
  const auth = { cuenta: vi.fn(), actualizarPerfil: vi.fn() };
  let fixture: ComponentFixture<Perfil>;
  let component: Perfil;

  /** Crea la pantalla; ngOnInit pide la cuenta al iniciar. */
  async function crear(respuesta: Observable<Cuenta> = of(cuenta)): Promise<void> {
    auth.cuenta.mockReturnValue(respuesta);
    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
    await fixture.whenStable();
  }

  beforeEach(async () => {
    auth.cuenta.mockReset();
    auth.actualizarPerfil.mockReset();
    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [{ provide: Auth, useValue: auth }]
    }).compileComponents();
  });

  it('al abrir carga la cuenta y precarga el correo', async () => {
    await crear();
    expect(component['cuenta']()).toEqual(cuenta);
    expect(component['email']).toBe('c1@duoc.cl');
    expect(component['cargando']()).toBe(false);
  });

  it('si no puede cargar la cuenta muestra un aviso', async () => {
    await crear(throwError(() => new HttpErrorResponse({ status: 0 })));
    fixture.detectChanges();

    expect(component['cargando']()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar los datos de tu cuenta.');
  });

  it('con el formulario inválido no guarda', async () => {
    await crear();
    const f = formulario(false);

    component['guardar'](f);

    expect(f.control.markAllAsTouched).toHaveBeenCalled();
    expect(auth.actualizarPerfil).not.toHaveBeenCalled();
  });

  it('no guarda si la contraseña nueva y su confirmación no coinciden', async () => {
    await crear();
    component['cambiarPassword'] = true;
    component['passwordNueva'] = 'Nueva#2026';
    component['confirmacion'] = 'Otra#2026';

    component['guardar'](formulario());

    expect(auth.actualizarPerfil).not.toHaveBeenCalled();
  });

  it('cambiar solo el correo no envía contraseñas', async () => {
    await crear();
    auth.actualizarPerfil.mockReturnValue(of({ ...cuenta, email: 'nuevo@duoc.cl' }));
    component['email'] = '  nuevo@duoc.cl ';
    const f = formulario();

    component['guardar'](f);

    expect(auth.actualizarPerfil).toHaveBeenCalledWith({ email: 'nuevo@duoc.cl' });
    expect(component['exito']()).toBe('Perfil actualizado correctamente.');
    expect(f.resetForm).toHaveBeenCalledWith({ email: 'nuevo@duoc.cl' });
  });

  it('cambiar la contraseña envía la actual y la nueva, y luego limpia los campos', async () => {
    await crear();
    auth.actualizarPerfil.mockReturnValue(of(cuenta));
    component['cambiarPassword'] = true;
    component['passwordActual'] = 'Actual#2026';
    component['passwordNueva'] = 'Nueva#2026';
    component['confirmacion'] = 'Nueva#2026';

    component['guardar'](formulario());

    expect(auth.actualizarPerfil).toHaveBeenCalledWith({
      email: 'c1@duoc.cl', passwordActual: 'Actual#2026', passwordNueva: 'Nueva#2026'
    });
    expect(component['exito']()).toBe('Perfil y contraseña actualizados correctamente.');
    expect(component['cambiarPassword']).toBe(false);
    expect(component['passwordActual']).toBe('');
    expect(component['passwordNueva']).toBe('');
  });

  it.each([
    { status: 409, cuerpo: null, mensaje: 'Ese correo ya está registrado en otra cuenta.' },
    { status: 0,   cuerpo: null, mensaje: 'No se pudo conectar con el servicio de usuarios.' },
    { status: 400, cuerpo: { mensaje: 'La contraseña actual no es correcta' }, mensaje: 'La contraseña actual no es correcta' },
    { status: 500, cuerpo: null, mensaje: 'Error inesperado (500).' }
  ])('un error $status muestra "$mensaje"', async ({ status, cuerpo, mensaje }) => {
    await crear();
    auth.actualizarPerfil.mockReturnValue(throwError(() => new HttpErrorResponse({ status, error: cuerpo })));

    component['guardar'](formulario());
    fixture.detectChanges();

    expect(component['guardando']()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(mensaje);
  });

  it('un 400 con errores por campo los deja disponibles para el formulario', async () => {
    await crear();
    auth.actualizarPerfil.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 400, error: { mensaje: 'Solicitud inválida', campos: { email: 'Correo inválido' } }
    })));

    component['guardar'](formulario());

    expect(component['erroresCampos']()).toEqual({ email: 'Correo inválido' });
  });
});