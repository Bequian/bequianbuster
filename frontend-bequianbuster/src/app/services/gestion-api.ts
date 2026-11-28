import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Videojuego, VideojuegoRequest } from '../models/videojuego';

/**
 * Servicio de acceso a ms-gestion (microservicio generado con el arquetipo).
 * Administración de productos: listado, alta, edición, stock y baja.
 * Las escrituras requieren rol ADMIN; el interceptor agrega las credenciales.
 */
@Injectable({ providedIn: 'root' })
export class GestionApi {

  private readonly http = inject(HttpClient);
  private readonly url = environment.apiGestion;

  /** GET /videojuego?orden=titulo|precio|fecha (patrón Strategy en el backend). */
  listar(orden?: string): Observable<Videojuego[]> {
    const params = orden ? new HttpParams().set('orden', orden) : undefined;
    return this.http.get<Videojuego[]>(this.url, { params });
  }

  /** GET /videojuego/{id} */
  buscarPorId(id: number): Observable<Videojuego> {
    return this.http.get<Videojuego>(`${this.url}/${id}`);
  }

  /** POST /videojuego */
  crear(datos: VideojuegoRequest): Observable<Videojuego> {
    return this.http.post<Videojuego>(this.url, datos);
  }

  /** PUT /videojuego/{id} */
  actualizar(id: number, datos: VideojuegoRequest): Observable<Videojuego> {
    return this.http.put<Videojuego>(`${this.url}/${id}`, datos);
  }

  /** DELETE /videojuego/{id} */
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}