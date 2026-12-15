(function(){
  var form=document.getElementById('passwordSetupForm');if(!form)return;
  var query=new URLSearchParams(window.location.search);form.elements.email.value=query.get('email')||'';
  var token=query.get('token')||'';var api=window.apiCallUrl;
  function message(text,isError){var node=document.querySelector('#passwordSetupForm .onboarding-error');node.textContent=text;node.style.color=isError?'#b42318':'#16856a';}
  function headers(bearer){return {Accept:'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})};}
  function showAuthenticator(bearer){
    var section=document.getElementById('authenticatorSetup');section.hidden=false;
    section.innerHTML='<h2>Connect an authenticator app</h2><p>Scan this QR code with Google Authenticator, Microsoft Authenticator, 1Password, or another TOTP app.</p><div class="totp-qr" id="totpQr" role="img" aria-label="Authenticator setup QR code">Loading QR code…</div><p class="totp-help">If you cannot scan it, enter this setup key manually. Keep it private.</p><code class="totp-secret" id="totpSecret">Loading…</code><form id="totpVerifyForm"><label>Authenticator code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><p class="onboarding-error" role="alert"></p><button type="submit">Verify authenticator</button></form>';
    window.jQuery.ajax({url:api+'me/onboarding/mfa/setup',method:'POST',headers:headers(bearer),contentType:'application/json',data:'{}'})
      .done(function(response){document.getElementById('totpSecret').textContent=response.data.secret;var qr=document.getElementById('totpQr');if(window.QRCode){qr.textContent='';new QRCode(qr,{text:response.data.otpauth_uri,width:220,height:220,colorDark:'#10243b',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});}else{qr.textContent='QR code generator could not load. Use the setup key below.';}})
      .fail(function(xhr){section.querySelector('.onboarding-error').textContent=xhr.responseJSON&&xhr.responseJSON.message||'Could not start authenticator setup.';});
    section.addEventListener('submit',function(event){if(event.target.id!=='totpVerifyForm')return;event.preventDefault();var verify=event.target;var button=verify.querySelector('button');var error=verify.querySelector('.onboarding-error');button.disabled=true;error.textContent='';
      window.jQuery.ajax({url:api+'me/onboarding/mfa',method:'POST',headers:headers(bearer),contentType:'application/json',data:JSON.stringify({code:verify.elements.code.value.trim()})})
        .done(function(response){form.hidden=true;section.innerHTML='<h2>Setup complete</h2><p id="setupCompleteMessage"></p><a href="'+window.siteUrl+'sign-in">Go to sign in</a>';section.querySelector('#setupCompleteMessage').textContent=response.message||'Your authenticator is verified. Your account is waiting for administrator approval.';})
        .fail(function(xhr){error.textContent=xhr.responseJSON&&xhr.responseJSON.message||'Could not verify the authenticator code.';button.disabled=false;});
    });
  }
  form.addEventListener('submit',function(event){event.preventDefault();var button=form.querySelector('button');button.disabled=true;message('',false);
    window.jQuery.ajax({url:api+'reset-password',method:'POST',headers:headers(),contentType:'application/json',data:JSON.stringify({email:form.elements.email.value.trim(),token:token,password:form.elements.password.value,password_confirmation:form.elements.password_confirmation.value})})
      .done(function(response){if(response.data&&response.data.onboarding_only){form.hidden=true;if(response.data.mfa_required&&response.data.access_token){showAuthenticator(response.data.access_token);}else{var done=document.getElementById('passwordSetupComplete');done.hidden=false;document.getElementById('passwordSetupCompleteMessage').textContent=response.message||'Your password is set. Your account is waiting for administrator approval.';}}else{message(response.message||'Password updated. You can sign in now.',false);button.disabled=false;}})
      .fail(function(xhr){message(xhr.responseJSON&&xhr.responseJSON.message||'The setup link may have expired. Request another email.',true);button.disabled=false;});
  });
  if(!token){message('This setup link is missing its token. Request a new invitation email.',true);}
})();
