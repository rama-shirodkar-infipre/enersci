(function () {
  'use strict';
  var host = document.getElementById('moduleManagementPanel');
  var modal = document.getElementById('moduleCreateModal');
  var form = document.getElementById('moduleCreateForm');
  if (!host || !modal || !form) return;
  var moduleRows = [];
  var editingKey = null;
  var sidebarIconKeys = ['grid','chart','users','stethoscope','activity','video','wallet','file','bell','support','device','settings'];
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]; }); }
  function request(method, url, data) {
    return window.jQuery.ajax({url:window.apiCallUrl + url,method:method,headers:{Authorization:'Bearer ' + (window.apiToken || ''),Accept:'application/json'},...(data?{contentType:'application/json',data:JSON.stringify(data)}:{})});
  }
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.getElementById('backdrop').classList.remove('show'); editingKey=null; }
  function openModal(module) {
    form.reset(); document.getElementById('moduleCreateError').textContent=''; editingKey=module?module.key:null;
    var keyInput=form.elements.key;
    document.getElementById('moduleModalTitle').textContent=module?'Edit sidebar module':'Add sidebar module';
    document.getElementById('moduleSubmitButton').textContent=module?'Save changes':'Add module';
    keyInput.readOnly=Boolean(module); keyInput.value=module?module.key:'';
    form.elements.display_name.value=module?module.display_name:'';
    form.elements.page_key.value=module?module.page_key||'':'';
    form.elements.nav_group.value=module?module.nav_group||'':'';
    form.elements.icon_name.value=module?module.icon_name||'grid':'grid';
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.getElementById('backdrop').classList.add('show');
    (module?form.elements.display_name:keyInput).focus();
  }
  function render(rows) {
    moduleRows=rows;
    host.innerHTML='<div class="permission-access module-master-content"><div class="permission-access-head"><div><span class="eyebrow">MODULE MASTER</span><h3>Sidebar modules</h3><p>New module permissions start denied. Grant role access on the Access Control page.</p></div></div><div class="table-scroll"><table class="module-master-table"><thead><tr><th>Module</th><th>Key</th><th>Menu route</th><th>Group</th><th>Status</th><th>Action</th></tr></thead><tbody>' + rows.map(function(module){var active=module.is_active==1||module.is_active===true;return '<tr><td><strong>'+esc(module.display_name)+'</strong></td><td><code>'+esc(module.key)+'</code></td><td>'+esc(module.page_key||'-')+'</td><td>'+esc(module.nav_group||'-')+'</td><td><span class="module-status '+(active?'active':'inactive')+'">'+(active?'Active':'Inactive')+'</span></td><td class="module-row-actions"><button type="button" class="row-action" data-edit-module="'+esc(module.key)+'">Edit</button><button type="button" class="row-action" data-module-key="'+esc(module.key)+'" data-active="'+(active?'1':'0')+'">'+(active?'Deactivate':'Activate')+'</button></td></tr>';}).join('')+'</tbody></table></div></div>';
  }
  function load() { request('GET','admin/modules').done(function(response){render(response.data||[]);}).fail(function(xhr){host.innerHTML='<div class="permission-access"><p>'+esc(xhr.responseJSON&&xhr.responseJSON.message||'Could not load modules.')+'</p></div>';}); }
  document.getElementById('openModuleModal').addEventListener('click',function(){openModal(null);});
  document.getElementById('closeModuleModal').addEventListener('click',closeModal);
  document.getElementById('cancelModuleModal').addEventListener('click',closeModal);
  modal.addEventListener('click',function(event){if(event.target===modal)closeModal();});
  document.getElementById('backdrop').addEventListener('click',closeModal);
  window.addEventListener('keydown',function(event){if(event.key==='Escape'&&modal.classList.contains('open'))closeModal();});
  form.elements.icon_name.addEventListener('input',function(){this.setCustomValidity('');});
  form.addEventListener('submit',function(event){
    event.preventDefault();
    var page=form.elements.page_key.value.trim();
    var iconName=form.elements.icon_name.value.trim().toLowerCase();
    form.elements.icon_name.value=iconName;
    if(iconName&&!sidebarIconKeys.includes(iconName)){
      form.elements.icon_name.setCustomValidity('Enter one of the supported icon keys listed below the field.');
      form.elements.icon_name.reportValidity();
      return;
    }
    var submit=document.getElementById('moduleSubmitButton');
    var payload={display_name:form.elements.display_name.value.trim(),page_key:page||null,nav_group:form.elements.nav_group.value||null,icon_name:iconName||null,is_navigation:Boolean(page)};
    if(!editingKey)payload.key=form.elements.key.value.trim();
    submit.disabled=true; document.getElementById('moduleCreateError').textContent='';
    request(editingKey?'PATCH':'POST',editingKey?'admin/modules/'+encodeURIComponent(editingKey):'admin/modules',payload)
      .done(function(){var wasEditing=Boolean(editingKey);closeModal();load();if(window.showToast)window.showToast('Module Master',wasEditing?'Module updated.':'Module added.');})
      .fail(function(xhr){var body=xhr.responseJSON||{};var first=body.errors&&Object.keys(body.errors)[0];document.getElementById('moduleCreateError').textContent=first?body.errors[first][0]:(body.message||'Could not save module.');})
      .always(function(){submit.disabled=false;});
  });
  host.addEventListener('click',function(event){
    var editButton=event.target.closest('[data-edit-module]');
    if(editButton){var module=moduleRows.find(function(row){return row.key===editButton.dataset.editModule;});if(module)openModal(module);return;}
    var button=event.target.closest('[data-module-key]');if(!button)return;
    button.disabled=true;request('PATCH','admin/modules/'+encodeURIComponent(button.dataset.moduleKey),{is_active:button.dataset.active!=='1'}).done(load).fail(function(xhr){alert(xhr.responseJSON&&xhr.responseJSON.message||'Could not update module.');}).always(function(){button.disabled=false;});
  });
  load();
})();
