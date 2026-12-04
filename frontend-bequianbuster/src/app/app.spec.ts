import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    sessionStorage.clear();   // sin sesión ni carrito de una prueba anterior

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
  });

  it('crea la aplicación', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('muestra la marca BequianBuster en la barra de navegación', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const marca = (fixture.nativeElement as HTMLElement).querySelector('.navbar-brand');
    expect(marca?.textContent).toContain('Bequian');
  });
});