<?php /* settings module content */ ?>
<section class="page active" id="page-settings">
  <div class="page-head">
    <div><span class="eyebrow">PLATFORM GOVERNANCE</span>
      <h2>Settings & audit</h2>
      <p>Service configuration, policies, consent controls and accountable system activity.</p>
    </div><button class="primary-small" id="savePlatformConfiguration">Save configuration</button>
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
        <div class="form-grid"><label>Immediate consultation fee<input data-settings-field="immediate_fee" value="TZS 75,000"></label><label>Scheduled consultation fee<input data-settings-field="scheduled_fee" value="TZS 50,000"></label><label>Assignment timeout<select data-settings-field="assignment_timeout">
              <option>3 minutes</option>
            </select></label><label>Report target<select data-settings-field="report_target">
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
        <div class="switch-list" id="regionServiceAvailability"><label><span>Dar es Salaam<small>Full service</small></span><input type="checkbox" data-region-name="Dar es Salaam" checked></label><label><span>Arusha<small>Full service</small></span><input type="checkbox" data-region-name="Arusha" checked></label><label><span>Dodoma<small>Full service</small></span><input type="checkbox" data-region-name="Dodoma" checked></label><label><span>Mwanza<small>ECG + scheduled care</small></span><input type="checkbox" data-region-name="Mwanza" checked></label></div>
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
        </select><button class="filter-btn" id="exportAuditLog">Export audit log</button>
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
        <div class="policy-list" id="policyList"><div><strong>Loading consent policies...</strong></div></div>
      </article>
      <article class="panel padded">
        <div class="panel-title">
          <div>
            <h3>Privacy controls</h3>
            <p>Operational data-protection settings</p>
          </div>
        </div>
        <div class="switch-list" id="privacyControls"><label><span>Require consent before ECG<small>Applied to all patients</small></span><input type="checkbox" data-privacy-key="require_consent_before_ecg" checked></label><label><span>Mask data in exports<small>Unless specifically authorised</small></span><input type="checkbox" data-privacy-key="mask_data_in_exports" checked></label><label><span>Session timeout<small>15 minutes of inactivity</small></span><input type="checkbox" data-privacy-key="session_timeout_enabled" checked></label></div>
      </article>
    </div>
  </div>
  <div class="settings-panel" data-settings-panel="integrations">
    <div class="integration-grid" id="integrationGrid"><article class="panel padded"><p>Loading integrations...</p></article></div>
  </div>
  <div class="settings-panel" data-settings-panel="languages">
    <div class="language-admin-head">
      <div><span class="eyebrow">MULTILINGUAL PLATFORM</span>
        <h3>Language management</h3>
        <p>Control the default language, enabled languages and translation readiness across web and mobile applications.</p>
      </div><button class="primary-small" id="addPlatformLanguage"><span data-icon="plus"></span>Add language</button>
    </div>
    <div class="language-summary">
      <article><strong>Loading...</strong><span>Enabled languages</span></article>
      <article><strong>Loading...</strong><span>Primary language</span></article>
      <article><strong>Loading...</strong><span>Translation coverage</span></article>
      <article><strong>Loading...</strong><span>Applications synchronised</span></article>
    </div>
    <div class="language-register" id="languageRegister"><p>Loading locales...</p></div>
    <section class="translation-grid-card" data-no-i18n aria-labelledby="translationGridTitle">
      <div class="translation-grid-head"><div><span class="eyebrow">MODULE TRANSLATIONS</span><h3 id="translationGridTitle">Translate interface text by module</h3><p>Each row is one field or label. Open modules to collect their form labels, then import scanned labels here.</p></div><div class="translation-grid-actions"><input id="translationGridSearch" type="search" placeholder="Search text or key"><select id="translationModuleFilter"><option value="">All modules</option></select><button type="button" class="secondary-btn" id="scanAllModulesTranslations">Scan all modules</button><button type="button" class="secondary-btn" id="importScannedTranslations">Import scanned labels</button><button type="button" class="primary-small" id="addTranslationRow">+ Add text</button></div></div>
      <div class="translation-grid-scroll" id="translationGrid"><p>Loading translation entries...</p></div>
      <div class="translation-grid-foot"><span id="translationGridStatus">Translations are saved and published per language.</span><button type="button" class="primary-small" id="saveTranslationGrid">Save changes</button></div>
    </section>
    <div class="language-admin-note"><span data-icon="shield"></span>
      <div><strong>Controlled publishing workflow</strong>
        <p>Administrators publish translations when saving. Every published change is versioned and recorded in the audit history.</p>
      </div>
    </div>
  </div>
</section>

<div class="modal" id="settingsActionModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="settingsActionTitle">
  <div class="modal-card">
    <div class="modal-head"><div><span class="eyebrow" id="settingsActionEyebrow">PLATFORM GOVERNANCE</span><h3 id="settingsActionTitle"></h3></div><button type="button" id="closeSettingsAction" aria-label="Close modal">&times;</button></div>
    <form id="settingsActionForm" novalidate><div class="modal-body" id="settingsActionBody"></div><div class="modal-foot" id="settingsActionFoot"><button type="button" class="secondary-btn" id="cancelSettingsAction">Cancel</button><button type="submit" class="primary-small" id="submitSettingsAction">Save</button></div></form>
  </div>
</div>
