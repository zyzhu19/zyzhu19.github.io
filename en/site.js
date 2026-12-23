(() => {
  const search = document.querySelector('#publication-search');
  const filters = [...document.querySelectorAll('[data-year-filter]')];
  const papers = [...document.querySelectorAll('.paper')];
  function isLeadAuthor(authors) {
      return /^\s*Z\.\s*Zhu(?=\s*[,，*#]|$)/i.test(authors) ||
          /(?:^|[,，]\s*|\band\s+)Z\.\s*Zhu\s*[*#]/i.test(authors);
  }
  const yearGroups = [...document.querySelectorAll('.publication-year')].map((group, index) => {
    const primary = group.querySelector('.paper-list');
    const others = document.createElement('ul');
    others.className = 'paper-list paper-list-other';
    others.id = 'other-papers-' + index;
    others.hidden = true;
    [...primary.querySelectorAll('.paper')].forEach(paper => {
      if (!isLeadAuthor(paper.querySelector('.paper-authors')?.textContent || '')) {
        others.appendChild(paper);
      }
    });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'paper-more';
    button.setAttribute('aria-controls', others.id);
    button.setAttribute('aria-expanded', 'false');
    if (others.children.length) group.append(button, others);
    const item = {group, primary, others, button, expanded: false};
    button.addEventListener('click', () => {
      item.expanded = !item.expanded;
      filterPapers();
    });
    return item;
  });
  let activeYear = 'all';
  function filterPapers() {
    const query = (search?.value || '').trim().toLowerCase();
    let count = 0;
    let matches = 0;
    yearGroups.forEach(({group, primary, others, button, expanded}) => {
      const yearAllowed = activeYear === 'all' || group.dataset.year === activeYear;
      const matchesQuery = paper => yearAllowed && paper.textContent.toLowerCase().includes(query);
      let matchingPrimary = 0;
      let matchingOthers = 0;
      [...primary.children].forEach(paper => {
        paper.hidden = !matchesQuery(paper);
        if (!paper.hidden) matchingPrimary++;
      });
      [...others.children].forEach(paper => {
        paper.hidden = !matchesQuery(paper);
        if (!paper.hidden) matchingOthers++;
      });
      const showOthers = matchingOthers > 0 && (!!query || expanded);
      primary.hidden = matchingPrimary === 0;
      others.hidden = !showOthers;
      button.hidden = !!query || matchingOthers === 0;
      button.setAttribute('aria-expanded', String(showOthers));
      button.textContent = expanded ? 'Less' : 'More (' + matchingOthers + ')';
      group.hidden = matchingPrimary + matchingOthers === 0;
      matches += matchingPrimary + matchingOthers;
      count += matchingPrimary + (showOthers ? matchingOthers : 0);
    });
    const summary = document.querySelector('#publication-count');
    if (summary) summary.textContent = count === papers.length
      ? count + ' publications'
      : count + ' of ' + papers.length + ' publications shown';
    const empty = document.querySelector('#empty-search');
    if (empty) empty.hidden = matches > 0;
  }
  search?.addEventListener('input', filterPapers);
  filters.forEach(button => button.addEventListener('click', () => {
    activeYear = button.dataset.yearFilter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    filterPapers();
  }));
  filterPapers();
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
