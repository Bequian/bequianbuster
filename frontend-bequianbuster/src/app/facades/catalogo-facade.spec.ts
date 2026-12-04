import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';

import { CatalogoFacade } from './catalogo-facade';
import { VideojuegoApi } from '../services/videojuego-api';
import { GestionApi } from '../services/gestion-api';
import { FormularioVideojuego, Videojuego } from '../models/videojuego';

/** Respuesta de error simulada, como la que entrega HttpClient. */
const fallo = (status: number, error: unknown = null) =>
  throwError(() => new HttpErrorResponse({ status, error }));

const hades: Videojuego = {
  id: 7, titulo: 'Hades', desarrollador: 'Supergiant Games', fechaLanzamiento: '17-09-2020',
  plataforma: 'PC', genero: 'Roguelike', descripcion: 'Zagreus escapa del inframundo',
  precio: 14990, stock: 30, imagen: 'covers/pc_hades.jpg'
};
const zelda: Videojuego = { ...hades, id: 3, titulo: 'Zelda', plataforma: 'Nintendo Switch' };

describe('CatalogoFacade (patrón Facade)', () => {
  // Dobles de las dos APIs: permiten comprobar a qué microservicio va cada operación
  const api = { listar: vi.fn(), buscar: vi.fn(), buscarPorId: vi.fn() };
  const gestion = { listar: vi.fn(), buscarPorId: vi.fn(), crear: vi.fn(), actualizar: vi.fn(), eliminar: vi.fn() };
  let facade: CatalogoFacade;

  beforeEach(() => {
    [...Object.values(api), ...Object.values(gestion)].forEach(f => f.mockReset());
    TestBed.configureTestingModule({
      providers: [
        { provide: VideojuegoApi, useValue: api },
        { provide: GestionApi, useValue: gestion }
      ]
    });
    facade = TestBed.inject(CatalogoFacade);
  });

  describe('lectura del catálogo → ms-videojuegos', () => {

    it('cargar publica la lista y termina la carga', () => {
      api.listar.mockReturnValue(of([hades, zelda]));

      facade.cargar();

      expect(facade.videojuegos()).toEqual([hades, zelda]);
      expect(facade.cargando()).toBe(false);
      expect(facade.error()).toBeNull();
      expect(gestion.listar).not.toHaveBeenCalled();
    });

    it('buscar entrega los filtros a la API', () => {
      api.buscar.mockReturnValue(of([zelda]));

      facade.buscar({ titulo: 'zelda', plataforma: 'Nintendo Switch' });

      expect(api.buscar).toHaveBeenCalledWith({ titulo: 'zelda', plataforma: 'Nintendo Switch' });
      expect(facade.videojuegos()).toEqual([zelda]);
    });

    it('cargarDetalle publica el videojuego seleccionado', () => {
      api.buscarPorId.mockReturnValue(of(hades));

      facade.cargarDetalle(7);

      expect(api.buscarPorId).toHaveBeenCalledWith(7);
      expect(facade.seleccionado()).toEqual(hades);
      expect(facade.cargando()).toBe(false);
    });

    it('cargarDetalle de un id inexistente muestra el mensaje del backend', () => {
      api.buscarPorId.mockReturnValue(fallo(404, { mensaje: 'Videojuego no encontrado con id: 99' }));

      facade.cargarDetalle(99);

      expect(facade.seleccionado()).toBeNull();
      expect(facade.error()).toBe('Videojuego no encontrado con id: 99');
    });
  });

  describe('traducción de errores HTTP a mensajes', () => {

    it.each([
      { status: 0,   cuerpo: null, mensaje: 'No se pudo conectar con el servidor. Verifica que los servicios estén en ejecución.' },
      { status: 401, cuerpo: null, mensaje: 'Tu sesión no es válida. Inicia sesión nuevamente.' },
      { status: 403, cuerpo: null, mensaje: 'No tienes permisos para realizar esta acción.' },
      { status: 404, cuerpo: null, mensaje: 'El videojuego solicitado no existe.' },
      { status: 500, cuerpo: { mensaje: 'Error interno del servidor' }, mensaje: 'Error interno del servidor' },
      { status: 503, cuerpo: null, mensaje: 'Error inesperado (503).' }
    ])('un error $status muestra: "$mensaje"', ({ status, cuerpo, mensaje }) => {
      api.listar.mockReturnValue(fallo(status, cuerpo));

      facade.cargar();

      expect(facade.error()).toBe(mensaje);
      expect(facade.cargando()).toBe(false);
    });

    it('limpiarMensajes borra el error y los errores por campo', () => {
      api.listar.mockReturnValue(fallo(403));
      facade.cargar();

      facade.limpiarMensajes();

      expect(facade.error()).toBeNull();
      expect(facade.erroresCampos()).toEqual({});
    });
  });

  describe('administración → ms-gestion', () => {

    const formulario: FormularioVideojuego = {
      titulo: '  Hades  ', desarrollador: 'Supergiant Games ', fechaLanzamiento: '2020-09-17',
      plataforma: 'PC', genero: ' Roguelike', descripcion: 'Zagreus escapa del inframundo ',
      precio: 14990, stock: 30, imagen: '   '
    };

    it('cargarGestion pide el listado a ms-gestion con el orden elegido', () => {
      gestion.listar.mockReturnValue(of([hades]));

      facade.cargarGestion('precio');

      expect(gestion.listar).toHaveBeenCalledWith('precio');
      expect(api.listar).not.toHaveBeenCalled();
      expect(facade.videojuegos()).toEqual([hades]);
    });

    it('formularioVacio entrega todos los campos vacíos', () => {
      expect(facade.formularioVacio()).toEqual({
        titulo: '', desarrollador: '', fechaLanzamiento: '', plataforma: '',
        genero: '', descripcion: '', precio: null, stock: null, imagen: ''
      });
    });

    it('cargarParaEditar convierte la fecha dd-MM-yyyy a yyyy-MM-dd del input date', () => {
      gestion.buscarPorId.mockReturnValue(of({ ...hades, imagen: null }));
      const alCargar = vi.fn();

      facade.cargarParaEditar(7, alCargar);

      expect(gestion.buscarPorId).toHaveBeenCalledWith(7);
      expect(alCargar).toHaveBeenCalledWith(expect.objectContaining({
        titulo: 'Hades', fechaLanzamiento: '2020-09-17', imagen: ''
      }));
      expect(facade.cargando()).toBe(false);
    });

    it('cargarParaEditar con error no llama al formulario', () => {
      gestion.buscarPorId.mockReturnValue(fallo(404));
      const alCargar = vi.fn();

      facade.cargarParaEditar(99, alCargar);

      expect(alCargar).not.toHaveBeenCalled();
      expect(facade.error()).toBe('El videojuego solicitado no existe.');
    });

    it('guardar sin id crea (POST): limpia textos, convierte la fecha e imagen vacía → null', () => {
      gestion.crear.mockReturnValue(of(hades));
      const alGuardar = vi.fn();

      facade.guardar(null, formulario, alGuardar);

      expect(gestion.crear).toHaveBeenCalledWith({
        titulo: 'Hades', desarrollador: 'Supergiant Games', fechaLanzamiento: '17-09-2020',
        plataforma: 'PC', genero: 'Roguelike', descripcion: 'Zagreus escapa del inframundo',
        precio: 14990, stock: 30, imagen: null
      });
      expect(gestion.actualizar).not.toHaveBeenCalled();
      expect(alGuardar).toHaveBeenCalledWith(hades);
      expect(facade.guardando()).toBe(false);
    });

    it('guardar con id actualiza (PUT) ese videojuego', () => {
      gestion.actualizar.mockReturnValue(of(hades));

      facade.guardar(7, { ...formulario, imagen: 'covers/pc_hades.jpg', precio: null, stock: null }, vi.fn());

      expect(gestion.crear).not.toHaveBeenCalled();
      expect(gestion.actualizar).toHaveBeenCalledWith(7, expect.objectContaining({
        imagen: 'covers/pc_hades.jpg', precio: 0, stock: 0
      }));
    });

    it('un 400 de ms-gestion muestra los errores por campo (formato "datos")', () => {
      gestion.crear.mockReturnValue(fallo(400, {
        mensaje: 'Solicitud inválida', datos: { titulo: 'El titulo es obligatorio' }
      }));
      const alGuardar = vi.fn();

      facade.guardar(null, formulario, alGuardar);

      expect(facade.erroresCampos()).toEqual({ titulo: 'El titulo es obligatorio' });
      expect(facade.error()).toBe('Solicitud inválida');
      expect(facade.guardando()).toBe(false);
      expect(alGuardar).not.toHaveBeenCalled();
    });

    it('también entiende el formato "campos" de ms-usuarios', () => {
      gestion.crear.mockReturnValue(fallo(400, { campos: { precio: 'El precio debe ser mayor a 0' } }));

      facade.guardar(null, formulario, vi.fn());

      expect(facade.erroresCampos()).toEqual({ precio: 'El precio debe ser mayor a 0' });
      expect(facade.error()).toBe('Los datos enviados no son válidos.');
    });

    it('un 400 sin detalle no deja errores por campo', () => {
      gestion.crear.mockReturnValue(fallo(400));

      facade.guardar(null, formulario, vi.fn());

      expect(facade.erroresCampos()).toEqual({});
      expect(facade.error()).toBe('Los datos enviados no son válidos.');
    });

    it('eliminar quita el videojuego de la lista local', () => {
      api.listar.mockReturnValue(of([hades, zelda]));
      facade.cargar();
      gestion.eliminar.mockReturnValue(of(null));

      facade.eliminar(7);

      expect(gestion.eliminar).toHaveBeenCalledWith(7);
      expect(facade.videojuegos()).toEqual([zelda]);
    });

    it('si eliminar falla (403), la lista no cambia', () => {
      api.listar.mockReturnValue(of([hades, zelda]));
      facade.cargar();
      gestion.eliminar.mockReturnValue(fallo(403));

      facade.eliminar(7);

      expect(facade.videojuegos()).toEqual([hades, zelda]);
      expect(facade.error()).toBe('No tienes permisos para realizar esta acción.');
    });
  });
});