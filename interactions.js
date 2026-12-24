function initializeMaoInteractions() {
  const content = document.querySelector('main .content');
  if (!content || content.dataset.interactive) return;
  content.dataset.interactive = 'true';

  const groups = [...content.querySelectorAll('.photo-grid')].map(grid => ({
    grid,
    heading: grid.previousElementSibling,
    year: grid.previousElementSibling.textContent.trim(),
  }));
  const citations = [...content.querySelectorAll('ol.entries > li')];

  function makeToolbar(labelText, field, before) {
    const bar = document.createElement('div');
    bar.className = 'interactive-toolbar';
    const label = document.createElement('label');
    label.textContent = labelText;
    label.append(field);
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    bar.append(label, status);
    before.before(bar);
    return status;
  }

  if (groups.length) {
    const year = document.createElement('select');
    year.add(new Option('All years', ''));
    for (const group of groups) year.add(new Option(group.year, group.year));
    const status = makeToolbar('Filter by year', year, groups[0].heading);
    function filterPhotos() {
      let count = 0;
      for (const group of groups) {
        const show = !year.value || group.year === year.value;
        group.grid.hidden = group.heading.hidden = !show;
        if (show) count += group.grid.querySelectorAll('img').length;
      }
      status.textContent = count + (count === 1 ? ' photo' : ' photos');
    }
    year.addEventListener('change', filterPhotos);
    filterPhotos();
  }

  if (citations.length) {
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Author, year, or keyword';
    const status = makeToolbar('Search publications', search, citations[0].parentElement.previousElementSibling);
    const indexed = citations.map(item => ({item, text: item.textContent.toLowerCase()}));
    function filterPapers() {
      const words = search.value.trim().toLowerCase().split(/\s+/);
      let count = 0;
      for (const {item, text} of indexed) {
        item.hidden = !words.every(word => text.includes(word));
        if (!item.hidden) count++;
      }
      status.textContent = count ? count + (count === 1 ? ' publication' : ' publications') : 'No matching publications';
    }
    search.addEventListener('input', filterPapers);
    filterPapers();
  }

  const links = [...content.querySelectorAll('.photo-grid figure a, .research-figures figure a, .journal-covers a')];
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'media-viewer';
  dialog.setAttribute('aria-label', 'Image viewer');
  dialog.innerHTML = '<div class="viewer-controls"><button type="button" data-step="-1">Previous</button><button type="button" data-step="1">Next</button><button type="button" data-zoom hidden>Actual size</button><button type="button" data-close autofocus>Close</button></div><figure><div class="viewer-frame"><img alt=""></div><figcaption></figcaption></figure>';
  content.append(dialog);
  const img = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  const close = dialog.querySelector('[data-close]');
  const zoom = dialog.querySelector('[data-zoom]');
  const frame = dialog.querySelector('.viewer-frame');
  const arrows = [...dialog.querySelectorAll('[data-step]')];
  let visible = [], index = 0, opener;

  function zoomTo(actual) {
    frame.classList.toggle('actual', actual);
    zoom.textContent = actual ? 'Fit to screen' : 'Actual size';
    frame.tabIndex = actual ? 0 : -1;
    frame.scrollLeft = actual ? (frame.scrollWidth - frame.clientWidth) / 2 : 0;
    frame.scrollTop = actual ? (frame.scrollHeight - frame.clientHeight) / 2 : 0;
    if (actual) frame.focus({preventScroll:true});
  }
  function checkSize() {
    const canZoom = img.naturalWidth > frame.clientWidth || img.naturalHeight > frame.clientHeight;
    zoom.hidden = !groups.length || !canZoom;
    if (zoom.hidden) zoomTo(false);
  }
  zoom.addEventListener('click', () => zoomTo(!frame.classList.contains('actual')));
  img.addEventListener('load', checkSize);
  if (groups.length && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { if (dialog.open) checkSize(); }).observe(frame);
  }

  function show() {
    const link = visible[index];
    const source = link.querySelector('img');
    zoomTo(false);
    zoom.hidden = true;
    img.src = link.href;
    img.alt = source.alt;
    caption.textContent = (index + 1) + ' / ' + visible.length + ' · ' +
      (link.closest('figure').querySelector('figcaption')?.textContent || source.alt);
    for (const arrow of arrows) arrow.hidden = visible.length < 2;
  }

  function step(direction) {
    index = (index + direction + visible.length) % visible.length;
    show();
  }

  for (const link of links) link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    visible = links.filter(item => !item.closest('[hidden]'));
    index = visible.indexOf(link);
    opener = link;
    show();
    dialog.showModal();
  });
  for (const arrow of arrows) arrow.addEventListener('click', () => step(Number(arrow.dataset.step)));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.target === frame && frame.classList.contains('actual')) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
}

initializeMaoInteractions();
