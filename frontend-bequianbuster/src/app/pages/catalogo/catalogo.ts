import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CatalogoFacade } from '../../facades/catalogo-facade';
import { PLATAFORMAS } from '../../models/videojuego';

import { Auth } from '../../services/auth';
import { Videojuego } from '../../models/videojuego';

import { Carrito } from '../../services/carrito';

@Component({
  selector: 'app-catalogo',
  imports: [FormsModule, CurrencyPipe, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {

  protected readonly facade = inject(CatalogoFacade);
  private readonly router = inject(Router);
  protected readonly plataformas = PLATAFORMAS;

  protected readonly auth = inject(Auth);

  protected filtroTitulo = '';
  protected filtroPlataforma = '';
  protected filtroGenero = '';
  protected idBuscado: number | null = null;

  /** Carrito y aviso de acciones */
  protected readonly carrito = inject(Carrito);
  protected readonly aviso = signal<{ texto: string; ok: boolean } | null>(null);
  private temporizadorAviso?: ReturnType<typeof setTimeout>;

  

  ngOnInit(): void {
    this.facade.cargar();
  }

  protected buscar(): void {
    this.facade.buscar({
      titulo: this.filtroTitulo,
      plataforma: this.filtroPlataforma,
      genero: this.filtroGenero
    });
  }

  protected limpiar(): void {
    this.filtroTitulo = '';
    this.filtroPlataforma = '';
    this.filtroGenero = '';
    this.facade.cargar();
  }

  /** Navega al detalle del ID ingresado. */
  protected verPorId(): void {
    if (this.idBuscado && this.idBuscado > 0) {
      void this.router.navigate(['/videojuego', this.idBuscado]);
    }
  }

  /** Pide confirmación y elimina el videojuego (DELETE). */
  protected eliminar(v: Videojuego): void {
    if (confirm(`¿Eliminar "${v.titulo}"? Esta acción no se puede deshacer.`)) {
      this.facade.eliminar(v.id);
    }
  }

  /**
  * Si la carátula no existe o falla al cargar, muestra el logo como respaldo.
  * onerror se anula para evitar un ciclo si el logo también fallara.
  */
  protected sinImagen(evento: Event): void {
    const img = evento.target as HTMLImageElement;
    img.onerror = null;
    img.src = 'logo.svg';
    img.classList.add('sin-imagen');
  }

  /** Agrega una unidad al carrito y muestra un aviso temporal. */
  protected agregarAlCarrito(v: Videojuego): void {
    const ok = this.carrito.agregar(v);
    this.aviso.set({
      texto: ok ? `"${v.titulo}" se agregó al carrito` : `No queda más stock de "${v.titulo}"`,
      ok
    });
    clearTimeout(this.temporizadorAviso);
    this.temporizadorAviso = setTimeout(() => this.aviso.set(null), 2500);
  }

}