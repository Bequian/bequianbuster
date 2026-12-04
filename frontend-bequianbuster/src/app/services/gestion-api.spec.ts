import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { GestionApi } from './gestion-api';
import { Videojuego, VideojuegoRequest } from '../models/videojuego';
import { environment } from '../../environments/environment';

const datos: VideojuegoRequest = {
  titulo: 'Hades', desarrollador: 'Supergiant Games', fechaLanzamiento: '17-09-2020',
  plataforma: 'PC', genero: 'Roguelike', descripcion: 'Zagreus escapa del inframundo',
  precio: 14990, stock: 30, imagen: null
};
const hades: Videojuego = { id: 7, ...datos };

describe('GestionApi (ms-gestion)', () => {
  const url = environment.apiGestion;
  let api: GestionApi;
  let controlador: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(GestionApi);
    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controlador.verify());

  it('listar sin orden no envía parámetros', () => {
    api.listar().subscribe();
    const req = controlador.expectOne(url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    req.flush([hades]);
  });

  it('listar con orden envía ?orden= (Strategy en el backend)', () => {
    api.listar('precio').subscribe();
    const req = controlador.expectOne(r => r.url === url);
    expect(req.request.params.get('orden')).toBe('precio');
    req.flush([hades]);
  });

  it('buscarPorId hace GET /videojuego/{id}', async () => {
    const resultado = firstValueFrom(api.buscarPorId(7));
    controlador.expectOne(`${url}/7`).flush(hades);
    expect(await resultado).toEqual(hades);
  });

  it('crear hace POST con los datos y recibe el videojuego con su id', async () => {
    const resultado = firstValueFrom(api.crear(datos));

    const req = controlador.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
    req.flush(hades, { status: 201, statusText: 'Created' });

    expect((await resultado).id).toBe(7);
  });

  it('actualizar hace PUT /videojuego/{id}', () => {
    api.actualizar(7, { ...datos, stock: 50 }).subscribe();

    const req = controlador.expectOne(`${url}/7`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.stock).toBe(50);
    req.flush({ ...hades, stock: 50 });
  });

  it('eliminar hace DELETE /videojuego/{id} (204 sin contenido)', async () => {
    const resultado = firstValueFrom(api.eliminar(7));

    const req = controlador.expectOne(`${url}/7`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(await resultado).toBeNull();
  });
});