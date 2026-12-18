import { themes } from '../../packages/styles/src/themes';

const field = () => cy.get<HTMLInputElement>('#date');
const dialog = () => cy.get('[role=dialog]');
const clearDate = () => cy.get('#date-btn-delete-value').click();
const parent = (value: string | null) => cy.get('#parent-value').should('have.text', JSON.stringify(value));
const event = (kind: string, ...args: unknown[]) =>
  cy.contains('#events li', kind + ' ' + JSON.stringify(['date', ...args])).should('exist');

function visit(story: string) {
  cy.visit('/iframe.html?id=components-datepicker--' + story + '&viewMode=story');
  field().should('be.visible');
}

// A synthetic paste does not perform the browser's default insertion.
// Insert the clipboard payload as one edit, preserving the current selection.
function paste(text: string) {
  field().then(($input) => {
    const input = $input[0];
    const win = input.ownerDocument.defaultView!;
    const data = new win.DataTransfer();
    data.setData('text/plain', text);
    const pasteEvent = new win.ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
    if (input.dispatchEvent(pasteEvent)) {
      expect(input.ownerDocument.execCommand('insertText', false, text)).to.equal(true);
    }
  });
}

for (const dotted of [true, false]) {
  const story = dotted ? 'change-driven' : 'blur-driven';
  const commit = dotted ? 'onChange' : 'onBlur';
  const date = (day: string, month = '10', year = '2024') =>
    dotted ? [day, month, year].join('.') : [year, month, day].join('-');
  const start = dotted ? 3 : 5;
  const message = () => cy.get('[data-test-id=date-text-message]');

  describe('Datepicker ' + story, () => {
    for (const flag of [false, true]) {
      it('reports partial, impossible, ranged and valid input with input flag ' + flag, () => {
        visit(story);
        if (flag) cy.contains('label', 'Use input change flag').click();
        event('onChange', null, true);
        cy.get('#maximum').type(date('20'));
        cy.get('label[for=date]').click();
        field().type('1').should('have.attr', 'data-error', 'true');
        event('onChange', '1', flag);
        message().should('have.text', 'Дата не валидна');
        clearDate();
        for (const [day, valid] of [
          ['40', false],
          ['21', false],
          ['15', true],
        ] as const) {
          field().type(date(day)).blur().should('have.value', date(day)).and('have.attr', 'data-error', String(!valid));
          event(commit, date(day), valid);
          parent(date(day));
          if (day === '21') message().should('have.text', 'Дата больше допустимой');
          clearDate();
        }
        field().should('have.value', '').and('have.css', 'color', themes.dark.palette.baseFontColor);
      });
    }

    it('shows external errors independently of a valid entered date', () => {
      visit(story);
      cy.contains('label', 'External error').click();
      field()
        .type(date('15'))
        .blur()
        .should('have.attr', 'data-error', 'true')
        .and('have.css', 'color', themes.dark.palette.secondary.main);
      event('onChange', date('15'), true);
      cy.contains('label', 'External error').click();
      field().should('have.css', 'color', themes.dark.palette.baseFontColor);
      field().focus().should('have.css', 'color', themes.dark.palette.primary.main);
    });

    it('renders the demo parent error when the user clears the field', () => {
      visit(story);
      cy.contains('label', 'Parent requires a date').click();
      field().should('have.attr', 'data-error', 'true');
      field().type(date('15')).blur().should('have.attr', 'data-error', 'false');
      clearDate();
      field().should('have.value', '').and('have.attr', 'data-error', 'true');
    });

    it('edits a middle digit and keeps the remaining segments', () => {
      visit(story);
      field().type(date('19', '02')).blur();
      field()
        .focus()
        .type('{home}' + '{rightarrow}'.repeat(start));
      field()
        .type('{del}1')
        .should('have.value', date('19', '12'))
        .then(($el) => {
          expect($el[0].selectionStart).to.equal(start + 1);
        });
      field().blur();
      parent(date('19', '12'));
    });

    it('pastes digits and replaces the selected month in one edit', () => {
      visit(story);
      field().focus();
      paste(date('15').replace(/[.-]/g, ''));
      field()
        .should('have.value', date('15'))
        .then(($el) => $el[0].setSelectionRange(start, start + 2));
      paste('12');
      field()
        .should('have.value', date('15', '12'))
        .then(($el) => {
          expect($el[0].selectionStart).to.equal(date('15', '12').length);
        });
      field().blur();
      parent(date('15', '12'));
      clearDate();
      field().focus();
      paste(date('19'));
      field().blur().should('have.value', date('19'));
      parent(date('19'));
    });

    it('observes parent loads, resets and user clears', () => {
      visit(story);
      cy.contains('button', 'Load date').click();
      field().should('have.value', date('15'));
      cy.contains('button', 'Reset date').click();
      field().should('have.value', '');
      parent(null);
      cy.contains('button', 'Load date').click();
      clearDate();
      event('onRemove', null);
      field().should('have.value', '');
      cy.contains('label', 'Register onRemove').click();
      cy.contains('button', 'Load date').click();
      clearDate();
      cy.get('#events li').filter(':contains("onRemove")').should('have.length', 1);
      field().should('have.value', date('15')).clear().blur().should('have.value', '');
      event('onChange', '', true);
    });

    it('completes typed dates with Enter and Tab', () => {
      visit(story);
      field()
        .type(date('15') + '{enter}')
        .should('not.be.focused');
      parent(date('15'));
      event(commit, date('15'), true);
      clearDate();
      field().type(date('18'));
      cy.press(Cypress.Keyboard.Keys.TAB);
      field().should('not.be.focused');
      parent(date('18'));
      event(commit, date('18'), true);
    });

    it('navigates months and years, selects a day and dismisses a browsed period', () => {
      visit(story);
      cy.contains('button', 'Load date').click();
      field().click();
      for (const [direction, month, year] of [
        ['previous-month', '9', '2024'],
        ['next-month', '10', '2024'],
        ['previous-year', '10', '2023'],
        ['next-year', '10', '2024'],
        ['next-month', '11', '2024'],
      ]) {
        cy.get('#get-' + direction + '-date').click();
        const label = dotted ? '8.' + month + '.' + year : year + '-' + month + '-8';
        dialog().find('button[name="8"]').should('have.attr', 'aria-label', label);
      }
      dialog().find('button[name="8"]').click();
      field().should('have.value', date('08', '11'));
      parent(date('08', '11'));
      field().click();
      cy.get('#get-next-year-date').click();
      cy.get('body').type('{esc}');
      dialog().should('not.exist');
      field().should('have.value', date('08', '11')).click();
      cy.get('#parent-value').click();
      dialog().should('not.exist');
      parent(date('08', '11'));
    });

    it('commits month and year dropdown selections without a day click', () => {
      visit(story);
      cy.contains('button', 'Load date').click();
      field().click();
      cy.get('#datepicker-month-date').focus();
      cy.get('#datepicker-month-date-list button[data-value="8"]').click();
      field().should('have.value', date('15', '09')).click();
      cy.get('#datepicker-year-date').click();
      cy.get('button[data-value="2025"]').click();
      field().should('have.value', date('15', '09', '2025'));
      parent(date('15', '09', '2025'));
    });

    it('updates inclusive calendar limits after selection', () => {
      visit(story);
      cy.get('#minimum').type(date('03'));
      cy.get('#maximum').type(date('20'));
      cy.contains('button', 'Load date').click();
      field().click();
      dialog().find('button[name="2"]').should('be.disabled');
      dialog().find('button[name="3"]').should('be.enabled');
      dialog().find('button[name="20"]').should('be.enabled');
      dialog().find('button[name="21"]').should('be.disabled');
      dialog().find('button[name="8"]').click();
      field().should('have.value', date('08'));
      parent(date('08'));
      cy.get('#minimum').clear().type(date('07'));
      cy.get('#maximum').clear().type(date('25'));
      field().click();
      dialog().find('button[name="6"]').should('be.disabled');
      dialog().find('button[name="7"]').should('be.enabled');
      dialog().find('button[name="25"]').should('be.enabled');
      dialog().find('button[name="26"]').should('be.disabled');
    });
  });
}

describe('Datepicker calendar actions and field states', () => {
  for (const [minimum, maximum, allowed] of [
    ['03', '20', true],
    ['15', '20', true],
    ['03', '15', true],
    ['16', '20', false],
    ['03', '14', false],
  ] as const) {
    it('checks Today for October ' + minimum + ' through ' + maximum, () => {
      cy.clock(new Date(2024, 9, 15, 12).getTime(), ['Date']);
      visit('change-driven');
      cy.get('#minimum').type(minimum + '.10.2024');
      cy.get('#maximum').type(maximum + '.10.2024');
      field().click();
      cy.get('#date-btn-set-today').should(allowed ? 'be.enabled' : 'be.disabled');
      if (allowed) {
        cy.get('#date-btn-set-today').click();
        field().should('have.value', '15.10.2024');
        parent('15.10.2024');
      } else {
        field().should('have.value', '');
        parent(null);
      }
    });
  }

  it('prevents editing, opening and clearing a disabled date', () => {
    visit('change-driven');
    cy.contains('label', 'Disable field').click();
    cy.contains('button', 'Load date').click();
    field().should('be.disabled').and('have.value', '15.10.2024');
    cy.get('#date-btn-delete-value').should('be.disabled');
    dialog().should('not.exist');
  });

  it('allows keyboard editing with the clear button hidden', () => {
    visit('change-driven');
    cy.contains('label', 'Hide clear button').click();
    field().type('15102024').should('have.value', '15.10.2024');
    cy.get('#date-btn-delete-value').should('not.exist');
    field().clear().type('16102024');
    parent('16.10.2024');
  });

  it('overwrites a middle digit with the arrow keys and commits on Enter', () => {
    visit('blur-driven');
    field().type('20240401{leftArrow}{leftArrow}{leftArrow}5{enter}').should('have.value', '2024-05-01');
    parent('2024-05-01');
  });

  it('filters letters and exercises overflow input', () => {
    visit('blur-driven');
    field().type('ew20df24ff04fd01').blur().should('have.value', '2024-04-01');
    for (const [input, expected] of [
      ['202410401', '2024-10-41'],
      ['120240401', '1202-40-41'],
      ['210240401', '2102-40-41'],
    ]) {
      clearDate();
      field().type(input).blur().should('have.value', expected);
      parent(expected);
    }
  });
});
