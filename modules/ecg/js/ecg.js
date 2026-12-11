jQuery(function ($) {
  if (!$('#page-ecg').length) return;

  // 1. Elements
  var $recordingList = $('#recordingList');
  var $listError = $('#ecgListError');
  var $search = $('#ecgSearch');
  var $filterTabs = $('#ecgFilterTabs');
  var $pageInfo = $('#ecgPageInfo');
  var $pageIndicator = $('#ecgPageIndicator');
  var $prevBtn = $('#ecgPrevBtn');
  var $nextBtn = $('#ecgNextBtn');
  var $exportBtn = $('#ecgExportBtn');

  var $recordModal = $('#recordModal');
  var $recordEyebrow = $('#recordEyebrow');
  var $recordTitle = $('#recordTitle');
  var $recordSubtitle = $('#recordSubtitle');
  var $recordContent = $('#recordContent');
  var $recordDownloadRawBtn = $('#recordDownloadRawBtn');
  var $recordDownloadCsvBtn = $('#recordDownloadCsvBtn');

  var $historyModal = $('#historyModal');
  var $historyType = $('#historyType');
  var $historyTitle = $('#historyTitle');
  var $historySubtitle = $('#historySubtitle');
  var $historySummary = $('#historySummary');
  var $historyTabs = $('#historyTabs');
  var $historyContent = $('#historyContent');

  var DEFAULT_WAVE_PATH = 'M0 132 L1000 132';

  // 2. State
  var state = {
    rows: [],
    paginator: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    filter: 'all', // all | poor | failed | uploading
    search: '',
    selectedId: null,
    tracePaused: false,
    waveformCache: {}, // recordingId -> svg path string
    activeHistoryData: null,
    activeHistoryTab: 'overview'
  };

  // 3. Small helpers
  function esc(val) {
    return String(val === null || val === undefined ? '' : val).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'PT';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function formatDate(val) {
    if (!val) return '—';
    var d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatDuration(ms) {
    if (!ms && ms !== 0) return '—';
    var sec = Math.max(0, Math.round(Number(ms) / 1000));
    var min = Math.floor(sec / 60);
    var rem = sec % 60;
    return String(min).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function statusPill(value) {
    var raw = String(value || 'unknown').toLowerCase();
    var label = raw.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    var cls = 'blue-pill';
    if (raw === 'available' || raw === 'acceptable' || raw === 'good') cls = 'green-pill';
    else if (raw === 'pending' || raw === 'uploading') cls = 'amber-pill';
    else if (raw === 'failed' || raw === 'poor' || raw === 'rejected') cls = 'red-pill';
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
    if (data) opts.data = data;
    return $.ajax(opts);
  }

  function findRecording(id) {
    return state.rows.find(function (r) { return Number(r.id) === Number(id); }) || null;
  }

  function patientDisplayName(r) {
    if (r.patient && r.patient.name) return r.patient.name;
    if (r.patient_name) return r.patient_name;
    return 'Patient #' + r.patient_id;
  }

  function patientCode(r) {
    return 'PT-' + String(r.patient_id || 0).padStart(6, '0');
  }

  function ecgCode(r) {
    return 'ECG-' + String(r.id || 0).padStart(6, '0');
  }

  // 4. API calls
  function loadRecordings(page) {
    page = page || 1;
    $listError.removeClass('show').text('');
    $recordingList.html('<p class="profile-note" style="padding:18px;">Loading ECG recordings...</p>');

    var params = { page: page };
    if (state.filter === 'poor') params.signal_quality = 'poor,rejected,pending';
    else if (state.filter === 'failed') params.state = 'failed';
    else if (state.filter === 'uploading') params.state = 'uploading';

    apiRequest('GET', 'admin/ecg-recordings', params)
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

        if (!findRecording(state.selectedId)) {
          state.selectedId = rows.length ? rows[0].id : null;
        }

        renderMonitorCard();
        renderRecordings();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        $listError.text(getErrorMessage(xhr)).addClass('show');
        $recordingList.html('<p class="profile-note" style="padding:18px;">Unable to load ECG recordings.</p>');
        renderMonitorCard();
        renderPager();
      });
  }

  function loadSidebarStats() {
    apiRequest('GET', 'admin/ecg-recordings', { page: 1 }).done(function (res) {
      var counts = (res && res.global_counts) || {};
      var allTotal = Number(counts.total || 0);
      var poorTotal = Number(counts.needs_review_count || 0);
      var failedTotal = Number(counts.failed_count || 0);
      var upTotal = Number(counts.uploading_count || 0);
      $('#ecgTabAllCount').text(allTotal).prop('hidden', false);
      $('#ecgTabReviewCount').text(poorTotal).prop('hidden', false);
      $('#ecgTabFailedCount').text(failedTotal).prop('hidden', false);
      $('#ecgExPoorCount').text(poorTotal + ' recording(s)');
      $('#ecgExFailedCount').text(failedTotal + ' recording(s)');
      $('#ecgExUploadingCount').text(upTotal + ' recording(s)');
      $('#ecgExceptionsTotal').text((poorTotal + failedTotal + upTotal) + ' open');
    });

    apiRequest('GET', 'admin/ecg-monitoring/summary')
      .done(function (res) {
        var s = (res && res.data) || {};
        $('#ecgUptimeVal').text(s.uptime_percent == null ? '—' : s.uptime_percent + '%');
        $('#ecgDevConnected').text(Number(s.connected_count || 0));
        $('#ecgDevDegraded').text(Number(s.degraded_count || 0));
        $('#ecgDevOffline').text(Number(s.offline_count || 0));
        $('#ecgPeakForecast').text(Number(s.expected_peak_recordings_per_day || 0) + '/day');
        $('#ecgNetworkPill').text(s.total_devices ? 'Live' : 'No devices').attr('class', 'pill ' + (s.connected_count ? 'green-pill' : 'amber-pill'));
        $('#ecgGatewayBadge').attr('title', 'Expected peak: ' + Number(s.expected_peak_recordings_per_day || 0) + ' recordings/day');
      })
      .fail(function () {
        $('#ecgNetworkPill').text('Unavailable').attr('class', 'pill red-pill');
      });
  }

  function buildWaveformPathFromCsv(csvText) {
    var lines = String(csvText || '').trim().split(/\r?\n/);
    if (lines.length < 3) return null;
    var values = [];
    for (var i = 1; i < lines.length && values.length < 250; i++) {
      var cols = lines[i].split(',');
      var v = parseFloat(cols[1]);
      if (!isNaN(v)) values.push(v);
    }
    if (values.length < 2) return null;

    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = (max - min) || 1;
    var stepX = 1000 / (values.length - 1);

    return values.map(function (val, idx) {
      var x = (idx * stepX).toFixed(1);
      var norm = (val - min) / span;
      var y = (210 - norm * 170).toFixed(1);
      return (idx === 0 ? 'M' : 'L') + x + ' ' + y;
    }).join(' ');
  }

  function loadWaveformForSelected(rec) {
    var $path = $('#ecgMonWavePath');
    if (!rec || rec.state !== 'available' || String(rec.file_format || '').toLowerCase() !== 'wfdb_212') {
      $path.attr('d', DEFAULT_WAVE_PATH);
      return;
    }
    if (state.waveformCache[rec.id]) {
      $path.attr('d', state.waveformCache[rec.id]);
      return;
    }

    $path.attr('d', DEFAULT_WAVE_PATH);
    fetch(window.apiCallUrl + 'me/ecg-recordings/' + encodeURIComponent(rec.id) + '/readable', {
      headers: { Authorization: 'Bearer ' + window.apiToken, Accept: 'text/csv' }
    })
      .then(function (resp) {
        if (!resp.ok) throw new Error('No waveform');
        return resp.text();
      })
      .then(function (csvText) {
        var path = buildWaveformPathFromCsv(csvText);
        if (path) {
          state.waveformCache[rec.id] = path;
          if (Number(state.selectedId) === Number(rec.id)) {
            $path.attr('d', path);
          }
        }
      })
      .catch(function () {
        // Keep baseline path if waveform file is not stored
      });
  }

  function downloadEcgFile(recordingId, type) {
    var endpoint = type === 'raw' ? 'waveform' : 'readable';
    var url = window.apiCallUrl + 'me/ecg-recordings/' + encodeURIComponent(recordingId) + '/' + endpoint;
    var ext = type === 'raw' ? '.dat' : '.csv';

    fetch(url, {
      headers: { Authorization: 'Bearer ' + window.apiToken }
    })
      .then(function (resp) {
        if (!resp.ok) {
          return resp.json().catch(function () { return {}; }).then(function (err) {
            throw new Error(err.message || 'Waveform file not available (' + resp.status + ').');
          });
        }
        return resp.blob();
      })
      .then(function (blob) {
        var blobUrl = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'ecg-' + recordingId + ext;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
        if (window.showToast) window.showToast('ECG download', 'Downloaded ECG-' + recordingId + ext);
      })
      .catch(function (err) {
        if (window.showToast) window.showToast('Download unavailable', err.message || 'Unable to download file.');
      });
  }

  // 5. Render monitor card
  function renderMonitorCard() {
    var rec = findRecording(state.selectedId);
    if (!rec) {
      $('#ecgMonAvatar').text('--');
      $('#ecgMonEyebrow').text('NO RECORDING SELECTED');
      $('#ecgMonPatient').text('No ECG recordings');
      $('#ecgMonMeta').text('Waiting for incoming patient ECG recordings.');
      $('#ecgMonBpm').text('—');
      $('#ecgMonSignal').text('—').attr('class', '');
      $('#ecgMonDuration').text('—');
      $('#ecgMonLead').text('LEAD —');
      $('#ecgMonDevice').text('—');
      $('#ecgMonState').text('—').attr('class', '');
      $('#ecgMonBattery').text('—');
      $('#ecgMonQuality').text('—');
      $('#ecgMonWavePath').attr('d', DEFAULT_WAVE_PATH);
      return;
    }

    var name = patientDisplayName(rec);
    var deviceText = rec.device
      ? ([rec.device.model && rec.device.model.name, rec.device.serial_number].filter(Boolean).join(' • ') || '—')
      : '—';

    $('#ecgMonAvatar').text(initials(name));
    $('#ecgMonEyebrow').text('LIVE RECORDING');
    $('#ecgMonPatient').text(name);
    $('#ecgMonMeta').text(patientCode(rec) + (rec.symptoms ? ' • ' + rec.symptoms : ''));
    $('#ecgMonBpm').html(rec.heart_rate_bpm ? esc(rec.heart_rate_bpm) + ' <em>BPM</em>' : '—');
    $('#ecgMonSignal')
      .text(String(rec.signal_quality || '—'))
      .attr('class', rec.signal_quality === 'acceptable' ? 'good' : '');
    $('#ecgMonDuration').text(formatDuration(rec.duration_ms));
    $('#ecgMonLead').text('LEAD ' + (rec.lead_configuration || '—'));
    $('#ecgMonDevice').text(deviceText);
    $('#ecgMonState')
      .text(rec.state || '—')
      .attr('class', rec.state === 'available' ? 'connected' : '');
    $('#ecgMonBattery').text(rec.battery_percent !== undefined && rec.battery_percent !== null ? rec.battery_percent + '%' : '—');
    $('#ecgMonQuality').text(rec.quality_percent !== undefined && rec.quality_percent !== null ? rec.quality_percent + '%' : '—');

    loadWaveformForSelected(rec);
  }

  // 6. Render recording list & pager
  function renderRecordings() {
    var q = $.trim(state.search).toLowerCase();
    var filtered = state.rows.filter(function (r) {
      if (!q) return true;
      var hay = [
        ecgCode(r),
        r.recording_uuid,
        patientCode(r),
        patientDisplayName(r),
        r.device && r.device.serial_number,
        r.device && r.device.model && r.device.model.name,
        r.capture_source,
        r.symptoms
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      $recordingList.html('<p class="profile-note" style="padding:18px;">No ECG recordings match your filter.</p>');
      return;
    }

    var html = filtered.map(function (r) {
      var name = patientDisplayName(r);
      var serial = (r.device && r.device.serial_number) || '—';
      var bpmText = r.heart_rate_bpm ? r.heart_rate_bpm + ' BPM' : '—';
      var selectedCls = Number(r.id) === Number(state.selectedId) ? ' style="background:#f3f8fc;"' : '';

      return '<div class="recording-row js-select-ecg" data-id="' + esc(r.id) + '"' + selectedCls + '>' +
        '<div>' +
          '<div class="avatar">' + esc(initials(name)) + '</div>' +
          '<div><strong>' + esc(name) + '</strong><small>' + esc(patientCode(r)) + '</small></div>' +
        '</div>' +
        '<div><strong>' + esc(bpmText) + '</strong><small>' + esc(formatDate(r.recorded_at)) + '</small></div>' +
        '<svg class="tiny-wave" viewBox="0 0 100 25"><path d="M0 15h15l4-4 4 8 5-16 6 20 6-8h16l4-4 4 8 5-16 6 20 6-8h9"/></svg>' +
        statusPill(r.signal_quality || r.state) +
        '<span>' + esc(serial) + '</span>' +
        '<div class="row-actions" style="justify-content:flex-end;">' +
          '<button type="button" class="history-btn js-ecg-history" data-id="' + esc(r.id) + '">History</button>' +
          '<button type="button" class="js-open-ecg" data-id="' + esc(r.id) + '" title="Inspect recording">&rsaquo;</button>' +
        '</div>' +
      '</div>';
    }).join('');

    $recordingList.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' recordings'
      : 'Showing <strong>0</strong> of 0 recordings';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  // 7. Inspect modal (#recordModal)
  function openRecordModal(id) {
    var rec = findRecording(id);
    if (!rec) return;
    if (!rec._adminDetailLoaded) {
      apiRequest('GET', 'admin/ecg-recordings/' + encodeURIComponent(id)).done(function (res) {
        if (res && res.data) $.extend(rec, res.data);
        rec._adminDetailLoaded = true;
        openRecordModal(id);
      }).fail(function () { rec._adminDetailLoaded = true; openRecordModal(id); });
      return;
    }

    $recordEyebrow.text('ECG MANIFEST • ' + ecgCode(rec));
    $recordTitle.text(patientDisplayName(rec) + ' • ' + (rec.lead_configuration || 'ECG'));
    $recordSubtitle.text((rec.recording_uuid || '') + ' • Recorded ' + formatDate(rec.recorded_at));
    $('#recordHistoryBtn').data('id', rec.id);
    $recordDownloadRawBtn.data('id', rec.id);
    $recordDownloadCsvBtn.data('id', rec.id);

    var wavePath = state.waveformCache[rec.id] || DEFAULT_WAVE_PATH;
    $recordContent.html(
      '<div class="profile-ecg" style="height:140px;margin-bottom:16px;"><svg viewBox="0 0 1000 250" preserveAspectRatio="none"><path d="' + esc(wavePath) + '"/></svg></div>' +
      detailCells([
        ['RECORDING ID', esc(ecgCode(rec))],
        ['UUID', esc(rec.recording_uuid || '—')],
        ['PATIENT', esc(patientDisplayName(rec)) + ' (' + esc(patientCode(rec)) + ')'],
        ['STATE', statusPill(rec.state)],
        ['SIGNAL QUALITY', statusPill(rec.signal_quality)],
        ['HEART RATE / BATTERY / QUALITY', esc((rec.heart_rate_bpm == null ? '—' : rec.heart_rate_bpm + ' BPM') + ' / ' + (rec.battery_percent == null ? '—' : rec.battery_percent + '%') + ' / ' + (rec.quality_percent == null ? '—' : rec.quality_percent + '%'))],
        ['PATIENT DETAILS', esc([rec.patient && rec.patient.gender, rec.patient && rec.patient.birth_date, rec.patient && rec.patient.region].filter(Boolean).join(' • ') || '—')],
        ['WAVEFORM STATUS', esc(rec.waveform ? rec.waveform.upload_status + ' / scan ' + rec.waveform.scan_status : 'Not uploaded')],
        ['LINKED CONSULTATIONS', esc((rec.consultations || []).map(function (c) { return 'CONS-' + c.id + ' (' + c.state + (c.clinician_name ? ', ' + c.clinician_name : '') + ')'; }).join('; ') || 'None')],
        ['LEAD CONFIGURATION', esc(rec.lead_configuration || '—')],
        ['SAMPLING RATE', esc(rec.sampling_rate ? rec.sampling_rate + ' Hz' : '—')],
        ['SAMPLES / DURATION', esc((rec.sample_count || 0) + ' samples (' + formatDuration(rec.duration_ms) + ')')],
        ['FORMAT / UNITS', esc((rec.file_format || '—') + ' • ' + (rec.units || '—'))],
        ['DEVICE', esc(rec.device ? ((rec.device.vendor && rec.device.vendor.name ? rec.device.vendor.name + ' ' : '') + (rec.device.model ? rec.device.model.name + ' • ' : '') + rec.device.serial_number) : '—')],
        ['CAPTURE SOURCE', esc(rec.capture_source || '—')],
        ['SYMPTOMS', esc(rec.symptoms || 'None reported')]
      ])
    );

    $recordModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');
  }

  function closeRecordModal() {
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$historyModal.hasClass('open')) $('body').removeClass('no-scroll');
  }

  // 8. History modal (#historyModal)
  function openHistoryModal(id) {
    var rec = findRecording(id);
    if (!rec) return;

    state.activeHistoryTab = 'overview';
    state.activeHistoryData = { recording: rec, events: [] };
    $historyTabs.find('button').removeClass('active').filter('[data-history-tab="overview"]').addClass('active');

    $historyType.text('ECG RECORDING • ' + ecgCode(rec));
    $historyTitle.text(patientDisplayName(rec));
    $historySubtitle.text('Recording UUID ' + (rec.recording_uuid || '—') + ' • State: ' + (rec.state || '—'));
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading audit history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    apiRequest('GET', 'admin/audit-events', { resource_type: 'ecg_recording', resource_id: rec.id })
      .done(function (res) {
        var events = (res && Array.isArray(res.data)) ? res.data : [];
        state.activeHistoryData = { recording: rec, events: events };
        renderHistorySummary(rec, events);
        renderHistoryTab();
      })
      .fail(function (xhr) {
        $historyContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function renderHistorySummary(rec, events) {
    $historySummary.html(
      '<div><small>STATE</small>' + statusPill(rec.state) + '</div>' +
      '<div><small>SIGNAL QUALITY</small>' + statusPill(rec.signal_quality) + '</div>' +
      '<div><small>AUDIT EVENTS</small><strong>' + esc(events.length) + '</strong></div>' +
      '<div><small>RECORDED</small><strong>' + esc(formatDate(rec.recorded_at)) + '</strong></div>' +
      '<div><small>CHECKSUM</small><strong>' + esc(rec.checksum ? String(rec.checksum).slice(0, 14) + '...' : '—') + '</strong></div>'
    );
  }

  function renderHistoryTab() {
    var data = state.activeHistoryData;
    if (!data) return;
    var rec = data.recording;
    var events = data.events;

    if (state.activeHistoryTab === 'overview') {
      $historyContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' +
            profileCard('Current recording', 'Manifest and provenance context', detailCells([
              ['RECORDING ID', esc(ecgCode(rec))],
              ['PATIENT', esc(patientDisplayName(rec)) + ' (' + esc(patientCode(rec)) + ')'],
              ['DEVICE', esc((rec.device && rec.device.serial_number) || '—')],
              ['LEAD / RATE', esc((rec.lead_configuration || '—') + ' • ' + (rec.sampling_rate ? rec.sampling_rate + ' Hz' : '—'))],
              ['SIGNAL QUALITY', esc(rec.signal_quality || '—')],
              ['STATE', esc(rec.state || '—')],
              ['VERSION', 'v' + esc(rec.version || 1)],
              ['CREATED', esc(formatDate(rec.created_at))]
            ])) +
          '</div>' +
          '<aside class="profile-stack">' +
            profileCard('Integrity evidence', 'Server-verified manifest metadata',
              '<p class="profile-note">SHA-256 / Checksum: <strong>' + esc(rec.checksum || 'Not recorded') + '</strong></p>' +
              '<p class="profile-note" style="margin-top:8px;">' + esc(events.length) + ' audit event(s) recorded for this ECG.</p>'
            ) +
          '</aside>' +
        '</div>'
      );
      return;
    }

    var eventRows = events.map(function (ev) {
      return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc(ev.actor_name || ('User #' + (ev.actor_id || '—'))) + '</td><td>' + esc(ev.purpose || '—') + '</td><td>' + esc(formatDate(ev.created_at)) + '</td></tr>';
    }).join('');

    if (state.activeHistoryTab === 'timeline' || state.activeHistoryTab === 'access') {
      $historyContent.html(profileCard(
        state.activeHistoryTab === 'access' ? 'Access & download log' : 'Complete audit timeline',
        'Append-only system events',
        profileTable(['Action', 'Actor', 'Purpose / detail', 'Timestamp'], eventRows, 'No audit events recorded yet.')
      ));
      return;
    }

    if (state.activeHistoryTab === 'changes') {
      $historyContent.html(profileCard('Manifest version', 'Recording state', '<p class="profile-note">Current manifest version: <strong>v' + esc(rec.version || 1) + '</strong>. Updated ' + esc(formatDate(rec.updated_at)) + '.</p>'));
      return;
    }

    $historyContent.html(profileCard('Related records', 'Patient and device references', detailCells([
      ['PATIENT', esc(patientDisplayName(rec)) + ' (' + esc(patientCode(rec)) + ')'],
      ['DEVICE SERIAL', esc((rec.device && rec.device.serial_number) || '—')],
      ['DEVICE MODEL', esc((rec.device && rec.device.model && rec.device.model.name) || '—')]
    ])));
  }

  function closeHistoryModal() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$recordModal.hasClass('open')) $('body').removeClass('no-scroll');
  }

  // 9. Export logs
  function exportLogsCsv() {
    if (!state.rows.length) {
      if (window.showToast) window.showToast('Export logs', 'No ECG recordings loaded to export.');
      return;
    }
    var headers = ['Recording ID', 'UUID', 'Patient ID', 'Patient Name', 'Device Serial', 'Lead', 'Sampling Hz', 'Duration ms', 'Signal Quality', 'State', 'Recorded At'];
    var lines = [headers.map(csvCell).join(',')].concat(state.rows.map(function (r) {
      return [
        ecgCode(r),
        r.recording_uuid || '',
        patientCode(r),
        patientDisplayName(r),
        (r.device && r.device.serial_number) || '',
        r.lead_configuration || '',
        r.sampling_rate || '',
        r.duration_ms || '',
        r.signal_quality || '',
        r.state || '',
        r.recorded_at || ''
      ].map(csvCell).join(',');
    }));

    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'ecg-recordings-page-' + state.paginator.current_page + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 10. Events
  $filterTabs.on('click', 'button[data-ecg-filter]', function () {
    $filterTabs.find('button').removeClass('active');
    $(this).addClass('active');
    state.filter = $(this).data('ecg-filter') || 'all';
    loadRecordings(1);
  });

  $('[data-exception-filter]').on('click', function () {
    var f = $(this).data('exception-filter');
    state.filter = f;
    $filterTabs.find('button').removeClass('active').filter('[data-ecg-filter="' + f + '"]').addClass('active');
    loadRecordings(1);
  });

  $search.on('input', function () {
    state.search = $(this).val() || '';
    renderRecordings();
  });

  $prevBtn.on('click', function () {
    if (state.paginator.current_page > 1) loadRecordings(state.paginator.current_page - 1);
  });

  $nextBtn.on('click', function () {
    if (state.paginator.current_page < state.paginator.last_page) loadRecordings(state.paginator.current_page + 1);
  });

  $recordingList.on('click', '.js-select-ecg', function (e) {
    if ($(e.target).closest('.js-ecg-history, .js-open-ecg').length) return;
    state.selectedId = $(this).data('id');
    renderMonitorCard();
    renderRecordings();
  });

  $recordingList.on('click', '.js-open-ecg', function (e) {
    e.stopPropagation();
    var id = $(this).data('id');
    state.selectedId = id;
    renderMonitorCard();
    renderRecordings();
    openRecordModal(id);
  });

  $recordingList.on('click', '.js-ecg-history', function (e) {
    e.stopPropagation();
    openHistoryModal($(this).data('id'));
  });

  $('#ecgPauseBtn').on('click', function () {
    state.tracePaused = !state.tracePaused;
    $(this).toggleClass('active', state.tracePaused);
    $('#ecgMonWavePath').css('animation-play-state', state.tracePaused ? 'paused' : 'running');
  });

  $('#ecgExpandBtn').on('click', function () {
    if (state.selectedId) openRecordModal(state.selectedId);
  });

  $('#ecgDownloadBtn').on('click', function () {
    if (state.selectedId) downloadEcgFile(state.selectedId, 'csv');
  });

  $recordDownloadRawBtn.on('click', function () {
    var id = $(this).data('id');
    if (id) downloadEcgFile(id, 'raw');
  });

  $recordDownloadCsvBtn.on('click', function () {
    var id = $(this).data('id');
    if (id) downloadEcgFile(id, 'csv');
  });

  $('#recordHistoryBtn').on('click', function () {
    var id = $(this).data('id');
    if (id) openHistoryModal(id);
  });

  $exportBtn.on('click', exportLogsCsv);

  $('#ecgForecastBtn').on('click', function () {
    if (window.showToast) {
      window.showToast('Capacity forecast', 'Gateway capacity forecast API is not connected yet.');
    }
  });

  $('#closeRecord, #recordCloseButton').on('click', closeRecordModal);
  $recordModal.on('click', function (e) { if (e.target === this) closeRecordModal(); });

  $('#closeHistory').on('click', closeHistoryModal);
  $historyModal.on('click', function (e) { if (e.target === this) closeHistoryModal(); });
  $historyTabs.on('click', 'button[data-history-tab]', function () {
    $historyTabs.find('button').removeClass('active');
    $(this).addClass('active');
    state.activeHistoryTab = $(this).data('history-tab');
    renderHistoryTab();
  });

  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($historyModal.hasClass('open')) closeHistoryModal();
      else if ($recordModal.hasClass('open')) closeRecordModal();
    }
  });

  // 11. Init
  var pageTitle = $('#page-ecg .page-head h2').text().trim();
  if (pageTitle) $('#crumb').text(pageTitle);
  loadRecordings(1);
  loadSidebarStats();
});
