(function () {
  'use strict';
  var page = document.querySelector('#page-settings');
  if (!page) return;

  var $ = function (selector) { return page.querySelector(selector); };
  var $$ = function (selector) { return Array.prototype.slice.call(page.querySelectorAll(selector)); };
  var safe = function (value) { return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };
  var state = { audit: [], integrations: [], policies: [], locales: [], coverage: [], translationEntries: [], translationLocale: null, translationRows: [], translationByLocale: {}, moduleCatalog: [], platformConfiguration: null, enforcement: null, modalSave: null, modalTest: null, modalSubmitLabel: 'Save' };
  var actionModal = document.querySelector('#settingsActionModal');
  var actionForm = document.querySelector('#settingsActionForm');
  var actionTitle = document.querySelector('#settingsActionTitle');
  var actionBody = document.querySelector('#settingsActionBody');
  var actionFoot = document.querySelector('#settingsActionFoot');
  var backdrop = document.querySelector('#backdrop');

  function notify(title, message) {
    if (window.showToast) window.showToast(title, message);
    else window.alert(title + ': ' + message);
  }

  function apiRequest(method, path, data) {
    var options = {
      url: window.apiCallUrl + path,
      method: method,
      dataType: 'json',
      headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/json' }
    };
    if (data !== undefined && data !== null) {
      if (method === 'GET') options.data = data;
      else {
        options.contentType = 'application/json';
        options.data = JSON.stringify(data);
      }
    }
    return window.jQuery.ajax(options);
  }

  function errorMessage(xhr) {
    var response = xhr && xhr.responseJSON;
    if (response && response.errors) {
      var first = Object.keys(response.errors)[0];
      if (first && response.errors[first][0]) return response.errors[first][0];
    }
    return response && response.message ? response.message : 'The request could not be completed.';
  }

  function responseRows(response) {
    if (response && response.data && Array.isArray(response.data.data)) return { rows: response.data.data, page: response.data.current_page, last: response.data.last_page };
    if (response && Array.isArray(response.data)) return { rows: response.data, page: response.current_page, last: response.last_page };
    return { rows: [], page: 1, last: 1 };
  }

  function loadPages(path, params, done, failed, pageNumber, rows) {
    pageNumber = pageNumber || 1;
    rows = rows || [];
    var request = Object.assign({}, params || {}, { page: pageNumber, per_page: 100 });
    apiRequest('GET', path, request).done(function (response) {
      var result = responseRows(response);
      rows = rows.concat(result.rows);
      if (Number(result.page || pageNumber) < Number(result.last || pageNumber)) loadPages(path, params, done, failed, Number(result.page || pageNumber) + 1, rows);
      else done(rows);
    }).fail(failed);
  }

  function openModal(title, body, submitLabel, save, test) {
    if (!actionModal) return;
    actionTitle.textContent = title;
    actionBody.innerHTML = body;
    state.modalSave = save || null;
    state.modalTest = test || null;
    var testButton = actionFoot.querySelector('[data-modal-test]');
    if (testButton) testButton.remove();
    var publishButton = actionFoot.querySelector('[data-modal-publish]');
    if (publishButton) publishButton.remove();
    if (test) actionFoot.insertAdjacentHTML('afterbegin', '<button type="button" class="secondary-btn" data-modal-test>Test connection</button>');
    document.querySelector('#submitSettingsAction').textContent = submitLabel || 'Save';
    actionModal.classList.add('open');
    actionModal.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.classList.add('show');
    if (window.hydrate) window.hydrate(actionModal);
  }

  function closeModal() {
    if (!actionModal) return;
    actionModal.classList.remove('open');
    actionModal.setAttribute('aria-hidden', 'true');
    if (backdrop) backdrop.classList.remove('show');
    actionBody.innerHTML = '';
    state.modalSave = null;
    state.modalTest = null;
  }

  function dateLabel(value) {
    if (!value) return '—';
    var date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }

  function mapResourceType(value) {
    var type = String(value || '').toLowerCase().replace(/[ _-]+/g, ' ').trim();
    var types = { patient: 'Patient', clinician: 'Cardiologist', cardiologist: 'Cardiologist', consultation: 'Consultation', ecg: 'ECG', 'ecg recording': 'ECG', payment: 'Payment', 'clinical report': 'Clinical report', report: 'Clinical report', communication: 'Communication', notification: 'Communication', 'support ticket': 'Support ticket', user: 'User', device: 'Device', facility: 'Facility' };
    return types[type] || (type ? type.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }) : '—');
  }

  function auditOutcome(event) {
    var details = event.details;
    if (typeof details === 'string') { try { details = JSON.parse(details); } catch (ignore) { details = {}; } }
    return (details && (details.outcome || details.result || details.state)) || 'Recorded';
  }

  function filteredAuditRows() {
    var query = ($('#auditSearch').value || '').toLowerCase().trim();
    var type = $('#auditTypeFilter').value;
    return state.audit.filter(function (event) {
      var matchesType = type === 'all' || mapResourceType(event.resource_type).toLowerCase() === type.toLowerCase();
      var searchValue = [event.actor_name, event.actor_email, event.actor_id, event.action, event.resource_type, event.resource_id, event.purpose, event.ip_address, event.trace_id, event.details].join(' ').toLowerCase();
      return matchesType && (!query || searchValue.indexOf(query) !== -1);
    });
  }

  function renderAudit() {
    var tbody = $('#auditRows');
    if (!state.audit.length) {
      tbody.innerHTML = '<tr><td colspan="8">No audit events were returned.</td></tr>';
      return;
    }
    var rows = filteredAuditRows();
    tbody.innerHTML = rows.length ? rows.map(function (event, index) {
      return '<tr><td>' + safe(dateLabel(event.created_at)) + '</td><td><strong>' + safe(event.actor_name || event.actor_email || ('User ' + (event.actor_id || '—'))) + '</strong><small class="table-sub">Event ' + safe(event.id || '—') + '</small></td><td>' + safe(event.actor_roles || event.actor_role || '—') + '</td><td><strong>' + safe(event.action || '—') + '</strong><small class="table-sub">' + safe(mapResourceType(event.resource_type)) + ' • ' + safe(event.purpose || '—') + '</small></td><td>' + safe(event.resource_id || '—') + '</td><td>' + safe(auditOutcome(event)) + '</td><td>' + safe(event.ip_address || '—') + '<small class="table-sub">' + safe(event.trace_id || '') + '</small></td><td><button type="button" class="history-btn" data-audit-index="' + index + '">Open</button></td></tr>';
    }).join('') : '<tr><td colspan="8">No audit events match these filters.</td></tr>';
  }

  function loadAudit() {
    $('#auditRows').innerHTML = '<tr><td colspan="8">Loading audit events...</td></tr>';
    loadPages('admin/audit-events', {}, function (rows) { state.audit = rows; renderAudit(); }, function (xhr) {
      $('#auditRows').innerHTML = '<tr><td colspan="8">' + safe(errorMessage(xhr)) + '</td></tr>';
    });
  }

  function csvCell(value) { return '"' + String(value === null || value === undefined ? '' : value).replace(/"/g, '""') + '"'; }

  function exportAudit() {
    var rows = filteredAuditRows();
    if (!rows.length) return notify('Audit log', 'There are no audit events to export for these filters.');
    var headings = ['Time', 'Actor', 'Role', 'Action', 'Record type', 'Record ID', 'Purpose', 'Result', 'Source IP', 'Trace ID'];
    var lines = [headings.map(csvCell).join(',')].concat(rows.map(function (event) {
      return [event.created_at, event.actor_name || event.actor_email || event.actor_id, event.actor_roles || event.actor_role, event.action, event.resource_type, event.resource_id, event.purpose, auditOutcome(event), event.ip_address, event.trace_id].map(csvCell).join(',');
    }));
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'enersci-audit-log.csv';
    document.body.appendChild(link);
    link.click();
    URL.revokeObjectURL(link.href);
    link.remove();
    notify('Audit log exported', rows.length + ' API audit event(s) were downloaded.');
  }

  function openAuditDetails(event) {
    var recordEvents = state.audit.filter(function (item) { return item.resource_type === event.resource_type && item.resource_id === event.resource_id; });
    openModal(mapResourceType(event.resource_type) + ' • ' + (event.resource_id || 'Audit history'), '<div class="table-scroll"><table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Purpose</th><th>Result</th><th>Source / trace</th></tr></thead><tbody>' + recordEvents.map(function (item) {
      return '<tr><td>' + safe(dateLabel(item.created_at)) + '</td><td>' + safe(item.actor_name || item.actor_email || item.actor_id || '—') + '<small class="table-sub">' + safe(item.actor_roles || '—') + '</small></td><td><strong>' + safe(item.action || '—') + '</strong></td><td>' + safe(item.purpose || '—') + '</td><td>' + safe(auditOutcome(item)) + '</td><td>' + safe(item.ip_address || '—') + '<small class="table-sub">' + safe(item.trace_id || '') + '</small></td></tr>';
    }).join('') + '</tbody></table></div><div class="form-grid"><label class="span-2">Selected event details<textarea readonly>' + safe(typeof event.details === 'string' ? event.details : JSON.stringify(event.details || {}, null, 2)) + '</textarea></label></div>', 'Close');
    document.querySelector('#submitSettingsAction').type = 'button';
  }

  function loadSettings() {
    apiRequest('GET', 'admin/platform-configuration').done(function (response) {
      state.platformConfiguration = response && response.data ? response.data : {};
      state.enforcement = response && response.enforcement ? response.enforcement : null;
      applySettings();
      if (state.locales.length) renderLocales(state.locales);
    }).fail(function (xhr) { notify('Settings', errorMessage(xhr)); });
  }

  function applySettings() {
    var configuration = state.platformConfiguration || {};
    var rules = configuration.consultation_rules || {};
    if (rules && typeof rules === 'object') $$('[data-settings-field]').forEach(function (field) { if (rules[field.dataset.settingsField] !== undefined) field.value = rules[field.dataset.settingsField]; });
    var availability = configuration.service_availability || {};
    if (availability && typeof availability === 'object') $$('[data-region-name]').forEach(function (field) { if (availability[field.dataset.regionName] !== undefined) field.checked = !!availability[field.dataset.regionName]; });
    var privacy = configuration.privacy_controls || {};
    if (privacy && typeof privacy === 'object') $$('[data-privacy-key]').forEach(function (field) { if (privacy[field.dataset.privacyKey] !== undefined) field.checked = !!privacy[field.dataset.privacyKey]; });
    renderEnforcementStatus();
  }

  function renderEnforcementStatus() {
    var config = state.platformConfiguration || {};
    var rules = state.enforcement || {};
    var consultationCard = $('[data-settings-panel="configuration"] .settings-grid article:first-child .panel-title p');
    var availabilityCard = $('[data-settings-panel="configuration"] .settings-grid article:nth-child(2) .panel-title p');
    var privacyCard = $('[data-settings-panel="consent"] .settings-grid article:nth-child(2) .panel-title p');
    var fees = rules.consultation_fees || {};
    if (consultationCard) consultationCard.textContent = 'Fee overrides ' + (fees.enforced ? 'active' : 'inactive') + ' • assignment timeout and report target are applied by the API.';
    if (availabilityCard) {
      var availability = config.service_availability || {};
      var disabledRegions = Object.keys(availability).filter(function (region) { return availability[region] === false; });
      availabilityCard.textContent = (rules.service_availability && rules.service_availability.enforced ? 'API enforced' : 'Not enforced') + (disabledRegions.length ? ' • unavailable: ' + disabledRegions.join(', ') : ' • all configured regions available');
    }
    if (privacyCard) {
      var privacy = config.privacy_controls || {};
      privacyCard.textContent = 'ECG consent ' + (privacy.require_consent_before_ecg ? 'on' : 'off') + ' • export masking ' + (privacy.mask_data_in_exports ? 'on' : 'off') + ' • session timeout ' + (privacy.session_timeout_enabled ? 'on' : 'off');
    }
  }

  function saveConfiguration() {
    var button = $('#savePlatformConfiguration');
    var rules = {};
    $$('[data-settings-field]').forEach(function (field) { rules[field.dataset.settingsField] = field.value; });
    var availability = {};
    $$('[data-region-name]').forEach(function (field) { availability[field.dataset.regionName] = field.checked; });
    var privacy = {};
    $$('[data-privacy-key]').forEach(function (field) { privacy[field.dataset.privacyKey] = field.checked; });
    button.disabled = true;
    var payload = { consultation_rules: rules, service_availability: availability, privacy_controls: privacy, default_locale_code: state.platformConfiguration && state.platformConfiguration.default_locale_code || null };
    apiRequest('PUT', 'admin/platform-configuration', payload)
      .done(function (response) {
        state.platformConfiguration = response && response.data ? response.data : payload;
        state.enforcement = response && response.enforcement ? response.enforcement : state.enforcement;
        applySettings();
        var feeStatus = response && response.enforcement && response.enforcement.consultation_fees;
        var message = 'Settings were saved and versioned by the API.';
        if (feeStatus && !feeStatus.enforced) message += ' Fee overrides are inactive until both fee currencies are enabled.';
        notify('Configuration saved', message);
        loadSettings();
      })
      .fail(function (xhr) { notify('Configuration not saved', errorMessage(xhr)); })
      .always(function () { button.disabled = false; });
  }

  function renderPolicies(rows) {
    state.policies = rows;
    var host = $('#policyList');
    if (!rows.length) { host.innerHTML = '<div><strong>No published policies</strong><span>Published consent documents will appear here.</span></div>'; return; }
    host.innerHTML = rows.map(function (policy, index) {
      return '<div><strong>' + safe(policy.type && policy.type.name || 'Policy') + '</strong><span>v' + safe(policy.version || '—') + ' • Effective ' + safe(dateLabel(policy.published_at)) + '</span><button type="button" class="link-btn" data-policy-index="' + index + '">View</button></div>';
    }).join('');
  }

  function loadPolicies() {
    $('#policyList').innerHTML = '<div><strong>Loading policies...</strong></div>';
    loadPages('admin/policies', { state: 'published' }, renderPolicies, function (xhr) { $('#policyList').innerHTML = '<div><strong>' + safe(errorMessage(xhr)) + '</strong></div>'; });
  }

  function renderIntegrations(rows) {
    state.integrations = rows;
    var host = $('#integrationGrid');
    if (!rows.length) { host.innerHTML = '<article class="panel padded"><p>No integration configurations are registered in the API.</p></article>'; return; }
    host.innerHTML = rows.map(function (item, index) {
      var title = String(item.provider_code || 'Integration').replace(/[_-]+/g, ' ').replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
      var test = item.latest_test ? item.latest_test.state + ' • ' + dateLabel(item.latest_test.tested_at) : 'Not tested';
      return '<article class="panel padded integration-card"><span class="metric-icon blue" data-icon="spark"></span><h3>' + safe(title) + '</h3><span class="pill ' + (item.is_enabled ? 'green-pill' : 'blue-pill') + '">' + safe(item.is_enabled ? 'Enabled' : 'Disabled') + '</span><p>' + safe(item.environment || 'Environment not set') + ' • ' + safe(test) + '</p><div class="row-actions"><button type="button" class="row-action" data-integration-index="' + index + '">Configure</button><button type="button" class="history-btn" data-integration-history="' + index + '">History</button></div></article>';
    }).join('');
    if (window.hydrate) window.hydrate(host);
  }

  function loadIntegrations() {
    $('#integrationGrid').innerHTML = '<article class="panel padded"><p>Loading integrations...</p></article>';
    loadPages('admin/integrations', {}, renderIntegrations, function (xhr) { $('#integrationGrid').innerHTML = '<article class="panel padded"><p>' + safe(errorMessage(xhr)) + '</p></article>'; });
  }

  function integrationForm(item) {
    var capabilities = item.capabilities;
    if (typeof capabilities === 'string') { try { capabilities = JSON.parse(capabilities); } catch (ignore) { capabilities = []; } }
    var retryPolicy = item.retry_policy;
    if (typeof retryPolicy === 'string') { try { retryPolicy = JSON.parse(retryPolicy); } catch (ignore) { retryPolicy = {}; } }
    var body = '<div class="form-grid">' +
      '<label>Provider code<input name="provider_code" required maxlength="60" value="' + safe(item.provider_code || '') + '"></label>' +
      '<label>Environment<select name="environment"><option value="sandbox" ' + (item.environment === 'sandbox' ? 'selected' : '') + '>Sandbox</option><option value="production" ' + (item.environment === 'production' ? 'selected' : '') + '>Production</option></select></label>' +
      '<label class="span-2">Endpoint URL<input name="endpoint_url" type="url" value="' + safe(item.endpoint_url || '') + '"></label>' +
      '<label>Timeout (seconds)<input name="timeout_seconds" type="number" min="1" max="600" value="' + safe(item.timeout_seconds || 20) + '"></label>' +
      '<label>Secret reference<input name="secret_reference" placeholder="Secret manager reference" value=""></label>' +
      '<label class="span-2">Capabilities (JSON)<textarea name="capabilities">' + safe(JSON.stringify(capabilities || [], null, 2)) + '</textarea></label>' +
      '<label class="span-2">Retry policy (JSON)<textarea name="retry_policy">' + safe(JSON.stringify(retryPolicy || {}, null, 2)) + '</textarea></label>' +
      '<label><span>Integration enabled</span><input name="is_enabled" type="checkbox" ' + (item.is_enabled ? 'checked' : '') + '></label></div>';
    openModal('Configure ' + (item.provider_code || 'integration'), body, 'Save configuration', function (form) {
      var data = { provider_code: form.elements.provider_code.value.trim(), environment: form.elements.environment.value, endpoint_url: form.elements.endpoint_url.value.trim() || null, timeout_seconds: Number(form.elements.timeout_seconds.value), is_enabled: form.elements.is_enabled.checked };
      var secret = form.elements.secret_reference.value.trim();
      if (secret) data.secret_reference = secret;
      try { data.capabilities = JSON.parse(form.elements.capabilities.value || '[]'); data.retry_policy = JSON.parse(form.elements.retry_policy.value || '{}'); }
      catch (error) { notify('Invalid configuration', 'Capabilities and retry policy must contain valid JSON.'); return; }
      var method = item.id ? 'PATCH' : 'POST';
      var path = 'admin/integrations' + (item.id ? '/' + encodeURIComponent(item.id) : '');
      apiRequest(method, path, data).done(function () { closeModal(); notify('Integration saved', 'The configuration was saved and audited by the API.'); loadIntegrations(); }).fail(function (xhr) { notify('Integration not saved', errorMessage(xhr)); });
    }, function () {
      if (!item.id) return notify('Test unavailable', 'Save this integration before testing it.');
      apiRequest('POST', 'admin/integrations/' + encodeURIComponent(item.id) + '/test', {}).done(function (response) {
        var result = response && response.data ? response.data : {};
        notify('Integration test: ' + (result.state || 'complete'), result.message || 'Test result received from the API.');
        loadIntegrations();
      }).fail(function (xhr) { notify('Integration test failed', errorMessage(xhr)); });
    });
    document.querySelector('#submitSettingsAction').type = 'submit';
  }

  function languageSummary(rows) {
    var cards = $$('.language-summary article strong');
    if (cards[0]) cards[0].textContent = String(rows.filter(function (row) { return row.is_active !== false; }).length);
    var defaultCode = state.platformConfiguration && state.platformConfiguration.default_locale_code;
    var primary = rows.filter(function (row) { return row.code === defaultCode; })[0] || rows.filter(function (row) { return row.code === 'en'; })[0];
    if (cards[1]) cards[1].textContent = primary ? (primary.name || primary.code) : '—';
    var coverage = state.coverage.filter(function (item) { return rows.some(function (locale) { return Number(locale.id) === Number(item.locale_id); }); });
    if (cards[2]) cards[2].textContent = coverage.length ? (coverage.reduce(function (total, item) { return total + Number(item.coverage_percent || 0); }, 0) / coverage.length).toFixed(1) + '%' : '0%';
    if (cards[3]) cards[3].textContent = '—';
  }

  function renderLocales(rows) {
    state.locales = rows;
    languageSummary(rows);
    var host = $('#languageRegister');
    if (!rows.length) { host.innerHTML = '<p>No locales are registered in the API.</p>'; return; }
    host.innerHTML = rows.map(function (locale, index) {
      var defaultCode = state.platformConfiguration && state.platformConfiguration.default_locale_code;
      var isDefault = locale.code === (defaultCode || 'en');
      var localeCoverage = state.coverage.filter(function (item) { return Number(item.locale_id) === Number(locale.id); })[0];
      var percent = localeCoverage ? Number(localeCoverage.coverage_percent || 0) : 0;
      return '<article class="language-row"><div class="language-flag">' + safe(String(locale.code || '').toUpperCase()) + '</div><div><strong>' + safe(locale.name || locale.code) + '</strong><small>' + safe(locale.code) + (locale.fallback_code ? ' • Fallback: ' + safe(locale.fallback_code) : '') + '</small></div><span class="pill ' + (locale.is_active === false ? 'blue-pill' : 'green-pill') + '">' + safe(locale.is_active === false ? 'Inactive' : (isDefault ? 'Primary' : 'Active')) + '</span><div class="language-coverage"><b>' + percent.toFixed(1) + '%</b><span><i style="width:' + percent + '%"></i></span><small>Translation coverage</small></div><button type="button" class="secondary-btn" data-locale-preview="' + index + '">Preview</button><button type="button" class="secondary-btn" data-locale-translation="' + index + '">Open translation grid</button>' + (isDefault ? '<button type="button" class="primary-small" disabled>Default</button>' : '<button type="button" class="primary-small" data-locale-default="' + index + '">Set default</button>') + '</article>';
    }).join('');
  }

  function loadLocales() {
    $('#languageRegister').innerHTML = '<p>Loading locales...</p>';
    loadPages('admin/masters/locales', {}, function (rows) {
      state.locales = rows;
      apiRequest('GET', 'admin/translations/coverage').done(function (response) {
        state.coverage = response && Array.isArray(response.data) ? response.data : [];
        renderLocales(rows);
        apiRequest('GET', 'admin/modules').done(function (moduleResponse) {
          state.moduleCatalog = moduleResponse && Array.isArray(moduleResponse.data) ? moduleResponse.data : [];
          loadTranslationGrid();
        }).fail(function () { state.moduleCatalog = []; loadTranslationGrid(); });
      }).fail(function () { state.coverage = []; renderLocales(rows); loadTranslationGrid(); });
    }, function (xhr) { $('#languageRegister').innerHTML = '<p>' + safe(errorMessage(xhr)) + '</p>'; });
  }

  function activeTranslationLocales() {
    return state.locales.filter(function (locale) {
      return locale.is_active === undefined || locale.is_active === true || Number(locale.is_active) === 1;
    });
  }

  function loadTranslationGrid() {
    var host = $('#translationGrid');
    if (!host) return;
    var locales = activeTranslationLocales();
    if (!locales.length) { host.innerHTML = '<p>No active languages are available.</p>'; return; }
    host.innerHTML = '<p>Loading module translations...</p>';
    Promise.all(locales.map(function (locale) {
      return new Promise(function (resolve, reject) {
        loadPages('admin/translations', { locale_id: locale.id }, resolve, reject);
      }).then(function (entries) { return { locale: locale, entries: latestTranslations(entries.filter(function (entry) { return entry.state !== 'superseded'; })) }; });
    })).then(function (results) {
      var grouped = {};
      state.translationByLocale = {};
      results.forEach(function (result) {
        state.translationByLocale[result.locale.code] = {};
        result.entries.forEach(function (entry) {
          var id = entry.namespace + '|' + entry.translation_key;
          if (!grouped[id]) grouped[id] = { id: id, application: entry.application || 'admin_web', namespace: entry.namespace, module: entry.module || 'common', key: entry.translation_key, source: entry.source_value || '', values: {}, states: {} };
          grouped[id].values[result.locale.code] = entry.value || '';
          grouped[id].states[result.locale.code] = entry.state;
          state.translationByLocale[result.locale.code][id] = entry;
          if (!grouped[id].source && entry.source_value) grouped[id].source = entry.source_value;
        });
      });
      state.translationRows = Object.keys(grouped).map(function (id) { return grouped[id]; });
      populateTranslationModules();
      renderTranslationGrid();
    }).catch(function (xhr) {
      host.innerHTML = '<p>' + safe(errorMessage(xhr)) + '</p>';
    });
  }

  function populateTranslationModules() {
    var select = $('#translationModuleFilter');
    if (!select) return;
    var current = select.value;
    var moduleNames = new Map();
    state.moduleCatalog.forEach(function (module) { moduleNames.set(module.key, module.display_name || module.key); });
    state.translationRows.forEach(function (row) { if (!moduleNames.has(row.module)) moduleNames.set(row.module, row.module); });
    var modules = Array.from(moduleNames.entries()).sort(function (a, b) { return a[1].localeCompare(b[1]); });
    select.innerHTML = '<option value="">All modules</option>' + modules.map(function (module) { return '<option value="' + safe(module[0]) + '">' + safe(module[1]) + ' (' + safe(module[0]) + ')</option>'; }).join('');
    select.value = moduleNames.has(current) ? current : '';
  }

  function renderTranslationGrid() {
    var host = $('#translationGrid');
    if (!host) return;
    var locales = activeTranslationLocales();
    var query = ($('#translationGridSearch').value || '').toLowerCase().trim();
    var moduleFilter = $('#translationModuleFilter').value;
    var rows = state.translationRows.filter(function (row) {
      var searchable = [row.module, row.key, row.source].concat(locales.map(function (locale) { return row.values[locale.code] || ''; })).join(' ').toLowerCase();
      return (!moduleFilter || row.module === moduleFilter) && (!query || searchable.indexOf(query) !== -1);
    });
    var heading = '<thead><tr><th>Module</th><th>Field / menu key</th>' + locales.map(function (locale) { return '<th>' + safe(locale.name || locale.code) + ' <small>' + safe(locale.code.toUpperCase()) + '</small></th>'; }).join('') + '<th></th></tr></thead>';
    var body = rows.map(function (row) {
      return '<tr data-translation-row="' + safe(row.id) + '"><td><input class="translation-module-cell" value="' + safe(row.module) + '" aria-label="Module"></td><td><input class="translation-key-cell" value="' + safe(row.key) + '" aria-label="Field or menu key" placeholder="e.g. welcome_title"></td>' + locales.map(function (locale) {
        var value = locale.code === 'en' ? (row.values.en || row.source) : (row.values[locale.code] || '');
        return '<td><textarea class="translation-value-cell" data-locale="' + safe(locale.code) + '" data-original="' + safe(value) + '" aria-label="' + safe(locale.name || locale.code) + ' translation" placeholder="' + (locale.code === 'en' ? 'English text' : 'Add ' + safe(locale.name || locale.code)) + '">' + safe(value) + '</textarea></td>';
      }).join('') + '<td><button type="button" class="translation-remove-row" aria-label="Remove row" title="Remove unsaved row" ' + (row.isNew ? '' : 'disabled') + '>x</button></td></tr>';
    }).join('');
    host.innerHTML = '<table class="translation-grid-table">' + heading + '<tbody>' + (body || '<tr><td colspan="' + (locales.length + 3) + '">No translation fields match. Add a row to create a new field.</td></tr>') + '</tbody></table>';
    $('#translationGridStatus').textContent = rows.length + ' field(s) | ' + locales.length + ' active language(s)';
  }

  function addTranslationGridRow() {
    var locales = activeTranslationLocales();
    var row = { id: 'new-' + Date.now(), application: 'admin_web', namespace: 'admin_web.dashboard', module: $('#translationModuleFilter').value || 'dashboard', key: '', source: '', values: {}, states: {}, isNew: true };
    locales.forEach(function (locale) { row.values[locale.code] = ''; });
    state.translationRows.unshift(row);
    populateTranslationModules();
    renderTranslationGrid();
    var element = document.querySelector('[data-translation-row="' + row.id + '"] .translation-module-cell');
    if (element) element.focus();
  }

  function scanAllModuleTranslations() {
    var targetsByKey = new Map();
    Array.from(document.querySelectorAll('#nav a.nav-item[href]')).forEach(function (link) {
      targetsByKey.set(link.dataset.page || link.href, { pageKey: link.dataset.page || 'common', href: link.href });
    });
    state.moduleCatalog.filter(function (module) { return module.is_active !== false && module.page_key; }).forEach(function (module) {
      if (!targetsByKey.has(module.page_key)) {
        var base = window.siteUrl || (location.origin + '/');
        targetsByKey.set(module.page_key, { pageKey: module.key || module.page_key, href: base + encodeURIComponent(module.page_key) });
      }
    });
    var targets = Array.from(targetsByKey.values());
    if (!targets.length) return notify('Translation scan', 'No registered module pages were found.');
    var known = new Set();
    try { JSON.parse(localStorage.getItem('enersciTranslationSources') || '[]').forEach(function (item) { known.add(item.id); }); } catch (ignore) { /* start with an empty discovery cache */ }
    var found = [];
    var errors = 0;
    var scanLink = function (link) {
      return fetch(link.href, { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } }).then(function (response) {
        if (!response.ok) throw new Error('Page could not be read');
        return response.text();
      }).then(function (html) {
        var parsed = new DOMParser().parseFromString(html, 'text/html');
        var content = parsed.querySelector('.page.active') || parsed.querySelector('.page') || parsed.querySelector('main');
        if (!content) return;
        var module = String(link.pageKey || 'common').replace(/[^A-Za-z0-9_.-]/g, '_').toLowerCase();
        content.querySelectorAll('label,.form-label,.control-label,.field-label,button,.filter-btn,th,option,h1,h2,h3,h4,h5,h6,legend,[role="tab"],.tab-btn,.page-head p,.panel-title p,[placeholder],[aria-label],[title],[alt]').forEach(function (element) {
          if (element.closest('tbody,[data-no-i18n],script,style')) return;
          var sourceValues = [];
          var text = String(element.textContent || '').replace(/\s+/g, ' ').trim();
          if (text) sourceValues.push(text);
          ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (attribute) { if (element.hasAttribute(attribute)) sourceValues.push(element.getAttribute(attribute)); });
          sourceValues.forEach(function (source) {
            source = String(source || '').trim();
            if (source.length < 2 || source.length > 500 || /^([0-9.,%+-]+)$/.test(source)) return;
            var id = module + '|' + source;
            if (known.has(id)) return;
            known.add(id);
            found.push({ id: id, module: module, source: source });
          });
        });
      }).catch(function () { errors += 1; });
    };
    var button = $('#scanAllModulesTranslations');
    button.disabled = true;
    $('#translationGridStatus').textContent = 'Scanning ' + targets.length + ' registered modules...';
    Promise.all(targets.map(scanLink)).then(function () {
      var previous = [];
      try { previous = JSON.parse(localStorage.getItem('enersciTranslationSources') || '[]'); } catch (ignore) { previous = []; }
      var merged = previous.concat(found);
      try { localStorage.setItem('enersciTranslationSources', JSON.stringify(merged.slice(-5000))); } catch (ignore) { /* the scan remains available for this page */ }
      $('#translationGridStatus').textContent = found.length + ' new interface label(s) found across ' + (targets.length - errors) + ' module page(s).';
      notify('Module scan complete', found.length + ' new UI label(s) found.' + (errors ? ' ' + errors + ' page(s) could not be read.' : ' Select Import scanned labels to edit them.'));
    }).finally(function () { button.disabled = false; });
  }

  function importScannedTranslations() {
    var discoveries = [];
    try { discoveries = JSON.parse(localStorage.getItem('enersciTranslationSources') || '[]'); } catch (ignore) { discoveries = []; }
    var existing = new Set(state.translationRows.map(function (row) { return row.namespace + '|' + row.key; }));
    var locales = activeTranslationLocales();
    var imported = 0;
    discoveries.forEach(function (item) {
      var key = String(item.source || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 160) || 'label';
      var namespace = 'admin_web.' + (item.module || 'common');
      if (existing.has(namespace + '|' + key)) return;
      var values = {};
      locales.forEach(function (locale) { values[locale.code] = locale.code === 'en' ? item.source : ''; });
      state.translationRows.unshift({
        id: 'scanned-' + item.id, application: 'admin_web', namespace: namespace,
        module: item.module || 'common', key: key, source: item.source, values: values, states: {}, isNew: true
      });
      existing.add(namespace + '|' + key);
      imported += 1;
    });
    populateTranslationModules();
    renderTranslationGrid();
    notify('Scanned interface labels', imported ? imported + ' new label(s) added. Fill the language columns and save.' : 'No new labels found. Visit more modules or add text manually.');
  }

  function saveTranslationGrid() {
    var locales = activeTranslationLocales();
    var dirty = [];
    document.querySelectorAll('#translationGrid [data-translation-row]').forEach(function (tr) {
      var id = tr.dataset.translationRow;
      var row = state.translationRows.filter(function (item) { return item.id === id; })[0];
      if (!row) return;
      var module = tr.querySelector('.translation-module-cell').value.trim();
      var key = tr.querySelector('.translation-key-cell').value.trim();
      var values = {};
      var changed = !!row.isNew || module !== row.module || key !== row.key;
      tr.querySelectorAll('.translation-value-cell').forEach(function (field) {
        values[field.dataset.locale] = field.value.trim();
        if (field.value.trim() !== (field.dataset.original || '')) changed = true;
      });
      if (changed) dirty.push({ row: row, module: module, key: key, values: values });
    });
    if (!dirty.length) return notify('Translations', 'There are no unsaved translation changes.');
    if (dirty.some(function (item) { return !item.module || !item.key || !item.values.en; })) return notify('Required fields', 'Every row needs a module, field key, and English text.');
    var button = $('#saveTranslationGrid');
    button.disabled = true;
    $('#translationGridStatus').textContent = 'Saving and publishing translations...';
    var tasks = [];
    dirty.forEach(function (item) {
      var source = item.values.en;
      locales.forEach(function (locale) {
        var value = item.values[locale.code];
        if (!value) return;
        tasks.push(function () {
          return apiRequest('POST', 'admin/translations', {
            application: item.row.application || 'admin_web', module: item.module, translation_key: item.key,
            source_value: source, locale_id: locale.id, value: value, publish: true
          });
        });
      });
    });
    tasks.reduce(function (promise, task) { return promise.then(task); }, Promise.resolve()).then(function () {
      notify('Translations published', dirty.length + ' field(s) saved across the active languages.');
      loadLocales();
    }).catch(function (xhr) {
      notify('Translation save failed', errorMessage(xhr));
      $('#translationGridStatus').textContent = 'Some changes may not have saved. Review the grid and save again.';
    }).finally(function () { button.disabled = false; });
  }

  function latestTranslations(rows) {
    var byKey = {};
    rows.forEach(function (entry) {
      var key = entry.namespace + '|' + entry.translation_key;
      if (!byKey[key] || Number(entry.version) > Number(byKey[key].version)) byKey[key] = entry;
    });
    return Object.keys(byKey).map(function (key) { return byKey[key]; });
  }

  function fillTranslationEditor(entry) {
    var body = actionBody;
    var application = body.querySelector('#translationApplication');
    var module = body.querySelector('#translationModule');
    var source = body.querySelector('#translationSource');
    var key = body.querySelector('#translationKey');
    var value = body.querySelector('#translationValue');
    var note = body.querySelector('#translationNote');
    if (entry) {
      var parts = String(entry.namespace || '').split('.');
      application.value = entry.application || parts.shift() || 'admin_web';
      module.value = entry.module || parts.join('.') || 'common_navigation';
      source.value = entry.source_value || entry.translation_key || '';
      key.value = entry.translation_key || '';
      value.value = entry.value || '';
      note.value = entry.translator_note || '';
      body.querySelector('#translationEntryId').value = entry.id;
      body.querySelector('#translationEntryState').textContent = 'Version ' + entry.version + ' • ' + entry.state + ' • saves publish immediately';
    } else {
      application.value = 'admin_web';
      module.value = 'common_navigation';
      source.value = '';
      key.value = '';
      value.value = '';
      note.value = '';
      body.querySelector('#translationEntryId').value = '';
      body.querySelector('#translationEntryState').textContent = 'New translation • publishes immediately';
    }
  }

  function openTranslationWorkspace(locale) {
    state.translationLocale = locale;
    loadPages('admin/translations', { locale_id: locale.id }, function (rows) {
      state.translationEntries = latestTranslations(rows);
      var options = state.translationEntries.map(function (entry, index) {
        return '<option value="' + index + '">' + safe(entry.module || entry.namespace) + ' • ' + safe(entry.translation_key) + ' • v' + safe(entry.version) + ' (' + safe(entry.state) + ')</option>';
      }).join('');
      var body = '<div class="translation-editor"><article class="profile-card"><h3>Translation catalogue</h3><p class="profile-note">' + safe(locale.name || locale.code) + ' • ' + safe(locale.code) + '</p><div class="form-grid">' +
        '<label class="span-2">Existing entry<select id="translationEntrySelect"><option value=\"\">New translation</option>' + options + '</select></label>' +
        '<input id="translationEntryId" type="hidden\"><label>Application<select id="translationApplication"><option value=\"admin_web\">Administration web</option><option value=\"patient_mobile_app\">Patient mobile app</option><option value=\"cardiologist_mobile_app\">Cardiologist mobile app</option></select></label>' +
        '<label>Module<input id="translationModule" maxlength="55" placeholder="e.g. settings"></label>' +
        '<label class="span-2">Source text<input id="translationSource\" maxlength=\"10000\" placeholder=\"Consultation request\"></label>' +
        '<label class="span-2">' + safe(locale.name || locale.code) + ' translation<input id="translationValue\" maxlength=\"10000\"></label>' +
        '<label class="span-2">Translator note<textarea id="translationNote\" maxlength=\"2000\"></textarea></label>' +
        '<p class="inline-error span-2" id="translationEntryState\">New draft</p></div></article></div>';
      openModal((locale.name || locale.code) + ' translations', body, 'Publish translation', function () {
        var entryId = actionBody.querySelector('#translationEntryId').value;
        var payload = {
          application: actionBody.querySelector('#translationApplication').value,
          module: actionBody.querySelector('#translationModule').value,
          translation_key: actionBody.querySelector('#translationKey').value.trim(),
          source_value: actionBody.querySelector('#translationSource').value.trim(),
          locale_id: locale.id,
          value: actionBody.querySelector('#translationValue').value,
          translator_note: actionBody.querySelector('#translationNote').value.trim() || null,
          publish: true
        };
        if (!payload.translation_key || !payload.value.trim()) return notify('Translation required', 'Enter the source text and its translated value.');
        var saveMethod = entryId && state.translationEntries.some(function (entry) { return String(entry.id) === String(entryId) && entry.state === 'draft'; }) ? 'PATCH' : 'POST';
        var savePath = 'admin/translations' + (saveMethod === 'PATCH' ? '/' + encodeURIComponent(entryId) : '');
        apiRequest(saveMethod, savePath, payload).done(function () {
          closeModal();
          notify('Translation published', saveMethod === 'PATCH' ? 'The selected draft is now live.' : 'The translation was published immediately.');
          loadLocales();
        }).fail(function (xhr) { notify('Translation not saved', errorMessage(xhr)); });
      });
      var translationKey = document.createElement('input');
      translationKey.type = 'hidden';
      translationKey.id = 'translationKey';
      actionBody.appendChild(translationKey);
      document.querySelector('#submitSettingsAction').type = 'submit';
      var select = actionBody.querySelector('#translationEntrySelect');
      actionBody.querySelector('#translationSource').addEventListener('input', function () {
        if (!actionBody.querySelector('#translationEntryId').value) translationKey.value = this.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 160) || 'translation';
      });
      select.addEventListener('change', function () {
        var entry = select.value === '' ? null : state.translationEntries[Number(select.value)];
        fillTranslationEditor(entry);
      });
      select.value = '';
      if (state.translationEntries.length) { select.value = '0'; fillTranslationEditor(state.translationEntries[0]); }
      else fillTranslationEditor(null);
    }, function (xhr) { notify('Translations', errorMessage(xhr)); });
  }

  function openLocaleEditor(locale) {
    var isNew = !locale;
    var fallbackOptions = state.locales.map(function (item) { return '<option value="' + safe(item.code) + '" ' + (locale && locale.fallback_code === item.code ? 'selected' : '') + '>' + safe(item.name || item.code) + ' (' + safe(item.code) + ')</option>'; }).join('');
    openModal(isNew ? 'Add platform language' : 'Edit locale', '<div class="form-grid"><label>Language name<input name="name" required maxlength="80" value="' + safe(locale && locale.name || '') + '"></label><label>Locale code<input name="code" required maxlength="20" placeholder="en or en-TZ" value="' + safe(locale && locale.code || '') + '" ' + (isNew ? '' : 'readonly') + '></label><label class="span-2">Fallback locale<select name="fallback_code"><option value="">No fallback</option>' + fallbackOptions + '</select></label></div>', isNew ? 'Create locale' : 'Save locale', function (form) {
      var data = { name: form.elements.name.value.trim() };
      if (isNew) data.code = form.elements.code.value.trim();
      data.fallback_code = form.elements.fallback_code.value || null;
      apiRequest(isNew ? 'POST' : 'PATCH', 'admin/masters/locales' + (isNew ? '' : '/' + encodeURIComponent(locale.id)), data).done(function () { closeModal(); notify('Locale saved', 'The locale catalogue was updated through the API.'); loadLocales(); }).fail(function (xhr) { notify('Locale not saved', errorMessage(xhr)); });
    });
    document.querySelector('#submitSettingsAction').type = 'submit';
  }

  function setDefaultLocale(locale) {
    var payload = Object.assign({}, state.platformConfiguration || {}, { default_locale_code: locale.code });
    apiRequest('PUT', 'admin/platform-configuration', payload).done(function (response) {
      state.platformConfiguration = response && response.data ? response.data : payload;
      notify('Default language updated', (locale.name || locale.code) + ' is saved as the platform default locale.');
      loadSettings();
      loadLocales();
    }).fail(function (xhr) { notify('Default language not updated', errorMessage(xhr)); });
  }

  function loadAll() {
    if (!window.apiCallUrl || !window.apiToken) {
      $('#auditRows').innerHTML = '<tr><td colspan="8">Sign in with an admin account to load audit events.</td></tr>';
      $('#integrationGrid').innerHTML = '<article class="panel padded"><p>Sign in with an admin account to load integrations.</p></article>';
      $('#policyList').innerHTML = '<div><strong>Sign in with an admin account to load policies.</strong></div>';
      $('#languageRegister').innerHTML = '<p>Sign in with an admin account to load locales.</p>';
      return;
    }
    loadAudit();
    loadSettings();
    loadPolicies();
    loadIntegrations();
    loadLocales();
  }

  $('#translationGridSearch').addEventListener('input', renderTranslationGrid);
  $('#translationModuleFilter').addEventListener('change', renderTranslationGrid);
  $('#addTranslationRow').addEventListener('click', addTranslationGridRow);
  $('#scanAllModulesTranslations').addEventListener('click', scanAllModuleTranslations);
  $('#importScannedTranslations').addEventListener('click', importScannedTranslations);
  $('#saveTranslationGrid').addEventListener('click', saveTranslationGrid);
  $('#translationGrid').addEventListener('click', function (event) {
    var remove = event.target.closest('.translation-remove-row');
    if (!remove || remove.disabled) return;
    var row = remove.closest('[data-translation-row]');
    state.translationRows = state.translationRows.filter(function (item) { return item.id !== row.dataset.translationRow; });
    populateTranslationModules();
    renderTranslationGrid();
  });

  page.addEventListener('click', function (event) {
    var tab = event.target.closest('#settingsTabs [data-panel]');
    if (tab) {
      $$('#settingsTabs button').forEach(function (button) { button.classList.toggle('active', button === tab); });
      $$('.settings-panel').forEach(function (panel) { panel.classList.toggle('active', panel.dataset.settingsPanel === tab.dataset.panel); });
      return;
    }
    var auditRow = event.target.closest('[data-audit-index]');
    if (auditRow) {
      var rows = filteredAuditRows();
      var selected = rows[Number(auditRow.dataset.auditIndex)];
      if (selected) openAuditDetails(selected);
      return;
    }
    var policyButton = event.target.closest('[data-policy-index]');
    if (policyButton) {
      var policy = state.policies[Number(policyButton.dataset.policyIndex)];
      if (policy) openModal((policy.type && policy.type.name || 'Consent policy') + ' • v' + policy.version, '<div class="form-grid"><label>Locale<input readonly value="' + safe(policy.locale && policy.locale.code || '—') + '"></label><label>Published<input readonly value="' + safe(dateLabel(policy.published_at)) + '"></label><label class="span-2">Policy content<textarea readonly>' + safe(policy.content || '') + '</textarea></label><label class="span-2">Content digest<input readonly value="' + safe(policy.content_digest || '—') + '"></label></div>', 'Close');
      document.querySelector('#submitSettingsAction').type = 'button';
      return;
    }
    var integrationButton = event.target.closest('[data-integration-index]');
    if (integrationButton) { integrationForm(state.integrations[Number(integrationButton.dataset.integrationIndex)] || {}); return; }
    var integrationHistory = event.target.closest('[data-integration-history]');
    if (integrationHistory) {
      var integration = state.integrations[Number(integrationHistory.dataset.integrationHistory)];
      if (!integration) return;
      var integrationEvents = state.audit.filter(function (item) { return item.resource_type === 'integration_config' && String(item.resource_id) === String(integration.id); });
      openModal('Integration history • ' + integration.provider_code, '<div class="table-scroll"><table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Purpose</th><th>Result</th></tr></thead><tbody>' + (integrationEvents.length ? integrationEvents.map(function (item) { return '<tr><td>' + safe(dateLabel(item.created_at)) + '</td><td>' + safe(item.actor_name || item.actor_email || '—') + '</td><td>' + safe(item.action || '—') + '</td><td>' + safe(item.purpose || '—') + '</td><td>' + safe(auditOutcome(item)) + '</td></tr>'; }).join('') : '<tr><td colspan="5">No integration events were returned by the audit API.</td></tr>') + '</tbody></table></div>', 'Close');
      document.querySelector('#submitSettingsAction').type = 'button';
      return;
    }
    if (event.target.closest('#addPlatformLanguage')) { openLocaleEditor(null); return; }
    var localePreview = event.target.closest('[data-locale-preview]');
    if (localePreview) {
      var preview = state.locales[Number(localePreview.dataset.localePreview)];
      if (preview) apiRequest('GET', 'translations/' + encodeURIComponent(preview.code)).done(function (response) {
        var catalog = response && response.data ? response.data : {};
        var rows = [];
        Object.keys(catalog.translations || {}).forEach(function (namespace) {
          Object.keys(catalog.translations[namespace] || {}).forEach(function (key) {
            rows.push('<tr><td>' + safe(namespace) + '</td><td>' + safe(key) + '</td><td>' + safe(catalog.translations[namespace][key]) + '</td></tr>');
          });
        });
        var content = '<p>' + safe(preview.name || preview.code) + ' (' + safe(preview.code) + ')</p><div class=\"table-scroll\"><table><thead><tr><th>Application / module</th><th>Source text</th><th>Published translation</th></tr></thead><tbody>' + (rows.join('') || '<tr><td colspan=\"3\">No published strings are available for this locale.</td></tr>') + '</tbody></table></div>';
        openModal((preview.name || preview.code) + ' preview', content, 'Close');
        document.querySelector('#submitSettingsAction').type = 'button';
      }).fail(function (xhr) { notify('Language preview', errorMessage(xhr)); });
      return;
    }
    var localeEdit = event.target.closest('[data-locale-edit]');
    if (localeEdit) { openLocaleEditor(state.locales[Number(localeEdit.dataset.localeEdit)]); return; }
    var translationButton = event.target.closest('[data-locale-translation]');
    if (translationButton) {
      document.querySelector('#translationGridTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.querySelector('#translationGridSearch').focus({ preventScroll: true });
      return;
    }
    var localeDefault = event.target.closest('[data-locale-default]');
    if (localeDefault) { var locale = state.locales[Number(localeDefault.dataset.localeDefault)]; if (locale) setDefaultLocale(locale); return; }
  });

  $('#auditSearch').addEventListener('input', renderAudit);
  $('#auditTypeFilter').addEventListener('change', renderAudit);
  $('#exportAuditLog').addEventListener('click', exportAudit);
  $('#savePlatformConfiguration').addEventListener('click', saveConfiguration);
  document.querySelector('#closeSettingsAction').addEventListener('click', closeModal);
  document.querySelector('#cancelSettingsAction').addEventListener('click', closeModal);
  actionModal.addEventListener('click', function (event) { if (event.target === actionModal) closeModal(); });
  actionFoot.addEventListener('click', function (event) {
    if (event.target.closest('[data-modal-test]') && state.modalTest) state.modalTest();
    if (event.target.closest('#submitSettingsAction') && document.querySelector('#submitSettingsAction').type === 'button') closeModal();
  });
  actionForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (state.modalSave) state.modalSave(actionForm);
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && actionModal.classList.contains('open')) closeModal(); });

  var title = page.querySelector('.page-head h2');
  var crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title.textContent.trim();
  loadAll();
})();
