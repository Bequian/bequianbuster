import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Videojuego } from '../models/videojuego';

import { Pedido } from '../models/pedido';
import { DatosDespacho, ItemCarrito } from '../models/carrito';

/**
 * Servicio de acceso a ms-videojuegos: catálogo público, búsqueda y compra.
 * La administración de productos está en GestionApi (ms-gestion).
 *
 * providedIn: 'root' → una sola instancia compartida (patrón Singleton).
 * Cada método devuelve un Observable (patrón Observer): la petición se
 * ejecuta cuando alguien se suscribe y notifica cuando llega la respuesta.
 */
@Injectable({ providedIn: 'root' })
export class VideojuegoApi {

  private readonly http = inject(HttpClient);
  private readonly url = environment.apiVideojuegos;

  /** GET /videojuego */
  listar(): Observable<Videojuego[]> {
    return this.http.get<Videojuego[]>(this.url);
  }

  /** GET /videojuego/{id} */
  buscarPorId(id: number): Observable<Videojuego> {
    return this.http.get<Videojuego>(`${this.url}/${id}`);
  }

  /** GET /videojuego/buscar?titulo=&plataforma=&genero= */
  buscar(filtros: { titulo?: string; plataforma?: string; genero?: string }): Observable<Videojuego[]> {
    let params = new HttpParams();
    if (filtros.titulo)     { params = params.set('titulo', filtros.titulo); }
    if (filtros.plataforma) { params = params.set('plataforma', filtros.plataforma); }
    if (filtros.genero)     { params = params.set('genero', filtros.genero); }
    return this.http.get<Videojuego[]>(`${this.url}/buscar`, { params });
  }

  /** POST /videojuego/compra: descuenta stock y registra el pedido en Oracle (201). */
  comprar(items: ItemCarrito[], despacho: DatosDespacho): Observable<Pedido> {
    const cuerpo = {
      items: items.map(i => ({ id: i.videojuego.id, cantidad: i.cantidad })),
      despacho
    };
    return this.http.post<Pedido>(`${this.url}/compra`, cuerpo);
  }

  /** GET /videojuego/pedidos/mios: historial del cliente autenticado. */
  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.url}/pedidos/mios`);
  }

  /** GET /videojuego/pedidos: todos los pedidos de la tienda (ADMIN). */
  todosLosPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.url}/pedidos`);
  }

}