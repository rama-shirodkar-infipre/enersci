<?php /* emergency module content */ ?>
<section class="page active" id="page-emergency">
  <div class="page-head">
    <div><span class="eyebrow">RAPID CARDIAC ASSISTANCE</span>
      <h2>Emergency & triage command</h2>
      <p>Clinically governed abnormality alerts, rapid specialist matching and accountable referral coordination.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn demo-action" data-message="Emergency register exported">Export register</button><button class="primary-small" data-emergency-new><span data-icon="plus"></span> Log emergency</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="clinical-boundary"><span data-icon="shield"></span>
    <div><strong>Clinical safety boundary</strong>
      <p>Alerts are generated from approved device indicators and configured clinical rules. They support triage and do not replace diagnosis by a qualified professional or local emergency services.</p>
    </div>
  </div>
  <div class="summary-strip emergency-summary">
    <div><span class="metric-icon coral" data-icon="activity"></span>
      <div><strong>4</strong><small>Active escalations</small></div>
    </div>
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong>01:42</strong><small>Median acknowledgement</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="stethoscope"></span>
      <div><strong>17</strong><small>Specialists available</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="grid"></span>
      <div><strong>12</strong><small>24/7 referral facilities</small></div>
    </div>
  </div>
  <div class="emergency-layout">
    <article class="panel table-panel">
      <div class="table-toolbar">
        <div class="search wide"><span data-icon="search"></span><input id="emergencySearch" placeholder="Search patient, alert, facility or referral"></div>
        <div class="tabs compact-tabs" id="emergencyTabs"><button class="active" data-emergency-filter="all">All</button><button data-emergency-filter="Critical">Critical</button><button data-emergency-filter="High">High</button><button data-emergency-filter="Resolved">Resolved</button></div>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Alert</th>
              <th>Patient / location</th>
              <th>Trigger</th>
              <th>Severity</th>
              <th>Elapsed</th>
              <th>Specialist</th>
              <th>Referral</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="emergencyRows"></tbody>
        </table>
      </div>
    </article>
    <aside class="panel padded triage-queue">
      <div class="panel-title">
        <div>
          <h3>Rapid response capacity</h3>
          <p>Live service coverage</p>
        </div>
      </div>
      <div id="triageCapacity"></div>
    </aside>
  </div>
</section>