(function (window, $) {
  'use strict';
  if (!window.apiCallUrl || !document.querySelector('#sidebar')) return;
  var pageModules = {dashboard:['dashboard'],analytics:['dashboard'],patients:['patients'],cardiologists:['specialists'],ecg:['ecg'],consultations:['consultations'],emergency:['emergency'],specialists:['specialists'],payments:['finance'],reports:['consultations'],notifications:['notifications'],support:['support'],facilities:['facilities'],fieldnetwork:['specialists'],users:['users'], 'access-control':['users'], 'module-master':['users'],infrastructure:['devices','facilities'],coremaster:['settings'],settings:['settings','audit']};
  $.ajax({url:window.apiCallUrl+'me/permissions',method:'GET',headers:{Authorization:'Bearer '+(window.apiToken||''),Accept:'application/json'}}).done(function(response){
    var permissions=(response.data&&response.data.permissions)||{};
    var modules=(response.data&&response.data.modules)||[];
    function enabled(value){return value===true||value===1||value==='1';}
    var nav=document.querySelector('#nav');
    var seenPages=Object.create(null);
    var navigation=modules.filter(function(module){if(!enabled(module.is_navigation)||!enabled(module.is_active)||!module.page_key||!enabled(permissions[module.key]&&permissions[module.key].can_view)||seenPages[module.page_key])return false;seenPages[module.page_key]=true;return true;});
    if(nav&&navigation.length){
      nav.replaceChildren();
      var groups={};
      navigation.forEach(function(module){(groups[module.nav_group||'MODULES']||(groups[module.nav_group||'MODULES']=[])).push(module);});
      Object.keys(groups).forEach(function(group){var label=document.createElement('span');label.className='nav-label';label.textContent=group;nav.appendChild(label);groups[group].forEach(function(module){var link=document.createElement('a');link.className='nav-item';link.dataset.page=module.page_key;link.href=(window.siteUrl||'')+module.page_key;var icon=document.createElement('span');icon.dataset.icon=module.icon_name||'grid';link.appendChild(icon);link.appendChild(document.createTextNode(module.display_name));if(module.page_key===nav.dataset.activePage)link.classList.add('active');nav.appendChild(link);});});
      if(window.hydrate)window.hydrate(nav);
    }
    function applyActions(root){
      (root||document).querySelectorAll('[data-module-action]').forEach(function(element){
        var parts=element.dataset.moduleAction.split(':');
        var allowed=Boolean(enabled(permissions[parts[0]]&&permissions[parts[0]]['can_'+parts[1]]));element.hidden=!allowed;element.style.display=allowed?'':'none';
      });
    }
    function apply(){
      document.querySelectorAll('.nav-item[data-page]').forEach(function(item){
        var keys=pageModules[item.dataset.page];
        if(keys){item.hidden=!keys.some(function(key){return enabled(permissions[key]&&permissions[key].can_view);});item.style.display=item.hidden?'none':'';}
      });
      applyActions(document);
    }
    apply();
    new MutationObserver(function(records){
      records.forEach(function(record){record.addedNodes.forEach(function(node){if(node.nodeType===1){applyActions(node);if(node.matches('[data-module-action]')){var parts=node.dataset.moduleAction.split(':');if(!(enabled(permissions[parts[0]]&&permissions[parts[0]]['can_'+parts[1]])))node.hidden=true;}}});});
    }).observe(document.body,{childList:true,subtree:true});
  });
})(window,window.jQuery);
