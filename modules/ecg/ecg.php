<?php /* ecg module content */ ?>
<section class="page active" id="page-ecg">
  <div class="page-head">
    <div><span class="eyebrow">CLINICAL OPERATIONS</span>
      <h2>ECG monitoring</h2>
      <p>Observe device connectivity, recording quality and clinical routing in real time.</p>
    </div>
    <div class="head-actions"><span class="system-live"><i></i> Device gateway online</span><button class="secondary-btn"><span data-icon="download"></span> Export logs</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="ecg-layout">
    <div class="ecg-main">
      <article class="panel monitor-card">
        <div class="monitor-head">
          <div class="patient-identity">
            <div class="avatar big photo-a">FH</div>
            <div><span>LIVE RECORDING</span>
              <h3>Fatma Hassan</h3>
              <p>PT-002984 â€¢ Female, 46 â€¢ Dar es Salaam</p>
            </div>
          </div>
          <div class="monitor-stats">
            <div><small>HEART RATE</small><strong>72 <em>BPM</em></strong></div>
            <div><small>SIGNAL</small><strong class="good">Good</strong></div>
            <div><small>ELAPSED</small><strong id="elapsed">00:38</strong></div>
          </div>
        </div>
        <div class="large-ecg">
          <div class="lead-label">LEAD II</div><svg viewBox="0 0 1000 250" preserveAspectRatio="none">
            <defs>
              <pattern id="smGrid2" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M10 0H0V10" fill="none" stroke="#d9eee9" stroke-width=".55" />
              </pattern>
              <pattern id="grid2" width="50" height="50" patternUnits="userSpaceOnUse">
                <rect width="50" height="50" fill="url(#smGrid2)" />
                <path d="M50 0H0V50" fill="none" stroke="#b7ddd4" stroke-width="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid2)" />
            <path class="moving-ecg large" d="M0 132 L75 132 L91 116 L105 150 L122 48 L139 184 L158 132 L238 132 L254 115 L270 148 L286 50 L304 182 L322 132 L403 132 L419 114 L436 151 L452 44 L470 188 L490 132 L570 132 L588 115 L604 149 L621 49 L638 184 L657 132 L738 132 L754 114 L771 151 L787 45 L805 188 L824 132 L904 132 L921 116 L938 148 L954 49 L971 184 L990 132" />
          </svg>
          <div class="wave-controls"><span>25 mm/s</span><span>10 mm/mV</span><span>Filter: 0.5â€“40 Hz</span>
            <div><button class="active"><span data-icon="pause"></span></button><button><span data-icon="expand"></span></button><button><span data-icon="download"></span></button></div>
          </div>
        </div>
        <div class="device-info">
          <div><span data-icon="device"></span>
            <div><small>DEVICE</small><strong>ENERSCI ECG Dongle â€¢ TZ-ECG-0412</strong></div>
          </div>
          <div><small>CONNECTION</small><strong class="connected"><i></i> BLE connected</strong></div>
          <div><small>BATTERY</small><strong>84%</strong></div>
          <div><small>QUALITY</small><strong>96.8%</strong></div>
        </div>
      </article>
      <article class="panel recordings">
        <div class="panel-head">
          <div>
            <h3>Recent recordings</h3>
            <p>Latest incoming ECGs across all devices</p>
          </div>
          <div class="tabs"><button class="active">All</button><button>Needs review <b>12</b></button><button>Failed <b>3</b></button></div>
        </div>
        <div id="recordingList"></div>
      </article>
    </div>
    <aside class="ecg-side">
      <article class="panel compact">
        <div class="panel-head">
          <div>
            <h3>Live network</h3>
            <p>Device gateway status</p>
          </div><span class="pill green-pill">Healthy</span>
        </div>
        <div class="ring-wrap">
          <div class="ring"><strong>97.6%</strong><small>uptime</small></div>
          <div class="ring-stats">
            <div><span><i class="green-bg"></i>Connected</span><strong>428</strong></div>
            <div><span><i class="amber-bg"></i>Degraded</span><strong>7</strong></div>
            <div><span><i class="gray-bg"></i>Offline</span><strong>16</strong></div>
          </div>
        </div>
      </article>
      <article class="panel compact">
        <div class="panel-head">
          <div>
            <h3>Signal exceptions</h3>
            <p>Requires operational review</p>
          </div><span class="pill amber-pill">6 open</span>
        </div>
        <div class="exception"><span class="metric-icon coral" data-icon="activity"></span>
          <div><strong>Low signal quality</strong><small>3 recordings â€¢ last 8 min</small></div><button data-icon="arrow"></button>
        </div>
        <div class="exception"><span class="metric-icon amber" data-icon="device"></span>
          <div><strong>Device connection lost</strong><small>2 devices â€¢ last 14 min</small></div><button data-icon="arrow"></button>
        </div>
        <div class="exception"><span class="metric-icon violet" data-icon="upload"></span>
          <div><strong>Upload retrying</strong><small>1 recording â€¢ last 2 min</small></div><button data-icon="arrow"></button>
        </div>
      </article>
      <article class="panel compact insight-card"><span class="eyebrow light">SMART INSIGHT</span>
        <h3>Peak recording time is approaching</h3>
        <p>ECG traffic typically rises 34% between 18:00 and 20:00.</p>
        <div class="forecast"><span>Expected peak</span><strong>612 recordings/hour</strong></div><button>View capacity forecast <span data-icon="arrow"></span></button>
      </article>
    </aside>
  </div>
</section>