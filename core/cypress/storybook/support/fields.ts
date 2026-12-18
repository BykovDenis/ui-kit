export const example = (name: string) => cy.get(`[data-example="${name}"]`);
export const field = (name: string) => example(name).find('input');
const clearButton = '[data-test="btn-delete-value"]';

export function assertCallbackAndParentValue(name: string, event: string, value: string) {
  example(name).find('code').should('have.text', JSON.stringify([event, name, value, 'string']));
  example(name).find('output').should('have.text', JSON.stringify(value));
}

export function editingScenarios(labeled: boolean) {
  it('preserves ordinary edits and accepts a parent replacement and reset silently', () => {
    field('plain').type('fdsfdsfd3er23dEds');
    assertCallbackAndParentValue('plain', 'onChange', 'fdsfdsfd3er23dEds');
    example('plain').contains('div', 'Callbacks (').invoke('text').then(before => {
      example('plain').contains('button', 'Load 456').click();
      field('plain').should('have.value', '456');
      example('plain').contains('button', 'Reset').click();
      field('plain').should('have.value', '');
      example('plain').contains('div', 'Callbacks (').should('have.text', before);
      if (labeled) example('plain').find('label').parent().should('have.css', 'background-color', 'rgba(0, 0, 0, 0)');
    });
  });

  it('groups digits on blur and resumes editing the full value', () => {
    field('grouped').type('12345678');
    assertCallbackAndParentValue('grouped', 'onChange', '12345678');
    field('grouped').blur().should('have.value', '12\u00a0345\u00a0678');
    field('grouped').focus().should('have.value', '12345678').clear().type('43232');
    assertCallbackAndParentValue('grouped', 'onChange', '43232');
    field('grouped').blur().should('have.value', '43\u00a0232');
  });

  for (const [name, typed, result] of [
    ['numeric', 'ff12аааа34', '1234'],
    ['letters', 'ff12аааа34', 'ffаааа'],
    ['prefix', 'fdfd67', 'fdfd67'],
    ['prefix', '666fdfd6', 'fdfd6'],
    ['prefix', 'pg_6ewe', 'ewe'],
    ['prefix', 'pg_ff6ewe', 'ff6ewe'],
  ]) {
    it(`${name} accepts ${JSON.stringify(result)} from ${JSON.stringify(typed)}`, () => {
      field(name).type(typed).should('have.value', result);
      assertCallbackAndParentValue(name, 'onChange', result);
    });
  }

  it('reports clearing a populated numeric field', () => {
    field('numeric').type('12345');
    assertCallbackAndParentValue('numeric', 'onChange', '12345');
    example('numeric').find(clearButton).click();
    assertCallbackAndParentValue('numeric', 'onRemove', '');
    field('numeric').should('have.value', '');
  });

  it('delivers only the final debounced edit', () => {
    cy.clock();
    field('delayed').type('123').should('have.value', '123');
    example('delayed').contains('Callbacks (0)');
    cy.tick(301);
    assertCallbackAndParentValue('delayed', 'onChange', '123');
    example('delayed').contains('Callbacks (1)');
  });

  it('clears once even when a change is still pending', () => {
    cy.clock();
    field('delayed').type('123');
    example('delayed').find(clearButton).click();
    cy.tick(301);
    assertCallbackAndParentValue('delayed', 'onRemove', '');
    example('delayed').contains('Callbacks (1)');
    field('delayed').should('have.value', '');
  });

  it('cancels a pending edit when the parent replaces the value', () => {
    cy.clock();
    field('delayed-group').type('12345');
    example('delayed-group').contains('button', 'Load 456').click();
    cy.tick(301);
    field('delayed-group').should('have.value', '456');
    example('delayed-group').contains('Callbacks (0)');
  });

  it('clears a grouped field without emitting the pending edit on blur', () => {
    cy.clock();
    field('delayed-group').type('12345');
    example('delayed-group').find(clearButton).click();
    cy.tick(301);
    assertCallbackAndParentValue('delayed-group', 'onRemove', '');
    example('delayed-group').contains('Callbacks (1)');
    field('delayed-group').should('have.value', '');
  });

  it('keeps grouping after a debounced edit reaches the parent', () => {
    cy.clock();
    field('delayed-group').type('12345').blur().should('have.value', '12\u00a0345');
    cy.tick(301);
    assertCallbackAndParentValue('delayed-group', 'onChange', '12345');
    field('delayed-group').should('have.value', '12\u00a0345').focus().should('have.value', '12345');
  });

  it('skips the disabled field during keyboard navigation', () => {
    field('disabled').should('be.disabled').and('have.value', '123');
    field('delayed').focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.id', 'readonly');
    example('disabled').find(clearButton).should('not.exist');
    example('disabled').contains('Callbacks (0)');
  });

  it('allows keyboard focus and text selection on a read-only field', () => {
    field('delayed').focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should('have.id', 'readonly').and('have.attr', 'readonly');
    field('readonly').type('{selectall}', { force: true }).should($input => {
      const input = $input[0] as HTMLInputElement;
      expect(input.value.slice(input.selectionStart!, input.selectionEnd!)).to.equal('123');
    });
    cy.press(Cypress.Keyboard.Keys.BACKSPACE);
    field('readonly').should('have.value', '123');
    example('readonly').find(clearButton).should('not.exist');
    example('readonly').contains('Callbacks (0)');
  });

  it('supports keyboard deletion when the clear button is hidden', () => {
    example('keyboard').find(clearButton).should('not.exist');
    field('keyboard').type('{selectall}{backspace}').should('have.value', '');
    assertCallbackAndParentValue('keyboard', 'onChange', '');
    example('keyboard').contains('Callbacks (1)');
  });
}
