import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { VideojuegoApi } from './videojuego-api';
import { Videojuego } from '../models/videojuego';
import { environment } from '../../environments/environment';

import { Pedido } from '../models/pedido';

const zelda: Videojuego = {
  id: 3, titulo: 'Zelda', desarrollador: 'Nintendo', fechaLanzamiento: '03-03-2017',
  plataforma: 'Nintendo Switch', genero: 'Aventura', descripcion: 'Hyrule', precio: 49990, stock: 5, imagen: null
};

describe('VideojuegoApi (ms-videojuegos)', () => {
  const url = environment.apiVideojuegos;
  let api: VideojuegoApi;
  let controlador: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(VideojuegoApi);
    controlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controlador.verify());

  it('listar hace GET /videojuego', async () => {
    const resultado = firstValueFrom(api.listar());
    const req = controlador.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush([zelda]);
    expect(await resultado).toEqual([zelda]);
  });

  it('buscarPorId hace GET /videojuego/{id}', async () => {
    const resultado = firstValueFrom(api.buscarPorId(3));
    controlador.expectOne(`${url}/3`).flush(zelda);
    expect(await resultado).toEqual(zelda);
  });

  it('buscar envía solo los filtros que tienen valor', () => {
    api.buscar({ titulo: 'zelda', plataforma: '', genero: 'Aventura' }).subscribe();

    const req = controlador.expectOne(r => r.url === `${url}/buscar`);
    expect(req.request.params.get('titulo')).toBe('zelda');
    expect(req.request.params.has('plataforma')).toBe(false);
    expect(req.request.params.get('genero')).toBe('Aventura');
    req.flush([zelda]);
  });

  it('buscar por plataforma', () => {
    api.buscar({ plataforma: 'PC' }).subscribe();

    const req = controlador.expectOne(r => r.url === `${url}/buscar`);
    expect(req.request.params.keys()).toEqual(['plataforma']);
    req.flush([]);
  });

    it('comprar envía los productos y el despacho, y recibe el pedido creado (201)', async () => {
    const despacho = { nombre: 'Cliente Prueba', direccion: 'Calle Falsa 123', comuna: 'Santiago', telefono: '+56912345678' };
    const resultado = firstValueFrom(
      api.comprar([{ videojuego: zelda, cantidad: 2 }, { videojuego: { ...zelda, id: 7 }, cantidad: 1 }], despacho));

    const req = controlador.expectOne(`${url}/compra`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ items: [{ id: 3, cantidad: 2 }, { id: 7, cantidad: 1 }], despacho });
    req.flush({ id: 25, total: 149970 } as Pedido, { status: 201, statusText: 'Created' });

    expect((await resultado).id).toBe(25);
  });

  it('misPedidos hace GET /videojuego/pedidos/mios', () => {
    api.misPedidos().subscribe();
    const req = controlador.expectOne(`${url}/pedidos/mios`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('todosLosPedidos hace GET /videojuego/pedidos', () => {
    api.todosLosPedidos().subscribe();
    const req = controlador.expectOne(`${url}/pedidos`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});