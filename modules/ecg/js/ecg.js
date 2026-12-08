(function () {
  'use strict';
  const page = document.querySelector('#page-ecg');
  if (!page) return;
  const $ = (selector) => page.querySelector(selector);
  const $$ = (selector) => [...page.querySelectorAll(selector)];
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const notify = (message) => window.showToast ? window.showToast('ENERSCI demo', message) : window.alert(message);
  const seed = {
    cardiologists: { target: '#doctorRows', rows: [['Dr. Joyce Mrema', 'MCT-45821', 'Dar es Salaam', 'Available', '842', '4.9', 'Verified'], ['Dr. Amani Kweka', 'MCT-39102', 'Arusha', 'In consultation', '716', '4.8', 'Verified'], ['Dr. Sophia Nnko', 'MCT-51287', 'Dodoma', 'Available', '604', '4.9', 'Verified'], ['Dr. Leah Kimaro', 'MCT-53641', 'Kilimanjaro', 'Pending review', '0', '—', 'Pending']] },
    consultations: { target: '#consultRows', rows: [['CON-10482', 'Joseph Mushi', 'Chest discomfort • Urgent', '2 min ago', 'Unassigned', 'Paid', 'Waiting'], ['CON-10481', 'Rehema Nyerere', 'Palpitations • Priority', '5 min ago', 'Dr. Joyce Mrema', 'Paid', 'Assigned'], ['CON-10476', 'Fatma Hassan', 'Abnormal ECG • Priority', '18:40', 'Dr. Amani Kweka', 'Paid', 'Live'], ['CON-10461', 'Salim Kassim', 'Follow-up • Routine', '17:30', 'Dr. Sophia Nnko', 'Paid', 'Report due']] },
    emergency: { target: '#emergencyRows', rows: [['ALT-0284', 'Joseph Mushi • Arusha', 'Irregular rhythm', 'Critical', '01:42', 'Dr. Joyce Mrema', 'Moshi Referral Hospital', 'Open'], ['ALT-0281', 'Amina Said • Zanzibar', 'High heart rate', 'High', '08:16', 'Dr. Amani Kweka', 'Mnazi Mmoja Hospital', 'Open'], ['ALT-0279', 'Peter Mwakalebela • Mbeya', 'Signal review', 'Resolved', '14:02', 'Dr. Sophia Nnko', 'Mbeya Zonal Hospital']] },
    facilities: { target: '#facilityNetworkRows', rows: [['Muhimbili National Hospital', 'Hospital • Dar es Salaam', 'Emergency, ECG, Specialist', '24', 'Remote support', 'Active'], ['Arusha Cardiac Centre', 'Medical centre • Arusha', 'ECG, Consultation', '8', 'Remote support', 'Active'], ['Mlimani Dispensary', 'Dispensary • Dodoma', 'ECG', '2', 'On request', 'Review']] },
    patients: { target: '#patientRows', rows: [['Fatma Hassan', 'PT-002984', 'Dar es Salaam', 'Today, 18:42', 'Good signal', 'Active'], ['Joseph Mushi', 'PT-003117', 'Arusha', 'Today, 17:28', 'Needs review', 'Active'], ['Rehema Nyerere', 'PT-001842', 'Dodoma', 'Today, 16:54', 'Good signal', 'Active']] },
    ecg: { target: '#recordingRows', rows: [['ECG-88412', 'Fatma Hassan', 'Good signal', '72 BPM', 'Live'], ['ECG-88411', 'Joseph Mushi', 'Review needed', '108 BPM', 'Queued'], ['ECG-88408', 'Rehema Nyerere', 'Good signal', '76 BPM', 'Complete']] }
  };
  const config = seed['ecg'];
  if (config) {
    const body = $(config.target);
    if (body && !body.children.length) body.innerHTML = config.rows.map(row => `<tr>${row.map((cell, index) => `<td>${index === 0 ? `<strong>${safe(cell)}</strong>` : safe(cell)}</td>`).join('')}<td><button class="row-action" type="button" data-row-action="${safe(row[0])}">Open</button></td></tr>`).join('');
    const search = page.querySelector('input[type="search"], input[placeholder*="Search"], input[id$="Search"]');
    const filter = () => { const query = (search?.value || '').toLowerCase(); body?.querySelectorAll('tr').forEach(row => row.hidden = !row.textContent.toLowerCase().includes(query)); };
    search?.addEventListener('input', filter);
    page.querySelectorAll('[data-status], [data-emergency-filter]').forEach(button => button.addEventListener('click', () => {
      button.parentElement.querySelectorAll('button').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const value = button.dataset.status || button.dataset.emergencyFilter;
      body?.querySelectorAll('tr').forEach(row => row.hidden = value !== 'all' && !row.textContent.toLowerCase().includes(value.toLowerCase()));
    }));
    const typeSelect = $('#facilityType');
    typeSelect?.addEventListener('change', () => body?.querySelectorAll('tr').forEach(row => row.hidden = typeSelect.value !== 'all' && !row.textContent.toLowerCase().includes(typeSelect.value.toLowerCase())));
    body?.addEventListener('click', event => { const button = event.target.closest('[data-row-action]'); if (button) notify(`Opened ${button.dataset.rowAction}`); });
  }
  if ('ecg' === 'analytics') {
    const chart = $('#demandChart');
    if (chart && !chart.children.length) chart.innerHTML = [68, 74, 61, 82, 88, 77, 96, 84, 91, 100, 86, 93].map((height, i) => `<div title="Week ${i + 1}"><i style="height:${height}%"></i><em style="height:${height - 12}%"></em><span>${i + 1}</span></div>`).join('');
  }
  if (page.id === 'page-ecg') {
    const recordingList = $('#recordingList');
    if (recordingList && !recordingList.children.length) {
      const recordings = [
        ['ECG-88412', 'Fatma Hassan', 'Good signal • 72 BPM', 'Today, 18:42'],
        ['ECG-88411', 'Joseph Mushi', 'Review needed • 108 BPM', 'Today, 18:16'],
        ['ECG-88408', 'Rehema Nyerere', 'Good signal • 76 BPM', 'Today, 17:54']
      ];
      recordingList.innerHTML = recordings.map(item => '<div class="recording-row"><strong>' + safe(item[0]) + '</strong><span>' + safe(item[1]) + '</span><small>' + safe(item[2]) + '</small><time>' + safe(item[3]) + '</time></div>').join('');
    }
  }
  let seconds = 38;
  if ('ecg' === 'ecg') window.setInterval(() => { const node = $('#elapsed'); if (node) { seconds++; node.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; } }, 1000);
  page.addEventListener('click', event => {
    const action = event.target.closest('.demo-action, [data-emergency-new], [data-facility-onboard], [data-modal], [data-message]');
    if (action) { event.preventDefault(); notify(action.dataset.message || action.textContent.trim() || 'Demo action completed.'); }
    const tab = event.target.closest('[data-tab], .tabs button');
    if (tab && !tab.hasAttribute('data-status') && !tab.hasAttribute('data-emergency-filter')) { tab.parentElement.querySelectorAll('button').forEach(item => item.classList.remove('active')); tab.classList.add('active'); }
  });
  const title = page.querySelector('.page-head h2')?.textContent.trim();
  const crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title;
})();
