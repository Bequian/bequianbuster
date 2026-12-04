import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

import { Usuarios } from './usuarios';
import { UsuarioApi } from '../../services/usuario-api';
import { Auth } from '../../services/auth';
import { Cuenta } from '../../models/cuenta';
import { Sesion } from '../../models/sesion';

describe('Usuarios (gestión de cuentas, ADMIN)', () => {
  const admin: Cuenta = { id: 1, username: 'admin', email: 'admin@duoc.cl', rol: 'ADMIN' };
  const cliente1: Cuenta = { id: 2, username: 'cliente1', email: 'c1@duoc.cl', rol: 'CLIENTE' };
  const cliente2: Cuenta = { id: 3, username: 'cliente2', email: 'c2@correo.com', rol: 'CLIENTE' };

  const api = { listar: vi.fn(), cambiarRol: vi.fn(), eliminar: vi.fn() };
  const sesion = signal<Sesion | null>({ usuario: 'admin', rol: 'ADMIN', credenciales: 'ficticia' });

  let fixture: ComponentFixture<Usuarios>;
  let component: Usuarios;

  async function crear(lista: Observable<Cuenta[]> = of([admin, cliente1, cliente2])): Promise<void> {
    api.listar.mockReturnValue(lista);
    fixture = TestBed.createComponent(Usuarios);
    component = fixture.componentInstance;
    await fixture.whenStable();
  }

  beforeEach(async () => {
    Object.values(api).forEach(f => f.mockReset());
    vi.restoreAllMocks();
    await TestBed.configureTestingModule({
      imports: [Usuarios],
      providers: [
        { provide: UsuarioApi, useValue: api },
        { provide: Auth, useValue: { sesion } }
      ]
    }).compileComponents();
  });

  it('carga las cuentas y calcula los indicadores', async () => {
    await crear();
    expect(component['usuarios']()).toHaveLength(3);
    expect(component['totalAdmins']()).toBe(1);
    expect(component['totalClientes']()).toBe(2);
    expect(component['cargando']()).toBe(false);
  });

  it('filtra por texto (usuario o correo) y por rol', async () => {
    await crear();

    component['filtroTexto'].set('  CORREO ');
    expect(component['filtrados']()).toEqual([cliente2]);

    component['filtroTexto'].set('');
    component['filtroRol'].set('ADMIN');
    expect(component['filtrados']()).toEqual([admin]);
  });

  it('reconoce la cuenta propia para no permitir modificarla', async () => {
    await crear();
    expect(component['esPropia'](admin)).toBe(true);
    expect(component['esPropia'](cliente1)).toBe(false);
  });

  it('elegir el mismo rol no llama al backend', async () => {
    await crear();
    component['cambiarRol'](cliente1, 'CLIENTE');
    expect(api.cambiarRol).not.toHaveBeenCalled();
  });

  it('cambiar el rol actualiza la lista y avisa', async () => {
    await crear();
    api.cambiarRol.mockReturnValue(of({ ...cliente1, rol: 'ADMIN' }));

    component['cambiarRol'](cliente1, 'ADMIN');

    expect(api.cambiarRol).toHaveBeenCalledWith(cliente1, 'ADMIN');
    expect(component['totalAdmins']()).toBe(2);
    expect(component['exito']()).toBe('"cliente1" ahora es ADMIN.');
  });

  it('si el backend rechaza el cambio (409), muestra su mensaje y la lista no cambia', async () => {
    await crear();
    api.cambiarRol.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 409, error: { mensaje: 'No se puede quitar el rol al último administrador' }
    })));

    component['cambiarRol'](admin, 'CLIENTE');

    expect(component['error']()).toBe('No se puede quitar el rol al último administrador');
    expect(component['totalAdmins']()).toBe(1);
  });

  it('si se cancela la confirmación, no elimina', async () => {
    await crear();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component['eliminar'](cliente1);

    expect(api.eliminar).not.toHaveBeenCalled();
  });

  it('al confirmar, elimina la cuenta de la lista y avisa', async () => {
    await crear();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.eliminar.mockReturnValue(of(null));

    component['eliminar'](cliente1);
    fixture.detectChanges();

    expect(api.eliminar).toHaveBeenCalledWith(2);
    expect(component['usuarios']().map(u => u.username)).toEqual(['admin', 'cliente2']);
    expect(fixture.nativeElement.textContent).toContain('Cuenta "cliente1" eliminada.');
  });

  it('si eliminar falla, muestra el error', async () => {
    await crear();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    api.eliminar.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));

    component['eliminar'](cliente1);

    expect(component['error']()).toBe('No se pudo conectar con el servicio de usuarios.');
    expect(component['usuarios']()).toHaveLength(3);
  });

  it.each([
    { status: 403, cuerpo: null, mensaje: 'No tienes permisos para gestionar usuarios.' },
    { status: 409, cuerpo: null, mensaje: 'Operación no permitida.' },
    { status: 500, cuerpo: { mensaje: 'Error interno del servidor' }, mensaje: 'Error interno del servidor' },
    { status: 502, cuerpo: null, mensaje: 'Error inesperado (502).' }
  ])('si la carga falla con $status muestra "$mensaje"', async ({ status, cuerpo, mensaje }) => {
    await crear(throwError(() => new HttpErrorResponse({ status, error: cuerpo })));
    fixture.detectChanges();

    expect(component['cargando']()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain(mensaje);
  });
});