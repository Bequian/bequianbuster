import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Videojuego } from '../models/videojuego';

import { ItemCarrito } from '../models/carrito';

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

  /** POST /videojuego/compra: descuenta el stock de los productos comprados. */
  comprar(items: ItemCarrito[]): Observable<Videojuego[]> {
    const cuerpo = { items: items.map(i => ({ id: i.videojuego.id, cantidad: i.cantidad })) };
    return this.http.post<Videojuego[]>(`${this.url}/compra`, cuerpo);
  }

}