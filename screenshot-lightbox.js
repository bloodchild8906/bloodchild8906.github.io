(() => {
  'use strict';
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'screenshot-lightbox';
  dialog.setAttribute('aria-label', 'Screenshot preview');
  dialog.innerHTML = '<button type="button" autofocus aria-label="Close screenshot">Close <span aria-hidden="true">×</span></button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.append(dialog);

  const close = dialog.querySelector('button');
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  let opener;
  let backdropStart = false;

  for (const frame of document.querySelectorAll('[data-screenshot]')) {
    const thumbnail = frame.querySelector('img');
    if (!thumbnail) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = frame.className;
    button.classList.add('screenshot-thumbnail');
    button.dataset.screenshot = frame.dataset.screenshot;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', 'Enlarge: ' + (thumbnail.alt || 'Studio screenshot'));
    button.title = 'Enlarge screenshot';
    button.append(...frame.childNodes);
    frame.replaceWith(button);
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || dialog.open) return;
    const button = event.target.closest('button.screenshot-thumbnail');
    if (!button) return;
    opener = button;
    image.alt = button.querySelector('img').alt;
    const legend = button.closest('figure')?.querySelector('figcaption')?.cloneNode(true);
    if (legend) {
      for (const part of legend.querySelectorAll('a, span, [aria-hidden="true"]')) {
        const isHint = /^(?:Enlarge screenshot|Open full size)(?:\s*[↗→])?$/i.test(part.textContent.trim());
        if (part.matches('a, [aria-hidden="true"]') || isHint) part.remove();
      }
    }
    caption.textContent = legend?.textContent.replace(/\s+/g, ' ').trim() || image.alt || 'Studio screenshot';
    dialog.showModal();
    document.documentElement.classList.add('screenshot-preview-open');
    image.src = button.dataset.screenshot;
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => { backdropStart = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (backdropStart && event.target === dialog) dialog.close();
    backdropStart = false;
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('screenshot-preview-open');
    image.removeAttribute('src');
    opener?.focus({preventScroll:true});
    opener = null;
  });
})();
