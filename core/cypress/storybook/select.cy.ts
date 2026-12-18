describe('Storybook Select', () => {
  it('retains the selected client IDs when reopened and clears them', () => {
    cy.visit('/iframe.html?id=components-select--multiple-clients&viewMode=story');
    const input = '#select-clients';
    const options = '#select-clients-list [role="option"]';

    cy.get(input).click().type('{enter}');
    cy.contains(options, /\b111$/).should('have.attr', 'aria-selected', 'true');
    cy.contains(options, /^121$/).click().should('have.attr', 'aria-selected', 'true');
    cy.get(input).type('{enter}');
    cy.contains(options, /^121$/).should('have.attr', 'aria-selected', 'false');
    cy.get(input).type('{enter}{esc}').should('have.value', 'Выбрано: 2').click();

    cy.get(options).filter('[aria-selected="true"]').should('have.length', 2);
    for (const id of ['111', '121']) {
      cy.contains(options, new RegExp('\\b' + id + '$')).should('have.attr', 'aria-selected', 'true');
    }
    cy.get('[aria-label="Очистить выбор"]').click();
    cy.get(input).should('have.value', '');
  });

  it('targets the navigated or hovered client on Enter without toggling the first client', () => {
    cy.visit('/iframe.html?id=components-select--multiple-clients&viewMode=story');
    const input = '#select-clients';
    const rows = '#select-clients-list [role="option"]';
    cy.get(input).click().type('{downarrow}');
    cy.get(input).should('have.attr', 'aria-activedescendant', 'select-clients-option-1');
    cy.focused().type('{enter}');
    cy.get(rows).eq(1).should('have.attr', 'aria-selected', 'true');
    cy.get(rows).eq(2).trigger('mousemove', { eventConstructor: 'MouseEvent' });
    cy.get(input).should('have.attr', 'aria-activedescendant', 'select-clients-option-2');
    cy.focused().type('{enter}');
    cy.get(rows).eq(2).should('have.attr', 'aria-selected', 'true');
    cy.get(rows).eq(1).should('have.attr', 'aria-selected', 'true');
    cy.get(rows).first().should('have.attr', 'aria-selected', 'false');
  });
});
