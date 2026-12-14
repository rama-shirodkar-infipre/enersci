(function ($) {
  'use strict';

  var page = document.querySelector('#page-reports');
  if (!page || !$) return;

  var $page = $(page);
  var $rows = $('#reportRows');
  var $listError = $('#reportListError');
  var $historyModal = $('#reportHistoryModal');
  var $detailModal = $('#reportDetailModal');
  var $backdrop = $('#backdrop');
  var state = {
    rows: [],
    page: 1,
    lastPage: 1,
    total: 0,
    status: '',
    search: '',
    activeReport: null,
    activeHistoryTab: 'overview',
    reportEvents: [],
    consultationEvents: [],
    pendingHistory: 0,
    historyError: false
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
      headers: {
        Authorization: 'Bearer ' + (window.apiToken || ''),
        Accept: 'application/json'
      }
    };
    if (data !== undefined && data !== null) {
      if (method === 'GET') options.data = data;
      else {
        options.contentType = 'application/json';
        options.data = JSON.stringify(data);
      }
    }
    return $.ajax(options);
  }

  function formatDate(value) {
    if (!value) return '';
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  function statusPill(value) {
    if (!value) return '';
    var status = String(value || 'unknown').toLowerCase();
    var label = status.replace(/_/g, ' ').replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
    var css = status === 'released' || status === 'active' ? 'green-pill' : status === 'signed' ? 'blue-pill' : status === 'draft' ? 'amber-pill' : 'red-pill';
    return '<span class="pill ' + css + '">' + esc(label) + '</span>';
  }

  function reportCode(report) {
    return report.id ? 'RPT-' + String(report.id).padStart(6, '0') : '';
  }

  function ecgReference(report) {
    return report.ecg_recording_id || report.ecg_id || report.ecg_recording_uuid || (report.ecg_recording && (report.ecg_recording.id || report.ecg_recording.recording_uuid)) || (report.ecg && report.ecg.id) || '';
  }

  function turnaround(report) {
    if (report.turnaround !== undefined && report.turnaround !== null) return report.turnaround;
    if (report.turnaround_minutes !== undefined && report.turnaround_minutes !== null) return report.turnaround_minutes + ' min';
    if (report.turnaround_seconds !== undefined && report.turnaround_seconds !== null) return Math.round(Number(report.turnaround_seconds) / 60) + ' min';
    return '';
  }

  function reportExcerpt(report) {
    var content = String(report.content || '').replace(/\s+/g, ' ').trim();
    var finding = String(report.finding || report.interpretation || '').replace(/\s+/g, ' ').trim();
    var summary = finding || content;
    return summary ? (summary.length > 105 ? summary.slice(0, 102) + '…' : summary) : '';
  }

  function reportAttachments(report) {
    var source = report.attachments || report.images || report.files || report.evidence || [];
    var attachments = Array.isArray(source) ? source.slice() : (source ? [source] : []);
    var recording = report.ecg_recording || report.ecg || {};
    [report.ecg_image_url, report.ecg_image, recording.image_url, recording.image, recording.preview_url].forEach(function (url) {
      if (url) attachments.push({ url: url, name: 'ECG recording' });
    });
    return attachments.filter(function (item) { return item && (typeof item === 'string' || item.url || item.path || item.file_path || item.image_url || item.file_url || item.public_url); });
  }

  function renderAttachments(report, compact) {
    var attachments = reportAttachments(report);
    if (!attachments.length) return '';
    return '<div class="report-attachments' + (compact ? ' compact' : '') + '">' + attachments.map(function (item) {
      var url = typeof item === 'string' ? item : (item.url || item.image_url || item.file_url || item.public_url || item.path || item.file_path || '');
      url = safeResourceUrl(url);
      if (!url) return '';
      var name = typeof item === 'string' ? 'Attached image' : (item.name || item.filename || item.title || 'Attached image');
      return '<a href="' + esc(url) + '" target="_blank" rel="noopener"><img src="' + esc(url) + '" alt="' + esc(name) + '" loading="lazy"><span>' + esc(name) + '</span></a>';
    }).join('') + '</div>';
  }

  function safeResourceUrl(value) {
    var url = String(value || '').trim();
    if (!url) return '';
    return /^https?:\/\//i.test(url) || !/^[a-z][a-z0-9+.-]*:/i.test(url) ? url : '';
  }

  function reportActionLabel(report) {
    return String(report.state || '').toLowerCase().replace(/[ _-]+/g, ' ').trim() === 'review required' ? 'Review' : 'Open';
  }

  function reportDetailMarkup(report) {
    var ECG = report.ecg_recording || report.ecg || {};
    var values = [detailCell('ECG ID', ecgReference(report)), detailCell('Speed', report.speed || ECG.speed), detailCell('Gain', report.gain || ECG.gain), detailCell('Heart rate', report.heart_rate || ECG.heart_rate), detailCell('Signal quality', report.signal_quality || ECG.signal_quality), detailCell('Turnaround', turnaround(report))].join('');
    var controls = [['Authorship', report.authorship_status], ['ECG relationship', report.ecg_relationship_status], ['Audit trail', report.audit_status], ['Amendment protection', report.amendment_status]].filter(function (item) { return item[1]; });
    return '<article class="clinical-report"><header class="clinical-report-cover"><div><span class="eyebrow light">DIGITALLY ATTRIBUTABLE CLINICAL REPORT</span><h3>' + esc(reportCode(report)) + '</h3><p>' + esc(report.patient_name || '') + ' &bull; ' + esc(ecgReference(report)) + ' &bull; ' + esc(report.clinician_name || '') + '</p></div><div class="report-stamp">ENERSCI<br>CLINICAL<br>REPORT</div></header><div class="clinical-report-body"><div class="profile-stack"><section class="report-section"><h4>ECG recording</h4>' + renderAttachments(report, false) + '<div class="detail-grid">' + values + '</div></section><section class="report-section report-finding"><h4>Clinical interpretation</h4><p>' + esc(report.content || report.finding || report.interpretation || '') + '</p></section><section class="report-section"><h4>Recommendation and follow-up</h4><p>' + esc(report.recommendation || report.follow_up || report.followup || '') + '</p></section></div><aside class="profile-stack"><section class="report-section"><h4>Patient and report details</h4><div class="detail-grid">' + detailCell('Patient', report.patient_name) + detailCell('Report ID', reportCode(report)) + detailCell('Status', report.state) + detailCell('Generated', formatDate(report.created_at)) + detailCell('Delivery', report.delivery_status || report.delivery_state) + detailCell('Version', report.current_version) + '</div></section><section class="report-section"><h4>Responsible cardiologist</h4><div class="report-signature"><div><strong>' + esc(report.clinician_name || '') + '</strong><small>' + esc(report.clinician_specialty || report.specialty || '') + '<br>' + esc(report.signature_status || (report.signed_at ? 'Digitally signed' : '')) + '</small></div></div><p>' + esc(report.signature_label || '') + '</p></section>' + (controls.length ? '<section class="report-section"><h4>Report controls</h4><div class="document-status-list">' + controls.map(function (item) { return '<div><i></i> ' + esc(item[0]) + ': ' + esc(item[1]) + '</div>'; }).join('') + '</div></section>' : '') + '</aside></div></article>';
  }

  function openReport(report) {
    if (!report) return;
    $('#reportDetailTitle').text(reportCode(report));
    $('#reportDetailSubtitle').text((report.patient_name || '') + (report.state ? ' • ' + String(report.state).replace(/_/g, ' ') : ''));
    $('#reportDetailContent').html(reportDetailMarkup(report));
    var downloadUrl = safeResourceUrl(report.pdf_url || report.pdf_download_url || report.download_url || report.document_url || '');
    $('#reportDetailDownload').prop('hidden', !downloadUrl).attr('href', downloadUrl || '#');
    $detailModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');
  }

  function closeReport() {
    $detailModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$historyModal.hasClass('open')) $('body').removeClass('no-scroll');
  }

  function detailCell(label, value) {
    return '<div><small>' + esc(label.toUpperCase()) + '</small><strong>' + esc(value || '') + '</strong></div>';
  }

  function visibleRows() {
    var query = state.search.toLowerCase();
    return state.rows.filter(function (report) {
      return !query || [report.id, report.patient_name, report.clinician_name, report.consultation_id, report.content, report.state].join(' ').toLowerCase().includes(query);
    });
  }

  function renderRows() {
    var rows = visibleRows();
    if (!rows.length) {
      $rows.html('<tr><td colspan="9"></td></tr>');
    } else {
      $rows.html(rows.map(function (report) {
        return '<tr>' +
          '<td><strong>' + esc(reportCode(report)) + '</strong><small class="table-sub">' + (report.current_version ? 'Version ' + esc(report.current_version) : '') + '</small></td>' +
          '<td>' + esc(report.patient_name || '') + '<small class="table-sub">' + esc(report.patient_id || '') + '</small></td>' +
          '<td>' + esc(ecgReference(report)) + '</td>' +
          '<td>' + esc(report.clinician_name || '') + '<small class="table-sub">' + esc(report.author_id || '') + '</small></td>' +
          '<td><span class="report-excerpt" title="' + esc(report.content || '') + '">' + esc(reportExcerpt(report)) + '</span></td>' +
          '<td>' + renderAttachments(report, true) + '</td>' +
          '<td>' + esc(turnaround(report)) + '</td>' +
          '<td>' + statusPill(report.state) + '</td>' +
          '<td><div class="row-actions"><button type="button" class="row-action" data-report-open="' + esc(report.id) + '">' + reportActionLabel(report) + '</button><button type="button" class="history-btn" data-report-history="' + esc(report.id) + '">History</button></div></td>' +
          '</tr>';
      }).join(''));
    }

    $('#reportPaginationLabel').text(state.total ? 'Showing ' + ((state.page - 1) * 20 + 1) + '–' + Math.min(state.page * 20, state.total) + ' of ' + state.total + ' reports' : '');
    $('#reportPrevious').prop('disabled', state.page <= 1);
    $('#reportNext').prop('disabled', state.page >= state.lastPage);
  }

  function loadReports(pageNumber) {
    state.page = pageNumber || 1;
    $listError.removeClass('show').text('');
    $rows.html('<tr><td colspan="9" class="profile-note">Loading clinical reports…</td></tr>');
    var params = { page: state.page };
    if (state.status) params.status = state.status;
    apiRequest('GET', 'admin/clinical-reports', params)
      .done(function (response) {
        state.rows = Array.isArray(response && response.data) ? response.data : [];
        state.page = Number(response && response.current_page) || 1;
        state.lastPage = Number(response && response.last_page) || 1;
        state.total = Number(response && response.total) || state.rows.length;
        renderRows();
      })
      .fail(function (xhr) {
        state.rows = [];
        state.total = 0;
        state.lastPage = 1;
        renderRows();
        var message = xhr && xhr.status === 401 ? 'Your session has expired. Sign in again to load reports.' : (xhr && xhr.responseJSON && xhr.responseJSON.message) || 'Could not load clinical reports from the API.';
        $listError.text(message).addClass('show');
      });
  }

  function eventDetails(event) {
    var details = event.details;
    if (typeof details === 'string') {
      try { details = JSON.parse(details); } catch (error) { details = { detail: details }; }
    }
    return details && typeof details === 'object' ? details : {};
  }

  function allHistoryEvents() {
    var report = state.activeReport || {};
    var embedded = report.audit_events || report.history_events || report.events || [];
    if (!Array.isArray(embedded)) embedded = [];
    return state.reportEvents.concat(state.consultationEvents, embedded).sort(function (a, b) {
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
  }

  function renderHistorySummary() {
    var report = state.activeReport;
    var events = allHistoryEvents();
    $('#reportHistorySummary').html(
      '<div><small>REPORT STATUS</small>' + statusPill(report.state) + '</div>' +
      '<div><small>API AUDIT EVENTS</small><strong>' + events.length + '</strong></div>' +
      '<div><small>LAST UPDATED</small><strong>' + esc(formatDate(report.updated_at)) + '</strong></div>' +
      '<div><small>INTEGRITY</small><strong>' + esc(report.integrity_status || report.chain_status || '') + '</strong></div>' +
      '<div><small>CLASSIFICATION</small><strong>' + esc(report.classification || '') + '</strong></div>'
    );
  }

  function renderHistoryTab() {
    var report = state.activeReport;
    if (!report) return;
    var events = allHistoryEvents();
    var html = '';

    if (state.activeHistoryTab === 'overview') {
      var reportAudit = state.reportEvents[0] || null;
      html = '<div class="history-overview"><section><div class="history-section-head"><div><h3>Current record</h3><p>Authoritative report values returned by the API</p></div></div><div class="detail-grid">' +
        detailCell('Report ID', reportCode(report)) + detailCell('Patient', report.patient_name) + detailCell('ECG', ecgReference(report)) + detailCell('Cardiologist', report.clinician_name) + detailCell('Finding', report.finding || report.interpretation || reportExcerpt(report)) + detailCell('Turnaround', turnaround(report)) + detailCell('Report state', report.state) + detailCell('Current version', report.current_version) + detailCell('Version author ID', report.author_id) + detailCell('Signature status', report.signature_status || (report.signed_at ? 'Digitally signed' : '')) + detailCell('Confidentiality', report.classification || report.confidentiality) + '</div></section><aside><h3>Provenance statement</h3><p>' + esc(report.provenance_statement || '') + '</p><div class="provenance-card"><span data-icon="shield"></span><div><strong>Integrity evidence</strong><small>Trace ' + esc((reportAudit && reportAudit.trace_id) || report.trace_id || '') + '<br>Event ' + esc((reportAudit && reportAudit.id) || report.event_id || '') + '<br>Outcome ' + esc((reportAudit && reportAudit.outcome) || report.outcome || '') + '</small></div></div><div class="report-preview"><div class="paper-head"><span>ENERSCI</span><small>CONNECTED CARDIAC CARE</small></div><h4>' + esc(report.document_title || '') + '</h4><div class="report-lines"><span></span><span></span><span></span></div><p><strong>' + esc(String(report.content || report.finding || report.interpretation || '')) + '</strong></p><footer>' + esc(report.signature_label || (report.signed_at ? 'Digitally signed • ' + formatDate(report.signed_at) : '')) + '</footer></div>' + (state.historyError ? '<p class="profile-note">Some audit event requests failed. The displayed events may be incomplete.</p>' : '') + '</aside></div>';
    } else if (state.activeHistoryTab === 'timeline') {
      html = events.length ? '<div class="audit-timeline">' + events.map(function (event, index) {
        var details = eventDetails(event);
        var actor = event.actor_name || (event.actor_id ? 'User #' + event.actor_id : '');
        var resource = event.resource_type === 'consultation' ? 'Linked consultation event' : 'Report event';
        return '<article><div class="timeline-marker"><i></i><span>' + (events.length - index) + '</span></div><div class="timeline-card"><header><div><strong>' + esc(event.action || '') + '</strong><small>' + esc(resource) + ' • ' + esc(event.resource_type || '') + (event.resource_id ? ' #' + esc(event.resource_id) : '') + '</small></div></header><p>' + esc(details.reason || details.detail || details.message || '') + '</p><div class="event-meta"><span><b>When</b>' + esc(formatDate(event.created_at)) + '</span><span><b>Who</b>' + esc(actor) + '</span><span><b>Purpose</b>' + esc(event.purpose || '') + '</span><span><b>IP</b>' + esc(event.ip_address || '') + '</span><span><b>Trace</b>' + esc(event.trace_id || '') + '</span></div></div></article>';
      }).join('') + '</div>' : '';
    } else if (state.activeHistoryTab === 'changes') {
      var changes = events.flatMap(function (event) {
        var details = eventDetails(event);
        return Array.isArray(details.changes) ? details.changes.map(function (change) { return { event: event, change: change }; }) : [];
      });
      var versionChanges = report.field_changes || report.changes || [];
      if (!Array.isArray(versionChanges)) versionChanges = [];
      changes = changes.concat(versionChanges.map(function (change) { return { event: change, change: change }; }));
      html = changes.length ? '<div class="table-scroll"><table><thead><tr><th>Changed at</th><th>Field</th><th>Previous value</th><th>New value</th><th>Changed by</th></tr></thead><tbody>' + changes.map(function (entry) {
        var change = entry.change;
        return '<tr><td>' + esc(formatDate(entry.event.created_at)) + '</td><td><strong>' + esc(change.field || change.name || change[0] || '') + '</strong></td><td>' + esc(change.old ?? change.before ?? change[1] ?? '') + '</td><td>' + esc(change.new ?? change.after ?? change[2] ?? '') + '</td><td>' + esc(entry.event.actor_name || entry.event.actor_id || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '';
    } else if (state.activeHistoryTab === 'access') {
      var accesses = state.reportEvents.filter(function (event) { return /read|view|download|disclos|access|share/i.test(String(event.action || '')); });
      var embeddedAccess = report.access_events || report.disclosures || report.access_history || [];
      if (Array.isArray(embeddedAccess)) accesses = accesses.concat(embeddedAccess);
      html = accesses.length ? '<div class="table-scroll"><table><thead><tr><th>Accessed at</th><th>Actor</th><th>Purpose</th><th>IP address</th><th>Trace ID</th><th>Action</th></tr></thead><tbody>' + accesses.map(function (event) {
        return '<tr><td>' + esc(formatDate(event.created_at)) + '</td><td>' + esc(event.actor_name || event.actor_id || '') + '</td><td>' + esc(event.purpose || '') + '</td><td>' + esc(event.ip_address || '') + '</td><td><code>' + esc(event.trace_id || '') + '</code></td><td>' + esc(event.action || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '';
    } else {
      var linked = [
        ['Consultation', report.consultation_id, report.consultation_state],
        ['Patient', report.patient_id, report.patient_name],
        ['Cardiologist', report.clinician_id, report.clinician_name]
      ];
      var relatedItems = linked.filter(function (item) { return item[1] || item[2]; });
      var ecgId = ecgReference(report);
      if (ecgId) relatedItems.push(['ECG recording', ecgId, report.ecg_recording_name || (report.ecg_recording && report.ecg_recording.name) || '']);
      var apiRelated = report.related_records || [];
      if (Array.isArray(apiRelated)) relatedItems = relatedItems.concat(apiRelated.map(function (item) { return [item.type || item.record_type || '', item.id || item.record_id || '', item.title || item.name || '']; }).filter(function (item) { return item[0] || item[1] || item[2]; }));
      html = '<div class="history-section-head"><div><h3>Related records</h3><p>Linked care records</p></div></div><div class="related-grid">' + relatedItems.map(function (item) {
        return '<div class="panel padded"><small>' + esc(item[0].toUpperCase()) + '</small><strong>' + esc(item[1] || '') + '</strong><p>' + esc(item[2] || '') + '</p></div>';
      }).join('') + '</div>';
    }
    $('#reportHistoryContent').html(html);
  }

  function renderHistory() {
    if (!state.activeReport || state.pendingHistory) return;
    renderHistorySummary();
    renderHistoryTab();
  }

  function openHistory(report) {
    if (!report) return;
    state.activeReport = report;
    state.activeHistoryTab = 'overview';
    state.reportEvents = [];
    state.consultationEvents = [];
    state.pendingHistory = 2;
    state.historyError = false;
    $('#reportHistoryTabs button').removeClass('active').filter('[data-history-tab="overview"]').addClass('active');
    $('#reportHistoryType').text('CLINICAL REPORT • ' + reportCode(report));
    $('#reportHistoryTitle').text(reportCode(report));
    $('#reportHistorySubtitle').text((report.patient_name || '') + (report.patient_name && report.state ? ' • ' : '') + (report.state ? 'Current status: ' + String(report.state).replace(/_/g, ' ') : ''));
    $('#reportHistorySummary').empty();
    $('#reportHistoryContent').html('<p class="profile-note">Loading report audit data…</p>');
    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    $('body').addClass('no-scroll');

    function settled() {
      state.pendingHistory -= 1;
      if (!state.pendingHistory) renderHistory();
    }
    apiRequest('GET', 'admin/audit-events', { resource_type: 'clinical_report', resource_id: report.id })
      .done(function (response) { state.reportEvents = Array.isArray(response && response.data) ? response.data : []; })
      .fail(function () { state.historyError = true; })
      .always(settled);
    apiRequest('GET', 'admin/audit-events', { resource_type: 'consultation', resource_id: report.consultation_id })
      .done(function (response) { state.consultationEvents = Array.isArray(response && response.data) ? response.data : []; })
      .fail(function () { state.historyError = true; })
      .always(settled);
  }

  function closeHistory() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    $backdrop.removeClass('show');
    $('body').removeClass('no-scroll');
  }

  $page.on('input', '#reportSearch', function () {
    state.search = this.value.trim();
    renderRows();
  });
  $page.on('change', '#reportStatusFilter', function () {
    state.status = this.value;
    loadReports(1);
  });
  $page.on('click', '[data-report-open], [data-report-history]', function () {
    var reportId = this.dataset.reportOpen || this.dataset.reportHistory;
    var report = state.rows.find(function (item) { return String(item.id) === String(reportId); });
    if (report) this.hasAttribute('data-report-history') ? openHistory(report) : openReport(report);
  });
  $('#reportPrevious').on('click', function () { if (state.page > 1) loadReports(state.page - 1); });
  $('#reportNext').on('click', function () { if (state.page < state.lastPage) loadReports(state.page + 1); });
  $('#closeReportHistory').on('click', closeHistory);
  $('#closeReportDetail').on('click', closeReport);
  $detailModal.on('click', function (event) { if (event.target === this) closeReport(); });
  $('#reportDetailHistory').on('click', function () {
    var title = $('#reportDetailTitle').text();
    var report = state.rows.find(function (item) { return reportCode(item) === title; });
    closeReport();
    if (report) openHistory(report);
  });
  $('#reportHistoryTabs').on('click', '[data-history-tab]', function () {
    state.activeHistoryTab = this.dataset.historyTab;
    $('#reportHistoryTabs button').removeClass('active');
    $(this).addClass('active');
    renderHistoryTab();
  });
  $backdrop.on('click.reports', closeHistory);
  $(document).on('keydown.reports', function (event) {
    if (event.key === 'Escape') { closeHistory(); closeReport(); }
  });

  loadReports(1);
})(window.jQuery);
