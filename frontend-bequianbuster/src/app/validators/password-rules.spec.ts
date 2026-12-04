import { PATRON_EMAIL, PATRON_USERNAME, REGLAS_PASSWORD } from './password-rules';

/** Devuelve los id de las reglas que NO cumple el valor. */
const fallidas = (valor: string) =>
  REGLAS_PASSWORD.filter(regla => !regla.cumple(valor)).map(regla => regla.id);

describe('REGLAS_PASSWORD (mismas reglas que ms-usuarios)', () => {

  it('una contraseña que cumple las 6 reglas no falla ninguna', () => {
    expect(fallidas('Bequian#2026')).toEqual([]);
  });

  it.each([
    ['Ab1#',                     'longitud'],   // 4 caracteres
    ['A'.repeat(70) + 'b1#',     'longitud'],   // 73 caracteres (máximo 72)
    ['bequian#2026',             'mayuscula'],
    ['BEQUIAN#2026',             'minuscula'],
    ['Bequian#Duoc',             'numero'],
    ['Bequian2026',              'especial'],
    ['Bequian #2026',            'espacios']
  ])('"%s" incumple solo la regla "%s"', (valor, regla) => {
    expect(fallidas(valor)).toEqual([regla]);
  });

  it('el límite exacto de 8 y de 72 caracteres se acepta', () => {
    expect(fallidas('Bequi#26')).toEqual([]);
    expect(fallidas('B'.repeat(68) + 'q#26')).toEqual([]);
  });
});

describe('Patrones de username y correo', () => {
  const username = new RegExp(PATRON_USERNAME);
  const correo = new RegExp(PATRON_EMAIL);

  it.each([
    ['jugador1', true], ['j.uno-2', true], ['1jugador', false], ['_admin', false]
  ])('username "%s" → %s', (valor, valido) => {
    expect(username.test(valor)).toBe(valido);
  });

  it.each([
    ['jugador@duoc.cl', true], ['nombre.apellido@correo.com', true],
    ['sin-arroba.cl', false], ['jugador@duoc', false]
  ])('correo "%s" → %s', (valor, valido) => {
    expect(correo.test(valor)).toBe(valido);
  });
});