(function () {
  'use strict';
  var host = document.getElementById('permissionMatrixPanel');
  if (!host) return;

  var roles = [], modules = [], selected = 0, permissions = {};
  var actions = [['can_view', 'View'], ['can_add', 'Add'], ['can_edit', 'Edit'], ['can_delete', 'Delete']];
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }
  function request(method, url, data) {
    return window.jQuery.ajax({
      url: window.apiCallUrl + url,
      method: method,
      headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/json' },
      ...(data ? { contentType: 'application/json', data: JSON.stringify(data) } : {})
    });
  }
  function syncBulkChecks() {
    var allItems = Array.prototype.slice.call(host.querySelectorAll('[data-permission-action]'));
    function sync(checkbox, items) {
      var checked = items.filter(function (item) { return item.checked; }).length;
      checkbox.checked = items.length > 0 && checked === items.length;
      checkbox.indeterminate = checked > 0 && checked < items.length;
    }
    var selectAll = host.querySelector('[data-select-all]');
    if (selectAll) sync(selectAll, allItems);
    Array.prototype.forEach.call(host.querySelectorAll('[data-select-column]'), function (checkbox) {
      sync(checkbox, Array.prototype.slice.call(host.querySelectorAll('[data-permission-action="' + checkbox.dataset.selectColumn + '"]')));
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-select-row]'), function (checkbox) {
      sync(checkbox, Array.prototype.slice.call(host.querySelectorAll('[data-module-row="' + checkbox.dataset.selectRow + '"]')));
    });
  }
  function render() {
    var role = roles.find(function (item) { return Number(item.id) === Number(selected); });
    if (!role) {
      host.innerHTML = '<div class="permission-access"><h3>Access Control</h3><p>No roles are available.</p></div>';
      return;
    }
    var flags = permissions[role.id] || {};
    var rows = modules.map(function (module) {
      var moduleFlags = flags[module.key] || {};
      return '<tr><td class="permission-row-select"><input type="checkbox" data-select-row="' + esc(module.key) + '" aria-label="Select all permissions for ' + esc(module.display_name) + '"></td>' +
        '<td class="module-name">' + esc(module.display_name) + '</td>' +
        actions.map(function (action) {
          return '<td><input type="checkbox" aria-label="' + esc(module.display_name) + ' ' + action[1] + '" data-module-row="' + esc(module.key) + '" data-key="' + esc(module.key) + '" data-action="' + action[0] + '" data-permission-action="' + action[0] + '" ' + (moduleFlags[action[0]] ? 'checked' : '') + '></td>';
        }).join('') + '</tr>';
    }).join('');

    host.innerHTML = '<div class="permission-access"><div class="permission-access-head"><div><span class="eyebrow">ROLE PERMISSIONS</span><h3>Permission matrix</h3><p>Select permissions by module row or by action column.</p></div><label class="permission-role-select">Select Role<select id="permissionRoleSelect">' +
      roles.map(function (item) { return '<option value="' + item.id + '" ' + (Number(item.id) === Number(role.id) ? 'selected' : '') + '>' + esc(item.name) + '</option>'; }).join('') +
      '</select></label></div><div class="permission-table-wrap"><table class="permission-matrix access-control-matrix"><thead><tr><th class="permission-row-select"><label class="bulk-select-label"><input type="checkbox" data-select-all aria-label="Select all permissions">All</label></th><th>Module</th>' +
      actions.map(function (action) { return '<th><label class="bulk-select-label"><input type="checkbox" data-select-column="' + action[0] + '" aria-label="Select all ' + action[1] + ' permissions">' + action[1] + '</label></th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div><div class="permission-access-foot"><span>Unselected permissions are denied.</span><button type="button" class="primary-small" id="saveAccessPermissions">Save permissions</button></div></div>';

    var roleSelect = window.jQuery('#permissionRoleSelect');
    if (window.jQuery.fn.select2) roleSelect.select2({ placeholder: 'Search roles', minimumResultsForSearch: 0, width: '260px', dropdownParent: window.jQuery(document.body) });
    syncBulkChecks();
  }
  window.jQuery(host).on('change select2:select', '#permissionRoleSelect', function () {
    var nextRole = Number(this.value);
    if (nextRole === selected) return;
    selected = nextRole;
    render();
  });
  host.addEventListener('change', function (event) {
    var target = event.target;
    if (target.matches('[data-select-all]')) {
      Array.prototype.forEach.call(host.querySelectorAll('[data-permission-action]'), function (input) { input.checked = target.checked; });
    } else if (target.matches('[data-select-column]')) {
      Array.prototype.forEach.call(host.querySelectorAll('[data-permission-action="' + target.dataset.selectColumn + '"]'), function (input) { input.checked = target.checked; });
    } else if (target.matches('[data-select-row]')) {
      Array.prototype.forEach.call(host.querySelectorAll('[data-module-row="' + target.dataset.selectRow + '"]'), function (input) { input.checked = target.checked; });
    }
    syncBulkChecks();
  });
  host.addEventListener('click', function (event) {
    if (event.target.id !== 'saveAccessPermissions') return;
    var roleId = Number(selected);
    var payload = modules.map(function (module) {
      var item = { module_key: module.key };
      actions.forEach(function (action) {
        var input = host.querySelector('[data-key="' + module.key + '"][data-action="' + action[0] + '"]');
        item[action[0]] = Boolean(input && input.checked);
      });
      return item;
    });
    event.target.disabled = true;
    request('PUT', 'admin/roles/' + roleId + '/module-permissions', { permissions: payload })
      .done(function () {
        permissions[roleId] = {};
        payload.forEach(function (item) { var key = item.module_key; delete item.module_key; permissions[roleId][key] = item; });
        render();
        if (window.showToast) window.showToast('Access Control', 'Permissions saved.');
      })
      .fail(function (xhr) { alert(xhr.responseJSON && xhr.responseJSON.message || 'Could not save permissions.'); })
      .always(function () { event.target.disabled = false; });
  });
  window.jQuery.when(request('GET', 'admin/roles'), request('GET', 'admin/modules'))
    .done(function (roleResponse, moduleResponse) {
      roles = roleResponse[0].data || [];
      modules = (moduleResponse[0].data || []).filter(function (module) { return module.is_active == 1 || module.is_active === true; });
      selected = roles.length ? Number(roles[0].id) : 0;
      window.jQuery.when.apply(window.jQuery, roles.map(function (role) {
        return request('GET', 'admin/roles/' + role.id + '/module-permissions').done(function (response) {
          permissions[role.id] = {};
          (response.data.modules || []).forEach(function (module) { permissions[role.id][module.key] = module.permissions; });
        });
      })).always(render);
    })
    .fail(function (xhr) {
      host.innerHTML = '<div class="permission-access"><p>' + esc(xhr.responseJSON && xhr.responseJSON.message || 'Could not load role permissions.') + '</p></div>';
    });
})();
