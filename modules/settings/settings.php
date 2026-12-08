<?php /* settings module content */ ?>
<section class="page active" id="page-settings">
  <div class="page-head">
    <div><span class="eyebrow">PLATFORM GOVERNANCE</span>
      <h2>Settings & audit</h2>
      <p>Service configuration, policies, consent controls and accountable system activity.</p>
    </div><button class="primary-small demo-action" data-message="Configuration changes saved">Save configuration</button>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="settings-tabs" id="settingsTabs"><button class="active" data-panel="configuration">Configuration</button><button data-panel="audit">Audit log</button><button data-panel="consent">Consent & privacy</button><button data-panel="integrations">Integrations</button><button data-panel="languages">Languages</button></div>
  <div class="settings-panel active" data-settings-panel="configuration">
    <div class="settings-grid">
      <article class="panel padded">
        <div class="panel-title">
          <div>
            <h3>Consultation rules</h3>
            <p>Prototype service and pricing controls</p>
          </div>
        </div>
        <div class="form-grid"><label>Immediate consultation fee<input value="TZS 75,000"></label><label>Scheduled consultation fee<input value="TZS 50,000"></label><label>Assignment timeout<select>
              <option>3 minutes</option>
            </select></label><label>Report target<select>
              <option>30 minutes</option>
            </select></label></div>
      </article>
      <article class="panel padded">
        <div class="panel-title">
          <div>
            <h3>Service availability</h3>
            <p>Regions and operating parameters</p>
          </div>
        </div>
        <div class="switch-list"><label><span>Dar es Salaam<small>Full service</small></span><input type="checkbox" checked></label><label><span>Arusha<small>Full service</small></span><input type="checkbox" checked></label><label><span>Dodoma<small>Full service</small></span><input type="checkbox" checked></label><label><span>Mwanza<small>ECG + scheduled care</small></span><input type="checkbox" checked></label></div>
      </article>
    </div>
  </div>
  <div class="settings-panel" data-settings-panel="audit">
    <div class="audit-standard"><span data-icon="shield"></span>
      <div><strong>Healthcare-grade record accountability</strong>
        <p>Append-only event history with actor, purpose, source, outcome, trace ID, record provenance and patient-linked access accounting.</p>
      </div><span class="pill green-pill">Integrity monitored</span>
    </div>
    <article class="panel table-panel">
      <div class="table-toolbar">
        <div class="search wide"><span data-icon="search"></span><input id="auditSearch" placeholder="Search actor, event, record or trace ID"></div><select class="control-select" id="auditTypeFilter">
          <option value="all">All record types</option>
          <option>Patient</option>
          <option>Cardiologist</option>
          <option>Consultation</option>
          <option>ECG</option>
          <option>Payment</option>
          <option>Clinical report</option>
          <option>Communication</option>
          <option>Support ticket</option>
          <option>User</option>
          <option>Device</option>
          <option>Facility</option>
        </select><button class="filter-btn demo-action" data-message="Audit log exported">Export audit log</button>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Actor</th>
              <th>Role</th>
              <th>Event</th>
              <th>Record</th>
              <th>Result</th>
              <th>Source</th>
              <th>History</th>
            </tr>
          </thead>
          <tbody id="auditRows"></tbody>
        </table>
      </div>
    </article>
  </div>
  <div class="settings-panel" data-settings-panel="consent">
    <div class="settings-grid">
      <article class="panel padded">
        <div class="panel-title">
          <div>
            <h3>Patient consent</h3>
            <p>Current approved consent versions</p>
          </div>
        </div>
        <div class="policy-list">
          <div><strong>Terms of care</strong><span>v2.1 â€¢ Effective 01 Nov 2026</span><button class="link-btn demo-action" data-message="Consent document opened">View</button></div>
          <div><strong>ECG data processing</strong><span>v1.4 â€¢ Effective 15 Oct 2026</span><button class="link-btn demo-action" data-message="Consent document opened">View</button></div>
          <div><strong>Teleconsultation consent</strong><span>v1.2 â€¢ Effective 01 Oct 2026</span><button class="link-btn demo-action" data-message="Consent document opened">View</button></div>
        </div>
      </article>
      <article class="panel padded">
        <div class="panel-title">
          <div>
            <h3>Privacy controls</h3>
            <p>Operational data-protection settings</p>
          </div>
        </div>
        <div class="switch-list"><label><span>Require consent before ECG<small>Applied to all patients</small></span><input type="checkbox" checked></label><label><span>Mask data in exports<small>Unless specifically authorised</small></span><input type="checkbox" checked></label><label><span>Session timeout<small>15 minutes of inactivity</small></span><input type="checkbox" checked></label></div>
      </article>
    </div>
  </div>
  <div class="settings-panel" data-settings-panel="integrations">
    <div class="integration-grid" id="integrationGrid"></div>
  </div>
  <div class="settings-panel" data-settings-panel="languages">
    <div class="language-admin-head">
      <div><span class="eyebrow">MULTILINGUAL PLATFORM</span>
        <h3>Language management</h3>
        <p>Control the default language, enabled languages and translation readiness across web and mobile applications.</p>
      </div><button class="primary-small" id="addPlatformLanguage"><span data-icon="plus"></span>Add language</button>
    </div>
    <div class="language-summary">
      <article><strong>3</strong><span>Enabled languages</span></article>
      <article><strong>Kiswahili</strong><span>Primary language</span></article>
      <article><strong>96%</strong><span>Translation coverage</span></article>
      <article><strong>2</strong><span>Applications synchronised</span></article>
    </div>
    <div class="language-register" id="languageRegister"></div>
    <div class="language-admin-note"><span data-icon="shield"></span>
      <div><strong>Controlled publishing workflow</strong>
        <p>New or edited translations remain in draft until an authorised administrator reviews and publishes them. Every change creates an audit-history entry.</p>
      </div>
    </div>
  </div>
</section>