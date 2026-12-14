import { assertCallbackAndParentValue, field, editingScenarios } from './support/fields';

describe('Input interactive examples', () => {
  beforeEach(() => cy.visit('/iframe.html?id=components-input--interactive&viewMode=story'));
  editingScenarios(false);

  for (const [name, typed, result] of [
    ['digits', 'fds8908f90ds9f', '8908909'],
    ['numeric', '123456ава78', '12345678'],
    ['trim', '    pg_ff6ewe       ', 'pg_ff6ewe'],
  ]) {
    it('normalizes ' + name + ' input', () => {
      field(name).type(typed).should('have.value', result);
      assertCallbackAndParentValue(name, 'onChange', result);
    });
  }

  for (const [typed, bounded] of [['0', '1'], ['6000', '5000'], ['345', '345']]) {
    it('applies numeric bounds only to number inputs for ' + typed, () => {
      field('text-bounds').clear().type(typed).blur().should('have.value', typed);
      assertCallbackAndParentValue('text-bounds', 'onChange', typed);
      field('bounds').clear().type(typed).blur().should('have.value', bounded);
      assertCallbackAndParentValue('bounds', 'onChange', bounded);
    });
  }

  it('keeps digit-filtered text empty after clearing and blurring', () => {
    field('text-bounds').clear().blur().should('have.value', '');
    assertCallbackAndParentValue('text-bounds', 'onChange', '');
  });
});
