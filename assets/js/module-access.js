(function (window, $) {
  'use strict';
  var nav = document.querySelector('#nav');
  if (!window.apiCallUrl || !nav || !window.jQuery) return;

  var actions = ['view', 'add', 'edit', 'delete'];
  function enabled(value) { return value === true || value === 1 || value === '1'; }
  function permissionFor(permissions, key, action) {
    return enabled(permissions[key] && permissions[key]['can_' + action]);
  }
  function hideAction(element) {
    element.hidden = true;
    element.style.display = 'none';
    if ('disabled' in element) element.disabled = true;
  }
  function showAction(element) {
    element.hidden = false;
    element.style.display = '';
    if ('disabled' in element) element.disabled = false;
  }
  function applyActions(root, permissions) {
    (root || document).querySelectorAll('[data-module-action]').forEach(function (element) {
      var parts = element.dataset.moduleAction.split(':');
      if (parts.length !== 2 || actions.indexOf(parts[1]) < 0 || !permissionFor(permissions, parts[0], parts[1])) hideAction(element);
      else showAction(element);
    });
  }
  function makeNavigation(modules, permissions) {
    var visible = modules.filter(function (module) {
      return enabled(module.is_active) && enabled(module.is_navigation) && module.page_key && permissionFor(permissions, module.key, 'view');
    });
    var seen = Object.create(null);
    visible = visible.filter(function (module) {
      if (seen[module.page_key]) return false;
      seen[module.page_key] = true;
      return true;
    });
    nav.replaceChildren();
    if (!visible.length) {
      var empty = document.createElement('span');
      empty.className = 'nav-label';
      empty.textContent = 'No modules assigned';
      nav.appendChild(empty);
      return visible;
    }
    var groups = [];
    visible.forEach(function (module) {
      var name = module.nav_group || 'MODULES';
      var group = groups.find(function (item) { return item.name === name; });
      if (!group) { group = {name: name, modules: []}; groups.push(group); }
      group.modules.push(module);
    });
    groups.forEach(function (group) {
      var label = document.createElement('span');
      label.className = 'nav-label';
      label.textContent = group.name;
      nav.appendChild(label);
      group.modules.forEach(function (module) {
        var link = document.createElement('a');
        link.className = 'nav-item';
        link.dataset.page = module.page_key;
        link.href = (window.siteUrl || '/') + encodeURIComponent(module.page_key);
        link.setAttribute('aria-current', module.page_key === nav.dataset.activePage ? 'page' : 'false');
        if (module.page_key === nav.dataset.activePage) link.classList.add('active');
        var icon = document.createElement('span');
        icon.dataset.icon = module.icon_name || 'grid';
        link.appendChild(icon);
        link.appendChild(document.createTextNode(module.display_name));
        nav.appendChild(link);
      });
    });
    if (typeof window.hydrate === 'function') window.hydrate(nav);
    return visible;
  }

  nav.setAttribute('aria-busy', 'true');
  nav.replaceChildren();
  var loading = document.createElement('span');
  loading.className = 'nav-label';
  loading.textContent = 'Loading your modules…';
  nav.appendChild(loading);
  document.querySelectorAll('[data-module-action]').forEach(hideAction);

  $.ajax({
    url: window.apiCallUrl + 'me/permissions',
    method: 'GET',
    headers: {Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/json'}
  }).done(function (response) {
    var data = response.data || {};
    var permissions = data.permissions || {};
    var visible = makeNavigation(data.modules || [], permissions);
    applyActions(document, permissions);
    var activePage = nav.dataset.activePage;
    var activeModule = visible.find(function (module) { return module.page_key === activePage; });
    var isAdmin = (data.roles || []).some(function (role) { return role.code === 'admin' || role.code === 'super_admin'; });
    var canRecoverPermissions = isAdmin && (activePage === 'access-control' || activePage === 'module-master');
    if (!activeModule && visible.length && !canRecoverPermissions) window.location.replace((window.siteUrl || '/') + encodeURIComponent(visible[0].page_key));
    nav.setAttribute('aria-busy', 'false');
    if (typeof window.hydrate === 'function') window.hydrate(document.querySelector('.side-profile'));
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) applyActions(node, permissions);
        });
      });
    }).observe(document.body, {childList: true, subtree: true});
  }).fail(function (xhr) {
    nav.replaceChildren();
    var error = document.createElement('span');
    error.className = 'nav-label';
    error.textContent = xhr.status === 401 ? 'Session expired' : 'Could not load modules';
    nav.appendChild(error);
    nav.setAttribute('aria-busy', 'false');
    if (xhr.status === 401) window.location.replace((window.siteUrl || '/') + 'logout.php');
  });
})(window, window.jQuery);
