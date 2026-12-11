jQuery(function ($) {
  'use strict';

  // Elements
  var $page = $('#page-consultations');
  var $consultRows = $('#consultRows');
  var $consultSearch = $('#consultSearch');
  var $consultTabs = $('#consultTabs');
  var $listError = $('#consultListError');
  var $pageInfo = $('#consultPageInfo');
  var $pageIndicator = $('#consultPageIndicator');
  var $prevBtn = $('#consultPrevBtn');
  var $nextBtn = $('#consultNextBtn');
  var $backdrop = $('#backdrop');

  var $actionModal = $('#actionModal');
  var $modalEyebrow = $('#modalEyebrow');
  var $modalTitle = $('#modalTitle');
  var $modalBody = $('#modalBody');
  var $modalFoot = $('#modalFoot');
  var $modalSubmit = $('#modalSubmit');
  var $cancelModal = $('#cancelModal');
  var $modalForm = $('#modalForm');

  var $profileModal = $('#profileModal');
  var $profileIdentity = $('#profileIdentity');
  var $profileBadge = $('#profileBadge');
  var $profileTabs = $('#profileTabs');
  var $profileContent = $('#profileContent');
  var $profileVerifyActions = $('#profileVerifyActions');

  var $recordModal = $('#recordModal');
  var $recordEyebrow = $('#recordEyebrow');
  var $recordTitle = $('#recordTitle');
  var $recordSubtitle = $('#recordSubtitle');
  var $recordContent = $('#recordContent');

  var $historyModal = $('#historyModal');
  var $historyType = $('#historyType');
  var $historyTitle = $('#historyTitle');
  var $historySubtitle = $('#historySubtitle');
  var $historySummary = $('#historySummary');
  var $historyTabs = $('#historyTabs');
  var $historyContent = $('#historyContent');

  // State
  var state = {
    page: 1,
    status: '',
    paginator: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
    rows: [],
    search: '',
    modalMode: null,
    activeConsult: null,
    saving: false,
    cliniciansCache: null,
    activeProfile: null,
    activeProfileBundle: null,
    activeProfileTab: 'overview',
    activeHistoryConsult: null,
    activeHistoryEvents: [],
    activeHistoryTab: 'overview'
  };

  // Small helpers
  function esc(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'EN';
    return parts.slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('');
  }

  function formatDate(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return esc(value);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function formatMoney(payments) {
    if (!Array.isArray(payments) || !payments.length) return 'TZS 0';
    var p = payments[0];
    var code = (p.currency && p.currency.code) || 'TZS';
    var unit = (p.currency && Number(p.currency.minor_unit)) || 0;
    var amount = Number(p.total_minor || 0) / Math.pow(10, unit);
    return code + ' ' + amount.toLocaleString();
  }

  function identityPill(status) {
    var val = String(status || 'unverified').toLowerCase();
    if (val === 'verified') return '<span class="pill green-pill">Verified</span>';
    if (val === 'rejected') return '<span class="pill red-pill">Rejected</span>';
    return '<span class="pill amber-pill">Unverified</span>';
  }

  function formatDateTime(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return esc(value);
    return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function statusPill(status) {
    var val = String(status || 'requested').toLowerCase();
    var label = val.replace(/_/g, ' ');
    label = label.charAt(0).toUpperCase() + label.slice(1);
    if (['completed', 'report_released', 'verified', 'approved', 'paid', 'available', 'active'].indexOf(val) !== -1) {
      return '<span class="pill green-pill">' + esc(label) + '</span>';
    }
    if (['cancelled', 'declined', 'rejected', 'expired', 'failed'].indexOf(val) !== -1) {
      return '<span class="pill red-pill">' + esc(label) + '</span>';
    }
    if (['in_progress', 'live', 'assigned', 'accepted'].indexOf(val) !== -1) {
      return '<span class="pill blue-pill">' + esc(label) + '</span>';
    }
    return '<span class="pill amber-pill">' + esc(label) + '</span>';
  }

  function progressIndex(stateName) {
    var s = String(stateName || 'requested').toLowerCase();
    if (s === 'requested') return 0;
    if (s === 'assigned' || s === 'accepted' || s === 'quoted' || s === 'payment_pending' || s === 'paid') return 1;
    if (s === 'in_progress' || s === 'live') return 2;
    if (s === 'report_due') return 3;
    if (s === 'completed' || s === 'report_released') return 4;
    return 0;
  }

  function getErrorMessage(xhr) {
    if (!xhr || xhr.status === 0) return 'Cannot reach the server. Please try again.';
    var body = xhr.responseJSON || {};
    if (body.errors && typeof body.errors === 'object') {
      var firstField = Object.keys(body.errors)[0];
      if (firstField && Array.isArray(body.errors[firstField]) && body.errors[firstField].length) {
        return body.errors[firstField][0];
      }
    }
    if (body.message) return body.message;
    if (xhr.status === 403) return 'Admin access is required.';
    if (xhr.status === 401) return 'Your session has expired. Please sign in again.';
    return 'Unable to complete the request (HTTP ' + xhr.status + ').';
  }

  function hydrateIcons(selector) {
    if (typeof window.hydrate !== 'function') return;
    var el = document.querySelector(selector);
    if (el) window.hydrate(el);
  }

  function profileCard(title, subtitle, bodyHtml) {
    return '<article class="profile-card">' +
      '<div class="profile-card-head"><div><h3>' + esc(title) + '</h3><p>' + esc(subtitle) + '</p></div></div>' +
      bodyHtml +
      '</article>';
  }

  function detailCells(items) {
    return '<div class="profile-detail-grid">' + items.map(function (item) {
      return '<div><small>' + esc(item[0]) + '</small><strong>' + item[1] + '</strong></div>';
    }).join('') + '</div>';
  }

  function profileTable(headers, rowsHtml, emptyText) {
    var bodyHtml = rowsHtml || ('<tr><td colspan="' + headers.length + '">' + esc(emptyText) + '</td></tr>');
    return '<div class="profile-table"><table><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + bodyHtml + '</tbody></table></div>';
  }

  function destroyModalSelect2() {
    if (!$.fn.select2) return;
    $modalBody.find('select.select2-hidden-accessible').each(function () {
      $(this).select2('destroy');
    });
  }

  // API calls
  function apiRequest(method, path, data) {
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

    return $.ajax(options);
  }

  function loadConsultations(page) {
    state.page = page || 1;
    $listError.removeClass('show').text('');
    $consultRows.html('<tr><td colspan="8">Loading consultations...</td></tr>');

    var params = { page: state.page };
    if (state.status) params.status = state.status;

    apiRequest('GET', 'admin/consultations', params)
      .done(function (res) {
        state.rows = Array.isArray(res && res.data) ? res.data : [];
        state.paginator = {
          current_page: Number(res && res.current_page) || 1,
          last_page: Number(res && res.last_page) || 1,
          total: Number(res && res.total) || state.rows.length,
          from: Number(res && res.from) || 0,
          to: Number(res && res.to) || 0
        };
        renderFlowStrip();
        renderTable();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        state.paginator = { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
        renderFlowStrip();
        renderPager();
        var msg = getErrorMessage(xhr);
        $listError.text(msg).addClass('show');
        $consultRows.html('<tr><td colspan="8">' + esc(msg) + '</td></tr>');
      });
  }

  function fetchVerifiedClinicians() {
    if (Array.isArray(state.cliniciansCache)) {
      return $.Deferred().resolve(state.cliniciansCache).promise();
    }
    var deferred = $.Deferred();
    apiRequest('GET', 'admin/clinicians', { status: 'verified' })
      .done(function (res) {
        var list = Array.isArray(res && res.data) ? res.data : [];
        state.cliniciansCache = list;
        deferred.resolve(list);
      })
      .fail(function () {
        deferred.reject();
      });
    return deferred.promise();
  }

  // Render list
  function renderFlowStrip() {
    var counts = { requested: 0, assigned: 0, in_progress: 0, report_due: 0, completed: 0 };
    state.rows.forEach(function (c) {
      var st = String(c.state || '').toLowerCase();
      if (st === 'requested') counts.requested += 1;
      else if (st === 'assigned' || st === 'accepted') counts.assigned += 1;
      else if (st === 'in_progress') counts.in_progress += 1;
      else if (st === 'report_due') counts.report_due += 1;
      else if (st === 'completed' || st === 'report_released') counts.completed += 1;
    });
    $('#flowWaiting').text(counts.requested);
    $('#flowAssigned').text(counts.assigned);
    $('#flowLive').text(counts.in_progress);
    $('#flowReportDue').text(counts.report_due);
    $('#flowCompleted').text(counts.completed);
  }

  function getFilteredRows() {
    var query = state.search.trim().toLowerCase();
    if (!query) return state.rows;
    return state.rows.filter(function (c) {
      var haystack = ['CON-' + c.id, c.patient_name, c.clinician_name, c.reason, c.service_tier_name, c.state].join(' ').toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function renderTable() {
    var filtered = getFilteredRows();
    if (!filtered.length) {
      $consultRows.html('<tr><td colspan="8">No consultations found.</td></tr>');
      return;
    }

    var html = filtered.map(function (c) {
      var conCode = 'CON-' + String(c.id).padStart(5, '0');
      var kind = [c.service_tier_name, c.service_mode_name].filter(Boolean).join(' • ') || 'Consultation';
      var doctor = c.clinician_name || 'Unassigned';
      var canAssign = String(c.state || '').toLowerCase() === 'requested';
      var primaryBtn = canAssign
        ? '<button class="row-action js-assign-consult" type="button" data-id="' + esc(c.id) + '">Assign</button>'
        : '<button class="row-action js-open-consult" type="button" data-id="' + esc(c.id) + '">Open</button>';

      return '<tr>' +
        '<td><strong>' + esc(conCode) + '</strong><small class="table-sub">' + esc(kind) + '</small></td>' +
        '<td>' + esc(c.patient_name || 'Patient') + '</td>' +
        '<td><strong>' + esc(c.reason || '—') + '</strong><small class="table-sub">' + esc(c.priority || '—') + '</small></td>' +
        '<td>' + esc(formatDateTime(c.starts_at || c.requested_at)) + '</td>' +
        '<td>' + esc(doctor) + '</td>' +
        '<td>' + (c.payment_status ? statusPill(c.payment_status) : '—') + '</td>' +
        '<td>' + statusPill(c.state) + '</td>' +
        '<td><div class="row-actions">' +
          primaryBtn +
          '<button class="history-btn js-consult-history" type="button" data-id="' + esc(c.id) + '">History</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    $consultRows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' consultations'
      : 'Showing <strong>0</strong> of 0 consultations';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  // Assign & Open Workspace modals (#actionModal)
  function findConsultation(id) {
    return state.rows.find(function (c) { return Number(c.id) === Number(id); }) || null;
  }

  function closeActionModal() {
    destroyModalSelect2();
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open') && !$recordModal.hasClass('open') && !$historyModal.hasClass('open')) {
      $backdrop.removeClass('show');
    }
    state.modalMode = null;
    state.saving = false;
  }

  function openAssignModal(consultId) {
    var c = findConsultation(consultId);
    if (!c) return;

    destroyModalSelect2();
    state.modalMode = 'assign';
    state.activeConsult = c;

    $modalEyebrow.text('CONSULTATION ASSIGNMENT');
    $modalTitle.text('Assign cardiologist');
    $modalFoot.show();
    $cancelModal.show();
    $modalSubmit.text('Confirm assignment').prop('disabled', false);

    $modalBody.html(
      '<div class="login-error" id="consultModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label>Cardiologist *<select id="assignClinicianSelect" name="clinician_id"><option value="">Loading verified cardiologists...</option></select></label>' +
        '<label>Response target<select id="assignResponseTarget"><option>Immediate</option><option>Within 5 minutes</option><option>Within 15 minutes</option></select></label>' +
        '<label class="span-2">Assignment note<textarea id="assignReason" name="reason" rows="2" placeholder="Optional note"></textarea></label>' +
      '</div>' +
      (c.clinician_id ? '<p class="demo-disclaimer"><strong>Booked slot:</strong> Patient held a slot with <strong>' + esc(c.clinician_name || ('Clinician #' + c.clinician_id)) + '</strong>. That clinician must be assigned.</p>' : '')
    );

    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    fetchVerifiedClinicians()
      .done(function (list) {
        var opts = '<option value="">Select cardiologist</option>' + list.map(function (doc) {
          var name = doc.public_name || doc.name || ('Clinician #' + doc.id);
          var selected = c.clinician_id && Number(c.clinician_id) === Number(doc.id) ? ' selected' : '';
          return '<option value="' + esc(doc.id) + '"' + selected + '>' + esc(name) + ' (' + esc(doc.professional_title || 'Cardiologist') + ')</option>';
        }).join('');
        $('#assignClinicianSelect').html(opts);
        if ($.fn.select2) {
          var $clin = $('#assignClinicianSelect');
          if ($clin.hasClass('select2-hidden-accessible')) $clin.select2('destroy');
          $clin.select2({ width: '100%', dropdownParent: $actionModal, placeholder: 'Select cardiologist' });
        }
      })
      .fail(function () {
        $('#assignClinicianSelect').html('<option value="">Could not load cardiologists</option>');
      });
  }

  function submitAssign() {
    var c = state.activeConsult;
    if (!c || state.saving) return;

    var clinicianId = $('#assignClinicianSelect').val();
    var reason = $.trim($('#assignReason').val());
    var $err = $('#consultModalError');
    $err.removeClass('show').text('');

    if (!clinicianId) {
      $err.text('Please select a verified cardiologist.').addClass('show');
      return;
    }

    state.saving = true;
    $modalSubmit.prop('disabled', true).text('Assigning...');

    var payload = {
      clinician_id: Number(clinicianId),
      version: Number(c.version || 1)
    };
    if (reason) payload.reason = reason;

    apiRequest('POST', 'admin/consultations/' + encodeURIComponent(c.id) + '/assign', payload)
      .done(function () {
        closeActionModal();
        if (window.showToast) {
          window.showToast('Consultation assigned', 'CON-' + String(c.id).padStart(5, '0') + ' assigned to cardiologist.');
        }
        loadConsultations(state.page);
      })
      .fail(function (xhr) {
        $err.text(getErrorMessage(xhr)).addClass('show');
      })
      .always(function () {
        state.saving = false;
        $modalSubmit.prop('disabled', false).text('Confirm assignment');
      });
  }

  function openConsultWorkspace(consultId) {
    var c = findConsultation(consultId);
    if (!c) return;

    destroyModalSelect2();
    state.modalMode = 'workspace';
    state.activeConsult = c;

    var conCode = 'CON-' + String(c.id).padStart(5, '0');
    var step = progressIndex(c.state);
    var steps = ['Request', 'Assignment', 'Consultation', 'Report', 'Completed'];

    $modalEyebrow.text('CONSULTATION WORKSPACE');
    $modalTitle.text(conCode + ' • ' + (c.patient_name || 'Patient'));
    $modalFoot.show();
    $cancelModal.hide();
    $modalSubmit.text('Close').prop('disabled', false);

    var progressHtml = '<div class="consult-progress">' + steps.map(function (label, idx) {
      return '<div class="' + (idx <= step ? 'done' : '') + '"><i>' + (idx < step ? '✓' : (idx + 1)) + '</i><span>' + esc(label) + '</span></div>';
    }).join('') + '</div>';

    var sessionLabel = String(c.state || '').toLowerCase() === 'assigned' ? 'Start consultation' : 'Open session';

    $modalBody.html(
      '<div class="record-summary">' +
        '<div><small>PRIORITY</small>' + (c.priority ? statusPill(c.priority) : '<strong>—</strong>') + '</div>' +
        '<div><small>APPOINTMENT</small><strong>' + esc(formatDateTime(c.starts_at || c.requested_at)) + '</strong></div>' +
        '<div><small>CARDIOLOGIST</small><strong>' + esc(c.clinician_name || 'Unassigned') + '</strong></div>' +
        '<div><small>PAYMENT</small>' + (c.payment_status ? statusPill(c.payment_status) : '<strong>—</strong>') + '</div>' +
      '</div>' +
      progressHtml +
      '<article class="consult-note"><strong>Clinical reason</strong><p>' + esc(c.reason || '—') + (c.priority ? ' &bull; ' + esc(c.priority) + ' priority.' : '.') + ' Patient identity, consent and payment checks are available in the related record history.</p></article>' +
      '<div class="operation-grid consult-actions">' +
        '<button type="button" data-consult-action="patient" data-consult-id="' + esc(c.id) + '"><span data-icon="users"></span><strong>Open patient</strong><small>Care summary and records</small></button>' +
        '<button type="button" data-consult-action="session" data-consult-id="' + esc(c.id) + '"><span data-icon="video"></span><strong>' + esc(sessionLabel) + '</strong><small>Video, audio and clinical notes</small></button>' +
        '<button type="button" data-consult-action="message" data-consult-id="' + esc(c.id) + '"><span data-icon="mail"></span><strong>Send message</strong><small>Patient or cardiologist</small></button>' +
        '<button type="button" data-consult-action="history" data-consult-id="' + esc(c.id) + '"><span data-icon="shield"></span><strong>Full history</strong><small>Timeline and related records</small></button>' +
      '</div>'
    );

    hydrateIcons('#modalBody');
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
  }

  function openMessageModal(consultId) {
    var c = findConsultation(consultId);
    if (!c) return;

    destroyModalSelect2();
    state.modalMode = 'message';
    state.activeConsult = c;

    $modalEyebrow.text('COMMUNICATIONS');
    $modalTitle.text('Send communication');
    $modalFoot.show();
    $cancelModal.show();
    $modalSubmit.text('Queue message').prop('disabled', false);

    $modalBody.html(
      '<div class="form-grid">' +
        '<label>Audience<select id="msgAudience"><option>Selected patient (' + esc(c.patient_name || 'Patient') + ')</option><option>Assigned cardiologist (' + esc(c.clinician_name || 'Unassigned') + ')</option></select></label>' +
        '<label>Channel<select id="msgChannel"><option>Push notification</option><option>SMS</option><option>Email</option></select></label>' +
        '<label class="span-2">Subject<input type="text" id="msgSubject" value="Consultation CON-' + esc(String(c.id).padStart(5, '0')) + ' update"></label>' +
        '<label class="span-2">Message<textarea id="msgBody" rows="3" placeholder="Type your message"></textarea></label>' +
      '</div>' +
      '<p class="demo-disclaimer"><strong>Note:</strong> Direct ad-hoc messaging requires a backend admin message endpoint; templates are managed under Communications.</p>'
    );

    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
  }

  // Open session workspace (#recordModal - LIVE CONSULTATION WORKSPACE)
  function openClinicalSessionModal(consultId) {
    var c = findConsultation(consultId);
    if (!c) return;

    var conCode = 'CON-' + String(c.id).padStart(5, '0');
    $recordEyebrow.text('LIVE CONSULTATION WORKSPACE');
    $recordTitle.text(conCode + ' • ' + (c.patient_name || 'Patient'));
    $recordSubtitle.text((c.reason || 'Consultation') + ' • ' + (c.service_mode_name || 'Remote') + ' • ' + String(c.state || '').replace(/_/g, ' '));

    $recordContent.html(
      '<div class="clinical-session-workspace">' +
        '<section class="session-video-panel">' +
          '<div class="session-video-stage">' +
            '<span class="session-secure"><span data-icon="shield"></span> Secure clinical session</span>' +
            '<div class="session-doctor"><div class="avatar">' + esc(initials(c.clinician_name || 'DR')) + '</div><strong>' + esc(c.clinician_name || 'Awaiting cardiologist') + '</strong><small>' + esc(String(c.state || '').replace(/_/g, ' ')) + '</small></div>' +
            '<div class="session-patient"><div class="avatar">' + esc(initials(c.patient_name || 'PT')) + '</div><span>' + esc(c.patient_name || 'Patient') + '</span></div>' +
          '</div>' +
          '<div class="session-controls">' +
            '<button type="button" data-session-control="microphone"><span data-icon="mail"></span>Mute</button>' +
            '<button type="button" data-session-control="camera"><span data-icon="video"></span>Camera</button>' +
            '<button type="button" data-session-control="share"><span data-icon="activity"></span>Share ECG</button>' +
            '<button type="button" class="danger" disabled title="Clinician closes session">Complete</button>' +
          '</div>' +
        '</section>' +
        '<section class="session-clinical-panel">' +
          '<div class="session-tabs">' +
            '<button type="button" class="active" data-session-tab="ecg">Live ECG</button>' +
            '<button type="button" data-session-tab="notes">Clinical notes</button>' +
            '<button type="button" data-session-tab="history">Patient history</button>' +
          '</div>' +
          '<div class="session-tab-panel active" data-session-panel="ecg" id="sessionEcgPanel"><p class="profile-note">Loading consultation ECGs...</p></div>' +
          '<div class="session-tab-panel" data-session-panel="notes" id="sessionNotesPanel"><p class="profile-note">Loading clinical report...</p></div>' +
          '<div class="session-tab-panel" data-session-panel="history" id="sessionHistoryPanel"><p class="profile-note">Loading patient summary...</p></div>' +
        '</section>' +
      '</div>'
    );

    hydrateIcons('#recordModal');
    state.activeConsult = c;
    $('#recordJoinSessionBtn').prop('disabled', false).text('Open secure session').show();
    $recordModal.addClass('open').attr('aria-hidden', 'false');

    apiRequest('GET', 'consultations/' + encodeURIComponent(c.id) + '/ecg-recordings')
      .done(function (res) {
        var recs = Array.isArray(res && res.data) ? res.data : [];
        var rec = recs[0] || null;
        if (!rec) {
          $('#sessionEcgPanel').html('<p class="profile-note">No ECG recordings attached to this consultation.</p>');
          return;
        }
        $('#sessionEcgPanel').html(
          '<div class="session-ecg"><svg viewBox="0 0 700 130" preserveAspectRatio="none"><path d="M0 72h75l14-14 14 30 18-82 20 118 21-52h80l14-13 15 29 18-81 20 116 21-51h80l14-14 15 30 18-82 20 118 21-52h80l14-13 15 29 18-81 20 116 21-51h40"/></svg></div>' +
          detailCells([
            ['ECG ID', 'ECG-' + esc(rec.id)],
            ['SIGNAL QUALITY', esc(rec.signal_quality || rec.state || '—')],
            ['LEAD', esc(rec.lead_configuration || '—')],
            ['SAMPLING', esc(rec.sampling_rate ? rec.sampling_rate + ' Hz' : '—')],
            ['DURATION', esc(rec.duration_ms ? Math.round(rec.duration_ms / 1000) + 's' : '—')],
            ['RECORDED', esc(formatDateTime(rec.recorded_at))]
          ])
        );
      })
      .fail(function () {
        $('#sessionEcgPanel').html('<p class="profile-note">No ECG recordings available.</p>');
      });

    apiRequest('GET', 'consultations/' + encodeURIComponent(c.id) + '/report')
      .done(function (res) {
        var rpt = (res && res.data) ? res.data : null;
        if (!rpt) {
          $('#sessionNotesPanel').html('<p class="profile-note">No clinical report submitted yet.</p>');
          return;
        }
        $('#sessionNotesPanel').html(
          '<textarea readonly>' + esc(rpt.content || '') + '</textarea>' +
          '<p class="profile-note" style="margin-top:8px">State: <strong>' + esc(rpt.state || 'draft') + '</strong> &bull; Version ' + esc(rpt.version || 1) + '</p>'
        );
      })
      .fail(function () {
        $('#sessionNotesPanel').html('<p class="profile-note">No clinical report submitted yet.</p>');
      });

    apiRequest('GET', 'admin/patients/' + encodeURIComponent(c.patient_id) + '/profile')
      .done(function (res) {
        var bundle = (res && res.data) ? res.data : null;
        var pt = bundle && bundle.patient ? bundle.patient : null;
        if (!pt) {
          $('#sessionHistoryPanel').html('<p class="profile-note">Patient details unavailable.</p>');
          return;
        }
        var latestRec = bundle.ecg_recordings && bundle.ecg_recordings[0] ? formatDateTime(bundle.ecg_recordings[0].recorded_at) : 'None';
        $('#sessionHistoryPanel').html(
          detailCells([
            ['PATIENT', esc(pt.name)],
            ['PATIENT ID', 'PT-' + esc(String(pt.id).padStart(6, '0'))],
            ['REGION', esc((pt.region && pt.region.name) || '—')],
            ['LATEST ECG', esc(latestRec)],
            ['CONSULTATION REASON', esc(c.reason || '—')],
            ['PAYMENT', esc(c.payment_status || '—')]
          ]) +
          '<button type="button" class="secondary-btn js-session-open-patient" data-patient-id="' + esc(pt.id) + '">Open complete patient profile</button>'
        );
      })
      .fail(function () {
        $('#sessionHistoryPanel').html('<p class="profile-note">Patient summary unavailable.</p>');
      });
  }

  function closeRecordModal() {
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
  }

  // Patient profile modal (#profileModal)
  function openPatientProfileModal(patientId) {
    state.activeProfile = null;
    state.activeProfileBundle = null;
    state.activeProfileTab = 'overview';

    $profileTabs.find('button').removeClass('active');
    $profileTabs.find('button[data-profile-tab="overview"]').addClass('active');
    $profileIdentity.html('<div class="profile-avatar">PT</div><div class="profile-identity-copy"><span>PATIENT PROFILE</span><h2>Loading...</h2><p>Fetching patient details</p></div>');
    $profileBadge.html('<i></i> Loading');
    $profileContent.html('<p class="profile-note">Loading patient profile...</p>');
    $profileVerifyActions.html('');

    $profileModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    apiRequest('GET', 'admin/patients/' + encodeURIComponent(patientId) + '/profile')
      .done(function (res) {
        var bundle = (res && res.data) ? res.data : null;
        state.activeProfileBundle = bundle;
        state.activeProfile = (bundle && bundle.patient) ? bundle.patient : null;
        if (!state.activeProfile) {
          $profileContent.html('<p class="profile-note">Patient details not available.</p>');
          return;
        }
        renderProfileHeader();
        renderProfileTab();
      })
      .fail(function (xhr) {
        $profileIdentity.find('h2').text('Unavailable');
        $profileContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function closeProfileModal() {
    $profileModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$historyModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
    state.activeProfile = null;
    state.activeProfileBundle = null;
  }

  function renderProfileHeader() {
    var p = state.activeProfile;
    if (!p) return;

    var ptCode = 'PT-' + String(p.id).padStart(6, '0');
    var regionName = p.region && p.region.name ? p.region.name : 'No region';
    var idStatus = String(p.identity_status || 'unverified');
    var idLabel = idStatus.charAt(0).toUpperCase() + idStatus.slice(1);

    $profileIdentity.html(
      '<div class="profile-avatar">' + esc(initials(p.name)) + '</div>' +
      '<div class="profile-identity-copy">' +
        '<span>PATIENT PROFILE</span>' +
        '<h2>' + esc(p.name) + '</h2>' +
        '<p><b>' + esc(ptCode) + '</b>' + (p.gender ? ' &bull; ' + esc(p.gender) : '') + ' &bull; ' + esc(regionName) + ' &bull; ' + esc(p.account_status || 'active') + '</p>' +
      '</div>'
    );
    $profileBadge.html('<i></i> ' + esc(idLabel));
  }

  function renderProfileTab() {
    var p = state.activeProfile;
    var bundle = state.activeProfileBundle || {};
    if (!p) return;

    var ptCode = 'PT-' + String(p.id).padStart(6, '0');
    var regionName = p.region && p.region.name ? p.region.name : '—';
    var contacts = Array.isArray(p.emergency_contacts) ? p.emergency_contacts : [];
    var consents = Array.isArray(p.consents) ? p.consents : [];
    var summary = bundle.summary || {};
    var medicalItems = (bundle.clinical_context && Array.isArray(bundle.clinical_context.medical_items)) ? bundle.clinical_context.medical_items : [];
    var ecgRecordings = Array.isArray(bundle.ecg_recordings) ? bundle.ecg_recordings : [];
    var consultations = Array.isArray(bundle.consultations) ? bundle.consultations : [];
    var devices = Array.isArray(bundle.devices) ? bundle.devices : [];
    var dataRequests = Array.isArray(bundle.data_rights_requests) ? bundle.data_rights_requests : [];
    var primaryContact = contacts.length ? (contacts[0].name + ' • ' + contacts[0].phone) : '—';
    var activeConsents = consents.filter(function (c) { return !c.withdrawn_at; }).length;
    var idStatus = String(p.identity_status || 'unverified');
    var idLabel = idStatus.charAt(0).toUpperCase() + idStatus.slice(1);
    var latestEcg = ecgRecordings[0] || null;
    var latestDevice = devices[0] || null;

    var conditions = medicalItems.filter(function (m) {
      return String((m.type && m.type.code) || '').toLowerCase().indexOf('condition') !== -1;
    }).map(function (m) { return m.label; });
    var allergies = medicalItems.filter(function (m) {
      return String((m.type && m.type.code) || '').toLowerCase().indexOf('allerg') !== -1;
    }).map(function (m) { return m.label; });
    var medications = medicalItems.filter(function (m) {
      return String((m.type && m.type.code) || '').toLowerCase().indexOf('med') !== -1;
    }).map(function (m) { return m.label + (m.dose ? ' (' + m.dose + ')' : ''); });

    if (state.activeProfileTab === 'overview') {
      var infoCard = profileCard(
        'Patient information',
        'Identity, contact and care-network registration',
        detailCells([
          ['FULL NAME', esc(p.name)],
          ['PATIENT ID', esc(ptCode)],
          ['DATE OF BIRTH', esc(formatDate(p.birth_date))],
          ['GENDER', esc(p.gender || '—')],
          ['PHONE', esc(p.phone || '—')],
          ['REGION', esc(regionName)],
          ['EMAIL', esc(p.email || '—')],
          ['EMERGENCY CONTACT', esc(primaryContact)],
          ['ACCOUNT STATUS', esc(p.account_status || 'active')]
        ])
      );

      var ecgBody = latestEcg
        ? '<div class="profile-ecg"><svg viewBox="0 0 800 100" preserveAspectRatio="none"><path d="M0 55H85l14-12 14 25 17-57 18 78 20-34h105l15-13 16 26 18-58 18 79 20-34h112l15-12 15 25 18-57 18 78 20-34h112l15-13 16 26 18-58 18 79 20-34H800"/></svg></div>' +
          detailCells([
            ['RECORDED', esc(formatDate(latestEcg.recorded_at))],
            ['DEVICE', esc((latestEcg.device && latestEcg.device.serial_number) || latestEcg.capture_source || '—')],
            ['SAMPLING', esc(latestEcg.sampling_rate ? latestEcg.sampling_rate + ' Hz' : '—')],
            ['SIGNAL / STATE', esc(latestEcg.signal_quality || latestEcg.state || '—')],
            ['LEAD', esc(latestEcg.lead_configuration || '—')],
            ['DURATION', esc(latestEcg.duration_ms ? Math.round(latestEcg.duration_ms / 1000) + 's' : '—')]
          ])
        : '<p class="profile-note">No ECG recordings recorded yet.</p>';

      var summaryCard = profileCard(
        'Care summary',
        'Current care indicators',
        '<div class="profile-metrics">' +
          '<div><small>ECG RECORDINGS</small><strong>' + esc(summary.ecg_recordings_count || 0) + '</strong></div>' +
          '<div><small>CONSULTATIONS</small><strong>' + esc(summary.consultations_count || 0) + '</strong></div>' +
          '<div><small>UPCOMING</small><strong>' + esc(summary.upcoming_consultations_count || 0) + '</strong></div>' +
          '<div><small>PAYMENTS</small><strong>' + esc(formatMoney(summary.payments)) + '</strong></div>' +
        '</div>'
      );

      var contextBody = medicalItems.length
        ? '<div class="profile-tags">' + medicalItems.map(function (m) { return '<span class="profile-tag">' + esc(m.label) + '</span>'; }).join('') + '</div>' +
          (medications.length ? '<p class="profile-note" style="margin-top:12px"><strong>Current medication:</strong> ' + esc(medications.join(', ')) + '.</p>' : '')
        : '<p class="profile-note">No clinical conditions or medications recorded yet.</p>';

      var deviceRow = latestDevice && latestDevice.device
        ? '<div><span class="metric-icon blue" data-icon="device"></span><p><strong>' + esc(latestDevice.device.serial_number) + '</strong><small>' + esc((latestDevice.device.model && latestDevice.device.model.name) || 'Assigned ECG device') + '</small></p>' + statusPill(latestDevice.assignment && latestDevice.assignment.status) + '</div>'
        : '';

      var assignmentCard = profileCard(
        'Connected care assignment',
        'Device, facility and consent',
        '<div class="profile-list">' +
          deviceRow +
          '<div><span class="metric-icon violet" data-icon="shield"></span><p><strong>Identity status</strong><small>Registered ' + esc(formatDate(p.registered_at)) + '</small></p>' + identityPill(p.identity_status) + '</div>' +
          '<div><span class="metric-icon teal" data-icon="file"></span><p><strong>Consent status</strong><small>' + esc(activeConsents) + ' active of ' + esc(consents.length) + ' recorded</small></p><span class="pill ' + (activeConsents ? 'green-pill' : 'amber-pill') + '">' + (activeConsents ? 'Verified' : 'Pending') + '</span></div>' +
        '</div>'
      );

      $profileContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + infoCard + profileCard('Latest ECG', 'Most recent connected recording', ecgBody) + '</div>' +
          '<aside class="profile-stack">' + summaryCard + profileCard('Active clinical context', 'Information visible to authorised care teams', contextBody) + assignmentCard + '</aside>' +
        '</div>'
      );
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'care') {
      var clinicalInfoCard = profileCard(
        'Clinical information',
        'Current patient-declared and clinician-maintained data',
        detailCells([
          ['KNOWN CONDITIONS', esc(conditions.length ? conditions.join(', ') : (medicalItems.length ? medicalItems.map(function (m) { return m.label; }).join(', ') : '—'))],
          ['ALLERGIES', esc(allergies.length ? allergies.join(', ') : '—')],
          ['CURRENT MEDICATIONS', esc(medications.length ? medications.join(', ') : '—')],
          ['BLOOD GROUP', esc(p.blood_group || '—')],
          ['DATE OF BIRTH', esc(formatDate(p.birth_date))],
          ['IDENTITY STATUS', esc(idLabel)],
          ['ADDRESS', esc(p.address || '—')],
          ['ACCOUNT STATUS', esc(p.account_status || 'active')],
          ['REGION', esc(regionName)]
        ])
      );
      var cRows = contacts.map(function (c) {
        return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + esc(c.relationship) + '</td><td>' + esc(c.phone) + '</td><td>' + statusPill(c.visibility || 'restricted') + '</td></tr>';
      }).join('');
      var upcomingList = consultations.filter(function (c) {
        return ['completed', 'report_released', 'cancelled', 'declined'].indexOf(String(c.state || '').toLowerCase()) === -1;
      });
      var planBody = upcomingList.length
        ? '<div class="profile-list">' + upcomingList.slice(0, 3).map(function (c) {
          return '<div><span class="metric-icon coral" data-icon="video"></span><p><strong>' + esc(c.reason || 'Consultation') + '</strong><small>' + esc((c.clinician && c.clinician.name) || 'Unassigned') + ' &bull; ' + esc((c.service_mode && c.service_mode.name) || 'Remote') + '</small></p>' + statusPill(c.state) + '</div>';
        }).join('') + '</div>'
        : '<p class="profile-note">No active follow-up plan yet.</p>';
      var commCard = profileCard(
        'Emergency and communication',
        'Authorised contact and preferences',
        detailCells([
          ['EMERGENCY CONTACT', esc(primaryContact)],
          ['PRIMARY PHONE', esc(p.phone || '—')],
          ['EMAIL', esc(p.email || '—')],
          ['REGION', esc(regionName)],
          ['REGISTERED', esc(formatDate(p.registered_at))],
          ['ACTIVE CONSENTS', esc(activeConsents)]
        ])
      );
      var privacyCard = profileCard(
        'Privacy controls',
        'Patient-linked safeguards',
        '<div class="profile-list">' +
          '<div><span class="metric-icon teal" data-icon="shield"></span><p><strong>Care consent</strong><small>' + esc(activeConsents) + ' active policy acceptance(s)</small></p><span class="pill ' + (activeConsents ? 'green-pill' : 'amber-pill') + '">' + (activeConsents ? 'Verified' : 'Pending') + '</span></div>' +
          '<div><span class="metric-icon blue" data-icon="users"></span><p><strong>Emergency contacts</strong><small>' + esc(contacts.length) + ' authorised contact(s)</small></p></div>' +
        '</div>'
      );
      $profileContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + clinicalInfoCard + profileCard('Emergency contacts', 'Authorised emergency contacts on file', profileTable(['Name', 'Relationship', 'Phone', 'Visibility'], cRows, 'No emergency contacts recorded yet.')) + profileCard('Consultation and follow-up plan', 'Active care plan and next actions', planBody) + '</div>' +
          '<aside class="profile-stack">' + commCard + privacyCard + '</aside>' +
        '</div>'
      );
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'activity') {
      var eRows = ecgRecordings.map(function (r) {
        return '<tr><td><strong>ECG-' + esc(r.id) + '</strong></td><td>' + esc(formatDate(r.recorded_at)) + '</td><td>' + esc((r.device && r.device.serial_number) || r.capture_source || '—') + '</td><td>' + esc(r.lead_configuration || '—') + '</td><td>' + statusPill(r.signal_quality || r.state) + '</td></tr>';
      }).join('');
      var conRows = consultations.map(function (c) {
        return '<tr><td><strong>CON-' + esc(c.id) + '</strong></td><td>' + esc(formatDate(c.starts_at || c.requested_at)) + '</td><td>' + esc((c.clinician && c.clinician.name) || 'Unassigned') + '</td><td>' + esc((c.service_mode && c.service_mode.name) || c.reason || '—') + '</td><td>' + statusPill(c.state) + '</td></tr>';
      }).join('');
      $profileContent.html(
        profileCard('ECG recording history', 'Connected recordings and review outcome', profileTable(['ECG ID', 'Recorded', 'Device', 'Lead', 'Status'], eRows, 'No ECG recordings recorded yet.')) +
        profileCard('Consultation history', 'Requests, assigned clinicians and completion', profileTable(['Consultation', 'Date', 'Cardiologist', 'Type', 'Status'], conRows, 'No consultations recorded yet.'))
      );
      return;
    }

    var docItems = consents.map(function (c) {
      var stateLabel = c.withdrawn_at ? 'Withdrawn ' + formatDate(c.withdrawn_at) : 'Accepted ' + formatDate(c.accepted_at);
      return '<div class="profile-doc"><span data-icon="file"></span><div><strong>' + esc(c.type_code) + '</strong><small>v' + esc(c.version) + ' &bull; ' + esc(stateLabel) + '</small></div></div>';
    });
    var latestVersion = consents.length ? (consents[0].type_code + ' v' + consents[0].version) : '—';
    var govCard = profileCard(
      'Document governance',
      'Version and retention controls',
      detailCells([
        ['CONSENT OWNER', esc(p.name)],
        ['LATEST VERSION', esc(latestVersion)],
        ['ACTIVE CONSENTS', esc(activeConsents)],
        ['IDENTITY STATUS', esc(idLabel)],
        ['PROFILE VERSION', 'v' + esc(p.profile_version || 1)],
        ['REGISTERED', esc(formatDate(p.registered_at))]
      ])
    );
    var dRows = devices.map(function (d) {
      return '<div><span class="metric-icon blue" data-icon="device"></span><p><strong>' + esc(d.device.serial_number) + '</strong><small>' + esc(d.device.vendor.name + ' ' + d.device.model.name) + '</small></p>' + statusPill(d.assignment.status) + '</div>';
    }).join('');
    var rRows = dataRequests.map(function (r) {
      return '<div><span class="metric-icon violet" data-icon="download"></span><p><strong>' + esc((r.request_type && r.request_type.name) || 'Data request') + '</strong><small>' + esc(formatDate(r.created_at)) + '</small></p>' + statusPill(r.state) + '</div>';
    }).join('');
    $profileContent.html(
      '<div class="profile-grid">' +
        '<div class="profile-stack">' + profileCard('Patient documents', 'Consent and policy records', docItems.length ? ('<div class="profile-docs">' + docItems.join('') + '</div>') : '<p class="profile-note">No policy documents accepted yet.</p>') + govCard + '</div>' +
        '<aside class="profile-stack">' + profileCard('Assigned device records', 'Device evidence linked to this patient', dRows ? ('<div class="profile-list">' + dRows + '</div>') : '<p class="profile-note">No assigned devices recorded.</p>') + profileCard('Data requests', 'Patient rights and operational handling', rRows ? ('<div class="profile-list">' + rRows + '</div>') : '<p class="profile-note">No data rights requests.</p>') + '</aside>' +
      '</div>'
    );
    hydrateIcons('#profileContent');
  }

  // History modal (#historyModal)
  function openHistoryModal(consultId) {
    var c = findConsultation(consultId);
    if (!c) return;

    state.activeHistoryConsult = c;
    state.activeHistoryEvents = [];
    state.activeHistoryTab = 'overview';

    $historyTabs.find('button').removeClass('active');
    $historyTabs.find('button[data-history-tab="overview"]').addClass('active');
    $historyType.text('CONSULTATION • CON-' + String(c.id).padStart(5, '0'));
    $historyTitle.text((c.patient_name || 'Patient') + ' • ' + (c.service_tier_name || 'Consultation'));
    $historySubtitle.text('Complete record provenance, activity and access accountability');
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading consultation history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    apiRequest('GET', 'admin/audit-events', { resource_type: 'consultation', resource_id: c.id })
      .done(function (res) {
        state.activeHistoryEvents = Array.isArray(res && res.data) ? res.data : [];
        renderHistoryHeader();
        renderHistoryTab();
      })
      .fail(function () {
        renderHistoryHeader();
        renderHistoryTab();
      });
  }

  function closeHistoryModal() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
    state.activeHistoryConsult = null;
    state.activeHistoryEvents = [];
  }

  function renderHistoryHeader() {
    var c = state.activeHistoryConsult;
    if (!c) return;

    $historySummary.html(
      '<div><small>STATUS</small>' + statusPill(c.state) + '</div>' +
      '<div><small>AUDIT EVENTS</small><strong>' + esc(state.activeHistoryEvents.length) + '</strong></div>' +
      '<div><small>REQUESTED</small><strong>' + esc(formatDate(c.requested_at)) + '</strong></div>' +
      '<div><small>CARDIOLOGIST</small><strong>' + esc(c.clinician_name || 'Unassigned') + '</strong></div>' +
      '<div><small>VERSION</small><strong>v' + esc(c.version || 1) + '</strong></div>'
    );
  }

  function renderHistoryTab() {
    var c = state.activeHistoryConsult;
    if (!c) return;
    var events = state.activeHistoryEvents || [];

    if (state.activeHistoryTab === 'overview') {
      var recordCard = profileCard(
        'Current record',
        'Authoritative consultation values',
        detailCells([
          ['CONSULTATION ID', 'CON-' + esc(String(c.id).padStart(5, '0'))],
          ['PATIENT', esc(c.patient_name || '—')],
          ['CARDIOLOGIST', esc(c.clinician_name || 'Unassigned')],
          ['SERVICE TIER', esc(c.service_tier_name || '—')],
          ['SERVICE MODE', esc(c.service_mode_name || '—')],
          ['REASON', esc(c.reason || '—')],
          ['REQUESTED AT', esc(formatDateTime(c.requested_at))],
          ['SCHEDULED START', esc(formatDateTime(c.starts_at))]
        ])
      );
      var provenanceCard = profileCard(
        'Provenance statement',
        'Audit trail & record integrity',
        '<p class="profile-note">Derived from <strong>' + esc(events.length) + '</strong> recorded audit event(s). Current state: <strong>' + esc(String(c.state || '').replace(/_/g, ' ')) + '</strong>.</p>'
      );
      $historyContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + recordCard + '</div>' +
          '<aside class="profile-stack">' + provenanceCard + '</aside>' +
        '</div>'
      );
      return;
    }

    var evRows = events.map(function (ev) {
      return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc(ev.actor_name || ev.actor_id || 'System') + '</td><td>' + esc(ev.purpose || '—') + '</td><td>' + esc(formatDateTime(ev.created_at)) + '</td></tr>';
    }).join('');

    $historyContent.html(
      profileCard(
        'Audit trail',
        'Recorded consultation activity',
        profileTable(['Action', 'Actor', 'Context', 'Timestamp'], evRows, 'No audit events recorded yet.')
      )
    );
  }

  // Events
  function bindEvents() {
    $consultSearch.on('input', function () {
      state.search = $(this).val() || '';
      renderTable();
    });

    $consultTabs.on('click', 'button', function () {
      $consultTabs.find('button').removeClass('active');
      $(this).addClass('active');
      state.status = $(this).data('status') || '';
      loadConsultations(1);
    });

    $('#consultFlowStrip').on('click', '[data-flow-status]', function () {
      var st = $(this).data('flow-status') || '';
      $('#consultFlowStrip [data-flow-status]').removeClass('active');
      $(this).addClass('active');
      $consultTabs.find('button').removeClass('active');
      $consultTabs.find('button[data-status="' + st + '"]').addClass('active');
      state.status = st;
      loadConsultations(1);
    });

    $prevBtn.on('click', function () {
      if (state.paginator.current_page > 1) {
        loadConsultations(state.paginator.current_page - 1);
      }
    });

    $nextBtn.on('click', function () {
      if (state.paginator.current_page < state.paginator.last_page) {
        loadConsultations(state.paginator.current_page + 1);
      }
    });

    $('#createConsultBtn').on('click', function () {
      if (window.showToast) {
        window.showToast('Create consultation', 'Patients request consultations via the mobile/patient app (POST /consultations).');
      }
    });

    $consultRows.on('click', '.js-assign-consult', function () {
      openAssignModal($(this).data('id'));
    });

    $consultRows.on('click', '.js-open-consult', function () {
      openConsultWorkspace($(this).data('id'));
    });

    $consultRows.on('click', '.js-consult-history', function () {
      openHistoryModal($(this).data('id'));
    });

    $modalForm.on('submit', function (e) {
      e.preventDefault();
      if (state.modalMode === 'assign') {
        submitAssign();
      } else if (state.modalMode === 'message') {
        closeActionModal();
        if (window.showToast) {
          window.showToast('Communications', 'Direct admin messaging endpoint is pending on the backend.');
        }
      } else {
        closeActionModal();
      }
    });

    $modalBody.on('click', '[data-consult-action]', function () {
      var action = $(this).data('consult-action');
      var id = $(this).data('consult-id');
      var c = findConsultation(id);
      closeActionModal();
      if (!c) return;
      if (action === 'patient') {
        openPatientProfileModal(c.patient_id);
      } else if (action === 'session') {
        openClinicalSessionModal(id);
      } else if (action === 'message') {
        openMessageModal(id);
      } else if (action === 'history') {
        openHistoryModal(id);
      }
    });

    $('#closeModal, #cancelModal').on('click', closeActionModal);
    $actionModal.on('click', function (e) {
      if (e.target === this) closeActionModal();
    });

    $recordContent.on('click', '[data-session-tab]', function () {
      var tab = $(this).data('session-tab');
      var $panel = $(this).closest('.session-clinical-panel');
      $panel.find('[data-session-tab]').removeClass('active');
      $(this).addClass('active');
      $panel.find('[data-session-panel]').removeClass('active');
      $panel.find('[data-session-panel="' + tab + '"]').addClass('active');
    });

    $recordContent.on('click', '[data-session-control]', function () {
      $(this).toggleClass('active');
    });

    $recordContent.on('click', '.js-session-open-patient', function () {
      var pid = $(this).data('patient-id');
      closeRecordModal();
      openPatientProfileModal(pid);
    });

    $('#recordHistoryBtn').on('click', function () {
      if (!state.activeConsult) return;
      var id = state.activeConsult.id;
      closeRecordModal();
      openHistoryModal(id);
    });

    $('#recordJoinSessionBtn').on('click', function () {
      $(this).prop('disabled', true).text('Session active');
      if (window.showToast) {
        window.showToast('Secure session opened', 'Consultation ECG and clinical report details are active.');
      }
    });

    $('#closeRecord, #recordCloseButton').on('click', closeRecordModal);
    $recordModal.on('click', function (e) {
      if (e.target === this) closeRecordModal();
    });

    $profileTabs.on('click', 'button', function () {
      $profileTabs.find('button').removeClass('active');
      $(this).addClass('active');
      state.activeProfileTab = $(this).data('profile-tab');
      renderProfileTab();
    });

    $('#closeProfile, #profileCloseButton').on('click', closeProfileModal);
    $profileModal.on('click', function (e) {
      if (e.target === this) closeProfileModal();
    });

    $historyTabs.on('click', 'button', function () {
      $historyTabs.find('button').removeClass('active');
      $(this).addClass('active');
      state.activeHistoryTab = $(this).data('history-tab');
      renderHistoryTab();
    });

    $('#closeHistory').on('click', closeHistoryModal);
    $historyModal.on('click', function (e) {
      if (e.target === this) closeHistoryModal();
    });

    $(document).on('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($recordModal.hasClass('open')) closeRecordModal();
      else if ($historyModal.hasClass('open')) closeHistoryModal();
      else if ($actionModal.hasClass('open')) closeActionModal();
      else if ($profileModal.hasClass('open')) closeProfileModal();
    });
  }

  // Init
  function init() {
    if (!$page.length) return;
    var crumb = document.querySelector('#crumb');
    if (crumb) crumb.textContent = 'Consultation operations';
    bindEvents();
    loadConsultations(1);
  }

  init();
});
