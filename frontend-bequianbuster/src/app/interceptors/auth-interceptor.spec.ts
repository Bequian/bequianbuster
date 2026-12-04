import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { authInterceptor } from './auth-interceptor';
import { Auth } from '../services/auth';
import { Sesion } from '../models/sesion';
import { environment } from '../../environments/environment';

describe('authInterceptor', () => {
  const sesion = signal<Sesion | null>(null);
  const cerrarSesion = vi.fn();
  const urlApi = `${environment.apiVideojuegos}/1`;
  const sesionCliente: Sesion = { usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'Y3JlZGVuY2lhbGVz' };

  let http: HttpClient;
  let controlador: HttpTestingController;

  beforeEach(() => {
    sesion.set(null);
    cerrarSesion.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Auth, useValue: { sesion, cerrarSesion } }
      ]
    });
    http = TestBed.inject(HttpClient);
    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controlador.verify());   // ninguna petición quedó sin atender

  it('sin sesión agrega X-Requested-With, pero no Authorization', () => {
    http.get(urlApi).subscribe();
    const req = controlador.expectOne(urlApi);
    expect(req.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('con sesión agrega las credenciales guardadas', () => {
    sesion.set(sesionCliente);
    http.get(urlApi).subscribe();
    const req = controlador.expectOne(urlApi);
    expect(req.request.headers.get('Authorization')).toBe('Basic Y3JlZGVuY2lhbGVz');
    req.flush({});
  });

  it('no reemplaza un Authorization que ya viene en la petición (login)', () => {
    sesion.set(sesionCliente);
    http.get(urlApi, { headers: new HttpHeaders({ Authorization: 'Basic propia' }) }).subscribe();
    const req = controlador.expectOne(urlApi);
    expect(req.request.headers.get('Authorization')).toBe('Basic propia');
    req.flush({});
  });

  it('no envía credenciales a dominios externos', () => {
    sesion.set(sesionCliente);
    const externa = 'https://example.com/datos';
    http.get(externa).subscribe();
    const req = controlador.expectOne(externa);
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.headers.has('X-Requested-With')).toBe(false);
    req.flush({});
  });

  it('un 401 con sesión cierra la sesión y propaga el error', async () => {
    sesion.set(sesionCliente);
    const respuesta = firstValueFrom(http.get(urlApi));
    const rechazo = expect(respuesta).rejects.toMatchObject({ status: 401 });

    controlador.expectOne(urlApi).flush(null, { status: 401, statusText: 'Unauthorized' });

    await rechazo;
    expect(cerrarSesion).toHaveBeenCalledTimes(1);
  });

  it('un 403 no cierra la sesión (el usuario existe, pero no tiene permiso)', async () => {
    sesion.set(sesionCliente);
    const respuesta = firstValueFrom(http.get(urlApi));
    const rechazo = expect(respuesta).rejects.toMatchObject({ status: 403 });

    controlador.expectOne(urlApi).flush(null, { status: 403, statusText: 'Forbidden' });

    await rechazo;
    expect(cerrarSesion).not.toHaveBeenCalled();
  });
});