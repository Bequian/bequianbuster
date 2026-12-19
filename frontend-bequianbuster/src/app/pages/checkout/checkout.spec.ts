import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Checkout } from './checkout';
import { Carrito } from '../../services/carrito';
import { VideojuegoApi } from '../../services/videojuego-api';
import { Videojuego } from '../../models/videojuego';
import { Pedido } from '../../models/pedido';
  

function formulario(valido = true): NgForm {
  return { invalid: !valido, control: { markAllAsTouched: vi.fn() } } as unknown as NgForm;
}

const zelda: Videojuego = {
  id: 3, titulo: 'Zelda', desarrollador: 'Nintendo', fechaLanzamiento: '03-03-2017',
  plataforma: 'Nintendo Switch', genero: 'Aventura', descripcion: 'Hyrule', precio: 49990, stock: 5, imagen: null
};

describe('Checkout (compra simulada)', () => {
  const comprar = vi.fn();
  let fixture: ComponentFixture<Checkout>;
  let component: Checkout;
  let carrito: Carrito;

  beforeEach(async () => {
    sessionStorage.clear();
    comprar.mockReset();
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([]), { provide: VideojuegoApi, useValue: { comprar } }]
    }).compileComponents();

    carrito = TestBed.inject(Carrito);      // Carrito real, con la API simulada
    carrito.agregar(zelda);
    carrito.agregar(zelda);

    fixture = TestBed.createComponent(Checkout);
    component = fixture.componentInstance;
    await fixture.whenStable();

    component['despacho'] = {
      nombre: '  Cliente Prueba ', direccion: ' Calle Falsa 123 ', comuna: 'Santiago', telefono: '+56912345678'
    };
  });

  it('con datos de despacho inválidos no compra', () => {
    const f = formulario(false);
    component['confirmar'](f);
    expect(f.control.markAllAsTouched).toHaveBeenCalled();
    expect(comprar).not.toHaveBeenCalled();
  });

it('envía el despacho limpio, muestra el pedido de Oracle y vacía el carrito', () => {
    const pedido: Pedido = {
      id: 25, fecha: '18-12-2026 22:30', usuario: 'cliente1', total: 99980,
      nombre: 'Cliente Prueba', direccion: 'Calle Falsa 123', comuna: 'Santiago', telefono: '+56912345678',
      detalles: [{ idVideojuego: 3, titulo: 'Zelda', cantidad: 2, precioUnitario: 49990, subtotal: 99980 }]
    };
    comprar.mockReturnValue(of(pedido));

    component['confirmar'](formulario());
    fixture.detectChanges();

    expect(comprar).toHaveBeenCalledWith(expect.any(Array), {
      nombre: 'Cliente Prueba', direccion: 'Calle Falsa 123', comuna: 'Santiago', telefono: '+56912345678'
    });
    expect(component['orden']()).toBe(pedido);
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Pedido N° 25');
    expect(texto).toContain('18-12-2026 22:30');
    expect(texto).toContain('2 × Zelda');
    expect(carrito.cantidad()).toBe(0);
  });

  it.each([
    { status: 409, cuerpo: { mensaje: 'Stock insuficiente para "Zelda"' },
      mensaje: 'Stock insuficiente para "Zelda". Ajusta la cantidad en tu carrito.' },
    { status: 403, cuerpo: null, mensaje: 'Solo los clientes pueden realizar compras.' },
    { status: 0,   cuerpo: null, mensaje: 'No se pudo conectar con el servicio de videojuegos.' },
    { status: 500, cuerpo: null, mensaje: 'No se pudo completar la compra (500).' }
  ])('un error $status muestra el aviso y conserva el carrito', ({ status, cuerpo, mensaje }) => {
    comprar.mockReturnValue(throwError(() => new HttpErrorResponse({ status, error: cuerpo })));

    component['confirmar'](formulario());
    fixture.detectChanges();

    expect(component['procesando']()).toBe(false);
    expect(component['orden']()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(mensaje);
    expect(carrito.cantidad()).toBe(2);
  });
});