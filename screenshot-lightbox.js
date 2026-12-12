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

  function thumbnailLink(a) {
    if (!a?.querySelector('img') || a.hasAttribute('download')) return false;
    const url = new URL(a.href);
    return url.origin === location.origin && /\.(?:png|jpe?g|webp|gif|avif)$/i.test(url.pathname);
  }

  for (const a of document.querySelectorAll('a[href]')) {
    if (!thumbnailLink(a)) continue;
    a.classList.add('screenshot-thumbnail');
    a.setAttribute('aria-haspopup', 'dialog');
    a.title ||= 'Enlarge screenshot';
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest('a[href]');
    if (!thumbnailLink(a)) return;
    event.preventDefault();
    opener = a;
    image.alt = a.querySelector('img').alt;
    caption.textContent = a.closest('figure')?.querySelector('figcaption')?.textContent.trim() || image.alt || 'Studio screenshot';
    dialog.showModal();
    document.documentElement.classList.add('screenshot-preview-open');
    image.src = a.href;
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
