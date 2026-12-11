jQuery(function ($) {
  if (!$('#page-facilities').length) return;

  // 1. Elements
  var $rows = $('#facilityNetworkRows');
  var $listError = $('#facilityListError');
  var $search = $('#facilitySearch');
  var $typeFilter = $('#facilityTypeFilter');
  var $statusFilter = $('#facilityStatusFilter');
  var $pageInfo = $('#facilityPageInfo');
  var $pageIndicator = $('#facilityPageIndicator');
  var $prevBtn = $('#facilityPrevBtn');
  var $nextBtn = $('#facilityNextBtn');

  var $profileModal = $('#profileModal');
  var $profileIdentity = $('#profileIdentity');
  var $profileBadge = $('#profileBadge');
  var $profileTabs = $('#profileTabs');
  var $profileContent = $('#profileContent');
  var $profileVerifyActions = $('#profileVerifyActions');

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

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // 2. State
  var state = {
    rows: [],
    paginator: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    search: '',
    typeFilter: 'all',
    statusFilter: 'all',
    regionFilter: 'all',
    types: [],
    regions: [],
    capabilitiesMaster: [],
    activeFacility: null,
    activeProfileTab: 'overview',
    affiliations: [],
    staffList: [],
    availableDevices: [],
    verifiedClinicians: [],
    activeUsers: [],
    modalMode: null, // 'onboard' | 'edit'
    saving: false,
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
    if (!parts.length) return 'FC';
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function facCode(id) {
    return 'FAC-' + String(id || 0).padStart(6, '0');
  }

  function formatDate(val) {
    if (!val) return '—';
    var d = new Date(val);
    if (isNaN(d.getTime())) return String(val);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function facilityStatusText(f) {
    if (f.is_active === false || Number(f.is_active) === 0) return 'Inactive';
    return f.verified_at ? 'Verified' : 'Pending verification';
  }

  function statusPill(label) {
    var raw = String(label || '').toLowerCase();
    var cls = 'blue-pill';
    if (raw === 'verified' || raw === 'active' || raw === 'yes') cls = 'green-pill';
    else if (raw.indexOf('pending') !== -1) cls = 'amber-pill';
    else if (raw === 'inactive' || raw === 'no' || raw === 'revoked') cls = 'red-pill';
    return '<span class="pill ' + cls + '">' + esc(label) + '</span>';
  }

  function detailCells(items) {
    return '<div class="profile-detail-grid">' + items.map(function (it) {
      return '<div><small>' + esc(it[0]) + '</small><strong>' + it[1] + '</strong></div>';
    }).join('') + '</div>';
  }

  function profileCard(title, subtitle, bodyHtml, actionHtml) {
    return '<section class="profile-card">' +
      '<div class="profile-card-head"><div><h3>' + esc(title) + '</h3>' +
      (subtitle ? '<p>' + esc(subtitle) + '</p>' : '') +
      '</div>' + (actionHtml || '') + '</div>' + bodyHtml + '</section>';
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

  function initSelect2($el, opts) {
    if (!$.fn.select2 || !$el.length) return;
    if ($el.hasClass('select2-hidden-accessible')) $el.select2('destroy');
    $el.select2(opts || {});
  }

  function destroyModalSelect2($container) {
    if (!$.fn.select2) return;
    $container.find('select.select2-hidden-accessible').each(function () {
      $(this).select2('destroy');
    });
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
  function loadMasters() {
    $.when(
      apiRequest('GET', 'masters/facility-types'),
      apiRequest('GET', 'masters/regions'),
      apiRequest('GET', 'masters/facility-capabilities')
    ).done(function (tRes, rRes, cRes) {
      state.types = (tRes[0] && Array.isArray(tRes[0].data)) ? tRes[0].data : [];
      state.regions = (rRes[0] && Array.isArray(rRes[0].data)) ? rRes[0].data : [];
      state.capabilitiesMaster = (cRes[0] && Array.isArray(cRes[0].data)) ? cRes[0].data : [];

      var opts = '<option value="all">All facility types</option>' + state.types.map(function (t) {
        return '<option value="' + esc(t.name) + '">' + esc(t.name) + '</option>';
      }).join('');
      $typeFilter.html(opts);
      initSelect2($typeFilter, { width: '185px' });
      initSelect2($statusFilter, { width: '175px' });
      renderTypeLegend();
    });
  }

  function loadFacilities(page) {
    page = page || 1;
    $listError.removeClass('show').text('');
    $rows.html('<tr><td colspan="7" style="text-align:center;padding:24px;">Loading facilities...</td></tr>');

    apiRequest('GET', 'admin/facilities', { page: page })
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
        renderSummary();
        renderRegionMap();
        renderRows();
        renderPager();
      })
      .fail(function (xhr) {
        state.rows = [];
        $listError.text(getErrorMessage(xhr)).addClass('show');
        $rows.html('<tr><td colspan="7" style="text-align:center;padding:24px;">Unable to load facilities.</td></tr>');
        renderPager();
      });
  }

  // 5. Render list & summary
  function renderSummary() {
    var list = state.rows;
    var verified = list.filter(function (f) { return !!f.verified_at; }).length;
    var accepting = list.filter(function (f) { return !!f.accepting_patients; }).length;
    var devices = list.reduce(function (sum, f) {
      return sum + (Array.isArray(f.institutional_devices) ? f.institutional_devices.length : Number(f.devices_count || 0));
    }, 0);

    $('#facConnectedCount').text(state.paginator.total || list.length);
    $('#facVerifiedCount').text(verified);
    $('#facDevicesCount').text(devices);
    $('#facAcceptingCount').text(accepting);
  }

  function renderTypeLegend() {
    var clsList = ['hospital', 'centre', 'dispensary'];
    if (!state.types.length) {
      $('#facilityTypeLegend').html('');
      return;
    }
    $('#facilityTypeLegend').html(state.types.map(function (t, i) {
      return '<span><i class="' + clsList[i % clsList.length] + '"></i>' + esc(t.name) + '</span>';
    }).join(''));
  }

  function renderRegionMap() {
    var $map = $('#facilityRegionMap');
    var counts = {};
    state.rows.forEach(function (f) {
      var rName = (f.region && f.region.name) || 'Unassigned';
      counts[rName] = (counts[rName] || 0) + 1;
    });
    var regions = Object.keys(counts);
    if (!regions.length) {
      $map.html('<span style="--x:50%;--y:50%">No regions yet</span>');
      return;
    }
    var positions = [
      [71, 76], [43, 19], [50, 51], [23, 35], [63, 62],
      [30, 70], [74, 34], [58, 25], [36, 46], [62, 82]
    ];
    $map.html(regions.map(function (rName, idx) {
      var pos = positions[idx % positions.length];
      var isActive = state.regionFilter === rName;
      var style = '--x:' + pos[0] + '%;--y:' + pos[1] + '%;cursor:pointer;' + (isActive ? 'outline:2px solid #0e7c86;' : '');
      return '<span class="js-region-pin" data-region="' + esc(rName) + '" style="' + style + '">' + esc(rName) + ' (' + counts[rName] + ')</span>';
    }).join(''));
  }

  function renderRows() {
    var q = $.trim(state.search).toLowerCase();
    var filtered = state.rows.filter(function (f) {
      var typeName = (f.type && f.type.name) || '';
      var regionName = (f.region && f.region.name) || 'Unassigned';
      var stText = facilityStatusText(f).toLowerCase();

      if (state.regionFilter !== 'all' && regionName !== state.regionFilter) return false;
      if (state.typeFilter !== 'all' && typeName !== state.typeFilter) return false;
      if (state.statusFilter === 'verified' && stText !== 'verified') return false;
      if (state.statusFilter === 'pending' && stText.indexOf('pending') === -1) return false;
      if (state.statusFilter === 'inactive' && stText !== 'inactive') return false;

      if (!q) return true;
      var caps = Array.isArray(f.capabilities) ? f.capabilities.map(function (c) { return c.name; }).join(' ') : '';
      var hay = [facCode(f.id), f.name, typeName, f.region && f.region.name, f.address, caps].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      $rows.html('<tr><td colspan="7" style="text-align:center;padding:24px;">No facilities match your filter.</td></tr>');
      return;
    }

    var html = filtered.map(function (f) {
      var caps = Array.isArray(f.capabilities) && f.capabilities.length
        ? f.capabilities.map(function (c) { return c.name; }).join(', ')
        : '—';
      var devCount = Array.isArray(f.institutional_devices) ? f.institutional_devices.length : (f.devices_count !== undefined ? f.devices_count : 0);
      var clinCount = Array.isArray(f.clinicians) ? f.clinicians.length : 0;

      return '<tr>' +
        '<td><strong>' + esc(f.name) + '</strong><small class="table-sub">' + esc(facCode(f.id)) + '</small></td>' +
        '<td>' + esc((f.type && f.type.name) || '—') + '<small class="table-sub">' + esc((f.region && f.region.name) || '—') + '</small></td>' +
        '<td>' + esc(caps) + '</td>' +
        '<td><strong>' + esc(devCount) + '</strong></td>' +
        '<td>' + esc(clinCount ? clinCount + ' clinician(s)' : 'None linked') + '</td>' +
        '<td>' + statusPill(facilityStatusText(f)) + '</td>' +
        '<td><div class="row-actions">' +
          '<button class="row-action js-manage-facility" type="button" data-id="' + esc(f.id) + '">Manage</button>' +
          '<button class="history-btn js-facility-history" type="button" data-id="' + esc(f.id) + '">History</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    $rows.html(html);
  }

  function renderPager() {
    var p = state.paginator;
    var info = p.total > 0
      ? 'Showing <strong>' + p.from + '&ndash;' + p.to + '</strong> of ' + p.total + ' facilities'
      : 'Showing <strong>0</strong> of 0 facilities';
    $pageInfo.html(info);
    $pageIndicator.text('Page ' + p.current_page + ' of ' + p.last_page);
    $prevBtn.prop('disabled', p.current_page <= 1);
    $nextBtn.prop('disabled', p.current_page >= p.last_page);
  }

  // 6. Onboard & Edit Facility modal (#actionModal)
  function openFacilityFormModal(mode, facility) {
    destroyModalSelect2($modalBody);
    state.modalMode = mode;
    var isEdit = mode === 'edit' && facility;

    $modalEyebrow.text('FACILITY NETWORK');
    $modalTitle.text(isEdit ? ('Edit ' + facility.name) : 'Onboard facility');
    $modalSubmit.text(isEdit ? 'Save changes' : 'Create facility').prop('disabled', false);

    var typeOpts = '<option value="">Select facility type</option>' + state.types.map(function (t) {
      var sel = isEdit && facility.type && Number(facility.type.id) === Number(t.id) ? ' selected' : '';
      return '<option value="' + esc(t.id) + '"' + sel + '>' + esc(t.name) + '</option>';
    }).join('');

    var regionOpts = '<option value="">Select region</option>' + state.regions.map(function (r) {
      var sel = isEdit && facility.region && Number(facility.region.id) === Number(r.id) ? ' selected' : '';
      return '<option value="' + esc(r.id) + '"' + sel + '>' + esc(r.name) + '</option>';
    }).join('');

    var primaryCoord = isEdit && Array.isArray(facility.contacts) && facility.contacts[0] ? facility.contacts[0] : null;
    var coordHtml =
      '<label>Coordinator name *<input type="text" id="facCoordName" value="' + esc(primaryCoord ? primaryCoord.name : '') + '" placeholder="e.g. Amina Test" required></label>' +
      '<label>Coordinator phone *<input type="tel" id="facCoordPhone" value="' + esc(primaryCoord ? (primaryCoord.phone || '') : '') + '" placeholder="+255712345678" required></label>';

    $modalBody.html(
      '<div class="login-error" id="facModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Facility name *<input type="text" id="facName" value="' + esc(isEdit ? facility.name : '') + '" placeholder="e.g. Test Cardiac Centre" required></label>' +
        '<label>Facility type *<select id="facType" required>' + typeOpts + '</select></label>' +
        '<label>Region *<select id="facRegion" required>' + regionOpts + '</select></label>' +
        '<label class="span-2">District<select id="facDistrict" disabled><option value="">Select a region first</option></select></label>' +
        '<label class="span-2">Address<input type="text" id="facAddress" value="' + esc(isEdit ? (facility.address || '') : '') + '" placeholder="Street, ward or city"></label>' +
        coordHtml +
        '<label class="span-2" style="flex-direction:row;align-items:center;gap:8px;cursor:pointer;">' +
          '<input type="checkbox" id="facAccepting" style="width:auto;"' + (isEdit && facility.accepting_patients ? ' checked' : '') + '> Accepting referral patients' +
        '</label>' +
      '</div>'
    );

    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    var modalOpts = { width: '100%', dropdownParent: $actionModal };
    initSelect2($('#facType'), $.extend({ placeholder: 'Select facility type' }, modalOpts));
    initSelect2($('#facRegion'), $.extend({ placeholder: 'Select region' }, modalOpts));
    initSelect2($('#facDistrict'), $.extend({ placeholder: 'Select a region first' }, modalOpts));

    if (isEdit && facility.region && facility.region.id) {
      loadDistricts(facility.region.id, facility.district && facility.district.id);
    }
  }

  function loadDistricts(regionId, selectedDistrictId) {
    var $district = $('#facDistrict');
    var modalOpts = { width: '100%', dropdownParent: $actionModal };
    if (!regionId) {
      $district.html('<option value="">Select a region first</option>').prop('disabled', true);
      initSelect2($district, modalOpts);
      return;
    }
    apiRequest('GET', 'masters/districts', { region_id: Number(regionId) })
      .done(function (res) {
        var list = (res && Array.isArray(res.data)) ? res.data : [];
        if (!list.length) {
          $district.html('<option value="">No districts</option>').prop('disabled', true);
          initSelect2($district, modalOpts);
          return;
        }
        var opts = '<option value="">Optional</option>' + list.map(function (d) {
          var sel = selectedDistrictId && Number(selectedDistrictId) === Number(d.id) ? ' selected' : '';
          return '<option value="' + esc(d.id) + '"' + sel + '>' + esc(d.name) + '</option>';
        }).join('');
        $district.html(opts).prop('disabled', false);
        initSelect2($district, modalOpts);
      });
  }

  function handleFacilityFormSubmit(e) {
    e.preventDefault();
    if (state.saving) return;

    var $err = $('#facModalError');
    $err.removeClass('show').text('');



    if (state.modalMode === 'link_doctor' && state.activeFacility) {
      var clinicianId = $('#affClinicianId').val();
      var startsAt = $('#affStartsAt').val();
      var endsAt = $('#affEndsAt').val();
      if (!clinicianId) {
        $err.text('Please select a verified cardiologist.').addClass('show');
        return;
      }
      var affPayload = { clinician_id: Number(clinicianId) };
      if (startsAt) affPayload.starts_at = startsAt;
      affPayload.ends_at = endsAt || null;

      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Linking...');
      apiRequest('POST', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/clinician-affiliations', affPayload)
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Doctor linked', 'Cardiologist linked to facility.');
          reloadActiveFacility(state.activeFacility.id);
          loadFacilities(state.paginator.current_page);
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Link doctor');
        });
      return;
    }

    if (state.modalMode === 'allocate_device' && state.activeFacility) {
      var deviceId = $('#facDeviceId').val();
      var custodianId = $('#facCustodianId').val();
      if (!deviceId) {
        $err.text('Please select an available device.').addClass('show');
        return;
      }
      var devPayload = { device_id: Number(deviceId) };
      if (custodianId) devPayload.custodian_id = Number(custodianId);

      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Allocating...');
      apiRequest('POST', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/devices', devPayload)
        .done(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Device allocated', 'Device assigned to facility.');
          reloadActiveFacility(state.activeFacility.id);
          loadFacilities(state.paginator.current_page);
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Allocate device');
        });
      return;
    }

    var name = $.trim($('#facName').val());
    var typeId = $('#facType').val();
    var regionId = $('#facRegion').val();
    var districtId = $('#facDistrict').val();
    var address = $.trim($('#facAddress').val());
    var coordName = $.trim($('#facCoordName').val());
    var coordPhone = $.trim($('#facCoordPhone').val());
    var accepting = $('#facAccepting').is(':checked');

    if (!name || !typeId || !regionId || !coordName || !coordPhone) {
      $err.text('Facility name, type, region, coordinator name, and coordinator phone are required.').addClass('show');
      return;
    }

    var payload = {
      name: name,
      type_id: Number(typeId),
      region_id: Number(regionId),
      accepting_patients: accepting
    };
    if (districtId) payload.district_id = Number(districtId);
    if (address) payload.address = address;

    if (state.modalMode === 'edit' && state.activeFacility) {
      var existingContact = Array.isArray(state.activeFacility.contacts) && state.activeFacility.contacts[0] ? state.activeFacility.contacts[0] : null;
      state.saving = true;
      $modalSubmit.prop('disabled', true).text('Saving...');
      apiRequest('PATCH', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id), payload)
        .done(function () {
          var contactReq = existingContact
            ? apiRequest('PATCH', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/contacts/' + encodeURIComponent(existingContact.id), { name: coordName, role_title: 'Coordinator', phone: coordPhone })
            : apiRequest('POST', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/contacts', { name: coordName, role_title: 'Coordinator', phone: coordPhone });
          contactReq.always(function () {
            closeActionModal();
            if (window.showToast) window.showToast('Facility updated', 'Facility and coordinator details saved.');
            reloadActiveFacility(state.activeFacility.id);
            loadFacilities(state.paginator.current_page);
          });
        })
        .fail(function (xhr) {
          $err.text(getErrorMessage(xhr)).addClass('show');
        })
        .always(function () {
          state.saving = false;
          $modalSubmit.prop('disabled', false).text('Save changes');
        });
      return;
    }

    state.saving = true;
    $modalSubmit.prop('disabled', true).text('Creating...');
    apiRequest('POST', 'admin/facilities', payload)
      .done(function (res) {
        var created = res && res.data;
        if (!created || !created.id) {
          closeActionModal();
          loadFacilities(1);
          return;
        }
        // Save the required coordinator contact immediately after creating the facility
        apiRequest('POST', 'admin/facilities/' + encodeURIComponent(created.id) + '/contacts', {
          name: coordName,
          role_title: 'Coordinator',
          phone: coordPhone
        }).always(function () {
          closeActionModal();
          if (window.showToast) window.showToast('Facility onboarded', created.name + ' created with coordinator.');
          loadFacilities(1);
          openManageModal(created.id);
        });
      })
      .fail(function (xhr) {
        $err.text(getErrorMessage(xhr)).addClass('show');
      })
      .always(function () {
        state.saving = false;
        $modalSubmit.prop('disabled', false).text('Create facility');
      });
  }

  function closeActionModal() {
    destroyModalSelect2($modalBody);
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open') && !$historyModal.hasClass('open')) {
      $backdrop.removeClass('show');
    }
    state.modalMode = null;
    state.saving = false;
  }

  // 7. Manage Facility modal (#profileModal) & 5 tabs
  function openManageModal(facilityId) {
    state.activeProfileTab = 'overview';
    $profileTabs.find('button').removeClass('active').filter('[data-profile-tab="overview"]').addClass('active');
    $profileIdentity.html('<div class="profile-avatar">--</div><div class="profile-identity-copy"><span>FACILITY NETWORK</span><h2>Loading...</h2><p>' + esc(facCode(facilityId)) + '</p></div>');
    $profileBadge.html('<i></i> Facility');
    $profileVerifyActions.html('');
    $profileContent.html('<p class="profile-note">Loading facility details...</p>');

    $profileModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    reloadActiveFacility(facilityId);
  }

  function reloadActiveFacility(facilityId) {
    $.when(
      apiRequest('GET', 'admin/facilities/' + encodeURIComponent(facilityId)),
      apiRequest('GET', 'admin/facilities/' + encodeURIComponent(facilityId) + '/clinician-affiliations')
    ).done(function (facRes, affRes) {
      state.activeFacility = (facRes[0] && facRes[0].data) || null;
      state.affiliations = (affRes[0] && Array.isArray(affRes[0].data)) ? affRes[0].data : [];
      if (!state.activeFacility) {
        $profileContent.html('<div class="login-error show">Facility details unavailable.</div>');
        return;
      }
      renderProfileHeader();
      renderProfileTab();
    }).fail(function (xhr) {
      $profileContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
    });
  }

  function renderProfileHeader() {
    var f = state.activeFacility;
    if (!f) return;
    var stText = facilityStatusText(f);

    $profileIdentity.html(
      '<div class="profile-avatar">' + esc(initials(f.name)) + '</div>' +
      '<div class="profile-identity-copy">' +
        '<span>FACILITY NETWORK</span>' +
        '<h2>' + esc(f.name) + '</h2>' +
        '<p><b>' + esc(facCode(f.id)) + '</b> &bull; ' + esc((f.type && f.type.name) || '—') + ' &bull; ' + esc((f.region && f.region.name) || '—') + '</p>' +
      '</div>'
    );
    $profileBadge.html('<i></i> ' + esc(stText));

    var actions = '';
    if (!f.verified_at && f.is_active) {
      actions += '<button type="button" class="primary-small js-verify-facility">Verify facility</button>';
    }
    if (f.is_active) {
      actions += '<button type="button" class="secondary-btn js-deactivate-facility">Deactivate</button>';
    }
    $profileVerifyActions.html(actions);
  }

  function renderProfileTab() {
    var f = state.activeFacility;
    if (!f) return;
    destroyModalSelect2($profileContent);

    var caps = Array.isArray(f.capabilities) ? f.capabilities : [];
    var hours = Array.isArray(f.hours) ? f.hours : [];
    var contacts = Array.isArray(f.contacts) ? f.contacts : [];
    var devices = Array.isArray(f.institutional_devices) ? f.institutional_devices : [];

    if (state.activeProfileTab === 'overview') {
      var capTags = caps.length
        ? '<div class="profile-tags">' + caps.map(function (c) { return '<span class="profile-tag">' + esc(c.name) + '</span>'; }).join('') + '</div>'
        : '<p class="profile-note">No capabilities configured yet. Set them in the Capabilities &amp; Hours tab.</p>';

      var primaryCoord = contacts.length ? contacts[0] : null;
      var coordText = primaryCoord ? (primaryCoord.name + (primaryCoord.phone ? ' • ' + primaryCoord.phone : '')) : 'Not assigned';
      var coordBadge = primaryCoord
        ? (primaryCoord.verified_at ? statusPill('Verified') : '<button type="button" class="row-action js-verify-contact" data-contact-id="' + esc(primaryCoord.id) + '">Verify</button>')
        : '';

      var left = profileCard('Facility information', 'Registration and geographic location', detailCells([
        ['FACILITY ID', esc(facCode(f.id))],
        ['TYPE', esc((f.type && f.type.name) || '—')],
        ['REGION', esc((f.region && f.region.name) || '—')],
        ['DISTRICT', esc((f.district && f.district.name) || '—')],
        ['ADDRESS', esc(f.address || '—')],
        ['COORDINATOR', esc(coordText)],
        ['ACCEPTING PATIENTS', f.accepting_patients ? 'Yes' : 'No'],
        ['VERIFIED AT', esc(formatDate(f.verified_at))],
        ['STATUS', statusPill(facilityStatusText(f))]
      ])) + profileCard('Cardiac & clinical capabilities', 'Configured service offerings', capTags);

      var right = profileCard('Facility summary', 'Active operational resources',
        '<div class="profile-metrics">' +
          '<div><small>CAPABILITIES</small><strong>' + esc(caps.length) + '</strong></div>' +
          '<div><small>HOURS DAYS</small><strong>' + esc(hours.length) + '</strong></div>' +
          '<div><small>DEVICES</small><strong>' + esc(devices.length) + '</strong></div>' +
          '<div><small>DOCTORS</small><strong>' + esc(state.affiliations.length) + '</strong></div>' +
        '</div>'
      ) + profileCard('Remote service & governance', 'Operational readiness',
        '<div class="profile-list">' +
          '<div><span class="metric-icon teal" data-icon="shield"></span><p><strong>Verification</strong><small>' + (f.verified_at ? 'Verified and visible to patients' : 'Pending verification') + '</small></p>' + statusPill(facilityStatusText(f)) + '</div>' +
          '<div><span class="metric-icon blue" data-icon="users"></span><p><strong>Coordinator</strong><small>' + esc(coordText) + '</small></p>' + coordBadge + '</div>' +
        '</div>'
      );

      $profileContent.html('<div class="profile-grid"><div class="profile-stack">' + left + '</div><aside class="profile-stack">' + right + '</aside></div>');
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'capabilities') {
      var selectedIds = caps.map(function (c) { return Number(c.id); });
      var capChecks = state.capabilitiesMaster.length
        ? '<form id="facCapsForm"><div class="form-grid">' + state.capabilitiesMaster.map(function (c) {
            var checked = selectedIds.indexOf(Number(c.id)) !== -1 ? ' checked' : '';
            return '<label style="flex-direction:row;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" class="js-cap-check" value="' + esc(c.id) + '" style="width:auto;"' + checked + '> ' + esc(c.name) + '</label>';
          }).join('') + '</div><div style="margin-top:14px;display:flex;justify-content:flex-end;"><button type="submit" class="primary-small" id="saveCapsBtn">Save capabilities</button></div></form>'
        : '<p class="profile-note">No facility capabilities found in Core master.</p>';

      $profileContent.html(profileCard('Capabilities', 'Select supported cardiac & clinical services', capChecks));
      return;
    }

    if (state.activeProfileTab === 'hours') {
      var hoursRows = DAYS.map(function (dayName, idx) {
        var existing = hours.find(function (h) { return Number(h.day_of_week) === idx; }) || { is_closed: idx === 0, opens_at: '08:00', closes_at: '17:00' };
        var closed = !!existing.is_closed;
        return '<tr data-day="' + idx + '">' +
          '<td><strong>' + esc(dayName) + '</strong></td>' +
          '<td><label style="flex-direction:row;align-items:center;gap:6px;margin:0;"><input type="checkbox" class="js-hour-closed" style="width:auto;"' + (closed ? ' checked' : '') + '> Closed</label></td>' +
          '<td><input type="time" class="js-hour-open" value="' + esc((existing.opens_at || '08:00').slice(0, 5)) + '"' + (closed ? ' disabled' : '') + '></td>' +
          '<td><input type="time" class="js-hour-close" value="' + esc((existing.closes_at || '17:00').slice(0, 5)) + '"' + (closed ? ' disabled' : '') + '></td>' +
        '</tr>';
      }).join('');

      var hoursForm = '<form id="facHoursForm">' +
        '<div class="profile-table"><table><thead><tr><th>Day</th><th>Closed</th><th>Opens</th><th>Closes</th></tr></thead><tbody>' + hoursRows + '</tbody></table></div>' +
        '<div style="margin-top:14px;display:flex;justify-content:flex-end;"><button type="submit" class="primary-small" id="saveHoursBtn">Save hours</button></div>' +
      '</form>';

      $profileContent.html(profileCard('Operating hours', 'Weekly schedule', hoursForm));
      return;
    }

    if (state.activeProfileTab === 'doctors') {
      var affRows = state.affiliations.map(function (a) {
        var isActive = !a.ends_at || new Date(a.ends_at) >= new Date();
        var actionBtn = isActive
          ? '<button type="button" class="secondary-btn js-end-affiliation" data-aff-id="' + esc(a.id) + '">End</button>'
          : statusPill('Ended');
        return '<tr><td><strong>' + esc(a.public_name || a.clinician_name || ('Clinician #' + a.clinician_id)) + '</strong></td><td>' + esc(a.starts_at || '—') + '</td><td>' + esc(a.ends_at || 'Active') + '</td><td>' + actionBtn + '</td></tr>';
      }).join('');

      var linkBtn = '<button type="button" class="primary-small js-open-link-doctor"><span data-icon="plus"></span> Link doctor</button>';
      $profileContent.html(profileCard('Linked doctors', 'Verified cardiologists affiliated with this facility', profileTable(['Cardiologist', 'Starts', 'Ends', 'Action'], affRows, 'No doctors linked yet.'), linkBtn));
      hydrateIcons('#profileContent');
      return;
    }

    if (state.activeProfileTab === 'devices') {
      var devRows = devices.map(function (d) {
        return '<tr><td><strong>' + esc(d.serial_number || ('DEV-' + d.device_id)) + '</strong></td><td>' + esc((d.model_name || '') + ' ' + (d.vendor_name || '')) + '</td><td>' + statusPill(d.status || 'active') + '</td></tr>';
      }).join('');

      var allocBtn = '<button type="button" class="primary-small js-open-allocate-device"><span data-icon="plus"></span> Allocate device</button>';
      $profileContent.html(profileCard('Institutional devices', 'ECG devices assigned to this facility', profileTable(['Serial number', 'Model / vendor', 'Status'], devRows, 'No devices allocated yet.'), allocBtn));
      hydrateIcons('#profileContent');
    }
  }

  function loadCliniciansForSelect(dropdownParent) {
    apiRequest('GET', 'admin/clinicians', { status: 'verified' }).done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var opts = '<option value="">Select verified cardiologist</option>' + list.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.public_name || c.name) + '</option>';
      }).join('');
      $('#affClinicianId').html(opts);
      initSelect2($('#affClinicianId'), { width: '100%', dropdownParent: dropdownParent || $actionModal, placeholder: 'Select cardiologist' });
    });
  }

  function loadUsersForSelect(selector, optional, dropdownParent) {
    apiRequest('GET', 'admin/users', { status: 'active' }).done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var opts = '<option value="">' + (optional ? 'Optional' : 'Select user') + '</option>' + list.map(function (u) {
        return '<option value="' + esc(u.id) + '">' + esc(u.name) + (u.email ? ' (' + esc(u.email) + ')' : '') + '</option>';
      }).join('');
      $(selector).html(opts);
      initSelect2($(selector), { width: '100%', dropdownParent: dropdownParent || $actionModal });
    });
  }

  function loadAvailableDevicesForSelect(dropdownParent) {
    apiRequest('GET', 'admin/devices', { stock_status: 'available' }).done(function (res) {
      var list = (res && Array.isArray(res.data)) ? res.data : [];
      var opts = list.length
        ? '<option value="">Select available device</option>' + list.map(function (d) {
            return '<option value="' + esc(d.id) + '">' + esc(d.serial_number + ' • ' + ((d.model && d.model.name) || '')) + '</option>';
          }).join('')
        : '<option value="">No available devices in stock</option>';
      $('#facDeviceId').html(opts);
      initSelect2($('#facDeviceId'), { width: '100%', dropdownParent: dropdownParent || $actionModal });
    });
  }

  function openContactEditModal(contact) {
    destroyModalSelect2($modalBody);
    state.modalMode = 'edit_contact';
    state.editingContactId = contact ? contact.id : null;
    $modalEyebrow.text('FACILITY COORDINATOR');
    $modalTitle.text(contact ? 'Edit coordinator' : 'Add coordinator');
    $modalSubmit.text('Save').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="facModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label>Name *<input type="text" id="fcModalName" value="' + esc(contact ? contact.name : '') + '" placeholder="e.g. Amina Test" required></label>' +
        '<label>Role title<input type="text" id="fcModalRole" value="' + esc((contact && contact.role_title) || 'Coordinator') + '"></label>' +
        '<label>Phone<input type="tel" id="fcModalPhone" value="' + esc(contact ? (contact.phone || '') : '') + '" placeholder="+255712345678"></label>' +
        '<label>Email<input type="email" id="fcModalEmail" value="' + esc(contact ? (contact.email || '') : '') + '" placeholder="amina@hospital.org"></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
  }

  function openLinkDoctorModal() {
    destroyModalSelect2($modalBody);
    state.modalMode = 'link_doctor';
    $modalEyebrow.text('FACILITY DOCTORS');
    $modalTitle.text('Link cardiologist');
    $modalSubmit.text('Link doctor').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="facModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Verified cardiologist *<select id="affClinicianId" required><option value="">Loading cardiologists...</option></select></label>' +
        '<label>Starts at<input type="date" id="affStartsAt" value="' + new Date().toISOString().slice(0, 10) + '"></label>' +
        '<label>Ends at (optional)<input type="date" id="affEndsAt"></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    loadCliniciansForSelect($actionModal);
  }

  function openAllocateDeviceModal() {
    destroyModalSelect2($modalBody);
    state.modalMode = 'allocate_device';
    $modalEyebrow.text('INSTITUTIONAL DEVICES');
    $modalTitle.text('Allocate device');
    $modalSubmit.text('Allocate device').prop('disabled', false);
    $modalBody.html(
      '<div class="login-error" id="facModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label class="span-2">Available ECG device *<select id="facDeviceId" required><option value="">Loading available devices...</option></select></label>' +
        '<label class="span-2">Custodian (optional)<select id="facCustodianId"><option value="">Optional</option></select></label>' +
      '</div>'
    );
    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');
    loadAvailableDevicesForSelect($actionModal);
    loadUsersForSelect('#facCustodianId', true, $actionModal);
  }

  function closeProfileModal() {
    destroyModalSelect2($profileContent);
    $profileModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$actionModal.hasClass('open') && !$historyModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
  }

  // 8. History modal (#historyModal)
  function openHistoryModal(facilityId) {
    var fac = state.rows.find(function (f) { return Number(f.id) === Number(facilityId); }) || state.activeFacility;
    state.activeHistoryTab = 'overview';
    $historyTabs.find('button').removeClass('active').filter('[data-history-tab="overview"]').addClass('active');
    $historyType.text('FACILITY • ' + facCode(facilityId));
    $historyTitle.text((fac && fac.name) || 'Loading...');
    $historySubtitle.text('');
    $historySummary.html('');
    $historyContent.html('<p class="profile-note">Loading facility audit history...</p>');

    $historyModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    $.when(
      apiRequest('GET', 'admin/facilities/' + encodeURIComponent(facilityId)),
      apiRequest('GET', 'admin/audit-events', { resource_type: 'facility', resource_id: facilityId })
    ).done(function (facRes, audRes) {
      var f = (facRes[0] && facRes[0].data) || fac || {};
      var events = (audRes[0] && Array.isArray(audRes[0].data)) ? audRes[0].data : [];
      state.activeHistoryData = { facility: f, events: events };

      $historyTitle.text(f.name || facCode(facilityId));
      $historySubtitle.text(((f.type && f.type.name) || '—') + ' • ' + ((f.region && f.region.name) || '—'));
      $historySummary.html(
        '<div><small>STATUS</small>' + statusPill(facilityStatusText(f)) + '</div>' +
        '<div><small>AUDIT EVENTS</small><strong>' + esc(events.length) + '</strong></div>' +
        '<div><small>VERIFIED</small><strong>' + esc(formatDate(f.verified_at)) + '</strong></div>'
      );
      renderHistoryTab();
    }).fail(function (xhr) {
      $historyContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
    });
  }

  function renderHistoryTab() {
    var d = state.activeHistoryData;
    if (!d) return;
    var f = d.facility;
    var events = d.events;

    if (state.activeHistoryTab === 'overview') {
      $historyContent.html(profileCard('Current facility record', 'Authoritative directory state', detailCells([
        ['FACILITY ID', esc(facCode(f.id))],
        ['NAME', esc(f.name || '—')],
        ['TYPE', esc((f.type && f.type.name) || '—')],
        ['REGION', esc((f.region && f.region.name) || '—')],
        ['STATUS', esc(facilityStatusText(f))],
        ['ACCEPTING PATIENTS', f.accepting_patients ? 'Yes' : 'No']
      ])));
      return;
    }

    var rows = events.map(function (ev) {
      return '<tr><td><strong>' + esc(ev.action) + '</strong></td><td>' + esc(ev.actor_name || ('User #' + (ev.actor_id || '—'))) + '</td><td>' + esc(ev.purpose || '—') + '</td><td>' + esc(formatDate(ev.created_at)) + '</td></tr>';
    }).join('');
    $historyContent.html(profileCard('Audit timeline', 'Append-only facility events', profileTable(['Action', 'Actor', 'Purpose', 'Timestamp'], rows, 'No audit events recorded yet.')));
  }

  function closeHistoryModal() {
    $historyModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$profileModal.hasClass('open') && !$actionModal.hasClass('open')) {
      $('body').removeClass('no-scroll');
    }
  }

  // 9. Export CSV
  function exportDirectoryCsv() {
    if (!state.rows.length) {
      if (window.showToast) window.showToast('Export directory', 'No facilities loaded to export.');
      return;
    }
    var headers = ['Facility ID', 'Name', 'Type', 'Region', 'Address', 'Status', 'Accepting Patients'];
    var lines = [headers.map(csvCell).join(',')].concat(state.rows.map(function (f) {
      return [
        facCode(f.id),
        f.name || '',
        (f.type && f.type.name) || '',
        (f.region && f.region.name) || '',
        f.address || '',
        facilityStatusText(f),
        f.accepting_patients ? 'Yes' : 'No'
      ].map(csvCell).join(',');
    }));
    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'facilities-page-' + state.paginator.current_page + '.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // 10. Events
  $search.on('input', function () {
    state.search = $(this).val() || '';
    renderRows();
  });

  $typeFilter.on('change', function () {
    state.typeFilter = $(this).val() || 'all';
    renderRows();
  });

  $statusFilter.on('change', function () {
    state.statusFilter = $(this).val() || 'all';
    renderRows();
  });

  $('#facilityRegionMap').on('click', '.js-region-pin', function () {
    var rName = $(this).data('region');
    state.regionFilter = state.regionFilter === rName ? 'all' : rName;
    renderRegionMap();
    renderRows();
  });

  $prevBtn.on('click', function () {
    if (state.paginator.current_page > 1) loadFacilities(state.paginator.current_page - 1);
  });

  $nextBtn.on('click', function () {
    if (state.paginator.current_page < state.paginator.last_page) loadFacilities(state.paginator.current_page + 1);
  });

  $('#onboardFacilityBtn').on('click', function () {
    openFacilityFormModal('onboard', null);
  });
  $('#facilityExportBtn').on('click', exportDirectoryCsv);

  $rows.on('click', '.js-manage-facility', function () {
    openManageModal($(this).data('id'));
  });

  $rows.on('click', '.js-facility-history', function () {
    openHistoryModal($(this).data('id'));
  });

  $actionModal.on('change', '#facRegion', function () {
    loadDistricts($(this).val(), null);
  });
  $('#closeModal, #cancelModal').on('click', closeActionModal);
  $actionModal.on('click', function (e) { if (e.target === this) closeActionModal(); });
  $modalForm.on('submit', handleFacilityFormSubmit);

  $profileTabs.on('click', 'button[data-profile-tab]', function () {
    $profileTabs.find('button').removeClass('active');
    $(this).addClass('active');
    state.activeProfileTab = $(this).data('profile-tab');
    renderProfileTab();
  });

  $('#profileEditBtn').on('click', function () {
    if (state.activeFacility) openFacilityFormModal('edit', state.activeFacility);
  });
  $('#profileHistoryBtn').on('click', function () {
    if (state.activeFacility) openHistoryModal(state.activeFacility.id);
  });
  $('#closeProfile, #profileCloseButton').on('click', closeProfileModal);
  $profileModal.on('click', function (e) { if (e.target === this) closeProfileModal(); });

  // Manage modal actions (verify, deactivate, capabilities, hours, contacts, doctors, staff, devices)
  $profileModal.on('click', '.js-verify-facility', function () {
    if (!state.activeFacility) return;
    apiRequest('POST', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/verify')
      .done(function () {
        if (window.showToast) window.showToast('Facility verified', 'Facility is now verified.');
        reloadActiveFacility(state.activeFacility.id);
        loadFacilities(state.paginator.current_page);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Verification failed', getErrorMessage(xhr));
      });
  });

  $profileModal.on('click', '.js-deactivate-facility', function () {
    if (!state.activeFacility) return;
    apiRequest('POST', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/deactivate')
      .done(function () {
        if (window.showToast) window.showToast('Facility deactivated', 'Facility has been deactivated.');
        reloadActiveFacility(state.activeFacility.id);
        loadFacilities(state.paginator.current_page);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Action failed', getErrorMessage(xhr));
      });
  });

  $profileContent.on('change', '.js-hour-closed', function () {
    var $tr = $(this).closest('tr');
    var closed = $(this).is(':checked');
    $tr.find('.js-hour-open, .js-hour-close').prop('disabled', closed);
  });

  $profileContent.on('submit', '#facCapsForm', function (e) {
    e.preventDefault();
    if (!state.activeFacility) return;
    var ids = $('.js-cap-check:checked').map(function () { return Number($(this).val()); }).get();
    $('#saveCapsBtn').prop('disabled', true).text('Saving...');
    apiRequest('PUT', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/capabilities', { capability_ids: ids })
      .done(function () {
        if (window.showToast) window.showToast('Capabilities', 'Facility capabilities updated.');
        reloadActiveFacility(state.activeFacility.id);
        loadFacilities(state.paginator.current_page);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Error', getErrorMessage(xhr));
      })
      .always(function () {
        $('#saveCapsBtn').prop('disabled', false).text('Save capabilities');
      });
  });

  $profileContent.on('submit', '#facHoursForm', function (e) {
    e.preventDefault();
    if (!state.activeFacility) return;
    var hours = $('#facHoursForm tbody tr').map(function () {
      var $tr = $(this);
      var closed = $tr.find('.js-hour-closed').is(':checked');
      return {
        day_of_week: Number($tr.data('day')),
        is_closed: closed,
        opens_at: closed ? null : ($tr.find('.js-hour-open').val() || '08:00'),
        closes_at: closed ? null : ($tr.find('.js-hour-close').val() || '17:00')
      };
    }).get();

    $('#saveHoursBtn').prop('disabled', true).text('Saving...');
    apiRequest('PUT', 'admin/facilities/' + encodeURIComponent(state.activeFacility.id) + '/hours', { hours: hours })
      .done(function () {
        if (window.showToast) window.showToast('Operating hours', 'Schedule updated.');
        reloadActiveFacility(state.activeFacility.id);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Error', getErrorMessage(xhr));
      })
      .always(function () {
        $('#saveHoursBtn').prop('disabled', false).text('Save hours');
      });
  });

  $profileContent.on('click', '.js-edit-contact', function () {
    if (!state.activeFacility) return;
    var contactId = $(this).data('contact-id');
    var contact = (state.activeFacility.contacts || []).find(function (c) { return Number(c.id) === Number(contactId); });
    if (contact) openContactEditModal(contact);
  });

  $profileContent.on('click', '.js-add-coordinator', function () {
    openContactEditModal(null);
  });

  $profileContent.on('click', '.js-verify-contact', function () {
    var contactId = $(this).data('contact-id');
    apiRequest('POST', 'admin/facility-contacts/' + encodeURIComponent(contactId) + '/verify')
      .done(function () {
        if (window.showToast) window.showToast('Contact verified', 'Facility contact verified.');
        if (state.activeFacility) reloadActiveFacility(state.activeFacility.id);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Error', getErrorMessage(xhr));
      });
  });

  $profileContent.on('click', '.js-open-link-doctor', openLinkDoctorModal);
  $profileContent.on('click', '.js-open-allocate-device', openAllocateDeviceModal);

  $profileContent.on('click', '.js-end-affiliation', function () {
    var affId = $(this).data('aff-id');
    apiRequest('POST', 'admin/clinician-facility-affiliations/' + encodeURIComponent(affId) + '/end')
      .done(function () {
        if (window.showToast) window.showToast('Affiliation ended', 'Cardiologist affiliation ended.');
        if (state.activeFacility) reloadActiveFacility(state.activeFacility.id);
      })
      .fail(function (xhr) {
        if (window.showToast) window.showToast('Error', getErrorMessage(xhr));
      });
  });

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
      if ($actionModal.hasClass('open')) closeActionModal();
      else if ($historyModal.hasClass('open')) closeHistoryModal();
      else if ($profileModal.hasClass('open')) closeProfileModal();
    }
  });

  // 11. Init
  var pageTitle = $('#page-facilities .page-head h2').text().trim();
  if (pageTitle) $('#crumb').text(pageTitle);
  loadMasters();
  loadFacilities(1);
});
