<script lang="ts">
  import { Button, Tabs } from '@labpics/ui-svelte';
  import type { ComponentProps } from 'svelte';

  const button: ComponentProps<typeof Button> = { size: 'm', htmlType: 'submit' };
  // @ts-expect-error snippets retain framework ownership; strings are not snippets
  const invalidSnippet: ComponentProps<typeof Tabs> = { slots: { draft: 'HTML' } };
  // @ts-expect-error the installed component retains its closed size union
  const invalidSize: ComponentProps<typeof Button> = { size: 'giant' };
  type IsAny<T> = 0 extends 1 & T ? true : false;
  const typed: IsAny<ComponentProps<typeof Tabs>> = false;
  void [invalidSnippet, invalidSize, typed];
</script>

{#snippet draft()}<p>Draft</p>{/snippet}
<Button {...button}>Save</Button>
<Tabs items={[{ value: 'draft', label: 'Draft' }]} slots={{ draft }} />
