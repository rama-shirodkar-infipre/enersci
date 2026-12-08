<?php /* dashboard module content */ ?>
<section class="page active" id="page-dashboard">
  <div class="page-head reveal-on-scroll">
    <div><span class="eyebrow">TUESDAY, 3 NOVEMBER 2026</span>
      <h2>Good evening, <?php echo htmlspecialchars(strtok($_SESSION['loginUserName'] ?? 'there', ' '), ENT_QUOTES, 'UTF-8'); ?>.</h2>
      <p>Here is what is happening across your cardiac care network.</p>
    </div>
    <div class="head-actions"><button class="secondary-btn"><span data-icon="download"></span> Export report</button><button class="primary-small"><span data-icon="plus"></span> New patient</button></div>
  </div>
  <?php include __DIR__ . '/../../includes/page-visual-banner.php'; ?>
  <div class="alert-banner reveal-on-scroll">
    <div class="alert-icon"><span data-icon="shield"></span></div>
    <div><strong>All core services are healthy</strong>
      <p>ECG device gateway, consultation services and payment providers are operating normally.</p>
    </div><span class="updated">Updated 2 min ago</span><button>View system health <span data-icon="arrow"></span></button>
  </div>

  <div class="metric-grid">
    <article class="metric-card reveal-on-scroll">
      <div class="metric-top"><span class="metric-icon blue" data-icon="users"></span><span class="trend up">â†— 12.4%</span></div><span>Active patients</span>
      <h3 data-count="12846">0</h3>
      <div class="mini-bars"><i style="height:32%"></i><i style="height:48%"></i><i style="height:40%"></i><i style="height:65%"></i><i style="height:58%"></i><i style="height:85%"></i><i style="height:100%"></i></div><small>1,482 new this month</small>
    </article>
    <article class="metric-card reveal-on-scroll delay-1">
      <div class="metric-top"><span class="metric-icon teal" data-icon="stethoscope"></span><span class="trend up">â†— 5.8%</span></div><span>Verified cardiologists</span>
      <h3 data-count="186">0</h3>
      <div class="doctor-dots"><i>JM</i><i>AK</i><i>SN</i><i>RM</i><b>+182</b></div><small><strong class="warning">18</strong> awaiting verification</small>
    </article>
    <article class="metric-card reveal-on-scroll delay-2">
      <div class="metric-top"><span class="metric-icon violet" data-icon="activity"></span><span class="trend up">â†— 18.2%</span></div><span>ECGs captured today</span>
      <h3 data-count="428">0</h3><svg class="sparkline" viewBox="0 0 180 46">
        <path class="area" d="M0 42 C22 40 22 28 44 31 S67 15 89 24 S116 8 136 16 S160 4 180 8 V46 H0Z" />
        <path d="M0 42 C22 40 22 28 44 31 S67 15 89 24 S116 8 136 16 S160 4 180 8" />
      </svg><small>96.8% good signal quality</small>
    </article>
    <article class="metric-card reveal-on-scroll delay-3">
      <div class="metric-top"><span class="metric-icon coral" data-icon="video"></span><span class="trend down">â†˜ 3.1%</span></div><span>Live consultations</span>
      <h3 data-count="24">0</h3>
      <div class="consult-status"><i></i><strong>24 active now</strong><span>â€¢ 38 waiting</span></div><small>Avg. acceptance <strong>2m 14s</strong></small>
    </article>
  </div>

  <div class="dashboard-grid">
    <article class="panel activity-panel reveal-on-scroll">
      <div class="panel-head">
        <div>
          <h3>Care activity</h3>
          <p>ECGs and consultations across the network</p>
        </div>
        <div class="legend"><span><i class="l-blue"></i>ECG recordings</span><span><i class="l-teal"></i>Consultations</span></div><select>
          <option>Last 7 days</option>
          <option>Last 30 days</option>
        </select>
      </div>
      <div class="chart-wrap">
        <div class="y-labels"><span>600</span><span>450</span><span>300</span><span>150</span><span>0</span></div><svg id="activityChart" viewBox="0 0 720 240" preserveAspectRatio="none">
          <defs>
            <linearGradient id="blueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#3d7df2" stop-opacity=".22" />
              <stop offset="1" stop-color="#3d7df2" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g class="grid-lines">
            <line x1="0" y1="20" x2="720" y2="20" />
            <line x1="0" y1="72" x2="720" y2="72" />
            <line x1="0" y1="124" x2="720" y2="124" />
            <line x1="0" y1="176" x2="720" y2="176" />
            <line x1="0" y1="228" x2="720" y2="228" />
          </g>
          <path class="chart-area" d="M0 196 C65 182 70 110 140 128 S230 175 285 120 S365 72 430 98 S520 125 570 63 S665 84 720 34 L720 228 L0 228Z" />
          <path class="line blue-line" d="M0 196 C65 182 70 110 140 128 S230 175 285 120 S365 72 430 98 S520 125 570 63 S665 84 720 34" />
          <path class="line teal-line" d="M0 218 C75 207 82 164 145 178 S218 195 285 164 S370 142 430 153 S515 166 570 126 S665 141 720 105" />
        </svg>
        <div class="x-labels"><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span><span>Mon</span><span>Tue</span></div>
      </div>
    </article>

    <article class="panel live-panel reveal-on-scroll">
      <div class="panel-head">
        <div>
          <h3>Live ECG stream</h3>
          <p><i class="live-dot"></i> 16 devices transmitting</p>
        </div><button class="link-btn" data-go="ecg">Monitor all <span data-icon="arrow"></span></button>
      </div>
      <div class="ecg-live"><svg viewBox="0 0 500 115" preserveAspectRatio="none">
          <defs>
            <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#d9f0ec" stroke-width=".5" />
            </pattern>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <rect width="50" height="50" fill="url(#smallGrid)" />
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#bce2db" stroke-width="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path class="moving-ecg" d="M0 62 L65 62 L76 52 L87 71 L99 25 L110 85 L122 62 L175 62 L187 54 L197 68 L209 30 L220 82 L232 62 L290 62 L302 50 L313 74 L325 22 L337 88 L350 62 L410 62 L422 52 L432 70 L444 28 L455 84 L467 62 L500 62" />
        </svg>
        <div class="ecg-badges"><span><i></i>Signal good</span><strong>72 BPM</strong><span>Device TZ-ECG-0412</span></div>
      </div>
      <div class="patient-line">
        <div class="avatar photo-a">FH</div>
        <div><strong>Fatma Hassan</strong><small>Female, 46 â€¢ Dar es Salaam</small></div><span class="pill blue-pill">Recording</span><button class="icon-btn"><span data-icon="arrow"></span></button>
      </div>
    </article>

    <article class="panel queue-panel reveal-on-scroll">
      <div class="panel-head">
        <div>
          <h3>Consultation queue</h3>
          <p>Requests requiring attention</p>
        </div><button class="link-btn">View queue <span data-icon="arrow"></span></button>
      </div>
      <div class="queue-item urgent"><span class="queue-time">02:18<small>waiting</small></span>
        <div class="avatar photo-b">JM</div>
        <div><strong>Joseph Mushi</strong><small>Chest discomfort â€¢ Immediate</small></div><span class="pill red-pill">Urgent</span>
      </div>
      <div class="queue-item"><span class="queue-time">04:42<small>waiting</small></span>
        <div class="avatar photo-c">RN</div>
        <div><strong>Rehema Nyerere</strong><small>Palpitations â€¢ Immediate</small></div><span class="pill amber-pill">Priority</span>
      </div>
      <div class="queue-item"><span class="queue-time">06:09<small>waiting</small></span>
        <div class="avatar photo-d">SK</div>
        <div><strong>Salim Kassim</strong><small>Follow-up â€¢ Scheduled</small></div><span class="pill gray-pill">Routine</span>
      </div>
    </article>

    <article class="panel map-panel reveal-on-scroll">
      <div class="panel-head">
        <div>
          <h3>Regional activity</h3>
          <p>Todayâ€™s connected care coverage</p>
        </div><button class="icon-btn"><span data-icon="more"></span></button>
      </div>
      <div class="map-area"><svg viewBox="0 0 260 230" class="tz-map">
          <path d="M85 12 L134 30 L171 57 L203 79 L196 111 L219 137 L201 168 L171 170 L161 211 L126 219 L103 196 L70 190 L56 159 L36 135 L43 103 L25 74 L51 48 Z" />
          <circle cx="145" cy="150" r="23" />
          <circle cx="145" cy="150" r="7" />
          <circle cx="96" cy="86" r="15" />
          <circle cx="96" cy="86" r="5" />
          <circle cx="133" cy="49" r="11" />
          <circle cx="133" cy="49" r="4" />
        </svg>
        <div class="map-list">
          <div><span><i class="region-dot one"></i>Dar es Salaam</span><strong>41%</strong></div>
          <div><span><i class="region-dot two"></i>Arusha</span><strong>18%</strong></div>
          <div><span><i class="region-dot three"></i>Dodoma</span><strong>14%</strong></div>
          <div><span><i class="region-dot four"></i>Mwanza</span><strong>12%</strong></div>
          <div><span><i class="region-dot five"></i>Other regions</span><strong>15%</strong></div>
        </div>
      </div>
    </article>
  </div>
  <div class="footer-note"><span><i></i> Data refreshed in real time</span><span>ENERSCI Connected Cardiac Care â€¢ Demonstration environment</span></div>
</section>