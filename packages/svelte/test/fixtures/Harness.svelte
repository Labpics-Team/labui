<!-- Тест-фикстура: использует обёртки как потребитель (слот-контент + пропы + событие). -->
<script lang="ts">
  import { Button, Checkbox, Input, Tooltip } from '../../src/index.js';

  let { onCheckedChange, showIcon = true }: {
    onCheckedChange?: (event: CustomEvent) => void;
    showIcon?: boolean;
  } = $props();
  let arrow = $state(false);
  let disabled = $state<boolean | undefined>(false);
  export function setArrow(value: boolean) { arrow = value; }
  export function setDisabled(value: boolean | undefined) { disabled = value; }
</script>

<Button type="accent" size="l" {disabled} loading={true}>
  Сохранить
  {#snippet iconEnd()}
    {#if showIcon}<svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>{/if}
  {/snippet}
</Button>
<Input label="Имя" value="Даниил" />
<Checkbox {onCheckedChange} />
<Tooltip {arrow} content="Explicit boolean">Trigger</Tooltip>
<Tooltip content="Default boolean">Trigger</Tooltip>
