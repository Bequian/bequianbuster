import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Checkout } from './checkout';
import { Carrito } from '../../services/carrito';
import { VideojuegoApi } from '../../services/videojuego-api';
import { Videojuego } from '../../models/videojuego';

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

  it('confirma la compra, muestra el comprobante y vacía el carrito', () => {
    comprar.mockReturnValue(of([]));

    component['confirmar'](formulario());
    fixture.detectChanges();

    const orden = component['orden']();
    expect(orden?.total).toBe(99980);                          // 2 × 49.990
    expect(orden?.despacho.nombre).toBe('Cliente Prueba');     // sin espacios extra
    expect(orden?.despacho.direccion).toBe('Calle Falsa 123');
    expect(fixture.nativeElement.textContent).toContain(orden!.numero);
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