<?php /* reports module content */ ?>
<section class="page active" id="page-reports">
  <div class="page-head">
    <div><span class="eyebrow">CLINICAL GOVERNANCE</span>
      <h2>Clinical reports</h2>
      <p>Review authorship, turnaround, patient delivery and follow-up actions.</p>
    </div><button class="secondary-btn demo-action" data-message="Clinical report register exported">Export register</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong>42</strong><small>Awaiting report</small></div>
    </div>
    <div><span class="metric-icon coral" data-icon="file"></span>
      <div><strong>12</strong><small>Overdue</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong>326</strong><small>Delivered today</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="activity"></span>
      <div><strong>18m</strong><small>Median turnaround</small></div>
    </div>
  </div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="reportSearch" placeholder="Search patient, report or cardiologist"></div><select class="control-select">
        <option>All report states</option>
        <option>Draft</option>
        <option>Review required</option>
        <option>Delivered</option>
      </select>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Report</th>
            <th>Patient</th>
            <th>ECG</th>
            <th>Cardiologist</th>
            <th>Finding</th>
            <th>Turnaround</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="reportRows"></tbody>
      </table>
    </div>
  </article>
</section>