<section class="login-screen" id="loginScreen">
  <div class="login-visual">
    <div class="visual-top brand-logo-wrap"><img
        src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg"
        alt="ENERSCI" class="enersci-logo enersci-logo-login"></div>
    <div class="hero-copy reveal">
      <span class="eyebrow light">CONNECTED CARDIAC CARE</span>
      <h1>Care that moves<br><em>at the speed of a heartbeat.</em></h1>
      <p>A unified digital platform connecting patients, ECG technology and trusted cardiologists across Tanzania.</p>
    </div>
    <div class="heart-scene" aria-hidden="true">
      <div class="heart-orbit orbit-one"></div>
      <div class="heart-orbit orbit-two"></div>
      <svg class="heart-line" viewBox="0 0 650 220" preserveAspectRatio="none">
        <path
          d="M0 112 L118 112 L143 112 L160 72 L181 158 L205 34 L231 112 L280 112 C306 112 312 78 335 78 C358 78 365 112 390 112 L440 112 L457 92 L475 132 L493 64 L512 112 L650 112" />
      </svg>
      <div class="pulse-dot"></div>
    </div>
    <div class="trust-row"><span>● Secure by design</span><span>● Clinically responsible</span><span>● Built to
        scale</span></div>
  </div>
  <div class="login-panel">
    <div class="login-card reveal delay-1">
      <div class="mobile-brand brand-logo-wrap"><img
          src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg"
          alt="ENERSCI" class="enersci-logo enersci-logo-mobile"></div>
      <span class="eyebrow">ADMINISTRATION PORTAL</span>
      <h2>Welcome back</h2>
      <p>Sign in with your ENERSCI administrator account to continue.</p>
      <div id="loginError" class="login-error" role="alert" aria-live="polite"></div>
      <label for="email">Email address</label>
      <div class="input-wrap">
        <span data-icon="mail"></span>
        <input id="email" type="email" autocomplete="username" placeholder="name@example.com" required>
      </div>
      <div class="label-row"><label for="password">Password</label><a
          href="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>forgot-password">Forgot password?</a>
      </div>
      <div class="input-wrap"><span data-icon="lock"></span><input id="password" type="password"
          autocomplete="current-password" placeholder="Your password" required><button class="eye" id="togglePassword"
          type="button" aria-label="Show password"><span data-icon="eye"></span></button></div>
      <label class="check"><input id="rememberMe" type="checkbox"><span></span>Keep me signed in on this device</label>
      <button class="primary-btn" id="signIn" type="button"><span class="sign-in-label">Sign in to ENERSCI</span><span
          data-icon="arrow"></span></button>
      <div class="secure-note"><span data-icon="shield"></span><span><strong>Protected environment</strong><br>Secure
          access • Session monitoring • Audit logging</span></div>
    </div>
    <p class="login-foot">Prototype designed and powered by <a href="https://infi-pre.com" target="_blank"
        rel="noopener noreferrer" aria-label="Visit Infipre IT Services"><img
          src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/infipre-logo.png"
          alt="Infipre IT Services (OPC) Pvt. Ltd."></a></p>
  </div>
</section>
<style>.onboarding-mfa{margin-top:22px;padding:20px;background:#f7faff;border:1px solid #dbe4ef;border-radius:14px}.onboarding-mfa h3{margin-top:0;color:#102944}.onboarding-qr{display:grid;place-items:center;width:236px;min-height:236px;margin:18px auto;padding:8px;background:#fff;border:1px solid #dbe4ef;border-radius:12px}.onboarding-qr img,.onboarding-qr canvas{display:block;max-width:100%;height:auto}.onboarding-secret{display:block;padding:14px;background:#eef3f8;border-radius:8px;font:700 17px monospace;overflow-wrap:anywhere}.onboarding-mfa form{display:grid;gap:12px;margin-top:18px}.onboarding-mfa label{display:grid;gap:8px}.onboarding-mfa input{padding:12px;border:1px solid #cfd9e6;border-radius:8px}.mfa-challenge{max-width:500px;margin:24px auto 0}.mfa-challenge h2{margin:0 0 10px;font-size:30px;letter-spacing:-.03em;color:#172b45}.mfa-challenge>p{margin:0 0 24px;color:#687b93}.mfa-challenge form{display:grid;gap:14px}.mfa-challenge form>label{font-size:13px;font-weight:600;color:#344861}.mfa-code-inputs{display:flex;gap:10px;max-width:380px}.mfa-code-inputs .mfa-digit{box-sizing:border-box;width:52px;height:58px;padding:0;text-align:center;font-family:inherit;font-size:25px;font-weight:600;line-height:1;color:#18324e;background:#fff;border:1px solid #cbd7e5;border-radius:10px;outline:none;transition:border-color .15s,box-shadow .15s}.mfa-code-inputs .mfa-digit:focus{border-color:#3478e5;box-shadow:0 0 0 3px #3478e51a}.mfa-challenge .login-error{margin:0}.mfa-challenge .primary-btn{width:100%;margin-top:4px}@media(max-width:520px){.mfa-code-inputs{gap:7px}.mfa-code-inputs .mfa-digit{width:min(13vw,48px);height:54px;font-size:23px}}</style>
