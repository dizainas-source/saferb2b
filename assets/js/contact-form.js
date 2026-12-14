// Keep native constraint validation and its mailto fallback while showing only the form's own errors.
document.querySelectorAll('.form').forEach((form) => {
  const fields = form.querySelectorAll('[data-error]');
  function sync(field) {
    const invalid = field.matches(':user-invalid');
    field.setAttribute('aria-invalid', String(invalid));
    if (invalid) field.setAttribute('aria-describedby', field.dataset.error);
    else field.removeAttribute('aria-describedby');
  }
  fields.forEach((field) => {
    sync(field);
    field.addEventListener('blur', () => requestAnimationFrame(() => sync(field)));
    field.addEventListener('input', () => sync(field));
    field.addEventListener('invalid', (event) => {
      event.preventDefault();
      if (field === form.querySelector(':invalid')) field.focus();
      requestAnimationFrame(() => sync(field));
    });
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => fields.forEach(sync)));
});
