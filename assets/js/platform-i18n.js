(function () {
  'use strict';

  var selector = document.querySelector('#platformLanguageSelector');
  if (!selector || !window.jQuery || !window.apiCallUrl) return;

  var storageKey = 'enersciPlatformLocale';
  var sourceText = new WeakMap();
  var sourceAttributes = new WeakMap();
  var translations = {};
  var activeLocale = localStorage.getItem(storageKey) || '';
  var observerQueued = false;

  function request(path) {
    return window.jQuery.ajax({
      url: window.apiCallUrl + path,
      method: 'GET',
      dataType: 'json',
      headers: { Accept: 'application/json' }
    });
  }

  function rememberAndTranslate(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest('script,style,noscript,[data-no-i18n],.language-control')) continue;
      if (!sourceText.has(node)) sourceText.set(node, node.nodeValue);
      var original = sourceText.get(node);
      var trimmed = original.trim();
      if (!trimmed) continue;
      var translated = translations[trimmed];
      node.nodeValue = translated ? original.replace(trimmed, translated) : original;
    }

    if (root.nodeType === 1 && root.matches('[placeholder],[aria-label],[title]')) translateAttributes(root);
    root.querySelectorAll?.('[placeholder],[aria-label],[title]').forEach(translateAttributes);
  }

  function translateAttributes(element) {
    var saved = sourceAttributes.get(element) || {};
    ['placeholder', 'aria-label', 'title'].forEach(function (name) {
      if (!element.hasAttribute(name)) return;
      if (saved[name] === undefined) saved[name] = element.getAttribute(name);
      var original = saved[name];
      element.setAttribute(name, translations[original] || original);
    });
    if (element.matches('input[type="button"],input[type="submit"]')) {
      if (saved.value === undefined) saved.value = element.value;
      element.value = translations[saved.value] || saved.value;
    }
    sourceAttributes.set(element, saved);
  }

  function loadCatalogue(code) {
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

  request('locales').done(function (response) {
    var locales = response && Array.isArray(response.data) ? response.data : [];
    if (!locales.length) return;
    selector.innerHTML = locales.map(function (locale) {
      var label = String(locale.code || '').toUpperCase() + ' · ' + (locale.name || locale.code);
      return '<option value="' + String(locale.code).replace(/[&<>"']/g, '') + '">' + label.replace(/[&<>"']/g, '') + '</option>';
    }).join('');
    var configuredDefault = response.default_locale_code || locales[0].code;
    var chosen = locales.some(function (locale) { return locale.code === activeLocale; }) ? activeLocale : configuredDefault;
    if (!locales.some(function (locale) { return locale.code === chosen; })) chosen = locales[0].code;
    selector.value = chosen;
    loadCatalogue(chosen);
  });

  selector.addEventListener('change', function () {
    selector.disabled = true;
    loadCatalogue(selector.value).fail(function (xhr) {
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
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) rememberAndTranslate(node);
          else if (node.nodeType === 3 && node.parentElement) rememberAndTranslate(node.parentElement);
        });
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
})();
