jQuery(function ($) {
  'use strict';

  // verify accepted fields per resource with the backend
  function simpleMaster(label, singular, resource) {
    return {
      label: label,
      singular: singular,
      resource: resource,
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' }
      ]
    };
  }

  function sortedMaster(label, singular, resource) {
    return {
      label: label,
      singular: singular,
      resource: resource,
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'sort_order', label: 'Sort order', type: 'number', required: false, min: 0 }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'sort_order', label: 'Sort order' }
      ]
    };
  }

  var MASTERS = {
    application_decision_reasons: simpleMaster('Application decision reasons', 'Decision reason', 'application-decision-reasons'),
    cancellation_reason_codes: simpleMaster('Cancellation reason codes', 'Cancellation reason', 'cancellation-reasons'),
    clinical_dispositions: {
      label: 'Clinical dispositions',
      singular: 'Clinical disposition',
      resource: 'clinical-dispositions',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'requires_referral', label: 'Requires referral', type: 'checkbox', required: false }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'requires_referral', label: 'Requires referral', type: 'boolean' }
      ]
    },
    countries: simpleMaster('Countries', 'Country', 'countries'),
    currencies: {
      label: 'Currencies',
      singular: 'Currency',
      resource: 'currencies',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true, placeholder: 'TZS' },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'minor_unit', label: 'Minor unit', type: 'number', required: true, min: 0, max: 4 }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'minor_unit', label: 'Minor unit' }
      ]
    },
    data_rights_request_types: simpleMaster('Data rights request types', 'Request type', 'data-rights-request-types'),
    decline_reason_codes: simpleMaster('Decline reason codes', 'Decline reason', 'decline-reasons'),
    device_models: {
      label: 'Device models',
      singular: 'Device model',
      resource: 'device-models',
      fields: [
        {
          key: 'vendor_id',
          label: 'Device vendor',
          type: 'select',
          required: true,
          rowObjectKey: 'vendor',
          lookup: {
            resource: 'device-vendors',
            valueKey: 'id',
            labelKey: 'name',
            emptyHint: 'Add a device vendor first in Core master'
          }
        },
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'vendor_id', label: 'Vendor', rowObjectKey: 'vendor', lookupResource: 'device-vendors' }
      ]
    },
    device_vendors: simpleMaster('Device vendors', 'Device vendor', 'device-vendors'),
    districts: {
      label: 'Districts',
      singular: 'District',
      resource: 'districts',
      fields: [
        {
          key: 'region_id',
          label: 'Region',
          type: 'select',
          required: true,
          rowObjectKey: 'region',
          lookup: {
            resource: 'regions',
            valueKey: 'id',
            labelKey: 'name',
            emptyHint: 'Add a region first in Core master'
          }
        },
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'region_id', label: 'Region', rowObjectKey: 'region', lookupResource: 'regions' }
      ]
    },
    emergency_trigger_types: simpleMaster('Emergency trigger types', 'Trigger type', 'emergency-trigger-types'),
    emergency_urgency_levels: sortedMaster('Emergency urgency levels', 'Urgency level', 'emergency-urgency-levels'),
    export_formats: simpleMaster('Export formats', 'Export format', 'export-formats'),
    facility_capabilities: simpleMaster('Facility capabilities', 'Facility capability', 'facility-capabilities'),
    facility_types: simpleMaster('Facility types', 'Facility type', 'facility-types'),
    field_document_types: {
      label: 'Field document types',
      singular: 'Document type',
      resource: 'field-document-types',
      fields: [
        {
          key: 'application_type',
          label: 'Application type',
          type: 'select',
          required: true,
          readOnlyOnEdit: true,
          options: [
            { value: 'agent', label: 'Agent' },
            { value: 'driver', label: 'Driver' }
          ]
        },
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'required', label: 'Required document', type: 'checkbox', required: false }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'application_type', label: 'Application type' },
        { key: 'required', label: 'Required', type: 'boolean' }
      ]
    },
    languages: simpleMaster('Languages', 'Language', 'languages'),
    locales: {
      label: 'Locales',
      singular: 'Locale',
      resource: 'locales',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true, placeholder: 'en-TZ' },
        { key: 'name', label: 'Name', type: 'text', required: true },
        {
          key: 'fallback_code',
          label: 'Fallback locale',
          type: 'select',
          required: false,
          lookup: {
            resource: 'locales',
            valueKey: 'code',
            labelKey: 'name',
            emptyHint: 'Add a locale first in Core master'
          }
        }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'fallback_code', label: 'Fallback' }
      ]
    },
    measurement_units: {
      label: 'Measurement units',
      singular: 'Measurement unit',
      resource: 'measurement-units',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'symbol', label: 'Symbol', type: 'text', required: false, placeholder: 'bpm' }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'symbol', label: 'Symbol' }
      ]
    },
    medical_item_types: simpleMaster('Medical item types', 'Medical item type', 'medical-item-types'),
    notification_categories: simpleMaster('Notification categories', 'Notification category', 'notification-categories'),
    payment_methods: {
      label: 'Payment methods',
      singular: 'Payment method',
      resource: 'payment-methods',
      fields: [
        {
          key: 'provider_id',
          label: 'Payment provider',
          type: 'select',
          required: false,
          rowObjectKey: 'provider',
          lookup: {
            resource: 'payment-providers',
            valueKey: 'id',
            labelKey: 'name',
            emptyHint: 'Add a payment provider first in Core master'
          }
        },
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'provider_id', label: 'Provider', rowObjectKey: 'provider', lookupResource: 'payment-providers' }
      ]
    },
    payment_providers: {
      label: 'Payment providers',
      singular: 'Payment provider',
      resource: 'payment-providers',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        {
          key: 'environment',
          label: 'Environment',
          type: 'select',
          required: false,
          options: [
            { value: 'sandbox', label: 'Sandbox' },
            { value: 'production', label: 'Production' }
          ]
        }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'environment', label: 'Environment' }
      ]
    },
    policy_types: {
      label: 'Policy types',
      singular: 'Policy type',
      resource: 'policy-types',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'requires_acceptance', label: 'Requires acceptance', type: 'checkbox', required: false }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'requires_acceptance', label: 'Requires acceptance', type: 'boolean' }
      ]
    },
    referral_service_types: simpleMaster('Referral service types', 'Referral service type', 'referral-service-types'),
    regions: {
      label: 'Regions',
      singular: 'Region',
      resource: 'regions',
      fields: [
        {
          key: 'country_id',
          label: 'Country',
          type: 'select',
          required: true,
          rowObjectKey: 'country',
          lookup: {
            resource: 'countries',
            valueKey: 'id',
            labelKey: 'name',
            emptyHint: 'Add a country first in Core master'
          }
        },
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'country_id', label: 'Country', rowObjectKey: 'country', lookupResource: 'countries' }
      ]
    },
    relationship_types: sortedMaster('Relationship types', 'Relationship type', 'relationship-types'),
    service_tiers: {
      label: 'Service tiers',
      singular: 'Service tier',
      resource: 'service-tiers',
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true, readOnlyOnEdit: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'summary', label: 'Summary', type: 'text', required: false },
        { key: 'sla_minutes', label: 'Response target (minutes)', type: 'number', required: false, min: 1 },
        { key: 'consultation_duration_minutes', label: 'Consultation duration (minutes)', type: 'number', required: true, min: 5, max: 240 },
        { key: 'specialty_ids', label: 'Linked specialties', type: 'select', multiple: true, required: true, rowArrayKey: 'specialties', lookup: { resource: 'specialties', valueKey: 'id', labelKey: 'name', emptyHint: 'Add at least one active specialty first.' } }
      ],
      columns: [
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name' },
        { key: 'consultation_duration_minutes', label: 'Duration (min)' },
        { key: 'specialties', label: 'Linked specialties', rowArrayKey: 'specialties' },
        { key: 'is_enabled', label: 'Status', type: 'boolean' }
      ]
    },
    service_modes: simpleMaster('Service modes', 'Service mode', 'service-modes'),
    share_data_categories: simpleMaster('Share data categories', 'Share data category', 'share-data-categories'),
    specialties: sortedMaster('Specialties', 'Specialty', 'specialties'),
    support_categories: simpleMaster('Support categories', 'Support category', 'support-categories'),
    support_priorities: sortedMaster('Support priorities', 'Support priority', 'support-priorities')
  };

  //  State
  var state = {
    masterKey: 'locales',
    page: 1,
    paginator: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
    rows: [],
    search: '',
    status: 'all',
    editingRow: null,
    saving: false,
    lookupCache: {}
  };

  // Helpers
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isActive(value) {
    return Number(value) === 1;
  }

  function isRowActive(row) {
    return isActive(row && row.is_enabled !== undefined ? row.is_enabled : row && row.is_active);
  }

  function currentMaster() {
    return MASTERS[state.masterKey];
  }

  function extractError(xhr) {
    if (!xhr) {
      return 'Request failed. Please try again.';
    }
    var json = xhr.responseJSON;
    if (json && json.errors && typeof json.errors === 'object') {
      var firstKey = Object.keys(json.errors)[0];
      if (firstKey && Array.isArray(json.errors[firstKey]) && json.errors[firstKey].length) {
        return json.errors[firstKey][0];
      }
    }
    if (json && json.message) {
      return json.message;
    }
    if (xhr.status === 404) {
      return 'This master is not available on the API yet.';
    }
    if (xhr.status === 403) {
      return 'Admin access is required for this action.';
    }
    if (xhr.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }
    return 'Unable to complete the request (HTTP ' + (xhr.status || 0) + ').';
  }

  function formatCell(row, col) {
    if (col.type === 'boolean') {
      return isActive(row[col.key])
        ? '<span class="green-pill">Yes</span>'
        : '<span class="amber-pill">No</span>';
    }
    if (col.rowObjectKey && row[col.rowObjectKey]) {
      return esc(row[col.rowObjectKey].name || row[col.rowObjectKey].code || '—');
    }
    if (col.rowArrayKey && Array.isArray(row[col.rowArrayKey])) {
      return esc(row[col.rowArrayKey].map(function (item) { return item.name || item.code || ''; }).filter(Boolean).join(', ') || '—');
    }
    if (col.lookupResource && row[col.key] !== null && row[col.key] !== undefined && row[col.key] !== '') {
      var list = state.lookupCache[col.lookupResource] || [];
      var match = list.find(function (item) {
        return Number(item.id) === Number(row[col.key]);
      });
      if (match) {
        return esc(match.name);
      }
    }
    var val = row[col.key];
    return val === null || val === undefined || val === '' ? '—' : esc(val);
  }

  //  API calls
  function apiRequest(method, path, data) {
    var options = {
      url: window.apiCallUrl + path,
      method: method,
      headers: {
        Authorization: 'Bearer ' + (window.apiToken || ''),
        Accept: 'application/json'
      }
    };
    if (data !== undefined && data !== null) {
      options.data = data;
    }
    return $.ajax(options);
  }

  function fetchLookup(resource) {
    if (Array.isArray(state.lookupCache[resource])) {
      return $.Deferred().resolve(state.lookupCache[resource]).promise();
    }

    var deferred = $.Deferred();

    function handleSuccess(res) {
      var rows = Array.isArray(res && res.data) ? res.data : [];
      state.lookupCache[resource] = rows;
      deferred.resolve(rows);
    }

    apiRequest('GET', 'masters/' + resource)
      .done(handleSuccess)
      .fail(function () {
        apiRequest('GET', 'admin/masters/' + resource)
          .done(handleSuccess)
          .fail(function () {
            deferred.reject();
          });
      });

    return deferred.promise();
  }

  function loadList(page) {
    var master = currentMaster();
    state.page = page || 1;
    hideListError();
    renderLoading();

    apiRequest('GET', 'admin/masters/' + master.resource + '?page=' + state.page)
      .done(function (res) {
        state.rows = Array.isArray(res && res.data) ? res.data : [];
        state.paginator = {
          current_page: Number(res && res.current_page) || 1,
          last_page: Number(res && res.last_page) || 1,
          total: Number(res && res.total) || state.rows.length,
          from: Number(res && res.from) || 0,
          to: Number(res && res.to) || 0
        };
        renderSummary();
        renderTable();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        state.paginator = { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
        renderSummary();
        renderPager();
        var msg = xhr.status === 404
          ? 'This master is not available on the API yet.'
          : extractError(xhr);
        showListError(msg);
        renderErrorRow(msg);
      });
  }

  //  Render list
  function hideListError() {
    $('#listError').removeClass('show').text('');
  }

  function showListError(message) {
    $('#listError').text(message).addClass('show');
  }

  function renderMasterOptions() {
    var keys = Object.keys(MASTERS).sort(function (a, b) {
      return MASTERS[a].label.localeCompare(MASTERS[b].label);
    });
    var html = keys.map(function (key) {
      var selected = key === state.masterKey ? ' selected' : '';
      return '<option value="' + esc(key) + '"' + selected + '>' + esc(MASTERS[key].label) + '</option>';
    }).join('');
    $('#masterSelect').html(html);
    initSelect2($('#masterSelect'), { width: 'resolve' });
    updateAddButtonLabel();
  }

  function updateAddButtonLabel() {
    $('#addMasterLabel').text('Add ' + currentMaster().singular);
  }

  function renderSummary() {
    var active = 0;
    var inactive = 0;
    state.rows.forEach(function (row) {
      if (isRowActive(row)) {
        active += 1;
      } else {
        inactive += 1;
      }
    });
    $('#totalCount').text(state.paginator.total);
    $('#activeCount').text(active);
    $('#inactiveCount').text(inactive);
  }

  function renderHeader() {
    var cols = currentMaster().columns;
    var html = '<tr>' +
      cols.map(function (col) {
        return '<th>' + esc(col.label) + '</th>';
      }).join('') +
      '<th>Status</th><th>Action</th></tr>';
    $('#masterHead').html(html);
  }

  function renderLoading() {
    renderHeader();
    var colCount = currentMaster().columns.length + 2;
    $('#masterRows').html('<tr><td colspan="' + colCount + '">Loading ' + esc(currentMaster().label.toLowerCase()) + '...</td></tr>');
  }

  function renderErrorRow(message) {
    renderHeader();
    var colCount = currentMaster().columns.length + 2;
    $('#masterRows').html('<tr><td colspan="' + colCount + '">' + esc(message) + '</td></tr>');
  }

  function getFilteredRows() {
    var query = state.search.trim().toLowerCase();
    return state.rows.filter(function (row) {
      if (state.status !== 'all') {
        var wantActive = state.status === '1';
        if (isRowActive(row) !== wantActive) {
          return false;
        }
      }
      if (!query) {
        return true;
      }
      var codeMatch = String(row.code || '').toLowerCase().indexOf(query) !== -1;
      var nameMatch = String(row.name || '').toLowerCase().indexOf(query) !== -1;
      return codeMatch || nameMatch;
    });
  }

  function renderTable() {
    renderHeader();
    var cols = currentMaster().columns;
    var colCount = cols.length + 2;
    var filtered = getFilteredRows();

    if (!filtered.length) {
      $('#masterRows').html('<tr><td colspan="' + colCount + '">No records yet</td></tr>');
      return;
    }

    var html = filtered.map(function (row) {
      var cells = cols.map(function (col, idx) {
        var cellHtml = formatCell(row, col);
        return '<td>' + (idx === 0 ? '<strong>' + cellHtml + '</strong>' : cellHtml) + '</td>';
      }).join('');

      var active = isRowActive(row);
      var statusPill = active
        ? '<span class="green-pill">Active</span>'
        : '<span class="red-pill">Inactive</span>';

      var actions = '<div class="row-actions">' +
        '<button class="row-action js-edit-row" type="button" data-id="' + esc(row.id) + '">Edit</button>';
      if (active) {
        actions += '<button class="row-action js-deactivate-row" type="button" data-id="' + esc(row.id) + '">Deactivate</button>';
      }
      actions += '</div>';

      return '<tr>' + cells + '<td>' + statusPill + '</td><td>' + actions + '</td></tr>';
    }).join('');

    $('#masterRows').html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total
      : 'Showing <strong>0</strong> of 0';
    $('#pageInfo').html(info);
    $('#pageIndicator').text('Page ' + p.current_page + ' of ' + p.last_page);
    $('#prevPageBtn').prop('disabled', p.current_page <= 1);
    $('#nextPageBtn').prop('disabled', p.current_page >= p.last_page);
  }

  // 6 Render modal form
  function getFieldInitialValue(field, row) {
    if (!row) {
      return field.type === 'checkbox' ? false : '';
    }
    if (field.rowObjectKey && row[field.rowObjectKey]) {
      return row[field.rowObjectKey].id;
    }
    if (field.rowArrayKey && Array.isArray(row[field.rowArrayKey])) {
      return row[field.rowArrayKey].map(function (item) { return item.id; });
    }
    if (row.source_fields && Object.prototype.hasOwnProperty.call(row.source_fields, field.key)) {
      return row.source_fields[field.key] !== null && row.source_fields[field.key] !== undefined ? row.source_fields[field.key] : '';
    }
    return row[field.key] !== null && row[field.key] !== undefined ? row[field.key] : '';
  }

  function initSelect2($el, options) {
    if (!$.fn.select2 || !$el.length) {
      return;
    }
    if ($el.hasClass('select2-hidden-accessible')) {
      $el.select2('destroy');
    }
    $el.select2(options || {});
  }

  function destroyModalSelect2() {
    if (!$.fn.select2) {
      return;
    }
    $('#modalFields select.select2-hidden-accessible').each(function () {
      $(this).select2('destroy');
    });
  }

  function renderModalForm(row) {
    var master = currentMaster();
    var isEdit = Boolean(row);
    state.editingRow = row || null;
    destroyModalSelect2();

    $('#modalTitle').text((isEdit ? 'Edit ' : 'Add ') + master.singular);
    $('#modalError').removeClass('show').text('');

    var html = master.fields.map(function (field) {
      var id = 'field_' + field.key;
      var value = getFieldInitialValue(field, row);
      var disabledAttr = (isEdit && field.readOnlyOnEdit) ? ' disabled' : '';
      var reqMark = field.required ? ' <span class="req-mark">*</span>' : '';

      if (field.type === 'checkbox') {
        var checked = isActive(value) ? ' checked' : '';
        return '<label class="span-2 checkbox-field" for="' + esc(id) + '">' +
          '<input type="checkbox" id="' + esc(id) + '" name="' + esc(field.key) + '"' + checked + disabledAttr + '>' +
          '<span>' + esc(field.label) + reqMark + '</span>' +
          '</label>';
      }

      if (field.type === 'select') {
        var selectedValues = Array.isArray(value) ? value.map(String) : [String(value)];
        var multipleAttr = field.multiple ? ' multiple' : '';
        var selectOptions = field.multiple ? '' : '<option value="">Select ' + esc(field.label.toLowerCase()) + '</option>';
        if (field.lookup) {
          selectOptions = '<option value="">Loading...</option>';
        } else if (Array.isArray(field.options)) {
          selectOptions += field.options.map(function (opt) {
            var sel = selectedValues.indexOf(String(opt.value)) !== -1 ? ' selected' : '';
            return '<option value="' + esc(opt.value) + '"' + sel + '>' + esc(opt.label) + '</option>';
          }).join('');
        }

        return '<label for="' + esc(id) + '">' +
          '<span>' + esc(field.label) + reqMark + '</span>' +
          '<select id="' + esc(id) + '" name="' + esc(field.key) + '"' + multipleAttr + disabledAttr + '>' + selectOptions + '</select>' +
          '<small class="field-hint" id="hint_' + esc(field.key) + '"></small>' +
          '</label>';
      }

      var inputType = field.type === 'number' ? 'number' : 'text';
      var placeholder = field.placeholder ? ' placeholder="' + esc(field.placeholder) + '"' : '';
      var minAttr = field.min !== undefined ? ' min="' + esc(field.min) + '"' : '';
      var maxAttr = field.max !== undefined ? ' max="' + esc(field.max) + '"' : '';

      return '<label for="' + esc(id) + '">' +
        '<span>' + esc(field.label) + reqMark + '</span>' +
        '<input type="' + inputType + '" id="' + esc(id) + '" name="' + esc(field.key) + '" value="' + esc(value) + '"' + placeholder + minAttr + maxAttr + disabledAttr + '>' +
        '</label>';
    }).join('');

    $('#modalFields').html(html);
    renderRecordTranslationFields(master, row);
    openModal();

    master.fields.forEach(function (field) {
      if (field.type !== 'select') {
        return;
      }
      if (field.lookup) {
        populateLookupSelect(field, getFieldInitialValue(field, row), isEdit);
      } else {
        initSelect2($('#field_' + field.key), {
          width: '100%',
          dropdownParent: $('#masterModal'),
          placeholder: 'Select ' + field.label.toLowerCase(),
          multiple: Boolean(field.multiple),
          allowClear: !field.required
        });
      }
    });
  }

  function renderRecordTranslationFields(master, row) {
    var supportedTypes = ['countries', 'regions', 'states', 'districts', 'specialties', 'service-tiers', 'service-modes', 'facility-types', 'facility-capabilities', 'medical-item-types', 'relationship-types', 'measurement-units', 'currencies', 'device-vendors', 'device-models', 'payment-providers', 'payment-methods', 'subscription-plans', 'emergency-trigger-types', 'emergency-urgency-levels', 'clinical-dispositions', 'cancellation-reasons', 'decline-reasons', 'field-document-types', 'application-decision-reasons', 'policy-types', 'data-rights-request-types', 'share-data-categories', 'support-categories', 'support-priorities', 'notification-categories', 'export-formats'];
    if (supportedTypes.indexOf(master.resource) === -1) { $('#recordTranslationPanel').prop('hidden', true); return; }
    var supported = ['name', 'summary', 'address'].filter(function (key) {
      return master.fields.some(function (field) { return field.key === key; });
    });
    var panel = $('#recordTranslationPanel');
    if (!supported.length) { panel.prop('hidden', true); return; }
    panel.prop('hidden', false);
    $('#recordTranslationFields').html(supported.map(function (field) {
      return ['en', 'sv'].map(function (locale) {
        var id = 'record_translation_' + locale + '_' + field;
        return '<label for="' + id + '"><span>' + (locale === 'en' ? 'English' : 'Swedish') + ' · ' + esc(field) + '</span><input id="' + id + '" type="text" maxlength="20000" placeholder="Optional translation"></label>';
      }).join('');
    }).join(''));
    if (!row || !master.resource) return;
    apiRequest('GET', 'admin/content-translations/' + encodeURIComponent(master.resource) + '/' + row.id)
      .done(function (response) {
        var translations = response && response.data && response.data.translations || {};
        supported.forEach(function (field) {
          ['en', 'sv'].forEach(function (locale) {
            $('#record_translation_' + locale + '_' + field).val(translations[locale] && translations[locale][field] || '');
          });
        });
      });
  }

  function collectRecordTranslations() {
    var result = {};
    ['en', 'sv'].forEach(function (locale) {
      var fields = {};
      $('#recordTranslationFields input[id^="record_translation_' + locale + '_"]').each(function () {
        var field = this.id.replace('record_translation_' + locale + '_', '');
        var value = String($(this).val() || '').trim();
        if (value !== '') fields[field] = value;
      });
      if (Object.keys(fields).length) result[locale] = fields;
    });
    return result;
  }

  function populateLookupSelect(field, selectedValue, isEdit) {
    var $select = $('#field_' + field.key);
    var $hint = $('#hint_' + field.key);
    var lookup = field.lookup;
    var lockOnEdit = isEdit && field.readOnlyOnEdit;
    var select2Opts = {
      width: '100%',
      dropdownParent: $('#masterModal'),
      placeholder: 'Select ' + field.label.toLowerCase(),
      multiple: Boolean(field.multiple),
      allowClear: !field.required
    };

    initSelect2($select, select2Opts);

    fetchLookup(lookup.resource)
      .done(function (rows) {
        if (!rows.length) {
          $select.html('<option value="">No options available</option>').prop('disabled', true);
          $hint.text(lookup.emptyHint || 'No records available.');
          initSelect2($select, select2Opts);
          return;
        }
        var selectedValues = Array.isArray(selectedValue) ? selectedValue.map(String) : [String(selectedValue)];
        var opts = (field.multiple ? '' : '<option value="">Select ' + esc(field.label.toLowerCase()) + '</option>') +
          rows.map(function (item) {
            var val = item[lookup.valueKey];
            var lbl = item[lookup.labelKey] || item.code || val;
            var sel = selectedValues.indexOf(String(val)) !== -1 ? ' selected' : '';
            return '<option value="' + esc(val) + '"' + sel + '>' + esc(lbl) + '</option>';
          }).join('');
        $select.html(opts).prop('disabled', lockOnEdit);
        $hint.text('');
        initSelect2($select, select2Opts);
      })
      .fail(function () {
        $select.html('<option value="">Unavailable</option>').prop('disabled', true);
        $hint.text(lookup.emptyHint || 'Could not load options.');
        initSelect2($select, select2Opts);
      });
  }

  function openModal() {
    $('#masterModal').addClass('open').attr('aria-hidden', 'false');
  }

  function closeModal() {
    destroyModalSelect2();
    $('#masterModal').removeClass('open').attr('aria-hidden', 'true');
    state.editingRow = null;
    state.saving = false;
    $('#saveMasterBtn').prop('disabled', false).text('Save');
  }

  //  Actions
  function collectPayload() {
    var master = currentMaster();
    var isEdit = Boolean(state.editingRow);
    var payload = {};
    var missing = [];

    master.fields.forEach(function (field) {
      if (isEdit && field.readOnlyOnEdit) {
        return;
      }
      var $el = $('#field_' + field.key);
      if (field.type === 'checkbox') {
        payload[field.key] = $el.is(':checked') ? 1 : 0;
        return;
      }
      if (field.multiple) {
        var selected = $el.val() || [];
        if (field.required && selected.length === 0) {
          missing.push(field.label);
        }
        payload[field.key] = selected.map(Number);
        return;
      }
      var raw = String($el.val() || '').trim();
      if (field.required && raw === '') {
        missing.push(field.label);
        return;
      }
      if (raw === '') {
        if (isEdit) {
          payload[field.key] = null;
        }
        return;
      }
      if (field.type === 'number' || (field.lookup && field.lookup.valueKey === 'id')) {
        payload[field.key] = Number(raw);
      } else {
        payload[field.key] = raw;
      }
    });

    return { payload: payload, missing: missing };
  }

  function saveMaster() {
    if (state.saving) {
      return;
    }
    var master = currentMaster();
    var result = collectPayload();
    if (result.missing.length) {
      $('#modalError').text('Please fill in required fields: ' + result.missing.join(', ') + '.').addClass('show');
      return;
    }

    var isEdit = Boolean(state.editingRow);
    var method = isEdit ? 'PATCH' : 'POST';
    var path = isEdit
      ? 'admin/masters/' + master.resource + '/' + state.editingRow.id
      : 'admin/masters/' + master.resource;

    state.saving = true;
    $('#modalError').removeClass('show').text('');
    $('#saveMasterBtn').prop('disabled', true).text('Saving...');

    apiRequest(method, path, result.payload)
      .done(function (response) {
        var recordId = state.editingRow ? state.editingRow.id : response && response.data && response.data.id;
        var translations = collectRecordTranslations();
        var saveTranslations = recordId && Object.keys(translations).length
          ? apiRequest('PUT', 'admin/content-translations/' + encodeURIComponent(master.resource) + '/' + recordId, { translations: translations })
          : $.Deferred().resolve().promise();
        saveTranslations.done(function () {
        delete state.lookupCache[master.resource];
        closeModal();
        if (window.showToast) {
          window.showToast('Saved', master.singular + (isEdit ? ' updated.' : ' created.'));
        }
        loadList(state.page);
        }).fail(function (xhr) {
          $('#modalError').text('Record saved, but translations were not saved: ' + extractError(xhr)).addClass('show');
        }).always(function () {
          state.saving = false;
          $('#saveMasterBtn').prop('disabled', false).text('Save');
        });
      })
      .fail(function (xhr) {
        $('#modalError').text(extractError(xhr)).addClass('show');
        state.saving = false;
        $('#saveMasterBtn').prop('disabled', false).text('Save');
      });
  }

  function deactivateRow(id) {
    var master = currentMaster();
    var row = state.rows.find(function (item) {
      return Number(item.id) === Number(id);
    });
    if (!row || !isRowActive(row)) {
      return;
    }
    if (!window.confirm('Deactivate "' + (row.name || row.code) + '"?')) {
      return;
    }

    apiRequest('PATCH', 'admin/masters/' + master.resource + '/' + row.id + '/deactivate')
      .done(function () {
        delete state.lookupCache[master.resource];
        if (window.showToast) {
          window.showToast('Deactivated', (row.name || row.code) + ' marked inactive.');
        }
        loadList(state.page);
      })
      .fail(function (xhr) {
        showListError(extractError(xhr));
      });
  }

  //  Events
  function bindEvents() {
    $('#masterSelect').on('change', function () {
      state.masterKey = $(this).val();
      state.search = '';
      state.status = 'all';
      $('#masterSearch').val('');
      $('#statusFilter').val('all');
      updateAddButtonLabel();
      loadList(1);
    });

    $('#masterSearch').on('input', function () {
      state.search = $(this).val() || '';
      renderTable();
    });

    $('#statusFilter').on('change', function () {
      state.status = $(this).val() || 'all';
      renderTable();
    });

    $('#prevPageBtn').on('click', function () {
      if (state.paginator.current_page > 1) {
        loadList(state.paginator.current_page - 1);
      }
    });

    $('#nextPageBtn').on('click', function () {
      if (state.paginator.current_page < state.paginator.last_page) {
        loadList(state.paginator.current_page + 1);
      }
    });

    $('#addMasterBtn').on('click', function () {
      renderModalForm(null);
    });

    $('#masterRows').on('click', '.js-edit-row', function () {
      var id = Number($(this).data('id'));
      var row = state.rows.find(function (item) {
        return Number(item.id) === id;
      });
      if (row) {
        renderModalForm(row);
      }
    });

    $('#masterRows').on('click', '.js-deactivate-row', function () {
      deactivateRow($(this).data('id'));
    });

    $('#masterForm').on('submit', function (e) {
      e.preventDefault();
      saveMaster();
    });

    $('#closeModalBtn, #cancelModalBtn').on('click', closeModal);

    $('#masterModal').on('click', function (e) {
      if (e.target === this) {
        closeModal();
      }
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape' && $('#masterModal').hasClass('open')) {
        closeModal();
      }
    });
  }

  // 9 Init
  function init() {
    if (!$('#page-coremaster').length) {
      return;
    }
    var crumb = document.querySelector('#crumb');
    if (crumb) {
      crumb.textContent = 'Core master';
    }
    renderMasterOptions();
    bindEvents();
    loadList(1);
  }

  init();
});

