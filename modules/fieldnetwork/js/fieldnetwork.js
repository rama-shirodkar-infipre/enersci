(function ($) {
  'use strict';

  var page = document.querySelector('#page-fieldnetwork');
  if (!page || !$) return;

  var $page = $(page);
  var $rows = $('#fieldRows');
  var $modal = $('#fieldNetworkModal');
  var mastersReady = $.Deferred();
  var state = {
    rows: [], page: 1, lastPage: 1, total: 0, search: '', type: 'all',
    stage: '', regions: [], agents: [], documentTypes: { agent: [], driver: [] }, masterErrors: {}, activeApplication: null,
    saving: false, searchTimer: null
  };

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function apiRequest(method, path, data) {
    var options = {
      url: window.apiCallUrl + path,
      method: method,
      dataType: 'json',
      headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/json' }
    };
    if (data instanceof FormData) {
      options.data = data;
      options.processData = false;
      options.contentType = false;
    } else if (data !== undefined && data !== null) {
      if (method === 'GET') options.data = data;
      else {
        options.contentType = 'application/json';
        options.data = JSON.stringify(data);
      }
    }
    return $.ajax(options);
  }

  function errorMessage(xhr) {
    var response = xhr && xhr.responseJSON;
    if (response && response.errors) {
      var key = Object.keys(response.errors)[0];
      if (key && response.errors[key] && response.errors[key][0]) return response.errors[key][0];
    }
    if (response && response.message) return response.message;
    if (xhr && xhr.status === 401) return 'Your session has expired. Sign in again.';
    return 'The request could not be completed. Try again.';
  }

  function dateText(value) {
    if (!value) return '';
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function humanize(value) {
    return String(value || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
  }

  function isRequiredDocument(documentType) {
    return documentType.required === true || Number(documentType.required) === 1;
  }

  function badge(value) {
    if (!value || value === 'not_required') return value === 'not_required' ? '<span class="profile-note">Not required</span>' : '';
    var key = String(value).toLowerCase();
    var css = key === 'approved' || key === 'active' || key === 'verified' ? 'green-pill' : key === 'rejected' ? 'red-pill' : key === 'needs_information' ? 'coral-pill' : 'amber-pill';
    return '<span class="pill ' + css + '">' + esc(humanize(value)) + '</span>';
  }

  function typeName(application) {
    return String(application.application_type || '').toLowerCase() === 'driver' ? 'Driver' : 'Agent';
  }

  function appPath(application, suffix) {
    var type = typeName(application).toLowerCase();
    return 'admin/' + type + '-applications/' + encodeURIComponent(application.id) + (suffix || '');
  }

  function listError(message) {
    $('#fieldListError').text(message || '').toggleClass('show', !!message);
  }

  function renderRows() {
    if (!state.rows.length) {
      $rows.html('<tr><td colspan="8" class="profile-note">No applications found.</td></tr>');
    } else {
      $rows.html(state.rows.map(function (application) {
        var uploaded = Number(application.documents_uploaded || 0);
        var required = Number(application.documents_required || 0);
        var stage = String(application.state || '');
        var action = stage === 'approved' || stage === 'rejected' ? 'Open' : 'Review';
        return '<tr>' +
          '<td><div class="person-cell"><span class="avatar">' + esc((application.name || '?').trim().split(/\s+/).map(function (part) { return part[0] || ''; }).slice(0, 2).join('').toUpperCase()) + '</span><div><strong>' + esc(application.name || '') + '</strong><small>' + esc(application.reference || '') + '</small></div></div></td>' +
          '<td><strong>' + esc(typeName(application)) + '</strong><small class="table-sub">' + esc(application.region_name || '') + '</small></td>' +
          '<td>' + esc(application.sponsor_name || 'ENERSCI direct') + '</td>' +
          '<td>' + badge(required && uploaded >= required ? 'verified' : 'pending') + '<small class="table-sub">' + (required ? uploaded + ' / ' + required + ' required' : '') + '</small></td>' +
          '<td>' + badge(application.agent_approval) + '</td>' +
          '<td>' + badge(application.final_approval || (stage === 'approved' ? 'approved' : stage === 'final_review' ? 'pending' : 'pending')) + '</td>' +
          '<td>' + esc(dateText(application.updated_at)) + '</td>' +
          '<td><button type="button" class="row-action" data-field-open="' + esc(application.id) + '" data-application-type="' + esc(typeName(application)) + '">' + action + '</button></td>' +
          '</tr>';
      }).join(''));
    }
    $('#fieldPaginationLabel').text(state.total ? 'Showing ' + ((state.page - 1) * 20 + 1) + '–' + Math.min(state.page * 20, state.total) + ' of ' + state.total + ' applications' : '');
    $('#fieldPrevious').prop('disabled', state.page <= 1);
    $('#fieldNext').prop('disabled', state.page >= state.lastPage);
  }

  function loadApplications(pageNumber) {
    state.page = pageNumber || 1;
    listError('');
    $rows.html('<tr><td colspan="8" class="profile-note">Loading field applications…</td></tr>');
    var params = { page: state.page, per_page: 20 };
    if (state.search) params.search = state.search;
    if (state.stage) params.stage = state.stage;
    if (state.type === 'Agent' || state.type === 'Driver') params.application_type = state.type.toLowerCase();
    if (state.type === 'Attention') params.needs_attention = 1;
    apiRequest('GET', 'admin/field-applications', params).done(function (response) {
      state.rows = Array.isArray(response && response.data) ? response.data : [];
      state.page = Number(response && response.current_page) || 1;
      state.lastPage = Number(response && response.last_page) || 1;
      state.total = Number(response && response.total) || 0;
      renderRows();
    }).fail(function (xhr) {
      state.rows = [];
      state.total = 0;
      state.lastPage = 1;
      renderRows();
      listError(errorMessage(xhr));
    });
  }

  function showModal(eyebrow, title, subtitle, body, footer) {
    $('#fieldModalEyebrow').text(eyebrow || 'FIELD APPLICATION');
    $('#fieldModalTitle').text(title || '');
    $('#fieldModalSubtitle').text(subtitle || '');
    $('#fieldModalContent').html(body || '');
    $('#fieldModalFooter').html(footer || '');
    $modal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');
    if (window.hydrate) window.hydrate($modal[0]);
  }

  function closeModal() {
    $modal.removeClass('open').attr('aria-hidden', 'true');
    $('body').removeClass('no-scroll');
  }

  function detailCells(items) {
    return '<div class="detail-grid">' + items.map(function (item) {
      return '<div><small>' + esc(item[0].toUpperCase()) + '</small><strong>' + esc(item[1] || '') + '</strong></div>';
    }).join('') + '</div>';
  }

  function renderDocumentList(application) {
    var documents = Array.isArray(application.documents) ? application.documents : [];
    if (!documents.length) return '<p class="profile-note">No uploaded documents were returned for this application.</p>';
    return '<div class="document-register">' + documents.map(function (document) {
      return '<div class="field-document-row"><div><span data-icon="file"></span><p><strong>' + esc(document.name || document.code || '') + '</strong><small>' + esc(document.original_name || '') + (document.revision ? ' · Revision ' + esc(document.revision) : '') + (document.size_bytes ? ' · ' + Math.ceil(Number(document.size_bytes) / 1024) + ' KB' : '') + '</small></p></div>' + badge(document.state) + '<button type="button" class="secondary-btn" data-document-download="' + esc(document.id) + '" data-application-id="' + esc(application.id) + '" data-application-type="' + esc(typeName(application)) + '">View document</button></div>';
    }).join('') + '</div>';
  }

  function renderApplication(application) {
    state.activeApplication = application;
    var isDriver = typeName(application) === 'Driver';
    var stage = String(application.state || '');
    var decisions = Array.isArray(application.decisions) ? application.decisions : [];
    var timeline = Array.isArray(application.timeline) ? application.timeline : [];
    var agentApproved = application.agent_approval === 'approved' || decisions.some(function (decision) { return decision.stage === 'agent' && decision.decision === 'approve'; });
    var rows = [
      ['Applicant type', typeName(application)], ['Application reference', application.reference],
      ['Email', application.email], ['Mobile', application.phone], ['Region', application.region_name],
      ['Operating area', application.operating_area], ['Address', application.address],
      ['Sponsoring agent', application.sponsor_name || application.sponsor_code || 'ENERSCI direct'], ['Application state', humanize(stage)],
      ['Account state', humanize(application.account_status)], ['Submitted at', dateText(application.submitted_at)],
      ['Final decision at', dateText(application.final_decided_at)]
    ];
    var activity = decisions.map(function (decision) {
      return '<article><strong>' + esc(humanize(decision.stage) + ' · ' + humanize(decision.decision)) + '</strong><small>' + esc(dateText(decision.decided_at)) + '</small><p>' + esc(decision.note || '') + '</p></article>';
    }).concat(timeline.map(function (event) {
      var details = event.details;
      if (typeof details === 'string') { try { details = JSON.parse(details); } catch (error) { details = {}; } }
      return '<article><strong>' + esc(humanize(event.action)) + '</strong><small>' + esc(dateText(event.created_at)) + (event.actor_id ? ' · User ' + esc(event.actor_id) : '') + '</small><p>' + esc((details && (details.note || details.message)) || '') + '</p></article>';
    }));
    var canEdit = stage === 'draft' || stage === 'needs_information';
    var controls = '';
    if (stage === 'agent_review' || stage === 'final_review') {
      var approveText = isDriver && stage === 'agent_review' ? 'Approve & send to ENERSCI' : 'Approve & activate';
      controls = '<div class="field-decision-controls"><label>Reviewer note<textarea id="fieldDecisionNote" maxlength="2000"></textarea></label><div><button type="button" class="secondary-btn" data-field-decision="request_information">Request information</button><button type="button" class="secondary-btn" data-field-decision="reject">Reject</button><button type="button" class="primary-small" data-field-decision="approve">' + approveText + '</button></div><p class="inline-error" id="fieldDecisionError" role="alert"></p></div>';
    }
    var body = '<div class="field-review"><section class="profile-card"><div class="panel-title"><div><h3>Application details</h3><p>Values returned by the field application API</p></div>' + badge(stage) + '</div>' + detailCells(rows) + '<h3>Uploaded documentation</h3>' + renderDocumentList(application) + '<section class="field-activity" id="fieldActivity" hidden><h3>Application history</h3>' + (activity.length ? activity.join('') : '<p class="profile-note">No decisions or timeline events have been returned.</p>') + '</section></section><aside class="settlement-checks"><h3>Approval controls</h3>' + (isDriver ? '<div class="check-step"><i>' + (agentApproved ? '✓' : '1') + '</i><div><strong>Sponsoring agent review</strong><small>' + esc(agentApproved ? 'Approved' : 'Pending') + '</small></div></div>' : '') + '<div class="check-step"><i>' + (stage === 'approved' ? '✓' : (isDriver ? '2' : '1')) + '</i><div><strong>ENERSCI final review</strong><small>' + esc(humanize(application.final_approval || stage)) + '</small></div></div>' + controls + '</aside></div>';
    var footer = '<span><i></i>Application ' + esc(application.reference || application.id) + '</span><div><button type="button" class="secondary-btn" id="fieldHistoryToggle">Complete history</button>' + (canEdit ? '<button type="button" class="secondary-btn" data-field-edit="' + esc(application.id) + '">Edit application</button>' : '') + '<button type="button" class="secondary-btn" id="closeFieldModalFooter">Close</button></div>';
    showModal('ONBOARDING REVIEW', (application.name || '') + ' · ' + (application.reference || ''), typeName(application) + ' application · ' + humanize(stage), body, footer);
  }

  function openApplication(id, type) {
    var path = 'admin/' + String(type || 'agent').toLowerCase() + '-applications/' + encodeURIComponent(id);
    showModal('ONBOARDING REVIEW', 'Loading application…', '', '<p class="profile-note">Loading application details and documents…</p>', '');
    apiRequest('GET', path).done(function (response) {
      if (response && response.data) renderApplication(response.data);
    }).fail(function (xhr) {
      $('#fieldModalContent').html('<p class="login-error show">' + esc(errorMessage(xhr)) + '</p>');
    });
  }

  function getDocTypes(type) {
    return state.documentTypes[type] || [];
  }

  function masterUnavailableMessage(key, defaultMessage) {
    if (!state.masterErrors[key] || state.masterErrors[key] === 'empty') return defaultMessage;
    return 'We could not load this information right now. Please refresh the page and try again.';
  }

  function documentUploadFields(type, existingDocs) {
    var docs = getDocTypes(type);
    if (!docs.length) return '<p class="profile-note">Required document types could not be loaded from the API.</p>';
    var existing = {};
    (existingDocs || []).forEach(function (doc) { existing[doc.code] = doc; });
    return '<div class="upload-grid">' + docs.filter(function (doc) { return doc.is_active !== false; }).map(function (doc) {
      var prev = existing[doc.code];
      var required = isRequiredDocument(doc);
      return '<label class="upload-box"><span data-icon="upload"></span><strong>' + esc(doc.name || humanize(doc.code)) + (required ? ' *' : '') + '</strong><small id="fieldFileName_' + esc(doc.code) + '">' + esc(prev ? 'Current: ' + prev.original_name : 'PDF, JPG or PNG · max 10 MB') + '</small><input type="file" name="documents[' + esc(doc.code) + ']" data-field-file="' + esc(doc.code) + '" accept=".pdf,.jpg,.jpeg,.png" ' + (required && !prev ? 'data-required-document="true"' : '') + '></label>';
    }).join('') + '</div>';
  }

  function openRegistration(type, existing) {
    var appType = String(type || 'agent').toLowerCase();
    var isDriver = appType === 'driver';
    var unavailable = [];
    if (!state.regions.length) unavailable.push(masterUnavailableMessage('regions', 'No regions are currently available.'));
    if (!getDocTypes(appType).length) unavailable.push(masterUnavailableMessage(appType + 'Docs', 'Required documents could not be loaded.'));
    if (isDriver && !state.agents.length) unavailable.push(masterUnavailableMessage('agents', 'No active agents are available to sponsor drivers. Please activate an agent before registering a driver.'));
    var unavailableNotice = isDriver && !state.agents.length
      ? 'No active agents are available to sponsor drivers. Please activate an agent before registering a driver.'
      : 'Some information needed for registration is unavailable. Please refresh the page or contact an administrator.';
    var docs = existing && Array.isArray(existing.documents) ? existing.documents : [];
    var regionOptions = '<option value="">' + (state.regions.length ? 'Select a region' : 'No active regions available') + '</option>' + state.regions.map(function (region) {
      return '<option value="' + esc(region.id) + '" ' + (existing && String(existing.region_id) === String(region.id) ? 'selected' : '') + '>' + esc(region.name) + '</option>';
    }).join('');
    var sponsorOptions = '<option value="">' + (state.agents.length ? 'Select an active sponsoring agent' : 'No active sponsoring agents available') + '</option>' + state.agents.map(function (agent) {
      return '<option value="' + esc(agent.id) + '" ' + (existing && String(existing.sponsor_agent_id) === String(agent.id) ? 'selected' : '') + '>' + esc(agent.name) + (agent.sponsor_code ? ' · ' + esc(agent.sponsor_code) : '') + '</option>';
    }).join('');
    var body = '<form id="fieldApplicationForm" enctype="multipart/form-data" novalidate><input type="hidden" name="application_type" value="' + esc(appType) + '"><div class="profile-card"><div class="form-grid">' +
      '<label>Full legal name<input name="name" value="' + esc(existing && existing.name || '') + '" ' + (existing ? 'readonly' : 'required') + '></label>' +
      '<label>Email address<input name="email" type="email" value="' + esc(existing && existing.email || '') + '" ' + (existing ? 'readonly' : 'required') + '></label>' +
      '<label>Mobile number<input name="phone" type="tel" value="' + esc(existing && existing.phone || '') + '" ' + (existing ? 'readonly' : 'required') + '></label>' +
      '<label>Region<select name="region_id" required>' + regionOptions + '</select></label>' +
      (isDriver ? '<label>Sponsoring agent<select name="sponsor_agent_id" required>' + sponsorOptions + '</select></label>' : '') +
      '<label>Operating area<input name="operating_area" value="' + esc(existing && existing.operating_area || '') + '" ' + (isDriver ? '' : 'required') + '></label>' +
      '<label class="span-2">Residential / business address<textarea name="address" required>' + esc(existing && existing.address || '') + '</textarea></label>' +
      (existing ? '' : '<label>Password<input name="password" type="password" minlength="12" autocomplete="new-password" required></label><label>Confirm password<input name="password_confirmation" type="password" minlength="12" autocomplete="new-password" required></label>') +
      '</div>' + (unavailable.length ? '<p class="field-master-warning" role="status">' + esc(unavailableNotice) + '</p>' : '') + '<h3>Required documentation</h3>' + documentUploadFields(appType, docs) + '<label class="choice-check"><input name="declaration_accepted" type="checkbox" value="1" ' + (existing && existing.declaration_accepted_at ? 'checked' : '') + '> I confirm the application information and uploaded documents are complete and may be verified.</label><p class="inline-error" id="fieldRegistrationError" role="alert"></p></div></form>';
    var footer = '<span><i></i>' + (isDriver ? 'Driver application · sponsoring agent approval is required' : 'Agent application · ENERSCI review is required') + '</span><div><button type="button" class="secondary-btn" id="saveFieldDraft">' + (existing ? 'Save changes' : 'Save draft') + '</button><button type="button" class="primary-small" id="submitFieldApplication">' + (existing ? 'Submit application' : 'Submit application') + '</button></div>';
    state.activeApplication = existing || null;
    showModal(existing ? 'EDIT FIELD APPLICATION' : 'NEW FIELD APPLICATION', existing ? 'Update ' + (existing.reference || '') : (isDriver ? 'Register driver' : 'Register agent'), isDriver ? 'Driver approval proceeds through sponsor review, then ENERSCI final review.' : 'Agent applications are submitted to ENERSCI final review.', body, footer);
    $modal.find('[data-field-file]').on('change', function () {
      var file = this.files && this.files[0];
      $('#fieldFileName_' + this.dataset.fieldFile).text(file ? file.name : 'No new file selected');
    });
    $('#saveFieldDraft').on('click', function () { submitApplication(false); });
    $('#submitFieldApplication').on('click', function () { submitApplication(true); });
  }

  function validateForm(form, submit) {
    var error = '';
    var name = form.elements.name.value.trim();
    if (!name || name.length < 2) error = 'Enter the applicant’s full legal name.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim())) error = 'Enter a valid email address.';
    else if (!form.elements.phone.value.trim()) error = 'Enter a mobile number.';
    else if (!form.elements.region_id.value) error = 'Select an active region.';
    else if (form.elements.sponsor_agent_id && !state.agents.length) error = 'No active agents are available to sponsor drivers. Please activate an agent before registering a driver.';
    else if (form.elements.sponsor_agent_id && !form.elements.sponsor_agent_id.value) error = 'Select an active sponsoring agent.';
    else if (!form.elements.address.value.trim()) error = 'Enter the applicant address.';
    else if (form.elements.application_type.value === 'agent' && !form.elements.operating_area.value.trim()) error = 'Enter the agent operating area.';
    else if (!state.activeApplication && form.elements.password.value.length < 12) error = 'Password must be at least 12 characters.';
    else if (!state.activeApplication && form.elements.password.value !== form.elements.password_confirmation.value) error = 'Passwords do not match.';
    else if (submit && !form.elements.declaration_accepted.checked) error = 'Accept the declaration before submitting.';
    if (!error && submit) {
      var documentTypes = getDocTypes(form.elements.application_type.value);
      if (!documentTypes.length) error = 'Required document types are unavailable. Check the field-document-types API before submitting.';
      var missing = documentTypes.filter(function (doc) {
        if (!isRequiredDocument(doc)) return false;
        var input = form.querySelector('[data-field-file="' + CSS.escape(doc.code) + '"]');
        var wasUploaded = state.activeApplication && (state.activeApplication.documents || []).some(function (file) { return file.code === doc.code; });
        return !(input && input.files && input.files.length) && !wasUploaded;
      });
      if (missing.length) error = 'Upload all required documents: ' + missing.map(function (doc) { return doc.name || doc.code; }).join(', ') + '.';
    }
    if (!error) {
      var invalidFile = Array.from(form.querySelectorAll('[data-field-file]')).map(function (input) { return input.files && input.files[0]; }).filter(Boolean).find(function (file) {
        return file.size > 10 * 1024 * 1024 || !/\.(pdf|jpe?g|png)$/i.test(file.name);
      });
      if (invalidFile) error = 'Each document must be a PDF, JPG, or PNG file no larger than 10 MB.';
    }
    $('#fieldRegistrationError').text(error);
    return !error;
  }

  function submitApplication(submit) {
    if (state.saving) return;
    var form = document.getElementById('fieldApplicationForm');
    if (!form || !validateForm(form, submit)) return;
    state.saving = true;
    var submitButton = submit ? $('#submitFieldApplication') : $('#saveFieldDraft');
    submitButton.prop('disabled', true);
    var formData = new FormData();
    var type = form.elements.application_type.value;
    var path;
    if (state.activeApplication) {
      var app = state.activeApplication;
      var patch = {
        region_id: Number(form.elements.region_id.value), address: form.elements.address.value.trim(),
        operating_area: form.elements.operating_area.value.trim() || null
      };
      if (form.elements.sponsor_agent_id) patch.sponsor_agent_id = Number(form.elements.sponsor_agent_id.value);
      apiRequest('PATCH', appPath(app), patch).done(function () {
        var files = new FormData();
        form.querySelectorAll('[data-field-file]').forEach(function (input) {
          if (input.files && input.files[0]) files.append('documents[' + input.dataset.fieldFile + ']', input.files[0]);
        });
        var uploadRequest = Array.from(files.keys()).length ? apiRequest('POST', appPath(app, '/documents'), files) : $.Deferred().resolve().promise();
        uploadRequest.done(function () {
          if (!submit) return finishApplication('Application changes saved.');
          apiRequest('POST', appPath(app, '/submit'), { declaration_accepted: true }).done(function () { finishApplication('Application submitted.'); }).fail(failApplication);
        }).fail(failApplication);
      }).fail(failApplication);
      return;
    }
    ['name', 'email', 'phone', 'region_id', 'address'].forEach(function (key) { formData.append(key, form.elements[key].value.trim()); });
    if (form.elements.operating_area.value.trim()) formData.append('operating_area', form.elements.operating_area.value.trim());
    if (form.elements.sponsor_agent_id) formData.append('sponsor_agent_id', form.elements.sponsor_agent_id.value);
    formData.append('password', form.elements.password.value);
    formData.append('password_confirmation', form.elements.password_confirmation.value);
    formData.append('declaration_accepted', form.elements.declaration_accepted.checked ? '1' : '0');
    formData.append('submit', submit ? '1' : '0');
    form.querySelectorAll('[data-field-file]').forEach(function (input) {
      if (input.files && input.files[0]) formData.append('documents[' + input.dataset.fieldFile + ']', input.files[0]);
    });
    path = 'admin/' + type + '-applications';
    apiRequest('POST', path, formData).done(function () {
      finishApplication(submit ? 'Application submitted.' : 'Draft saved.');
    }).fail(failApplication);
  }

  function finishApplication(message) {
    state.saving = false;
    closeModal();
    loadApplications(state.page);
    if (window.showToast) window.showToast('Field application', message);
  }

  function failApplication(xhr) {
    state.saving = false;
    $('#saveFieldDraft, #submitFieldApplication').prop('disabled', false);
    $('#fieldRegistrationError').text(errorMessage(xhr));
    $('#fieldDecisionError').text(errorMessage(xhr));
  }

  function makeDownload(url, filename) {
    var previewWindow = window.open('about:blank', '_blank');
    fetch(url, { headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: '*/*' } }).then(function (response) {
      if (!response.ok) throw new Error('Document download failed (' + response.status + ').');
      return response.blob();
    }).then(function (blob) {
      var objectUrl = URL.createObjectURL(blob);
      if (previewWindow) {
        previewWindow.location.href = objectUrl;
      } else {
        var link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename || 'field-application-document';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      window.setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 60000);
    }).catch(function (error) {
      if (previewWindow) previewWindow.close();
      if (window.showToast) window.showToast('Document unavailable', error.message);
    });
  }

  function exportApplications() {
    fetch(window.apiCallUrl + 'admin/field-applications/export', { headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'text/csv' } }).then(function (response) {
      if (!response.ok) throw new Error('Could not export the field application register.');
      return response.blob();
    }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'field-applications.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }).catch(function (error) {
      listError(error.message);
    });
  }

  function loadMasters() {
    var remaining = 4;
    var requests = [
      { key: 'regions', path: 'masters/regions', params: null },
      { key: 'agents', path: 'admin/driver-applications/agents', params: null },
      { key: 'agentDocs', path: 'admin/masters/field-document-types', params: { application_type: 'agent' } },
      { key: 'driverDocs', path: 'admin/masters/field-document-types', params: { application_type: 'driver' } }
    ];
    requests.forEach(function (request) {
      apiRequest('GET', request.path, request.params).done(function (response) {
        var rows = response && Array.isArray(response.data) ? response.data : [];
        if (request.key === 'regions') state.regions = rows;
        if (request.key === 'agents') state.agents = rows;
        if (request.key === 'agentDocs') state.documentTypes.agent = rows;
        if (request.key === 'driverDocs') state.documentTypes.driver = rows;
        if (!rows.length) {
          state.masterErrors[request.key] = 'empty';
        } else {
          delete state.masterErrors[request.key];
        }
      }).fail(function (xhr) {
        var errorKey = request.key === 'agentDocs' ? 'agentDocs' : request.key === 'driverDocs' ? 'driverDocs' : request.key;
        state.masterErrors[errorKey] = request.path + ' failed: ' + errorMessage(xhr);
      }).always(function () {
        remaining -= 1;
        if (remaining === 0) mastersReady.resolve();
      });
    });
  }

  $page.on('input', '#fieldSearch', function () {
    state.search = this.value.trim();
    window.clearTimeout(state.searchTimer);
    state.searchTimer = window.setTimeout(function () { loadApplications(1); }, 300);
  });
  $page.on('change', '#fieldStageFilter', function () {
    state.stage = this.value;
    $(this).prop('hidden', true);
    $('#fieldStageToggle').attr('aria-expanded', 'false');
    loadApplications(1);
  });
  $page.on('click', '[data-field-type]', function () {
    state.type = this.dataset.fieldType;
    $('#fieldTabs [data-field-type]').removeClass('active');
    $(this).addClass('active');
    loadApplications(1);
  });
  $page.on('click', '[data-field-register]', function () {
    var type = this.dataset.fieldRegister;
    if (mastersReady.state() === 'resolved') openRegistration(type);
    else {
      showModal('FIELD APPLICATION', type === 'driver' ? 'Register driver' : 'Register agent', 'Loading regions, document requirements and sponsor options…', '<p class="profile-note">Loading registration data…</p>', '<div><button type="button" class="secondary-btn" id="closeFieldModalFooter">Close</button></div>');
      mastersReady.done(function () { if ($modal.hasClass('open')) openRegistration(type); });
    }
  });
  $page.on('click', '[data-field-open]', function () { openApplication(this.dataset.fieldOpen, this.dataset.applicationType); });
  $page.on('click', '.demo-action', function (event) { event.preventDefault(); event.stopImmediatePropagation(); exportApplications(); });
  $page.on('click', '.filter-btn', function () {
    var select = $('#fieldStageFilter');
    var show = select.prop('hidden');
    select.prop('hidden', !show);
    $(this).attr('aria-expanded', show ? 'true' : 'false');
    if (show) select.trigger('focus');
  });
  $page.on('click', '#fieldPrevious', function () { if (state.page > 1) loadApplications(state.page - 1); });
  $page.on('click', '#fieldNext', function () { if (state.page < state.lastPage) loadApplications(state.page + 1); });
  $page.on('click', '[data-document-download]', function () {
    var type = String(this.dataset.applicationType || 'agent').toLowerCase();
    var appId = this.dataset.applicationId;
    var doc = (state.activeApplication && state.activeApplication.documents || []).find(function (item) { return String(item.id) === String(this.dataset.documentDownload); }, this);
    var url = window.apiCallUrl + 'admin/' + type + '-applications/' + encodeURIComponent(appId) + '/documents/' + encodeURIComponent(this.dataset.documentDownload);
    makeDownload(url, doc && doc.original_name);
  });
  $modal.on('click', '#closeFieldModal, #closeFieldModalFooter', closeModal);
  $modal.on('click', function (event) { if (event.target === this) closeModal(); });
  $modal.on('click', '[data-field-edit]', function () {
    var app = state.activeApplication;
    if (app) openRegistration(typeName(app).toLowerCase(), app);
  });
  $modal.on('click', '#fieldHistoryToggle', function () {
    var history = $('#fieldActivity');
    var show = history.prop('hidden');
    history.prop('hidden', !show);
    $(this).text(show ? 'Hide history' : 'Complete history');
    if (show) history[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $modal.on('click', '[data-field-decision]', function () {
    if (state.saving || !state.activeApplication) return;
    var decision = this.dataset.fieldDecision;
    var note = ($('#fieldDecisionNote').val() || '').trim();
    if ((decision === 'request_information' || decision === 'reject') && !note) {
      $('#fieldDecisionError').text('Enter a note explaining this decision.');
      return;
    }
    state.saving = true;
    apiRequest('POST', appPath(state.activeApplication, '/decision'), { decision: decision, note: note }).done(function (response) {
      state.saving = false;
      if (window.showToast) window.showToast('Field application', 'Decision recorded.');
      closeModal();
      loadApplications(state.page);
    }).fail(failApplication);
  });
  $(document).on('keydown.fieldnetwork', function (event) { if (event.key === 'Escape' && $modal.hasClass('open')) closeModal(); });

  loadMasters();
  loadApplications(1);
})(window.jQuery);
