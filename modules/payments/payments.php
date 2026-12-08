<?php /* payments module content */ ?>
<section class="page active" id="page-payments">
  <div class="page-head">
    <div><span class="eyebrow">FINANCIAL OPERATIONS</span>
      <h2>Payments & settlements</h2>
      <p>Patient collections, refunds, provider fees and cardiologist payouts.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn" id="openReconciliation">Reconcile</button><button class="primary-small" id="prepareSettlement">Prepare settlement</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="metric-grid compact-metrics">
    <article class="metric-card"><span>Collected this month</span>
      <h3>TZS 284.6M</h3><small>96.2% collection rate</small>
    </article>
    <article class="metric-card"><span>Pending settlement</span>
      <h3>TZS 38.2M</h3><small>48 cardiologist payouts</small>
    </article>
    <article class="metric-card"><span>Refunds pending</span>
      <h3>TZS 1.8M</h3><small>12 cases under review</small>
    </article>
    <article class="metric-card"><span>Failed transactions</span>
      <h3>27</h3><small>0.6% of attempts</small>
    </article>
  </div>
  <div class="ops-grid payment-split">
    <article class="panel table-panel">
      <div class="panel-title padded-title">
        <div>
          <h3>Recent transactions</h3>
          <p>Patient payment lifecycle</p>
        </div><select class="control-select">
          <option>All providers</option>
          <option>M-Pesa</option>
          <option>Airtel Money</option>
          <option>Card</option>
        </select>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Transaction</th>
              <th>Patient</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody id="paymentRows"></tbody>
        </table>
      </div>
    </article>
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Settlement queue</h3>
          <p>Ready for finance approval</p>
        </div><span class="pill amber-pill">48 pending</span>
      </div>
      <div class="settlement-list" id="settlementList"></div>
    </article>
  </div>
</section>