describe('Datepicker with a read-only value', () => {
  it('accepts focus without opening the calendar or clearing the date', () => {
    cy.visit('/iframe.html?id=components-datepicker--light-theme&args=readOnly:true&viewMode=story');
    cy.get('#light-theme-datepicker').should('have.attr', 'readonly');
    cy.get('#light-theme-datepicker').click().should('be.focused').and('have.value', '03.11.2023');
    cy.get('[role=dialog]').should('not.exist');
    cy.get('#light-theme-datepicker-btn-delete-value').should('be.disabled');
  });
});
