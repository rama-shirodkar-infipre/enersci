<aside class="sidebar" id="sidebar">
      <div class="side-brand"><span class="side-brand-logo"><img src="<?php echo htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8'); ?>assets/images/enersci-logo.jpeg" alt="ENERSCI"></span><div><strong>ENERSCI</strong><small>Cardiac Care</small></div><button class="close-side" id="closeSide" type="button" aria-label="Close navigation menu">×</button></div>
      <div class="live-chip"><i></i> Platform operational</div>
      <nav id="nav" data-active-page="<?php echo htmlspecialchars($templateActivePage ?? 'dashboard', ENT_QUOTES, 'UTF-8'); ?>"><span class="nav-label">Loading your modules...</span></nav>
      <div class="side-profile"><div class="avatar">R</div><div><strong><?php echo htmlspecialchars($_SESSION['loginUserName'] ?? 'User', ENT_QUOTES, 'UTF-8'); ?></strong><small><?php echo htmlspecialchars($_SESSION['roleName'] ?? 'Administrator', ENT_QUOTES, 'UTF-8'); ?></small></div><button id="signOutBtn" class="side-sign-out" type="button" aria-label="Sign out"><span data-icon="arrow"></span><b>Sign out</b></button></div>
    </aside>
