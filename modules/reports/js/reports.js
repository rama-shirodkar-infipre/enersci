(function ($) {
  'use strict';

  var page = document.querySelector('#page-reports');
  if (!page) return;

  var $ = function (selector) { return page.querySelector(selector) || document.querySelector(selector); };
  var $$ = function (selector) {
    var pageMatches = page.querySelectorAll(selector);
    return Array.prototype.slice.call(pageMatches.length ? pageMatches : document.querySelectorAll(selector));
  };
  var state = { rows: [], reports: [], history: null, selectedReport: null, activeTab: 'overview', page: 1, search: '', status: '', loading: false };
  var modal = document.querySelector('#reportHistoryModal');
  var content = document.querySelector('#reportHistoryContent');
  var backdrop = document.querySelector('#backdrop');
  var safe = function (value) { return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); };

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
      else { options.contentType = 'application/json'; options.data = JSON.stringify(data); }
    }
    return window.jQuery.ajax(options);
  }

  function errorMessage(xhr) {
    var response = xhr && xhr.responseJSON;
    if (response && response.errors) {
      var key = Object.keys(response.errors)[0];
      if (key && response.errors[key][0]) return response.errors[key][0];
    }
    return response && response.message ? response.message : 'The request could not be completed.';
  }

  function dateLabel(value) {
    if (!value) return '—';
    var date = new Date(value);
    return isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }

  function elapsed(start, end) {
    if (!start || !end) return '—';
    var minutes = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
    return minutes < 60 ? minutes + 'm' : Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm';
  }

  function stateLabel(value) {
    return ({ draft: 'Draft', signed: 'Review required', released: 'Delivered' })[value] || String(value || 'Unknown').replace(/_/g, ' ').replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
  }

  function pill(value) {
    var text = stateLabel(value);
    var cls = value === 'released' ? 'green-pill' : (value === 'signed' ? 'blue-pill' : 'amber-pill');
    return '<span class="pill ' + cls + '">' + safe(text) + '</span>';
  }

  function loadPages(pageNumber, rows) {
    pageNumber = pageNumber || 1;
    rows = rows || [];
    var query = { per_page: 100, page: pageNumber };
    if (state.search) query.search = state.search;
    if (state.status) query.status = state.status;
    apiRequest('GET', 'admin/clinical-reports', query).done(function (response) {
      var data = response && response.data && !Array.isArray(response.data) ? response.data : (response || {});
      rows = rows.concat(Array.isArray(data.data) ? data.data : []);
      var current = Number(data.current_page || pageNumber);
      var last = Number(data.last_page || current);
      if (current < last) { loadPages(current + 1, rows); return; }
      state.rows = rows;
      renderRows();
      loadMetrics(1, []);
    }).fail(function (xhr) {
      $('#reportRows').innerHTML = '<tr><td colspan="8">' + safe(errorMessage(xhr)) + '</td></tr>';
      setMetrics(['0', '0', '0', '—']);
    });
  }

  function loadReports() {
    $('#reportRows').innerHTML = '<tr><td colspan="8">Loading clinical reports...</td></tr>';
    setMetrics(['Loading...', 'Loading...', 'Loading...', 'Loading...']);
    if (!window.apiCallUrl || !window.apiToken) {
      $('#reportRows').innerHTML = '<tr><td colspan="8">Sign in with an administrator account to load clinical reports.</td></tr>';
      setMetrics(['0', '0', '0', '—']);
      return;
    }
    loadPages(1, []);
  }

  function setMetrics(values) {
    ['awaiting', 'overdue', 'delivered', 'turnaround'].forEach(function (key, index) {
      var node = $('[data-report-metric="' + key + '"]');
      if (node) node.textContent = values[index];
    });
  }

  function loadMetrics(pageNumber, rows) {
    pageNumber = pageNumber || 1;
    rows = rows || [];
    apiRequest('GET', 'admin/clinical-reports', { per_page: 100, page: pageNumber }).done(function (response) {
      var data = response && response.data && !Array.isArray(response.data) ? response.data : (response || {});
      rows = rows.concat(Array.isArray(data.data) ? data.data : []);
      var current = Number(data.current_page || pageNumber);
      var last = Number(data.last_page || current);
      if (current < last) { loadMetrics(current + 1, rows); return; }
      var today = new Date();
      var dateKey = function (value) { var date = value ? new Date(value) : null; return date && !isNaN(date.getTime()) ? [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-') : ''; };
      var awaiting = rows.filter(function (row) { return row.state === 'draft' || row.state === 'signed'; }).length;
      var overdue = rows.filter(function (row) { return row.report_overdue; }).length;
      var delivered = rows.filter(function (row) { return row.state === 'released' && dateKey(row.released_at) === dateKey(today); }).length;
      var turnaroundValues = rows.map(function (row) {
        var finish = row.released_at || row.signed_at || row.version_created_at;
        var begin = row.consultation_ended_at || row.created_at;
        if (!begin || !finish) return null;
        return Math.max(0, Math.round((new Date(finish).getTime() - new Date(begin).getTime()) / 60000));
      }).filter(function (value) { return value !== null && isFinite(value); }).sort(function (a, b) { return a - b; });
      var middle = '-';
      if (turnaroundValues.length) {
        var midpoint = Math.floor(turnaroundValues.length / 2);
        var median = turnaroundValues.length % 2 ? turnaroundValues[midpoint] : Math.round((turnaroundValues[midpoint - 1] + turnaroundValues[midpoint]) / 2);
        middle = median + 'm';
      }
      setMetrics([String(awaiting), String(overdue), String(delivered), middle]);
    }).fail(function () { setMetrics(['0', '0', '0', '�']); });
  }
  function renderRows() {
    var rows = state.rows.filter(function (row) {
      var search = state.search.toLowerCase();
      var searchable = [row.id, row.patient_name, row.clinician_name, row.clinical_finding, row.interpretation, row.ecg_recording && row.ecg_recording.id].join(' ').toLowerCase();
      return (!search || searchable.indexOf(search) !== -1) && (!state.status || row.state === state.status);
    });
    if (!rows.length) {
      $('#reportRows').innerHTML = '<tr><td colspan="8">No clinical reports match these filters.</td></tr>';
      return;
    }
    $('#reportRows').innerHTML = rows.map(function (row) {
      var id = Number(row.id);
      var ecg = row.ecg_recording ? 'ECG-' + row.ecg_recording.id : '—';
      var finding = row.clinical_finding || row.interpretation || 'Not provided';
      var start = row.consultation_ended_at || row.created_at;
      var end = row.version_created_at || row.signed_at || row.released_at;
      return '<tr><td><strong>RPT-' + String(id).padStart(6, '0') + '</strong><small class="table-sub">Consultation ' + safe(row.consultation_id) + ' • v' + safe(row.version || '—') + '</small></td>' +
        '<td>' + safe(row.patient_name || 'Patient') + '</td><td>' + safe(ecg) + '</td><td>' + safe(row.clinician_name || 'Unassigned') + '</td>' +
        '<td>' + safe(finding) + '</td><td>' + safe(elapsed(start, end)) + '</td><td>' + (row.report_overdue ? '<span class="pill coral-pill">Overdue</span> ' : '') + pill(row.state) + '</td>' +
        '<td><div class="row-actions"><button type="button" class="row-action" data-report-open="' + id + '">Preview</button><button type="button" class="history-btn" data-report-history="' + id + '">History</button></div></td></tr>';
    }).join('');
  }

  function openModal(reportId, tab) {
    state.selectedReport = Number(reportId);
    state.activeTab = tab || 'overview';
    state.history = null;
    $('#reportHistoryType').textContent = 'CLINICAL REPORT • RPT-' + String(reportId).padStart(6, '0');
    $('#reportHistoryTitle').textContent = 'Loading clinical report...';
    $('#reportHistorySubtitle').textContent = 'Loading report details and history';
    $('#reportHistorySummary').innerHTML = '<div><small>REPORT</small><strong>Loading...</strong></div>';
    content.innerHTML = '<p>Loading clinical report...</p>';
    $$('#reportHistoryTabs button').forEach(function (button) { button.classList.toggle('active', button.dataset.reportTab === state.activeTab); });
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (backdrop) backdrop.classList.add('show');
    state.loading = true;
    apiRequest('GET', 'admin/clinical-reports/' + encodeURIComponent(reportId)).done(function (response) {
      state.selectedReport = response && response.data ? response.data.id : Number(reportId);
      state.report = response && response.data ? response.data : null;
      $('#reportHistoryTitle').textContent = 'RPT-' + String(reportId).padStart(6, '0');
      $('#reportHistorySubtitle').textContent = (state.report.patient_name || 'Patient') + ' • Consultation ' + state.report.consultation_id + ' • ' + stateLabel(state.report.state);
      var integrity = state.report.integrity || {};
      var badge = $('#reportIntegrityBadge');
      badge.innerHTML = '<i></i> ' + safe(integrity.verified ? 'Integrity verified' : (integrity.status || 'Integrity unavailable'));
      $('#reportHistorySummary').innerHTML = '<div><small>STATUS</small><strong>' + safe(stateLabel(state.report.state)) + '</strong></div>' +
        '<div><small>VERSION</small><strong>' + safe(state.report.version || '—') + '</strong></div>' +
        '<div><small>AUTHOR</small><strong>' + safe(state.report.author_name || state.report.clinician_name || '—') + '</strong></div>' +
        '<div><small>LAST ACTIVITY</small><strong>' + safe(dateLabel(state.report.updated_at)) + '</strong></div>' +
        '<div><small>INTEGRITY</small><strong>' + safe(integrity.status || 'not available') + '</strong></div>';
      state.loading = false;
      loadHistory(reportId, true);
    }).fail(function (xhr) {
      state.loading = false;
      content.innerHTML = '<p class="profile-note">' + safe(errorMessage(xhr)) + '</p>';
      $('#reportHistoryTitle').textContent = 'Report unavailable';
    });
  }

  function loadHistory(reportId, render) {
    apiRequest('GET', 'admin/clinical-reports/' + encodeURIComponent(reportId) + '/history').done(function (response) {
      state.history = response && response.data ? response.data : {};
      if (render) renderTab();
    }).fail(function (xhr) {
      if (render) content.innerHTML = '<p class="profile-note">' + safe(errorMessage(xhr)) + '</p>';
    });
  }

  function renderOverview() {
    var report = state.report || {};
    var ecg = report.ecg_recording || {};
    var delivery = report.delivery || {};
    var fields = [
      ['Clinical finding', report.clinical_finding], ['Interpretation', report.interpretation],
      ['Recommendation', report.recommendation], ['Follow-up', report.follow_up],
      ['Author', report.author_name || report.clinician_name], ['Author role', report.author_role],
      ['Created', dateLabel(report.version_created_at || report.created_at)], ['Signed', dateLabel(report.signed_at)], ['Released', dateLabel(report.released_at)],
      ['Delivery state', delivery.delivery_state], ['Delivery channel', delivery.channel], ['Recipient', delivery.recipient_name || delivery.recipient_email],
      ['Delivered at', dateLabel(delivery.delivered_at || delivery.created_at)], ['Report target', report.report_due_at ? dateLabel(report.report_due_at) : report.report_target_minutes + ' minutes'],
      ['Overdue', report.report_overdue ? 'Yes' : 'No'], ['Integrity SHA-256', report.integrity && report.integrity.computed_hash]
    ];
    var ecgFields = ecg.id ? [
      ['Recording ID', 'ECG-' + ecg.id], ['Recorded at', dateLabel(ecg.recorded_at)], ['Speed', ecg.speed_mm_s ? ecg.speed_mm_s + ' mm/s' : '—'],
      ['Gain', ecg.gain], ['Heart rate', ecg.heart_rate_bpm ? ecg.heart_rate_bpm + ' BPM' : '—'],
      ['Signal quality', (ecg.signal_quality || '—') + (ecg.quality_percent !== null && ecg.quality_percent !== undefined ? ' • ' + ecg.quality_percent + '%' : '')]
    ] : [['ECG recording', 'No ECG is linked to this consultation']];
    var fieldHtml = fields.map(function (field) { return '<div><small>' + safe(field[0].toUpperCase()) + '</small><strong>' + safe(field[1] || '—') + '</strong></div>'; }).join('');
    var ecgHtml = ecgFields.map(function (field) { return '<div><small>' + safe(field[0].toUpperCase()) + '</small><strong>' + safe(field[1] || '—') + '</strong></div>'; }).join('');
    var waveform = ecg.waveform_url ? '<button type="button" class="secondary-btn" data-report-waveform="' + safe(ecg.id) + '">Download secure waveform</button>' : '';
    var pdf = '<button type="button" class="primary-small" data-report-pdf="' + safe(report.id) + '">Download PDF</button>';
    return '<div class="history-overview"><section><div class="history-section-head"><div><h3>Clinical report</h3><p>Versioned findings, interpretation and follow-up record</p></div><div class="row-actions">' + pdf + '</div></div><div class="detail-grid">' + fieldHtml + '</div><div class="report-preview"><div class="paper-head"><span>ENERSCI</span><small>CONNECTED CARDIAC CARE</small></div><h4>ECG Clinical Interpretation</h4><div class="detail-grid">' + [report.clinical_finding, report.interpretation, report.recommendation, report.follow_up].map(function (value, index) { return '<div><small>' + ['CLINICAL FINDING', 'INTERPRETATION', 'RECOMMENDATION', 'FOLLOW-UP'][index] + '</small><strong>' + safe(value || 'Not provided') + '</strong></div>'; }).join('') + '</div><footer>Report ' + safe(report.id) + ' • Version ' + safe(report.version || '—') + '</footer></div></section><aside><h3>Related ECG recording</h3><p>Recording metadata and authorized waveform access.</p><div class="detail-grid">' + ecgHtml + '</div>' + waveform + '<h3>Integrity</h3><p>' + safe((report.integrity || {}).status || 'not available') + '</p></aside></div>';
  }

  function renderTimeline() {
    var events = state.history && Array.isArray(state.history.events) ? state.history.events : [];
    var versions = state.history && Array.isArray(state.history.versions) ? state.history.versions : [];
    var lifecycle = versions.reduce(function (all, version) {
      if (version.created_at) all.push({ timestamp: version.created_at, action: 'Report version saved', actor_name: version.author_name, actor_role: version.author_role, reason: version.correction_reason, operation: 'draft_saved', outcome: 'success', purpose: 'Clinical report workflow' });
      if (version.signed_at) all.push({ timestamp: version.signed_at, action: 'Report signed', actor_name: version.author_name, actor_role: version.author_role, operation: 'signed', outcome: 'success', purpose: 'Clinical report workflow' });
      if (version.released_at) all.push({ timestamp: version.released_at, action: 'Report released', actor_name: version.author_name, actor_role: version.author_role, operation: 'released', outcome: 'success', purpose: 'Patient disclosure' });
      return all;
    }, []);
    events = events.concat(lifecycle).sort(function (a, b) { return String(a.timestamp || '').localeCompare(String(b.timestamp || '')); });
    if (!events.length) return '<p>No report activity has been recorded.</p>';
    return '<div class="audit-timeline">' + events.map(function (event, index) {
      return '<article><div class="timeline-marker"><i></i><span>' + (events.length - index) + '</span></div><div class="timeline-card"><header><div><strong>' + safe(event.action || event.event_type || 'Report activity') + '</strong><small>' + safe(event.operation || '') + '</small></div>' + '<span class="pill ' + (event.outcome === 'failed' ? 'coral-pill' : 'green-pill') + '">' + safe(event.outcome || 'success') + '</span>' + '</header><p>' + safe(event.reason || event.purpose || 'Clinical report activity') + '</p><div class="event-meta"><span><b>When</b>' + safe(dateLabel(event.timestamp)) + '</span><span><b>Who</b>' + safe(event.actor_name || 'System') + ' • ' + safe(event.actor_role || '—') + '</span><span><b>Where</b>' + safe(event.source || '—') + ' • ' + safe(event.ip_address || '—') + '</span><span><b>Why</b>' + safe(event.purpose || '—') + '</span><span><b>Trace</b>' + safe(event.trace_id || '—') + '</span></div></div></article>';
    }).join('') + '</div>';
  }

  function renderChanges() {
    var versions = state.history && Array.isArray(state.history.versions) ? state.history.versions : [];
    var changes = [];
    versions.forEach(function (version) {
      (version.field_changes || []).forEach(function (change) {
        changes.push({ version: version.version, created_at: version.created_at, author_name: version.author_name, author_role: version.author_role, reason: version.correction_reason, field: change.field, before: change.before, after: change.after });
      });
    });
    return '<div class="history-section-head"><div><h3>Field-level changes</h3><p>Before-and-after clinical report values by version</p></div></div><div class="table-scroll"><table><thead><tr><th>Changed at</th><th>Version</th><th>Field</th><th>Previous value</th><th>New value</th><th>Changed by</th><th>Reason</th></tr></thead><tbody>' + (changes.length ? changes.map(function (change) { return '<tr><td>' + safe(dateLabel(change.created_at)) + '</td><td>v' + safe(change.version) + '</td><td>' + safe(change.field) + '</td><td>' + safe(change.before || '—') + '</td><td>' + safe(change.after || '—') + '</td><td>' + safe(change.author_name || '—') + '<small class="table-sub">' + safe(change.author_role || '—') + '</small></td><td>' + safe(change.reason || '—') + '</td></tr>'; }).join('') : '<tr><td colspan="7">No field-level changes are recorded across report versions.</td></tr>') + '</tbody></table></div>';
  }

  function renderAccess() {
    var events = state.history && Array.isArray(state.history.events) ? state.history.events : [];
    var access = events.filter(function (event) { return /view|history_viewed|pdf_downloaded|released|disclos|download/i.test(String(event.action || '')); });
    return '<div class="history-section-head"><div><h3>Access and disclosure accounting</h3><p>Report views, downloads and patient release activity from the audit API</p></div><button type="button" class="filter-btn" data-report-access-export>Export access report</button></div><div class="table-scroll"><table><thead><tr><th>Accessed at</th><th>Actor</th><th>Role</th><th>Action</th><th>Purpose</th><th>Channel / source</th><th>Outcome</th><th>Trace ID</th></tr></thead><tbody>' + (access.length ? access.map(function (event) { return '<tr><td>' + safe(dateLabel(event.timestamp)) + '</td><td>' + safe(event.actor_name || 'System') + '</td><td>' + safe(event.actor_role || '—') + '</td><td>' + safe(event.action || '—') + '</td><td>' + safe(event.purpose || '—') + '</td><td>' + safe(event.source || '—') + '<small class="table-sub">' + safe(event.ip_address || '') + '</small></td><td>' + safe(event.outcome || '—') + '</td><td><code>' + safe(event.trace_id || '—') + '</code></td></tr>'; }).join('') : '<tr><td colspan="8">No report access or disclosure events were returned.</td></tr>') + '</tbody></table></div>';
  }

  function renderRelated() {
    var report = state.report || {};
    var ecg = report.ecg_recording || {};
    var linked = [
      { type: 'Consultation', id: report.consultation_id, title: 'Clinical care encounter' },
      { type: 'ECG recording', id: ecg.id, title: ecg.recorded_at ? 'Recorded ' + dateLabel(ecg.recorded_at) : 'Linked ECG recording' },
      { type: 'Patient', id: report.patient_id, title: report.patient_name }
    ].filter(function (item) { return item.id; });
    return '<div class="history-section-head"><div><h3>Related records</h3><p>Records linked to this clinical report</p></div></div><div class="related-grid">' + linked.map(function (item) { return '<article><small>' + safe(item.type.toUpperCase()) + '</small><strong>' + safe(item.type === 'ECG recording' ? 'ECG-' + item.id : item.id) + '</strong><p>' + safe(item.title || '—') + '</p></article>'; }).join('') + '</div>';
  }

  function renderTab() {
    if (!state.report) return;
    if (state.activeTab === 'overview') content.innerHTML = renderOverview();
    else if (state.activeTab === 'timeline') content.innerHTML = renderTimeline();
    else if (state.activeTab === 'changes') content.innerHTML = renderChanges();
    else if (state.activeTab === 'access') content.innerHTML = renderAccess();
    else content.innerHTML = renderRelated();
    if (window.hydrate) window.hydrate(content);
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (backdrop) backdrop.classList.remove('show');
  }

  function downloadPdf(reportId) {
    fetch(window.apiCallUrl + 'admin/clinical-reports/' + encodeURIComponent(reportId) + '/pdf', {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/pdf' }
    }).then(function (response) {
      if (!response.ok) return response.json().then(function (body) { throw new Error(body.message || 'PDF download failed.'); });
      return response.blob();
    }).then(function (blob) {
      var url = window.URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'clinical-report-' + reportId + '.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }).catch(function (error) { notify('PDF download failed', error.message || 'Could not download the report PDF.'); });
  }

  function downloadWaveform(recordingId) {
    fetch(window.apiCallUrl + 'me/ecg-recordings/' + encodeURIComponent(recordingId) + '/waveform', {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + (window.apiToken || ''), Accept: 'application/octet-stream, application/json' }
    }).then(function (response) {
      if (!response.ok) return response.json().then(function (body) { throw new Error(body.message || 'Waveform download failed.'); });
      return response.blob();
    }).then(function (blob) {
      var url = window.URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'ecg-waveform-' + recordingId;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1000);
    }).catch(function (error) { notify('Waveform unavailable', error.message || 'Could not download the secure waveform.'); });
  }
  function exportAccessRows(events, name) {
    if (!events.length) return notify('Access export', 'There are no report access events to export.');
    var headers = ['Timestamp', 'Actor', 'Role', 'Action', 'Purpose', 'Source', 'IP address', 'Outcome', 'Trace ID'];
    var lines = [headers].concat(events.map(function (event) { return [event.timestamp, event.actor_name, event.actor_role, event.action, event.purpose, event.source, event.ip_address, event.outcome, event.trace_id]; })).map(function (fields) {
      return fields.map(function (value) { return '"' + String(value === null || value === undefined ? '' : value).replace(/"/g, '""') + '"'; }).join(',');
    });
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var url = window.URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
  function exportRows(rows, name) {
    if (!rows.length) return notify('Report export', 'There are no report rows to export.');
    var headers = ['Report ID', 'Consultation ID', 'Patient', 'ECG recording', 'Cardiologist', 'Finding', 'Status', 'Overdue', 'Report due'];
    var lines = [headers].concat(rows.map(function (row) { return [row.id, row.consultation_id, row.patient_name, row.ecg_recording && row.ecg_recording.id, row.clinician_name, row.clinical_finding || row.interpretation, stateLabel(row.state), row.report_overdue ? 'Yes' : 'No', row.report_due_at]; })).map(function (fields) {
      return fields.map(function (value) { return '"' + String(value === null || value === undefined ? '' : value).replace(/"/g, '""') + '"'; }).join(',');
    });
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var url = window.URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  $('#reportSearch').addEventListener('input', function () { state.search = this.value.trim(); renderRows(); });
  $('#reportStateFilter').addEventListener('change', function () { state.status = this.value; renderRows(); });
  $('#exportReportRegister').addEventListener('click', function () { exportRows(state.rows, 'clinical-report-register.csv'); });
  $('#reportRows').addEventListener('click', function (event) {
    var open = event.target.closest('[data-report-open]');
    var history = event.target.closest('[data-report-history]');
    if (open) { openModal(open.dataset.reportOpen, 'overview'); return; }
    if (history) { openModal(history.dataset.reportHistory, 'timeline'); }
  });
  document.querySelector('#closeReportHistory').addEventListener('click', closeModal);
  modal.addEventListener('click', function (event) { if (event.target === modal) closeModal(); });
  document.querySelector('#reportHistoryTabs').addEventListener('click', function (event) {
    var tab = event.target.closest('[data-report-tab]');
    if (!tab) return;
    state.activeTab = tab.dataset.reportTab;
    $$('#reportHistoryTabs button').forEach(function (button) { button.classList.toggle('active', button === tab); });
    renderTab();
  });
  content.addEventListener('click', function (event) {
    var pdf = event.target.closest('[data-report-pdf]');
    if (pdf) { downloadPdf(pdf.dataset.reportPdf); return; }
    var waveform = event.target.closest('[data-report-waveform]');
    if (waveform) { downloadWaveform(waveform.dataset.reportWaveform); return; }
    var exportAccess = event.target.closest('[data-report-access-export]');
    if (exportAccess && state.history) exportAccessRows((state.history.events || []).filter(function (item) { return /view|history_viewed|pdf_downloaded|released|disclos|download/i.test(String(item.action || '')); }), 'clinical-report-access-' + state.report.id + '.csv');
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  var title = page.querySelector('.page-head h2');
  var crumb = document.querySelector('#crumb');
  if (title && crumb) crumb.textContent = title.textContent.trim();
  loadReports();
})();
