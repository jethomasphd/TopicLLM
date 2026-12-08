// Native radios and CSS also let readers explore the example without JavaScript.
for (const example of document.querySelectorAll('[data-vignette]')) {
  const choices = [...example.querySelectorAll('input[name="vignette-stage"]')];
  const cards = [...example.querySelectorAll('.vin-board > [data-review]')];
  const next = example.querySelector('[data-vin-next]');
  const label = next.querySelector('[data-action-label]');
  const status = example.querySelector('[data-vin-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = choices.find(choice => choice.checked);
  let movement = [];

  function stopMovement() {
    for (const animation of movement) animation.cancel();
    movement = [];
  }

  function positions() {
    return cards.map(card => card.getBoundingClientRect());
  }

  function select(choice) {
    if (choice === current) return;
    let before;
    if (!reducedMotion.matches && typeof Element.prototype.animate === 'function') {
      // Native change fires after the radio is checked. Measure the old grid
      // before paint, including any movement still in progress on a fast click.
      current.checked = true;
      before = positions();
    }

    stopMovement();
    choice.checked = true;
    current = choice;
    label.textContent = choice.dataset.action;
    status.textContent = choice.dataset.announcement;

    if (!before) return;
    const after = positions();
    cards.forEach((card, index) => {
      const start = before[index];
      const end = after[index];
      if (!end.width || !end.height) return;
      const x = start.left - end.left;
      const y = start.top - end.top;
      const scaleX = start.width / end.width;
      const scaleY = start.height / end.height;
      if (x === 0 && y === 0 && scaleX === 1 && scaleY === 1) return;
      movement.push(card.animate([
        { transformOrigin: 'top left', transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})` },
        { transformOrigin: 'top left', transform: 'translate(0, 0) scale(1)' }
      ], { duration: 620, easing: 'cubic-bezier(.33, 0, .2, 1)' }));
    });
  }

  for (const choice of choices) choice.addEventListener('change', () => select(choice));
  next.addEventListener('click', () => select(choices[(choices.indexOf(current) + 1) % choices.length]));

  function syncControls() {
    stopMovement();
    current = choices.find(choice => choice.checked);
    label.textContent = current.dataset.action;
    status.textContent = '';
  }

  next.hidden = !window.CSS?.supports('selector(:has(input:checked))');
  syncControls();
  window.addEventListener('pageshow', syncControls);
  window.addEventListener('resize', stopMovement);
  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) stopMovement();
  });
}
