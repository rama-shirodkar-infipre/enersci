<?php /* users module content */ ?>
<section class="page active" id="page-users">
      <div class="page-head">
            <div><span class="eyebrow">IDENTITY & ACCESS</span>
                  <h2>Users & roles</h2>
                  <p>Administrative access, role assignments and permission governance.</p>
            </div><button class="primary-small" data-modal="userModal"><span data-icon="plus"></span> Invite user</button>
      </div>
      <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
      <div class="ops-grid access-layout"><article class="panel table-panel"><div class="panel-title padded-title"><div><h3>Platform users</h3><p>Administrative and operational access</p></div><div class="search"><span data-icon="search"></span><input id="userSearch" placeholder="Search users"></div></div><div class="table-scroll"><table><thead><tr><th>User</th><th>Role</th><th>Scope</th><th>Last active</th><th>MFA</th><th>Status</th><th>Action</th></tr></thead><tbody id="userRows"></tbody></table></div></article><article class="panel padded"><div class="panel-title"><div><h3>Role matrix</h3><p>Six controlled access profiles</p></div><button class="link-btn demo-action" data-message="Role editor opened">Edit roles</button></div><div class="role-list" id="roleList"></div></article></div>
      <article class="panel table-panel permission-matrix-panel" id="permissionMatrixPanel"></article>
      <div class="modal" id="userInviteModal" aria-hidden="true">
            <div class="modal-card">
                  <div class="modal-head"><div><span class="eyebrow">IDENTITY & ACCESS</span><h3>Invite platform user</h3></div><button type="button" id="closeUserInvite" aria-label="Close">×</button></div>
                  <form id="userInviteForm">
                        <div class="modal-body"><div class="form-grid">
                              <label>Full name<input name="name" type="text" required></label>
                              <label>Work email<input name="email" type="email" required></label>
                              <label>Role<select name="role" required><option>Super Administrator</option><option>Financial Administrator</option><option>Cardiologist Coordinator</option><option>Patient Support Coordinator</option><option>Device & Facility Administrator</option><option>Audit & Compliance Officer</option></select></label>
                              <label>Scope<select name="scope" required><option>All regions</option><option>Dar es Salaam</option><option>Arusha</option><option>Dodoma</option><option>Mwanza</option><option>Zanzibar</option></select></label>
                              <label>Require MFA<select name="mfa" required><option>Yes</option><option>No</option></select></label>
                        </div><p class="demo-disclaimer"><strong>Demonstration workflow:</strong> the invitation is not sent or saved.</p></div>
                        <div class="modal-foot"><button type="button" class="secondary-btn" id="cancelUserInvite">Cancel</button><button type="submit" class="primary-small">Prepare invitation</button></div>
                  </form>
            </div>
      </div>
      <div class="modal" id="roleDialog" aria-hidden="true">
            <div class="modal-card">
                  <div class="modal-head"><div><span class="eyebrow" id="roleDialogEyebrow">ROLE MANAGEMENT</span><h3 id="roleDialogTitle">Role</h3></div><button type="button" id="closeRoleDialog" aria-label="Close">×</button></div>
                  <form id="roleEditorForm"><div class="modal-body" id="roleDialogBody"></div><div class="modal-foot" id="roleDialogFoot"></div></form>
            </div>
      </div>
      <div class="history-modal" id="historyModal" aria-hidden="true">
            <div class="history-shell">
                  <header class="history-head"><div><span class="eyebrow" id="historyType">RECORD HISTORY</span><h2 id="historyTitle">Record</h2><p id="historySubtitle"></p></div><div class="history-head-actions"><span class="integrity-chip"><i></i> Append-only trail</span><button type="button" id="closeHistory" aria-label="Close history">×</button></div></header>
                  <div class="history-summary" id="historySummary"></div>
                  <nav class="history-tabs" id="historyTabs" aria-label="History views"><button type="button" class="active" data-history-tab="overview">Overview</button><button type="button" data-history-tab="timeline">Complete timeline</button><button type="button" data-history-tab="changes">Field changes</button><button type="button" data-history-tab="access">Access &amp; disclosures</button><button type="button" data-history-tab="related">Related records</button></nav>
                  <main class="history-content" id="historyContent"></main>
            </div>
      </div>
</section>
