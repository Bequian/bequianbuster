import { TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Formulario } from './formulario';
import { FormularioVideojuego, Videojuego } from '../../models/videojuego';
import { environment } from '../../../environments/environment';

function formularioValido(): NgForm {
  return { invalid: false, control: { markAllAsTouched: vi.fn() } } as unknown as NgForm;
}

const hades: Videojuego = {
  id: 7, titulo: 'Hades', desarrollador: 'Supergiant Games', fechaLanzamiento: '17-09-2020',
  plataforma: 'PC', genero: 'Roguelike', descripcion: 'Zagreus escapa del inframundo',
  precio: 14990, stock: 30, imagen: null
};
const datosValidos: FormularioVideojuego = {
  titulo: 'Hades', desarrollador: 'Supergiant Games', fechaLanzamiento: '2020-09-17',
  plataforma: 'PC', genero: 'Roguelike', descripcion: 'Zagreus escapa del inframundo',
  precio: 14990, stock: 30, imagen: ''
};

describe('Formulario (administración de productos)', () => {
  let harness: RouterTestingHarness;
  let http: HttpTestingController;
  let router: Router;

  async function abrir(url: string): Promise<Formulario> {
    harness = await RouterTestingHarness.create();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const componente = await harness.navigateByUrl(url, Formulario);
    await harness.fixture.whenStable();     // ngModel registra los campos
    return componente;
  }

  /**
   * Carga datos válidos en el formulario.
   * Desde Angular 22 los componentes son OnPush por defecto: una asignación directa
   * no los marca para revisión, así que se marca manualmente (como lo haría un evento
   * real del usuario) y luego se espera a que ngModel copie los valores a los campos.
  */
  async function completar(componente: Formulario): Promise<void> {
    componente['form'] = { ...datosValidos };
    harness.routeDebugElement!.injector.get(ChangeDetectorRef).markForCheck();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/nuevo', component: Formulario },
          { path: 'admin/editar/:id', component: Formulario }
        ]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
  });

  afterEach(() => http.verify());

  it('en /admin/nuevo parte vacío y en modo creación, sin pedir datos', async () => {
    const componente = await abrir('/admin/nuevo');

    expect(componente['esEdicion']).toBe(false);
    expect(componente['form'].titulo).toBe('');
    http.expectNone(r => r.url.startsWith(environment.apiGestion));
  });

  it('en /admin/editar/7 carga el videojuego desde ms-gestion y adapta la fecha al input', async () => {
    const componente = await abrir('/admin/editar/7');

    http.expectOne(`${environment.apiGestion}/7`).flush(hades);

    expect(componente['esEdicion']).toBe(true);
    expect(componente['form'].titulo).toBe('Hades');
    expect(componente['form'].fechaLanzamiento).toBe('2020-09-17');
  });

  it('enviar el formulario vacío marca los campos inválidos y no llama al backend', async () => {
    await abrir('/admin/nuevo');
    const vista = harness.routeNativeElement!;

    vista.querySelector('form')!.dispatchEvent(new Event('submit'));
    harness.detectChanges();

    expect(vista.querySelector('#titulo')!.classList).toContain('is-invalid');
    expect(vista.querySelectorAll('.is-invalid').length).toBeGreaterThan(1);
    http.expectNone(r => r.url.startsWith(environment.apiGestion));
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('con datos válidos crea el videojuego (POST) y vuelve a Gestión de productos', async () => {
    const componente = await abrir('/admin/nuevo');
    componente['form'] = { ...datosValidos };

    componente['guardar'](formularioValido());

    const req = http.expectOne(environment.apiGestion);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.fechaLanzamiento).toBe('17-09-2020');
    req.flush(hades, { status: 201, statusText: 'Created' });

    expect(router.navigate).toHaveBeenCalledWith(['/admin/productos']);
  });

  it('en modo edición guarda con PUT sobre el mismo id', async () => {
    const componente = await abrir('/admin/editar/7');
    http.expectOne(`${environment.apiGestion}/7`).flush(hades);
    componente['form'] = { ...componente['form'], stock: 50 };

    componente['guardar'](formularioValido());

    const req = http.expectOne(`${environment.apiGestion}/7`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.stock).toBe(50);
    req.flush({ ...hades, stock: 50 });

    expect(router.navigate).toHaveBeenCalledWith(['/admin/productos']);
  });

  it('si ms-gestion rechaza los datos (400), muestra el error junto al campo y no navega', async () => {
    const componente = await abrir('/admin/nuevo');
    await completar(componente);

    componente['guardar'](formularioValido());
    http.expectOne(environment.apiGestion).flush(
      { mensaje: 'Solicitud inválida', datos: { titulo: 'El titulo es obligatorio' } },
      { status: 400, statusText: 'Bad Request' });
    harness.detectChanges();

    const vista = harness.routeNativeElement!;
    expect(vista.querySelector('#titulo')!.classList).toContain('is-invalid');
    expect(vista.textContent).toContain('El titulo es obligatorio');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});