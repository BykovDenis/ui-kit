import Button from '../button/src';
import FlexContainer from '../flex-container/src';
import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';

import getNewReactThemeContext, { ThemeProvider } from '../styles/src';
import { themes } from '../styles/src/themes';
import Popup from './src/index';

const meta: Meta<typeof Popup> = {
  title: 'Components/Popup',
  component: Popup,
};

export default meta;
type Story = StoryObj<typeof meta>;

export const LightTheme: Story = {
  render: () => {
    const ReactThemeContext = getNewReactThemeContext(themes.light);

    const Inner = () => {
      const [isExpanded, setIsExpanded] = useState<boolean>(false);

      const onButtonClick = () => {
        setIsExpanded(!isExpanded);
      };

      return (
        <ReactThemeContext.Provider value={themes.light}>
          <FlexContainer minHeight={450} outline="1px solid green" alignItems="flex-start">
            <FlexContainer position="relative">
              <Button onClick={onButtonClick}>Expand</Button>
              <Popup isOpen={isExpanded} width={120}>
                <FlexContainer flexDirection="column" alignItems="stretch" gap={5}>
                  <Button>111</Button>
                  <Button>222</Button>
                </FlexContainer>
              </Popup>
            </FlexContainer>
          </FlexContainer>
        </ReactThemeContext.Provider>
      );
    };

    return <Inner />;
  },
};

export const DarkTheme: Story = {
  render: () => {
    const ReactThemeContext = getNewReactThemeContext(themes.dark);

    const Inner = () => {
      const [isExpanded, setIsExpanded] = useState<boolean>(false);

      const onButtonClick = () => {
        setIsExpanded(!isExpanded);
      };

      return (
        <ReactThemeContext.Provider value={themes.dark}>
          <FlexContainer minHeight={450} outline="1px solid green" alignItems="flex-start">
            <FlexContainer position="relative">
              <Button onClick={onButtonClick}>Expand</Button>
              <Popup isOpen={isExpanded} width={120}>
                <FlexContainer flexDirection="column" alignItems="stretch" gap={5}>
                  <Button>111</Button>
                  <Button>222</Button>
                </FlexContainer>
              </Popup>
            </FlexContainer>
          </FlexContainer>
        </ReactThemeContext.Provider>
      );
    };

    return <Inner />;
  },
};

function PlacementExample(props: React.ComponentProps<typeof Popup>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(true);
  return (
    <div style={{ height: 240, overflow: 'auto' }}>
      <div style={{ padding: '90px 35% 400px' }}>
        <button ref={ref} onClick={() => setOpen(!open)}>
          Toggle panel
        </button>
      </div>
      <Popup {...props} anchorRef={ref} isOpen={open} aria-label="Example" onClose={() => setOpen(false)}>
        <div style={{ padding: 12, border: '1px solid #888' }}>Scroll the container or resize the preview.</div>
      </Popup>
    </div>
  );
}

export const Placement: Story = {
  args: { placement: 'right-start', offset: 8, width: 220 },
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'].flatMap((side) => [side, side + '-start', side + '-end']),
    },
  },
  render: (args) => <PlacementExample {...args} />,
};

export const AutomaticPositioning: Story = {
  render: () => <PlacementExample isOpen width={260} placement="top" offset={48} />,
};

export const ThemeDefaults: Story = {
  args: { width: 200, offset: 0 },
  render: (args) => (
    <ThemeProvider value={{ ...themes.light, components: { Popup: { placement: 'left', offset: 20 } } }}>
      <PlacementExample {...args} />
    </ThemeProvider>
  ),
};

function NestedExample() {
  const ref = React.useRef<HTMLButtonElement>(null);
  const [open, show] = useState(false);
  const [child, expand] = useState(false);
  return (
    <div style={{ position: 'relative', width: 240 }}>
      <button
        onClick={() => {
          show(!open);
          expand(false);
        }}
      >
        Actions
      </button>
      <Popup
        isOpen={open}
        aria-label="Actions"
        closeOnOutsideClick
        onClose={() => {
          show(false);
          expand(false);
        }}
      >
        <button ref={ref} onClick={() => expand(!child)}>
          More actions
        </button>
        <Popup
          isOpen={child}
          aria-label="More actions"
          anchorRef={ref}
          placement="right-start"
          closeOnOutsideClick
          onClose={() => expand(false)}
        >
          <button onClick={() => expand(false)}>Done</button>
        </Popup>
      </Popup>
    </div>
  );
}

export const NestedAndOutsideClick: Story = { render: () => <NestedExample /> };

function FocusExample() {
  const [open, show] = useState(false);
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={ref} placeholder="Type a name" onFocus={() => show(true)} />
      <Popup
        anchorRef={ref}
        isOpen={open}
        autoFocus={false}
        closeOnOutsideClick
        onClose={() => show(false)}
        aria-label="Hint"
      >
        Use your full name.
      </Popup>
    </>
  );
}

export const KeepInputFocus: Story = { render: () => <FocusExample /> };
