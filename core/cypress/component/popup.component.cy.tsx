import { createPortal } from 'react-dom';
import { mount } from 'cypress/react';
import { cloneElement, useRef, useState } from 'react';
import Popup from '../../packages/popup/src';
import Select from '../../packages/select/src';
import MultiSelect from '../../packages/multi-select/src';
import Datepicker from '../../packages/datepicker/src';
import { ThemeProvider, themes } from '../../packages/styles/src';

const panel = '[aria-label="Panel"]';
function anchorRect(element: HTMLElement, selector = '#anchor') {
  const anchor = element.ownerDocument.querySelector(selector);
  if (!anchor) throw new Error('Missing anchor ' + selector);
  return anchor.getBoundingClientRect();
}

const escape = () => cy.press(Cypress.Keyboard.Keys.ESC);

function Geometry() {
  const ref = useRef<HTMLButtonElement>(null);
  const [key, setKey] = useState(1);
  const [visible, show] = useState(true);
  return (
    <ThemeProvider value={{ ...themes.dark, components: { Popup: { placement: 'right-end', offset: 8 } } }}>
      <div id="scroll" style={{ overflow: 'auto', height: 160 }}>
        <div style={{ height: 600, paddingTop: 60 }}>
          {visible && (
            <button key={key} ref={ref} style={{ width: 120 }} id="anchor">
              Anchor
            </button>
          )}
        </div>
      </div>
      <button id="replace" onClick={() => setKey(key + 1)}>
        Replace
      </button>
      <button id="toggle" onClick={() => show(!visible)}>
        Toggle
      </button>
      <Popup isOpen anchorRef={ref} aria-label="Panel">
        <input id="edit" />
      </Popup>
    </ThemeProvider>
  );
}

describe('Popup', () => {
  it('tracks the original parent, flips without losing the caret and constrains oversized content', () => {
    mount(
      <div id="parent" style={{ position: 'relative', top: 50, height: 40, width: 240 }}>
        <Popup isOpen aria-label="Panel">
          <input id="text" />
          <div id="content" style={{ height: 50 }} />
        </Popup>
      </div>
    );
    cy.get(panel).should((el) => {
      const anchor = anchorRect(el[0], '#parent');
      const box = el[0].getBoundingClientRect();
      expect(box.top).to.be.closeTo(anchor.bottom + 2, 1);
      expect(box.width).to.equal(240);
    });
    cy.get<HTMLInputElement>('#text')
      .type('notes')
      .then((el) => el[0].setSelectionRange(2, 2));
    cy.get('#parent').invoke('css', 'top', 'calc(100vh - 60px)').invoke('css', 'position', 'absolute');
    cy.get(panel).should((el) =>
      expect(el[0].getBoundingClientRect().bottom).to.be.closeTo(anchorRect(el[0], '#parent').top - 2, 1)
    );
    cy.get<HTMLInputElement>('#text')
      .should('have.focus')
      .and('have.value', 'notes')
      .its('0.selectionStart')
      .should('eq', 2);
    cy.get('#content').invoke('css', 'height', '2000px');
    cy.get(panel).should((el) => {
      expect(el[0].scrollHeight).to.be.greaterThan(el[0].clientHeight);
      expect(el[0].getBoundingClientRect().top).to.be.at.least(-1);
    });
  });

  it('uses theme placement, follows replacement and resizing and preserves hidden content', () => {
    mount(<Geometry />);
    const aligned = () =>
      cy.get(panel).should((el) => {
        const anchor = anchorRect(el[0]);
        const box = el[0].getBoundingClientRect();
        expect(box.left).to.be.closeTo(anchor.right + 8, 1);
        expect(box.bottom).to.be.closeTo(anchor.bottom, 1);
        expect(box.width).to.equal(anchor.width);
      });
    aligned();
    cy.get('#anchor').invoke('css', 'width', '180px');
    aligned();
    cy.get('#edit').type('draft');
    cy.get('#scroll').scrollTo('bottom');
    cy.get(panel).should('not.be.visible');
    cy.get('#edit').should('not.have.focus');
    cy.get('#scroll').scrollTo('top');
    aligned();
    cy.get('#edit').should('not.have.focus');
    cy.get('#replace').click();
    aligned();
    cy.get('#toggle').click();
    cy.get(panel).should('not.be.visible');
    cy.get('#toggle').click();
    aligned();
    cy.get('#edit').should('have.value', 'draft').and('not.have.focus');
  });

  it('lets props override theme placement and offset and leaves anchor clicks to the owner', () => {
    const close = cy.stub();
    const ref = { current: null };
    mount(
      <ThemeProvider value={{ ...themes.light, components: { Popup: { placement: 'right', offset: 8 } } }}>
        <button id="anchor" ref={ref}>
          Anchor
        </button>
        <Popup
          isOpen
          anchorRef={ref}
          placement="bottom-start"
          offset={0}
          aria-label="Panel"
          onClose={close}
          closeOnOutsideClick
        >
          Text
        </Popup>
        <button id="outside" style={{ marginLeft: 320 }}>
          Outside
        </button>
      </ThemeProvider>
    );
    cy.get(panel).should((el) => expect(el[0].getBoundingClientRect().top).to.be.closeTo(anchorRect(el[0]).bottom, 1));
    cy.get('#anchor').click();
    cy.get(panel).trigger('mousedown');
    cy.get('#outside').trigger('mouseup').trigger('click');
    cy.then(() => expect(close).not.to.be.called);
    cy.get('#anchor').trigger('pointerdown');
    cy.get('#outside').trigger('pointerup').trigger('click', { detail: 1 });
    cy.get('#outside').trigger('pointerdown').trigger('pointercancel').trigger('click', { detail: 1 });
    cy.then(() => expect(close).not.to.be.called);
    cy.get('#outside').click();
    cy.then(() => expect(close).to.be.calledOnce);
  });

  it('allows Tab to leave, keeps outside focus and restores keyboard focus on Escape', () => {
    function Focus() {
      const anchor = useRef<HTMLButtonElement>(null);
      const [open, show] = useState(false);
      return (
        <>
          <button id="opener" ref={anchor} onClick={() => show(true)}>
            Open
          </button>
          <Popup isOpen={open} anchorRef={anchor} aria-labelledby="opener" onClose={() => show(false)}>
            <button id="inner">Inner</button>
          </Popup>
          <button id="next">Next</button>
        </>
      );
    }
    mount(<Focus />);
    cy.get('#opener').click();
    cy.get('[aria-labelledby="opener"]').should('have.focus');
    escape();
    cy.get('#opener').should('have.focus').click();
    cy.get('#inner').focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.get('#next').should('have.focus');
    cy.get('#inner').should('be.visible');
    escape();
    cy.get('#inner').should('not.exist');
    cy.get('#next').should('have.focus');
  });

  for (const disabled of [false, true]) {
    it('routes nested clicks and Escape, disabled=' + disabled, () => {
      const parent = cy.stub(),
        child = cy.stub();
      mount(
        <>
          <div style={{ position: 'relative', width: 300, height: 32 }}>
            <Popup isOpen aria-label="Panel" closeOnOutsideClick onClose={parent}>
              <button id="inside">Parent</button>
              <Popup isOpen width={180} closeOnEscape={!disabled} closeOnOutsideClick onClose={child}>
                <button id="child">Child</button>
              </Popup>
            </Popup>
          </div>
          <button id="outside" style={{ marginLeft: 420 }}>
            Outside
          </button>
        </>
      );
      cy.get('#child').should('be.visible');
      escape();
      cy.then(() => {
        expect(child.callCount).to.equal(disabled ? 0 : 1);
        expect(parent).not.to.be.called;
        child.resetHistory();
      });
      cy.get('#child').click();
      cy.then(() => {
        expect(child).not.to.be.called;
        expect(parent).not.to.be.called;
      });
      cy.get('#inside').click();
      cy.then(() => {
        expect(child).to.be.calledOnce;
        expect(parent).not.to.be.called;
      });
      cy.get('#outside').click();
      cy.then(() => {
        expect(child).to.be.calledTwice;
        expect(parent).to.be.calledOnce;
      });
    });
  }

  it('activates independent panels and honors prevented Escape', () => {
    const a = cy.stub(),
      b = cy.stub();
    mount(
      <>
        {[a, b].map((close, i) => (
          <div key={i} style={{ position: 'absolute', left: i * 350, width: 300, height: 40 }}>
            <Popup isOpen onClose={close}>
              <input id={'edit' + i} onKeyDown={(e) => e.preventDefault()} />
            </Popup>
          </div>
        ))}
      </>
    );
    cy.get('#edit0').click();
    escape();
    cy.then(() => expect(a).not.to.be.called);
    cy.get('#edit0').blur();
    escape();
    cy.then(() => {
      expect(a).to.be.calledOnce;
      expect(b).not.to.be.called;
    });
  });

  it('hides nested portals and restores the deepest Escape owner', () => {
    const parent = cy.stub(),
      child = cy.stub();
    function Example() {
      const anchor = useRef<HTMLButtonElement>(null);
      const [shown, setShown] = useState(true);
      return (
        <>
          {shown && (
            <button id="anchor" ref={anchor}>
              Anchor
            </button>
          )}
          <button id="toggle" onClick={() => setShown(!shown)}>
            Toggle
          </button>
          <Popup isOpen anchorRef={anchor} width={240} onClose={parent} aria-label="Panel">
            <button>Parent</button>
            <Popup isOpen width={220} onClose={child}>
              <input id="child" />
            </Popup>
          </Popup>
        </>
      );
    }
    mount(<Example />);
    cy.get('#child').type('draft');
    cy.get('#toggle').click();
    cy.get(panel).should('not.be.visible');
    cy.get('#child').should('not.be.visible');
    cy.get('#toggle').click();
    cy.get('#child').should('be.visible').and('have.value', 'draft').and('not.have.focus');
    escape();
    cy.then(() => {
      expect(child).to.be.calledOnce;
      expect(parent).not.to.be.called;
    });
  });

  it('hides an open legacy list while its owner is clipped', () => {
    const ref = { current: null };
    mount(
      <>
        <div id="clip" style={{ height: 100, overflow: 'auto' }}>
          <button ref={ref}>Anchor</button>
          <div style={{ height: 500 }} />
        </div>
        <Popup isOpen anchorRef={ref} width={300} aria-label="Panel">
          <MultiSelect id="columns" name="columns" elementNames={['Apple', 'Pear']} />
        </Popup>
      </>
    );
    cy.get('[aria-haspopup="dialog"]').click();
    cy.get('[data-value=Apple]').first().should('be.visible');
    cy.get('#clip').scrollTo('bottom');
    cy.get(panel).should('not.be.visible');
    cy.get('[data-value=Apple]').first().should('not.be.visible');
  });

  it('follows the same ref transferred between mounted anchors', () => {
    const close = cy.stub();
    const ref = { current: null };
    function Anchors() {
      const [first, setFirst] = useState(true);
      return (
        <>
          <button id="first" ref={first ? ref : null} onClick={() => setFirst(false)}>
            First
          </button>
          <button id="second" style={{ marginLeft: 300 }} ref={first ? null : ref}>
            Second
          </button>
        </>
      );
    }
    mount(
      <>
        <Anchors />
        <Popup isOpen aria-label="Panel" closeOnOutsideClick onClose={close} anchorRef={ref}>
          Text
        </Popup>
      </>
    );
    cy.get('#first').click();
    cy.get(panel).should((el) =>
      expect(el[0].getBoundingClientRect().left).to.be.closeTo(anchorRect(el[0], '#second').left, 1)
    );
    cy.get('#second').click();
    cy.then(() => expect(close).not.to.be.called);
    cy.get('#first').click();
    cy.then(() => expect(close).to.be.calledOnce);
  });

  it('counts an implicit anchor as inside and a newly mounted unrelated portal as outside', () => {
    const close = cy.stub();
    function Example() {
      const [extra, show] = useState(false);
      return (
        <>
          <div style={{ position: 'relative', width: 200 }}>
            <button id="implicit" onClick={() => show(true)}>
              Show
            </button>
            <Popup isOpen closeOnOutsideClick onClose={close}>
              Content
            </Popup>
          </div>
          {extra &&
            createPortal(
              <button id="external" style={{ marginLeft: 400 }}>
                External
              </button>,
              document.body
            )}
        </>
      );
    }
    mount(<Example />);
    cy.get('#implicit').click();
    cy.then(() => expect(close).not.to.be.called);
    cy.get('#external').click();
    cy.then(() => expect(close).to.be.calledOnce);
  });

  it('activates the branch of the clicked anchor', () => {
    const a = cy.stub(),
      b = cy.stub();
    const refA = { current: null },
      refB = { current: null };
    mount(
      <>
        <button ref={refA} id="first">
          First
        </button>
        <button ref={refB} style={{ marginLeft: 300 }}>
          Second
        </button>
        <Popup isOpen anchorRef={refA} onClose={a}>
          First
        </Popup>
        <Popup isOpen anchorRef={refB} onClose={b}>
          Second
        </Popup>
      </>
    );
    cy.get('#first').click();
    escape();
    cy.then(() => {
      expect(a).to.be.calledOnce;
      expect(b).not.to.be.called;
    });
  });

  const common = { id: 'field', name: 'field', elements: ['Apple', 'Pear'] };
  const cases = [
    { kind: 'single', trigger: 'input', item: '[role="option"]', control: <Select {...common} activeElement={null} /> },
    {
      kind: 'multi',
      trigger: 'input',
      item: '[role="option"]',
      control: <Select {...common} isMulti activeElements={[]} />,
    },
    {
      kind: 'columns',
      trigger: '[aria-haspopup="dialog"]',
      item: '[data-value="Apple"]',
      control: <MultiSelect id="field" name="field" elementNames={common.elements} />,
    },
    {
      kind: 'date',
      trigger: 'input',
      item: '[data-days-on-month] button[name="1"]:not([disabled])',
      control: <Datepicker id="field" name="field" value="2024-01-15" mask="yyyy-MM-dd" />,
    },
  ];
  for (const { kind, trigger, item, control } of cases) {
    it('preserves legacy ' + kind + ' interactions', () => {
      const close = cy.stub(),
        change = cy.stub();
      mount(
        <div style={{ position: 'relative', width: 320, height: 34, marginLeft: 200 }}>
          <Popup isOpen aria-label="Panel" onClose={close} closeOnOutsideClick>
            {cloneElement(control, { onChange: change })}
          </Popup>
        </div>
      );
      const open = () => cy.get(panel).find(trigger).first().click();
      open();
      cy.get(item).first().should('be.visible');
      escape();
      cy.get(item).should('not.exist');
      cy.then(() => expect(close).not.to.be.called);
      escape();
      cy.then(() => {
        expect(close).to.be.calledOnce;
        close.resetHistory();
      });
      open();
      cy.get(item).first().click();
      cy.then(() => {
        expect(close).not.to.be.called;
        expect(change).to.be.called;
      });
      cy.get('body').click(5, 5);
      cy.then(() => expect(close).to.be.calledOnce);
    });
  }
});
