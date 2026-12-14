<section class="page active module-master-page" id="page-module-master">
  <div class="page-head">
    <div><span class="eyebrow">SIDEBAR CONFIGURATION</span><h2>Module Master</h2><p>Add modules to the platform menu and activate or deactivate existing modules.</p></div>
    <div class="module-master-actions"><button class="primary-small" type="button" id="openModuleModal">Add module</button><a class="secondary-btn" href="<?php echo htmlspecialchars($siteUrl . 'users', ENT_QUOTES, 'UTF-8'); ?>">Back to Users & roles</a></div>
  </div>
  <article class="panel table-panel" id="moduleManagementPanel"></article>
  <div class="modal" id="moduleCreateModal" aria-hidden="true">
    <div class="modal-card module-create-modal-card">
      <div class="modal-head"><div><span class="eyebrow">MODULE MASTER</span><h3 id="moduleModalTitle">Add sidebar module</h3></div><button type="button" id="closeModuleModal" aria-label="Close">X</button></div>
      <form id="moduleCreateForm">
        <div class="modal-body"><div class="form-grid module-modal-grid">
          <label>Stable key<input name="key" placeholder="e.g. quality-reports" pattern="[a-z][a-z0-9_-]*" required></label>
          <label>Display name<input name="display_name" placeholder="e.g. Quality reports" required></label>
          <label>Page route<input name="page_key" placeholder="e.g. reports" pattern="[a-z][a-z0-9_-]*"><small>Leave empty if this module should not appear in the sidebar.</small></label>
          <label>Sidebar group<select name="nav_group"><option value="">No sidebar group</option><option>OVERVIEW</option><option>CARE NETWORK</option><option>OPERATIONS</option><option>SYSTEM</option></select></label>
          <label>Icon<select name="icon_name"><option value="grid">Grid</option><option value="users">Users</option><option value="activity">Activity</option><option value="video">Video</option><option value="stethoscope">Specialist</option><option value="device">Device</option><option value="support">Support</option><option value="bell">Bell</option><option value="wallet">Wallet</option><option value="file">File</option><option value="settings">Settings</option></select></label>
        </div><p class="module-create-error" id="moduleCreateError" role="alert"></p></div>
        <div class="modal-foot"><button class="secondary-btn" type="button" id="cancelModuleModal">Cancel</button><button class="primary-small" type="submit" id="moduleSubmitButton">Add module</button></div>
      </form>
    </div>
  </div>
</section>