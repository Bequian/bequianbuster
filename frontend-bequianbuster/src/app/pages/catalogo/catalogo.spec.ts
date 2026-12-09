import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Catalogo } from './catalogo';
import { Videojuego } from '../../models/videojuego';
import { environment } from '../../../environments/environment';

const juego = (id: number, titulo: string, stock: number): Videojuego => ({
  id, titulo, desarrollador: 'Estudio', fechaLanzamiento: '01-01-2020', plataforma: 'PC',
  genero: 'Aventura', descripcion: 'Descripción', precio: 19990, stock, imagen: null
});

describe('Catalogo', () => {
  const zelda = juego(1, 'Zelda', 5);
  const hades = juego(2, 'Hades', 1);

  let fixture: ComponentFixture<Catalogo>;
  let component: Catalogo;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    sessionStorage.clear();   // independiente de las demás pruebas: sin sesión ni carrito previos

    await TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Catalogo);
    component = fixture.componentInstance;
    fixture.detectChanges();                                    // ngOnInit → GET del catálogo
    http.expectOne(environment.apiVideojuegos).flush([zelda, hades]);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('muestra los videojuegos que entrega ms-videojuegos', () => {
    const texto = fixture.nativeElement.textContent;
    expect(texto).toContain('Zelda');
    expect(texto).toContain('Hades');
  });

  it('buscar envía los filtros y muestra solo los resultados', () => {
    component['filtroTitulo'] = 'zel';

    component['buscar']();
    const req = http.expectOne(r => r.url === `${environment.apiVideojuegos}/buscar`);
    expect(req.request.params.get('titulo')).toBe('zel');
    req.flush([zelda]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Hades');
  });

  it('limpiar borra los filtros y vuelve a cargar el catálogo completo', () => {
    component['filtroTitulo'] = 'zel';
    component['filtroPlataforma'] = 'PC';

    component['limpiar']();

    expect(component['filtroTitulo']).toBe('');
    expect(component['filtroPlataforma']).toBe('');
    http.expectOne(environment.apiVideojuegos).flush([zelda, hades]);
  });

  it('ir a un ID válido navega al detalle; un ID vacío o 0 no navega', () => {
    component['idBuscado'] = 0;
    component['verPorId']();
    expect(router.navigate).not.toHaveBeenCalled();

    component['idBuscado'] = 2;
    component['verPorId']();
    expect(router.navigate).toHaveBeenCalledWith(['/videojuego', 2]);
  });

  it('agregar al carrito avisa y respeta el stock', () => {
    component['agregarAlCarrito'](hades);   // stock 1
    expect(component['aviso']()).toEqual({ texto: '"Hades" se agregó al carrito', ok: true });

    component['agregarAlCarrito'](hades);
    expect(component['aviso']()).toEqual({ texto: 'No queda más stock de "Hades"', ok: false });
  });

  it('eliminar pide confirmación y, si se acepta, usa ms-gestion', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    component['eliminar'](zelda);

    const req = http.expectOne(`${environment.apiGestion}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Zelda');
  });

  it('si se cancela la confirmación no elimina nada', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    component['eliminar'](zelda);

    expect(window.confirm).toHaveBeenCalled();
    http.expectNone(`${environment.apiGestion}/1`);
    expect(fixture.nativeElement.textContent).toContain('Zelda');
  });

  it('si la carátula no carga, muestra el logo como respaldo', () => {
    const img = document.createElement('img');

    component['sinImagen']({ target: img } as unknown as Event);

    expect(img.src).toContain('logo.svg');
    expect(img.classList).toContain('sin-imagen');
  });
});