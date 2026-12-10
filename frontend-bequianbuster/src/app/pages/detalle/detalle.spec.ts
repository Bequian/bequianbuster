import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Detalle } from './detalle';
import { Videojuego } from '../../models/videojuego';
import { Sesion } from '../../models/sesion';
import { environment } from '../../../environments/environment';

const zelda: Videojuego = {
  id: 3, titulo: 'Zelda: Breath of the Wild', desarrollador: 'Nintendo', fechaLanzamiento: '03-03-2017',
  plataforma: 'Nintendo Switch', genero: 'Aventura', descripcion: 'Explora Hyrule',
  precio: 49990, stock: 5, imagen: 'covers/no-existe.jpg'
};
const admin: Sesion = { usuario: 'admin', rol: 'ADMIN', credenciales: 'ficticia' };

describe('Detalle', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;

  /** Abre /videojuego/:id como lo haría el navegador y devuelve la vista. */
  async function abrir(id: number, sesion?: Sesion): Promise<HTMLElement> {
    if (sesion) {
      sessionStorage.setItem('bb_sesion', JSON.stringify(sesion));
    }
    harness = await RouterTestingHarness.create();
    http = TestBed.inject(HttpTestingController);
    await harness.navigateByUrl(`/videojuego/${id}`, Detalle);
    return harness.routeNativeElement!;
  }

  /** Responde la petición del detalle y actualiza la vista. */
  function responder(id: number, cuerpo: object, estado = 200): void {
    http.expectOne(`${environment.apiVideojuegos}/${id}`)
      .flush(cuerpo, { status: estado, statusText: estado === 200 ? 'OK' : 'Error' });
    harness.detectChanges();
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'videojuego/:id', component: Detalle }]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
  });

  afterEach(() => http.verify());

  it('lee el id de la URL y muestra los datos del videojuego', async () => {
    const vista = await abrir(3);
    responder(3, zelda);

    expect(vista.textContent).toContain('Zelda: Breath of the Wild');
    expect(vista.textContent).toContain('Nintendo');
    expect(vista.textContent).toContain('5 unid.');
  });

  it('un videojuego sin stock aparece como "Agotado"', async () => {
    const vista = await abrir(3);
    responder(3, { ...zelda, stock: 0 });

    expect(vista.textContent).toContain('Agotado');
  });

  it('si el videojuego no existe muestra el mensaje del backend', async () => {
    const vista = await abrir(99);
    responder(99, { mensaje: 'Videojuego no encontrado con id: 99' }, 404);

    expect(vista.querySelector('.alert-danger')?.textContent).toContain('Videojuego no encontrado con id: 99');
  });

  it('un cliente o visitante no ve el botón Editar', async () => {
    const vista = await abrir(3);
    responder(3, zelda);

    expect(vista.querySelector('a[href="/admin/editar/3"]')).toBeNull();
  });

  it('un ADMIN ve el botón Editar de ese videojuego', async () => {
    const vista = await abrir(3, admin);
    responder(3, zelda);

    expect(vista.querySelector('a[href="/admin/editar/3"]')).not.toBeNull();
  });

  it('si la carátula no carga, muestra el logo', async () => {
    const vista = await abrir(3);
    responder(3, zelda);

    const img = vista.querySelector('img')!;
    img.dispatchEvent(new Event('error'));

    expect(img.getAttribute('src')).toBe('logo.svg');
    expect(img.classList).toContain('sin-imagen');
  });
});