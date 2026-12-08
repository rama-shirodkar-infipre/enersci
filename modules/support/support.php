<?php /* support module content */ ?>
<section class="page active" id="page-support">
  <div class="page-head">
    <div><span class="eyebrow">SERVICE OPERATIONS</span>
      <h2>Support & issue management</h2>
      <p>Patient, cardiologist and device cases with accountable service levels.</p>
    </div><button class="primary-small" data-modal="ticketModal"><span data-icon="plus"></span> Create ticket</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="summary-strip">
    <div><span class="metric-icon coral" data-icon="support"></span>
      <div><strong>7</strong><small>Critical open</small></div>
    </div>
    <div><span class="metric-icon amber" data-icon="clock"></span>
      <div><strong>23</strong><small>Due today</small></div>
    </div>
    <div><span class="metric-icon blue" data-icon="device"></span>
      <div><strong>16</strong><small>Device cases</small></div>
    </div>
    <div><span class="metric-icon teal" data-icon="check"></span>
      <div><strong>92%</strong><small>Within SLA</small></div>
    </div>
  </div>
  <div class="kanban" id="ticketBoard"></div>
</section>