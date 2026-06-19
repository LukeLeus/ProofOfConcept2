// Standaard projecten
if (!localStorage.getItem('projecten')) {
  localStorage.setItem('projecten', JSON.stringify(['Libéma open', 'ZLM Tour']));
}

document.addEventListener('DOMContentLoaded', () => {

  // ---- Sidebar tools filteren op basis van gebruiker ----
  const actieveTools = JSON.parse(sessionStorage.getItem('ck_tools') || 'null');
  if (actieveTools !== null) {
    document.querySelectorAll('.sidebar-item[data-target]').forEach(item => {
      const target = item.getAttribute('data-target');
      const toolIds = ['inspiratie', 'trendwatcher', 'analyse', 'test-doelgroep', 'kennis-hub', 'todos'];
      if (toolIds.includes(target) && !actieveTools.includes(target)) {
        item.style.display = 'none';
      }
    });
  }

  // ---- Hamburger menu injecteren ----
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    const hamburger = document.createElement('button');
    hamburger.className = 'hamburger';
    hamburger.setAttribute('aria-label', 'Menu openen');
    hamburger.innerHTML = '<span></span><span></span><span></span>';
    document.body.appendChild(hamburger);

    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    hamburger.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });

    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('open');
      });
    });
  }

  // Actief markeren
  const currentPage = document.body.getAttribute('data-page') || '';
  document.querySelectorAll('.sidebar-item').forEach(item => {
    if (item.getAttribute('data-target') === currentPage) {
      item.classList.add('active');
    }
  });

  // Nieuwe projecten berekenen
  const vaste = ['Libéma open', 'ZLM Tour'];
  const projecten = JSON.parse(localStorage.getItem('projecten') || '[]');
  const nieuw = projecten.filter(p => !vaste.includes(p));

  // ---- Profiel avatar naast sidebar logo ----
  const sidebarLogo = document.querySelector('.sidebar-logo');
  if (sidebarLogo) {
    const ckNaam = sessionStorage.getItem('ck_naam') || '';
    const initiaal = ckNaam ? ckNaam.charAt(0).toUpperCase() : '?';

    const isSubSubmap = window.location.pathname.includes('/test-doelgroep/') ||
      window.location.pathname.includes('/Analyse/');
    const isSubmap = window.location.pathname.includes('/pages/');
    const profielHref = isSubSubmap ? '../../pages/profiel.html' : isSubmap ? 'profiel.html' : 'pages/profiel.html';

    const avatar = document.createElement('a');
    avatar.href = profielHref;
    avatar.title = 'Profiel & instellingen';
    avatar.textContent = initiaal;
    avatar.style.cssText = 'width:32px;height:32px;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;text-decoration:none;flex-shrink:0;';

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex;align-items:center;justify-content:space-between;';
    sidebarLogo.parentNode.insertBefore(wrapper, sidebarLogo);
    wrapper.appendChild(sidebarLogo);
    wrapper.appendChild(avatar);
  }

  if (nieuw.length === 0) return;

  // ---- Nieuwe projecten toevoegen aan sidebar ----
  const alleSidebarItems = document.querySelectorAll('.sidebar-item');
  let ankerItem = null;
  alleSidebarItems.forEach(item => {
    const tekst = item.textContent.trim();
    if (vaste.includes(tekst)) ankerItem = item;
  });

  if (!ankerItem) return;

  const isSubSubmap = window.location.pathname.includes('/test-doelgroep/') ||
    window.location.pathname.includes('/Analyse/');
  const isSubmap = window.location.pathname.includes('/pages/');
  const prefix = isSubSubmap ? '../../pages/' : isSubmap ? '' : 'pages/';

  nieuw.forEach(naam => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'display:flex; align-items:center; justify-content:space-between; gap:4px;';

    const a = document.createElement('a');
    a.href = prefix + 'project-dynamisch.html?naam=' + encodeURIComponent(naam);
    a.className = 'sidebar-item';
    a.textContent = naam;
    a.style.flex = '1';

    const verwijder = document.createElement('button');
    verwijder.textContent = '✕';
    verwijder.title = 'Project verwijderen';
    verwijder.style.cssText = 'background:none; border:none; cursor:pointer; color:var(--text-muted); font-size:11px; padding:2px 4px; flex-shrink:0; line-height:1;';
    verwijder.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!confirm(`"${naam}" verwijderen?`)) return;
      const huidig = JSON.parse(localStorage.getItem('projecten') || '[]');
      localStorage.setItem('projecten', JSON.stringify(huidig.filter(p => p !== naam)));
      wrapper.remove();
    });

    wrapper.appendChild(a);
    wrapper.appendChild(verwijder);
    ankerItem.parentNode.insertBefore(wrapper, ankerItem.nextSibling);
    ankerItem = wrapper;
  });

});