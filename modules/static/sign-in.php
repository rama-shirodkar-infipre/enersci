<section class="login-screen" id="loginScreen">
  <div class="login-visual">
    <div class="visual-top brand-logo-wrap"><img src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg" alt="ENERSCI" class="enersci-logo enersci-logo-login"></div>
    <div class="hero-copy reveal">
      <span class="eyebrow light">CONNECTED CARDIAC CARE</span>
      <h1>Care that moves<br><em>at the speed of a heartbeat.</em></h1>
      <p>A unified digital platform connecting patients, ECG technology and trusted cardiologists across Tanzania.</p>
    </div>
    <div class="heart-scene" aria-hidden="true">
      <div class="heart-orbit orbit-one"></div><div class="heart-orbit orbit-two"></div>
      <svg class="heart-line" viewBox="0 0 650 220" preserveAspectRatio="none"><path d="M0 112 L118 112 L143 112 L160 72 L181 158 L205 34 L231 112 L280 112 C306 112 312 78 335 78 C358 78 365 112 390 112 L440 112 L457 92 L475 132 L493 64 L512 112 L650 112" /></svg>
      <div class="pulse-dot"></div>
    </div>
    <div class="trust-row"><span>● Secure by design</span><span>● Clinically responsible</span><span>● Built to scale</span></div>
  </div>
  <div class="login-panel">
    <div class="login-card reveal delay-1">
      <div class="mobile-brand brand-logo-wrap"><img src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg" alt="ENERSCI" class="enersci-logo enersci-logo-mobile"></div>
      <span class="eyebrow">ADMINISTRATION PORTAL</span>
      <h2>Welcome back</h2>
      <p>Sign in with your ENERSCI administrator account to continue.</p><div class="demo-login-hint"><strong>Demo access</strong><span>superadmin@enersci.co.tz</span><span>SuperAdmin@2026</span></div>
      <div id="loginError" class="login-error" role="alert" aria-live="polite"></div>
      <label for="email">Email address</label>
      <div class="input-wrap"><span data-icon="mail"></span><input id="email" type="email" autocomplete="username" value="superadmin@enersci.co.tz" placeholder="name@example.com" required></div>
      <div class="label-row"><label for="password">Password</label><a href="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>forgot-password">Forgot password?</a></div>
      <div class="input-wrap"><span data-icon="lock"></span><input id="password" type="password" autocomplete="current-password" value="SuperAdmin@2026" placeholder="Your password" required><button class="eye" id="togglePassword" type="button" aria-label="Show password"><span data-icon="eye"></span></button></div>
      <label class="check"><input id="rememberMe" type="checkbox"><span></span>Keep me signed in on this device</label>
      <button class="primary-btn" id="signIn" type="button"><span class="sign-in-label">Sign in to ENERSCI</span><span data-icon="arrow"></span></button>
      <div class="secure-note"><span data-icon="shield"></span><span><strong>Protected environment</strong><br>Secure access • Session monitoring • Audit logging</span></div>
    </div>
    <p class="login-foot">Prototype designed and powered by <a href="https://infi-pre.com" target="_blank" rel="noopener noreferrer" aria-label="Visit Infipre IT Services"><img src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/infipre-logo.png" alt="Infipre IT Services (OPC) Pvt. Ltd."></a></p>
  </div>
</section>
<form action="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>config/session.php" method="post" id="hiddenForm">
  <input type="hidden" id="token" name="token">
  <input type="hidden" id="loginUserId" name="loginUserId">
  <input type="hidden" id="loginUserRole" name="loginUserRole">
  <input type="hidden" id="loginUserName" name="loginUserName">
  <input type="hidden" id="roleName" name="roleName">
  <input type="hidden" id="hospitalId" name="hospitalId">
</form>