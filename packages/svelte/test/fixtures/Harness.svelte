<!-- Тест-фикстура: использует обёртки как потребитель (слот-контент + пропы + событие). -->
<script lang="ts">
  import { Button, Checkbox, Input } from '../../src/index.js';

  let { onCheckedChange, showIcon = true }: {
    onCheckedChange?: (event: CustomEvent) => void;
    showIcon?: boolean;
  } = $props();
</script>

<Button type="accent" size="l" disabled={false} loading={true}>
  Сохранить
  {#snippet iconEnd()}
    {#if showIcon}<svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>{/if}
  {/snippet}
</Button>
<Input label="Имя" value="Даниил" />
<Checkbox {onCheckedChange} />
