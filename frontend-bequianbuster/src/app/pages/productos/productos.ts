import { Component, OnInit, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CatalogoFacade } from '../../facades/catalogo-facade';
import { Videojuego } from '../../models/videojuego';

/**
 * Administración de productos (solo ADMIN).
 * Todas las operaciones van a ms-gestion a través del Facade.
 */
@Component({
  selector: 'app-productos',
  imports: [FormsModule, CurrencyPipe, RouterLink],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {

  protected readonly facade = inject(CatalogoFacade);

  /** Bajo este umbral el stock se marca como "bajo". */
  protected readonly stockBajo = 5;
  protected orden = 'titulo';

  protected readonly totalUnidades = computed(() =>
    this.facade.videojuegos().reduce((suma, v) => suma + v.stock, 0));

  protected readonly conPocoStock = computed(() =>
    this.facade.videojuegos().filter(v => v.stock <= this.stockBajo).length);

  ngOnInit(): void {
    this.facade.limpiarMensajes();
    this.cargar();
  }

  protected cargar(): void {
    this.facade.cargarGestion(this.orden);
  }

  protected eliminar(v: Videojuego): void {
    if (confirm(`¿Eliminar "${v.titulo}"? Esta acción no se puede deshacer.`)) {
      this.facade.eliminar(v.id);
    }
  }
}