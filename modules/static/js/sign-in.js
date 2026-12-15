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
        .append($('<small></small>').text(done ? (step.completed_at || 'Completed') : (step.status === 'not_required' ? 'Not required' : 'Pending'))).appendTo($list);
    });
    $panel.append($list);
    var mfa=(user.timeline||[]).find(function(step){return step.step==='mfa_enabled';});
    if(mfa&&mfa.status==='pending'){
      var $setup=$('<div class="onboarding-mfa"><h3>Set up your authenticator</h3><p>Scan this QR code with Google Authenticator, Microsoft Authenticator, 1Password, or another TOTP app.</p><div class="onboarding-qr" role="img" aria-label="Authenticator setup QR code">Loading QR code…</div><p>If you cannot scan it, enter the setup key manually. Keep it private.</p><code class="onboarding-secret">Loading…</code><form><label>Authenticator code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><p class="onboarding-error" role="alert"></p><button class="primary-btn" type="submit">Verify authenticator</button></form></div>');
      $panel.append($setup);
      $.ajax({url:window.apiCallUrl+'me/onboarding/mfa/setup',method:'POST',contentType:'application/json',headers:{Authorization:'Bearer '+token,Accept:'application/json'},data:'{}'})
        .done(function(response){$setup.find('.onboarding-secret').text(response.data.secret);var qr=$setup.find('.onboarding-qr').get(0);if(window.QRCode){qr.textContent='';new QRCode(qr,{text:response.data.otpauth_uri,width:220,height:220,colorDark:'#10243b',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});}else{qr.textContent='QR code generator could not load. Use the setup key below.';}})
        .fail(function(xhr){$setup.find('.onboarding-error').text(getErrorMessage(xhr));});
      $setup.find('form').on('submit',function(event){event.preventDefault();var $verify=$(this).find('button');$verify.prop('disabled',true);$.ajax({url:window.apiCallUrl+'me/onboarding/mfa',method:'POST',contentType:'application/json',headers:{Authorization:'Bearer '+token,Accept:'application/json'},data:JSON.stringify({code:$(this).find('[name="code"]').val().trim()})})
        .done(function(response){$setup.remove();$panel.append($('<p class="onboarding-waiting"></p>').text(response.message||'Authenticator verified. Your account is waiting for administrator approval.'));$panel.find('.onboarding-timeline li').eq(2).addClass('is-done').find('.onboarding-status').text('✓');$panel.find('.onboarding-timeline li').eq(2).find('small').text('Completed');})
        .fail(function(xhr){$setup.find('.onboarding-error').text(getErrorMessage(xhr));$verify.prop('disabled',false);});
      });
    } else $panel.append('<p class="onboarding-waiting">Your account is waiting for administrator approval.</p>');
    $('.login-card').append($panel);
  }

  function showMfaChallenge(challengeToken, identifier) {
    setLoading(false);
    $('.login-card > :not(.eyebrow)').hide();
    var digitsHtml='';for(var i=0;i<6;i++)digitsHtml+='<input class="mfa-digit" type="text" inputmode="numeric" pattern="[0-9]" maxlength="1" aria-label="Digit '+(i+1)+' of 6" '+(i===0?'autocomplete="one-time-code"':'autocomplete="off"')+' required>';
    var $panel=$('<section class="onboarding-panel mfa-challenge"><h2>Verify it’s you</h2><p>Enter the six-digit code from your authenticator app.</p><form id="loginMfaForm"><label>Authenticator code</label><div class="mfa-code-inputs" role="group" aria-label="Six-digit authenticator code">'+digitsHtml+'</div><div class="login-error" role="alert" aria-live="polite"></div><button class="primary-btn" type="submit">Verify and sign in</button></form></section>');
    $('.login-card').append($panel);
    var $digits=$panel.find('.mfa-digit');
    $digits.on('input',function(){var index=$digits.index(this),raw=this.value.replace(/\D/g,'');if(raw.length>1){raw=raw.slice(0,6-index);for(var j=0;j<raw.length;j++)$digits.eq(index+j).val(raw[j]);$digits.eq(Math.min(index+raw.length,5)).trigger('focus');return;}this.value=raw;if(raw&&index<5)$digits.eq(index+1).trigger('focus');});
    $digits.on('keydown',function(event){var index=$digits.index(this);if(event.key==='Backspace'&&!this.value&&index>0){$digits.eq(index-1).val('').trigger('focus');}else if(event.key==='ArrowLeft'&&index>0){event.preventDefault();$digits.eq(index-1).trigger('focus');}else if(event.key==='ArrowRight'&&index<5){event.preventDefault();$digits.eq(index+1).trigger('focus');}});
    $digits.on('paste',function(event){event.preventDefault();var clipboard=(event.originalEvent.clipboardData||window.clipboardData).getData('text').replace(/\D/g,'').slice(0,6);$digits.each(function(index){this.value=clipboard[index]||'';});$digits.eq(Math.min(clipboard.length,5)).trigger('focus');});
    $digits.eq(0).trigger('focus');
    $panel.find('form').on('submit',function(event){event.preventDefault();var $submit=$(this).find('button'),$error=$panel.find('.login-error'),code=$digits.map(function(){return this.value;}).get().join('');$error.text('').removeClass('show');if(code.length!==6){$error.text('Enter all six digits from your authenticator app.').addClass('show');return;}$submit.prop('disabled',true);
      $.ajax({url:window.apiCallUrl+'me/mfa/verify',method:'POST',contentType:'application/json',headers:{Authorization:'Bearer '+challengeToken,Accept:'application/json'},data:JSON.stringify({code:code})})
        .done(function(response){var data=response.data||{};saveSession(data.access_token||data.token,data.user||{},identifier);})
        .fail(function(xhr){$panel.find('.login-error').text(getErrorMessage(xhr)).addClass('show');$submit.prop('disabled',false);$digits.val('');$digits.eq(0).trigger('focus');});
    });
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

        // MFA login deliberately returns a short-lived challenge token rather
        // than a session access token. Handle it before the normal token check.
        if (data.mfa_required && data.challenge_token) {
          showMfaChallenge(data.challenge_token, identifier);
          return;
        }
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
