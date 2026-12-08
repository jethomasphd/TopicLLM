// The radio choices and their reading order work before JavaScript loads.
for (const example of document.querySelectorAll('[data-vignette]')) {
  const choices = [...example.querySelectorAll('input[name="vignette-stage"]')];
  const next = example.querySelector('[data-vin-next]');
  const status = example.querySelector('[data-vin-status]');
  const actions = ['See how the reviews group', 'Define the theme', 'Back to the reviews'];
  const selected = () => choices.findIndex(choice => choice.checked);
  function update() {
    next.firstChild.textContent = actions[selected()] + ' ';
  }
  for (const choice of choices) {
    choice.addEventListener('change', () => {
      // A focused native radio already announces its new selection.
      status.textContent = '';
      update();
    });
  }
  next.addEventListener('click', () => {
    const index = (selected() + 1) % choices.length;
    const choice = choices[index];
    choice.checked = true;
    update();
    const panel = example.querySelector('[data-vin-panel="' + choice.value + '"]');
    const labelledBy = panel.getAttribute('aria-labelledby');
    const label = document.getElementById(labelledBy)?.textContent || panel.getAttribute('aria-label');
    status.textContent = (label || panel.querySelector('h3')?.textContent || choice.labels[0].textContent).trim();
  });
  update();
  next.parentElement.hidden = !CSS.supports('selector(:has(input:checked))');
  window.addEventListener('pageshow', update);

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      if (!choices[0].checked) return;
      example.classList.add('vin-intro');
      window.setTimeout(() => example.classList.remove('vin-intro'), 450);
    });
    observer.observe(example);
  }
}
