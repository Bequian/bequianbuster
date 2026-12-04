import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { UsuarioApi } from './usuario-api';
import { Cuenta } from '../models/cuenta';
import { environment } from '../../environments/environment';

describe('UsuarioApi (administración de cuentas)', () => {
  const url = `${environment.apiUsuarios}/usuarios`;
  const cliente: Cuenta = { id: 5, username: 'cliente2', email: 'c2@duoc.cl', rol: 'CLIENTE' };
  let api: UsuarioApi;
  let controlador: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(UsuarioApi);
    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controlador.verify());

  it('listar hace GET /usuarios', () => {
    api.listar().subscribe();
    const req = controlador.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush([cliente]);
  });

  it('cambiarRol envía solo email y rol (nunca la contraseña)', () => {
    api.cambiarRol(cliente, 'ADMIN').subscribe();

    const req = controlador.expectOne(`${url}/5`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ email: 'c2@duoc.cl', rol: 'ADMIN' });
    req.flush({ ...cliente, rol: 'ADMIN' });
  });

  it('eliminar hace DELETE /usuarios/{id}', () => {
    api.eliminar(5).subscribe();
    const req = controlador.expectOne(`${url}/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});