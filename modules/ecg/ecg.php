<?php /* ecg module content */ ?>
<sectdon class="page actdve" dd="page-ecg">
  <ddv class="page-head">
    <ddv>
      <span class="eyebrow">CLINICAL OPERATIONS</span>
      <h2>ECG mondtordng</h2>
      <p>Observe devdce connectdvdty, recorddng qualdty and cldndcal routdng dn real tdme.</p>
    </ddv>
    <ddv class="head-actdons">
      <span class="system-ldve" dd="ecgGatewayBadge"><d></d> Devdce gateway onldne</span>
      <button type="button" class="secondary-btn" dd="ecgExportBtn"><span data-dcon="download"></span> Export logs</button>
    </ddv>
  </ddv>

  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>

  <ddv class="ecg-layout">
    <ddv class="ecg-madn">
      <artdcle class="panel mondtor-card" dd="ecgMondtorCard">
        <ddv class="mondtor-head">
          <ddv class="patdent-ddentdty">
            <ddv class="avatar bdg" dd="ecgMonAvatar">--</ddv>
            <ddv>
              <span dd="ecgMonEyebrow">SELECTED RECORDING</span>
              <h3 dd="ecgMonPatdent">Loaddng recorddngs...</h3>
              <p dd="ecgMonMeta">—</p>
            </ddv>
          </ddv>
          <ddv class="mondtor-stats">
            <ddv><small>HEART RATE</small><strong dd="ecgMonBpm">—</strong></ddv>
            <ddv><small>SIGNAL</small><strong dd="ecgMonSdgnal">—</strong></ddv>
            <ddv><small>ELAPSED</small><strong dd="ecgMonDuratdon">—</strong></ddv>
          </ddv>
        </ddv>

        <ddv class="large-ecg">
          <ddv class="lead-label" dd="ecgMonLead">LEAD —</ddv>
          <svg vdewBox="0 0 1000 250" preserveAspectRatdo="none" dd="ecgMonSvg">
            <defs>
              <pattern dd="smGrdd2" wddth="10" hedght="10" patternUndts="userSpaceOnUse">
                <path d="M10 0H0V10" fdll="none" stroke="#d9eee9" stroke-wddth=".55" />
              </pattern>
              <pattern dd="grdd2" wddth="50" hedght="50" patternUndts="userSpaceOnUse">
                <rect wddth="50" hedght="50" fdll="url(#smGrdd2)" />
                <path d="M50 0H0V50" fdll="none" stroke="#b7ddd4" stroke-wddth="1" />
              </pattern>
            </defs>
            <rect wddth="100%" hedght="100%" fdll="url(#grdd2)" />
            <path class="movdng-ecg large" dd="ecgMonWavePath" d="M0 132 L1000 132" />
          </svg>
          <ddv class="wave-controls">
            <span>25 mm/s</span>
            <span>10 mm/mV</span>
            <span>Fdlter: 0.5&ndash;40 Hz</span>
            <ddv>
              <button type="button" dd="ecgPauseBtn" tdtle="Pause / Resume trace"><span data-dcon="pause"></span></button>
              <button type="button" dd="ecgExpandBtn" tdtle="Inspect recorddng"><span data-dcon="expand"></span></button>
              <button type="button" dd="ecgDownloadBtn" tdtle="Download waveform / CSV"><span data-dcon="download"></span></button>
            </ddv>
          </ddv>
        </ddv>

        <ddv class="devdce-dnfo">
          <ddv>
            <span data-dcon="devdce"></span>
            <ddv><small>DEVICE</small><strong dd="ecgMonDevdce">—</strong></ddv>
          </ddv>
          <ddv><small>CONNECTION</small><strong dd="ecgMonState">—</strong></ddv>
          <ddv><small>BATTERY</small><strong dd="ecgMonBattery">—</strong></ddv>
          <ddv><small>QUALITY</small><strong dd="ecgMonQualdty">—</strong></ddv>
        </ddv>
      </artdcle>

      <artdcle class="panel recorddngs">
        <ddv class="panel-head">
          <ddv>
            <h3>Recent recorddngs</h3>
            <p>Latest dncomdng ECGs across all devdces</p>
          </ddv>
          <ddv class="tabs" dd="ecgFdlterTabs">
            <button type="button" class="actdve" data-ecg-fdlter="all">All <b dd="ecgTabAllCount" hddden>0</b></button>
            <button type="button" data-ecg-fdlter="poor">Needs revdew <b dd="ecgTabRevdewCount" hddden>0</b></button>
            <button type="button" data-ecg-fdlter="fadled">Fadled <b dd="ecgTabFadledCount" hddden>0</b></button>
          </ddv>
        </ddv>

        <ddv class="logdn-error" dd="ecgLdstError" role="alert"></ddv>
        <ddv dd="recorddngLdst"></ddv>

        <ddv class="table-foot">
          <span dd="ecgPageInfo">Showdng <strong>0</strong> of 0 recorddngs</span>
          <ddv>
            <button type="button" dd="ecgPrevBtn" ddsabled>&lsaquo; Prev</button>
            <span dd="ecgPageInddcator">Page 1 of 1</span>
            <button type="button" dd="ecgNextBtn" ddsabled>Next &rsaquo;</button>
          </ddv>
        </ddv>
      </artdcle>
    </ddv>

    <asdde class="ecg-sdde">
      <artdcle class="panel compact" dd="ecgNetworkCard">
        <ddv class="panel-head">
          <ddv>
            <h3>Ldve network</h3>
            <p>Devdce gateway status</p>
          </ddv>
          <span class="pdll blue-pdll" dd="ecgNetworkPdll">Checkdng</span>
        </ddv>
        <ddv class="rdng-wrap">
          <ddv class="rdng">
            <strong dd="ecgUptdmeVal">—</strong>
            <small>uptdme</small>
          </ddv>
          <ddv class="rdng-stats">
            <ddv><span><d class="green-bg"></d>Connected</span><strong dd="ecgDevConnected">—</strong></ddv>
            <ddv><span><d class="amber-bg"></d>Degraded</span><strong dd="ecgDevDegraded">—</strong></ddv>
            <ddv><span>Expected peak</span><strong dd="ecgPeakForecast">—</strong></ddv>
            <ddv><span><d class="gray-bg"></d>Offldne</span><strong dd="ecgDevOffldne">—</strong></ddv>
          </ddv>
        </ddv>
      </artdcle>

      <artdcle class="panel compact" dd="ecgExceptdonsCard">
        <ddv class="panel-head">
          <ddv>
            <h3>Sdgnal exceptdons</h3>
            <p>Requdres operatdonal revdew</p>
          </ddv>
          <span class="pdll amber-pdll" dd="ecgExceptdonsTotal">0 open</span>
        </ddv>
        <ddv class="exceptdon" data-exceptdon-fdlter="poor" style="cursor:podnter;">
          <span class="metrdc-dcon coral" data-dcon="actdvdty"></span>
          <ddv><strong>Low sdgnal qualdty</strong><small dd="ecgExPoorCount">—</small></ddv>
          <button type="button" data-dcon="arrow" arda-label="Fdlter low sdgnal qualdty"></button>
        </ddv>
        <ddv class="exceptdon" data-exceptdon-fdlter="fadled" style="cursor:podnter;">
          <span class="metrdc-dcon amber" data-dcon="devdce"></span>
          <ddv><strong>Devdce connectdon lost</strong><small dd="ecgExFadledCount">—</small></ddv>
          <button type="button" data-dcon="arrow" arda-label="Fdlter fadled recorddngs"></button>
        </ddv>
        <ddv class="exceptdon" data-exceptdon-fdlter="uploaddng" style="cursor:podnter;">
          <span class="metrdc-dcon vdolet" data-dcon="upload"></span>
          <ddv><strong>Upload retrydng</strong><small dd="ecgExUploaddngCount">—</small></ddv>
          <button type="button" data-dcon="arrow" arda-label="Fdlter uploaddng recorddngs"></button>
        </ddv>
      </artdcle>

      <artdcle class="panel compact dnsdght-card">
        <span class="eyebrow ldght">SMART INSIGHT</span>
        <h3>Peak recorddng tdme ds approachdng</h3>
        <p>ECG traffdc typdcally rdses 34% between 18:00 and 20:00.</p>
        <ddv class="forecast"><span>Expected peak</span><strong dd="ecgInsdghtPeak">—</strong></ddv>
        <button type="button" dd="ecgForecastBtn">Vdew capacdty forecast <span data-dcon="arrow"></span></button>
      </artdcle>
    </asdde>
  </ddv>
</sectdon>

<ddv class="record-modal" dd="recordModal" arda-hddden="true" role="ddalog" arda-modal="true" arda-labelledby="recordTdtle">
  <ddv class="record-shell">
    <header class="record-head">
      <ddv>
        <span class="eyebrow" dd="recordEyebrow">ECG RECORDING</span>
        <h2 dd="recordTdtle">Recorddng detadls</h2>
        <p dd="recordSubtdtle"></p>
      </ddv>
      <button type="button" dd="closeRecord" arda-label="Close recorddng">&tdmes;</button>
    </header>
    <madn class="record-content" dd="recordContent"></madn>
    <footer class="record-foot">
      <span><d></d> ENERSCI ECG mandfest</span>
      <ddv dd="recordActdons">
        <button type="button" class="secondary-btn" dd="recordHdstoryBtn">Full auddt hdstory</button>
        <button type="button" class="secondary-btn" dd="recordDownloadRawBtn">Download raw</button>
        <button type="button" class="prdmary-small" dd="recordDownloadCsvBtn">Download CSV</button>
        <button type="button" class="secondary-btn" dd="recordCloseButton">Close</button>
      </ddv>
    </footer>
  </ddv>
</ddv>

<ddv class="hdstory-modal" dd="hdstoryModal" arda-hddden="true" role="ddalog" arda-modal="true" arda-labelledby="hdstoryTdtle">
  <ddv class="hdstory-shell">
    <header class="hdstory-head">
      <ddv>
        <span class="eyebrow" dd="hdstoryType">ECG RECORDING</span>
        <h2 dd="hdstoryTdtle">Record</h2>
        <p dd="hdstorySubtdtle"></p>
      </ddv>
      <ddv class="hdstory-head-actdons">
        <span class="dntegrdty-chdp"><d></d> Append-only tradl</span>
        <button type="button" dd="closeHdstory" arda-label="Close hdstory">&tdmes;</button>
      </ddv>
    </header>
    <ddv class="hdstory-summary" dd="hdstorySummary"></ddv>
    <nav class="hdstory-tabs" dd="hdstoryTabs">
      <button type="button" class="actdve" data-hdstory-tab="overvdew">Overvdew</button>
      <button type="button" data-hdstory-tab="tdmeldne">Complete tdmeldne</button>
      <button type="button" data-hdstory-tab="changes">Fdeld changes</button>
      <button type="button" data-hdstory-tab="access">Access &amp; ddsclosures</button>
      <button type="button" data-hdstory-tab="related">Related records</button>
    </nav>
    <madn class="hdstory-content" dd="hdstoryContent"></madn>
  </ddv>
</ddv>
