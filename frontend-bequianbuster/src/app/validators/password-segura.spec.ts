import { FormControl } from '@angular/forms';

import { PasswordSegura } from './password-segura';

describe('PasswordSegura (directiva validadora)', () => {
  const validador = new PasswordSegura();

  it('un campo vacío no se evalúa (eso lo controla "required")', () => {
    expect(validador.validate(new FormControl(''))).toBeNull();
    expect(validador.validate(new FormControl(null))).toBeNull();
  });

  it('una contraseña segura es válida', () => {
    expect(validador.validate(new FormControl('Bequian#2026'))).toBeNull();
  });

  it('informa todas las reglas que no se cumplen', () => {
    expect(validador.validate(new FormControl('bequian'))).toEqual({
      passwordInsegura: ['longitud', 'mayuscula', 'numero', 'especial']
    });
  });
});