
function PageSwitcher(pageIdsArray) {
  // Build pages map from the provided ids
  const pages = {};
  pageIdsArray.forEach(id => {
    const el = document.getElementById(id);
    if (el) pages[id] = el;
    else console.warn(`initPageSwitcher: no element found with id "${id}"`);
  });

  // Select sidebar buttons that use data-target
  const buttons = Array.from(document.querySelectorAll('.sidebar button[data-target], button[data-target]'));

  // Show/hide function
  function showPage(targetId) {
    // hide all pages we know about
    Object.values(pages).forEach(p => p.style.display = 'none');

    // show the requested page (if present)
    if (pages[targetId]) {
      // Use 'flex' when the page is a flex container; otherwise fallback to 'block'
      // Here we keep 'flex' to match your layout (most pages use flex).
      pages[targetId].style.display = 'flex';
    } else {
      console.warn(`initPageSwitcher: requested page "${targetId}" not in pageIdsArray`);
    }

    // update active button visual state
    buttons.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));

    // special-case behaviors
    if (targetId === 'page-plans' && typeof renderCalendar === 'function') {
      // call external calendar re-render if provided by your script
      try { renderCalendar(); } catch(e) { console.warn('renderCalendar() threw:', e); }
    }
  }

  // attach click handlers to buttons
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      showPage(target);
    });
  });

  // If there is at least one page id, show the first one on init
  if (pageIdsArray.length > 0) {
    showPage(pageIdsArray[1]);
  }

  // expose control (optional)
  return { showPage, pages, buttons };
}

PageSwitcher(['todo-page','plans-page','settings-page','history-page']);