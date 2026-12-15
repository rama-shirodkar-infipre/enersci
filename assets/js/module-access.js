(function (window) {
  'use strict';
  var permissionsData = window.modulePermissionData || null;
  var permissions = permissionsData && permissionsData.permissions ? permissionsData.permissions : {};
  var actions = ['view', 'add', 'edit', 'delete'];

  function enabled(value) { return value === true || value === 1 || value === '1'; }
  function permissionFor(key, action) {
    return enabled(permissions[key] && permissions[key]['can_' + action]);
  }
  function applyActions(root) {
    (root || document).querySelectorAll('[data-module-action]').forEach(function (element) {
      var parts = element.dataset.moduleAction.split(':');
      var allowed = parts.length === 2 && actions.indexOf(parts[1]) >= 0 && permissionFor(parts[0], parts[1]);
      element.hidden = !allowed;
      element.style.display = allowed ? '' : 'none';
      if ('disabled' in element) element.disabled = !allowed;
    });
  }

  applyActions(document);
  var nav = document.querySelector('#nav');
  if (nav) nav.setAttribute('aria-busy', 'false');
  if (typeof window.hydrate === 'function') {
    window.hydrate(document.querySelector('#nav'));
    window.hydrate(document.querySelector('.side-profile'));
  }
  if (document.body && window.MutationObserver) {
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) applyActions(node);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
})(window);
