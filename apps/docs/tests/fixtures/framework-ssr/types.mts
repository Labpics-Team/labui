import { renderButton as renderAstroButton } from '@labpics/ui-astro';
import * as Colors from '@labpics/ui-colors/runtime';
import type * as Core from '@labpics/ui-core';
import { renderElementParts } from '@labpics/ui-core/element-ssr';
import type { LabSelect } from '@labpics/ui-core/select';
import {
  type MaterialTier,
  materialProfile,
  materialRoles,
  mountMaterialRuntime,
} from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import * as React from '@labpics/ui-react';
import * as Shadow from '@labpics/ui-shadow';
import * as Solid from '@labpics/ui-solid';
import { renderButton as renderSolidButton } from '@labpics/ui-solid/ssr';
import { renderButton as renderSvelteButton } from '@labpics/ui-svelte/ssr';
import * as Tokens from '@labpics/ui-tokens';
import * as Vue from '@labpics/ui-vue';
import { renderButton as renderVueButton } from '@labpics/ui-vue/ssr';

const tier: MaterialTier = 'base';
materialRoles(tier);
mountMaterialRuntime();
const radius: number = materialProfile.tiers[tier].backdrop.radius;
const placement: Core.LabPlacement = 'bottom-start';
const select: Partial<LabSelect> = { placement, items: [{ value: 'draft', label: 'Draft' }] };
renderElementParts('lab-tabs', { specs: [], props: { value: null } });
for (const renderButton of [
  renderAstroButton,
  renderVueButton,
  renderSolidButton,
  renderSvelteButton,
]) {
  renderButton({ disabled: false, 'aria-label': 'Save' });
}
const outsideForm: Parameters<typeof Solid.Button>[0] = { htmlType: 'submit', form: 'profile' };
void outsideForm;
// @ts-expect-error public placement remains a finite design-system axis
const invalidPlacement: Core.LabPlacement = 'diagonal';
// @ts-expect-error material tiers follow the authoring profile
const invalidTier: MaterialTier = 'unknown';
void [
  Shadow,
  Tokens,
  Colors,
  React,
  Vue,
  Solid,
  materialCss,
  radius,
  select,
  invalidPlacement,
  invalidTier,
];
