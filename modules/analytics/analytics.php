<?php /* analytics module content */ ?>
<section class="page active" id="page-analytics">
  <div class="page-head">
    <div><span class="eyebrow">OPERATIONAL INTELLIGENCE</span>
      <h2>Network analytics</h2>
      <p>Service demand, clinical turnaround, revenue and regional performance in one view.</p>
    </div>
    <div class="head-actions"><select class="control-select">
        <option>Last 30 days</option>
        <option>Last quarter</option>
      </select><button class="secondary-btn demo-action" data-message="Analytics report exported">Export dashboard</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="metric-grid compact-metrics">
    <article class="metric-card"><span>Consultations completed</span>
      <h3>4,286</h3>
      <small>â†‘ 14.8% vs previous period</small>
    </article>
    <article class="metric-card"><span>Median report time</span>
      <h3>18m</h3><small>Target: under 25 minutes</small>
    </article>
    <article class="metric-card"><span>Patient satisfaction</span>
      <h3>4.7/5</h3><small>2,814 verified responses</small>
    </article>
    <article class="metric-card"><span>Collection rate</span>
      <h3>96.2%</h3><small>TZS 284.6M collected</small>
    </article>
  </div>
  <div class="ops-grid">
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Demand and completion trend</h3>
          <p>Daily consultations requested vs completed</p>
        </div><span class="pill green-pill">Healthy</span>
      </div>
      <div class="bar-chart" id="demandChart"></div>
    </article>
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Regional performance</h3>
          <p>Volume and completion rate</p>
        </div>
      </div>
      <div class="rank-list" id="regionRank"></div>
    </article>
  </div>
  <div class="ops-grid">
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Service quality</h3>
          <p>Operational performance against targets</p>
        </div>
      </div>
      <div class="progress-list">
        <div><span>ECG good-signal rate <b>96.8%</b></span><i><em style="width:96.8%"></em></i></div>
        <div><span>Consultations accepted under 3 min <b>91%</b></span><i><em style="width:91%"></em></i></div>
        <div><span>Reports delivered under 30 min <b>88%</b></span><i><em style="width:88%"></em></i></div>
        <div><span>Payment success rate <b>97.4%</b></span><i><em style="width:97.4%"></em></i></div>
      </div>
    </article>
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Management insights</h3>
          <p>Actionable prototype intelligence</p>
        </div>
      </div>
      <div class="insight-list">
        <div><span class="metric-icon teal" data-icon="activity"></span>
          <p><strong>Dar es Salaam evening demand is rising</strong><small>Add two cardiologists between 18:00â€“21:00.</small></p>
        </div>
        <div><span class="metric-icon amber" data-icon="clock"></span>
          <p><strong>12 reports exceed turnaround target</strong><small>Mostly linked to priority consultations.</small></p>
        </div>
        <div><span class="metric-icon violet" data-icon="wallet"></span>
          <p><strong>Mobile money drives 82% of collections</strong><small>M-Pesa has the highest success rate.</small></p>
        </div>
      </div>
    </article>
  </div>
</section>