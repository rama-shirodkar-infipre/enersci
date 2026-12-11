(function () {
  'use strict';
  const page = document.querySelector('#page-users');
  if (!page) return;
  const $ = (selector) => page.querySelector(selector);
  const $$ = (selector) => [...page.querySelectorAll(selector)];
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const notify = (message) => window.showToast ? window.showToast('ENERSCI demo', message) : window.alert(message);
  // Static presentation data mirrors the Users & Roles reference in /web.
  const users = [
    ['Asha Mwakalinga', 'superadmin@enersci.co.tz', 'Super Administrator', 'National', 'Now', 'Enabled', 'Active'],
    ['Kelvin Mushi', 'finance.admin@enersci.co.tz', 'Financial Administrator', 'National finance', '12 min ago', 'Enabled', 'Active'],
    ['Neema Mussa', 'cardiology.coordinator@enersci.co.tz', 'Cardiologist Coordinator', 'National clinical', '18 min ago', 'Enabled', 'Active'],
    ['Grace Nyerere', 'patient.support@enersci.co.tz', 'Patient Support Coordinator', 'National support', '24 min ago', 'Enabled', 'Active'],
    ['Deus Mwakalinga', 'devices.admin@enersci.co.tz', 'Device & Facility Administrator', 'All facilities', '31 min ago', 'Enabled', 'Active'],
    ['Rehema Mtemi', 'audit.officer@enersci.co.tz', 'Audit & Compliance Officer', 'Read-only national', 'Today, 09:42', 'Enabled', 'Active'],
    ['Omar Said', 'omar.said@enersci.co.tz', 'Patient Support Coordinator', 'Zanzibar', 'Yesterday', 'Enabled', 'Active'],
    ['Happy Kessy', 'happy.kessy@enersci.co.tz', 'Cardiologist Coordinator', 'Lake Zone', '2 days ago', 'Enabled', 'Active']
  ];
  const roles = [
    ['ROLE-01', 'Super Administrator', '4 users', 'All modules and permissions'],
    ['ROLE-02', 'Financial Administrator', '8 users', 'Payments, refunds and settlements'],
    ['ROLE-03', 'Cardiologist Coordinator', '12 users', 'Clinical network and consultation operations'],
    ['ROLE-04', 'Patient Support Coordinator', '18 users', 'Patients, communications and support'],
    ['ROLE-05', 'Device & Facility Administrator', '7 users', 'Devices, gateways and facilities'],
    ['ROLE-06', 'Audit & Compliance Officer', '4 users', 'Read-only governance oversight']
  ];
  const roleScopes = roles.map(role => role[1] === 'Audit & Compliance Officer' ? 'Read-only national' : role[1] === 'Super Administrator' ? 'All regions' : 'Assigned regions');
  const initials = (name) => name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
  const renderUsers = (query = '') => {
    const body = $('#userRows');
    if (!body) return;
    const term = query.toLowerCase();
    const rows = users.filter(user => user.join(' ').toLowerCase().includes(term));
    body.innerHTML = rows.map(user => `<tr><td><div class="person-cell"><span class="avatar">${safe(initials(user[0]))}</span><div><strong>${safe(user[0])}</strong><small>${safe(user[1])}</small></div></div></td><td>${safe(user[2])}</td><td>${safe(user[3])}</td><td>${safe(user[4])}</td><td><span class="pill green-pill">${safe(user[5])}</span></td><td><span class="pill green-pill">${safe(user[6])}</span></td><td><div class="row-actions"><button class="row-action" type="button" data-message="Access profile opened for ${safe(user[0])}">Manage</button><button class="history-btn" type="button" data-history="User|USR-${String(users.indexOf(user) + 101).padStart(4, '0')}">History</button></div></td></tr>`).join('');
  };
  renderUsers();
  $('#userSearch')?.addEventListener('input', event => renderUsers(event.target.value));
  const roleList = $('#roleList');
  const renderRoles = () => {
    if (roleList) roleList.innerHTML = roles.map((role, index) => `<div><span class="role-icon">${safe(role[1][0])}</span><p><strong>${safe(role[1])}</strong><small>${safe(role[2])} • ${safe(roleScopes[index])}</small></p><div class="row-actions"><button class="row-action" type="button" data-role-edit="${index}">Edit</button><button class="history-btn" type="button" data-role-history="${index}">History</button></div></div>`).join('');
  };
  renderRoles();
  const roleHistory = roles.map((role) => [
    { title: 'Role created', detail: `${role[2]} assigned • ${role[3]}`, time: '07 Nov 2026' },
    { title: 'Access review completed', detail: 'Role permissions reviewed by Platform Administrator', time: '09 Nov 2026' }
  ]);
  const permissions = ['View patient profile', 'Edit patient demographics', 'View ECG recordings', 'Download ECG records', 'Create consultation', 'Assign cardiologist', 'Conduct consultation', 'Submit clinical report', 'Process refund', 'Approve settlement', 'Manage devices', 'Manage support tickets', 'Manage users', 'Manage roles', 'Export audit log'];
  const rolePermissions = {
    'Super Administrator': permissions.map(() => true),
    'Financial Administrator': [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1],
    'Cardiologist Coordinator': [1, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 1],
    'Patient Support Coordinator': [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1],
    'Device & Facility Administrator': [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1],
    'Audit & Compliance Officer': [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
  };
  const categories = ['Clinical information', 'Clinical information', 'Clinical information', 'Clinical information', 'Care delivery', 'Care delivery', 'Care delivery', 'Care delivery', 'Finance', 'Finance', 'Operations', 'Operations', 'Administration & audit', 'Administration & audit', 'Administration & audit'];
  const matrix = $('#permissionMatrixPanel');
  const renderMatrix = () => {
    if (matrix) matrix.innerHTML = `<div class="panel-title padded-title"><div><h3>Role–permission matrix</h3><p>Permission assignments by access profile</p></div><span class="pill green-pill">${permissions.length} permissions</span></div><div class="matrix-scroll"><table class="permission-matrix"><thead><tr><th>Permission</th>${roles.map(role => `<th>${safe(role[1])}</th>`).join('')}</tr></thead><tbody>${permissions.map((permission, index) => `<tr><td><strong>${safe(permission)}</strong><small>${categories[index]}</small></td>${roles.map(role => `<td><label class="matrix-check"><input type="checkbox" data-permission-role="${safe(role[1])}" data-permission-index="${index}" ${rolePermissions[role[1]]?.[index] ? 'checked' : ''} aria-label="${safe(permission)} for ${safe(role[1])}"><span></span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  renderMatrix();
  const inviteModal = $('#userInviteModal');
  const roleDialog = $('#roleDialog');
  const backdrop = document.querySelector('#backdrop');
  const closeInvite = () => { inviteModal?.classList.remove('open'); inviteModal?.setAttribute('aria-hidden', 'true'); backdrop?.classList.remove('show'); };
  const openInvite = () => { inviteModal?.classList.add('open'); inviteModal?.setAttribute('aria-hidden', 'false'); backdrop?.classList.add('show'); inviteModal?.querySelector('input')?.focus(); };
  const closeRoleDialog = () => { roleDialog?.classList.remove('open'); roleDialog?.setAttribute('aria-hidden', 'true'); backdrop?.classList.remove('show'); };
  const openRoleDialog = (index, mode) => {
    const role = roles[index];
    if (!role || !roleDialog) return;
    const body = $('#roleDialogBody');
    const foot = $('#roleDialogFoot');
    $('#roleDialogEyebrow').textContent = mode === 'history' ? 'ROLE HISTORY' : 'ROLE MANAGEMENT';
    $('#roleDialogTitle').textContent = mode === 'history' ? `${role[1]} history` : `Edit ${role[1]}`;
    if (mode === 'history') {
      body.innerHTML = `<div class="profile-card"><div class="detail-grid">${[['ROLE ID', role[0]], ['ASSIGNED USERS', role[2]], ['ACCESS SCOPE', roleScopes[index]], ['PERMISSION SCOPE', role[3]]].map(item => `<div><small>${safe(item[0])}</small><strong>${safe(item[1])}</strong></div>`).join('')}</div></div><h4 class="workflow-heading">Activity</h4><div class="timeline-mini">${roleHistory[index].slice().reverse().map(item => `<div class="done"><i>✓</i><p><strong>${safe(item.title)}</strong><small>${safe(item.detail)} • ${safe(item.time)}</small></p></div>`).join('')}</div>`;
      foot.innerHTML = '<button type="button" class="secondary-btn" data-role-dialog-close>Close</button>';
    } else {
      body.innerHTML = `<div class="form-grid role-form"><label>Role name<input value="${safe(role[1])}" readonly></label><label>Access scope<select name="scope"><option ${roleScopes[index] === 'All regions' ? 'selected' : ''}>All regions</option><option ${roleScopes[index] === 'Assigned regions' ? 'selected' : ''}>Assigned regions</option><option ${roleScopes[index] === 'Own records only' ? 'selected' : ''}>Own records only</option><option ${roleScopes[index] === 'Read-only national' ? 'selected' : ''}>Read-only national</option></select></label><label class="span-2">Description<textarea name="description">${safe(role[3])}</textarea></label></div><h4 class="workflow-heading">Permissions</h4><div class="permission-picker">${permissions.map((permission, permissionIndex) => `<label><input type="checkbox" name="permission" value="${permissionIndex}" ${rolePermissions[role[1]]?.[permissionIndex] ? 'checked' : ''}><span>${safe(permission)}</span></label>`).join('')}</div>`;
      foot.innerHTML = '<button type="button" class="secondary-btn" data-role-dialog-close>Cancel</button><button type="submit" class="primary-small">Save changes</button>';
      $('#roleEditorForm').dataset.roleIndex = String(index);
    }
    roleDialog.classList.add('open');
    roleDialog.setAttribute('aria-hidden', 'false');
    backdrop?.classList.add('show');
  };
  $('#closeUserInvite')?.addEventListener('click', closeInvite);
  $('#cancelUserInvite')?.addEventListener('click', closeInvite);
  $('#closeRoleDialog')?.addEventListener('click', closeRoleDialog);
  backdrop?.addEventListener('click', () => { closeInvite(); closeRoleDialog(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeInvite(); closeRoleDialog(); } });
  $('#userInviteForm')?.addEventListener('submit', event => { event.preventDefault(); closeInvite(); notify('Invitation prepared for this demonstration. No invitation was sent.'); event.currentTarget.reset(); });
  $('#roleEditorForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const index = Number(form.dataset.roleIndex);
    const role = roles[index];
    if (!role) return;
    const oldScope = roleScopes[index];
    const oldDescription = role[3];
    const nextPermissions = [...form.querySelectorAll('input[name="permission"]')].map(input => input.checked);
    const previousCount = rolePermissions[role[1]].filter(Boolean).length;
    roleScopes[index] = form.querySelector('[name="scope"]').value;
    role[3] = form.querySelector('[name="description"]').value.trim() || oldDescription;
    rolePermissions[role[1]] = nextPermissions;
    const changes = [];
    if (oldScope !== roleScopes[index]) changes.push(`Scope changed from ${oldScope} to ${roleScopes[index]}`);
    if (oldDescription !== role[3]) changes.push('Role description updated');
    const nextCount = nextPermissions.filter(Boolean).length;
    if (previousCount !== nextCount) changes.push(`Permissions changed from ${previousCount} to ${nextCount}`);
    roleHistory[index].push({ title: 'Role updated', detail: changes.join(' • ') || 'Role reviewed; no changes made', time: 'Just now' });
    renderRoles();
    renderMatrix();
    closeRoleDialog();
    notify(`${role[1]} changes saved for this demonstration.`);
  });
  page.addEventListener('change', event => {
    const checkbox = event.target.closest('[data-permission-role]');
    if (!checkbox) return;
    const roleName = checkbox.dataset.permissionRole;
    const roleIndex = roles.findIndex(role => role[1] === roleName);
    const permissionIndex = Number(checkbox.dataset.permissionIndex);
    rolePermissions[roleName][permissionIndex] = checkbox.checked;
    if (roleIndex >= 0) roleHistory[roleIndex].push({ title: checkbox.checked ? 'Permission granted' : 'Permission revoked', detail: `${permissions[permissionIndex]} • Updated from the permission matrix`, time: 'Just now' });
  });
  const seed = {
    cardiologists: { target: '#doctorRows', rows: [['Dr. Joyce Mrema', 'MCT-45821', 'Dar es Salaam', 'Available', '842', '4.9', 'Verified'], ['Dr. Amani Kweka', 'MCT-39102', 'Arusha', 'In consultation', '716', '4.8', 'Verified'], ['Dr. Sophia Nnko', 'MCT-51287', 'Dodoma', 'Available', '604', '4.9', 'Verified'], ['Dr. Leah Kimaro', 'MCT-53641', 'Kilimanjaro', 'Pending review', '0', '—', 'Pending']] },
    consultations: { target: '#consultRows', rows: [['CON-10482', 'Joseph Mushi', 'Chest discomfort • Urgent', '2 min ago', 'Unassigned', 'Paid', 'Waiting'], ['CON-10481', 'Rehema Nyerere', 'Palpitations • Priority', '5 min ago', 'Dr. Joyce Mrema', 'Paid', 'Assigned'], ['CON-10476', 'Fatma Hassan', 'Abnormal ECG • Priority', '18:40', 'Dr. Amani Kweka', 'Paid', 'Live'], ['CON-10461', 'Salim Kassim', 'Follow-up • Routine', '17:30', 'Dr. Sophia Nnko', 'Paid', 'Report due']] },
    emergency: { target: '#emergencyRows', rows: [['ALT-0284', 'Joseph Mushi • Arusha', 'Irregular rhythm', 'Critical', '01:42', 'Dr. Joyce Mrema', 'Moshi Referral Hospital', 'Open'], ['ALT-0281', 'Amina Said • Zanzibar', 'High heart rate', 'High', '08:16', 'Dr. Amani Kweka', 'Mnazi Mmoja Hospital', 'Open'], ['ALT-0279', 'Peter Mwakalebela • Mbeya', 'Signal review', 'Resolved', '14:02', 'Dr. Sophia Nnko', 'Mbeya Zonal Hospital']] },
    facilities: { target: '#facilityNetworkRows', rows: [['Muhimbili National Hospital', 'Hospital • Dar es Salaam', 'Emergency, ECG, Specialist', '24', 'Remote support', 'Active'], ['Arusha Cardiac Centre', 'Medical centre • Arusha', 'ECG, Consultation', '8', 'Remote support', 'Active'], ['Mlimani Dispensary', 'Dispensary • Dodoma', 'ECG', '2', 'On request', 'Review']] },
    patients: { target: '#patientRows', rows: [['Fatma Hassan', 'PT-002984', 'Dar es Salaam', 'Today, 18:42', 'Good signal', 'Active'], ['Joseph Mushi', 'PT-003117', 'Arusha', 'Today, 17:28', 'Needs review', 'Active'], ['Rehema Nyerere', 'PT-001842', 'Dodoma', 'Today, 16:54', 'Good signal', 'Active']] },
    ecg: { target: '#recordingRows', rows: [['ECG-88412', 'Fatma Hassan', 'Good signal', '72 BPM', 'Live'], ['ECG-88411', 'Joseph Mushi', 'Review needed', '108 BPM', 'Queued'], ['ECG-88408', 'Rehema Nyerere', 'Good signal', '76 BPM', 'Complete']] }
  };
  const config = seed['users'];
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
  if ('users' === 'analytics') {
    const chart = $('#demandChart');
    if (chart && !chart.children.length) chart.innerHTML = [68, 74, 61, 82, 88, 77, 96, 84, 91, 100, 86, 93].map((height, i) => `<div title="Week ${i + 1}"><i style="height:${height}%"></i><em style="height:${height - 12}%"></em><span>${i + 1}</span></div>`).join('');
  }
  let seconds = 38;
  if ('users' === 'ecg') window.setInterval(() => { const node = $('#elapsed'); if (node) { seconds++; node.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; } }, 1000);
  page.addEventListener('click', event => {
    const roleEdit = event.target.closest('[data-role-edit]');
    if (roleEdit) { event.preventDefault(); openRoleDialog(Number(roleEdit.dataset.roleEdit), 'edit'); return; }
    const roleHistoryButton = event.target.closest('[data-role-history]');
    if (roleHistoryButton) { event.preventDefault(); openRoleDialog(Number(roleHistoryButton.dataset.roleHistory), 'history'); return; }
    if (event.target.closest('[data-role-dialog-close]')) { event.preventDefault(); closeRoleDialog(); return; }
    const action = event.target.closest('.demo-action, [data-emergency-new], [data-facility-onboard], [data-modal], [data-message]');
    if (action) {
      event.preventDefault();
      if (action.matches('[data-modal="userModal"]')) { openInvite(); return; }
      notify(action.dataset.message || action.textContent.trim() || 'Demo action completed.');
    }
    const tab = event.target.closest('[data-tab], .tabs button');
    if (tab && !tab.hasAttribute('data-status') && !tab.hasAttribute('data-emergency-filter')) { tab.parentElement.querySelectorAll('button').forEach(item => item.classList.remove('active')); tab.classList.add('active'); }
  });
  const title = page.querySelector('.page-head h2')?.textContent.trim();
  const crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title;
})();
