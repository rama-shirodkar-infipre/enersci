<?php /* patients module content */ ?>
<section class="page active" id="page-patients">
  <div class="page-head">
    <div><span class="eyebrow">CARE NETWORK</span>
      <h2>Patient management</h2>
      <p>Search, review and support every patient across the network.</p>
    </div><button class="primary-small" id="addPatient" type="button" data-module-action="patients:add"><span data-icon="plus"></span> Register patient</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="summary-strip">
    <div><span class="metric-icon blue" data-icon="users"></span>
      <div><strong id="totalPatientsCount">0</strong><small>Total patients</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong id="verifiedPatientsCount">0</strong><small>Verified identity</small></div>
    </div>
    <div><span class="metric-icon violet" data-icon="clock"></span>
      <div><strong id="unverifiedPatientsCount">0</strong><small>Pending verification</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="activity"></span>
      <div><strong id="rejectedPatientsCount">0</strong><small>Rejected</small></div>
    </div>
  </div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="patientSearch" placeholder="Search by patient name, email or phone"></div>
      <select class="control-select" id="identityStatusFilter" aria-label="Filter by identity status">
        <option value="">All identity statuses</option>
        <option value="verified">Verified</option>
        <option value="unverified">Unverified</option>
        <option value="rejected">Rejected</option>
      </select>
      <select class="control-select" id="regionFilter" aria-label="Filter by region">
        <option value="">All regions</option>
      </select>
    </div>

    <div class="login-error" id="patientListError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Patient ID</th>
            <th>Region</th>
            <th>Registered</th>
            <th>Identity status</th>
            <th>Account</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="patientRows"></tbody>
      </table>
    </div>
    <div class="table-foot">
      <span id="patientPageInfo">Showing <strong>0</strong> of 0 patients</span>
      <div>
        <button type="button" id="patientPrevBtn" disabled>&lsaquo; Prev</button>
        <span id="patientPageIndicator">Page 1 of 1</span>
        <button type="button" id="patientNextBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="modal" id="actionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div><span class="eyebrow" id="modalEyebrow">PATIENT ONBOARDING</span>
        <h3 id="modalTitle">Register a patient</h3>
      </div>
      <button type="button" id="closeModal" aria-label="Close modal">&times;</button>
    </div>
    <form id="modalForm" novalidate>
      <div class="modal-body" id="modalBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelModal">Cancel</button>
        <button type="submit" class="primary-small" id="modalSubmit" data-module-action="patients:add">Register patient</button>
      </div>
    </form>
  </div>
</div>

<div class="profile-modal" id="profileModal" aria-hidden="true" role="dialog" aria-modal="true">
  <div class="profile-shell">
    <header class="profile-head">
      <div class="profile-identity" id="profileIdentity"></div>
      <div class="profile-head-actions">
        <span class="integrity-chip" id="profileBadge"><i></i> Verified record</span>
        <button type="button" id="closeProfile" aria-label="Close profile">&times;</button>
      </div>
    </header>
    <nav class="profile-tabs" id="profileTabs">
      <button type="button" class="active" data-profile-tab="overview">Overview</button>
      <button type="button" data-profile-tab="care">Care &amp; credentials</button>
      <button type="button" data-profile-tab="activity">Activity</button>
      <button type="button" data-profile-tab="documents">Documents</button>
    </nav>
    <main class="profile-content" id="profileContent"></main>
    <footer class="profile-foot">
      <div id="profileVerifyActions"></div>
      <div>
        <button type="button" class="secondary-btn" id="profileCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="record-modal" id="recordModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="recordTitle">
  <div class="record-shell">
    <header class="record-head">
      <div><span class="eyebrow" id="recordEyebrow">CONTROLLED DOCUMENT</span>
        <h2 id="recordTitle">Document</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close document">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI controlled document</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div><span class="eyebrow" id="historyType">PATIENT</span>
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
