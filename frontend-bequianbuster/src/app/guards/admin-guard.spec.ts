import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { adminGuard } from './admin-guard';
import { Auth } from '../services/auth';

describe('adminGuard', () => {
  const esAdmin = signal(false);

  const ejecutar = () =>
    TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Auth, useValue: { esAdmin } }]
    });
  });

  it('un ADMIN puede entrar', () => {
    esAdmin.set(true);
    expect(ejecutar()).toBe(true);
  });

  it('un usuario que no es ADMIN va al login', () => {
    esAdmin.set(false);
    const resultado = ejecutar() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/login');
  });
});