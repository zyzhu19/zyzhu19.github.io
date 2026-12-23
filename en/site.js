(() => {
  const search = document.querySelector('#publication-search');
  const filters = [...document.querySelectorAll('[data-year-filter]')];
  const papers = [...document.querySelectorAll('.paper')];
  let activeYear = 'all';
  function filterPapers() {
    const query = (search?.value || '').trim().toLowerCase();
    let count = 0;
    papers.forEach(paper => {
      const visible = (activeYear === 'all' || paper.dataset.year === activeYear) && paper.textContent.toLowerCase().includes(query);
      paper.hidden = !visible;
      if (visible) count++;
    });
    document.querySelectorAll('.publication-year').forEach(group => { group.hidden = !group.querySelector('.paper:not([hidden])'); });
    const summary = document.querySelector('#publication-count');
    if (summary) summary.textContent = count === papers.length ? `${count} publications` : `${count} of ${papers.length} publications`;
    const empty = document.querySelector('#empty-search');
    if (empty) empty.hidden = count > 0;
  }
  search?.addEventListener('input', filterPapers);
  filters.forEach(button => button.addEventListener('click', () => {
    activeYear = button.dataset.yearFilter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    filterPapers();
  }));
  const navLinks = [...document.querySelectorAll('.section-nav a')];
  if ('IntersectionObserver' in window && navLinks.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) navLinks.forEach(link => link.setAttribute('aria-current', String(link.hash === '#' + entry.target.id))); });
    }, {rootMargin: '-5% 0px -65% 0px', threshold: 0});
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
  const dialog = document.querySelector('#photo-dialog');
  if (dialog) {
    let trigger = null;
    document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
      trigger = button;
      dialog.querySelector('#dialog-title').textContent = button.dataset.title;
      dialog.querySelector('img').src = button.dataset.photo;
      dialog.querySelector('img').alt = button.dataset.title;
      dialog.querySelector('.dialog-caption').textContent = button.dataset.caption;
      dialog.showModal();
    }));
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if(event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => { trigger?.focus(); });
  }
})();
