import { assertCallbackAndParentValue, example, editingScenarios } from './support/fields';

describe('TextField interactive examples', () => {
  beforeEach(() => cy.visit('/iframe.html?id=components-textfield--interactive&viewMode=story'));
  editingScenarios(true);

  it('focuses the matching field via its label and preserves short grouped values', () => {
    example('grouped').find('label').click();
    cy.focused().should('have.id', 'grouped').type('234').blur().should('have.value', '234');
    assertCallbackAndParentValue('grouped', 'onChange', '234');
    example('letters').find('label').click();
    cy.focused().should('have.id', 'letters').type('fdfd67').should('have.value', 'fdfd');
    assertCallbackAndParentValue('letters', 'onChange', 'fdfd');
  });
});
