jQuery(function ($) {
  if (!$('#page-support').length) return;

  // 1. Elements
  var $board = $('#ticketBoard');
  var $listError = $('#supportListError');
  var $search = $('#supportSearch');
  var $categoryFilter = $('#supportCategoryFilter');

  var $recordModal = $('#recordModal');
  var $recordEyebrow = $('#recordEyebrow');
  var $recordTitle = $('#recordTitle');
  var $recordSubtitle = $('#recordSubtitle');
  var $recordContent = $('#recordContent');

  var $actionModal = $('#actionModal');
  var $modalEyebrow = $('#modalEyebrow');
  var $modalTitle = $('#modalTitle');
  var $modalBody = $('#modalBody');
  var $modalForm = $('#modalForm');
  var $modalSubmit = $('#modalSubmit');
  var $backdrop = $('#backdrop');

  // 2. State
  var state = {
    tickets: [],
    categories: [],
    priorities: [],
    staffUsers: null,
    allUsers: null,
    selectedCategoryId: 'all',
    search: '',
    activeTicket: null,
    saving: false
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

  function ticketCode(id) {
    return 'SUP-' + String(id || 0).padStart(5, '0');
  }

  function statusPill(value) {
    var raw = String(value || 'open').toLowerCase();
    var label = raw.replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    var cls = 'blue-pill';
    if (raw === 'resolved' || raw === 'closed' || raw === 'low') cls = 'green-pill';
    else if (raw === 'critical' || raw === 'high') cls = 'red-pill';
    else if (raw === 'in_progress' || raw === 'waiting_for_user' || raw === 'medium') cls = 'amber-pill';
    return '<span class="pill ' + cls + '">' + esc(label) + '</span>';
  }

  function detailCells(items) {
    return '<div class="profile-detail-grid">' + items.map(function (it) {
      return '<div><small>' + esc(it[0]) + '</small><strong>' + it[1] + '</strong></div>';
    }).join('') + '</div>';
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
      apiRequest('GET', 'masters/support-categories'),
      apiRequest('GET', 'masters/support-priorities')
    ).done(function (catRes, priRes) {
      state.categories = (catRes[0] && Array.isArray(catRes[0].data)) ? catRes[0].data : [];
      state.priorities = (priRes[0] && Array.isArray(priRes[0].data)) ? priRes[0].data : [];
      var opts = '<option value="all">All categories</option>' + state.categories.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
      }).join('');
      $categoryFilter.html(opts);
      initSelect2($categoryFilter, { width: '190px' });
    });
  }

  function fetchUsersForStaff() {
    if (Array.isArray(state.allUsers)) {
      return $.Deferred().resolve(state.allUsers).promise();
    }
    var deferred = $.Deferred();
    apiRequest('GET', 'admin/users', { status: 'active' })
      .done(function (res) {
        var list = (res && Array.isArray(res.data)) ? res.data : [];
        state.allUsers = list;
        state.staffUsers = list.filter(function (u) {
          var roles = Array.isArray(u.roles) ? u.roles : [];
          return roles.some(function (r) {
            return r.code === 'admin' || r.code === 'patient_support';
          });
        });
        deferred.resolve(list);
      })
      .fail(function () {
        deferred.resolve([]);
      });
    return deferred.promise();
  }

  function loadTickets() {
    $listError.removeClass('show').text('');
    $board.html('<p class="profile-note" style="padding:20px;">Loading support tickets...</p>');

    var params = { page: 1 };
    if (state.selectedCategoryId !== 'all') params.category_id = Number(state.selectedCategoryId);

    apiRequest('GET', 'admin/support-tickets', params)
      .done(function (res) {
        state.tickets = (res && Array.isArray(res.data)) ? res.data : [];
        renderSummary(res);
        renderBoard();
      })
      .fail(function (xhr) {
        state.tickets = [];
        $listError.text(getErrorMessage(xhr)).addClass('show');
        $board.html('');
        renderSummary(null);
      });
  }

  // 5. Render board & summary
  function renderSummary(res) {
    var list = state.tickets;
    var criticalOpen = list.filter(function (t) {
      var p = String((t.priority && (t.priority.code || t.priority.name)) || '').toLowerCase();
      var s = String(t.state || '').toLowerCase();
      return p === 'critical' && ['resolved', 'closed'].indexOf(s) === -1;
    }).length;

    var deviceCases = list.filter(function (t) {
      var cat = String((t.category && (t.category.code || t.category.name)) || '').toLowerCase();
      return cat.indexOf('device') !== -1;
    }).length;

    $('#supCriticalCount').text(criticalOpen);
    $('#supDeviceCasesCount').text(deviceCases);
    $('#supDueTodayCount').text(res && res.due_today_count !== undefined ? res.due_today_count : '—');
    $('#supWithinSla').text(res && res.within_sla_percent !== undefined && res.within_sla_percent !== null ? res.within_sla_percent + '%' : '—');
  }

  function renderBoard() {
    var q = $.trim(state.search).toLowerCase();
    var filtered = state.tickets.filter(function (t) {
      if (!q) return true;
      var hay = [
        ticketCode(t.id),
        t.subject,
        t.description,
        t.requester && t.requester.name,
        t.category && t.category.name,
        t.priority && t.priority.name,
        t.assigned_to && t.assigned_to.name
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var columns = [
      { title: 'New', states: ['open'] },
      { title: 'Investigating', states: ['in_progress'] },
      { title: 'Waiting', states: ['waiting_for_user'] },
      { title: 'Resolved', states: ['resolved', 'closed'] }
    ];

    var html = columns.map(function (col) {
      var cards = filtered.filter(function (t) {
        return col.states.indexOf(String(t.state || 'open').toLowerCase()) !== -1;
      });
      var cardsHtml = cards.length
        ? cards.map(function (t) {
          return '<button type="button" class="ticket-card js-open-ticket" data-id="' + esc(t.id) + '">' +
            '<small>' + esc(ticketCode(t.id)) + ' &bull; ' + esc((t.category && t.category.name) || 'Support') + '</small>' +
            '<strong>' + esc(t.subject) + '</strong>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;">' +
              statusPill((t.priority && t.priority.name) || 'Normal') +
              '<small style="margin:0;">' + esc((t.requester && t.requester.name) || '—') + '</small>' +
            '</div>' +
          '</button>';
        }).join('')
        : '<p class="profile-note" style="padding:10px 4px;">No tickets</p>';

      return '<article><header><strong>' + esc(col.title) + '</strong><span>' + cards.length + '</span></header>' + cardsHtml + '</article>';
    }).join('');

    $board.html(html);
  }

  // 6. Ticket detail & reply modal (#recordModal)
  function openTicketModal(id) {
    $recordEyebrow.text('SUPPORT TICKET');
    $recordTitle.text(ticketCode(id));
    $recordSubtitle.text('Loading ticket...');
    $recordContent.html('<p class="profile-note">Loading ticket details...</p>');
    $recordModal.addClass('open').attr('aria-hidden', 'false');
    $('body').addClass('no-scroll');

    $.when(
      apiRequest('GET', 'admin/support-tickets/' + encodeURIComponent(id)),
      fetchUsersForStaff()
    ).done(function (ticketRes) {
      var t = (ticketRes[0] && ticketRes[0].data) || null;
      if (!t) {
        $recordContent.html('<div class="login-error show">Ticket details unavailable.</div>');
        return;
      }
      state.activeTicket = t;
      renderTicketModal(t);
    }).fail(function (xhr) {
      $recordContent.html('<div class="login-error show">' + esc(getErrorMessage(xhr)) + '</div>');
    });
  }

  function renderTicketModal(t) {
    destroyModalSelect2($recordContent);
    var events = Array.isArray(t.events) ? t.events : [];
    var isClosed = String(t.state || '').toLowerCase() === 'closed';
    var staffList = Array.isArray(state.staffUsers) ? state.staffUsers : [];

    $recordEyebrow.text('SUPPORT TICKET • ' + ticketCode(t.id));
    $recordTitle.text(t.subject || ticketCode(t.id));
    $recordSubtitle.text(((t.requester && t.requester.name) || 'Requester') + ' • ' + ((t.category && t.category.name) || 'Support') + ' • ' + ((t.priority && t.priority.name) || ''));

    var timelineHtml = events.length
      ? '<div class="timeline-mini">' + events.map(function (ev, idx) {
        return '<div class="done"><i>' + (idx + 1) + '</i><p><strong>' + esc(String(ev.type || 'event').replace(/_/g, ' ') + (ev.actor_name ? ' by ' + ev.actor_name : '')) + '</strong><small>' + esc(ev.message || '—') + ' &bull; ' + esc(formatDate(ev.created_at)) + '</small></p></div>';
      }).join('') + '</div>'
      : '<p class="profile-note">No replies or events yet.</p>';

    var staffOpts = '<option value="">Unassigned</option>' + staffList.map(function (u) {
      var sel = t.assigned_to && Number(t.assigned_to.id) === Number(u.id) ? ' selected' : '';
      return '<option value="' + esc(u.id) + '"' + sel + '>' + esc(u.name) + '</option>';
    }).join('');

    var states = [
      ['open', 'Open (New)'],
      ['in_progress', 'In progress (Investigating)'],
      ['waiting_for_user', 'Waiting for user'],
      ['resolved', 'Resolved'],
      ['closed', 'Closed']
    ];
    var stateOpts = states.map(function (st) {
      var sel = String(t.state) === st[0] ? ' selected' : '';
      return '<option value="' + esc(st[0]) + '"' + sel + '>' + esc(st[1]) + '</option>';
    }).join('');

    var responseFormHtml = isClosed
      ? '<p class="demo-disclaimer">This ticket is <strong>Closed</strong>. Closed tickets cannot be updated.</p>'
      : '<form id="ticketReplyForm" class="form-grid" style="margin-top:14px;">' +
          '<div class="login-error span-2" id="ticketReplyError" role="alert"></div>' +
          '<label>Update status<select id="replyState">' + stateOpts + '</select></label>' +
          '<label>Assign to staff<select id="replyAssignedTo">' + staffOpts + '</select></label>' +
          '<label class="span-2">Reply / update note *<textarea id="replyMessage" rows="3" placeholder="Write a response to the requester (minimum 2 characters)" required></textarea></label>' +
          '<div class="span-2" style="display:flex;justify-content:flex-end;">' +
            '<button type="submit" class="primary-small" id="replySubmitBtn">Send response</button>' +
          '</div>' +
        '</form>';

    $recordContent.html(
      '<div class="profile-grid">' +
        '<div class="profile-stack">' +
          '<section class="profile-card">' +
            '<div class="profile-card-head"><div><h3>Ticket details</h3><p>Reported issue &amp; metadata</p></div>' + statusPill(t.state) + '</div>' +
            detailCells([
              ['TICKET ID', esc(ticketCode(t.id))],
              ['REQUESTER', esc((t.requester && t.requester.name) || '—')],
              ['CATEGORY', esc((t.category && t.category.name) || '—')],
              ['PRIORITY', statusPill(t.priority && t.priority.name)],
              ['ASSIGNED TO', esc((t.assigned_to && t.assigned_to.name) || 'Unassigned')],
              ['UPDATED', esc(formatDate(t.updated_at))]
            ]) +
            '<p class="profile-note" style="margin-top:12px;"><strong>Description:</strong> ' + esc(t.description || '—') + '</p>' +
          '</section>' +
          '<section class="profile-card">' +
            '<div class="profile-card-head"><div><h3>Respond &amp; update</h3><p>Reply to requester, assign or change state</p></div></div>' +
            responseFormHtml +
          '</section>' +
        '</div>' +
        '<aside class="profile-stack">' +
          '<section class="profile-card">' +
            '<div class="profile-card-head"><div><h3>Activity timeline</h3><p>Public replies &amp; state history</p></div></div>' +
            timelineHtml +
          '</section>' +
        '</aside>' +
      '</div>'
    );

    if (!isClosed) {
      initSelect2($('#replyState'), { width: '100%', dropdownParent: $recordModal });
      initSelect2($('#replyAssignedTo'), { width: '100%', dropdownParent: $recordModal });
    }
  }

  function handleReplySubmit(e) {
    e.preventDefault();
    var t = state.activeTicket;
    if (!t || state.saving) return;

    var $err = $('#ticketReplyError');
    $err.removeClass('show').text('');
    var message = $.trim($('#replyMessage').val());
    var newState = $('#replyState').val();
    var assignedTo = $('#replyAssignedTo').val();

    if (message.length < 2) {
      $err.text('Please enter a response of at least 2 characters.').addClass('show');
      return;
    }

    var payload = { message: message };
    if (newState) payload.state = newState;
    payload.assigned_to = assignedTo ? Number(assignedTo) : null;

    state.saving = true;
    $('#replySubmitBtn').prop('disabled', true).text('Sending...');
    apiRequest('POST', 'admin/support-tickets/' + encodeURIComponent(t.id) + '/responses', payload)
      .done(function (res) {
        if (window.showToast) window.showToast('Support ticket', 'Response sent and ticket updated.');
        var updated = (res && res.data) || null;
        if (updated) {
          state.activeTicket = updated;
          renderTicketModal(updated);
        } else {
          openTicketModal(t.id);
        }
        loadTickets();
      })
      .fail(function (xhr) {
        $err.text(getErrorMessage(xhr)).addClass('show');
      })
      .always(function () {
        state.saving = false;
        $('#replySubmitBtn').prop('disabled', false).text('Send response');
      });
  }

  function closeRecordModal() {
    destroyModalSelect2($recordContent);
    $recordModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$actionModal.hasClass('open')) $('body').removeClass('no-scroll');
  }

  // 7. Create ticket modal (#actionModal)
  function openCreateModal() {
    destroyModalSelect2($modalBody);
    $modalEyebrow.text('SERVICE OPERATIONS');
    $modalTitle.text('Create support ticket');
    $modalSubmit.text('Create ticket').prop('disabled', false);

    var catOpts = '<option value="">Select category</option>' + state.categories.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
    }).join('');
    var priOpts = '<option value="">Select priority</option>' + state.priorities.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>';
    }).join('');

    $modalBody.html(
      '<div class="login-error" id="supModalError" role="alert"></div>' +
      '<div class="form-grid">' +
        '<label>Requester *<select id="tkRequester" required><option value="">Loading users...</option></select></label>' +
        '<label>Assign to staff<select id="tkAssignedTo"><option value="">Unassigned</option></select></label>' +
        '<label>Category *<select id="tkCategory" required>' + catOpts + '</select></label>' +
        '<label>Priority *<select id="tkPriority" required>' + priOpts + '</select></label>' +
        '<label class="span-2">Subject *<input type="text" id="tkSubject" placeholder="Short summary (5-150 characters)" required></label>' +
        '<label class="span-2">Description *<textarea id="tkDescription" rows="3" placeholder="Describe the issue in detail" required></textarea></label>' +
      '</div>'
    );

    $actionModal.addClass('open').attr('aria-hidden', 'false');
    $backdrop.addClass('show');

    initSelect2($('#tkCategory'), { width: '100%', dropdownParent: $actionModal, placeholder: 'Select category' });
    initSelect2($('#tkPriority'), { width: '100%', dropdownParent: $actionModal, placeholder: 'Select priority' });

    fetchUsersForStaff().done(function (users) {
      var reqOpts = '<option value="">Select requester</option>' + users.map(function (u) {
        return '<option value="' + esc(u.id) + '">' + esc(u.name) + (u.email ? ' (' + esc(u.email) + ')' : '') + '</option>';
      }).join('');
      var staffOpts = '<option value="">Unassigned</option>' + (state.staffUsers || []).map(function (u) {
        return '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>';
      }).join('');

      $('#tkRequester').html(reqOpts);
      $('#tkAssignedTo').html(staffOpts);
      initSelect2($('#tkRequester'), { width: '100%', dropdownParent: $actionModal, placeholder: 'Select requester' });
      initSelect2($('#tkAssignedTo'), { width: '100%', dropdownParent: $actionModal, placeholder: 'Unassigned' });
    });
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    if (state.saving) return;
    var $err = $('#supModalError');
    $err.removeClass('show').text('');

    var requesterId = $('#tkRequester').val();
    var assignedTo = $('#tkAssignedTo').val();
    var categoryId = $('#tkCategory').val();
    var priorityId = $('#tkPriority').val();
    var subject = $.trim($('#tkSubject').val());
    var description = $.trim($('#tkDescription').val());

    if (!requesterId || !categoryId || !priorityId || subject.length < 5 || !description) {
      $err.text('Requester, category, priority, subject (min 5 chars) and description are required.').addClass('show');
      return;
    }

    var payload = {
      requester_id: Number(requesterId),
      category_id: Number(categoryId),
      priority_id: Number(priorityId),
      subject: subject,
      description: description
    };
    if (assignedTo) payload.assigned_to = Number(assignedTo);

    state.saving = true;
    $modalSubmit.prop('disabled', true).text('Creating...');
    apiRequest('POST', 'admin/support-tickets', payload)
      .done(function () {
        closeActionModal();
        if (window.showToast) window.showToast('Support ticket', 'Ticket created.');
        loadTickets();
      })
      .fail(function (xhr) {
        if (xhr && xhr.status === 404) {
          $err.text('POST admin/support-tickets is not available on the API yet.').addClass('show');
          return;
        }
        $err.text(getErrorMessage(xhr)).addClass('show');
      })
      .always(function () {
        state.saving = false;
        $modalSubmit.prop('disabled', false).text('Create ticket');
      });
  }

  function closeActionModal() {
    destroyModalSelect2($modalBody);
    $actionModal.removeClass('open').attr('aria-hidden', 'true');
    if (!$recordModal.hasClass('open')) $backdrop.removeClass('show');
    state.saving = false;
  }

  // 8. Events
  $search.on('input', function () {
    state.search = $(this).val() || '';
    renderBoard();
  });

  $categoryFilter.on('change', function () {
    state.selectedCategoryId = $(this).val() || 'all';
    loadTickets();
  });

  $board.on('click', '.js-open-ticket', function () {
    openTicketModal($(this).data('id'));
  });

  $recordContent.on('submit', '#ticketReplyForm', handleReplySubmit);
  $('#createTicketBtn').on('click', openCreateModal);

  $('#closeRecord, #recordCloseButton').on('click', closeRecordModal);
  $recordModal.on('click', function (e) { if (e.target === this) closeRecordModal(); });

  $('#closeModal, #cancelModal').on('click', closeActionModal);
  $actionModal.on('click', function (e) { if (e.target === this) closeActionModal(); });
  $modalForm.on('submit', handleCreateSubmit);

  $(document).on('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($actionModal.hasClass('open')) closeActionModal();
      else if ($recordModal.hasClass('open')) closeRecordModal();
    }
  });

  // 9. Init
  var pageTitle = $('#page-support .page-head h2').text().trim();
  if (pageTitle) $('#crumb').text(pageTitle);
  loadMasters();
  loadTickets();
});
