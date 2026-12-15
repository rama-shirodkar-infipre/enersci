(function () {
  'use strict';
  var page = document.querySelector('#page-users');
  if (!page) return;
  var $ = function (selector) { return page.querySelector(selector); };
  var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]; }); };
  var state = { users: [], roles: [], modules: [], moduleCatalog: [], perms: {}, roleId: null, selectedPermissionRoleId: null, userId: null, history: null, historyTab: 'overview' };
  function notify(message, error) { if (window.showToast) window.showToast(error ? 'Request failed' : 'Users & roles', message); else window.alert(message); }
  function request(method, path, data) { return window.jQuery.ajax({url: window.apiCallUrl + path, method: method, headers: {Authorization: 'Bearer ' + (window.apiToken || window.authorisedTokens || ''), Accept: 'application/json'}, ...(data ? {contentType: 'application/json', data: JSON.stringify(data)} : {})}); }
  function error(xhr) { return (xhr.responseJSON && xhr.responseJSON.message) || 'The request could not be completed.'; }
  function rolesFor(user) { return Array.isArray(user.roles) ? user.roles : []; }
  function renderUsers(query) {
    var body = $('#userRows'), term = (query || '').trim().toLowerCase();
    var records = state.users.filter(function (u) { return [u.name,u.email,u.phone,u.status,u.scope_name].concat(rolesFor(u).map(function(r){return r.name;})).join(' ').toLowerCase().indexOf(term) >= 0; });
    body.innerHTML = records.map(function (u) {
      var name = u.name || '';
      return '<tr><td><div class="person-cell"><span class="avatar">' + esc(name.split(/\s+/).map(function(p){return p[0] || '';}).slice(0,2).join('').toUpperCase()) + '</span><div><strong>' + esc(name) + '</strong><small>' + esc(u.email || u.phone || '') + '</small></div></div></td><td>' + esc(rolesFor(u).map(function(r){return r.name;}).join(', ') || 'No role') + '</td><td>' + esc(u.scope_name || u.scope_type || 'All regions') + '</td><td>' + esc(u.last_active_at || 'Never') + '</td><td>' + (u.mfa_required ? 'Required' : 'Optional') + '</td><td>' + esc(u.status) + '</td><td><button class="row-action" data-manage-user="' + u.id + '" data-module-action="users:edit">Manage</button> <button class="history-btn" data-user-history="' + u.id + '" data-module-action="audit:view">History</button></td></tr>';
    }).join('') || '<tr><td colspan="7">No staff users found.</td></tr>';    Array.prototype.forEach.call(body.querySelectorAll('tr'),function(row,index){var user=records[index];if(!user||user.status!=='pending_verification')return;var steps={};(user.timeline||[]).forEach(function(step){steps[step.step]=step.status==='done';});var ready=steps.invitation_sent&&steps.password_changed&&(!user.mfa_required||steps.mfa_enabled);row.lastElementChild.insertAdjacentHTML('afterbegin','<button class="row-action" data-resend-invitation="'+user.id+'" data-module-action="users:edit">Resend invite</button> <button class="row-action" data-approve-user="'+user.id+'" data-module-action="users:edit" '+(ready?'':'disabled title="Invitation and all required setup steps must be complete first."')+'>Approve</button> ');});
  }
  function renderRoles() {
    if (!$('#roleList')) return;
    $('#roleList').innerHTML = state.roles.map(function (r) {
      return '<div><span class="role-icon">' + esc((r.name || '?')[0]) + '</span><p><strong>' + esc(r.name) + '</strong><small>' + esc(r.description || r.code) + '</small></p></div>';
    }).join('') || '<p>No active roles.</p>';
  }
  function renderMatrix() {
    var actions=[['can_view','View'],['can_add','Add'],['can_edit','Edit'],['can_delete','Delete']];
    if (!state.selectedPermissionRoleId && state.roles.length) state.selectedPermissionRoleId=Number(state.roles[0].id);
    var selected=state.roles.find(function(r){return Number(r.id)===Number(state.selectedPermissionRoleId);});
    if (!selected) { $('#permissionMatrixPanel').innerHTML='<div class="permission-access"><h3>Access Control</h3><p>No roles are available.</p></div>'; return; }
    var permissions=state.perms[selected.id]||{};
    var rows=state.modules.map(function(m){
      var flags=permissions[m.key]||{};
      return '<tr><td class="module-name">'+esc(m.display_name)+'</td>'+actions.map(function(a){return '<td><input aria-label="'+esc(m.display_name)+' '+a[1]+'" type="checkbox" data-module-key="'+esc(m.key)+'" data-permission-action="'+a[0]+'" '+(flags[a[0]]?'checked':'')+'></td>';}).join('')+'</tr>';
    }).join('');
    $('#permissionMatrixPanel').innerHTML='<div class="permission-access"><div class="permission-access-head"><div><span class="eyebrow">ROLE PERMISSIONS</span><h3>Access Control</h3><p>Choose a role and set its permissions for each module.</p></div><label class="permission-role-select">Select Role<select id="permissionRoleSelect">'+state.roles.map(function(r){return '<option value="'+r.id+'" '+(Number(r.id)===Number(selected.id)?'selected':'')+'>'+esc(r.name)+'</option>';}).join('')+'</select></label></div><div class="permission-table-wrap"><table class="permission-matrix access-control-matrix"><thead><tr><th>Module</th>'+actions.map(function(a){return '<th><label class="permission-column-toggle"><input type="checkbox" data-permission-all="'+a[0]+'">'+a[1]+'</label></th>';}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="permission-access-foot"><span>Unselected permissions are denied.</span><button type="button" class="primary-small" data-save-permissions>Save permissions</button></div></div>';
    syncPermissionColumnToggles();
  }
  function syncPermissionColumnToggles() {
    var panel=$('#permissionMatrixPanel');
    Array.prototype.forEach.call(panel.querySelectorAll('[data-permission-all]'),function(master){
      var items=Array.prototype.slice.call(panel.querySelectorAll('[data-permission-action="'+master.dataset.permissionAll+'"]'));
      var checked=items.filter(function(item){return item.checked;}).length;
      master.checked=items.length>0&&checked===items.length;
      master.indeterminate=checked>0&&checked<items.length;
    });
  }
  function renderModuleMaster() {
    var host=$('#moduleManagementPanel');
    host.innerHTML='<div class="permission-access"><span class="eyebrow">MODULE MASTER</span><h3>Sidebar modules</h3><p>Add modules or deactivate modules to remove them from the menu.</p><form id="moduleCreateForm" class="module-create-form"><input name="key" placeholder="Stable key" pattern="[a-z][a-z0-9_-]*" required><input name="display_name" placeholder="Display name" required><input name="page_key" placeholder="Page route (optional)"><select name="nav_group"><option value="">No sidebar group</option><option>OVERVIEW</option><option>CARE NETWORK</option><option>OPERATIONS</option><option>SYSTEM</option></select><select name="icon_name"><option value="grid">Grid icon</option><option value="users">Users icon</option><option value="activity">Activity icon</option><option value="video">Video icon</option><option value="stethoscope">Specialist icon</option><option value="device">Device icon</option><option value="support">Support icon</option><option value="bell">Bell icon</option><option value="wallet">Wallet icon</option><option value="file">File icon</option><option value="settings">Settings icon</option></select><button class="primary-small" type="submit">Add module</button></form><div class="table-scroll"><table><thead><tr><th>Module</th><th>Key</th><th>Menu route</th><th>Status</th><th>Action</th></tr></thead><tbody>'+state.moduleCatalog.map(function(m){var active=m.is_active==1||m.is_active===true;return '<tr><td>'+esc(m.display_name)+'</td><td><code>'+esc(m.key)+'</code></td><td>'+esc(m.page_key||'-')+'</td><td>'+(active?'Active':'Inactive')+'</td><td><button type="button" class="row-action" data-toggle-module="'+esc(m.key)+'" data-active="'+(active?'1':'0')+'">'+(active?'Deactivate':'Activate')+'</button></td></tr>';}).join('')+'</tbody></table></div></div>';
  }  function saveCurrentPermissions(button) {
    var roleId=Number(state.selectedPermissionRoleId);
    if (!roleId) return;
    var permissions=state.modules.map(function(m){
      var item={module_key:m.key};
      ['can_view','can_add','can_edit','can_delete'].forEach(function(action){
        var checkbox=$('#permissionMatrixPanel').querySelector('[data-module-key="'+m.key+'"][data-permission-action="'+action+'"]');
        item[action]=Boolean(checkbox&&checkbox.checked);
      });
      return item;
    });
    button.disabled=true;
    request('PUT','admin/roles/'+roleId+'/module-permissions',{permissions:permissions}).done(function(){
      state.perms[roleId]={}; permissions.forEach(function(item){var key=item.module_key;delete item.module_key;state.perms[roleId][key]=item;});
      notify('Permissions saved.'); renderMatrix();
    }).fail(function(xhr){notify(error(xhr),true);}).always(function(){button.disabled=false;});
  }  function loadUsers(pageNo, list) {
    pageNo = pageNo || 1; list = list || [];
    return request('GET', 'admin/users?user_type=staff&page=' + pageNo).then(function(res) {
      list = list.concat(res.data || []);
      if (res.current_page < res.last_page) return loadUsers(res.current_page + 1, list);
      state.users = list; renderUsers($('#userSearch').value);
    });
  }
  function roleChoices(ids) {
    ids = (ids || []).map(Number);
    var staffRoles = state.roles.filter(function(r){return ['patient','cardiologist'].indexOf(r.code) < 0;});
    return '<select name="role_id" class="role-search-select"><option value="">Select a role</option>' + staffRoles.map(function(r){return '<option value="'+r.id+'" '+(ids.indexOf(Number(r.id)) >= 0?'selected':'')+'>'+esc(r.name)+'</option>';}).join('') + '</select><small class="field-hint">Search and select one role.</small>';
  }
  function selectedRoleIds(form) {
    var select=form.querySelector('[name="role_id"]');
    return select && select.value ? [Number(select.value)] : [];
  }
  function ensureRolesLoaded(callback) {
    if (state.roles.length) { callback(); return; }
    request('GET','admin/roles').done(function(res){
      state.roles = Array.isArray(res.data) ? res.data : [];
      renderRoles();
      if (state.roles.length) callback(); else notify('No active staff roles are available.',true);
    }).fail(function(xhr){notify(error(xhr),true);});
  }  function enhanceRoleSelect(container) {
    var select=container && container.querySelector('.role-search-select');
    if (!select || !window.jQuery || !window.jQuery.fn.select2) return;
    window.jQuery(select).select2({placeholder:'Search roles',allowClear:true,minimumResultsForSearch:0,width:'100%',dropdownParent:window.jQuery(select.closest('.modal'))});
  }  function renderHistoryTab() {
    if (!state.history) return;
    var user=state.history.user, events=state.history.events, timeline=Array.isArray(user.timeline)?user.timeline:[];
    var table=function(cols,rows){return '<div class="table-scroll"><table><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>';}).join('')+'</tr></thead><tbody>'+(rows||'<tr><td colspan="4" class="history-empty">No matching records are available.</td></tr>')+'</tbody></table></div>';};
    var content;
    if(state.historyTab==='overview') content='<div class="user-history-overview"><article><small>EMAIL</small><strong>'+esc(user.email||'—')+'</strong></article><article><small>STATUS</small><strong>'+esc(user.status||'—')+'</strong></article><article><small>ROLES</small><strong>'+esc(rolesFor(user).map(function(r){return r.name;}).join(', ')||'No role')+'</strong></article><article><small>SCOPE</small><strong>'+esc(user.scope_name||user.scope_type||'All regions')+'</strong></article><article><small>MFA</small><strong>'+(user.mfa_required?'Required':'Optional')+'</strong></article><article><small>LAST ACTIVE</small><strong>'+esc(user.last_active_at||'Never')+'</strong></article></div>';
    else if(state.historyTab==='timeline') { var rows=timeline.map(function(s){return '<tr><td><strong>'+esc(s.label||s.step)+'</strong><small class="step-key">'+esc(s.step)+'</small></td><td><span class="timeline-state '+(s.status==='done'?'done':(s.status==='not_required'?'not-required':'pending'))+'">'+esc(s.status)+'</span></td><td>'+esc(s.status==='not_required'?'—':(s.completed_at||'Pending'))+'</td><td>'+esc(s.details?JSON.stringify(s.details):'—')+'</td></tr>';}).join(''); content=table(['Step','Status','Completed','Details'],rows); }
    else if(state.historyTab==='changes'||state.historyTab==='access') { var access=state.historyTab==='access'; var filtered=events.filter(function(e){return access?/login|auth|access|invitation|password|mfa|token|session/i.test(e.action||''):/user_(created|invited|updated|approved|verified)|role|mfa|password/i.test(e.action||'');}); var rows=filtered.map(function(e){return '<tr><td>'+esc(e.created_at)+'</td><td>'+esc(e.action)+'</td><td>'+esc(e.actor_name||'System')+'</td><td><code>'+esc(JSON.stringify(e.details||{}))+'</code></td></tr>';}).join(''); content=table(['When',access?'Access event':'Change','Actor','Details'],rows); }
    else { var rows=rolesFor(user).map(function(r){return '<tr><td>Role</td><td>'+esc(r.name)+'</td><td>'+esc(r.scope_type||'Global')+(r.scope_id?' #'+esc(r.scope_id):'')+'</td><td>Current assignment</td></tr>';}).join(''); content=table(['Record type','Record','Scope','Relationship'],rows); }
    $('#historyContent').innerHTML=content;
    Array.prototype.forEach.call($('#historyTabs').querySelectorAll('[data-history-tab]'),function(tab){tab.classList.toggle('active',tab.dataset.historyTab===state.historyTab);});
  }
  function loadRoles() {
    return request('GET','admin/roles').done(function(res) { state.roles = res.data || []; renderRoles(); });
  }  function openDialog() { $('#roleDialog').classList.add('open'); $('#roleDialog').setAttribute('aria-hidden','false'); document.querySelector('#backdrop').classList.add('show'); }
  function closeDialog(dialog) { if (!dialog) return; dialog.classList.remove('open'); dialog.setAttribute('aria-hidden','true'); if (!document.querySelector('.modal.open, .history-modal.open')) document.querySelector('#backdrop').classList.remove('show'); }
  function editUser(u) {
    state.userId=u.id; state.roleId=null;
    $('#roleDialogEyebrow').textContent='USER ACCESS'; $('#roleDialogTitle').textContent='Manage '+u.name;
    $('#roleDialogBody').innerHTML='<div class="form-grid"><label>Name<input name="name" value="'+esc(u.name)+'" required></label><label>Work email<input name="email" type="email" value="'+esc(u.email||'')+'" required></label><label>Status<select name="status"><option value="active" '+(u.status==='active'?'selected':'')+'>Active</option><option value="inactive" '+(u.status==='inactive'?'selected':'')+'>Inactive</option><option value="suspended" '+(u.status==='suspended'?'selected':'')+'>Suspended</option></select></label><label class="role-field">Roles' + roleChoices(rolesFor(u).map(function(r){return r.id;})) + '</label><label>Scope type<select name="scope_type"><option value="">All regions</option><option value="region" '+(u.scope_type==='region'?'selected':'')+'>Region</option><option value="facility" '+(u.scope_type==='facility'?'selected':'')+'>Facility</option></select></label><label>Scope ID<input name="scope_id" type="number" min="1" value="'+esc(u.scope_id || '')+'"></label><label>Require MFA<select name="mfa_required"><option value="1" '+(u.mfa_required?'selected':'')+'>Yes</option><option value="0" '+(!u.mfa_required?'selected':'')+'>No</option></select></label></div><p id="roleEditorError" role="alert"></p>';
    $('#roleDialogFoot').innerHTML='<button type="button" data-close-role>Cancel</button><button type="submit" class="primary-small">Save user</button>';
    $('#roleEditorForm').dataset.mode='user'; openDialog(); enhanceRoleSelect($('#roleDialogBody'));
  }
  function editRole(r) {
    state.roleId=r.id; state.userId=null;
    var actions=[['can_view','View'],['can_add','Add'],['can_edit','Edit'],['can_delete','Delete']], current=state.perms[r.id]||{};
    $('#roleDialogEyebrow').textContent='ROLE PERMISSIONS'; $('#roleDialogTitle').textContent=r.name+' permissions';
    $('#roleDialogBody').innerHTML='<div class="table-scroll"><table class="permission-matrix"><thead><tr><th>Module</th>'+actions.map(function(a){return '<th>'+a[1]+'</th>';}).join('')+'</tr></thead><tbody>'+state.modules.map(function(m){return '<tr><td>'+esc(m.display_name)+'</td>'+actions.map(function(a){return '<td><label><input type="checkbox" name="'+a[0]+':'+m.key+'" '+((current[m.key]||{})[a[0]]?'checked':'')+'>'+a[1]+'</label></td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div><p id="roleEditorError" role="alert"></p>';
    $('#roleDialogFoot').innerHTML='<button type="button" data-close-role>Cancel</button><button type="submit" class="primary-small">Save permissions</button>';
    $('#roleEditorForm').dataset.mode='role'; openDialog(); enhanceRoleSelect($('#roleDialogBody'));
  }
  function history(userId) {
    var user=state.users.find(function(u){return Number(u.id)===Number(userId);}); if(!user)return;
    $('#historyType').textContent='USER HISTORY'; $('#historyTitle').textContent=user.name; $('#historySubtitle').textContent=user.email||'';
    $('#historyContent').innerHTML='<p class="history-loading">Loading user history…</p>';
    $('#historyModal').classList.add('open'); $('#historyModal').setAttribute('aria-hidden','false'); document.querySelector('#backdrop').classList.add('show');
    window.jQuery.when(request('GET','admin/users/'+user.id),request('GET','admin/audit-events?resource_type=user&resource_id='+user.id)).done(function(userRes,res){
      user=(userRes[0]&&userRes[0].data)||user;
      var events=res.data||[]; state.history={user:user,events:events}; state.historyTab='overview';
      $('#historySummary').innerHTML='<div><small>STATUS</small><strong>'+esc(user.status)+'</strong></div><div><small>AUDIT EVENTS</small><strong>'+events.length+'</strong></div>';
      renderHistoryTab();
    }).fail(function(xhr){$('#historyContent').innerHTML='<p class="history-error">'+esc(error(xhr))+'</p>';notify(error(xhr),true);});
  }
  page.addEventListener('click',function(e){var approve=e.target.closest('[data-approve-user]');var resend=e.target.closest('[data-resend-invitation]');if(!approve&&!resend)return;e.preventDefault();e.stopImmediatePropagation();var button=approve||resend;var action=approve?'approve':'resend-invitation';if(approve&&!window.confirm('Approve this user and enable platform access?'))return;button.disabled=true;var userId=approve?approve.dataset.approveUser:resend.dataset.resendInvitation;request('POST','admin/users/'+userId+'/'+action,{}).done(function(response){notify(response.message||(approve?'User approved.':'Invitation email sent.'));loadUsers();}).fail(function(xhr){notify(error(xhr),true);}).always(function(){button.disabled=false;});},true);  page.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    if(b.matches('[data-toggle-module]')) {e.preventDefault();e.stopImmediatePropagation();request('PATCH','admin/modules/'+encodeURIComponent(b.dataset.toggleModule),{is_active:b.dataset.active!=='1'}).done(function(){notify('Module status updated.');loadRoles();}).fail(function(xhr){notify(error(xhr),true);});}
    else if(b.matches('[data-save-permissions]')) {e.preventDefault();e.stopImmediatePropagation();saveCurrentPermissions(b);}
    else if(b.matches('[data-modal="userModal"]')) {e.preventDefault();e.stopImmediatePropagation();ensureRolesLoaded(function(){var f=$('#userInviteForm');f.reset();$('#inviteRoleChoices').innerHTML=roleChoices([]);$('#userInviteModal').classList.add('open');$('#userInviteModal').setAttribute('aria-hidden','false');document.querySelector('#backdrop').classList.add('show');enhanceRoleSelect($('#inviteRoleChoices'));});}
    else if(b.matches('#closeUserInvite,#cancelUserInvite')) {e.preventDefault();e.stopImmediatePropagation();closeDialog($('#userInviteModal'));}
    else if(b.matches('[data-manage-user]')) {e.preventDefault();e.stopImmediatePropagation();var u=state.users.find(function(x){return Number(x.id)===Number(b.dataset.manageUser);});if(u)ensureRolesLoaded(function(){editUser(u);});}
    else if(b.matches('[data-edit-role]')) {e.preventDefault();e.stopImmediatePropagation();var r=state.roles.find(function(x){return Number(x.id)===Number(b.dataset.editRole);});if(r)editRole(r);}
    else if(b.matches('[data-user-history]')) {e.preventDefault();e.stopImmediatePropagation();history(b.dataset.userHistory);}
    else if(b.matches('[data-close-role],#closeRoleDialog')) {e.preventDefault();e.stopImmediatePropagation();closeDialog($('#roleDialog'));}
    else if(b.matches('#closeHistory')) {e.preventDefault();e.stopImmediatePropagation();closeDialog($('#historyModal'));}
  },true);
  ['#userInviteModal','#roleDialog','#historyModal'].forEach(function(selector){var modal=$(selector);modal.addEventListener('click',function(e){if(e.target===modal)closeDialog(modal);});});  $('#historyTabs').addEventListener('click',function(e){var tab=e.target.closest('[data-history-tab]');if(!tab||!state.history)return;e.preventDefault();state.historyTab=tab.dataset.historyTab;renderHistoryTab();});
  page.addEventListener('submit',function(e){
    var f=e.target;
    if(f.id==='moduleCreateForm') {e.preventDefault();e.stopImmediatePropagation();var payload={key:f.elements.key.value.trim(),display_name:f.elements.display_name.value.trim(),page_key:f.elements.page_key.value.trim()||null,nav_group:f.elements.nav_group.value||null,icon_name:f.elements.icon_name.value||null,is_navigation:Boolean(f.elements.page_key.value.trim())};request('POST','admin/modules',payload).done(function(){notify('Module added.');loadRoles();}).fail(function(xhr){notify(error(xhr),true);});return;}
    if(f.id==='userInviteForm') {
      e.preventDefault();e.stopImmediatePropagation();
      var roleIds=selectedRoleIds(f); if(!roleIds.length){notify('Select a staff role.',true);return;} var payload={name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),role_ids:roleIds,scope_type:f.elements.scope_type.value||null,scope_id:f.elements.scope_id.value?Number(f.elements.scope_id.value):null,mfa_required:f.elements.mfa_required.checked};
      request('POST','admin/user-invitations',payload).done(function(r){closeDialog($('#userInviteModal'));notify(r.message||'Invitation created.');loadUsers();}).fail(function(xhr){notify(error(xhr),true);});return;
    }
    if(f.id!=='roleEditorForm')return;
    e.preventDefault();e.stopImmediatePropagation();$('#roleEditorError').textContent='';
    if(f.dataset.mode==='user') {
      var roleIds=selectedRoleIds(f); if(!roleIds.length){$('#roleEditorError').textContent='Select a staff role.';return;} var userPayload={name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),status:f.elements.status.value,role_ids:roleIds,scope_type:f.elements.scope_type.value||null,scope_id:f.elements.scope_id.value?Number(f.elements.scope_id.value):null,mfa_required:f.elements.mfa_required.value==='1'};
      request('PATCH','admin/users/'+state.userId,userPayload).done(function(){closeDialog($('#roleDialog'));notify('User updated.');loadUsers();}).fail(function(xhr){$('#roleEditorError').textContent=error(xhr);});return;
    }
    var permissions=state.modules.map(function(m){var p={module_key:m.key};['can_view','can_add','can_edit','can_delete'].forEach(function(a){p[a]=Boolean(f.querySelector('[name="'+a+':'+m.key+'"]')&&f.querySelector('[name="'+a+':'+m.key+'"]').checked);});return p;});
    request('PUT','admin/roles/'+state.roleId+'/module-permissions',{permissions:permissions}).done(function(){closeDialog($('#roleDialog'));notify('Permissions saved.');state.perms[state.roleId]={};permissions.forEach(function(p){var k=p.module_key;delete p.module_key;state.perms[state.roleId][k]=p;});renderMatrix();}).fail(function(xhr){$('#roleEditorError').textContent=error(xhr);});
  },true);
  page.addEventListener('change',function(e){
    var target=e.target;
    if(target.id==='permissionRoleSelect'){state.selectedPermissionRoleId=Number(target.value);renderMatrix();}
    else if(target.matches('[data-permission-all]')){
      var action=target.dataset.permissionAll;
      Array.prototype.forEach.call($('#permissionMatrixPanel').querySelectorAll('[data-permission-action="'+action+'"]'),function(item){item.checked=target.checked;});
      syncPermissionColumnToggles();
    } else if(target.matches('[data-permission-action]')) syncPermissionColumnToggles();
  });  $('#userSearch').addEventListener('input',function(e){renderUsers(e.target.value);});
  document.querySelector('#backdrop').addEventListener('click',function(){closeDialog($('#userInviteModal'));closeDialog($('#roleDialog'));closeDialog($('#historyModal'));});
  window.addEventListener('keydown',function(e){if(e.key==='Escape'){closeDialog($('#userInviteModal'));closeDialog($('#roleDialog'));closeDialog($('#historyModal'));}});
  window.jQuery.when(loadUsers(),loadRoles()).fail(function(xhr){notify(error(xhr),true);});
})();


