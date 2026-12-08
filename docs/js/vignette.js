// The radio choices and their reading order work before JavaScript loads.
for (const example of document.querySelectorAll('[data-vignette]')) {
  const choices = [...example.querySelectorAll('input[name="vignette-stage"]')];
  const next = example.querySelector('[data-vin-next]');
  const status = example.querySelector('[data-vin-status]');
  const actions = ['See the candidate topic', 'See the theme rule', 'Back to the posts'];
  const descriptions = ['Original posts', 'Candidate topic: bus schedules', 'Human-defined theme: night-shift travel'];
  const selected = () => choices.findIndex(choice => choice.checked);
  function update() {
    next.firstChild.textContent = actions[selected()] + ' ';
  }
  for (const choice of choices) choice.addEventListener('change', update);
  next.addEventListener('click', () => {
    const index = (selected() + 1) % choices.length;
    choices[index].checked = true;
    update();
    status.textContent = descriptions[index];
  });
  update();
  next.parentElement.hidden = false;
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
