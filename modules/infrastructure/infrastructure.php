<?php /* infrastructure module content */ ?>
<section class="page active" id="page-infrastructure">
  <div class="page-head">
    <div><span class="eyebrow">CONNECTED INFRASTRUCTURE</span>
      <h2>Devices & facilities</h2>
      <p>ECG inventory, assignments, health status and care-location management.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn" data-modal="facilityModal">Add facility</button><button class="primary-small" data-modal="deviceModal"><span data-icon="plus"></span> Register device</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon teal" data-icon="device"></span>
      <div><strong>451</strong><small>Registered devices</small></div>
    </div>
    <div><span class="metric-icon green" data-icon="activity"></span>
      <div><strong>428</strong><small>Connected</small></div>
    </div>
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong>7</strong><small>Degraded</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="grid"></span>
      <div><strong>28</strong><small>Facilities</small></div>
    </div>
  </div>
  <div class="ops-grid">
    <article class="panel table-panel">
      <div class="panel-title padded-title">
        <div>
          <h3>Device register</h3>
          <p>Assignment, firmware and connection health</p>
        </div>
        <div class="search"><span data-icon="search"></span><input id="deviceSearch" placeholder="Search device"></div>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Device</th>
              <th>Model / firmware</th>
              <th>Assigned to</th>
              <th>Facility</th>
              <th>Last sync</th>
              <th>Battery</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="deviceRows"></tbody>
        </table>
      </div>
    </article>
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Facilities</h3>
          <p>Connected care locations</p>
        </div>
      </div>
      <div class="facility-list" id="facilityList"></div>
    </article>
  </div>
</section>