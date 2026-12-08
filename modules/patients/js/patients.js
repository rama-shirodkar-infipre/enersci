(function () {
  'use strict';
  const page = document.querySelector('#page-patients');
  if (!page) return;
  const body = page.querySelector('#patientRows');
  const search = page.querySelector('#patientSearch');
  const people = [
    ['Fatma Hassan','PT-002984','+255 754 218 906','Dar es Salaam','Today, 18:42','Good signal','Active',0],
    ['Joseph Mushi','PT-003117','+255 713 602 441','Arusha','Today, 17:28','Needs review','Active',1],
    ['Rehema Nyerere','PT-001842','+255 689 721 035','Dodoma','Today, 16:54','Good signal','Active',2],
    ['Salim Kassim','PT-004021','+255 767 930 188','Mwanza','Yesterday, 21:10','Good signal','Active',3],
    ['Neema Mwinyi','PT-003756','+255 742 165 800','Morogoro','Yesterday, 19:34','Upload retry','Active',1],
    ['Baraka Mrema','PT-002113','+255 621 882 476','Kilimanjaro','2 Nov, 14:06','Good signal','Active',2],
    ['Amina Said','PT-001209','+255 655 490 123','Zanzibar','1 Nov, 11:45','Needs review','Active',3],
    ['Peter Mwakalebela','PT-003881','+255 784 338 602','Mbeya','30 Oct, 09:18','Good signal','Inactive',0]
  ];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const render = () => {
    if (!body) return;
    const query = (search?.value || '').trim().toLowerCase();
    const filtered = people.filter(person => person.join(' ').toLowerCase().includes(query));
    body.innerHTML = filtered.map(person => `<tr data-patient-id="${escapeHtml(person[1])}">
      <td><div class="person-cell"><span class="avatar portrait p${person[7]}">${escapeHtml(person[0].split(' ').map(part => part[0]).join(''))}</span><div><strong>${escapeHtml(person[0])}</strong><small>${escapeHtml(person[2])}</small></div></div></td>
      <td>${escapeHtml(person[1])}</td><td>${escapeHtml(person[3])}</td><td>${escapeHtml(person[4])}</td>
      <td><span class="pill ${person[5] === 'Good signal' ? 'green-pill' : 'amber-pill'}">${escapeHtml(person[5])}</span></td>
      <td><span class="status-dot ${person[6] === 'Inactive' ? 'inactive' : ''}"></span>${escapeHtml(person[6])}</td>
      <td><div class="row-actions"><button class="row-action" type="button" data-patient-profile="${escapeHtml(person[1])}">Profile</button><button class="history-btn" type="button" data-patient-history="${escapeHtml(person[1])}">History</button></div></td>
    </tr>`).join('');
    const count = page.querySelector('.table-foot > span strong');
    if (count) count.textContent = `1–${filtered.length}`;
  };
  search?.addEventListener('input', render);
  render();
  page.addEventListener('click', event => {
    const action = event.target.closest('[data-patient-profile], [data-patient-history], #addPatient, .filter-btn, .active-filters button');
    if (!action) return;
    if (action.matches('.active-filters button')) { action.closest('.active-filters')?.remove(); return; }
    const person = people.find(row => row[1] === action.dataset.patientProfile || row[1] === action.dataset.patientHistory);
    const message = action.id === 'addPatient' ? 'Patient registration form opened' : action.dataset.patientHistory ? `History opened for ${person?.[0] || 'patient'}` : action.dataset.patientProfile ? `Profile opened for ${person?.[0] || 'patient'}` : action.textContent.includes('Export') ? 'Patient directory exported' : 'Patient filters opened';
    if (window.showToast) window.showToast('Patient management', message);
  });
})();