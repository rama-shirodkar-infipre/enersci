(function () {
  'use strict';

  var selector = document.querySelector('#platformLanguageSelector');
  if (!selector || !window.jQuery || !window.apiCallUrl) return;

  var storageKey = 'enersciPlatformLocale';
  var sourceText = new WeakMap();
  var renderedText = new WeakMap();
  var sourceAttributes = new WeakMap();
  var translations = {};
  var activeLocale = localStorage.getItem(storageKey) || '';
  var observerQueued = false;
  var discoveryKey = 'enersciTranslationSources';
  var discovered = [];
  try { discovered = JSON.parse(localStorage.getItem(discoveryKey) || '[]'); } catch (ignore) { discovered = []; }

  window.jQuery.ajaxPrefilter(function (options, originalOptions, xhr) {
    if (String(options.url || '').indexOf(window.apiCallUrl) !== 0) return;
    xhr.setRequestHeader('X-Locale', activeLocale || localStorage.getItem(storageKey) || 'en');
  });

  function request(path, method, data) {
    var headers = { Accept: 'application/json', 'X-Locale': activeLocale || localStorage.getItem(storageKey) || 'en' };
    if (window.apiToken) headers.Authorization = 'Bearer ' + window.apiToken;
    return window.jQuery.ajax({
      url: window.apiCallUrl + path,
      method: method || 'GET',
      data: data ? JSON.stringify(data) : undefined,
      contentType: data ? 'application/json' : undefined,
      dataType: 'json',
      headers: headers
    });
  }

  function rememberAndTranslate(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest('script,style,noscript,[data-no-i18n],.language-control')) continue;
      if (!sourceText.has(node) || (node.nodeValue !== renderedText.get(node) && node.nodeValue !== sourceText.get(node))) sourceText.set(node, node.nodeValue);
      var original = sourceText.get(node);
      var trimmed = original.trim();
      if (!trimmed) continue;
      rememberInterfaceSource(trimmed, parent);
      var translated = translations[trimmed];
      var output = translated ? original.replace(trimmed, translated) : original;
      renderedText.set(node, output);
      if (node.nodeValue !== output) node.nodeValue = output;
    }
    if (root.nodeType === 1 && root.matches('[placeholder],[aria-label],[title]')) translateAttributes(root);
    root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(translateAttributes);
  }

  function translateAttributes(element) {
    if (element.closest('[data-no-i18n]')) return;
    var saved = sourceAttributes.get(element) || {};
    ['placeholder', 'aria-label', 'title', 'alt', 'data-bs-title', 'data-original-title'].forEach(function (name) {
      if (!element.hasAttribute(name)) return;
      var current = element.getAttribute(name);
      if (saved[name] === undefined || (current !== saved['rendered_' + name] && current !== saved[name])) saved[name] = current;
      rememberInterfaceSource(saved[name], element);
      var translated = translations[saved[name]] || saved[name];
      saved['rendered_' + name] = translated;
      if (current !== translated) element.setAttribute(name, translated);
    });
    if (element.matches('input[type="button"],input[type="submit"],input[type="reset"]')) {
      if (saved.value === undefined) saved.value = element.value;
      rememberInterfaceSource(saved.value, element);
      element.value = translations[saved.value] || saved.value;
    }
    sourceAttributes.set(element, saved);
  }

  function interfaceModule(element) {
    if (element.closest('.nav-item,.nav-label,[data-global-navigation]')) return 'common_navigation';
    var activePage = document.querySelector('.page.active[id^="page-"]');
    if (activePage) return activePage.id.slice(5).replace(/[^A-Za-z0-9_.-]/g, '_').toLowerCase() || 'common';
    var part = location.pathname.split('/').filter(Boolean).pop() || 'common';
    return part.replace(/[^A-Za-z0-9_.-]/g, '_').toLowerCase().slice(0, 55) || 'common';
  }

  function rememberInterfaceSource(value, element) {
    if (!value || !element || element.closest('[data-no-i18n],script,style,noscript,tbody')) return;
    var eligible = element.closest('label,.form-label,.control-label,.field-label,button,.filter-btn,th,option,h1,h2,h3,h4,h5,h6,legend,.nav-item,.nav-label,[role="tab"],.tab-btn,.page-head p,.panel-title p,.modal-head,.modal-title');
    var isFieldAttribute = element.matches('[placeholder],[aria-label],[title],[alt],[data-bs-title],[data-original-title],input[type="button"],input[type="submit"],input[type="reset"]');
    if (!eligible && !isFieldAttribute) return;
    var text = String(value).trim();
    if (text.length < 2 || text.length > 500 || /^([0-9.,%+-]+)$/.test(text)) return;
    var module = interfaceModule(element);
    var identity = module + '|' + text;
    if (discovered.some(function (item) { return item.id === identity; })) return;
    discovered.push({ id: identity, module: module, source: text });
    if (discovered.length > 5000) discovered = discovered.slice(-5000);
    try { localStorage.setItem(discoveryKey, JSON.stringify(discovered)); } catch (ignore) { /* discovery is a convenience; UI translation still works */ }
  }

  function loadCatalogue(code) {
    activeLocale = code;
    return request('translations/' + encodeURIComponent(code)).done(function (response) {
      var data = response && response.data ? response.data : {};
      translations = data.strings || {};
      activeLocale = data.locale && data.locale.code ? data.locale.code : code;
      localStorage.setItem(storageKey, activeLocale);
      document.documentElement.lang = activeLocale;
      rememberAndTranslate(document.body);
      selector.value = activeLocale;
      document.dispatchEvent(new CustomEvent('enersci:language-changed', { detail: { locale: data.locale, translations: data.translations || {} } }));
    });
  }

  function persistPreference(code) {
    if (!window.apiToken) return;
    request('me/locale', 'PATCH', { locale_code: code }).fail(function (xhr) {
      if (window.showToast) window.showToast('Language preference', xhr.responseJSON?.message || 'Your language changed for this device but could not be saved to your account.');
    });
  }

  request('locales').done(function (response) {
    var locales = response && Array.isArray(response.data) ? response.data : [];
    if (!locales.length) return;
    selector.innerHTML = locales.map(function (locale) {
      var label = String(locale.code || '').toUpperCase() + ' · ' + (locale.name || locale.code);
      return '<option value="' + String(locale.code).replace(/[&<>"']/g, '') + '">' + label.replace(/[&<>"']/g, '') + '</option>';
    }).join('');
    var configuredDefault = response.default_locale_code || 'en';
    function choose(savedCode) {
      var chosen = locales.some(function (locale) { return locale.code === savedCode; }) ? savedCode : configuredDefault;
      if (!locales.some(function (locale) { return locale.code === chosen; })) chosen = locales[0].code;
      selector.value = chosen;
      loadCatalogue(chosen);
    }
    if (window.apiToken) {
      request('me').done(function (profile) {
        choose(profile?.data?.preferred_locale_code || activeLocale || configuredDefault);
      }).fail(function () { choose(activeLocale || configuredDefault); });
    } else {
      choose(activeLocale || configuredDefault);
    }
  });

  selector.addEventListener('change', function () {
    var selected = selector.value;
    selector.disabled = true;
    loadCatalogue(selected).done(function () { persistPreference(selected); }).fail(function (xhr) {
      if (window.showToast) window.showToast('Language', xhr.responseJSON?.message || 'The selected language catalogue could not be loaded.');
      selector.value = activeLocale;
    }).always(function () { selector.disabled = false; });
  });

  new MutationObserver(function (records) {
    if (observerQueued) return;
    observerQueued = true;
    window.queueMicrotask(function () {
      observerQueued = false;
      records.forEach(function (record) {
        if (record.type === 'attributes') {
          translateAttributes(record.target);
          return;
        }
        if (record.type === 'characterData') {
          rememberAndTranslate(record.target.parentElement);
          return;
        }
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) rememberAndTranslate(node);
          else if (node.nodeType === 3 && node.parentElement) rememberAndTranslate(node.parentElement);
        });
      });
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title', 'alt', 'data-bs-title', 'data-original-title'] });
})();
