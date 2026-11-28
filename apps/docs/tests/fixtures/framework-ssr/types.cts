import { renderButton as renderAstroButton } from '@labpics/ui-astro';
import * as Core from '@labpics/ui-core';
import { renderElementParts } from '@labpics/ui-core/element-ssr';
import { type MaterialTier, materialRoles, mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import * as React from '@labpics/ui-react';
import * as Shadow from '@labpics/ui-shadow';
import * as Solid from '@labpics/ui-solid';
import { renderButton as renderSolidButton } from '@labpics/ui-solid/ssr';
import * as Tokens from '@labpics/ui-tokens';
import * as Vue from '@labpics/ui-vue';
import { renderButton as renderVueButton } from '@labpics/ui-vue/ssr';

const tier: MaterialTier = 'base';
materialRoles(tier);
mountMaterialRuntime();
renderElementParts('lab-tabs', { specs: [], props: {} });
for (const renderButton of [renderAstroButton, renderVueButton, renderSolidButton]) {
  renderButton({ disabled: false });
}
void [Core, Shadow, Tokens, React, Vue, Solid, materialCss];
