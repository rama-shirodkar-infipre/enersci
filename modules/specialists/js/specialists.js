jQuery(function ($) {
  if (!$('#page-specialists').length) return;

  // 1. Elements
  var $tiers = $('#specialistTiers');
  var $rows = $('#specialistRows');
  var $listError = $('#specialistListError');
  var $search = $('#specialistSearch');
  var $levelSelect = $('#specialistLevel');
  var $pageInfo = $('#specialistPageInfo');
  var $pageIndicator = $('#specialistPageIndicator');
  var $prevBtn = $('#specialistPrevBtn');
  var $nextBtn = $('#specialistNextBtn');

  var $recordModal = $('#recordModal');
  var $recordEyebrow = $('#recordEyebrow');
  var $recordTitle = $('#recordTitle');
  var $recordSubtitle = $('#recordSubtitle');
  var $recordContent = $('#recordContent');
  var $recordScheduleBtn = $('#recordScheduleBtn');
  var $recordAssignBtn = $('#recordAssignBtn');

  var $actionModal = $('#actionModal');
  var $modalEyebrow = $('#modalEyebrow');
  var $modalTitle = $('#modalTitle');
  var $modalBody = $('#modalBody');
  var $modalForm = $('#modalForm');
  var $modalSubmit = $('#modalSubmit');
  var $cancelModal = $('#cancelModal');
  var $backdrop = $('#backdrop');

  // 2. State
  var state = {
    tiers: [],
    rates: [],
    rows: [],
    paginator: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    selectedTierId: 'all',
    search: '',
    searchTimer: null,
    activeSpecialist: null,
    modalMode: null, // 'assign' | 'schedule' | 'routing'
    saving: false
  };

  // 3. Small helpers
  function esc(val) {
    return String(val === null || val === undefined ? '' : val).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'DR';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function statusPill(value) {
    if (!value) return '—';
    var raw = String(value).toLowerCase();
    var label = raw.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    var cls = 'blue-pill';
    if (raw === 'available' || raw === 'verified' || raw === 'active') cls = 'green-pill';
    else if (raw === 'busy' || raw === 'pending' || raw === 'in_consultation') cls = 'amber-pill';
    else if (raw === 'offline' || raw === 'unavailable' || raw === 'rejected') cls = 'red-pill';
    return '<span class="pill ' + cls + '">' + esc(label) + '</span>';
  }

  function detailCells(items) {
    return '<div class="profile-detail-grid">' + items.map(function (it) {
      return '<div><small>' + esc(it[0]) + '</small><strong>' + it[1] + '</strong></div>';
    }).join('') + '</div>';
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

  function formatMoney(currency, amountMinor) {
    if (amountMinor === null || amountMinor === undefined || amountMinor === '') return null;
    var num = Number(amountMinor);
    if (isNaN(num)) return null;
    return (currency ? currency + ' ' : '') + num.toLocaleString();
  }

  function tierRateSummary(tierId) {
    var matching = state.rates.filter(function (r) {
      return Number(r.service_tier_id) === Number(tierId);
    });
    if (!matching.length) return '—';
    var first = matching[0];
    var fee = first.fee_amount !== undefined ? first.fee_amount : first.amount_minor;
    return formatMoney(first.currency_code || 'TZS', fee) || '—';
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
  function loadTiersAndRates() {
    $.when(
      apiRequest('GET', 'masters/service-tiers'),
      apiRequest('GET', 'masters/service-tier-rates')
    ).done(function (tiersRes, ratesRes) {
      state.tiers = (tiersRes[0] && Array.isArray(tiersRes[0].data)) ? tiersRes[0].data : [];
      state.rates = (ratesRes[0] && Array.isArray(ratesRes[0].data)) ? ratesRes[0].data : [];
      renderTiers();
      populateLevelFilter();
    }).fail(function () {
      $tiers.html('');
    });
  }

  function loadSpecialists(page) {
    page = page || 1;
    $listError.removeClass('show').text('');
    $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">Loading specialists...</td></tr>');

    var adminParams = { page: page };
    if (state.selectedTierId !== 'all') adminParams.service_tier_id = Number(state.selectedTierId);
    if ($.trim(state.search)) adminParams.search = $.trim(state.search);

    // Try unified GET admin/specialists first; if not on backend yet (404), use current endpoints
    apiRequest('GET', 'admin/specialists', adminParams)
      .done(function (res) {
        applySpecialistResponse(res);
      })
      .fail(function (xhr) {
        if (xhr && xhr.status === 404) {
          loadFallbackSpecialists(page);
          return;
        }
        handleListError(xhr);
      });
  }

  function loadFallbackSpecialists(page) {
    if (state.selectedTierId !== 'all') {
      var tierParams = { service_tier_id: Number(state.selectedTierId), page: page };
      if ($.trim(state.search)) tierParams.search = $.trim(state.search);
      apiRequest('GET', 'specialists', tierParams)
        .done(function (res) {
          applySpecialistResponse(res);
        })
        .fail(handleListError);
      return;
    }

    var params = { status: 'verified', page: page };
    if ($.trim(state.search)) params.search = $.trim(state.search);
    apiRequest('GET', 'admin/clinicians', params)
      .done(function (res) {
        applySpecialistResponse(res);
      })
      .fail(handleListError);
  }

  function applySpecialistResponse(res) {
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
    renderRows();
    renderPager();
  }

  function handleListError(xhr) {
    state.rows = [];
    $listError.text(getErrorMessage(xhr)).addClass('show');
    $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">Unable to load specialists.</td></tr>');
    renderPager();
  }

  // 5. Render tiers & list
  function renderTiers() {
    if (!state.tiers.length) {
      $tiers.html('');
      return;
    }
    var html = state.tiers.map(function (t, idx) {
      var rateText = t.fee_label || tierRateSummary(t.id);
      var targetText = t.sla_target_minutes ? (t.sla_target_minutes + ' min') : '—';
      var desc = t.description || t.summary || (t.consultation_duration_minutes ? t.consultation_duration_minutes + ' min consultation' : '—');
      return '<article>' +
        '<i>' + esc(idx + 1) + '</i>' +
        '<div><h3>' + esc(t.name) + '</h3>' +
        '<p>' + esc(desc) + '</p>' +
        '<span>' + esc(rateText) + ' &bull; target ' + esc(targetText) + '</span></div>' +
      '</article>';
    }).join('');
    $tiers.html(html);
  }

  function populateLevelFilter() {
    var current = state.selectedTierId;
    var opts = '<option value="all">All service levels</option>' + state.tiers.map(function (t) {
      return '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>';
    }).join('');
    $levelSelect.html(opts).val(current);
  }

  function formatArrayField(arr) {
    if (!Array.isArray(arr) || !arr.length) return '—';
    return arr.map(function (item) {
      return typeof item === 'string' ? item : (item.name || item.code || '');
    }).filter(Boolean).join(', ') || '—';
  }

  function renderRows() {
    var q = $.trim(state.search).toLowerCase();
    var filtered = state.rows.filter(function (s) {
      if (!q) return true;
      var hay = [
        s.public_name,
        s.name,
        s.professional_title,
        s.service_level,
        formatArrayField(s.service_tiers),
        formatArrayField(s.specialties),
        formatArrayField(s.languages),
        s.region && s.region.name
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      $rows.html('<tr><td colspan="8" style="text-align:center;padding:24px;">No specialists match your filter.</td></tr>');
      return;
    }

    var selectedTierObj = state.selectedTierId !== 'all'
      ? state.tiers.find(function (t) { return Number(t.id) === Number(state.selectedTierId); })
      : null;

    var html = filtered.map(function (s) {
      var name = s.public_name || s.name || ('Clinician #' + s.id);
      var sub = s.professional_title || '—';
      var tierLabel = s.service_level || (Array.isArray(s.service_tiers) && s.service_tiers.length ? formatArrayField(s.service_tiers) : (selectedTierObj ? selectedTierObj.name : '—'));
      var expertise = s.expertise || formatArrayField(s.specialties);
      var regionLang = [s.region && s.region.name, formatArrayField(s.languages) !== '—' ? formatArrayField(s.languages) : null].filter(Boolean).join(' / ') || '—';
      var availability = statusPill(s.availability_status);
      var response = s.response_time || '—';
      var fee = s.fee || (selectedTierObj ? tierRateSummary(selectedTierObj.id) : '—');

      return '<tr>' +
        '<td><div class="person-cell"><div class="avatar">' + esc(initials(name)) + '</div><div><strong>' + esc(name) + '</strong><small>' + esc(sub) + '</small></div></div></td>' +
        '<td>' + (tierLabel !== '—' ? '<span class="tier-chip">' + esc(tierLabel) + '</span>' : '—') + '</td>' +
        '<td>' + esc(expertise) + '</td>' +
        '<td>' + esc(regionLang) + '</td>' +
        '<td>' + availability + '</td>' +
        '<td>' + esc(response) + '</td>' +
        '<td><strong>' + esc(fee) + '</strong></td>' +
        '<td><button class="row-action js-open-specialist" type="button" data-id="' + esc(s.id) + '">View &amp; assign</button></td>' +
      '</tr>';
    }).join('');

    $rows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' specialists'
      : 'Showing <strong>0</strong> of 0 specialists';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  // 6. View & assign modal (#recordModal)
  function openSpecialistModal(id) {
    $recordEyebrow.text('SPECIALIST SERVICE');
    $recordTitle.text('Specialist #' + id);
    $recordSubtitle.text('Loading profile...');
    $recordContent.html('<p class="profile-note">Loading specialist details...</p>');
    $recordModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    apiRequest('GET', 'admin/clinicians/' + encodeURIComponent(id))
      .done(function (res) {
        var d = (res && res.data) || null;
        if (!d) {
          $recordContent.html('<div class="login-error show">Specialist profile unavailable.</div>');
          return;
        }
        state.activeSpecialist = d;
        var name = d.public_name || d.name || ('Clinician #' + d.id);
        var tierNames = formatArrayField(d.service_tiers);
        var specNames = formatArrayField(d.specialties);
        var langNames = formatArrayField(d.languages);
        var firstTierId = Array.isArray(d.service_tiers) && d.service_tiers[0] ? d.service_tiers[0].id : null;
        var feeText = d.fee || (firstTierId ? tierRateSummary(firstTierId) : '—');

        $recordTitle.text(name);
        $recordSubtitle.text((d.professional_title || 'Cardiologist') + (d.region && d.region.name ? ' • ' + d.region.name : ''));

        $recordContent.html(
          '<div class="profile-card">' +
            detailCells([
              ['SERVICE LEVEL', esc(tierNames)],
              ['EXPERTISE', esc(specNames)],
              ['LANGUAGES', esc(langNames)],
              ['AVAILABILITY', esc(d.availability_status || '—')],
              ['TYPICAL RESPONSE', esc(d.response_time || '—')],
              ['CONSULTATION FEE', esc(feeText)],
              ['CREDENTIAL STATUS', esc(d.verification_status || '—')],
              ['CONTACT', esc(d.phone || d.email || '—')]
            ]) +
            '<div class="clinical-boundary compact">' +
              '<span data-icon="shield"></span>' +
              '<div><strong>Transparent routing</strong><p>Patients see the specialist level, availability and applicable fee before confirming payment.</p></div>' +
            '</div>' +
          '</div>'
        );
        hydrateIcons('#recordModal');
      })
      .fail(function (xhr) {
        $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function closeRecordModal() {
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$actionModal.hasClass('open')) $('body').removeClass('no-scroll');
  }

  // 7. Action modal (Schedule / Assign / Routing rules)
  function closeActionModal() {
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$recordModal.hasClass('open')) $backdrop.removeClass('show');
    state.modalMode = null;
    state.saving = false;
  }

  function openScheduleModal() {
    var d = state.activeSpecialist;
    if (!d) return;
    var tierId = (Array.isArray(d.service_tiers) && d.service_tiers[0] && d.service_tiers[0].id) || (state.tiers[0] && state.tiers[0].id);
    var today = new Date().toISOString().slice(0, 10);

    state.modalMode = 'schedule';
    $modalEyebrow.text('SPECIALIST SCHEDULE');
    $modalTitle.text((d.public_name || d.name) + ' • Available slots');
    $cancelModal.hide();
    $modalSubmit.text('Close').prop('disabled', false);
    $modalBody.html('<p class="profile-note">Loading available slots for ' + esc(today) + '...</p>');
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    if (!tierId) {
      $modalBody.html('<p class="profile-note">No active service tier assigned to this specialist yet.</p>');
      return;
    }

    apiRequest('GET', 'specialists/' + encodeURIComponent(d.id) + '/slots', { service_tier_id: tierId, date: today })
      .done(function (res) {
        var slots = (res && Array.isArray(res.data)) ? res.data : [];
        if (!slots.length) {
          $modalBody.html('<p class="profile-note">No open slots found for ' + esc(today) + '.</p>');
          return;
        }
        $modalBody.html('<div class="profile-tags">' + slots.map(function (sl) {
          return '<span class="profile-tag">' + esc(sl.starts_at || sl.start || JSON.stringify(sl)) + '</span>';
        }).join('') + '</div>');
      })
      .fail(function (xhr) {
        $modalBody.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function openAssignModal() {
    var d = state.activeSpecialist;
    if (!d) return;
    state.modalMode = 'assign';
    $modalEyebrow.text('CONSULTATION ASSIGNMENT');
    $modalTitle.text('Assign ' + (d.public_name || d.name));
    $cancelModal.show();
    $modalSubmit.text('Assign specialist').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="spModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Waiting consultation *<select id="spAssignConsult" required><option value="">Loading waiting consultations...</option></select></label>' +
        '<label class="span-2">Assignment note<textarea id="spAssignReason" rows="2" placeholder="Optional note"></textarea></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    apiRequest('GET', 'admin/consultations', { status: 'requested', page: 1 })
      .done(function (res) {
        var list = (res && Array.isArray(res.data)) ? res.data : [];
        if (!list.length) {
          $('#spAssignConsult').html('<option value="">No waiting consultations available</option>');
          return;
        }
        var opts = '<option value="">Select waiting consultation</option>' + list.map(function (c) {
          var code = 'CON-' + String(c.id).padStart(5, '0');
          return '<option value="' + esc(c.id) + '" data-version="' + esc(c.version || 1) + '">' + esc(code + ' • ' + (c.patient_name || 'Patient') + ' (' + (c.service_tier_name || '') + ')') + '</option>';
        }).join('');
        $('#spAssignConsult').html(opts);
      })
      .fail(function () {
        $('#spAssignConsult').html('<option value="">Unable to load waiting consultations</option>');
      });
  }

  function openRoutingRulesModal() {
    state.modalMode = 'routing';
    $modalEyebrow.text('CLINICAL ROUTING');
    $modalTitle.text('Specialist level and fee rules');
    $cancelModal.show();
    $modalSubmit.text('Save rules').prop('disabled', true);
    $modalBody.html('<p class="profile-note">Loading routing rules...</p>');
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    apiRequest('GET', 'admin/routing-rules')
      .done(function (res) {
        var rules = (res && res.data) || {};
        renderRoutingForm(rules);
        $modalSubmit.prop('disabled', false);
      })
      .fail(function (xhr) {
        if (xhr && xhr.status === 404) {
          $modalBody.html('<div class="login-error show">GET / PUT admin/routing-rules is not available on the API yet.</div>');
          return;
        }
        $modalBody.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function renderRoutingForm(rules) {
    var tierOpts = state.tiers.map(function (t) {
      return '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>';
    }).join('');

    $modalBody.html(
      '<div class="login-error" id="spModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label>Initial screening tier<select id="rrInitialTier">' + tierOpts + '</select></label>' +
        '<label>Critical ECG tier<select id="rrCriticalTier">' + tierOpts + '</select></label>' +
        '<label>Max acceptance time (minutes)<input type="number" id="rrMaxMin" min="1" value="' + esc(rules.max_acceptance_minutes || '') + '"></label>' +
        '<label>Fallback action<input type="text" id="rrFallback" value="' + esc(rules.fallback_action || '') + '" placeholder="e.g. escalate_to_coordinator"></label>' +
      '</div>'
    );
    if (rules.initial_tier_id) $('#rrInitialTier').val(rules.initial_tier_id);
    if (rules.critical_tier_id) $('#rrCriticalTier').val(rules.critical_tier_id);
  }

  function handleActionSubmit(e) {
    e.preventDefault();
    if (state.modalMode === 'schedule') {
      closeActionModal();
      return;
    }
    if (state.saving) return;

    var $err = $('#spModalError');
    $err.removeClass('show').text('');

    if (state.modalMode === 'assign' && state.activeSpecialist) {
      var $opt = $('#spAssignConsult option:selected');
      var consultId = $('#spAssignConsult').val();
      var version = Number($opt.data('version') || 1);
      var reason = $.trim($('#spAssignReason').val());

      if (!consultId) {
        $err.text('Please select a waiting consultation.').addClass('show');
        return;
      }

      var payload = { clinician_id: Number(state.activeSpecialist.id), version: version };
      if (reason) payload.reason = reason;

      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Assigning...');
      apiRequest('POST', 'admin/consultations/' + encodeURIComponent(consultId) + '/assign', payload)
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Specialist assigned', 'Consultation assigned successfully.');
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Assign specialist');
        });
      return;
    }

    if (state.modalMode === 'routing') {
      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Saving...');
      apiRequest('PUT', 'admin/routing-rules', {
        initial_tier_id: Number($('#rrInitialTier').val()),
        critical_tier_id: Number($('#rrCriticalTier').val()),
        max_acceptance_minutes: Number($('#rrMaxMin').val() || 0),
        fallback_action: $.trim($('#rrFallback').val())
      })
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Routing rules', 'Routing rules saved.');
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Save rules');
        });
    }
  }

  // 8. Export CSV
  function exportCsv() {
    if (!state.rows.length) {
      if (window.showToast) window.showToast('Export', 'No specialists loaded to export.');
      return;
    }
    var headers = ['ID', 'Name', 'Title', 'Service Level', 'Expertise', 'Region', 'Availability', 'Response', 'Fee'];
    var lines = [headers.map(csvCell).join(',')].concat(state.rows.map(function (s) {
      return [
        s.id,
        s.public_name || s.name || '',
        s.professional_title || '',
        s.service_level || formatArrayField(s.service_tiers),
        s.expertise || formatArrayField(s.specialties),
        (s.region && s.region.name) || '',
        s.availability_status || '',
        s.response_time || '',
        s.fee || ''
      ].map(csvCell).join(',');
    }));
    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'specialists-page-' + state.paginator.current_page + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 9. Events
  $search.on('input', function () {
    state.search = $(this).val() || '';
    renderRows();
  });

  $levelSelect.on('change', function () {
    state.selectedTierId = $(this).val() || 'all';
    loadSpecialists(1);
  });

  $prevBtn.on('click', function () {
    if (state.paginator.current_page > 1) loadSpecialists(state.paginator.current_page - 1);
  });

  $nextBtn.on('click', function () {
    if (state.paginator.current_page < state.paginator.last_page) loadSpecialists(state.paginator.current_page + 1);
  });

  $rows.on('click', '.js-open-specialist', function () {
    openSpecialistModal($(this).data('id'));
  });

  $('#routingRulesBtn').on('click', openRoutingRulesModal);
  $('#specialistExportBtn').on('click', exportCsv);

  $recordScheduleBtn.on('click', openScheduleModal);
  $recordAssignBtn.on('click', openAssignModal);
  $('#closeRecord, #recordCloseButton').on('click', closeRecordModal);
  $recordModal.on('click', function (e) { if (e.target === this) closeRecordModal(); });

  $('#closeModal, #cancelModal').on('click', closeActionModal);
  $actionModal.on('click', function (e) { if (e.target === this) closeActionModal(); });
  $modalForm.on('submit', handleActionSubmit);

  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($actionModal.hasClass('open')) closeActionModal();
      else if ($recordModal.hasClass('open')) closeRecordModal();
    }
  });

  // 10. Init
  var pageTitle = $('#page-specialists .page-head h2').text().trim();
  if (pageTitle) $('#crumb').text(pageTitle);
  loadTiersAndRates();
  loadSpecialists(1);
});
