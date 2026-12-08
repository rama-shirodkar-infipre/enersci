<?php /* users module content */ ?>
<section class="page active" id="page-users">
      <div class="page-head">
            <div><span class="eyebrow">IDENTITY & ACCESS</span>
                  <h2>Users & roles</h2>
                  <p>Administrative access, role assignments and permission governance.</p>
            </div><button class="primary-small" data-modal="userModal"><span data-icon="plus"></span> Invite user</button>
      </div>
      <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
      <div class="ops-grid access-layout">
            <article class="panel table-panel">
                  <div class="panel-title padded-title">
                        <div>
                              <h3>Platform users</h3>
                              <p>Administrative and operational access</p>
                        </div>
                        <div class="search"><span data-icon="search"></span><input id="userSearch" placeholder="Search users"></div>
                  </div>
                  <div class="table-scroll">
                        <table>
                              <thead>
                                    <tr>
                                          <th>User</th>
                                          <th>Role</th>
                                          <th>Scope</th>
                                          <th>Last active</th>
                                          <th>MFA</th>
                                          <th>Status</th>
                                          <th>Action</th>
                                    </tr>
                              </thead>
                              <tbody id="userRows"></tbody>
                        </table>
                  </div>
            </article>
            <article class="panel padded">
                  <div class="panel-title">
                        <div>
                              <h3>Role matrix</h3>
                              <p>Six controlled access profiles</p>
                        </div><button class="link-btn demo-action" data-message="Role editor opened">Edit roles</button>
                  </div>
                  <div class="role-list" id="roleList"></div>
            </article>
      </div>
</section>