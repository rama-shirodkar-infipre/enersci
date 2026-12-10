jQuery(function ($) {
  'use strict';

  // Elements
  var $page = $('#page-patients');
  var $patientRows = $('#patientRows');
  var $patientSearch = $('#patientSearch');
  var $identityStatusFilter = $('#identityStatusFilter');
  var $regionFilter = $('#regionFilter');
  var $listError = $('#patientListError');
  var $pageInfo = $('#patientPageInfo');
  var $pageIndicator = $('#patientPageIndicator');
  var $prevBtn = $('#patientPrevBtn');
  var $nextBtn = $('#patientNextBtn');
  var $backdrop = $('#backdrop');

  var $actionModal = $('#actionModal');
  var $modalEyebrow = $('#modalEyebrow');
  var $modalTitle = $('#modalTitle');
  var $modalBody = $('#modalBody');
  var $modalSubmit = $('#modalSubmit');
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
    perPage: 20,
    paginator: { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 },
    rows: [],
    search: '',
    identityStatus: '',
    regionId: '',
    saving: false,
    verifying: false,
    activeProfile: null,
    activeProfileBundle: null,
    activeProfileTab: 'overview',
    activeHistory: null,
    activeHistoryEvents: [],
    activeHistoryTab: 'overview',
    lookupCache: {},
    searchTimer: null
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
    if (!parts.length) return 'PT';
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

  function identityPill(status) {
    var val = String(status || 'unverified').toLowerCase();
    if (val === 'verified') return '<span class="pill green-pill">Verified</span>';
    if (val === 'rejected') return '<span class="pill red-pill">Rejected</span>';
    return '<span class="pill amber-pill">Unverified</span>';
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

  function initSelect2($el, options) {
    if (!$.fn.select2 || !$el.length) return;
    if ($el.hasClass('select2-hidden-accessible')) {
      $el.select2('destroy');
    }
    $el.select2(options || {});
  }

  function destroyModalSelect2() {
    if (!$.fn.select2) return;
    $modalBody.find('select.select2-hidden-accessible').each(function () {
      $(this).select2('destroy');
    });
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
    var colCount = headers.length;
    var bodyHtml = rowsHtml || ('<tr><td colspan="' + colCount + '">' + esc(emptyText) + '</td></tr>');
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

  function fetchLookup(path) {
    if (Array.isArray(state.lookupCache[path])) {
      return $.Deferred().resolve(state.lookupCache[path]).promise();
    }
    var deferred = $.Deferred();
    apiRequest('GET', path)
      .done(function (res) {
        var rows = Array.isArray(res && res.data) ? res.data : [];
        state.lookupCache[path] = rows;
        deferred.resolve(rows);
      })
      .fail(function () {
        deferred.reject();
      });
    return deferred.promise();
  }

  function loadPatients(page) {
    state.page = page || 1;
    $listError.removeClass('show').text('');
    $patientRows.html('<tr><td colspan="7">Loading patients...</td></tr>');

    var params = { page: state.page, per_page: state.perPage };
    if (state.search.trim()) params.search = state.search.trim();
    if (state.identityStatus) params.identity_status = state.identityStatus;
    if (state.regionId) params.region_id = state.regionId;

    apiRequest('GET', 'admin/patients', params)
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
        var msg = getErrorMessage(xhr);
        $listError.text(msg).addClass('show');
        $patientRows.html('<tr><td colspan="7">' + esc(msg) + '</td></tr>');
      });
  }

  function loadRegionFilter() {
    fetchLookup('masters/regions')
      .done(function (regions) {
        var html = '<option value="">All regions</option>' + regions.map(function (r) {
          return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>';
        }).join('');
        $regionFilter.html(html);
        initSelect2($regionFilter, { width: '170px' });
      });
  }

  // Render list
  function renderSummary() {
    var verified = 0;
    var unverified = 0;
    var rejected = 0;

    state.rows.forEach(function (p) {
      var status = String(p.identity_status || 'unverified').toLowerCase();
      if (status === 'verified') verified += 1;
      else if (status === 'rejected') rejected += 1;
      else unverified += 1;
    });

    $('#totalPatientsCount').text(state.paginator.total);
    $('#verifiedPatientsCount').text(verified);
    $('#unverifiedPatientsCount').text(unverified);
    $('#rejectedPatientsCount').text(rejected);
  }

  function renderTable() {
    if (!state.rows.length) {
      $patientRows.html('<tr><td colspan="7">No patients found.</td></tr>');
      return;
    }

    var html = state.rows.map(function (p) {
      var contact = p.phone || p.email || '—';
      var regionName = p.region && p.region.name ? p.region.name : '—';
      var acctStatus = String(p.account_status || 'active');
      var acctLabel = acctStatus.charAt(0).toUpperCase() + acctStatus.slice(1);
      var isInactive = acctStatus.toLowerCase() !== 'active';

      return '<tr>' +
        '<td><div class="person-cell">' +
          '<span class="avatar">' + esc(initials(p.name)) + '</span>' +
          '<div><strong>' + esc(p.name) + '</strong><small>' + esc(contact) + '</small></div>' +
        '</div></td>' +
        '<td>PT-' + esc(String(p.id).padStart(6, '0')) + '</td>' +
        '<td>' + esc(regionName) + '</td>' +
        '<td>' + esc(formatDate(p.registered_at)) + '</td>' +
        '<td>' + identityPill(p.identity_status) + '</td>' +
        '<td><span class="status-dot ' + (isInactive ? 'inactive' : '') + '"></span>' + esc(acctLabel) + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="row-action js-view-patient" type="button" data-id="' + esc(p.id) + '">Profile</button>' +
          '<button class="history-btn js-patient-history" type="button" data-id="' + esc(p.id) + '">History</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    $patientRows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' patients'
      : 'Showing <strong>0</strong> of 0 patients';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  // Add patient modal
  function openAddModal() {
    destroyModalSelect2();
    $modalEyebrow.text('PATIENT ONBOARDING');
    $modalTitle.text('Register a patient');
    $modalSubmit.text('Register patient').prop('disabled', false);

    $modalForm.attr('autocomplete', 'off');
    $modalBody.html(
      '<div class="login-error" id="patientModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label>Full name *<input type="text" id="ptName" name="patient_name" placeholder="e.g. Amina Said" autocomplete="off" required></label>' +
        '<label>Email<input type="email" id="ptEmail" name="patient_email" placeholder="amina@example.com" autocomplete="off"></label>' +
        '<label>Mobile number (E.164)<input type="tel" id="ptPhone" name="patient_phone" placeholder="+255754218906" autocomplete="off"></label>' +
        '<label>Date of birth<input type="date" id="ptBirthDate" name="birth_date"></label>' +
        '<label>Gender<select id="ptGender" name="gender"><option value="">Select gender</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></label>' +
        '<label>Blood group<select id="ptBloodGroup" name="blood_group"><option value="">Select blood group</option><option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option></select></label>' +
        '<label>Region<select id="ptRegion" name="region_id"><option value="">Loading regions...</option></select></label>' +
        '<label>District<select id="ptDistrict" name="district_id" disabled><option value="">Select a region first</option></select></label>' +
        '<label class="span-2">Preferred locale<select id="ptLocale" name="preferred_locale_id"><option value="">Loading locales...</option></select></label>' +
        '<label class="span-2">Address<textarea id="ptAddress" name="address" rows="2" placeholder="Street, ward or city"></textarea></label>' +
        '<label>Password (min 12 chars) *<input type="password" id="ptPassword" name="new_password" placeholder="Minimum 12 characters" autocomplete="new-password" required></label>' +
        '<label>Confirm password *<input type="password" id="ptPasswordConfirm" name="new_password_confirmation" placeholder="Re-enter password" autocomplete="new-password" required></label>' +
      '</div>' +
      '<p class="demo-disclaimer"><strong>Note:</strong> Provide at least an email or mobile number. Newly created patients start with <strong>Unverified</strong> identity status.</p>'
    );

    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    populateAddModalDropdowns();
  }

  function populateAddModalDropdowns() {
    var modalOpts = { width: '100%', dropdownParent: $actionModal };

    initSelect2($('#ptGender'), $.extend({ placeholder: 'Select gender' }, modalOpts));
    initSelect2($('#ptBloodGroup'), $.extend({ placeholder: 'Select blood group' }, modalOpts));
    initSelect2($('#ptRegion'), $.extend({ placeholder: 'Select region' }, modalOpts));
    initSelect2($('#ptDistrict'), $.extend({ placeholder: 'Select a region first' }, modalOpts));
    initSelect2($('#ptLocale'), $.extend({ placeholder: 'Select locale' }, modalOpts));

    fetchLookup('masters/regions')
      .done(function (regions) {
        var opts = '<option value="">Select region</option>' + regions.map(function (r) {
          return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>';
        }).join('');
        $('#ptRegion').html(opts);
        initSelect2($('#ptGender'), $.extend({ placeholder: 'Select gender' }, modalOpts));
    initSelect2($('#ptBloodGroup'), $.extend({ placeholder: 'Select blood group' }, modalOpts));
    initSelect2($('#ptRegion'), $.extend({ placeholder: 'Select region' }, modalOpts));
      })
      .fail(function () {
        $('#ptRegion').html('<option value="">Unavailable</option>');
      });

    fetchLookup('masters/locales')
      .done(function (locales) {
        var opts = '<option value="">Select locale</option>' + locales.map(function (l) {
          return '<option value="' + esc(l.id) + '">' + esc(l.name) + ' (' + esc(l.code) + ')</option>';
        }).join('');
        $('#ptLocale').html(opts);
        initSelect2($('#ptLocale'), $.extend({ placeholder: 'Select locale' }, modalOpts));
      })
      .fail(function () {
        $('#ptLocale').html('<option value="">Unavailable</option>');
      });
  }

  function loadDistrictsForRegion(regionId) {
    var $district = $('#ptDistrict');
    var modalOpts = { width: '100%', dropdownParent: $actionModal };

    if (!regionId) {
      $district.html('<option value="">Select a region first</option>').prop('disabled', true);
      initSelect2($district, $.extend({ placeholder: 'Select a region first' }, modalOpts));
      return;
    }

    $district.html('<option value="">Loading districts...</option>').prop('disabled', true);
    initSelect2($district, $.extend({ placeholder: 'Loading districts...' }, modalOpts));

    fetchLookup('masters/districts?region_id=' + encodeURIComponent(regionId))
      .done(function (districts) {
        if (!districts.length) {
          $district.html('<option value="">No districts in this region</option>').prop('disabled', true);
          initSelect2($district, $.extend({ placeholder: 'No districts' }, modalOpts));
          return;
        }
        var opts = '<option value="">Select district</option>' + districts.map(function (d) {
          return '<option value="' + esc(d.id) + '">' + esc(d.name) + '</option>';
        }).join('');
        $district.html(opts).prop('disabled', false);
        initSelect2($district, $.extend({ placeholder: 'Select district' }, modalOpts));
      })
      .fail(function () {
        $district.html('<option value="">Unavailable</option>').prop('disabled', true);
      });
  }

  function closeAddModal() {
    destroyModalSelect2();
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open')) {
      $backdrop.removeClass('show');
    }
    state.saving = false;
    $modalSubmit.prop('disabled', false).text('Register patient');
  }

  function submitAddPatient() {
    if (state.saving) return;

    var name = $.trim($('#ptName').val());
    var email = $.trim($('#ptEmail').val());
    var phone = $.trim($('#ptPhone').val());
    var password = $('#ptPassword').val() || '';
    var passwordConfirm = $('#ptPasswordConfirm').val() || '';
    var birthDate = $.trim($('#ptBirthDate').val());
    var gender = $.trim($('#ptGender').val());
    var bloodGroup = $.trim($('#ptBloodGroup').val());
    var regionId = $('#ptRegion').val();
    var districtId = $('#ptDistrict').val();
    var localeId = $('#ptLocale').val();
    var address = $.trim($('#ptAddress').val());

    var $err = $('#patientModalError');
    $err.removeClass('show').text('');

    if (!name || (!email && !phone) || !password || !passwordConfirm) {
      $err.text('Name, password, and at least an email or mobile number are required.').addClass('show');
      return;
    }
    if (password.length < 12) {
      $err.text('Password must be at least 12 characters.').addClass('show');
      return;
    }
    if (password !== passwordConfirm) {
      $err.text('Password confirmation does not match.').addClass('show');
      return;
    }

    var payload = {
      name: name,
      password: password,
      password_confirmation: passwordConfirm
    };
    if (email) payload.email = email;
    if (phone) payload.phone = phone;
    if (birthDate) payload.birth_date = birthDate;
    if (gender) payload.gender = gender;
    if (bloodGroup) payload.blood_group = bloodGroup;
    if (regionId) payload.region_id = Number(regionId);
    if (districtId) payload.district_id = Number(districtId);
    if (localeId) payload.preferred_locale_id = Number(localeId);
    if (address) payload.address = address;

    state.saving = true;
    $modalSubmit.prop('disabled', true).text('Registering...');

    apiRequest('POST', 'admin/patients', payload)
      .done(function (res) {
        closeAddModal();
        if (window.showToast) {
          window.showToast('Patient management', (res && res.message) || 'Patient registered.');
        }
        loadPatients(1);
      })
      .fail(function (xhr) {
        $err.text(getErrorMessage(xhr)).addClass('show');
      })
      .always(function () {
        state.saving = false;
        $modalSubmit.prop('disabled', false).text('Register patient');
      });
  }

  // Profile modal
  function formatMoney(payments) {
    if (!Array.isArray(payments) || !payments.length) return 'TZS 0';
    var p = payments[0];
    var code = (p.currency && p.currency.code) || 'TZS';
    var unit = (p.currency && Number(p.currency.minor_unit)) || 0;
    var amount = Number(p.total_minor || 0) / Math.pow(10, unit);
    return code + ' ' + amount.toLocaleString();
  }

  function statusPill(status) {
    var val = String(status || '').toLowerCase();
    if (['verified', 'approved', 'completed', 'report_released', 'available', 'active', 'released', 'signed'].indexOf(val) !== -1) {
      return '<span class="pill green-pill">' + esc(val.replace(/_/g, ' ')) + '</span>';
    }
    if (['rejected', 'cancelled', 'declined', 'failed', 'expired'].indexOf(val) !== -1) {
      return '<span class="pill red-pill">' + esc(val.replace(/_/g, ' ')) + '</span>';
    }
    return '<span class="pill amber-pill">' + esc((val || 'pending').replace(/_/g, ' ')) + '</span>';
  }

  function openProfileModal(patientId) {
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
    $('body').removeClass('no-scroll');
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

    var actionsHtml = '';
    if (idStatus !== 'verified') {
      actionsHtml += '<button type="button" class="primary-small js-verify-patient" data-status="verified">Verify identity</button>';
    }
    if (idStatus !== 'rejected') {
      actionsHtml += '<button type="button" class="secondary-btn js-verify-patient" data-status="rejected">Reject identity</button>';
    }
    $profileVerifyActions.html(actionsHtml);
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
    var medicalItems = (bundle.clinical_context && Array.isArray(bundle.clinical_context.medical_items))
      ? bundle.clinical_context.medical_items
      : [];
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
    }).map(function (m) {
      return m.label + (m.dose ? ' (' + m.dose + ')' : '');
    });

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

      var ecgCard = profileCard('Latest ECG', 'Most recent connected recording', ecgBody);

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

      var clinicalContextBody = medicalItems.length
        ? '<div class="profile-tags">' + medicalItems.map(function (m) {
          return '<span class="profile-tag">' + esc(m.label) + '</span>';
        }).join('') + '</div>' +
        (medications.length
          ? '<p class="profile-note" style="margin-top:12px"><strong>Current medication:</strong> ' + esc(medications.join(', ')) + '.</p>'
          : '')
        : '<p class="profile-note">No clinical conditions or medications recorded yet.</p>';

      var clinicalContextCard = profileCard(
        'Active clinical context',
        'Information visible to authorised care teams',
        clinicalContextBody
      );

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
          '<div class="profile-stack">' + infoCard + ecgCard + '</div>' +
          '<aside class="profile-stack">' + summaryCard + clinicalContextCard + assignmentCard + '</aside>' +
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

      var contactsRows = contacts.map(function (c) {
        return '<tr><td><strong>' + esc(c.name) + '</strong></td><td>' + esc(c.relationship) + '</td><td>' + esc(c.phone) + '</td><td><span class="pill blue-pill">' + esc(c.visibility || 'restricted') + '</span></td></tr>';
      }).join('');

      var contactsCard = profileCard(
        'Emergency contacts',
        'Authorised emergency contacts on file',
        profileTable(['Name', 'Relationship', 'Phone', 'Visibility'], contactsRows, 'No emergency contacts recorded yet.')
      );

      var upcomingList = consultations.filter(function (c) {
        return ['completed', 'report_released', 'cancelled', 'declined'].indexOf(String(c.state || '').toLowerCase()) === -1;
      });
      var planBody = upcomingList.length
        ? '<div class="profile-list">' + upcomingList.slice(0, 3).map(function (c) {
          return '<div><span class="metric-icon coral" data-icon="video"></span><p><strong>' + esc(c.reason || 'Consultation') + '</strong><small>' + esc((c.clinician && c.clinician.name) || 'Unassigned') + ' &bull; ' + esc((c.service_mode && c.service_mode.name) || 'Remote') + '</small></p>' + statusPill(c.state) + '</div>';
        }).join('') + '</div>'
        : '<p class="profile-note">No active follow-up plan yet.</p>';

      var planCard = profileCard('Consultation and follow-up plan', 'Active care plan and next actions', planBody);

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
          '<div class="profile-stack">' + clinicalInfoCard + contactsCard + planCard + '</div>' +
          '<aside class="profile-stack">' + commCard + privacyCard + '</aside>' +
        '</div>'
      );
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'activity') {
      var ecgRows = ecgRecordings.map(function (r) {
        var dev = (r.device && r.device.serial_number) || r.capture_source || '—';
        var leadInfo = (r.lead_configuration || '—') + (r.sampling_rate ? ' • ' + r.sampling_rate + ' Hz' : '');
        return '<tr><td><strong>ECG-' + esc(r.id) + '</strong></td><td>' + esc(formatDate(r.recorded_at)) + '</td><td>' + esc(dev) + '</td><td>' + esc(leadInfo) + '</td><td>' + statusPill(r.signal_quality || r.state) + '</td></tr>';
      }).join('');

      var consultRows = consultations.map(function (c) {
        return '<tr><td><strong>CON-' + esc(c.id) + '</strong></td><td>' + esc(formatDate(c.starts_at || c.requested_at)) + '</td><td>' + esc((c.clinician && c.clinician.name) || 'Unassigned') + '</td><td>' + esc((c.service_mode && c.service_mode.name) || c.reason || '—') + '</td><td>' + statusPill(c.state) + '</td></tr>';
      }).join('');

      var ecgHistoryCard = profileCard(
        'ECG recording history',
        'Connected recordings and review outcome',
        profileTable(['ECG ID', 'Recorded', 'Device', 'Lead / Rate', 'Status'], ecgRows, 'No ECG recordings recorded yet.')
      );
      var consultHistoryCard = profileCard(
        'Consultation history',
        'Requests, assigned clinicians and completion',
        profileTable(['Consultation', 'Date', 'Cardiologist', 'Type', 'Status'], consultRows, 'No consultations recorded yet.')
      );
      $profileContent.html(ecgHistoryCard + consultHistoryCard);
      return;
    }

    var reportItems = consultations.filter(function (c) { return c.report && c.report.content; });
    var docItems = consents.map(function (c) {
      var stateLabel = c.withdrawn_at ? 'Withdrawn ' + formatDate(c.withdrawn_at) : 'Accepted ' + formatDate(c.accepted_at);
      return '<div class="profile-doc">' +
        '<span data-icon="file"></span>' +
        '<div><strong>' + esc(c.type_code) + '</strong><small>v' + esc(c.version) + ' &bull; ' + esc(stateLabel) + '</small></div>' +
        '<button type="button" class="js-view-policy" data-policy-key="' + esc(c.type_code) + '" data-accepted="' + esc(stateLabel) + '">View</button>' +
      '</div>';
    });

    reportItems.forEach(function (c) {
      docItems.push(
        '<div class="profile-doc">' +
          '<span data-icon="file"></span>' +
          '<div><strong>Clinical report &bull; CON-' + esc(c.id) + '</strong><small>v' + esc(c.report.version || 1) + ' &bull; ' + esc(c.report.state) + '</small></div>' +
          '<button type="button" class="js-view-report" data-consultation-id="' + esc(c.id) + '">View</button>' +
        '</div>'
      );
    });

    var docsHtml = docItems.length
      ? '<div class="profile-docs">' + docItems.join('') + '</div>'
      : '<p class="profile-note">No policy or clinical documents recorded yet.</p>';

    var latestVersion = consents.length ? (consents[0].type_code + ' v' + consents[0].version) : '—';
    var governanceCard = profileCard(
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

    var deviceBody = devices.length
      ? '<div class="profile-list">' + devices.map(function (d) {
        return '<div><span class="metric-icon blue" data-icon="device"></span><p><strong>' + esc(d.device.serial_number) + '</strong><small>' + esc(d.device.vendor.name + ' ' + d.device.model.name) + ' &bull; ' + esc(formatDate(d.assignment.assigned_from)) + '</small></p>' + statusPill(d.assignment.status) + '</div>';
      }).join('') + '</div>'
      : '<p class="profile-note">No assigned devices recorded.</p>';

    var deviceCard = profileCard('Assigned device records', 'Device evidence linked to this patient', deviceBody);

    var requestsBody = dataRequests.length
      ? '<div class="profile-list">' + dataRequests.map(function (r) {
        return '<div><span class="metric-icon violet" data-icon="download"></span><p><strong>' + esc((r.request_type && r.request_type.name) || 'Data request') + '</strong><small>' + esc(formatDate(r.created_at)) + '</small></p>' + statusPill(r.state) + '</div>';
      }).join('') + '</div>'
      : '<p class="profile-note">No data rights requests.</p>';

    var requestsCard = profileCard('Data requests', 'Patient rights and operational handling', requestsBody);

    $profileContent.html(
      '<div class="profile-grid">' +
        '<div class="profile-stack">' + profileCard('Patient documents', 'Consent, identity and clinical files', docsHtml) + governanceCard + '</div>' +
        '<aside class="profile-stack">' + deviceCard + requestsCard + '</aside>' +
      '</div>'
    );
    hydrateIcons('#profileContent');
  }

  function verifyPatientIdentity(status) {
    var p = state.activeProfile;
    if (!p || state.verifying) return;

    var payload = { status: status };
    if (status === 'rejected') {
      var reason = window.prompt('Enter reason for rejecting identity:');
      if (reason === null) return;
      reason = reason.trim();
      if (!reason) {
        if (window.showToast) {
          window.showToast('Reason required', 'Please provide a reason to reject identity.');
        }
        return;
      }
      payload.reason = reason;
    }

    state.verifying = true;
    $profileVerifyActions.find('button').prop('disabled', true);

    apiRequest('POST', 'admin/patients/' + encodeURIComponent(p.id) + '/verify', payload)
      .done(function (res) {
        state.activeProfile = (res && res.data) ? res.data : state.activeProfile;
        renderProfileHeader();
        renderProfileTab();
        if (window.showToast) {
          window.showToast('Patient identity', (res && res.message) || 'Identity status updated.');
        }
        loadPatients(state.page);
      })
      .fail(function (xhr) {
        if (window.showToast) {
          window.showToast('Verification failed', getErrorMessage(xhr));
        }
      })
      .always(function () {
        state.verifying = false;
        $profileVerifyActions.find('button').prop('disabled', false);
      });
  }

  // Document & history modals
  function openDocumentModal(policyKey, acceptedLabel) {
    var p = state.activeProfile;
    var ownerName = p ? p.name : 'ENERSCI patient';
    $recordEyebrow.text('CONTROLLED DOCUMENT');
    $recordTitle.text(policyKey);
    $recordSubtitle.text(ownerName + ' • ' + (acceptedLabel || 'Published policy'));
    $recordContent.html('<p class="profile-note">Loading document...</p>');
    $recordModal.addClass('open').attr('aria-hidden', 'false');

    apiRequest('GET', 'policies/' + encodeURIComponent(policyKey))
      .done(function (res) {
        var doc = (res && res.data) ? res.data : null;
        if (!doc) {
          $recordContent.html('<p class="profile-note">Published policy details were not returned.</p>');
          return;
        }
        $recordTitle.text(doc.type_name || policyKey);
        $recordContent.html(
          '<div class="document-workspace">' +
            '<article class="profile-card">' +
              '<div class="profile-card-head"><div><h3>' + esc(doc.type_name || policyKey) + '</h3><p>Version ' + esc(doc.version || '1.0') + ' &bull; Locale ' + esc(doc.locale_code || '—') + '</p></div></div>' +
              '<div class="profile-note" style="white-space:pre-wrap;">' + esc(doc.content || 'No content available.') + '</div>' +
            '</article>' +
            '<aside class="document-aside">' +
              '<article><h4>Document metadata</h4><p>Code: ' + esc(doc.type_code || policyKey) + '<br>Published: ' + esc(formatDate(doc.published_at)) + '<br>Status: ' + esc(acceptedLabel || 'Published') + '</p></article>' +
              '<article><h4>Integrity digest</h4><p style="word-break:break-all;">' + esc(doc.content_digest || '—') + '</p></article>' +
            '</aside>' +
          '</div>'
        );
        hydrateIcons('#recordContent');
      })
      .fail(function (xhr) {
        $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
      });
  }

  function openReportModal(consultationId) {
    var bundle = state.activeProfileBundle || {};
    var consultations = Array.isArray(bundle.consultations) ? bundle.consultations : [];
    var c = consultations.find(function (item) { return Number(item.id) === Number(consultationId); });
    if (!c || !c.report) return;

    var p = state.activeProfile;
    $recordEyebrow.text('CLINICAL REPORT');
    $recordTitle.text('CON-' + c.id);
    $recordSubtitle.text((p ? p.name : 'Patient') + ' • ' + c.report.state);
    $recordContent.html(
      '<div class="document-workspace">' +
        '<article class="profile-card">' +
          '<div class="profile-card-head"><div><h3>Clinical interpretation</h3><p>Version ' + esc(c.report.version || 1) + ' &bull; ' + esc((c.clinician && c.clinician.name) || 'Clinician') + '</p></div></div>' +
          '<div class="profile-note" style="white-space:pre-wrap;">' + esc(c.report.content || 'No report content.') + '</div>' +
        '</article>' +
        '<aside class="document-aside">' +
          '<article><h4>Report metadata</h4><p>State: ' + esc(c.report.state) + '<br>Signed: ' + esc(formatDate(c.report.signed_at)) + '<br>Released: ' + esc(formatDate(c.report.released_at)) + '</p></article>' +
        '</aside>' +
      '</div>'
    );
    $recordModal.addClass('open').attr('aria-hidden', 'false');
  }

  function closeRecordModal() {
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
  }

  function openHistoryModal(patientId) {
    state.activeHistory = null;
    state.activeHistoryEvents = [];
    state.activeHistoryTab = 'overview';

    $historyTabs.find('button').removeClass('active');
    $historyTabs.find('button[data-history-tab="overview"]').addClass('active');
    $historyType.text('PATIENT');
    $historyTitle.text('Loading...');
    $historySubtitle.text('Complete record provenance, activity and access accountability');
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading patient history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    $.when(
      apiRequest('GET', 'admin/patients/' + encodeURIComponent(patientId)),
      apiRequest('GET', 'admin/patients/' + encodeURIComponent(patientId) + '/history', { per_page: 50 })
    )
      .done(function (patientResp, historyResp) {
        var pRes = patientResp && patientResp[0] ? patientResp[0] : {};
        var hRes = historyResp && historyResp[0] ? historyResp[0] : {};
        state.activeHistory = pRes.data || null;
        state.activeHistoryEvents = Array.isArray(hRes.data) ? hRes.data : [];
        if (!state.activeHistory) {
          $historyContent.html('<p class="profile-note">Patient record not available.</p>');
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
    var p = state.activeHistory;
    if (!p) return;

    var ptCode = 'PT-' + String(p.id).padStart(6, '0');
    var acctStatus = String(p.account_status || 'active');
    var acctLabel = acctStatus.charAt(0).toUpperCase() + acctStatus.slice(1);
    var idStatus = String(p.identity_status || 'unverified');
    var idLabel = idStatus.charAt(0).toUpperCase() + idStatus.slice(1);

    $historyType.text('PATIENT • ' + ptCode);
    $historyTitle.text(p.name);
    $historySubtitle.text('Complete record provenance, activity and access accountability • Current status: ' + acctLabel);

    $historySummary.html(
      '<div><small>RECORD STATUS</small><span class="pill ' + (acctStatus === 'active' ? 'green-pill' : 'red-pill') + '">' + esc(acctLabel) + '</span></div>' +
      '<div><small>AUDIT EVENTS</small><strong>' + esc(state.activeHistoryEvents.length) + '</strong></div>' +
      '<div><small>REGISTERED</small><strong>' + esc(formatDate(p.registered_at)) + '</strong></div>' +
      '<div><small>PROFILE VERSION</small><strong>v' + esc(p.profile_version || 1) + '</strong></div>' +
      '<div><small>CLASSIFICATION</small><strong>Sensitive health (' + esc(idLabel) + ')</strong></div>'
    );
  }

  function renderHistoryTab() {
    var p = state.activeHistory;
    if (!p) return;

    var ptCode = 'PT-' + String(p.id).padStart(6, '0');
    var regionName = p.region && p.region.name ? p.region.name : '—';
    var consents = Array.isArray(p.consents) ? p.consents : [];
    var latestConsent = consents.length ? (consents[0].type_code + ' • v' + consents[0].version) : 'None';
    var events = state.activeHistoryEvents || [];

    if (state.activeHistoryTab === 'overview') {
      var recordCard = profileCard(
        'Current record',
        'Authoritative values and provenance context',
        detailCells([
          ['PATIENT ID', esc(ptCode)],
          ['MOBILE', esc(p.phone || '—')],
          ['EMAIL', esc(p.email || '—')],
          ['REGION', esc(regionName)],
          ['IDENTITY STATUS', esc(p.identity_status || 'unverified')],
          ['CONSENT', esc(latestConsent)],
          ['ACCOUNT', esc(p.account_status || 'active')],
          ['DATA CLASSIFICATION', 'Sensitive health data']
        ])
      );
      var latestEv = events[0] || null;
      var provenanceCard = profileCard(
        'Provenance statement',
        'Audit trail & record integrity',
        '<p class="profile-note">Derived from <strong>' + esc(events.length) + '</strong> recorded activity event(s).' +
          (latestEv ? ' Latest: <strong>' + esc(latestEv.action) + '</strong> by ' + esc(latestEv.actor_name || 'System') + ' on ' + esc(formatDate(latestEv.created_at)) + '.' : '') +
        '</p>'
      );
      $historyContent.html(
        '<div class="profile-grid">' +
          '<div class="profile-stack">' + recordCard + '</div>' +
          '<aside class="profile-stack">' + provenanceCard + '</aside>' +
        '</div>'
      );
      return;
    }

    var filteredEvents = events;
    var tabTitle = 'Complete timeline';
    if (state.activeHistoryTab === 'changes') {
      tabTitle = 'Field changes';
      filteredEvents = events.filter(function (e) { return e.source === 'medical_item' || e.source === 'audit'; });
    } else if (state.activeHistoryTab === 'access') {
      tabTitle = 'Access & disclosures';
      filteredEvents = events.filter(function (e) { return e.source === 'ecg_access' || e.source === 'data_rights'; });
    } else if (state.activeHistoryTab === 'related') {
      tabTitle = 'Related records';
      filteredEvents = events.filter(function (e) { return e.source === 'consultation' || e.resource_type === 'device_assignment' || e.resource_type === 'consent'; });
    }

    var evRows = filteredEvents.map(function (e) {
      return '<tr><td><strong>' + esc(e.action) + '</strong></td><td>' + esc(e.resource_type + ' #' + e.resource_id) + '</td><td>' + esc(e.actor_name || 'System') + '</td><td>' + esc(e.purpose || e.source || '—') + '</td><td>' + esc(formatDate(e.created_at)) + '</td></tr>';
    }).join('');

    $historyContent.html(
      profileCard(
        tabTitle,
        'Recorded activity and disclosures',
        profileTable(['Action', 'Resource', 'Actor', 'Context', 'Date'], evRows, 'No audit events recorded yet.')
      )
    );
  }

  // Events
  function bindEvents() {
    $patientSearch.on('input', function () {
      var val = $(this).val() || '';
      window.clearTimeout(state.searchTimer);
      state.searchTimer = window.setTimeout(function () {
        state.search = val;
        loadPatients(1);
      }, 300);
    });

    $identityStatusFilter.on('change', function () {
      state.identityStatus = $(this).val() || '';
      loadPatients(1);
    });

    $regionFilter.on('change', function () {
      state.regionId = $(this).val() || '';
      loadPatients(1);
    });

    $prevBtn.on('click', function () {
      if (state.paginator.current_page > 1) {
        loadPatients(state.paginator.current_page - 1);
      }
    });

    $nextBtn.on('click', function () {
      if (state.paginator.current_page < state.paginator.last_page) {
        loadPatients(state.paginator.current_page + 1);
      }
    });

    $('#addPatient').on('click', openAddModal);

    $modalBody.on('change', '#ptRegion', function () {
      loadDistrictsForRegion($(this).val());
    });

    $modalForm.on('submit', function (e) {
      e.preventDefault();
      submitAddPatient();
    });

    $('#closeModal, #cancelModal').on('click', closeAddModal);
    $actionModal.on('click', function (e) {
      if (e.target === this) closeAddModal();
    });

    $patientRows.on('click', '.js-view-patient', function () {
      openProfileModal($(this).data('id'));
    });

    $patientRows.on('click', '.js-patient-history', function () {
      openHistoryModal($(this).data('id'));
    });

    $profileTabs.on('click', 'button', function () {
      $profileTabs.find('button').removeClass('active');
      $(this).addClass('active');
      state.activeProfileTab = $(this).data('profile-tab');
      renderProfileTab();
    });

    $profileVerifyActions.on('click', '.js-verify-patient', function () {
      verifyPatientIdentity($(this).data('status'));
    });

    $profileContent.on('click', '.js-view-policy', function () {
      openDocumentModal($(this).data('policy-key'), $(this).data('accepted'));
    });

    $profileContent.on('click', '.js-view-report', function () {
      openReportModal($(this).data('consultation-id'));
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
      else if ($actionModal.hasClass('open')) closeAddModal();
      else if ($profileModal.hasClass('open')) closeProfileModal();
    });
  }

  // Init
  function init() {
    if (!$page.length) return;
    var crumb = document.querySelector('#crumb');
    if (crumb) crumb.textContent = 'Patient management';
    loadRegionFilter();
    bindEvents();
    loadPatients(1);
  }

  init();
});
