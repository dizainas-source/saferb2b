// Keep native constraint validation and its mailto fallback; expose visible errors to assistive technology.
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
    field.addEventListener('invalid', () => requestAnimationFrame(() => sync(field)));
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => fields.forEach(sync)));
});
