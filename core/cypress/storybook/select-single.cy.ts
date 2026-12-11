describe('Select with single selection', () => {
  const input = '#select-text';
  const list = '#select-text-list';
  const options = list + ' [role="option"]';
  const clearWord = () => cy.get(input).parent().find('button[data-test="btn-delete-value"]').click();

  beforeEach(() => {
    cy.visit('/iframe.html?id=components-select--single-selection&viewMode=story');
  });

  for (const [type, id, query, label, value] of [
    ['strings', 'select-text', 'thr', 'three', '"three"'],
    ['numbers', 'select-digits', '32', '532', '532'],
    ['objects', 'select-object', 'юль', 'Июль', '"6"'],
  ]) {
    it('filters and selects from ' + type, () => {
      cy.get('#' + id).click().type(query);
      cy.contains('#' + id + '-list [role="option"]', label).click();
      cy.get('#' + id).should('have.value', label);
      cy.get('output[for="' + id + '"]').should('have.text', value);
      cy.get('#' + id).click();
      cy.get('#' + id + '-list [aria-selected="true"]').should('have.length', 1).and('have.text', label);
    });
  }

  it('offers creation for partial or missing matches and suppresses it for an exact match', () => {
    cy.get(input).click().type('vne');
    cy.get(list).find('button').should('have.length', 4).last().should('contain', 'Create new').click();
    cy.get(input).should('have.value', 'vne');
    clearWord();
    cy.get(input).should('have.value', '').click().type('vnekb');
    cy.get(list).find('button').should('have.length', 1).first().should('have.text', 'VNEKB');
    clearWord();
    cy.get(input).click().type('vnek');
    cy.get(list).find('button').should('have.length', 3).last().should('contain', 'Create new');
    clearWord();
    cy.get(input).click().type('b1');
    cy.get(list).find('button').should('have.length', 1).first().should('contain', 'Create new');
  });

  for (const id of ['select-disabled', 'select-objects-disabled']) {
    for (const target of ['input', 'label']) {
      it(id + ' stays closed when clicking its ' + target, () => {
        cy.get('#' + id).should('be.disabled');
        cy.get(target === 'input' ? '#' + id : 'label[for="' + id + '"]').click({ force: true });
        cy.get('#' + id + '-list').should('not.exist');
      });
    }
  }

  it('closes a filtered list with Escape', () => {
    cy.get(input).click().type('th');
    cy.get(list).should('be.visible');
    cy.get(input).type('{esc}');
    cy.get(list).should('not.exist');
  });

  it('closes a filtered list on outside click', () => {
    cy.get(input).click().type('th');
    cy.get(list).should('be.visible');
    cy.get('output[for="select-digits"]').click();
    cy.get(list).should('not.exist');
  });

  it('clears a selected string', () => {
    cy.get(input).click().type('one');
    cy.contains(options, /^one$/).click();
    cy.get(input).should('have.value', 'one');
    clearWord();
    cy.get(input).should('have.value', '');
    cy.get('output[for="select-text"]').should('have.text', 'null');
  });

  it('exposes the combobox and associated listbox', () => {
    cy.get(input).should('have.attr', 'role', 'combobox');
    cy.get(input).should('have.attr', 'aria-expanded', 'false');
    cy.get(input).should('have.attr', 'aria-autocomplete', 'list');
    cy.get(input).should('have.attr', 'aria-controls', list.slice(1));
    cy.get(input).click().should('have.attr', 'aria-expanded', 'true');
    cy.get(list).should('have.attr', 'role', 'listbox');
    cy.get(options).should('have.length.greaterThan', 1);
  });

  it('commits the highlighted option with Enter', () => {
    cy.get(input).click().type('{downarrow}{downarrow}');
    cy.get(input).invoke('attr', 'aria-activedescendant').then(id => {
      cy.get('#' + id).invoke('text').then(label => {
        cy.get(input).type('{enter}').should('have.value', label);
      });
    });
    cy.get(input).should('have.attr', 'aria-expanded', 'false');
  });

  it('closes after keyboard navigation without committing the option', () => {
    cy.get(input).click().type('{downarrow}');
    cy.get(list).should('be.visible');
    cy.get(input).type('{esc}').should('have.attr', 'aria-expanded', 'false');
    cy.get('output[for="select-text"]').should('have.text', 'null');
  });
  it('commits the filtered numeric option with Enter and keeps other fields independent', () => {
    cy.get('#select-object').click().type('юль');
    cy.contains('#select-object-list [role="option"]', /^Июль$/).click();
    cy.get('#select-digits').click().type('32');
    cy.get('#select-digits-list [role="option"]').should('have.length', 1).and('have.text', '532');
    cy.get('#select-digits').type('{enter}');
    cy.get('output[for="select-digits"]').should('have.text', '532');
    cy.get('#select-object').should('have.value', 'Июль');
    cy.get('output[for="select-object"]').should('have.text', '"6"');
    cy.get(input).should('have.value', '');
  });
});
