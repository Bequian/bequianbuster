import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

import { Pedidos } from './pedidos';
import { VideojuegoApi } from '../../services/videojuego-api';
import { Auth } from '../../services/auth';
import { Pedido } from '../../models/pedido';

const pedido = (id: number, usuario: string, total: number): Pedido => ({
  id, fecha: '18-12-2026 22:12', usuario, total,
  nombre: 'Cliente Prueba', direccion: 'Calle Falsa 123', comuna: 'Santiago', telefono: '+56912345678',
  detalles: [{ idVideojuego: 1, titulo: 'The Witcher 3', cantidad: 2, precioUnitario: total / 2, subtotal: total }]
});

describe('Pedidos (historial guardado en Oracle)', () => {
  const api = { misPedidos: vi.fn(), todosLosPedidos: vi.fn() };
  const esAdmin = signal(false);
  const esCliente = signal(true);
  let fixture: ComponentFixture<Pedidos>;
  let vista: HTMLElement;

  async function abrir(respuesta: Observable<Pedido[]>, admin = false): Promise<void> {
    esAdmin.set(admin);
    esCliente.set(!admin);
    (admin ? api.todosLosPedidos : api.misPedidos).mockReturnValue(respuesta);
    fixture = TestBed.createComponent(Pedidos);
    fixture.detectChanges();
    await fixture.whenStable();
    vista = fixture.nativeElement;
  }

  beforeEach(async () => {
    api.misPedidos.mockReset();
    api.todosLosPedidos.mockReset();
    await TestBed.configureTestingModule({
      imports: [Pedidos],
      providers: [
        provideRouter([]),
        { provide: VideojuegoApi, useValue: api },
        { provide: Auth, useValue: { esAdmin, esCliente } }
      ]
    }).compileComponents();
  });

  it('un cliente ve sus pedidos con el detalle y los indicadores', async () => {
    await abrir(of([pedido(2, 'cliente1', 39980), pedido(1, 'cliente1', 19990)]));

    expect(api.misPedidos).toHaveBeenCalled();
    expect(api.todosLosPedidos).not.toHaveBeenCalled();
    expect(vista.textContent).toContain('Mis pedidos');
    expect(vista.textContent).toContain('Pedido N° 2');
    expect(vista.textContent).toContain('2 × The Witcher 3');
    expect(vista.textContent).toContain('Total comprado');
    expect(vista.querySelectorAll('article')).toHaveLength(2);
  });

  it('el administrador ve todos los pedidos con el cliente de cada uno', async () => {
    await abrir(of([pedido(5, 'cliente2', 19990)]), true);

    expect(api.todosLosPedidos).toHaveBeenCalled();
    expect(api.misPedidos).not.toHaveBeenCalled();
    expect(vista.textContent).toContain('Pedidos de la tienda');
    expect(vista.textContent).toContain('cliente2');
    expect(vista.textContent).toContain('Total vendido');
  });

  it('sin pedidos invita al cliente a ir al catálogo', async () => {
    await abrir(of([]));

    expect(vista.textContent).toContain('Todavía no hay pedidos registrados.');
    expect(vista.querySelector('a[href="/catalogo"]')).not.toBeNull();
  });

  it.each([
    { status: 0,   mensaje: 'No se pudo conectar con el servicio de videojuegos.' },
    { status: 401, mensaje: 'Tu sesión no es válida. Inicia sesión nuevamente.' },
    { status: 403, mensaje: 'No tienes permisos para ver estos pedidos.' },
    { status: 500, mensaje: 'Error inesperado (500).' }
  ])('un error $status muestra "$mensaje"', async ({ status, mensaje }) => {
    await abrir(throwError(() => new HttpErrorResponse({ status })));

    expect(vista.querySelector('.alert-danger')?.textContent).toContain(mensaje);
  });
});