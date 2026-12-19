import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { VideojuegoApi } from '../../services/videojuego-api';
import { Auth } from '../../services/auth';
import { Pedido } from '../../models/pedido';

/**
 * Historial de pedidos registrados en Oracle por ms-videojuegos.
 * CLIENTE: sus propios pedidos. ADMIN: todos los pedidos de la tienda.
 * Los permisos los vuelve a verificar el backend (403 si no corresponde).
 */
@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css'
})
export class Pedidos implements OnInit {

  private readonly api = inject(VideojuegoApi);
  protected readonly auth = inject(Auth);

  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly totalPedidos = computed(() =>
    this.pedidos().reduce((suma, p) => suma + p.total, 0));

  protected readonly unidades = computed(() =>
    this.pedidos().reduce((suma, p) => suma + p.detalles.reduce((s, d) => s + d.cantidad, 0), 0));

  ngOnInit(): void {
    const peticion = this.auth.esAdmin() ? this.api.todosLosPedidos() : this.api.misPedidos();

    peticion.subscribe({
      next: lista => {
        this.pedidos.set(lista);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(
          err.status === 0 ? 'No se pudo conectar con el servicio de videojuegos.'
          : err.status === 401 ? 'Tu sesión no es válida. Inicia sesión nuevamente.'
          : err.status === 403 ? 'No tienes permisos para ver estos pedidos.'
          : `Error inesperado (${err.status}).`
        );
      }
    });
  }
}