import '@labpics/ui-core/menu';
import '@labpics/ui-core/context-menu';
import '@labpics/ui-core/menubar';
import '@labpics/ui-core/dock';
import '@labpics/ui-core/button';
import '../foundation.css';
import '../theme-switch.js';
import type { LabMenuCheckedChange, LabMenuGroup, LabMenuItem } from '@labpics/ui-core';
import { Button } from '@labpics/ui-react/button';
import { ContextMenu } from '@labpics/ui-react/context-menu';
import { Dock } from '@labpics/ui-react/dock';
import { Menu } from '@labpics/ui-react/menu';
import { Menubar } from '@labpics/ui-react/menubar';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  acceptMenuCheck,
  dockItems,
  navigationGroups,
  navigationItems,
} from '../components/navigation.examples.js';

const lit = document.querySelector('#lit');
if (!lit) throw new Error('Missing Lit fixture root');
lit.insertAdjacentHTML(
  'beforeend',
  '<label><input data-action="accept" type="checkbox" checked>Accept option changes</label>',
);
const menu = document.createElement('lab-menu');
menu.label = 'Commands';
menu.items = navigationItems;
menu.dataset.testid = 'menu';
const trigger = document.createElement('lab-button');
trigger.slot = 'trigger';
trigger.type = 'neutral';
trigger.kind = 'border';
trigger.textContent = 'Commands';
menu.append(trigger);
const clipped = document.createElement('div');
clipped.className = 'clipped';
clipped.append(menu);
lit.append(clipped);
const context = document.createElement('lab-context-menu');
context.items = navigationItems;
context.label = 'Design file';
context.dataset.testid = 'context';
const preview = document.createElement('div');
preview.className = 'target-preview';
preview.textContent = 'Design file · right click or Shift+F10';
const fileTitle = document.createElement('label');
fileTitle.innerHTML = 'File title <input value="Untitled">';
context.append(preview, fileTitle);
lit.append(context);
const menubar = document.createElement('lab-menubar');
menubar.menus = navigationGroups;
menubar.label = 'Application';
menubar.dataset.testid = 'menubar';
lit.append(menubar);
const dock = document.createElement('lab-dock');
dock.items = dockItems;
dock.label = 'Applications';
dock.value = 'home';
dock.dataset.testid = 'dock';
lit.append(dock);
const output = document.createElement('output');
output.dataset.testid = 'request';
lit.append(output);
for (const host of [menu, context, menubar]) {
  host.addEventListener('select', (event) => {
    if (event instanceof CustomEvent) output.textContent = JSON.stringify(event.detail);
  });
  host.addEventListener('checked-change', (event) => {
    const change = (event as CustomEvent<LabMenuCheckedChange>).detail;
    output.textContent = JSON.stringify(change);
    if (!lit.querySelector<HTMLInputElement>('[data-action="accept"]')?.checked) return;
    menu.items = acceptMenuCheck(menu.items, change.value, change.checked);
    context.items = acceptMenuCheck(context.items, change.value, change.checked);
    menubar.menus = menubar.menus.map((group) => ({
      ...group,
      items: acceptMenuCheck(group.items, change.value, change.checked),
    }));
  });
}
dock.addEventListener('activate', (event) => {
  output.textContent = JSON.stringify((event as CustomEvent).detail);
});
type FixtureAvailability = {
  renderer: 'lit' | 'react';
  disabled: boolean;
  menuGroup?: string;
  contextExport?: boolean;
};

function contextCommands(items: readonly LabMenuItem[], canExport: boolean) {
  return canExport ? items : items.filter((item) => item.value !== 'export');
}

function menuAvailability(groups: readonly LabMenuGroup[], value: string, disabled: boolean) {
  return groups.map((group) => (group.value === value ? { ...group, disabled } : group));
}

window.addEventListener('lab-fixture-disabled', (event) => {
  const { renderer, disabled, menuGroup, contextExport } = (
    event as CustomEvent<FixtureAvailability>
  ).detail;
  if (renderer !== 'lit') return;
  if (contextExport) context.items = contextCommands(menu.items, !disabled);
  else if (menuGroup) menubar.menus = menuAvailability(menubar.menus, menuGroup, disabled);
  else {
    menu.disabled = disabled;
    context.disabled = disabled;
  }
});

function ReactNavigation() {
  const [items, setItems] = useState(navigationItems);
  const [groups, setGroups] = useState(navigationGroups);
  const [accept, setAccept] = useState(true);
  const [canExport, setCanExport] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [request, setRequest] = useState('');
  useEffect(() => {
    const listener = (event: Event) => {
      const { renderer, disabled, menuGroup, contextExport } = (
        event as CustomEvent<FixtureAvailability>
      ).detail;
      if (renderer !== 'react') return;
      if (contextExport) setCanExport(!disabled);
      else if (menuGroup) setGroups((previous) => menuAvailability(previous, menuGroup, disabled));
      else setDisabled(disabled);
    };
    window.addEventListener('lab-fixture-disabled', listener);
    return () => window.removeEventListener('lab-fixture-disabled', listener);
  }, []);
  const callbacks = {
    onSelect: (value: string) => setRequest(JSON.stringify({ value })),
    onCheckedChange: (change: LabMenuCheckedChange) => {
      setRequest(JSON.stringify(change));
      if (accept) {
        setItems((previous) => acceptMenuCheck(previous, change.value, change.checked));
        setGroups((previous) =>
          previous.map((group) => ({
            ...group,
            items: acceptMenuCheck(group.items, change.value, change.checked),
          })),
        );
      }
    },
  };
  return (
    <>
      <h2>React</h2>
      <label>
        <input
          type="checkbox"
          data-action="accept"
          checked={accept}
          onChange={(event) => setAccept(event.target.checked)}
        />
        Accept option changes
      </label>
      <div className="clipped" data-testid="menu">
        <Menu
          items={items}
          label="Commands"
          disabled={disabled}
          {...callbacks}
          trigger={({ props, ref }) => (
            <Button {...props} ref={ref} type="neutral" kind="border">
              Commands
            </Button>
          )}
        />
      </div>
      <div data-testid="context">
        <ContextMenu
          items={contextCommands(items, canExport)}
          label="Design file"
          disabled={disabled}
          {...callbacks}
        >
          <div className="target-preview">Design file · right click or Shift+F10</div>
          <label>
            File title <input defaultValue="Untitled" />
          </label>
        </ContextMenu>
      </div>
      <div data-testid="menubar">
        <Menubar menus={groups} label="Application" {...callbacks} />
      </div>
      <div data-testid="dock">
        <Dock
          items={dockItems}
          label="Applications"
          value="home"
          onActivate={(value) => setRequest(JSON.stringify({ value }))}
        />
      </div>
      <output data-testid="request">{request}</output>
    </>
  );
}
const reactRoot = document.querySelector('#react');
if (!reactRoot) throw new Error('Missing React fixture root');
createRoot(reactRoot).render(
  <StrictMode>
    <ReactNavigation />
  </StrictMode>,
);
