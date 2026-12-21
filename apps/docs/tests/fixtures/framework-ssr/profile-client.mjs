import '@lit-labs/ssr-client/lit-element-hydrate-support.js';

window.hydrateProfile = async () => {
  await import('@labpics/ui/input');
  await import('@labpics/ui/textarea');
  await import('@labpics/ui/button');
  const form = document.querySelector('form');
  const field = form.querySelector('lab-input');
  await Promise.all(
    [...form.querySelectorAll('lab-input,lab-textarea,lab-button')].map((el) => el.updateComplete),
  );

  field.addEventListener('lab-input', () => {
    field.invalid = false;
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const response = await fetch(form.getAttribute('action'), {
      method: 'POST',
      body: new URLSearchParams(new FormData(form, event.submitter)),
    });
    if (response.ok) {
      document.querySelector('[role="status"]').textContent = 'Profile saved';
      return;
    }
    field.error = (await response.json()).address;
    field.invalid = true;
    await field.updateComplete;
    form.reportValidity();
  });
};
