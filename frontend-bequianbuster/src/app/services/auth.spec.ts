import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { Auth } from './auth';
import { Sesion } from '../models/sesion';
import { environment } from '../../environments/environment';

describe('Auth', () => {
  const api = environment.apiUsuarios;
  const cuentaCliente = { id: 2, username: 'cliente1', email: 'c1@duoc.cl', rol: 'CLIENTE' as const };
  let controlador: HttpTestingController;

  /** Crea el servicio. Auth lee sessionStorage al construirse. */
  function crearServicio(sesionGuardada?: Sesion): Auth {
    if (sesionGuardada) {
      sessionStorage.setItem('bb_sesion', JSON.stringify(sesionGuardada));
    }
    const servicio = TestBed.inject(Auth);
    controlador = TestBed.inject(HttpTestingController);
    return servicio;
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
  });

  afterEach(() => controlador.verify());

  it('sin sesión guardada parte sin autenticar', () => {
    const auth = crearServicio();
    expect(auth.sesion()).toBeNull();
    expect(auth.estaAutenticado()).toBe(false);
    expect(auth.esAdmin()).toBe(false);
    expect(auth.esCliente()).toBe(false);
  });

  it('login envía HTTP Basic y guarda la sesión con el usuario normalizado', async () => {
    const auth = crearServicio();
    const resultado = firstValueFrom(auth.login('Admin', 'Clave#2026'));

    const req = controlador.expectOne(`${api}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Basic QWRtaW46Q2xhdmUjMjAyNg==');
    req.flush({ user: 'admin', rol: 'ADMIN' });

    const sesion = await resultado;
    // Las credenciales guardadas usan el nombre que devolvió el backend (minúsculas)
    expect(sesion).toEqual({ usuario: 'admin', rol: 'ADMIN', credenciales: 'YWRtaW46Q2xhdmUjMjAyNg==' });
    expect(auth.esAdmin()).toBe(true);
    expect(JSON.parse(sessionStorage.getItem('bb_sesion')!)).toEqual(sesion);
  });

  it('codifica tildes y ñ en UTF-8 (btoa por sí solo no las acepta)', () => {
    const auth = crearServicio();
    auth.login('ñandú', 'Contraseña#1').subscribe();

    const req = controlador.expectOne(`${api}/auth/login`);
    expect(req.request.headers.get('Authorization')).toBe('Basic w7FhbmTDujpDb250cmFzZcOxYSMx');
    req.flush({ user: 'ñandú', rol: 'CLIENTE' });
  });

  it('con credenciales inválidas (401) no guarda la sesión', async () => {
    const auth = crearServicio();
    const resultado = firstValueFrom(auth.login('admin', 'incorrecta'));
    const rechazo = expect(resultado).rejects.toMatchObject({ status: 401 });

    controlador.expectOne(`${api}/auth/login`).flush(null, { status: 401, statusText: 'Unauthorized' });

    await rechazo;
    expect(auth.estaAutenticado()).toBe(false);
    expect(sessionStorage.getItem('bb_sesion')).toBeNull();
  });

  it('recupera la sesión guardada al recargar la página', () => {
    const auth = crearServicio({ usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'ficticia' });
    expect(auth.esCliente()).toBe(true);
    expect(auth.sesion()?.usuario).toBe('cliente1');
  });

  it('ignora una sesión guardada dañada', () => {
    sessionStorage.setItem('bb_sesion', '{esto no es json');
    const auth = crearServicio();
    expect(auth.sesion()).toBeNull();
  });

  it('registrar hace POST /auth/registro con los datos del formulario', () => {
    const auth = crearServicio();
    const datos = { username: 'jugador1', email: 'jugador@duoc.cl', password: 'Clave#2026' };
    auth.registrar(datos).subscribe();

    const req = controlador.expectOne(`${api}/auth/registro`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush({ ...cuentaCliente, username: 'jugador1' }, { status: 201, statusText: 'Created' });
  });

  it('cuenta hace GET /auth/cuenta', async () => {
    const auth = crearServicio();
    const resultado = firstValueFrom(auth.cuenta());

    const req = controlador.expectOne(`${api}/auth/cuenta`);
    expect(req.request.method).toBe('GET');
    req.flush(cuentaCliente);

    expect(await resultado).toEqual(cuentaCliente);
  });

  it('al cambiar la contraseña actualiza las credenciales guardadas', () => {
    const auth = crearServicio({ usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'anterior' });
    auth.actualizarPerfil({ email: 'c1@duoc.cl', passwordActual: 'Actual#2026', passwordNueva: 'Nueva#2026' })
      .subscribe();

    const req = controlador.expectOne(`${api}/auth/perfil`);
    expect(req.request.method).toBe('PUT');
    req.flush(cuentaCliente);

    // Sin esta actualización, la siguiente petición fallaría con 401
    expect(auth.sesion()?.credenciales).toBe('Y2xpZW50ZTE6TnVldmEjMjAyNg==');
  });

  it('si solo cambia el correo, las credenciales se mantienen', () => {
    const auth = crearServicio({ usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'anterior' });
    auth.actualizarPerfil({ email: 'nuevo@duoc.cl' }).subscribe();

    controlador.expectOne(`${api}/auth/perfil`).flush(cuentaCliente);

    expect(auth.sesion()?.credenciales).toBe('anterior');
  });

  it('cerrarSesion borra la sesión de memoria y de sessionStorage', () => {
    const auth = crearServicio({ usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'ficticia' });
    auth.cerrarSesion();
    expect(auth.sesion()).toBeNull();
    expect(sessionStorage.getItem('bb_sesion')).toBeNull();
  });
});