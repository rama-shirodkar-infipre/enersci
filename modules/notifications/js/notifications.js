(function () {
  'use strict';
  const page = document.querySelector('#page-notifications');
  if (!page) return;
  const $ = (selector) => page.querySelector(selector);
  const $$ = (selector) => [...page.querySelectorAll(selector)];
  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const notify = (message) => window.showToast ? window.showToast('ENERSCI demo', message) : window.alert(message);
  var templateState = { rows: [], groups: [], locales: [], activeGroup: null, saving: false };
  var notificationRuleState = { rows: [], saving: false };
  var communicationState = { patients: null, clinicians: null, regions: null, templates: [], sending: false, channelAvailability: { in_app: true, email: true, push: false, sms: false, whatsapp: false } };
  var templateModal = document.querySelector('#notificationTemplateModal');
  var templateBody = document.querySelector('#notificationTemplateBody');
  var communicationModal = document.querySelector('#sendCommunicationModal');
  var communicationBody = document.querySelector('#sendCommunicationBody');

  function templateRequest(method, path, data) {
    var options = {
      url: window.apiCallUrl + path,
      method: method,
      dataType: 'json',
      headers: {
        Authorization: 'Bearer ' + (window.apiToken || ''),
        Accept: 'application/json'
      }
    };
    if (data !== undefined && data !== null) {
      if (method === 'GET') {
        options.data = data;
      } else {
        options.contentType = 'application/json';
        options.data = JSON.stringify(data);
      }
    }
    return jQuery.ajax(options);
  }

  function loadApiPages(path, params, complete, failed, pageNumber, rows) {
    var pageParams = Object.assign({}, params || {}, { page: pageNumber || 1 });
    templateRequest('GET', path, pageParams)
      .done(function (response) {
        var paginator = response || {};
        var records = [];
        if (paginator.data && Array.isArray(paginator.data.data)) {
          records = paginator.data.data;
          paginator = paginator.data;
        } else if (Array.isArray(paginator.data)) {
          records = paginator.data;
        }
        rows = (rows || []).concat(records);
        if (Number(paginator.current_page || pageNumber || 1) < Number(paginator.last_page || pageNumber || 1)) {
          loadApiPages(path, params, complete, failed, Number(paginator.current_page || pageNumber || 1) + 1, rows);
          return;
        }
        complete(rows);
      })
      .fail(failed);
  }

  function closeCommunicationModal() {
    if (!communicationModal) return;
    communicationModal.classList.remove('open');
    communicationModal.setAttribute('aria-hidden', 'true');
    var backdrop = document.querySelector('#backdrop');
    if (backdrop) backdrop.classList.remove('show');
  }

  function showCommunicationModal() {
    if (!communicationModal || !communicationBody) return;
    communicationBody.innerHTML = '<div class="form-grid">' +
      '<label>Audience<select id="communicationAudience"><option value="selected_patient">Selected patient</option><option value="selected_cardiologist">Selected cardiologist</option><option value="regional_group">Regional group</option><option value="all_platform_users">All platform users</option></select></label>' +
      '<label>Channel<select id="communicationChannel"><option value="push"' + (communicationState.channelAvailability.push ? '' : ' disabled') + '>Push notification' + (communicationState.channelAvailability.push ? '' : ' (FCM not configured)') + '</option><option value="sms" disabled>SMS (provider not configured)</option><option value="email">Email</option><option value="whatsapp" disabled>WhatsApp (provider not configured)</option></select></label>' +
      '<div class="span-2" id="communicationAudienceTarget"></div>' +
      '<label class="span-2">Template<select id="communicationTemplate"><option value="">Custom message</option></select></label>' +
      '<label class="span-2">Subject<input id="communicationSubject" type="text" placeholder="Message subject"></label>' +
      '<label class="span-2">Message<textarea id="communicationMessage" rows="3" placeholder="Type the message"></textarea></label>' +
      '</div>';
    communicationState.sending = false;
    var submit = document.querySelector('#submitSendCommunication');
    if (submit) { submit.disabled = false; submit.textContent = 'Queue message'; }
    communicationModal.classList.add('open');
    communicationModal.setAttribute('aria-hidden', 'false');
    var backdrop = document.querySelector('#backdrop');
    if (backdrop) backdrop.classList.add('show');
    loadAudienceTarget();
    loadCommunicationTemplates();
  }

  function loadRecipientList(kind, complete) {
    if (communicationState[kind]) {
      complete(communicationState[kind]);
      return;
    }
    var path = kind === 'patients' ? 'admin/patients' : (kind === 'clinicians' ? 'admin/clinicians' : 'masters/regions');
    loadApiPages(path, { per_page: 100 }, function (rows) {
      if (kind === 'clinicians') rows = rows.filter(function (row) { return row.account_status === 'active'; });
      communicationState[kind] = rows;
      complete(rows);
    }, function (xhr) {
      var target = communicationBody.querySelector('#communicationAudienceTarget');
      if (target) target.innerHTML = '<label>Recipient<select><option value="">' + safe(templateError(xhr)) + '</option></select></label>';
    });
  }

  function loadAudienceTarget() {
    var audience = communicationBody.querySelector('#communicationAudience').value;
    var target = communicationBody.querySelector('#communicationAudienceTarget');
    if (!target) return;
    if (audience === 'selected_patient' || audience === 'selected_cardiologist') {
      var kind = audience === 'selected_patient' ? 'patients' : 'clinicians';
      target.innerHTML = '<label>Recipient<select id="communicationRecipient"><option value="">Loading recipients...</option></select></label>';
      loadRecipientList(kind, function (rows) {
        var select = communicationBody.querySelector('#communicationRecipient');
        if (!select) return;
        select.innerHTML = '<option value="">Choose a recipient</option>' + rows.map(function (row) {
          var label = row.name || row.public_name || ('User ' + row.id);
          if (row.email) label += ' • ' + row.email;
          return '<option value="' + safe(row.id) + '">' + safe(label) + '</option>';
        }).join('');
      });
    } else if (audience === 'regional_group') {
      target.innerHTML = '<label>Region<select id="communicationRegion"><option value="">Loading regions...</option></select></label>';
      loadRecipientList('regions', function (rows) {
        var select = communicationBody.querySelector('#communicationRegion');
        if (!select) return;
        select.innerHTML = '<option value="">Choose a region</option>' + rows.map(function (row) {
          return '<option value="' + safe(row.id) + '">' + safe(row.name || row.code) + '</option>';
        }).join('');
      });
    } else {
      target.innerHTML = '<div></div>';
    }
  }

  function loadCommunicationTemplates() {
    var channel = communicationBody.querySelector('#communicationChannel').value;
    var select = communicationBody.querySelector('#communicationTemplate');
    select.innerHTML = '<option value="">Custom message</option><option value="" disabled>Loading templates...</option>';
    loadApiPages('admin/notification-templates', { per_page: 100, channel: channel, state: 'published' }, function (rows) {
      var latest = {};
      rows.forEach(function (row) {
        var key = String(row.code) + '|' + String(row.locale_id);
        if (!latest[key] || Number(row.version) > Number(latest[key].version)) latest[key] = row;
      });
      communicationState.templates = Object.keys(latest).map(function (key) { return latest[key]; });
      select = communicationBody.querySelector('#communicationTemplate');
      if (!select) return;
      select.innerHTML = '<option value="">Custom message</option>' + communicationState.templates.map(function (row) {
        var label = row.subject || templateName(row.code, [row]);
        return '<option value="' + safe(row.id) + '">' + safe(label) + (row.locale_code ? ' • ' + safe(row.locale_code.toUpperCase()) : '') + '</option>';
      }).join('');
    }, function (xhr) {
      select = communicationBody.querySelector('#communicationTemplate');
      if (select) select.innerHTML = '<option value="">Custom message</option>';
      if (window.showToast) window.showToast('Send communication', templateError(xhr));
    });
  }

  function loadCommunicationSummary() {
    var values = page.querySelectorAll('.compact-metrics .metric-card h3');
    if (!values.length) return;
    values.forEach(function (value) { value.textContent = 'Loading...'; });
    templateRequest('GET', 'admin/communications/summary')
      .done(function (response) {
        var summary = response && response.data ? response.data : {};
        values[0].textContent = Number(summary.sent_today || 0).toLocaleString();
        values[1].textContent = Number(summary.delivery_rate || 0).toFixed(1) + '%';
        values[2].textContent = Number(summary.action_rate || 0).toFixed(1) + '%';
        values[3].textContent = Number(summary.failed || 0).toLocaleString();
        renderProviderAvailability(summary.channels || {});
      })
      .fail(function () {
        values[0].textContent = '0';
        values[1].textContent = '0.0%';
        values[2].textContent = '0.0%';
        values[3].textContent = '0';
      });
  }

  function renderProviderAvailability(channels) {
    var node = page.querySelector('#notificationProviderStatus');
    if (!node) return;
    communicationState.channelAvailability = Object.keys(channels).reduce(function (result, key) { result[key] = !!(channels[key] && channels[key].available); return result; }, { in_app: true, email: true, push: false, sms: false, whatsapp: false });
    var channelSelect = communicationBody && communicationBody.querySelector('#communicationChannel');
    if (channelSelect) [...channelSelect.options].forEach(function (option) { option.disabled = !communicationState.channelAvailability[option.value]; });
    node.innerHTML = ['in_app', 'email', 'push', 'sms', 'whatsapp'].map(function (key) {
      var item = channels[key] || { available: key === 'in_app' };
      var label = key === 'in_app' ? 'In-app' : key.toUpperCase();
      return '<span class="notification-provider ' + (item.available ? 'available' : 'unavailable') + '">' + safe(label) + ': ' + (item.available ? 'Available' : 'Unavailable') + (item.reason ? ' ? ' + safe(item.reason) : '') + '</span>';
    }).join('');
  }

  function loadNotificationRules() {
    var body = page.querySelector('#notificationRuleRows');
    if (!body) return;
    body.innerHTML = '<tr><td colspan="5">Loading notification settings...</td></tr>';
    templateRequest('GET', 'admin/notification-event-settings').done(function (response) {
      notificationRuleState.rows = response && Array.isArray(response.data) ? response.data : [];
      renderNotificationRules();
    }).fail(function (xhr) {
      body.innerHTML = '<tr><td colspan="5">' + safe(templateError(xhr)) + '</td></tr>';
    });
  }

  function renderNotificationRules() {
    var body = page.querySelector('#notificationRuleRows');
    if (!body) return;
    if (!notificationRuleState.rows.length) {
      body.innerHTML = '<tr><td colspan="5">No workflow notification rules are configured.</td></tr>';
      return;
    }
    body.innerHTML = notificationRuleState.rows.map(function (rule) {
      var available = Array.isArray(rule.available_channels) ? rule.available_channels : [];
      var selected = Array.isArray(rule.channels) ? rule.channels : [];
      var channels = ['in_app', 'email', 'push', 'sms', 'whatsapp'].map(function (channel) {
        var supported = available.indexOf(channel) !== -1;
        var checked = selected.indexOf(channel) !== -1 ? ' checked' : '';
        var label = channel === 'in_app' ? 'In-app' : channel.toUpperCase();
        return '<label class="notification-channel-option' + (supported ? '' : ' unavailable') + '"' + (supported ? '' : ' title="Channel is not configured for this event"') + '><input type="checkbox" data-event-channel="' + safe(channel) + '"' + checked + (supported ? '' : ' disabled') + '> ' + safe(label) + '</label>';
      }).join('');
      return '<tr data-notification-rule="' + safe(rule.event_key) + '"><td><strong>' + safe(rule.module_name) + '</strong></td>' +
        '<td><strong>' + safe(rule.event_name) + '</strong><small>' + safe(rule.event_key) + (rule.provider_note ? '<br>' + safe(rule.provider_note) : '') + '</small></td>' +
        '<td>' + safe(rule.recipient_rule) + '</td><td><div class="notification-channel-options">' + channels + '</div></td>' +
        '<td><label class="notification-enabled"><input type="checkbox" data-event-enabled' + (rule.enabled ? ' checked' : '') + (rule.dispatch_configured ? '' : ' disabled') + '> Enabled</label></td></tr>';
    }).join('');
  }

  function saveNotificationRules() {
    if (notificationRuleState.saving) return;
    var button = page.querySelector('#saveNotificationRules');
    var rules = $$('#notificationRuleRows tr[data-notification-rule]').map(function (row) {
      return {
        event_key: row.dataset.notificationRule,
        enabled: row.querySelector('[data-event-enabled]').checked,
        channels: [...row.querySelectorAll('[data-event-channel]:checked')].map(function (input) { return input.dataset.eventChannel; })
      };
    });
    notificationRuleState.saving = true;
    if (button) { button.disabled = true; button.textContent = 'Saving...'; }
    templateRequest('PUT', 'admin/notification-event-settings', { rules: rules }).done(function () {
      if (window.showToast) window.showToast('Notification settings', 'Workflow channel settings saved.');
      loadNotificationRules();
    }).fail(function (xhr) {
      if (window.showToast) window.showToast('Notification settings', templateError(xhr));
    }).always(function () {
      notificationRuleState.saving = false;
      if (button) { button.disabled = false; button.textContent = 'Save settings'; }
    });
  }

  function deliveryTime(value) {
    if (!value) return '';
    var date = new Date(value);
    return isNaN(date.getTime()) ? safe(value) : date.toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function loadDeliveryActivity() {
    var feed = page.querySelector('#messageFeed');
    if (!feed) return;
    feed.innerHTML = '<div><p><strong>Loading delivery activity...</strong></p></div>';
    templateRequest('GET', 'admin/notification-deliveries', { per_page: 10 })
      .done(function (response) {
        var rows = response && Array.isArray(response.data) ? response.data : [];
        if (!rows.length) {
          feed.innerHTML = '<div><p><strong>No delivery activity yet</strong><small>Recent communications will appear here.</small></p></div>';
          return;
        }
        feed.innerHTML = rows.map(function (row) {
          var state = String(row.state || 'queued');
          var color = state === 'delivered' ? 'teal' : (state === 'failed' ? 'coral' : 'amber');
          var recipient = row.recipient_name || row.recipient_email || 'Recipient';
          var message = row.template_code || row.event_key || 'Custom communication';
          var status = state.charAt(0).toUpperCase() + state.slice(1).replace(/_/g, ' ');
          if (row.error_code) status += ' • ' + row.error_code;
          return '<div><span class="metric-icon ' + color + '" data-icon="' + (row.channel === 'push' ? 'bell' : 'mail') + '"></span>' +
            '<p><strong>' + safe(recipient) + ' • ' + safe(row.channel || 'channel') + '</strong><small>' + safe(message) + ' • ' + safe(status) + '</small></p>' +
            '<time>' + deliveryTime(row.delivered_at || row.created_at) + '</time></div>';
        }).join('');
        if (typeof window.hydrate === 'function') window.hydrate(feed);
      })
      .fail(function (xhr) {
        feed.innerHTML = '<div><p><strong>Delivery activity unavailable</strong><small>' + safe(templateError(xhr)) + '</small></p></div>';
      });
  }

  function applyCommunicationTemplate() {
    var select = communicationBody.querySelector('#communicationTemplate');
    var template = communicationState.templates.find(function (row) { return String(row.id) === String(select.value); });
    if (!template) return;
    communicationBody.querySelector('#communicationSubject').value = template.subject || '';
    communicationBody.querySelector('#communicationMessage').value = template.body || '';
  }

  function submitCommunication(event) {
    event.preventDefault();
    if (communicationState.sending || !communicationBody) return;
    var audience = communicationBody.querySelector('#communicationAudience').value;
    var channel = communicationBody.querySelector('#communicationChannel').value;
    var templateId = communicationBody.querySelector('#communicationTemplate').value;
    var subject = communicationBody.querySelector('#communicationSubject').value.trim();
    var message = communicationBody.querySelector('#communicationMessage').value.trim();
    var payload = { audience: audience, channel: channel };
    if (audience === 'selected_patient' || audience === 'selected_cardiologist') {
      var recipient = communicationBody.querySelector('#communicationRecipient');
      if (!recipient || !recipient.value) {
        if (window.showToast) window.showToast('Send communication', 'Choose a recipient.');
        return;
      }
      payload.recipient_user_id = Number(recipient.value);
    }
    if (audience === 'regional_group') {
      var region = communicationBody.querySelector('#communicationRegion');
      if (!region || !region.value) {
        if (window.showToast) window.showToast('Send communication', 'Choose a region.');
        return;
      }
      payload.region_id = Number(region.value);
    }
    if (templateId) payload.template_id = Number(templateId);
    if (subject) payload.subject = subject;
    if (message) payload.message = message;
    if (!templateId && !message) {
      if (window.showToast) window.showToast('Send communication', 'Enter a message or select a published template.');
      return;
    }

    communicationState.sending = true;
    var submit = document.querySelector('#submitSendCommunication');
    if (submit) { submit.disabled = true; submit.textContent = 'Sending...'; }
    templateRequest('POST', 'admin/communications', payload)
      .done(function (response) {
        var result = response && response.data ? response.data : {};
        closeCommunicationModal();
        if (window.showToast) window.showToast('Communication processed',
          Number(result.delivered_count || 0) + ' delivered, ' + Number(result.failed_count || 0) + ' failed for ' + Number(result.recipient_count || 0) + ' recipient(s).');
        loadCommunicationSummary();
        loadDeliveryActivity();
      })
      .fail(function (xhr) {
        communicationState.sending = false;
        if (submit) { submit.disabled = false; submit.textContent = 'Queue message'; }
        if (window.showToast) window.showToast('Send communication', templateError(xhr));
      });
  }

  function templateError(xhr) {
    var response = xhr && xhr.responseJSON ? xhr.responseJSON : {};
    if (response.errors) {
      var field = Object.keys(response.errors)[0];
      if (field && response.errors[field] && response.errors[field][0]) return response.errors[field][0];
    }
    if (response.message) return response.message;
    if (xhr && xhr.status === 401) return 'Your session has expired. Please sign in again.';
    if (xhr && xhr.status === 403) return 'Admin access is required.';
    return 'Unable to load message templates. Please try again.';
  }

  function templateName(code, rows) {
    var named = rows.find(function (row) { return row.subject; });
    if (named) return named.subject;
    return String(code || '').replace(/[._-]+/g, ' ').replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
  }

  function selectedLocale() {
    var selector = document.querySelector('.language-control select');
    var selectedText = selector && selector.options[selector.selectedIndex] ? selector.options[selector.selectedIndex].text : '';
    var languageCode = selectedText.split(/[\s·-]+/)[0].toLowerCase();
    return templateState.locales.find(function (locale) {
      var code = String(locale.code || '').toLowerCase();
      return code === languageCode || code.indexOf(languageCode + '-') === 0;
    }) || null;
  }

  function loadTemplateLocales() {
    templateRequest('GET', 'masters/locales')
      .done(function (response) {
        templateState.locales = response && Array.isArray(response.data) ? response.data : [];
      });
  }

  function buildTemplateGroups(rows) {
    var latest = {};
    rows.forEach(function (row) {
      var key = String(row.code) + '|' + String(row.locale_id) + '|' + String(row.channel);
      var current = latest[key];
      if (!current || Number(row.version) > Number(current.version)) latest[key] = row;
    });

    var groups = {};
    Object.keys(latest).forEach(function (key) {
      var row = latest[key];
      var groupKey = String(row.code) + '|' + String(row.locale_id);
      if (!groups[groupKey]) groups[groupKey] = {
        key: groupKey,
        code: row.code,
        locale_id: Number(row.locale_id),
        locale_code: row.locale_code || '',
        channels: {},
        versions: [],
        delivery_count: 0
      };
      groups[groupKey].channels[row.channel] = row;
      groups[groupKey].versions.push(row);
      groups[groupKey].delivery_count += Number(row.delivery_count || 0);
      if (!groups[groupKey].locale_code && row.locale_code) groups[groupKey].locale_code = row.locale_code;
    });

    return Object.keys(groups).map(function (key) {
      var group = groups[key];
      group.name = templateName(group.code, group.versions);
      group.channelNames = Object.keys(group.channels).filter(function (channel) {
        return group.channels[channel].state !== 'archived';
      });
      group.maxVersion = group.versions.reduce(function (max, row) { return Math.max(max, Number(row.version || 0)); }, 0);
      return group;
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  function loadTemplatePage(pageNumber, rows) {
    if (pageNumber === 1) {
      var grid = page.querySelector('#templateGrid');
      if (grid) grid.textContent = 'Loading message templates...';
    }
    templateRequest('GET', 'admin/notification-templates', { per_page: 100, page: pageNumber })
      .done(function (response) {
        var pageData = response && response.data ? response.data : {};
        var pageRows = Array.isArray(pageData.data) ? pageData.data : [];
        rows = rows.concat(pageRows);
        if (Number(pageData.current_page || pageNumber) < Number(pageData.last_page || pageNumber)) {
          loadTemplatePage(pageNumber + 1, rows);
          return;
        }
        templateState.rows = rows;
        templateState.groups = buildTemplateGroups(rows);
        renderMessageTemplates();
      })
      .fail(function (xhr) {
        var grid = page.querySelector('#templateGrid');
        if (grid) grid.textContent = templateError(xhr);
        if (window.showToast) window.showToast('Message templates', templateError(xhr));
      });
  }

  function renderMessageTemplates() {
    var grid = page.querySelector('#templateGrid');
    if (!grid) return;
    if (!templateState.groups.length) {
      grid.textContent = 'No message templates are available.';
      return;
    }
    grid.innerHTML = templateState.groups.map(function (group) {
      var channelNames = group.channelNames.map(function (channel) { return channel.toUpperCase(); }).join(' + ') || 'No active channels';
      return '<div class="template-card">' +
        '<span data-icon="bell"></span>' +
        '<strong>' + safe(group.name) + '</strong>' +
        '<small>' + safe(channelNames) + ' • ' + Number(group.delivery_count).toLocaleString() + ' sent</small>' +
        '<div class="row-actions">' +
          '<button class="row-action" type="button" data-template-edit="' + safe(group.key) + '">Edit</button>' +
          '<button class="history-btn" type="button" data-template-history="' + safe(group.key) + '">History</button>' +
        '</div>' +
      '</div>';
    }).join('');
    if (typeof window.hydrate === 'function') window.hydrate(grid);
  }

  function openTemplateModal(group, historyOnly) {
    if (!templateModal || !templateBody || !group) return;
    templateState.activeGroup = group;
    var title = document.querySelector('#notificationTemplateTitle');
    var eyebrow = document.querySelector('#notificationTemplateEyebrow');
    var saveButton = document.querySelector('#saveNotificationTemplate');
    var channels = ['email', 'push', 'sms', 'whatsapp'];

    if (historyOnly) {
      if (title) title.textContent = group.name + ' history';
      if (eyebrow) eyebrow.textContent = 'MESSAGE TEMPLATE HISTORY';
      if (saveButton) saveButton.hidden = true;
      var versions = templateState.rows.filter(function (row) {
        return String(row.code) === String(group.code) && Number(row.locale_id) === Number(group.locale_id);
      }).sort(function (a, b) {
        if (a.channel !== b.channel) return a.channel.localeCompare(b.channel);
        return Number(b.version) - Number(a.version);
      });
      templateBody.innerHTML = '<div class="profile-table"><table><thead><tr><th>Channel</th><th>Version</th><th>Status</th><th>Updated</th></tr></thead><tbody>' +
        versions.map(function (row) {
          return '<tr><td>' + safe(row.channel) + '</td><td>' + safe(row.version) + '</td><td>' + safe(row.state) + '</td><td>' + safe(row.updated_at || row.created_at || '—') + '</td></tr>';
        }).join('') +
        '</tbody></table></div>';
    } else {
      if (title) title.textContent = group.name;
      if (eyebrow) eyebrow.textContent = 'MESSAGE TEMPLATE';
      if (saveButton) {
        saveButton.hidden = false;
        saveButton.textContent = 'Save new version';
      }
      var firstVersion = group.versions[0] || {};
      var bodyValue = firstVersion.body || '';
      var statuses = group.versions.map(function (row) { return row.state; }).filter(function (value, index, list) { return list.indexOf(value) === index; });
      var statusText = statuses.map(function (value) { return value === 'published' ? 'Published' : value.charAt(0).toUpperCase() + value.slice(1); }).join(', ') || 'Draft';
      var localeLabel = localeName(group.locale_code, group.locale_id);
      templateBody.innerHTML = '<div class="template-editor">' +
        '<div class="editor-form">' +
          '<label for="notificationTemplateName">Template name</label>' +
          '<input id="notificationTemplateName" type="text" value="' + safe(group.name) + '">' +
          '<label>Delivery channels</label>' +
          '<div class="channel-checks">' + channels.map(function (channel) {
            var checked = group.channelNames.indexOf(channel) !== -1 ? ' checked' : '';
            return '<label><input type="checkbox" name="template_channels[]" value="' + channel + '"' + checked + '> ' + channel.toUpperCase() + '</label>';
          }).join('') + '</div>' +
          '<label for="notificationTemplateMessage">Message content</label>' +
          '<textarea id="notificationTemplateMessage">' + safe(bodyValue) + '</textarea>' +
          '<label>Language and approval</label>' +
          '<div class="profile-detail-grid"><div><small>LANGUAGE</small><strong>' + safe(localeLabel) + '</strong></div>' +
          '<div><small>VERSION</small><strong>' + safe(group.maxVersion) + '</strong></div>' +
          '<div><small>STATUS</small><strong>' + safe(statusText) + '</strong></div></div>' +
        '</div>' +
        '<aside class="message-preview"><h3>Patient preview</h3><p class="profile-note">Preview updates as you edit the content.</p>' +
          '<div class="phone-preview"><div class="phone-screen"><strong>ENERSCI Care</strong><div class="message-bubble">' +
            '<strong id="notificationTemplatePreviewTitle">' + safe(group.name) + '</strong>' +
            '<p id="notificationTemplatePreviewBody">' + safe(bodyValue) + '</p><small>Now • Secure message</small>' +
          '</div></div></div></aside></div>';
      var nameInput = templateBody.querySelector('#notificationTemplateName');
      var messageInput = templateBody.querySelector('#notificationTemplateMessage');
      nameInput.addEventListener('input', function () {
        var preview = templateBody.querySelector('#notificationTemplatePreviewTitle');
        if (preview) preview.textContent = nameInput.value;
      });
      messageInput.addEventListener('input', function () {
        var preview = templateBody.querySelector('#notificationTemplatePreviewBody');
        if (preview) preview.textContent = messageInput.value;
      });
    }

    templateModal.classList.add('open');
    templateModal.setAttribute('aria-hidden', 'false');
    var backdrop = document.querySelector('#backdrop');
    if (backdrop) backdrop.classList.add('show');
  }

  function localeName(code, id) {
    var locale = templateState.locales.find(function (item) { return String(item.code) === String(code); });
    if (locale && locale.name) return locale.name;
    if (code === 'en') return 'English';
    if (code === 'sw') return 'Swahili';
    return code || String(id || '');
  }

  function openNewTemplateModal() {
    if (!templateModal || !templateBody) return;
    var locale = selectedLocale();
    templateState.activeGroup = null;
    var title = document.querySelector('#notificationTemplateTitle');
    var eyebrow = document.querySelector('#notificationTemplateEyebrow');
    var saveButton = document.querySelector('#saveNotificationTemplate');
    if (title) title.textContent = 'New message template';
    if (eyebrow) eyebrow.textContent = 'MESSAGE TEMPLATE';
    if (saveButton) {
      saveButton.hidden = false;
      saveButton.disabled = false;
      saveButton.textContent = 'Create template';
    }
    var localeLabel = locale ? locale.name : 'Select a supported language in the header';
    templateBody.innerHTML = '<div class="template-editor">' +
      '<div class="editor-form">' +
        '<label for="notificationTemplateName">Template name</label>' +
        '<input id="notificationTemplateName" type="text" value="">' +
        '<label>Delivery channels</label>' +
        '<div class="channel-checks">' + ['email', 'push', 'sms', 'whatsapp'].map(function (channel) {
          return '<label><input type="checkbox" name="template_channels[]" value="' + channel + '"> ' + channel.toUpperCase() + '</label>';
        }).join('') + '</div>' +
        '<label for="notificationTemplateMessage">Message content</label>' +
        '<textarea id="notificationTemplateMessage"></textarea>' +
        '<label>Language and approval</label>' +
        '<div class="profile-detail-grid"><div><small>LANGUAGE</small><strong>' + safe(localeLabel) + '</strong></div>' +
        '<div><small>VERSION</small><strong>New</strong></div>' +
        '<div><small>STATUS</small><strong>Draft</strong></div></div>' +
      '</div>' +
      '<aside class="message-preview"><h3>Patient preview</h3><p class="profile-note">Preview updates as you edit the content.</p>' +
        '<div class="phone-preview"><div class="phone-screen"><strong>ENERSCI Care</strong><div class="message-bubble">' +
          '<strong id="notificationTemplatePreviewTitle"></strong><p id="notificationTemplatePreviewBody"></p><small>Now • Secure message</small>' +
        '</div></div></div></aside></div>';
    var nameInput = templateBody.querySelector('#notificationTemplateName');
    var messageInput = templateBody.querySelector('#notificationTemplateMessage');
    nameInput.addEventListener('input', function () {
      var preview = templateBody.querySelector('#notificationTemplatePreviewTitle');
      if (preview) preview.textContent = nameInput.value;
    });
    messageInput.addEventListener('input', function () {
      var preview = templateBody.querySelector('#notificationTemplatePreviewBody');
      if (preview) preview.textContent = messageInput.value;
    });
    templateModal.classList.add('open');
    templateModal.setAttribute('aria-hidden', 'false');
    var backdrop = document.querySelector('#backdrop');
    if (backdrop) backdrop.classList.add('show');
  }

  function closeTemplateModal() {
    if (!templateModal) return;
    templateModal.classList.remove('open');
    templateModal.setAttribute('aria-hidden', 'true');
    var backdrop = document.querySelector('#backdrop');
    if (backdrop) backdrop.classList.remove('show');
  }

  function submitDraftUpdates(updates, index, completed, failed) {
    if (index >= updates.length) {
      completed();
      return;
    }
    var update = updates[index];
    templateRequest('PATCH', 'admin/notification-templates/' + encodeURIComponent(update.id), {
      subject: update.subject,
      body: update.body
    }).done(function () {
      submitDraftUpdates(updates, index + 1, completed, failed);
    }).fail(failed);
  }

  function saveTemplate(event) {
    event.preventDefault();
    if (templateState.saving) return;
    var group = templateState.activeGroup;
    var nameInput = templateBody.querySelector('#notificationTemplateName');
    var messageInput = templateBody.querySelector('#notificationTemplateMessage');
    var selected = [...templateBody.querySelectorAll('input[name="template_channels[]"]:checked')].map(function (input) { return input.value; });
    var name = nameInput ? nameInput.value.trim() : '';
    var body = messageInput ? messageInput.value.trim() : '';
    if (!name || !body || !selected.length) {
      if (window.showToast) window.showToast('Message templates', 'Enter a name and message, and select at least one channel.');
      return;
    }

    if (!group) {
      var locale = selectedLocale();
      if (!locale) {
        if (window.showToast) window.showToast('Message templates', 'The selected language is not configured as an active locale.');
        return;
      }
      var code = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').substring(0, 80);
      if (!code) {
        if (window.showToast) window.showToast('Message templates', 'Enter a template name that can be used to create its code.');
        return;
      }
      var newTemplate = {
        code: code,
        locale_id: Number(locale.id),
        channels: selected,
        subject: name,
        body: body
      };
      templateState.saving = true;
      var createButton = document.querySelector('#saveNotificationTemplate');
      if (createButton) { createButton.disabled = true; createButton.textContent = 'Saving...'; }
      templateRequest('POST', 'admin/notification-templates', newTemplate)
        .done(function () {
          templateState.saving = false;
          closeTemplateModal();
          if (window.showToast) window.showToast('Message templates', 'Template created as draft versions for the selected channels.');
          loadTemplatePage(1, []);
        })
        .fail(function (xhr) {
          templateState.saving = false;
          if (createButton) { createButton.disabled = false; createButton.textContent = 'Create template'; }
          if (window.showToast) window.showToast('Message templates', templateError(xhr));
        });
      return;
    }

    var updates = [];
    var createChannels = [];
    selected.forEach(function (channel) {
      var current = group.channels[channel];
      if (current && current.state === 'draft') updates.push({ id: current.id, subject: name, body: body });
      else createChannels.push(channel);
    });

    var saveButton = document.querySelector('#saveNotificationTemplate');
    templateState.saving = true;
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Saving...'; }

    function finishSave() {
      templateState.saving = false;
      if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Save new version'; }
      closeTemplateModal();
      var message = 'Template changes were saved as draft versions.';
      var omittedChannels = group.channelNames.filter(function (channel) { return selected.indexOf(channel) === -1; });
      if (omittedChannels.length) message += ' Unselected channels remain unchanged; this API does not archive channels.';
      if (window.showToast) window.showToast('Message templates', message);
      loadTemplatePage(1, []);
    }

    function createNextVersions() {
      if (!createChannels.length) { finishSave(); return; }
      templateRequest('POST', 'admin/notification-templates', {
        code: group.code,
        locale_id: group.locale_id,
        channels: createChannels,
        subject: name,
        body: body
      }).done(finishSave).fail(function (xhr) {
        templateState.saving = false;
        if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Save new version'; }
        if (window.showToast) window.showToast('Message templates', templateError(xhr));
      });
    }

    submitDraftUpdates(updates, 0, createNextVersions, function (xhr) {
      templateState.saving = false;
      if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'Save new version'; }
      if (window.showToast) window.showToast('Message templates', templateError(xhr));
    });
  }

  function findTemplateGroup(key) {
    return templateState.groups.find(function (group) { return group.key === key; });
  }

  document.querySelector('#manageMessageTemplates')?.addEventListener('click', function () {
    openNewTemplateModal();
  });
  document.querySelector('#saveNotificationRules')?.addEventListener('click', saveNotificationRules);
  page.addEventListener('click', function (event) {
    var edit = event.target.closest('[data-template-edit]');
    if (edit) {
      var group = findTemplateGroup(edit.getAttribute('data-template-edit'));
      if (group) openTemplateModal(group, false);
      return;
    }
    var history = event.target.closest('[data-template-history]');
    if (history) {
      var historyGroup = findTemplateGroup(history.getAttribute('data-template-history'));
      if (historyGroup) openTemplateModal(historyGroup, true);
    }
  });
  document.querySelector('#notificationTemplateForm')?.addEventListener('submit', saveTemplate);
  document.querySelector('#closeNotificationTemplate')?.addEventListener('click', closeTemplateModal);
  document.querySelector('#cancelNotificationTemplate')?.addEventListener('click', closeTemplateModal);
  templateModal?.addEventListener('click', function (event) { if (event.target === templateModal) closeTemplateModal(); });
  document.querySelector('#sendCommunicationForm')?.addEventListener('submit', submitCommunication);
  document.querySelector('#closeSendCommunication')?.addEventListener('click', closeCommunicationModal);
  document.querySelector('#cancelSendCommunication')?.addEventListener('click', closeCommunicationModal);
  communicationModal?.addEventListener('click', function (event) { if (event.target === communicationModal) closeCommunicationModal(); });
  communicationBody?.addEventListener('change', function (event) {
    if (event.target.id === 'communicationAudience') loadAudienceTarget();
    if (event.target.id === 'communicationChannel') loadCommunicationTemplates();
    if (event.target.id === 'communicationTemplate') applyCommunicationTemplate();
  });
  page.addEventListener('click', function (event) {
    var sendButton = event.target.closest('[data-modal="messageModal"]');
    if (sendButton) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showCommunicationModal();
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && templateModal?.classList.contains('open')) closeTemplateModal();
    if (event.key === 'Escape' && communicationModal?.classList.contains('open')) closeCommunicationModal();
  });

  if (window.apiCallUrl && window.apiToken) {
    loadTemplateLocales();
    loadTemplatePage(1, []);
    loadCommunicationSummary();
    loadDeliveryActivity();
    loadNotificationRules();
  }
  else {
    var summaryValues = page.querySelectorAll('.compact-metrics .metric-card h3');
    if (summaryValues.length >= 4) {
      summaryValues[0].textContent = '0';
      summaryValues[1].textContent = '0.0%';
      summaryValues[2].textContent = '0.0%';
      summaryValues[3].textContent = '0';
    }
    var templateGrid = page.querySelector('#templateGrid');
    if (templateGrid) templateGrid.textContent = 'Sign in with an admin account to load templates.';
    if (window.showToast) window.showToast('Message templates', 'Sign in with an admin account to load templates.');
  }

  const seed = {
    cardiologists: { target: '#doctorRows', rows: [['Dr. Joyce Mrema', 'MCT-45821', 'Dar es Salaam', 'Available', '842', '4.9', 'Verified'], ['Dr. Amani Kweka', 'MCT-39102', 'Arusha', 'In consultation', '716', '4.8', 'Verified'], ['Dr. Sophia Nnko', 'MCT-51287', 'Dodoma', 'Available', '604', '4.9', 'Verified'], ['Dr. Leah Kimaro', 'MCT-53641', 'Kilimanjaro', 'Pending review', '0', '—', 'Pending']] },
    consultations: { target: '#consultRows', rows: [['CON-10482', 'Joseph Mushi', 'Chest discomfort • Urgent', '2 min ago', 'Unassigned', 'Paid', 'Waiting'], ['CON-10481', 'Rehema Nyerere', 'Palpitations • Priority', '5 min ago', 'Dr. Joyce Mrema', 'Paid', 'Assigned'], ['CON-10476', 'Fatma Hassan', 'Abnormal ECG • Priority', '18:40', 'Dr. Amani Kweka', 'Paid', 'Live'], ['CON-10461', 'Salim Kassim', 'Follow-up • Routine', '17:30', 'Dr. Sophia Nnko', 'Paid', 'Report due']] },
    emergency: { target: '#emergencyRows', rows: [['ALT-0284', 'Joseph Mushi • Arusha', 'Irregular rhythm', 'Critical', '01:42', 'Dr. Joyce Mrema', 'Moshi Referral Hospital', 'Open'], ['ALT-0281', 'Amina Said • Zanzibar', 'High heart rate', 'High', '08:16', 'Dr. Amani Kweka', 'Mnazi Mmoja Hospital', 'Open'], ['ALT-0279', 'Peter Mwakalebela • Mbeya', 'Signal review', 'Resolved', '14:02', 'Dr. Sophia Nnko', 'Mbeya Zonal Hospital']] },
    facilities: { target: '#facilityNetworkRows', rows: [['Muhimbili National Hospital', 'Hospital • Dar es Salaam', 'Emergency, ECG, Specialist', '24', 'Remote support', 'Active'], ['Arusha Cardiac Centre', 'Medical centre • Arusha', 'ECG, Consultation', '8', 'Remote support', 'Active'], ['Mlimani Dispensary', 'Dispensary • Dodoma', 'ECG', '2', 'On request', 'Review']] },
    patients: { target: '#patientRows', rows: [['Fatma Hassan', 'PT-002984', 'Dar es Salaam', 'Today, 18:42', 'Good signal', 'Active'], ['Joseph Mushi', 'PT-003117', 'Arusha', 'Today, 17:28', 'Needs review', 'Active'], ['Rehema Nyerere', 'PT-001842', 'Dodoma', 'Today, 16:54', 'Good signal', 'Active']] },
    ecg: { target: '#recordingRows', rows: [['ECG-88412', 'Fatma Hassan', 'Good signal', '72 BPM', 'Live'], ['ECG-88411', 'Joseph Mushi', 'Review needed', '108 BPM', 'Queued'], ['ECG-88408', 'Rehema Nyerere', 'Good signal', '76 BPM', 'Complete']] }
  };
  const config = seed['notifications'];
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
  if ('notifications' === 'analytics') {
    const chart = $('#demandChart');
    if (chart && !chart.children.length) chart.innerHTML = [68, 74, 61, 82, 88, 77, 96, 84, 91, 100, 86, 93].map((height, i) => `<div title="Week ${i + 1}"><i style="height:${height}%"></i><em style="height:${height - 12}%"></em><span>${i + 1}</span></div>`).join('');
  }
  let seconds = 38;
  if ('notifications' === 'ecg') window.setInterval(() => { const node = $('#elapsed'); if (node) { seconds++; node.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; } }, 1000);
  page.addEventListener('click', event => {
    const action = event.target.closest('.demo-action, [data-emergency-new], [data-facility-onboard], [data-modal], [data-message]');
    if (action) { event.preventDefault(); notify(action.dataset.message || action.textContent.trim() || 'Demo action completed.'); }
    const tab = event.target.closest('[data-tab], .tabs button');
    if (tab && !tab.hasAttribute('data-status') && !tab.hasAttribute('data-emergency-filter')) { tab.parentElement.querySelectorAll('button').forEach(item => item.classList.remove('active')); tab.classList.add('active'); }
  });
  const title = page.querySelector('.page-head h2')?.textContent.trim();
  const crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title;
})();
