<main class="onboarding-page"><section class="onboarding-card">
  <a href="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>sign-in">ENERSCI</a>
  <h1>Request an account setup link</h1><p>Enter your work email. If an account is registered, we’ll email a secure password setup link.</p>
  <form id="forgotPasswordForm"><label>Work email<input name="email" type="email" autocomplete="email" required></label><p class="onboarding-error" role="alert"></p><button type="submit">Send setup link</button></form>
  <a href="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>sign-in">Return to sign in</a>
</section></main>
<style>.onboarding-page{min-height:100vh;display:grid;place-items:center;padding:24px;background:#f3f7fc}.onboarding-card{width:min(100%,520px);padding:36px;background:white;border:1px solid #dbe4ef;border-radius:20px;box-shadow:0 18px 50px #17365b18}.onboarding-card h1{font-size:28px;color:#102944}.onboarding-card p{color:#65758b;line-height:1.6}.onboarding-card label{display:grid;gap:8px;color:#344861}.onboarding-card input{width:100%;padding:12px;border:1px solid #cfd9e6;border-radius:8px}.onboarding-card button{padding:12px 18px;border:0;border-radius:9px;background:#2879d8;color:#fff;font-weight:700;cursor:pointer}.onboarding-card a{display:inline-block;margin:8px 12px 8px 0;color:#2869bf}.onboarding-error{color:#b42318!important}</style>
