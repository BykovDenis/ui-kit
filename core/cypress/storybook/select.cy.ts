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
});
