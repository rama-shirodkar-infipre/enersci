jQuery(function ($) {
  //  Elements 
  var $email = $('#email');
  var $password = $('#password');
  var $button = $('#signIn');
  var $label = $button.find('.sign-in-label');
  var $error = $('#loginError');

  //  Icons 
  var iconPaths = {
    mail: '<path d="M3 5h18v14H3z"/><path d="m3 6 9 7 9-7"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    shield: '<path d="M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-5"/>'
  };
  $('[data-icon]').each(function () {
    var path = iconPaths[$(this).data('icon')];
    if (path) {
      $(this).html('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>');
    }
  });

  //  Small helpers 
  function showError(message) {
    $error.text(message).addClass('show');
  }

  function setLoading(isLoading) {
    $button.prop('disabled', isLoading);
    $label.text(isLoading ? 'Signing in…' : 'Sign in to ENERSCI');
  }


  function getErrorMessage(xhr) {
    if (xhr.status === 0) return 'Cannot reach the server. Please try again.';
    var body = xhr.responseJSON || {};
    if (body.errors) {
      var firstField = Object.keys(body.errors)[0];
      return body.errors[firstField][0];
    }
    return body.message || 'Sign in failed. Please check your details.';
  }

  function getRoleName(user) {
    var role = user.role || (user.roles && user.roles[0]) || user.role_name;
    if (role && typeof role === 'object') return role.name || 'Administrator';
    return role || 'Administrator';
  }

  function showOnboarding(token, user) {
    $('.login-card > :not(.eyebrow)').hide();
    var $panel = $('<section class="onboarding-panel" aria-live="polite"></section>');
    $panel.append('<h2>Complete your account setup</h2><p>Follow these steps before an administrator enables your access.</p>');
    var $list = $('<ol class="onboarding-timeline"></ol>');
    (user.timeline || []).forEach(function (step) {
      var done = step.status === 'done';
      $('<li></li>').toggleClass('is-done', done).append($('<span class="onboarding-status"></span>').text(done ? '✓' : '○'))
        .append($('<span class="onboarding-label"></span>').text(step.label))
        .append($('<small></small>').text(done ? (step.completed_at || 'Completed') : 'Pending')).appendTo($list);
    });
    $panel.append($list);
    var mfa = (user.timeline || []).find(function (step) { return step.step === 'mfa_enabled'; });
    if (mfa && mfa.status !== 'done') {
      var $confirm = $('<button class="primary-btn onboarding-confirm" type="button">Confirm MFA is enabled</button>');
      $confirm.on('click', function () {
        $confirm.prop('disabled', true).text('Saving…');
        $.ajax({url: window.apiCallUrl + 'me/onboarding/mfa', method: 'POST', contentType: 'application/json',
          headers: {Authorization: 'Bearer ' + token, Accept: 'application/json'}, data: JSON.stringify({enabled: true})})
          .done(function () { $panel.find('.onboarding-timeline li').eq(2).addClass('is-done').find('.onboarding-status').text('✓'); $panel.find('.onboarding-timeline li').eq(2).find('small').text('Completed'); $confirm.remove(); $panel.append('<p class="onboarding-waiting">Your account is waiting for administrator approval.</p>'); })
          .fail(function (xhr) { $confirm.prop('disabled', false).text('Confirm MFA is enabled'); showError(getErrorMessage(xhr)); });
      });
      $panel.append($confirm);
    } else {
      $panel.append('<p class="onboarding-waiting">Your account is waiting for administrator approval.</p>');
    }
    $('.login-card').append($panel);
  }

  // call the API login 
  function login() {
    $error.removeClass('show');

    var identifier = $.trim($email.val());
    var password = $password.val();
    if (!identifier || !password) {
      showError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    $.ajax({
      url: window.apiCallUrl + 'login',
      method: 'POST',
      contentType: 'application/json',
      dataType: 'json',
      data: JSON.stringify({
        identifier: identifier,
        password: password,
        device_name: 'Web'
      })
    })
      .done(function (response) {
        var data = response.data || response;
        var token = data.token || data.access_token;
        var user = data.user || {};

        if (!token) {
          setLoading(false);
          showError('Login worked but no token was returned by the API.');
          return;
        }
        if (user.onboarding_only) {
          setLoading(false);
          showOnboarding(token, user);
          return;
        }
        saveSession(token, user, identifier);
      })
      .fail(function (xhr) {
        setLoading(false);
        showError(getErrorMessage(xhr));
      });
  }

  //  save the token in the PHP session 
  function saveSession(token, user, identifier) {
    $.post(window.siteUrl + 'config/session.php', {
      token: token,
      loginUserId: user.id || '',
      loginUserRole: user.role_id || '',
      loginUserName: user.name || identifier,
      roleName: getRoleName(user)
    }, null, 'json')
      .done(function (result) {
        window.location.href = result.redirect;
      })
      .fail(function () {
        setLoading(false);
        showError('Could not start your session. Please try again.');
      });
  }

  //  Events 
  $('#togglePassword').on('click', function () {
    var show = $password.attr('type') === 'password';
    $password.attr('type', show ? 'text' : 'password');
    $(this).attr('aria-label', show ? 'Hide password' : 'Show password');
  });

  $button.on('click', login);

  $email.add($password).on('keydown', function (event) {
    if (event.key === 'Enter') login();
  });
});
