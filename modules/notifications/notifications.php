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
      <h3>Loading...</h3><small>Across all channels</small>
    </article>
    <article class="metric-card"><span>Delivery rate</span>
      <h3>Loading...</h3><small>Today</small>
    </article>
    <article class="metric-card"><span>Action rate</span>
      <h3>Loading...</h3><small>Opened or acknowledged</small>
    </article>
    <article class="metric-card"><span>Failed</span>
      <h3>Loading...</h3><small>Queued for retry</small>
    </article>
  </div>
  <article class="panel padded notification-rules-panel">
    <div class="panel-title"><div><h3>Workflow notification settings</h3><p>Choose which configured channels send for each event. Recipient targeting follows the workflow rules shown below.</p></div><button class="primary-small" id="saveNotificationRules" type="button">Save settings</button></div>
    <div class="notification-provider-status" id="notificationProviderStatus">Loading channel availability...</div>
    <div class="table-scroll notification-rules-scroll"><table class="notification-rules-table"><thead><tr><th>Module</th><th>Event / trigger</th><th>Who receives it</th><th>Channels</th><th>Enabled</th></tr></thead><tbody id="notificationRuleRows"><tr><td colspan="5">Loading notification settings...</td></tr></tbody></table></div>
  </article>
  <div class="ops-grid">
    <article class="panel padded">
      <div class="panel-title">
        <div>
          <h3>Message templates</h3>
          <p>Approved patient and clinician communications</p>
        </div><button class="link-btn" type="button" id="manageMessageTemplates">Manage templates</button>
      </div>
      <div class="template-grid" id="templateGrid">Loading message templates...</div>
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

<div class="modal" id="notificationTemplateModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="notificationTemplateTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div><span class="eyebrow" id="notificationTemplateEyebrow">MESSAGE TEMPLATE</span>
        <h3 id="notificationTemplateTitle">Edit message template</h3>
      </div>
      <button type="button" id="closeNotificationTemplate" aria-label="Close modal">&times;</button>
    </div>
    <form id="notificationTemplateForm" novalidate>
      <div class="modal-body" id="notificationTemplateBody"></div>
      <div class="modal-foot" id="notificationTemplateFoot">
        <button type="button" class="secondary-btn" id="cancelNotificationTemplate">Cancel</button>
        <button type="submit" class="primary-small" id="saveNotificationTemplate">Save new version</button>
      </div>
    </form>
  </div>
</div>

<div class="modal" id="sendCommunicationModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="sendCommunicationTitle">
  <div class="modal-card">
    <div class="modal-head">
      <div><span class="eyebrow">COMMUNICATIONS</span>
        <h3 id="sendCommunicationTitle">Send communication</h3>
      </div>
      <button type="button" id="closeSendCommunication" aria-label="Close modal">&times;</button>
    </div>
    <form id="sendCommunicationForm" novalidate>
      <div class="modal-body" id="sendCommunicationBody"></div>
      <div class="modal-foot">
        <button type="button" class="secondary-btn" id="cancelSendCommunication">Cancel</button>
        <button type="submit" class="primary-small" id="submitSendCommunication">Queue message</button>
      </div>
    </form>
  </div>
</div>
