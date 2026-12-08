<?php /* specialists module content */ ?>
<section class="page active" id="page-specialists">
  <div class="page-head">
    <div><span class="eyebrow">MULTI-LEVEL CLINICAL NETWORK</span>
      <h2>Specialist services</h2>
      <p>Route care by clinical need, verified expertise, availability, language and transparent consultation fee.</p>
    </div><button class="primary-small" data-specialist-rules><span data-icon="settings"></span> Routing rules</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="specialist-tiers" id="specialistTiers"></div>
  <article class="panel table-panel">
    <div class="table-toolbar">
      <div class="search wide"><span data-icon="search"></span><input id="specialistSearch" placeholder="Search specialist, expertise, language or region"></div><select class="control-select" id="specialistLevel">
        <option value="all">All service levels</option>
        <option>Rapid medical review</option>
        <option>Consultant cardiology</option>
        <option>Advanced cardiac specialist</option>
      </select><button class="filter-btn demo-action" data-message="Specialist availability exported"><span data-icon="download"></span> Export</button>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Specialist</th>
            <th>Service level</th>
            <th>Expertise</th>
            <th>Region / language</th>
            <th>Availability</th>
            <th>Response</th>
            <th>Fee</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="specialistRows"></tbody>
      </table>
    </div>
  </article>
</section>