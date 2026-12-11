<?php /* facilities module content */ ?>
<section class="page active" id="page-facilities">
  <div class="page-head">
    <div>
      <span class="eyebrow">CONNECTED CARE LOCATIONS</span>
      <h2>Hospital, medical centre &amp; dispensary network</h2>
      <p>Location-aware referral capability, institutional ECG services and remote specialist support.</p>
    </div>
    <div class="head-actions">
      <button type="button" class="secondary-btn" id="facilityExportBtn"><span data-icon="download"></span> Export directory</button>
      <button type="button" class="primary-small" id="onboardFacilityBtn"><span data-icon="plus"></span> Onboard facility</button>
    </div>
  </div>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="summary-strip">
    <div>
      <span class="metric-icon blue" data-icon="grid"></span>
      <div><strong id="facConnectedCount">0</strong><small>Connected facilities</small></div>
    </div>
    <div>
      <span class="metric-icon coral" data-icon="activity"></span>
      <div><strong id="facVerifiedCount">0</strong><small>Verified facilities</small></div>
    </div>
    <div>
      <span class="metric-icon teal" data-icon="device"></span>
      <div><strong id="facDevicesCount">0</strong><small>Institutional devices</small></div>
    </div>
    <div>
      <span class="metric-icon violet" data-icon="video"></span>
      <div><strong id="facAcceptingCount">0</strong><small>Accepting patients</small></div>
    </div>
  </div>

  <div class="facility-map-panel panel">
    <div class="facility-map-copy">
      <span class="eyebrow">LOCATION-BASED DIRECTORY</span>
      <h3>Care coverage across Tanzania</h3>
      <p>Select a facility to review cardiac capability, contact information, institutional devices and specialist affiliations.</p>
      <div class="facility-map-legend" id="facilityTypeLegend"></div>
    </div>
    <div class="tz-network-map" id="facilityRegionMap"></div>
  </div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide">
        <span data-icon="search"></span>
        <input type="search" id="facilitySearch" placeholder="Search facility, region or service">
      </div>
      <select class="control-select" id="facilityTypeFilter">
        <option value="all">All facility types</option>
      </select>
      <select class="control-select" id="facilityStatusFilter">
        <option value="all">All statuses</option>
        <option value="verified">Verified</option>
        <option value="pending">Pending verification</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>

    <div class="login-error" id="facilityListError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Facility</th>
            <th>Type / region</th>
            <th>Capabilities</th>
            <th>Devices</th>
            <th>Specialist support</th>
            <th>Referral status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="facilityNetworkRows"></tbody>
      </table>
    </div>

    <div class="table-foot">
      <span id="facilityPageInfo">Showing <strong>0</strong> of 0 facilities</span>
      <div>
        <button type="button" id="facilityPrevBtn" disabled>&lsaquo; Prev</button>
        <span id="facilityPageIndicator">Page 1 of 1</span>
        <button type="button" id="facilityNextBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="profile-modal" id="profileModal" aria-hidden="true" role="dialog" aria-modal="true">
  <div class="profile-shell">
    <header class="profile-head">
      <div class="profile-identity" id="profileIdentity"></div>
      <div class="profile-head-actions">
        <span class="integrity-chip" id="profileBadge"><i></i> Facility</span>
        <button type="button" id="closeProfile" aria-label="Close facility">&times;</button>
      </div>
    </header>
    <nav class="profile-tabs" id="profileTabs">
      <button type="button" class="active" data-profile-tab="overview">Overview</button>
      <button type="button" data-profile-tab="capabilities">Capabilities</button>
      <button type="button" data-profile-tab="hours">Operating hours</button>
      <button type="button" data-profile-tab="doctors">Doctors</button>
      <button type="button" data-profile-tab="devices">Devices</button>
    </nav>
    <main class="profile-content" id="profileContent"></main>
    <footer class="profile-foot">
      <div id="profileVerifyActions"></div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="secondary-btn" id="profileEditBtn">Edit details</button>
        <button type="button" class="secondary-btn" id="profileHistoryBtn">History</button>
        <button type="button" class="secondary-btn" id="profileCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div>
        <span class="eyebrow" id="modalEyebrow">FACILITY NETWORK</span>
        <h3 id="modalTitle">Onboard facility</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit">Save facility</button>
      </div>
    </form>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div>
        <span class="eyebrow" id="historyType">FACILITY</span>
        <h2 id="historyTitle">Record</h2>
        <p id="historySubtitle"></p>
      </div>
      <div class="history-head-actions">
        <span class="integrity-chip"><i></i> Append-only trail</span>
        <button type="button" id="closeHistory" aria-label="Close history">&times;</button>
      </div>
    </header>
    <div class="history-summary" id="historySummary"></div>
    <nav class="history-tabs" id="historyTabs">
      <button type="button" class="active" data-history-tab="overview">Overview</button>
      <button type="button" data-history-tab="timeline">Complete timeline</button>
      <button type="button" data-history-tab="changes">Field changes</button>
      <button type="button" data-history-tab="access">Access &amp; disclosures</button>
      <button type="button" data-history-tab="related">Related records</button>
    </nav>
    <main class="history-content" id="historyContent"></main>
  </div>
</div>
