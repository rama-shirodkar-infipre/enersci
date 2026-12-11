<header class="topbar">
  <button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Open navigation menu" aria-controls="sidebar" aria-expanded="false"><span data-icon="menu"></span></button>
  <div class="breadcrumb"><span>ENERSCI</span><b>/</b><strong id="crumb">Command centre</strong></div>
  <div class="current-role-chip"><span data-icon="shield"></span><div><small>ACTIVE ROLE</small><strong><?php echo htmlspecialchars($_SESSION['roleName'] ?? 'Administrator', ENT_QUOTES, 'UTF-8'); ?></strong></div></div>
  <div class="top-actions">
    <label class="language-control" data-no-i18n><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg><select id="platformLanguageSelector" aria-label="Language"><option value="en">EN · English</option><option value="sw">SW · Kiswahili</option></select></label>
    <div class="search"><span data-icon="search"></span><input id="globalSearch" placeholder="Search patient, ECG or consultation..."><kbd>&#8984; K</kbd></div>
    <button class="icon-btn" id="notifyBtn" type="button" aria-label="Notifications"><span data-icon="bell"></span><i></i></button>
    <button class="help-btn" type="button"><span data-icon="support"></span><span>Help centre</span></button>
  </div>
</header>
