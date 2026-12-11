jQuery(function ($) {
  if (!$('#page-emergency').length) return;

  // 1. Elements
  var $rows = $('#emergencyRows');
  var $listError = $('#emergencyListError');
  var $search = $('#emergencySearch');
  var $tabs = $('#emergencyTabs');
  var $pageInfo = $('#emergencyPageInfo');
  var $pageIndicator = $('#emergencyPageIndicator');
  var $prevBtn = $('#emergencyPrevBtn');
  var $nextBtn = $('#emergencyNextBtn');
  var $triageCapacity = $('#triageCapacity');

  var $recordModal = $('#recordModal');
  var $recordEyebrow = $('#recordEyebrow');
  var $recordTitle = $('#recordTitle');
  var $recordSubtitle = $('#recordSubtitle');
  var $recordContent = $('#recordContent');
  var $recordPatientHistoryBtn = $('#recordPatientHistoryBtn');
  var $recordReferralBtn = $('#recordReferralBtn');

  var $actionModal = $('#actionModal');
  var $modalEyebrow = $('#modalEyebrow');
  var $modalTitle = $('#modalTitle');
  var $modalBody = $('#modalBody');
  var $modalForm = $('#modalForm');
  var $modalSubmit = $('#modalSubmit');
  var $backdrop = $('#backdrop');

  var $historyModal = $('#historyModal');
  var $historyType = $('#historyType');
  var $historyTitle = $('#historyTitle');
  var $historySubtitle = $('#historySubtitle');
  var $historySummary = $('#historySummary');
  var $historyTabs = $('#historyTabs');
  var $historyContent = $('#historyContent');

  // 2. State
  var state = {
    rows: [],
    paginator: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    filter: 'all',
    search: '',
    activeCase: null,
    modalMode: null, // 'referral' | 'resolve'
    saving: false,
    facilitiesCache: null,
    serviceTypesCache: null,
    specialistsTotal: null,
    facilitiesTotal: null,
    activeHistoryData: null,
    activeHistoryTab: 'overview',
    metrics: null,
    searchTimer: null
  };

  // 3. Small helpers
  function esc(val) {
    return String(val === null || val === undefined ? '' : val).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function formatDate(val) {
    if (!val) return '—';
    var d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatElapsed(createdAt, resolvedAt) {
    if (!createdAt) return '—';
    var start = new Date(createdAt).getTime();
    var end = resolvedAt ? new Date(resolvedAt).getTime() : Date.now();
    if (isNaN(start) || isNaN(end) || end < start) return '—';
    var mins = Math.floor((end - start) / 60000);
    if (mins < 60) return String(mins).padStart(2, '0') + 'm';
    var hrs = Math.floor(mins / 60);
    return hrs + 'h ' + String(mins % 60).padStart(2, '0') + 'm';
  }

  function formatElapsedSeconds(seconds) {
    var total = Math.max(0, Number(seconds) || 0);
    if (total < 60) return Math.round(total) + 's';
    var mins = Math.floor(total / 60);
    if (mins < 60) return String(mins).padStart(2, '0') + ':' + String(Math.round(total % 60)).padStart(2, '0');
    return Math.floor(mins / 60) + 'h ' + String(mins % 60).padStart(2, '0') + 'm';
  }
  function alertCode(id) {
    return 'EMR-' + String(id || 0).padStart(6, '0');
  }

  function patientCode(id) {
    return 'PT-' + String(id || 0).padStart(6, '0');
  }

  function statusPill(value) {
    var raw = String(value || 'open').toLowerCase();
    var label = raw.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    var cls = 'blue-pill';
    if (raw === 'resolved' || raw === 'closed' || raw === 'accepted') cls = 'green-pill';
    else if (raw === 'critical' || raw === 'high' || raw === 'open') cls = 'red-pill';
    else if (raw === 'acknowledged' || raw === 'triaged' || raw === 'monitoring' || raw === 'referred' || raw === 'medium') cls = 'amber-pill';
    return '<span class="pill ' + cls + '">' + esc(label) + '</span>';
  }

  function detailCells(items) {
    return '<div class="profile-detail-grid">' + items.map(function (it) {
      return '<div><small>' + esc(it[0]) + '</small><strong>' + it[1] + '</strong></div>';
    }).join('') + '</div>';
  }

  function profileCard(title, subtitle, bodyHtml) {
    return '<section class="profile-card">' +
      '<div class="profile-card-head"><div><h3>' + esc(title) + '</h3>' +
      (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') +
      '</div></div>' + bodyHtml + '</section>';
  }

  function profileTable(headers, rowsHtml, emptyText) {
    if (!rowsHtml) return '<p class="profile-note">' + esc(emptyText) + '</p>';
    return '<div class="profile-table"><table><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
  }

  function hydrateIcons(container) {
    if (window.hydrate) {
      window.hydrate(document.querySelector(container) || document);
    }
  }

  function csvCell(val) {
    var str = String(val === null || val === undefined ? '' : val);
    if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function getErrorMessage(xhr) {
    var json = xhr && xhr.responseJSON;
    if (json && json.errors) {
      var firstKey = Object.keys(json.errors)[0];
      if (firstKey && json.errors[firstKey] && json.errors[firstKey][0]) {
        return json.errors[firstKey][0];
      }
    }
    if (json && json.message) return json.message;
    if (xhr && xhr.status === 401) return 'Session expired. Please sign in again.';
    return 'Request failed (' + ((xhr && xhr.status) || 'network error') + ').';
  }

  function apiRequest(method, path, data) {
    var opts = {
      url: window.apiCallUrl + path,
      method: method,
      headers: {
        Authorization: 'Bearer ' + window.apiToken,
        Accept: 'application/json'
      }
    };
    if (data) {
      if (method === 'GET') opts.data = data;
      else {
        opts.contentType = 'application/json';
        opts.data = JSON.stringify(data);
      }
    }
    return $.ajax(opts);
  }

  // 4. API calls
  function loadEmergencies(page) {
    page = page || 1;
    $listError.removeClass('show').text('');
    $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">Loading emergency cases...</td></tr>');

    var params = { page: page };
    if (state.search) params.search = state.search;
    if (state.filter === 'Critical' || state.filter === 'High') params.urgency = state.filter.toLowerCase();
    else if (state.filter === 'Resolved') params.status = 'resolved';
    apiRequest('GET', 'admin/emergencies', params)
      .done(function (res) {
        var rows = (res && Array.isArray(res.data)) ? res.data : [];
        state.rows = rows;
        state.paginator = {
          current_page: Number((res && res.current_page) || 1),
          last_page: Number((res && res.last_page) || 1),
          per_page: Number((res && res.per_page) || 20),
          total: Number((res && res.total) || rows.length),
          from: Number((res && res.from) || (rows.length ? 1 : 0)),
          to: Number((res && res.to) || rows.length)
        };

        var summary = (res && res.summary) || {};
        state.metrics = summary;
        $('#emActiveCount').text(Number(summary.active_count || 0));
        $('#emMedianAck').text(summary.median_ack_seconds == null ? '—' : formatElapsedSeconds(summary.median_ack_seconds));
        $('#emMedianShare').text(summary.median_secure_share_seconds == null ? '—' : formatElapsedSeconds(summary.median_secure_share_seconds));
        renderCapacity();
        renderRows();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        $listError.text(getErrorMessage(xhr)).addClass('show');
        $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">Unable to load emergency cases.</td></tr>');
        renderPager();
      });
  }

  function loadCapacityStats() {
    $.when(
      apiRequest('GET', 'admin/emergencies/clinicians'),
      apiRequest('GET', 'facilities', { page: 1 }),
      apiRequest('GET', 'admin/emergencies/summary')
    ).done(function (clinRes, facRes, summaryRes) {
      state.specialistsTotal = Number((clinRes[0] && (clinRes[0].total || (clinRes[0].data || []).length)) || 0);
      state.facilitiesTotal = Number((facRes[0] && facRes[0].total) || 0);
      state.metrics = (summaryRes[0] && summaryRes[0].data) || state.metrics;
      $('#emSpecialistsAvail').text(state.specialistsTotal);
      $('#emFacilitiesCount').text(state.facilitiesTotal);
      $('#emActiveCount').text(Number(state.metrics.active_count || 0));
      $('#emMedianAck').text(state.metrics.median_ack_seconds == null ? '—' : formatElapsedSeconds(state.metrics.median_ack_seconds));
      renderCapacity();
    }).fail(function () {
      renderCapacity();
    });
  }
  // 5. Render list & capacity
  function renderRows() {
    var q = $.trim(state.search).toLowerCase();
    var f = state.filter;

    var filtered = state.rows.filter(function (c) {
      var urgencyName = String((c.urgency && c.urgency.name) || '').toLowerCase();
      var urgencyCode = String((c.urgency && c.urgency.code) || '').toLowerCase();
      var status = String(c.status || '').toLowerCase();

      var matchesTab = true;
      if (f === 'Critical') matchesTab = urgencyCode === 'critical' || urgencyName === 'critical';
      else if (f === 'High') matchesTab = urgencyCode === 'high' || urgencyName === 'high';
      else if (f === 'Resolved') matchesTab = status === 'resolved';

      if (!matchesTab) return false;
      if (!q) return true;

      var hay = [
        alertCode(c.id),
        patientCode(c.patient_id),
        c.patient_name,
        c.patient_phone,
        c.region_name,
        c.clinician_name,
        c.referral && c.referral.facility_name,
        c.referral && c.referral.status,
        c.trigger && c.trigger.name,
        c.symptoms,
        c.urgency && c.urgency.name,
        c.status,
        c.clinician_name
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">No emergency cases match your filter.</td></tr>');
      return;
    }

    var html = filtered.map(function (c) {
      var isClosed = String(c.status || '').toLowerCase() === 'resolved';
      var patientLabel = c.patient_name || ('Patient #' + c.patient_id);
      var severity = (c.urgency && c.urgency.name) || c.status;
      var specialist = c.clinician_name || c.acknowledged_by_name || (c.acknowledged_by ? 'Clinician #' + c.acknowledged_by : 'Unassigned');
      var referralLabel = c.referral ? ((c.referral.facility_name || 'Facility') + ' / ' + c.referral.status) : '—';

      return '<tr>' +
        '<td><strong>' + esc(alertCode(c.id)) + '</strong><small class="table-sub">' + esc(isClosed ? 'Closed event' : 'Live escalation') + '</small></td>' +
        '<td><strong>' + esc(patientLabel) + '</strong><small class="table-sub">' + esc(patientCode(c.patient_id)) + (c.patient_phone ? ' · ' + esc(c.patient_phone) : '') + (c.region_name ? ' · ' + esc(c.region_name) : '') + (c.symptoms ? ' · ' + esc(c.symptoms) : '') + '</small></td>' +
        '<td>' + esc((c.trigger && c.trigger.name) || '—') + '</td>' +
        '<td>' + statusPill(severity) + '</td>' +
        '<td><strong>' + esc(formatElapsed(c.created_at, c.resolved_at)) + '</strong></td>' +
        '<td>' + esc(specialist) + '</td>' +
        '<td>' + (c.referral ? esc(referralLabel) : '—') + '</td>' +
        '<td><button class="row-action js-open-case" type="button" data-id="' + esc(c.id) + '">Open case</button></td>' +
      '</tr>';
    }).join('');

    $rows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' cases'
      : 'Showing <strong>0</strong> of 0 cases';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  function renderCapacity() {
    var metrics = state.metrics || {};
    var items = [
      ['Verified cardiologists', state.specialistsTotal !== null ? state.specialistsTotal + ' verified' : '—', 'teal', 'stethoscope'],
      ['Emergency facilities', state.facilitiesTotal !== null ? state.facilitiesTotal + ' listed' : '—', 'coral', 'grid'],
      ['Median acknowledgement', metrics.median_ack_seconds == null ? '—' : formatElapsedSeconds(metrics.median_ack_seconds), 'amber', 'clock'],
      ['Median secure share', metrics.median_secure_share_seconds == null ? '—' : formatElapsedSeconds(metrics.median_secure_share_seconds), 'violet', 'activity']
    ];
    $triageCapacity.html(items.map(function (x) {
      return '<div class="capacity-row"><span class="metric-icon ' + x[2] + '" data-icon="' + x[3] + '"></span>' +
        '<div><strong>' + esc(x[0]) + '</strong><small>' + esc(x[1]) + '</small></div><i></i></div>';
    }).join(''));
    hydrateIcons('#triageCapacity');
  }

  // 6. Open case modal (#recordModal)
  function openCaseModal(id) {
    $recordEyebrow.text('EMERGENCY TRIAGE');
    $recordTitle.text(alertCode(id));
    $recordSubtitle.text('Loading case details...');
    $recordContent.html('<p class="profile-note">Loading emergency case...</p>');
    $recordModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    apiRequest('GET', 'emergencies/' + encodeURIComponent(id))
      .done(function (res) {
        var c = (res && res.data) || null;
        if (!c) {
          $recordContent.html('<div class="login-error show">Case details unavailable.</div>');
          return;
        }
        state.activeCase = c;
        renderCaseModal(c);
      })
      .fail(function (xhr) {
        $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function renderCaseModal(c) {
    var patientName = (c.patient && c.patient.name) || ('Patient #' + c.patient_id);
    var severity = (c.urgency && c.urgency.name) || c.status;
    var severityClass = String(severity).toLowerCase() === 'resolved' ? 'resolved' : (String(severity).toLowerCase() === 'high' ? 'high' : 'critical');
    var triage = c.latest_triage || null;
    var referrals = Array.isArray(c.referrals) ? c.referrals : [];
    var events = Array.isArray(c.events) ? c.events : [];
    var report = c.patient_report || {};
    var locText = report.location ? (report.location.latitude.toFixed(4) + ', ' + report.location.longitude.toFixed(4)) : 'Not shared';

    $recordTitle.text(alertCode(c.id) + ' • ' + patientName);
    $recordSubtitle.text((c.status || 'open') + ' • ' + formatElapsed(c.created_at, c.resolved_at) + ' elapsed');
    $recordPatientHistoryBtn.data('patient-id', c.patient_id);

    var canRefer = triage && triage.referral_recommended && ['triaged', 'monitoring'].indexOf(String(c.status || '').toLowerCase()) !== -1;
    var canResolve = ['acknowledged', 'triaged', 'monitoring', 'referred'].indexOf(String(c.status || '').toLowerCase()) !== -1;
    $recordReferralBtn.prop('disabled', !canRefer);

    var timelineHtml = events.length
      ? '<div class="timeline-mini">' + events.map(function (ev, idx) {
          return '<div class="done"><i>' + (idx + 1) + '</i><p><strong>' + esc(String(ev.type || '').replace(/_/g, ' ')) + '</strong><small>' + esc(formatDate(ev.created_at)) + (ev.actor_id ? ' • User #' + esc(ev.actor_id) : '') + '</small></p></div>';
        }).join('') + '</div>'
      : '<p class="profile-note">No case events recorded yet.</p>';

    var referralText = referrals.length
      ? 'Referral #' + referrals[0].id + ' · ' + (referrals[0].facility_name || 'Facility') + ' (' + referrals[0].status + ')'
      : (triage && triage.referral_recommended ? 'Recommended — awaiting submission' : '—');

    $recordContent.html(
      '<div class="emergency-case">' +
        '<section class="profile-card">' +
          '<div class="case-alert ' + severityClass + '">' +
            '<span data-icon="activity"></span>' +
            '<div>' +
              '<small>APPROVED ALERT INDICATOR</small>' +
              '<strong>' + esc((c.trigger && c.trigger.name) || 'Emergency alert') + '</strong>' +
              '<p>' + esc(report.symptoms || c.symptoms || 'No symptoms recorded.') + (c.recording_id ? ' • ECG-' + esc(c.recording_id) : '') + '</p>' +
            '</div>' +
            statusPill(severity) +
          '</div>' +
          detailCells([
            ['PATIENT', esc(patientName) + ' (' + esc(patientCode(c.patient_id)) + ')'],
            ['PHONE / REGION', esc((c.patient && c.patient.phone) || '—') + ' / ' + esc(c.region_name || '—')],
            ['ACKNOWLEDGED BY', esc(c.acknowledged_by_name || 'Unassigned')],
            ['EMERGENCY CONTACTS', esc((c.emergency_contacts || []).map(function (contact) { return contact.name + ' (' + contact.relationship + ', ' + contact.phone + ')'; }).join('; ') || 'None authorized')],
            ['LOCATION', esc(locText)],
            ['TRIAGE DISPOSITION', esc(triage ? (triage.disposition_name + ' (' + triage.clinician_name + ')') : 'Awaiting clinician triage')],
            ['ASSIGNED SPECIALIST', esc(triage ? triage.clinician_name : (c.acknowledged_by ? 'Clinician #' + c.acknowledged_by : 'Unassigned'))],
            ['REFERRAL STATUS', esc(referralText)],
            ['CASE STATUS', statusPill(c.status)]
          ]) +
          timelineHtml +
        '</section>' +
        '<aside class="settlement-checks">' +
          '<h3>Rapid actions</h3>' +
          '<button type="button" class="primary-small wide-action js-em-action" data-action="assign">Assign rapid specialist</button>' +
          '<button type="button" class="secondary-btn wide-action js-em-action" data-action="share">Share ECG securely</button>' +
          '<button type="button" class="secondary-btn wide-action js-em-action" data-action="refer"' + (canRefer ? '' : ' title="Requires clinician triage with referral recommended"') + '>Initiate facility referral</button>' +
          '<button type="button" class="secondary-btn wide-action js-em-action" data-action="resolve"' + (canResolve ? '' : ' disabled') + '>Record handover / resolve</button>' +
          '<p class="privacy-note">Every access, disclosure and status change is added to the immutable case history.</p>' +
        '</aside>' +
      '</div>'
    );
    hydrateIcons('#recordModal');
  }

  function closeRecordModal() {
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$actionModal.hasClass('open') && !$historyModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
  }

  // 7. Action modal (Referral & Resolve)
  function closeActionModal() {
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$recordModal.hasClass('open') && !$historyModal.hasClass('open')) {
      $backdrop.removeClass('show');
    }
    state.modalMode = null;
    state.saving = false;
  }

  function loadVerifiedClinicians(selectId) {
    apiRequest('GET', 'admin/emergencies/clinicians').done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var options = '<option value="">Select verified clinician</option>' + list.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.public_name || c.name) + (c.professional_title ? ' · ' + esc(c.professional_title) : '') + '</option>';
      }).join('');
      $(selectId).html(options);
    });
  }

  function openLogEmergencyModal() {
    state.activeCase = null;
    state.modalMode = 'log';
    $modalEyebrow.text('OPERATIONS INTAKE');
    $modalTitle.text('Log emergency');
    $modalSubmit.text('Create emergency case').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="emModalError" role="alert"></div><div class="form-grid">' +
      '<label>Patient user ID *<input id="logPatientId" type="number" min="1" required></label>' +
      '<label>Trigger *<select id="logTrigger" required><option value="">Loading triggers...</option></select></label>' +
      '<label>ECG recording ID<input id="logRecordingId" type="number" min="1"></label>' +
      '<label>Urgency<select id="logUrgency"><option value="">Not set</option></select></label>' +
      '<label class="span-2">Symptoms / intake notes<textarea id="logSymptoms" rows="3" maxlength="2000"></textarea></label></div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    apiRequest('GET', 'masters/emergency-trigger-types').done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      $('#logTrigger').html('<option value="">Select trigger</option>' + list.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join(''));
    });
    apiRequest('GET', 'masters/emergency-urgency-levels').done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      $('#logUrgency').append(list.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join(''));
    });
  }

  function openAssignModal() {
    var c = state.activeCase;
    if (!c) return;
    state.modalMode = 'assign';
    $modalEyebrow.text('RAPID SPECIALIST ASSIGNMENT');
    $modalTitle.text('Assign ' + alertCode(c.id));
    $modalSubmit.text('Assign clinician').prop('disabled', false);
    $modalBody.html('<div class="login-error" id="emModalError" role="alert"></div><div class="form-grid"><label class="span-2">Verified clinician *<select id="assignClinician" required><option value="">Loading clinicians...</option></select></label><label class="span-2">Assignment reason<textarea id="assignReason" rows="2" maxlength="500"></textarea></label></div>');
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    loadVerifiedClinicians('#assignClinician');
  }

  function openShareModal() {
    var c = state.activeCase;
    if (!c) return;
    state.modalMode = 'share';
    var expiresDefault = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16);
    $modalEyebrow.text('PURPOSE-LIMITED ECG ACCESS');
    $modalTitle.text('Share ECG securely');
    $modalSubmit.text('Create secure share').prop('disabled', false);
    $modalBody.html('<div class="login-error" id="emModalError" role="alert"></div><div class="form-grid"><label>ECG recording ID *<input id="shareRecordingId" type="number" min="1" value="' + esc(c.recording_id || '') + '" required></label><label>Verified clinician *<select id="shareClinician" required><option value="">Loading clinicians...</option></select></label><label class="span-2">Purpose *<textarea id="sharePurpose" rows="2" minlength="8" maxlength="255" placeholder="Reason this clinician needs this ECG" required></textarea></label><label class="span-2">Access expires *<input id="shareExpiresAt" type="datetime-local" value="' + expiresDefault + '" required></label><small class="span-2">Access is limited to the selected clinician and ECG waveform, and expires within 24 hours.</small></div>');
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    loadVerifiedClinicians('#shareClinician');
  }
  function openReferralModal() {
    var c = state.activeCase;
    if (!c) return;
    if (!c.latest_triage || !c.latest_triage.referral_recommended) {
      if (window.showToast) window.showToast('Referral unavailable', 'Case must be triaged by a clinician with referral recommended first.');
      return;
    }

    state.modalMode = 'referral';
    $modalEyebrow.text('FACILITY REFERRAL');
    $modalTitle.text('Initiate referral • ' + alertCode(c.id));
    $modalSubmit.text('Submit referral').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="emModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Destination facility *<select id="refFacility" required><option value="">Loading facilities...</option></select></label>' +
        '<label class="span-2">Service type<select id="refServiceType"><option value="">Loading service types...</option></select></label>' +
        '<label class="span-2">Clinical summary *<textarea id="refSummary" rows="3" placeholder="Patient condition, ECG findings and handover notes" required></textarea></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    apiRequest('GET', 'facilities', { page: 1 }).done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var opts = '<option value="">Select facility</option>' + list.map(function (f) {
        return '<option value="' + esc(f.id) + '">' + esc(f.name) + '</option>';
      }).join('');
      $('#refFacility').html(opts);
    });

    apiRequest('GET', 'masters/referral_service_types').done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var opts = '<option value="">Optional</option>' + list.map(function (s) {
        return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>';
      }).join('');
      $('#refServiceType').html(opts);
    });
  }

  function openResolveModal() {
    var c = state.activeCase;
    if (!c) return;
    state.modalMode = 'resolve';
    $modalEyebrow.text('CASE HANDOVER');
    $modalTitle.text('Resolve case • ' + alertCode(c.id));
    $modalSubmit.text('Confirm resolve').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="emModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Handover / resolution reason *<textarea id="resolveReason" rows="3" placeholder="Document handover outcome or resolution reason" required></textarea></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
  }

  function handleActionSubmit(e) {
    e.preventDefault();
    if (state.saving || (!state.activeCase && state.modalMode !== 'log')) return;
    var $err = $('#emModalError');
    $err.removeClass('show').text('');

    if (state.modalMode === 'log') {
      var patientId = Number($('#logPatientId').val());
      var triggerId = Number($('#logTrigger').val());
      if (!patientId || !triggerId) { $err.text('Patient ID and trigger are required.').addClass('show'); return; }
      var payload = { patient_id: patientId, trigger_type_id: triggerId, dedupe_key: (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'web-' + Date.now() + '-' + Math.random().toString(16).slice(2)), symptoms: $.trim($('#logSymptoms').val()) || null };
      var recordingId = Number($('#logRecordingId').val());
      var urgencyId = Number($('#logUrgency').val());
      if (recordingId) payload.recording_id = recordingId;
      if (urgencyId) payload.urgency_id = urgencyId;
      state.saving = true; $modalSubmit.prop('disabled', true).text('Creating...');
      apiRequest('POST', 'admin/emergencies', payload).done(function (res) {
        var c = res && res.data; closeActionModal();
        if (window.showToast) window.showToast('Emergency logged', 'The emergency case was added to triage.');
        loadEmergencies(1); if (c && c.id) openCaseModal(c.id);
      }).fail(function (xhr) { $err.text(getErrorMessage(xhr)).addClass('show'); }).always(function () { state.saving = false; $modalSubmit.prop('disabled', false).text('Create emergency case'); });
      return;
    }

    if (state.modalMode === 'assign') {
      var clinicianId = Number($('#assignClinician').val());
      if (!clinicianId) { $err.text('Choose a verified clinician.').addClass('show'); return; }
      var emergencyId = state.activeCase.id;
      state.saving = true; $modalSubmit.prop('disabled', true).text('Assigning...');
      apiRequest('POST', 'admin/emergencies/' + encodeURIComponent(emergencyId) + '/assign', { clinician_id: clinicianId, reason: $.trim($('#assignReason').val()) || null }).done(function () {
        closeActionModal(); if (window.showToast) window.showToast('Specialist assigned', 'The clinician was assigned to this emergency.');
        loadEmergencies(state.paginator.current_page); openCaseModal(emergencyId);
      }).fail(function (xhr) { $err.text(getErrorMessage(xhr)).addClass('show'); }).always(function () { state.saving = false; $modalSubmit.prop('disabled', false).text('Assign clinician'); });
      return;
    }

    if (state.modalMode === 'share') {
      var recordingId = Number($('#shareRecordingId').val());
      var recipientId = Number($('#shareClinician').val());
      var purpose = $.trim($('#sharePurpose').val());
      var expiryValue = $('#shareExpiresAt').val();
      if (!recordingId || !recipientId || purpose.length < 8 || !expiryValue) { $err.text('Recording, verified clinician, purpose (at least 8 characters), and expiry are required.').addClass('show'); return; }
      var emergencyId = state.activeCase.id;
      state.saving = true; $modalSubmit.prop('disabled', true).text('Creating share...');
      apiRequest('POST', 'admin/emergencies/' + encodeURIComponent(emergencyId) + '/share-ecg', { recording_id: recordingId, recipient_id: recipientId, purpose: purpose, expires_at: new Date(expiryValue).toISOString() }).done(function (res) {
        closeActionModal(); if (window.showToast) window.showToast('ECG share created', 'Purpose-limited access expires ' + formatDate(res && res.data && res.data.expires_at) + '.');
        openCaseModal(emergencyId); loadEmergencies(state.paginator.current_page);
      }).fail(function (xhr) { $err.text(getErrorMessage(xhr)).addClass('show'); }).always(function () { state.saving = false; $modalSubmit.prop('disabled', false).text('Create secure share'); });
      return;
    }
    if (state.modalMode === 'referral') {
      var facilityId = $('#refFacility').val();
      var serviceTypeId = $('#refServiceType').val();
      var summary = $.trim($('#refSummary').val());
      if (!facilityId || !summary) {
        $err.text('Destination facility and clinical summary are required.').addClass('show');
        return;
      }
      var refPayload = {
        emergency_case_id: state.activeCase.id,
        destination_facility_id: Number(facilityId),
        clinical_summary: summary
      };
      if (serviceTypeId) refPayload.service_type_id = Number(serviceTypeId);

      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Submitting...');
      apiRequest('POST', 'referrals', refPayload)
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Referral submitted', 'Facility referral created.');
          openCaseModal(state.activeCase.id);
          loadEmergencies(state.paginator.current_page);
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Submit referral');
        });
      return;
    }

    if (state.modalMode === 'resolve') {
      var reason = $.trim($('#resolveReason').val());
      if (!reason) {
        $err.text('Resolution reason is required.').addClass('show');
        return;
      }
      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Resolving...');
      apiRequest('POST', 'emergencies/' + encodeURIComponent(state.activeCase.id) + '/resolve', { reason: reason })
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Case resolved', 'Emergency case marked resolved.');
          openCaseModal(state.activeCase.id);
          loadEmergencies(state.paginator.current_page);
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Confirm resolve');
        });
    }
  }

  // 8. Patient history modal (#historyModal)
  function openPatientHistoryModal(patientId) {
    if (!patientId) return;
    state.activeHistoryTab = 'overview';
    $historyTabs.find('button').removeClass('active').filter('[data-history-tab="overview"]').addClass('active');
    $historyType.text('PATIENT • ' + patientCode(patientId));
    $historyTitle.text('Loading...');
    $historySubtitle.text('');
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading patient audit history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    $.when(
      apiRequest('GET', 'admin/patients/' + encodeURIComponent(patientId)),
      apiRequest('GET', 'admin/patients/' + encodeURIComponent(patientId) + '/history', { per_page: 50 })
    ).done(function (ptRes, histRes) {
      var patient = (ptRes[0] && ptRes[0].data) || {};
      var hData = (histRes[0] && histRes[0].data) || {};
      var events = Array.isArray(hData.events) ? hData.events : [];
      state.activeHistoryData = { patient: patient, events: events };

      $historyTitle.text(patient.name || 'Patient #' + patientId);
      $historySubtitle.text('Account: ' + (patient.account_status || 'active') + ' • Identity: ' + (patient.identity_status || 'unverified'));
      $historySummary.html(
        '<div><small>ACCOUNT</small>' + statusPill(patient.account_status || 'active') + '</div>' +
        '<div><small>AUDIT EVENTS</small><strong>' + esc(events.length) + '</strong></div>' +
        '<div><small>IDENTITY</small>' + statusPill(patient.identity_status || 'unverified') + '</div>'
      );
      renderHistoryTab();
    }).fail(function (xhr) {
      $historyContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
    });
  }

  function renderHistoryTab() {
    var d = state.activeHistoryData;
    if (!d) return;
    var p = d.patient;
    var events = d.events;

    if (state.activeHistoryTab === 'overview') {
      $historyContent.html(profileCard('Current patient record', 'Authoritative account values', detailCells([
        ['PATIENT ID', esc(patientCode(p.id))],
        ['NAME', esc(p.name || '—')],
        ['PHONE', esc(p.phone || '—')],
        ['EMAIL', esc(p.email || '—')],
        ['REGION', esc((p.region && p.region.name) || '—')],
        ['IDENTITY STATUS', esc(p.identity_status || '—')]
      ])));
      return;
    }

    var rows = events.map(function (ev) {
      return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc((ev.actor && ev.actor.name) || 'System') + '</td><td>' + esc(ev.purpose || '—') + '</td><td>' + esc(formatDate(ev.created_at)) + '</td></tr>';
    }).join('');
    $historyContent.html(profileCard('Audit timeline', 'Append-only patient events', profileTable(['Action', 'Actor', 'Purpose', 'Timestamp'], rows, 'No audit events recorded yet.')));
  }

  function closeHistoryModal() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$recordModal.hasClass('open') && !$actionModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
  }

  // 9. Export CSV
  function exportRegisterCsv() {
    var params = {};
    if (state.search) params.search = state.search;
    if (state.filter === 'Critical' || state.filter === 'High') params.urgency = state.filter.toLowerCase();
    else if (state.filter === 'Resolved') params.status = 'resolved';
    apiRequest('GET', 'admin/emergencies/export', params).done(function (csv) {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'emergency-register.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }).fail(function (xhr) {
      if (window.showToast) window.showToast('Export failed', getErrorMessage(xhr));
    });
  }
  // 10. Events
    $search.on('input', function () {
    state.search = $(this).val() || '';
    clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(function () { loadEmergencies(1); }, 250);
  });

  $tabs    .on('click', 'button[data-emergency-filter]', function () {
    $tabs.find('button').removeClass('active');
    $(this).addClass('active');
    state.filter = $(this).data('emergency-filter') || 'all';
    loadEmergencies(1);
  });
$prevBtn    .on('click', function () {
    if (state.paginator.current_page > 1) loadEmergencies(state.paginator.current_page - 1);
  });

  $nextBtn    .on('click', function () {
    if (state.paginator.current_page < state.paginator.last_page) loadEmergencies(state.paginator.current_page + 1);
  });

  $rows    .on('click', '.js-open-case', function () {
    openCaseModal($(this).data('id'));
  });

  $('#emergencyExportBtn')    .on('click', exportRegisterCsv);

    $('#logEmergencyBtn')    .on('click', openLogEmergencyModal);

  $recordModal    .on('click', '.js-em-action', function () {
    var action = $(this).data('action');
    if (action === 'assign') return openAssignModal();
    if (action === 'share') return openShareModal();
    if (action === 'refer') return openReferralModal();
    if (action === 'resolve') return openResolveModal();
  });
$recordReferralBtn    .on('click', openReferralModal);
  $recordPatientHistoryBtn    .on('click', function () {
    openPatientHistoryModal($(this).data('patient-id'));
  });

  $('#closeRecord, #recordCloseButton')    .on('click', closeRecordModal);
  $recordModal    .on('click', function (e) { if (e.target === this) closeRecordModal(); });

  $('#closeModal, #cancelModal')    .on('click', closeActionModal);
  $actionModal    .on('click', function (e) { if (e.target === this) closeActionModal(); });
  $modalForm.on('submit', handleActionSubmit);

  $('#closeHistory')    .on('click', closeHistoryModal);
  $historyModal    .on('click', function (e) { if (e.target === this) closeHistoryModal(); });
  $historyTabs    .on('click', 'button[data-history-tab]', function () {
    $historyTabs.find('button').removeClass('active');
    $(this).addClass('active');
    state.activeHistoryTab = $(this).data('history-tab');
    renderHistoryTab();
  });

  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($actionModal.hasClass('open')) closeActionModal();
      else if ($historyModal.hasClass('open')) closeHistoryModal();
      else if ($recordModal.hasClass('open')) closeRecordModal();
    }
  });

  // 11. Init
  var pageTitle = $('#page-emergency .page-head h2').text().trim();
  if (pageTitle) $('#crumb').text(pageTitle);
  renderCapacity();
  loadEmergencies(1);
  loadCapacityStats();
});
