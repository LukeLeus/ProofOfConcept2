// ---- Login guard ----
(function() {
  if (!sessionStorage.getItem('ck_naam')) {
    window.location.replace('login.html');
  }
})();

document.addEventListener('DOMContentLoaded', () => {

  // ---- Naam inladen ----
  const naam = sessionStorage.getItem('ck_naam') || '';
  const voornaam = naam.split(' ')[0];
  const titelEl = document.getElementById('welkom-titel');
  if (titelEl) titelEl.textContent = 'Welkom, ' + voornaam + '!';

  // ---- TAKEN laden ----
  const lijst = document.querySelector('.todo-lijst');
  if (lijst) {
    const taken = JSON.parse(localStorage.getItem('taken') || '[]');
    const toevoegKnopTodo = lijst.querySelector('div[style]');

    taken.forEach(t => {
      const item = document.createElement('div');
      item.className = 'todo-item';
      item.innerHTML = `
        <div class="todo-check" onclick="vinkAf(this)"></div>
        <div class="todo-content">
          <div class="todo-title">${t.titel}</div>
          ${t.beschrijving ? `<div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${t.beschrijving}</div>` : ''}
          <div class="todo-project">${t.project}${t.teamlid ? ' · ' + t.teamlid : ''}</div>
        </div>
        <span class="todo-date">${t.datum}</span>
        <button onclick="verwijderTaak(this, '${t.titel}')" style="background:none; border:none; cursor:pointer; color:var(--text-muted); font-size:16px; margin-left:12px;">✕</button>
      `;
      lijst.insertBefore(item, toevoegKnopTodo);
    });

    // Herstel afgevinkte taken
    const afgevinkt = JSON.parse(localStorage.getItem('afgevinkt') || '[]');
    document.querySelectorAll('.todo-item').forEach(item => {
      const titel = item.querySelector('.todo-title').textContent;
      if (afgevinkt.includes(titel)) {
        item.classList.add('klaar');
        item.querySelector('.todo-check').classList.add('klaar');
      }
    });
  }

  // ---- NIEUWE PROJECTEN laden ----
  const vaste = ['Libéma open', 'ZLM Tour'];
  const details = JSON.parse(localStorage.getItem('projectDetails') || '{}');
  const projectSection = document.querySelector('#widget-projecten section');
  const toevoegKnopProject = document.querySelector('.add-btn-wrap');

  if (projectSection && toevoegKnopProject) {
    Object.values(details).forEach(p => {
      if (vaste.includes(p.naam)) return;

      const kaart = document.createElement('a');
      kaart.href = 'pages/project-dynamisch.html?naam=' + encodeURIComponent(p.naam);
      kaart.className = 'project-card';
      kaart.innerHTML = `
        <div>
          <div class="project-name">${p.naam}</div>
          <div class="project-status">Status: ${p.status}</div>
        </div>
        <div style="display:flex; align-items:center; gap:16px;">
          <span class="fase-badge fase-${p.fase}">Huidige fase: ${p.fase}</span>
          <button onclick="verwijderProject(event, '${p.naam}')" style="background:none; border:none; cursor:pointer; color:var(--text-muted); font-size:16px;">✕</button>
        </div>
      `;
      projectSection.appendChild(kaart);
    });
  }

  // ---- Widget volgorde toepassen (sessionStorage) ----
  const volgorde = JSON.parse(sessionStorage.getItem('ck_widget_volgorde') || 'null');
  const main = document.querySelector('.main');
  if (volgorde && main) {
    volgorde.forEach(id => {
      const el = document.getElementById('widget-' + id);
      if (el) main.appendChild(el);
    });
  }

  // ---- Drag & drop widgets ----
  initDragDrop();

});

// ---- Drag & drop ----
function initDragDrop() {
  const widgets = document.querySelectorAll('.widget');
  let dragged = null;

  widgets.forEach(widget => {
    const handle = widget.querySelector('.widget-handle');
    if (!handle) return;

    handle.addEventListener('mousedown', () => {
      widget.setAttribute('draggable', 'true');
    });

    widget.addEventListener('dragstart', (e) => {
      dragged = widget;
      setTimeout(() => widget.classList.add('dragging'), 0);
    });

    widget.addEventListener('dragend', () => {
      widget.classList.remove('dragging');
      widget.setAttribute('draggable', 'false');
      document.querySelectorAll('.widget').forEach(w => w.classList.remove('drag-over'));

      // Volgorde opslaan
      const volgorde = Array.from(document.querySelectorAll('.widget')).map(w =>
        w.getAttribute('data-widget')
      );
      sessionStorage.setItem('ck_widget_volgorde', JSON.stringify(volgorde));
    });

    widget.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (widget !== dragged) {
        widget.classList.add('drag-over');
      }
    });

    widget.addEventListener('dragleave', () => {
      widget.classList.remove('drag-over');
    });

    widget.addEventListener('drop', (e) => {
      e.preventDefault();
      widget.classList.remove('drag-over');
      if (dragged && dragged !== widget) {
        const main = widget.parentNode;
        const allWidgets = Array.from(main.querySelectorAll('.widget'));
        const draggedIdx = allWidgets.indexOf(dragged);
        const targetIdx = allWidgets.indexOf(widget);

        if (draggedIdx < targetIdx) {
          main.insertBefore(dragged, widget.nextSibling);
        } else {
          main.insertBefore(dragged, widget);
        }
      }
    });
  });
}

// ---- Uitloggen ----
function uitloggen() {
  sessionStorage.removeItem('ck_naam');
  sessionStorage.removeItem('ck_tools');
  sessionStorage.removeItem('ck_widget_volgorde');
  window.location.href = 'login.html';
}

// ---- To-do functies ----
function vinkAf(el) {
  el.classList.toggle('klaar');
  const item = el.closest('.todo-item');
  item.classList.toggle('klaar');

  const titel = item.querySelector('.todo-title').textContent;
  const afgevinkt = JSON.parse(localStorage.getItem('afgevinkt') || '[]');

  if (item.classList.contains('klaar')) {
    if (!afgevinkt.includes(titel)) afgevinkt.push(titel);
  } else {
    afgevinkt.splice(afgevinkt.indexOf(titel), 1);
  }
  localStorage.setItem('afgevinkt', JSON.stringify(afgevinkt));
}

function verwijderTaak(el, titel) {
  el.closest('.todo-item').remove();

  const taken = JSON.parse(localStorage.getItem('taken') || '[]');
  localStorage.setItem('taken', JSON.stringify(taken.filter(t => t.titel !== titel)));

  const afgevinkt = JSON.parse(localStorage.getItem('afgevinkt') || '[]');
  localStorage.setItem('afgevinkt', JSON.stringify(afgevinkt.filter(t => t !== titel)));
}

function verwijderProject(event, naam) {
  event.preventDefault();
  event.stopPropagation();

  if (!confirm(`Weet je zeker dat je project "${naam}" wil verwijderen?`)) return;

  const projecten = JSON.parse(localStorage.getItem('projecten') || '[]');
  localStorage.setItem('projecten', JSON.stringify(projecten.filter(p => p !== naam)));

  const details = JSON.parse(localStorage.getItem('projectDetails') || '{}');
  delete details[naam];
  localStorage.setItem('projectDetails', JSON.stringify(details));

  const teamPerProject = JSON.parse(localStorage.getItem('teamPerProject') || '{}');
  delete teamPerProject[naam];
  localStorage.setItem('teamPerProject', JSON.stringify(teamPerProject));

  event.target.closest('.project-card').remove();

  document.querySelectorAll('.sidebar-item').forEach(item => {
    if (item.textContent.trim() === naam) item.remove();
  });
}
