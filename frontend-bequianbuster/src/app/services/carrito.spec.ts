import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';

import { Carrito } from './carrito';
import { VideojuegoApi } from './videojuego-api';
import { Videojuego } from '../models/videojuego';
import { DatosDespacho } from '../models/carrito';

import { Pedido } from '../models/pedido';

/** Videojuego de prueba: para el carrito solo importan id, precio y stock. */
function juego(id: number, precio: number, stock: number): Videojuego {
  return {
    id, titulo: `Juego ${id}`, desarrollador: 'Estudio', fechaLanzamiento: '01-01-2024',
    plataforma: 'PC', genero: 'Acción', descripcion: 'Descripción', precio, stock, imagen: null
  };
}

describe('Carrito', () => {
  const comprar = vi.fn();
  const despacho: DatosDespacho = {
    nombre: 'Cliente Prueba', direccion: 'Calle Falsa 123', comuna: 'Santiago', telefono: '+56912345678'
  };

  function crearCarrito(): Carrito {
    TestBed.configureTestingModule({
      providers: [{ provide: VideojuegoApi, useValue: { comprar } }]
    });
    return TestBed.inject(Carrito);
  }

  beforeEach(() => {
    sessionStorage.clear();
    comprar.mockReset();
  });

  it('parte vacío', () => {
    const carrito = crearCarrito();
    expect(carrito.items()).toEqual([]);
    expect(carrito.cantidad()).toBe(0);
    expect(carrito.total()).toBe(0);
  });

  it('suma unidades del mismo producto y calcula el total', () => {
    const carrito = crearCarrito();
    const zelda = juego(1, 15000, 3);

    expect(carrito.agregar(zelda)).toBe(true);
    expect(carrito.agregar(zelda)).toBe(true);
    carrito.agregar(juego(2, 10000, 5));

    expect(carrito.items()).toHaveLength(2);
    expect(carrito.cantidad()).toBe(3);
    expect(carrito.total()).toBe(40000);   // 2 × 15.000 + 1 × 10.000
  });

  it('no permite superar el stock disponible', () => {
    const carrito = crearCarrito();
    const ultimo = juego(1, 15000, 2);

    expect(carrito.agregar(ultimo)).toBe(true);
    expect(carrito.agregar(ultimo)).toBe(true);    // límite: exactamente el stock
    expect(carrito.agregar(ultimo)).toBe(false);   // una más se rechaza
    expect(carrito.cantidad()).toBe(2);
  });

  it('rechaza un producto sin stock', () => {
    const carrito = crearCarrito();
    expect(carrito.agregar(juego(1, 15000, 0))).toBe(false);
    expect(carrito.items()).toEqual([]);
  });

  it('cambiarCantidad respeta el stock y no modifica otros productos', () => {
    const carrito = crearCarrito();
    carrito.agregar(juego(1, 15000, 3));
    carrito.agregar(juego(2, 10000, 5));

    carrito.cambiarCantidad(1, 10);

    const cantidadDe = (id: number) => carrito.items().find(i => i.videojuego.id === id)?.cantidad;
    expect(cantidadDe(1)).toBe(3);
    expect(cantidadDe(2)).toBe(1);
  });

  it('cambiarCantidad con 0 quita el producto', () => {
    const carrito = crearCarrito();
    carrito.agregar(juego(1, 15000, 3));
    carrito.cambiarCantidad(1, 0);
    expect(carrito.items()).toEqual([]);
  });

  it('quitar elimina un producto y vaciar los elimina todos', () => {
    const carrito = crearCarrito();
    carrito.agregar(juego(1, 15000, 3));
    carrito.agregar(juego(2, 10000, 5));

    carrito.quitar(1);
    expect(carrito.items().map(i => i.videojuego.id)).toEqual([2]);

    carrito.vaciar();
    expect(carrito.cantidad()).toBe(0);
  });

  it('se guarda en sessionStorage y se recupera al recargar', () => {
    sessionStorage.setItem('bb_carrito', JSON.stringify([{ videojuego: juego(1, 15000, 3), cantidad: 2 }]));
    const carrito = crearCarrito();
    expect(carrito.cantidad()).toBe(2);

    carrito.agregar(juego(1, 15000, 3));
    expect(JSON.parse(sessionStorage.getItem('bb_carrito')!)[0].cantidad).toBe(3);
  });

  it('ignora un carrito guardado dañado', () => {
    sessionStorage.setItem('bb_carrito', 'no es json');
    expect(crearCarrito().items()).toEqual([]);
  });

  it('confirmarCompra envía productos y despacho, entrega el pedido de Oracle y vacía el carrito', async () => {
    const pedido = { id: 25, total: 30000 } as Pedido;
    comprar.mockReturnValue(of(pedido));
    const carrito = crearCarrito();
    carrito.agregar(juego(1, 15000, 3));
    carrito.agregar(juego(1, 15000, 3));
    const items = carrito.items();

    const resultado = await firstValueFrom(carrito.confirmarCompra(despacho));

    expect(comprar).toHaveBeenCalledWith(items, despacho);
    expect(resultado).toBe(pedido);
    expect(carrito.items()).toEqual([]);
  });

  it('si la compra falla (409 sin stock), el carrito queda intacto', async () => {
    comprar.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    const carrito = crearCarrito();
    carrito.agregar(juego(1, 15000, 3));

    await expect(firstValueFrom(carrito.confirmarCompra(despacho)))
      .rejects.toMatchObject({ status: 409 });

    expect(carrito.cantidad()).toBe(1);
  });
});