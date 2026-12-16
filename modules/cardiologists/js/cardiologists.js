jQuery(function ($) {
  'use strict';

  // Elements
  var $page = $('#page-cardiologists');
  var $doctorRows = $('#doctorRows');
  var $doctorSearch = $('#doctorSearch');
  var $doctorFilter = $('#doctorFilter');
  var $listError = $('#doctorListError');
  var $pageInfo = $('#doctorPageInfo');
  var $pageIndicator = $('#doctorPageIndicator');
  var $prevBtn = $('#doctorPrevBtn');
  var $nextBtn = $('#doctorNextBtn');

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
    status: 'all',
    counts: { verified: 0, pending: 0, unverified: 0, rejected: 0 },
    paginator: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
    rows: [],
    search: '',
    reviewing: false,
    activeProfile: null,
    activeProfileTab: 'overview',
    activeHistory: null,
    activeHistoryEvents: [],
    activeHistoryTab: 'overview',
    activeBlobUrl: null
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
    if (!parts.length) return 'DR';
    return parts.slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join('');
  }

  function formatDate(value) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return esc(value);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function statusPill(status) {
    var val = String(status || 'unverified').toLowerCase();
    if (val === 'verified' || val === 'approved') {
      return '<span class="pill green-pill">' + esc(val.charAt(0).toUpperCase() + val.slice(1)) + '</span>';
    }
    if (val === 'rejected') {
      return '<span class="pill red-pill">Rejected</span>';
    }
    if (val === 'pending' || val === 'submitted') {
      return '<span class="pill amber-pill">' + esc(val.charAt(0).toUpperCase() + val.slice(1)) + '</span>';
    }
    return '<span class="pill blue-pill">' + esc(val.charAt(0).toUpperCase() + val.slice(1)) + '</span>';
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

  function profileCard(title, subtitle, bodyHtml, badgeHtml) {
    return '<article class="profile-card">' +
      '<div class="profile-card-head"><div><h3>' + esc(title) + '</h3><p>' + esc(subtitle) + '</p></div>' + (badgeHtml || '') + '</div>' +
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

  function loadDoctors(page) {
    state.page = page || 1;
    $listError.removeClass('show').text('');
    $doctorRows.html('<tr><td colspan="8">Loading cardiologists...</td></tr>');

    if (state.status === 'all') {
      var statuses = ['pending', 'verified', 'unverified', 'rejected'];
      var requests = statuses.map(function (st) {
        return apiRequest('GET', 'admin/clinician-applications', { status: st, page: 1 });
      });

      $.when.apply($, requests)
        .done(function () {
          var responses = arguments;
          var merged = [];
          statuses.forEach(function (st, idx) {
            var res = responses[idx] && responses[idx][0] ? responses[idx][0] : {};
            var rows = Array.isArray(res.data) ? res.data : [];
            state.counts[st] = Number(res.total) || rows.length;
            merged = merged.concat(rows);
          });
          merged.sort(function (a, b) {
            return String(b.created_at || '').localeCompare(String(a.created_at || ''));
          });
          state.rows = merged;
          state.paginator = {
            current_page: 1,
            last_page: 1,
            total: merged.length,
            from: merged.length ? 1 : 0,
            to: merged.length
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
          var msg = getErrorMessage(xhr);
          $listError.text(msg).addClass('show');
          $doctorRows.html('<tr><td colspan="8">' + esc(msg) + '</td></tr>');
        });
      return;
    }

    apiRequest('GET', 'admin/clinician-applications', {
      status: state.status,
      page: state.page
    })
      .done(function (res) {
        state.rows = Array.isArray(res && res.data) ? res.data : [];
        state.paginator = {
          current_page: Number(res && res.current_page) || 1,
          last_page: Number(res && res.last_page) || 1,
          total: Number(res && res.total) || state.rows.length,
          from: Number(res && res.from) || 0,
          to: Number(res && res.to) || 0
        };
        state.counts[state.status] = state.paginator.total;
        renderSummary();
        renderTable();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        state.paginator = { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };
        renderSummary();
        renderPager();
        var msg = getErrorMessage(xhr);
        $listError.text(msg).addClass('show');
        $doctorRows.html('<tr><td colspan="8">' + esc(msg) + '</td></tr>');
      });
  }

  // Render list
  function renderSummary() {
    if (state.status === 'all') {
      $('#verifiedDoctorsCount').text(state.counts.verified);
      $('#availableDoctorsCount').text(state.counts.verified);
      $('#pendingDoctorsCount').text(state.counts.pending);
      $('#avgRatingDoctors').text('—');
      return;
    }
    var total = state.paginator.total;
    $('#verifiedDoctorsCount').text(state.status === 'verified' ? total : '—');
    $('#availableDoctorsCount').text(state.status === 'verified' ? total : '—');
    $('#pendingDoctorsCount').text(state.status === 'pending' ? total : '—');
    $('#avgRatingDoctors').text('—');
  }

  function getFilteredRows() {
    var query = state.search.trim().toLowerCase();
    if (!query) return state.rows;
    return state.rows.filter(function (row) {
      var haystack = [row.public_name, row.name, row.professional_title, row.email, row.user_id].join(' ').toLowerCase();
      return haystack.indexOf(query) !== -1;
    });
  }

  function renderTable() {
    var filtered = getFilteredRows();
    if (!filtered.length) {
      $doctorRows.html('<tr><td colspan="8">No cardiologist applications found.</td></tr>');
      return;
    }

    var html = filtered.map(function (d) {
      var displayName = d.public_name || d.name || 'Clinician';
      var subtitle = d.professional_title || d.email || ('DR-' + String(d.user_id).padStart(5, '0'));
      var status = String(d.verification_status || 'pending').toLowerCase();
      var availability = status === 'verified' ? 'Active' : (status === 'rejected' ? 'Suspended' : 'Pending review');
      var verifyBtn = status === 'pending'
        ? '<button class="row-action js-verify-doctor" type="button" data-id="' + esc(d.user_id) + '">Verify</button>'
        : '';

      return '<tr>' +
        '<td><div class="person-cell">' +
          '<span class="avatar">' + esc(initials(displayName)) + '</span>' +
          '<div><strong>' + esc(displayName) + '</strong><small>' + esc(subtitle) + '</small></div>' +
        '</div></td>' +
        '<td>' + esc(d.licence_number || '—') + '</td>' +
        '<td>' + esc((d.region && d.region.name) || '—') + '</td>' +
        '<td>' + esc(availability) + '</td>' +
        '<td>' + esc(d.consultations_count !== undefined ? d.consultations_count : '0') + '</td>' +
        '<td>' + esc(d.rating || '—') + '</td>' +
        '<td>' + statusPill(d.verification_status) + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="row-action js-view-doctor" type="button" data-id="' + esc(d.user_id) + '">Profile</button>' +
          verifyBtn +
          '<button class="history-btn js-doctor-history" type="button" data-id="' + esc(d.user_id) + '">History</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    $doctorRows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' cardiologists'
      : 'Showing <strong>0</strong> of 0 cardiologists';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  function normalizeClinician(raw) {
    if (!raw) return null;
    var facilities = Array.isArray(raw.facilities) ? raw.facilities : [];
    var account = raw.account || {
      name: raw.name || raw.public_name || '',
      email: raw.email || '',
      phone: raw.phone || ''
    };
    if (!account.phone && raw.phone) {
      account.phone = raw.phone;
    }
    raw.clinician_id = raw.clinician_id || raw.user_id || raw.id;
    raw.account = account;
    raw.primary_facility = raw.primary_facility || (facilities[0] && facilities[0].name) || '—';
    return raw;
  }

  function fetchClinicianDetail(clinicianId) {
    var deferred = $.Deferred();
    apiRequest('GET', 'admin/clinicians/' + encodeURIComponent(clinicianId))
      .done(function (res) {
        deferred.resolve(normalizeClinician(res && res.data));
      })
      .fail(function () {
        apiRequest('GET', 'admin/clinician-applications/' + encodeURIComponent(clinicianId))
          .done(function (res) {
            deferred.resolve(normalizeClinician(res && res.data));
          })
          .fail(function (xhr) {
            deferred.reject(xhr);
          });
      });
    return deferred.promise();
  }

  // Profile modal (#profileModal)
  function openProfileModal(clinicianId, initialTab) {
    state.activeProfile = null;
    state.activeProfileTab = initialTab || 'overview';

    $profileTabs.find('button').removeClass('active');
    $profileTabs.find('button[data-profile-tab="' + state.activeProfileTab + '"]').addClass('active');
    $profileIdentity.html('<div class="profile-avatar">DR</div><div class="profile-identity-copy"><span>CARDIOLOGIST PROFILE</span><h2>Loading...</h2><p>Fetching clinician application</p></div>');
    $profileBadge.html('<i></i> Loading');
    $profileContent.html('<p class="profile-note">Loading cardiologist profile...</p>');
    $profileVerifyActions.html('');

    $profileModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    fetchClinicianDetail(clinicianId)
      .done(function (profile) {
        state.activeProfile = profile;
        if (!state.activeProfile) {
          $profileContent.html('<p class="profile-note">Clinician application not found.</p>');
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
    $('body').removeClass('no-scroll');
    state.activeProfile = null;
  }

  function renderProfileHeader() {
    var d = state.activeProfile;
    if (!d) return;

    var displayName = d.public_name || (d.account && d.account.name) || 'Clinician';
    var drCode = 'DR-' + String(d.clinician_id).padStart(5, '0');
    var regionName = d.region && d.region.name ? d.region.name : 'No region';
    var status = String(d.verification_status || 'unverified');
    var statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

    $profileIdentity.html(
      '<div class="profile-avatar">' + esc(initials(displayName)) + '</div>' +
      '<div class="profile-identity-copy">' +
        '<span>CARDIOLOGIST PROFILE</span>' +
        '<h2>' + esc(displayName) + '</h2>' +
        '<p><b>' + esc(drCode) + '</b> &bull; ' + esc(d.professional_title || 'Cardiologist') + ' &bull; ' + esc(regionName) + ' &bull; ' + esc(statusLabel) + '</p>' +
      '</div>'
    );

    $profileBadge.html('<i></i> ' + esc(statusLabel));

    var credentials = Array.isArray(d.credentials) ? d.credentials : [];
    var nextPending = credentials.find(function (c) { return c.state === 'submitted'; });
    var assignmentAction = '<button type="button" class="secondary-btn js-edit-clinician-assignments">Edit service tiers &amp; specialties</button>';
    if (status === 'pending' && nextPending) {
      $profileVerifyActions.html(
        '<button type="button" class="primary-small js-review-credential" data-credential-id="' + esc(nextPending.id) + '" data-decision="approved">Approve credential</button>' +
        '<button type="button" class="secondary-btn js-review-credential" data-credential-id="' + esc(nextPending.id) + '" data-decision="rejected">Reject credential</button>' + assignmentAction
      );
    } else {
      $profileVerifyActions.html(assignmentAction);
    }
  }

  function assignmentChecklist(title, key, rows, selectedIds) {
    var selected = (selectedIds || []).map(Number);
    var options = rows.map(function (row) {
      var id = Number(row.id);
      var name = row.name || row.code || ('#' + id);
      var sub = row.code && row.name ? '<small>' + esc(row.code) + '</small>' : '';
      return '<label class="assignment-option" data-assignment-option data-search="' + esc((name + ' ' + (row.code || '')).toLowerCase()) + '">' +
        '<input type="checkbox" name="' + esc(key) + '" value="' + esc(id) + '"' + (selected.indexOf(id) !== -1 ? ' checked' : '') + '>' +
        '<span><strong>' + esc(name) + '</strong>' + sub + '</span></label>';
    }).join('');
    return '<section class="assignment-picker"><h3>' + esc(title) + '</h3>' +
      '<input class="assignment-search" type="search" data-assignment-search="' + esc(key) + '" placeholder="Search ' + esc(title.toLowerCase()) + '">' +
      '<div class="assignment-options" data-assignment-list="' + esc(key) + '">' + (options || '<p class="profile-note">No active options are available.</p>') + '</div></section>';
  }

  function openClinicianAssignments() {
    var d = state.activeProfile;
    if (!d) return;
    var clinicianId = Number(d.clinician_id || d.id);
    $recordEyebrow.text('CARDIOLOGIST ASSIGNMENTS');
    $recordTitle.text('Service tiers & specialties');
    $recordSubtitle.text(d.public_name || (d.account && d.account.name) || 'Cardiologist');
    $recordContent.html('<p class="profile-note">Loading active tiers and specialties...</p>');
    $('#recordActions').html('<button type="button" class="secondary-btn" id="recordCloseButton">Cancel</button>');
    $recordModal.addClass('assignment-modal');
    $recordModal.addClass('open').attr('aria-hidden', 'false');

    apiRequest('GET', 'admin/clinicians/' + encodeURIComponent(clinicianId) + '/assignment-options')
      .done(function (response) {
      var catalogs = response && response.data ? response.data : {};
      var tiers = Array.isArray(catalogs.service_tiers) ? catalogs.service_tiers : [];
      var specialties = Array.isArray(catalogs.specialties) ? catalogs.specialties : [];
      var tierIds = (Array.isArray(d.service_tiers) ? d.service_tiers : []).map(function (tier) { return tier.id; });
      var specialtyIds = (Array.isArray(d.specialties) ? d.specialties : []).map(function (specialty) { return specialty.id; });
      $recordContent.html('<p class="assignment-intro">Choose specialties and service tiers for this cardiologist. Each selected tier must have at least one matching specialty in Service Tier Master.</p>' +
        '<div class="assignment-grid">' + assignmentChecklist('Specialties', 'specialty_ids', specialties, specialtyIds) + assignmentChecklist('Service tiers', 'service_tier_ids', tiers, tierIds) + '</div>' +
        '<div class="login-error" id="assignmentSaveError" role="alert"></div>');
      $('#recordActions').html('<button type="button" class="secondary-btn" id="recordCloseButton">Cancel</button><button type="button" class="primary-small" id="saveClinicianAssignments">Save assignments</button>');
    }).fail(function (xhr) {
      $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
    });
  }

  function saveClinicianAssignments() {
    var d = state.activeProfile;
    if (!d) return;
    var specialtyIds = $('#recordContent input[name="specialty_ids"]:checked').map(function () { return Number(this.value); }).get();
    var tierIds = $('#recordContent input[name="service_tier_ids"]:checked').map(function () { return Number(this.value); }).get();
    var $button = $('#saveClinicianAssignments');
    $button.prop('disabled', true).text('Saving...');
    apiRequest('PUT', 'admin/clinicians/' + encodeURIComponent(d.clinician_id || d.id) + '/assignments', {
      service_tier_ids: tierIds,
      specialty_ids: specialtyIds
    }).done(function () {
      closeRecordModal();
      fetchClinicianDetail(d.clinician_id || d.id).done(function (updated) {
        if (updated) {
          state.activeProfile = updated;
          renderProfileHeader();
          renderProfileTab();
        }
      });
      if (window.showToast) window.showToast('Assignments saved', 'The cardiologist?s specialties and service tiers were updated.');
    }).fail(function (xhr) {
      $('#assignmentSaveError').text(getErrorMessage(xhr)).addClass('show');
      $button.prop('disabled', false).text('Save assignments');
    });
  }

  function renderProfileTab() {
    var d = state.activeProfile;
    if (!d) return;

    var displayName = d.public_name || (d.account && d.account.name) || 'Clinician';
    var email = (d.account && d.account.email) || '—';
    var regionName = d.region && d.region.name ? d.region.name : '—';
    var specialties = Array.isArray(d.specialties) ? d.specialties : [];
    var tiers = Array.isArray(d.service_tiers) ? d.service_tiers : [];
    var languages = Array.isArray(d.languages) ? d.languages : [];
    var credentials = Array.isArray(d.credentials) ? d.credentials : [];

    var specialtyNames = specialties.length ? specialties.map(function (s) { return s.name; }).join(', ') : '—';
    var tierNames = tiers.length ? tiers.map(function (tier) { return tier.name; }).join(', ') : 'None assigned';
    var languageNames = languages.length ? languages.map(function (l) { return l.name; }).join(', ') : '—';
    var primaryCred = credentials[0] || null;
    var licenceNo = primaryCred ? primaryCred.registration_number : '—';
    var approvedCount = credentials.filter(function (c) { return c.state === 'approved'; }).length;
    var status = String(d.verification_status || 'unverified');
    var statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
    var verified = status === 'verified';

    if (state.activeProfileTab === 'overview') {
      var profCard = profileCard(
        'Professional profile',
        'Registration, specialty and network details',
        detailCells([
          ['FULL NAME', esc(displayName)],
          ['MEDICAL LICENCE', esc(licenceNo)],
          ['SPECIALTY', esc(specialtyNames)],
          ['SERVICE TIERS', esc(tierNames)],
          ['REGION', esc(regionName)],
          ['EMAIL', esc(email)],
          ['PHONE', esc((d.account && d.account.phone) || '—')],
          ['PRIMARY FACILITY', esc(d.primary_facility || '—')],
          ['EXPERIENCE', esc(d.years_of_experience ? d.years_of_experience + ' years' : '—')],
          ['LANGUAGES', esc(languageNames)]
        ])
      );

      var capabilityTags = specialties.length
        ? specialties.map(function (s) { return '<span class="profile-tag">' + esc(s.name) + '</span>'; }).join('')
        : '<span class="profile-tag">ECG interpretation</span><span class="profile-tag">Video consultation</span><span class="profile-tag">Clinical reports</span><span class="profile-tag">Follow-up care</span>';

      var practiceCard = profileCard(
        'Practice summary',
        'Clinical capability within the ENERSCI network',
        '<p class="profile-note">' + esc(d.biography || (verified
          ? 'The credential record is verified and the cardiologist is enabled for patient assignment, ECG interpretation and digital report submission.'
          : 'The profile is awaiting completion of source-document and council-registration verification before patient assignment can begin.')) + '</p>' +
        '<div class="profile-tags" style="margin-top:12px">' + capabilityTags + '</div>'
      );

      var perfCard = profileCard(
        'Performance summary',
        'Current platform activity',
        '<div class="profile-metrics">' +
          '<div><small>CONSULTATIONS</small><strong>' + esc(d.total_consultations || 0) + '</strong></div>' +
          '<div><small>RATING</small><strong>' + esc(d.average_rating || '—') + '</strong></div>' +
          '<div><small>CREDENTIALS</small><strong>' + esc(credentials.length) + '</strong></div>' +
          '<div><small>APPROVED</small><strong>' + esc(approvedCount) + '</strong></div>' +
        '</div>'
      );

      var availCard = profileCard(
        'Availability and assignment',
        'Service coverage and current state',
        detailCells([
          ['CURRENT AVAILABILITY', esc(d.availability_status || (verified ? 'Active' : 'Pending review'))],
          ['WORKING HOURS', esc(d.working_hours || '—')],
          ['SERVICE COVERAGE', esc(d.service_coverage || regionName)],
          ['ACTIVE REGION', esc(regionName)],
          ['LAST ACTIVE', esc(d.last_active_at ? formatDate(d.last_active_at) : (verified ? 'Active' : 'Not yet activated'))],
          ['ASSIGNMENT STATUS', verified ? 'Enabled' : 'Blocked pending verification']
        ])
      );

      var settlementCard = profileCard(
        'Settlement position',
        'Most recent approved payout',
        detailCells([
          ['LATEST SETTLEMENT', esc((d.latest_settlement && d.latest_settlement.amount) || '—')],
          ['PAYMENT METHOD', esc((d.latest_settlement && d.latest_settlement.payment_method) || 'Not configured')],
          ['TAX RECORD', esc((d.latest_settlement && d.latest_settlement.tax_status) || (verified ? 'Validated' : 'Pending'))],
          ['SETTLEMENT STATUS', esc((d.latest_settlement && d.latest_settlement.status) || 'Not applicable')]
        ])
      );

      $profileContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + profCard + practiceCard + '</div>' +
          '<aside class="profile-stack">' + perfCard + availCard + settlementCard + '</aside>' +
        '</div>'
      );
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'care') {
      var credCard = profileCard(
        'Credential verification',
        'Medical council and licence evidence',
        detailCells([
          ['LICENCE NUMBER', esc(licenceNo)],
          ['REGULATORY COUNCIL', esc(primaryCred ? primaryCred.issuer : '—')],
          ['ISSUED / VERIFIED', esc(primaryCred ? formatDate(primaryCred.issued_at) : '—')],
          ['EXPIRY / REVIEW', esc(primaryCred ? formatDate(primaryCred.expires_at) : '—')],
          ['VERIFICATION STATUS', esc(statusLabel)],
          ['VERIFICATION OWNER', 'Clinical Operations'],
          ['IDENTITY CHECK', verified ? 'Completed' : 'Pending review'],
          ['QUALIFICATION CHECK', approvedCount > 0 ? 'Completed' : 'Pending review'],
          ['PRACTICE FACILITY', esc(d.primary_facility || '—')]
        ]),
        statusPill(status)
      );

      var privilegesCard = profileCard(
        'Clinical privileges',
        'Approved activities in the care platform',
        '<div class="profile-list">' +
          '<div><span class="metric-icon teal" data-icon="activity"></span><p><strong>Interpret connected ECG recordings</strong><small>' + (verified ? 'Approved for production assignment' : 'Disabled until verification') + '</small></p>' + statusPill(verified ? 'approved' : 'pending') + '</div>' +
          '<div><span class="metric-icon blue" data-icon="video"></span><p><strong>Conduct remote consultations</strong><small>Video, audio, notes and patient-linked ECG review</small></p>' + statusPill(verified ? 'approved' : 'pending') + '</div>' +
          '<div><span class="metric-icon violet" data-icon="file"></span><p><strong>Submit clinical reports</strong><small>Digitally attributable authorship and amendment history</small></p>' + statusPill(verified ? 'approved' : 'pending') + '</div>' +
        '</div>'
      );

      var infoCard = profileCard(
        'Professional information',
        'Experience and communication',
        detailCells([
          ['SPECIALTY', esc(specialtyNames)],
          ['EXPERIENCE', esc(d.years_of_experience ? d.years_of_experience + ' years' : '—')],
          ['LANGUAGES', esc(languageNames)],
          ['REGION', esc(regionName)],
          ['FACILITY', esc(d.primary_facility || '—')],
          ['CONTACT', esc((d.account && d.account.phone) || email)]
        ])
      );

      var govCard = profileCard(
        'Governance controls',
        'Access and clinical accountability',
        '<div class="profile-list">' +
          '<div><span class="metric-icon teal" data-icon="shield"></span><p><strong>Multi-factor authentication</strong><small>' + (verified ? 'Enabled and enforced' : 'Required before activation') + '</small></p>' + statusPill(verified ? 'approved' : 'pending') + '</div>' +
          '<div><span class="metric-icon blue" data-icon="users"></span><p><strong>Role</strong><small>Cardiologist &bull; Patient records limited to assigned care</small></p></div>' +
          '<div><span class="metric-icon amber" data-icon="clock"></span><p><strong>Credential review</strong><small>' + (verified ? 'Annual review scheduled' : 'Source verification in progress') + '</small></p></div>' +
        '</div>'
      );

      $profileContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + credCard + privilegesCard + '</div>' +
          '<aside class="profile-stack">' + infoCard + govCard + '</aside>' +
        '</div>'
      );
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'activity') {
      var consultCard = profileCard(
        'Recent consultations',
        'Patient assignments and care outcome',
        profileTable(['Consultation', 'Patient', 'Reason', 'Date', 'Status'], '', 'No consultations recorded yet.')
      );

      var perfDetailCard = profileCard(
        'Clinical performance',
        'Quality and operational measures',
        detailCells([
          ['TOTAL CONSULTATIONS', esc(d.total_consultations || 0)],
          ['AVERAGE RATING', esc(d.average_rating || '—')],
          ['REPORTS WITHIN SLA', esc(d.sla_compliance_percent ? d.sla_compliance_percent + '%' : '—')],
          ['MEDIAN ACCEPTANCE', esc(d.median_acceptance_seconds || '—')],
          ['REPORT AMENDMENTS', esc(d.amendment_rate || '—')],
          ['PATIENT FOLLOW-UP', esc(d.follow_up_rate || '—')],
          ['CURRENT QUEUE', esc(d.current_queue_count !== undefined ? d.current_queue_count : (verified ? '0 assigned' : 'No assignments'))],
          ['ESCALATIONS', esc(d.open_escalations_count || '—')],
          ['LAST QUALITY REVIEW', esc(formatDate(d.updated_at))]
        ])
      );

      $profileContent.html(consultCard + perfDetailCard);
      return;
    }

    // Documents tab
    var docsHtml = credentials.length
      ? '<div class="profile-docs">' + credentials.map(function (c) {
        var latestRev = Array.isArray(c.revisions) && c.revisions.length ? c.revisions[0] : null;
        var revNum = latestRev ? latestRev.revision : c.current_revision;
        var docActions = '<button type="button" class="js-view-credential" data-credential-id="' + esc(c.id) + '" data-revision="' + esc(revNum) + '">View</button>';
        if (status === 'pending' && c.state === 'submitted') {
          docActions = '<div class="row-actions">' +
            docActions +
            '<button type="button" class="row-action js-review-credential" data-credential-id="' + esc(c.id) + '" data-decision="approved">Approve</button>' +
            '<button type="button" class="row-action js-review-credential" data-credential-id="' + esc(c.id) + '" data-decision="rejected">Reject</button>' +
          '</div>';
        }
        return '<div class="profile-doc">' +
          '<span data-icon="file"></span>' +
          '<div><strong>' + esc(c.document_type) + ' &bull; ' + esc(c.registration_number) + '</strong><small>' + esc(c.issuer) + ' &bull; Rev ' + esc(revNum) + ' &bull; ' + esc(c.state) + '</small></div>' +
          docActions +
        '</div>';
      }).join('') + '</div>'
      : '<p class="profile-note">No credential documents uploaded yet.</p>';

    var checkpointsCard = profileCard(
      'Verification checkpoints',
      'Evidence retained for accountable activation',
      detailCells([
        ['SOURCE VALIDATION', verified ? 'Completed' : 'In progress'],
        ['COUNCIL LOOKUP', verified ? 'Matched' : 'Pending'],
        ['IDENTITY MATCH', verified ? 'Completed' : 'Pending'],
        ['QUALIFICATION MATCH', approvedCount > 0 ? 'Completed' : 'Pending'],
        ['BANK VALIDATION', verified ? 'Completed' : 'Not started'],
        ['APPROVAL DECISION', verified ? 'Approved' : (status === 'rejected' ? 'Rejected' : 'Awaiting reviewer')]
      ])
    );

    var docStatusCard = profileCard(
      'Document status',
      'Credential completeness',
      '<div class="profile-metrics">' +
        '<div><small>REQUIRED</small><strong>' + esc(Math.max(credentials.length, 1)) + '</strong></div>' +
        '<div><small>RECEIVED</small><strong>' + esc(credentials.length) + '</strong></div>' +
        '<div><small>VERIFIED</small><strong>' + esc(approvedCount) + '</strong></div>' +
        '<div><small>EXPIRING</small><strong>' + esc(credentials.filter(function (c) { return c.expires_at && new Date(c.expires_at) < new Date(Date.now() + 30 * 86400000); }).length) + '</strong></div>' +
      '</div>'
    );

    var activationCard = profileCard(
      'Activation decision',
      'Current operational restriction',
      '<p class="profile-note">' + (verified
        ? 'All mandatory credentials are validated. The profile remains eligible for assignment subject to availability and regional service rules.'
        : 'Patient assignment, consultation access and clinical report submission remain disabled until the verification reviewer approves the complete credential package.') + '</p>'
    );

    $profileContent.html(
      '<div class="profile-grid">' +
        '<div class="profile-stack">' + profileCard('Credential documents', 'Source documents and validation status', docsHtml) + checkpointsCard + '</div>' +
        '<aside class="profile-stack">' + docStatusCard + activationCard + '</aside>' +
      '</div>'
    );
    hydrateIcons('#profileContent');
  }

  function reviewCredential(credentialId, decision) {
    if (state.reviewing) return;

    var payload = { decision: decision };
    if (decision === 'rejected') {
      var reason = window.prompt('Enter reason for rejecting this credential:');
      if (reason === null) return;
      reason = reason.trim();
      if (!reason) {
        if (window.showToast) {
          window.showToast('Reason required', 'Please provide a reason to reject this credential.');
        }
        return;
      }
      payload.reason = reason;
    }

    state.reviewing = true;
    $profileModal.find('.js-review-credential').prop('disabled', true);

    apiRequest('POST', 'admin/clinician-credentials/' + encodeURIComponent(credentialId) + '/review', payload)
      .done(function (res) {
        if (res && res.data && res.data.application) {
          state.activeProfile = res.data.application;
          renderProfileHeader();
          renderProfileTab();
        }
        if (window.showToast) {
          window.showToast('Credential review', 'Credential ' + decision + '.');
        }
        loadDoctors(state.page);
      })
      .fail(function (xhr) {
        if (window.showToast) {
          window.showToast('Review failed', getErrorMessage(xhr));
        }
      })
      .always(function () {
        state.reviewing = false;
        $profileModal.find('.js-review-credential').prop('disabled', false);
      });
  }

  // Document & history modals
  function revokeActiveBlob() {
    if (state.activeBlobUrl) {
      URL.revokeObjectURL(state.activeBlobUrl);
      state.activeBlobUrl = null;
    }
  }

  function openCredentialDocument(credentialId, revision) {
    var d = state.activeProfile;
    if (!d) return;

    var cred = (d.credentials || []).find(function (c) { return Number(c.id) === Number(credentialId); });
    var rev = cred && Array.isArray(cred.revisions)
      ? cred.revisions.find(function (r) { return Number(r.revision) === Number(revision); })
      : null;

    var title = cred ? (cred.document_type + ' • ' + cred.registration_number) : 'Credential document';
    var owner = d.public_name || (d.account && d.account.name) || 'Clinician';

    $recordEyebrow.text('CREDENTIAL DOCUMENT');
    $recordTitle.text(title);
    $recordSubtitle.text(owner + ' • Revision ' + revision);
    $recordContent.html('<p class="profile-note">Loading credential document...</p>');
    $recordModal.addClass('open').attr('aria-hidden', 'false');

    revokeActiveBlob();

    $.ajax({
      url: window.apiCallUrl + 'admin/clinician-credentials/' + encodeURIComponent(credentialId) + '/revisions/' + encodeURIComponent(revision) + '/document',
      method: 'GET',
      headers: { Authorization: 'Bearer ' + (window.apiToken || '') },
      xhrFields: { responseType: 'blob' }
    })
      .done(function (blob) {
        var docMeta = (rev && rev.document) ? rev.document : (rev || {});
        var mime = docMeta.mime_type || blob.type || 'application/octet-stream';
        var typedBlob = new Blob([blob], { type: mime });
        var blobUrl = URL.createObjectURL(typedBlob);
        state.activeBlobUrl = blobUrl;
        var fileName = docMeta.file_name || docMeta.original_name || ('credential-' + credentialId + '-rev-' + revision);

        var previewHtml = mime.indexOf('image/') === 0
          ? '<img src="' + esc(blobUrl) + '" alt="' + esc(fileName) + '" style="max-width:100%;border-radius:8px;border:1px solid var(--line);">'
          : mime === 'application/pdf'
            ? '<iframe src="' + esc(blobUrl) + '" title="' + esc(fileName) + '" style="width:100%;height:420px;border:1px solid var(--line);border-radius:8px;"></iframe>'
            : '<p class="profile-note">Preview unavailable for this file type. Use the download link below.</p>';

        $recordContent.html(
          '<div class="document-workspace">' +
            '<article class="profile-card">' +
              '<div class="profile-card-head"><div><h3>' + esc(fileName) + '</h3><p>Revision ' + esc(revision) + ' &bull; ' + esc(mime) + '</p></div><a class="primary-small" href="' + esc(blobUrl) + '" download="' + esc(fileName) + '">Download</a></div>' +
              previewHtml +
            '</article>' +
            '<aside class="document-aside">' +
              '<article><h4>Credential metadata</h4><p>Issuer: ' + esc(cred ? cred.issuer : '—') + '<br>Registration: ' + esc(cred ? cred.registration_number : '—') + '<br>State: ' + esc(cred ? cred.state : '—') + '</p></article>' +
              '<article><h4>Checksum (SHA-256)</h4><p style="word-break:break-all;">' + esc(rev ? rev.checksum : '—') + '</p></article>' +
            '</aside>' +
          '</div>'
        );
      })
      .fail(function (xhr) {
        $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function closeRecordModal() {
    revokeActiveBlob();
    $recordModal.removeClass('open assignment-modal').attr('aria-hidden', 'true');
  }

  function openHistoryModal(clinicianId) {
    state.activeHistory = null;
    state.activeHistoryEvents = [];
    state.activeHistoryTab = 'overview';

    $historyTabs.find('button').removeClass('active');
    $historyTabs.find('button[data-history-tab="overview"]').addClass('active');
    $historyType.text('CARDIOLOGIST');
    $historyTitle.text('Loading...');
    $historySubtitle.text('Complete credential provenance and verification accountability');
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading cardiologist history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    $.when(
      fetchClinicianDetail(clinicianId),
      apiRequest('GET', 'admin/audit-events', { resource_type: 'clinician_profile', resource_id: clinicianId })
    )
      .done(function (profile, auditResp) {
        state.activeHistory = profile;
        var aRes = auditResp && auditResp[0] ? auditResp[0] : {};
        state.activeHistoryEvents = Array.isArray(aRes.data) ? aRes.data : [];
        if (!state.activeHistory) {
          $historyContent.html('<p class="profile-note">Clinician application not available.</p>');
          return;
        }
        renderHistoryHeader();
        renderHistoryTab();
      })
      .fail(function (xhr) {
        $historyTitle.text('Unavailable');
        $historyContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function closeHistoryModal() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
    state.activeHistory = null;
    state.activeHistoryEvents = [];
  }

  function renderHistoryHeader() {
    var d = state.activeHistory;
    if (!d) return;

    var displayName = d.public_name || (d.account && d.account.name) || 'Clinician';
    var drCode = 'DR-' + String(d.clinician_id).padStart(5, '0');
    var status = String(d.verification_status || 'unverified');
    var statusLabel = status.charAt(0).toUpperCase() + status.slice(1);

    $historyType.text('CARDIOLOGIST • ' + drCode);
    $historyTitle.text(displayName);
    $historySubtitle.text('Complete credential provenance and verification accountability • Current status: ' + statusLabel);

    $historySummary.html(
      '<div><small>STATUS</small>' + statusPill(status) + '</div>' +
      '<div><small>CREDENTIALS</small><strong>' + esc((d.credentials || []).length) + '</strong></div>' +
      '<div><small>SUBMITTED</small><strong>' + esc(formatDate(d.created_at)) + '</strong></div>' +
      '<div><small>UPDATED</small><strong>' + esc(formatDate(d.updated_at)) + '</strong></div>' +
      '<div><small>REGION</small><strong>' + esc((d.region && d.region.name) || '—') + '</strong></div>'
    );
  }

  function renderHistoryTab() {
    var d = state.activeHistory;
    if (!d) return;

    var drCode = 'DR-' + String(d.clinician_id).padStart(5, '0');
    var regionName = d.region && d.region.name ? d.region.name : '—';
    var credentials = Array.isArray(d.credentials) ? d.credentials : [];

    if (state.activeHistoryTab === 'overview') {
      var recordCard = profileCard(
        'Current record',
        'Authoritative application values',
        detailCells([
          ['CLINICIAN ID', esc(drCode)],
          ['TITLE', esc(d.professional_title || '—')],
          ['EMAIL', esc((d.account && d.account.email) || '—')],
          ['REGION', esc(regionName)],
          ['VERIFICATION', esc(d.verification_status || 'unverified')],
          ['CREDENTIALS', esc(credentials.length)],
          ['CREATED', esc(formatDate(d.created_at))],
          ['UPDATED', esc(formatDate(d.updated_at))]
        ])
      );
      var provenanceCard = profileCard(
        'Provenance statement',
        'Credential review trail',
        '<p class="profile-note">Application created on ' + esc(formatDate(d.created_at)) + ' with ' + esc(credentials.length) + ' credential(s) on file.</p>'
      );
      $historyContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + recordCard + '</div>' +
          '<aside class="profile-stack">' + provenanceCard + '</aside>' +
        '</div>'
      );
      return;
    }

    var events = state.activeHistoryEvents || [];
    var decisionRows = [];
    credentials.forEach(function (c) {
      (c.review_decisions || []).forEach(function (rd) {
        decisionRows.push(
          '<tr><td><strong>' + esc(c.document_type) + '</strong></td><td>' + statusPill(rd.decision) + '</td><td>' + esc(rd.reason || '—') + '</td><td>' + esc(formatDate(rd.reviewed_at)) + '</td></tr>'
        );
      });
    });

    if (state.activeHistoryTab === 'timeline') {
      var evRows = events.map(function (ev) {
        return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc(ev.resource_type + ' #' + ev.resource_id) + '</td><td>' + esc(ev.actor_name || ev.actor_id || 'System') + '</td><td>' + esc(formatDate(ev.created_at)) + '</td></tr>';
      }).join('');
      $historyContent.html(
        profileCard(
          'Credential review timeline',
          'Recorded credential review decisions',
          profileTable(['Credential', 'Decision', 'Reason', 'Reviewed at'], decisionRows.join(''), 'No credential review decisions recorded yet.')
        ) +
        profileCard(
          'Audit events',
          'Application and profile activity',
          profileTable(['Action', 'Resource', 'Actor', 'Date'], evRows, 'No audit events recorded yet.')
        )
      );
      return;
    }

    if (state.activeHistoryTab === 'related') {
      var facRows = (d.facilities || []).map(function (f) {
        return '<tr><td><strong>' + esc(f.name) + '</strong></td><td>' + esc(formatDate(f.starts_at)) + '</td><td>' + esc(formatDate(f.ends_at)) + '</td></tr>';
      }).join('');
      $historyContent.html(
        profileCard(
          'Facility affiliations',
          'Connected care facilities',
          profileTable(['Facility', 'Starts at', 'Ends at'], facRows, 'No facility affiliations recorded yet.')
        )
      );
      return;
    }

    var tabRows = events.map(function (ev) {
      return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc(ev.purpose || '—') + '</td><td>' + esc(formatDate(ev.created_at)) + '</td></tr>';
    }).join('');
    $historyContent.html(
      profileCard(
        'Audit trail',
        'Recorded activity and disclosures',
        profileTable(['Action', 'Context', 'Date'], tabRows, 'No audit events recorded yet.')
      )
    );
  }

  // Events
  function bindEvents() {
    $doctorSearch.on('input', function () {
      state.search = $(this).val() || '';
      renderTable();
    });

    $doctorFilter.on('change', function () {
      state.status = $(this).val() || 'all';
      loadDoctors(1);
    });

    $prevBtn.on('click', function () {
      if (state.paginator.current_page > 1) {
        loadDoctors(state.paginator.current_page - 1);
      }
    });

    $nextBtn.on('click', function () {
      if (state.paginator.current_page < state.paginator.last_page) {
        loadDoctors(state.paginator.current_page + 1);
      }
    });

    $('#addDoctorBtn').on('click', function () {
      if (window.showToast) {
        window.showToast('Cardiologist onboarding', 'Clinicians register and submit credentials via the clinician application flow.');
      }
    });

    $('#exportDoctorsBtn').on('click', function () {
      var rows = getFilteredRows();
      if (!rows.length) {
        if (window.showToast) {
          window.showToast('Export', 'No cardiologist rows to export.');
        }
        return;
      }
      var csv = ['ID,Name,Title,Email,Status,Created'].concat(rows.map(function (d) {
        return [d.user_id, d.public_name || d.name || '', d.professional_title || '', d.email || '', d.verification_status || '', d.created_at || '']
          .map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; })
          .join(',');
      })).join('\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'cardiologists-' + state.status + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    $doctorRows.on('click', '.js-view-doctor', function () {
      openProfileModal($(this).data('id'), 'overview');
    });

    $doctorRows.on('click', '.js-verify-doctor', function () {
      openProfileModal($(this).data('id'), 'documents');
    });

    $doctorRows.on('click', '.js-doctor-history', function () {
      openHistoryModal($(this).data('id'));
    });

    $profileTabs.on('click', 'button', function () {
      $profileTabs.find('button').removeClass('active');
      $(this).addClass('active');
      state.activeProfileTab = $(this).data('profile-tab');
      renderProfileTab();
    });

    $profileModal.on('click', '.js-review-credential', function () {
      reviewCredential($(this).data('credential-id'), $(this).data('decision'));
    });

    $profileVerifyActions.on('click', '.js-edit-clinician-assignments', openClinicianAssignments);
    $('#recordActions').on('click', '#saveClinicianAssignments', saveClinicianAssignments);
    $recordContent.on('input', '[data-assignment-search]', function () {
      var key = $(this).data('assignment-search');
      var query = String($(this).val() || '').trim().toLowerCase();
      $('#recordContent [data-assignment-list="' + key + '"] [data-assignment-option]').each(function () {
        $(this).toggle(!query || String($(this).data('search') || '').indexOf(query) !== -1);
      });
    });

    $profileContent.on('click', '.js-view-credential', function () {
      openCredentialDocument($(this).data('credential-id'), $(this).data('revision'));
    });

    $('#closeRecord, #recordCloseButton').on('click', closeRecordModal);
    $recordModal.on('click', function (e) {
      if (e.target === this) closeRecordModal();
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

    $('#closeProfile, #profileCloseButton').on('click', closeProfileModal);
    $profileModal.on('click', function (e) {
      if (e.target === this) closeProfileModal();
    });

    $(document).on('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if ($recordModal.hasClass('open')) closeRecordModal();
      else if ($historyModal.hasClass('open')) closeHistoryModal();
      else if ($profileModal.hasClass('open')) closeProfileModal();
    });
  }

  // Init
  function init() {
    if (!$page.length) return;
    var crumb = document.querySelector('#crumb');
    if (crumb) crumb.textContent = 'Cardiologist management';
    if ($.fn.select2 && $doctorFilter.length) {
      $doctorFilter.select2({ width: '190px' });
    }
    bindEvents();
    loadDoctors(1);
  }

  init();
});
