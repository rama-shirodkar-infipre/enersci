<?php /* cardiologists module content */ ?>
<section class="page active" id="page-cardiologists">
  <div class="page-head">
    <div><span class="eyebrow">CLINICAL NETWORK</span>
      <h2>Cardiologist management</h2>
      <p>Credential verification, availability, assignments and performance oversight.</p>
    </div><button class="primary-small" id="addDoctorBtn" type="button" hidden><span data-icon="plus"></span> Add cardiologist</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <div class="summary-strip">
    <div><span class="metric-icon teal" data-icon="stethoscope"></span>
      <div><strong id="verifiedDoctorsCount">0</strong><small>Verified</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="video"></span>
      <div><strong id="availableDoctorsCount">0</strong><small>Available now</small></div>
    </div>
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong id="pendingDoctorsCount">0</strong><small>Awaiting verification</small></div>
    </div>
    <div><span class="metric-icon violet" data-icon="chart"></span>
      <div><strong id="avgRatingDoctors">—</strong><small>Average rating</small></div>
    </div>
  </div>

  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="doctorSearch" placeholder="Search doctor, specialty, licence or region"></div>
      <select class="control-select" id="doctorFilter" aria-label="Filter by verification status">
        <option value="all" selected>All statuses</option>
        <option value="pending">Pending verification</option>
        <option value="verified">Verified</option>
        <option value="unverified">Unverified</option>
        <option value="rejected">Rejected</option>
      </select>
      <button class="filter-btn" id="exportDoctorsBtn" type="button"><span data-icon="download"></span> Export</button>
    </div>

    <div class="login-error" id="doctorListError" role="alert"></div>

    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Cardiologist</th>
            <th>Licence</th>
            <th>Region</th>
            <th>Availability</th>
            <th>Consultations</th>
            <th>Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="doctorRows"></tbody>
      </table>
    </div>
    <div class="table-foot">
      <span id="doctorPageInfo">Showing <strong>0</strong> of 0 cardiologists</span>
      <div>
        <button type="button" id="doctorPrevBtn" disabled>&lsaquo; Prev</button>
        <span id="doctorPageIndicator">Page 1 of 1</span>
        <button type="button" id="doctorNextBtn" disabled>Next &rsaquo;</button>
      </div>
    </div>
  </article>
</section>

<div class="profile-modal" id="profileModal" aria-hidden="true" role="dialog" aria-modal="true">
  <div class="profile-shell">
    <header class="profile-head">
      <div class="profile-identity" id="profileIdentity"></div>
      <div class="profile-head-actions">
        <span class="integrity-chip" id="profileBadge"><i></i> Pending</span>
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
      <div><span class="eyebrow" id="recordEyebrow">CREDENTIAL DOCUMENT</span>
        <h2 id="recordTitle">Document</h2>
        <p id="recordSubtitle"></p>
      </div>
      <button type="button" id="closeRecord" aria-label="Close document">&times;</button>
    </header>
    <main class="record-content" id="recordContent"></main>
    <footer class="record-foot">
      <span><i></i> ENERSCI credential verification</span>
      <div id="recordActions">
        <button type="button" class="secondary-btn" id="recordCloseButton">Close</button>
      </div>
    </footer>
  </div>
</div>

<div class="history-modal" id="historyModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="historyTitle">
  <div class="history-shell">
    <header class="history-head">
      <div><span class="eyebrow" id="historyType">CARDIOLOGIST</span>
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
