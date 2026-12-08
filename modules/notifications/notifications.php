<?php /* notifications module content */ ?>
<section class="page active" id="page-notifications">
  <div class="page-head">
    <div><span class="eyebrow">COMMUNICATIONS</span>
      <h2>Communications centre</h2>
      <p>Transactional messages, templates and delivery performance across channels.</p>
    </div><button class="primary-small" data-modal="messageModal"><span data-icon="plus"></span> Send communication</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="metric-grid compact-metrics">
    <article class="metric-card"><span>Sent today</span>
      <h3>18,426</h3><small>Across all channels</small>
    </article>
    <article class="metric-card"><span>Delivery rate</span>
      <h3>98.4%</h3><small>â†‘ 0.7% this week</small>
    </article>
    <article class="metric-card"><span>Action rate</span>
      <h3>71.2%</h3><small>Opened or acknowledged</small>
    </article>
    <article class="metric-card"><span>Failed</span>
      <h3>296</h3><small>Queued for retry</small>
    </article>
  </div>
  <div class="ops-grid">
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Message templates</h3>
          <p>Approved patient and clinician communications</p>
        </div><button class="link-btn demo-action" data-message="Template editor opened">Manage templates</button>
      </div>
      <div class="template-grid" id="templateGrid"></div>
    </article>
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Delivery activity</h3>
          <p>Most recent system messages</p>
        </div>
      </div>
      <div class="activity-feed" id="messageFeed"></div>
    </article>
  </div>
</section>