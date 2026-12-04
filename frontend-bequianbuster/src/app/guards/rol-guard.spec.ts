import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { rolGuard } from './rol-guard';
import { Auth } from '../services/auth';
import { Sesion } from '../models/sesion';

describe('rolGuard (patrón Factory)', () => {
  // Doble de prueba: solo la señal "sesion" que usa el guard
  const sesion = signal<Sesion | null>(null);

  const ejecutar = (rol: 'ADMIN' | 'CLIENTE') =>
    TestBed.runInInjectionContext(() =>
      rolGuard(rol)({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  const ruta = (resultado: unknown) =>
    TestBed.inject(Router).serializeUrl(resultado as UrlTree);

  beforeEach(() => {
    sesion.set(null);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Auth, useValue: { sesion } }]
    });
  });

  it('sin sesión redirige al login', () => {
    expect(ruta(ejecutar('CLIENTE'))).toBe('/login');
  });

  it('con el rol solicitado permite el acceso', () => {
    sesion.set({ usuario: 'cliente1', rol: 'CLIENTE', credenciales: 'ficticia' });
    expect(ejecutar('CLIENTE')).toBe(true);
  });

  it('con otro rol redirige al catálogo (un ADMIN no entra al checkout)', () => {
    sesion.set({ usuario: 'admin', rol: 'ADMIN', credenciales: 'ficticia' });
    expect(ruta(ejecutar('CLIENTE'))).toBe('/catalogo');
  });
});