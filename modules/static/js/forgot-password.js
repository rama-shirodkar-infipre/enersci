(function(){
  var form=document.getElementById('forgotPasswordForm');if(!form)return;
  form.addEventListener('submit',function(event){event.preventDefault();var button=form.querySelector('button');var error=form.querySelector('.onboarding-error');button.disabled=true;error.textContent='';
    window.jQuery.ajax({url:window.apiCallUrl+'forgot-password',method:'POST',contentType:'application/json',data:JSON.stringify({email:form.elements.email.value.trim()})})
      .done(function(response){error.textContent=response.message||'If your account exists, a setup link is on its way.';error.style.color='#16856a';})
      .fail(function(xhr){error.textContent=xhr.responseJSON&&xhr.responseJSON.message||'Could not send the email. Please try again.';})
      .always(function(){button.disabled=false;});
  });
})();
