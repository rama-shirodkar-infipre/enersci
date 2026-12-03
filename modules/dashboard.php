<div class="page-wrapper">
    <!-- Page header -->
    <div class="page-header d-print-none">
        <div class="container-xl">
            <div class="row g-2 align-items-center">
                <div class="col">
                    <!-- Page pre-title -->
                    <div class="page-pretitle">
                        Overview
                    </div>
                    <h2 class="page-title">
                        Dashboard
                    </h2>
                </div>
            </div>
        </div>
    </div>
    <!-- Page body -->
    <div class="page-body">
        <div class="container-xl">
            <div class="row row-deck row-cards">
                <div class="col-sm-6 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 4 : 3; ?>">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                <div class="subheader">Appointment</div>
                                <div class="ms-auto lh-1">
                                    <div class="dropdown" id="appointmentPeriod">
                                        <a class="dropdown-toggle text-secondary" href="javascript:;" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" id="selectedAppointmentPeriod">Last 7 days</a>
                                        <div class="dropdown-menu dropdown-menu-end">
                                            <a class="dropdown-item" href="javascript:;" onclick="changeAppointmentPeriod(1);">Last 7 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeAppointmentPeriod(2);">Last 30 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeAppointmentPeriod(3);">Lifetime</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="h1 mb-3" id="totalAppointment">158</div>
                            <div class="d-flex mb-2">
                                <div>Conversion rate</div>
                                <div class="ms-auto" id="appointmentConversionRate">

                                </div>
                            </div>
                            <div class="progress progress-sm">
                                <div class="progress-bar bg-primary" style="width: 75%" role="progressbar" aria-valuenow="75" aria-valuemin="0" aria-valuemax="100" aria-label="75% Complete" id="appointmentProgressBar">
                                    <span class="visually-hidden">75% Complete</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-sm-6 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 4 : 3; ?>">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                <div class="subheader">Revenue</div>
                                <div class="ms-auto lh-1">
                                    <div class="dropdown">
                                        <a class="dropdown-toggle text-secondary" href="javascript:;" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" id="selectedRevenuePeriod">Last 7 days</a>
                                        <div class="dropdown-menu dropdown-menu-end">
                                            <a class="dropdown-item" href="javascript:;" onclick="changeRevenuePeriod(1);">Last 7 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeRevenuePeriod(2);">Last 30 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeRevenuePeriod(3);">Lifetime</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-baseline">
                                <div class="h1 mb-0 me-2" id="revenueAmount">TZS 4,300</div>
                                <div class="me-auto" id="revenueConversionRate">
                                </div>
                            </div>
                        </div>
                        <!-- <div id="chart-revenue-bg" class="chart-sm"></div> -->
                    </div>
                </div>

                <div class="col-sm-6 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 4 : 3; ?>">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                <div class="subheader">New Doctors</div>
                                <div class="ms-auto lh-1">
                                    <div class="dropdown">
                                        <a class="dropdown-toggle text-secondary" href="javascript:;" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" id="selectedDoctorPeriod">Last 7 days</a>
                                        <div class="dropdown-menu dropdown-menu-end">
                                            <a class="dropdown-item" href="javascript:;" onclick="changeDoctorPeriod(1);">Last 7 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeDoctorPeriod(2);">Last 30 days</a>
                                            <a class="dropdown-item" href="javascript:;" onclick="changeDoctorPeriod(3);">Lifetime</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="d-flex align-items-baseline">
                                <div class="h1 mb-3 me-2" id="newDoctorsCount">6,782</div>
                                <div class="me-auto" id="doctorConversionRate">
                                    <span class="text-yellow d-inline-flex align-items-center lh-1">0%</span>
                                </div>
                            </div>
                            <!-- <div id="chart-new-clients" class="chart-sm"></div> -->
                        </div>
                    </div>
                </div>
                <?php
                if ($_SESSION['loginUserRole'] != 4) {
                ?>
                    <div class="col-sm-6 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 4 : 3; ?>">
                        <div class="card">
                            <div class="card-body">
                                <div class="d-flex align-items-center">
                                    <div class="subheader">Active Patients</div>
                                    <div class="ms-auto lh-1">
                                        <div class="dropdown">
                                            <a class="dropdown-toggle text-secondary" href="javascript:;" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false" id="selectedPatientPeriod">Last 7 days</a>
                                            <div class="dropdown-menu dropdown-menu-end">
                                                <a class="dropdown-item" href="javascript:;" onclick="changePatientPeriod(1);">Last 7 days</a>
                                                <a class="dropdown-item" href="javascript:;" onclick="changePatientPeriod(2);">Last 30 days</a>
                                                <a class="dropdown-item" href="javascript:;" onclick="changePatientPeriod(3);">Lifetime</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="d-flex align-items-baseline">
                                    <div class="h1 mb-3 me-2" id="activePatientsCount">2,986</div>
                                    <div class="me-auto" id="patientConversionRate">
                                        <span class="text-green d-inline-flex align-items-center lh-1">4%</span>
                                    </div>
                                </div>
                                <!-- <div id="chart-active-users" class="chart-sm"></div> -->
                            </div>
                        </div>
                    </div>
                <?php } ?>
                <div class="col-12">
                    <div class="row row-cards justify-content-around"> <!--  justify-content-between -->
                        <div class="col-sm-4 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 3 : 2; ?>">
                            <div class="card card-sm">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="bg-warning text-white avatar">
                                                <!-- Download SVG icon from http://tabler.io/icons/icon/currency-dollar -->
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-stethoscope">
                                                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                                    <path d="M6 4h-1a2 2 0 0 0 -2 2v3.5h0a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0 -2 -2h-1" />
                                                    <path d="M8 15a6 6 0 1 0 12 0v-3" />
                                                    <path d="M11 3v2" />
                                                    <path d="M6 3v2" />
                                                    <path d="M20 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="font-weight-medium" id="totalMedicalProfessional">
                                                Total Medical Professional
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <?php
                        if ($_SESSION['loginUserRole'] != 4) {
                        ?>
                            <div class="col-sm-4 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 3 : 2; ?>">
                                <div class="card card-sm">
                                    <div class="card-body">
                                        <div class="row align-items-center">
                                            <div class="col-auto">
                                                <span class="bg-facebook text-white avatar">
                                                    <!-- Download SVG icon from http://tabler.io/icons/icon/brand-facebook -->
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="icon icon-tabler icons-tabler-filled icon-tabler-hospital-circle">
                                                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                                                        <path d="M12 2c5.523 0 10 4.477 10 10a10 10 0 0 1 -20 0l.004 -.28c.148 -5.393 4.566 -9.72 9.996 -9.72m2 5a1 1 0 0 0 -1 1v2.999h-2v-2.999a1 1 0 0 0 -.883 -.993l-.117 -.007a1 1 0 0 0 -1 1v8a1 1 0 0 0 2 0v-3.001h2v3.001a1 1 0 0 0 .883 .993l.117 .007a1 1 0 0 0 1 -1v-8a1 1 0 0 0 -1 -1"></path>
                                                    </svg>
                                                </span>
                                            </div>
                                            <div class="col">
                                                <div class="font-weight-medium" id="totalHospital">

                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        <?php
                        }
                        ?>
                        <div class="col-sm-4 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 3 : 2; ?>">
                            <div class="card card-sm">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="bg-green text-white avatar">
                                                <!-- Download SVG icon from http://tabler.io/icons/icon/shopping-cart -->
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-wheelchair">
                                                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                                    <path d="M8 16m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0" />
                                                    <path d="M19 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
                                                    <path d="M19 17a3 3 0 0 0 -3 -3h-3.4" />
                                                    <path d="M3 3h1a2 2 0 0 1 2 2v6" />
                                                    <path d="M6 8h11" />
                                                    <path d="M15 8v6" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="font-weight-medium" id="totalPatients">

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-sm-4 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 3 : 2; ?>">
                            <div class="card card-sm">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="bg-x text-white avatar">
                                                <!-- Download SVG icon from http://tabler.io/icons/icon/brand-x -->
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-calendar-clock">
                                                    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                                    <path d="M10.5 21h-4.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v3" />
                                                    <path d="M16 3v4" />
                                                    <path d="M8 3v4" />
                                                    <path d="M4 11h10" />
                                                    <path d="M18 18m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
                                                    <path d="M18 16.5v1.5l.5 .5" />
                                                </svg>
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="font-weight-medium" id="totalAppointments">

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-sm-4 col-lg-<?php echo $_SESSION['loginUserRole'] == 4 ? 3 : 2; ?>">
                            <div class="card card-sm">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-auto">
                                            <span class="bg-facebook text-white avatar">
                                                <!-- Download SVG icon from http://tabler.io/icons/icon/brand-facebook -->
                                                <!-- <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                                                    viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                                    stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                                                    class="icon icon-1">
                                                    <path
                                                        d="M16.7 8a3 3 0 0 0 -2.7 -2h-4a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6h-4a3 3 0 0 1 -2.7 -2" />
                                                    <path d="M12 3v3m0 12v3" />
                                                </svg> -->
                                                TZS
                                            </span>
                                        </div>
                                        <div class="col">
                                            <div class="font-weight-medium" id="totalRevenue">

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <?php
                if ($_SESSION['loginUserRole'] != 4) {
                ?>
                    <div class="col-lg-6">
                        <div class="card">
                            <div class="card-body">
                                <h3 class="card-title">Traffic summary</h3>
                                <div id="chart-mentions" class="chart-lg"></div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="card">
                            <div class="card-body">
                                <h3 class="card-title">Locations</h3>
                                <div class="ratio ratio-21x9">
                                    <div>
                                        <div id="map-world" class="w-100 h-100" style="min-height: 300px;"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6 col-lg-6">
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Top 5 doctors based on rating</h3>
                            </div>
                            <div class="card-table table-responsive">
                                <table class="table table-vcenter" id="top5DoctorBasedOnRating">
                                    <thead>
                                        <tr>
                                            <th>Doctor Name</th>
                                            <th>Rating</th>
                                            <th>No of Appointment</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                       
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 col-lg-6">
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Top 5 hospital based on rating</h3>
                            </div>
                            <div class="card-table table-responsive">
                                <table class="table table-vcenter" id="top5HospitalBasedOnRating">
                                    <thead>
                                        <tr>
                                            <th>Hospital Name</th>
                                            <th>Rating</th>
                                            <th>No of Appointment</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 col-lg-6">
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Top 5 Doctors based on earning</h3>
                            </div>
                            <div class="card-table table-responsive">
                                <table class="table table-vcenter" id="top5DoctorBasedOnEarning">
                                    <thead>
                                        <tr>
                                            <th>Doctor Name</th>
                                            <th>No of Appointment</th>
                                            <th>Earning</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                       
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 col-lg-6">
                        <div class="card">
                            <div class="card-header">
                                <h3 class="card-title">Top 5 hospital based on earning</h3>
                            </div>
                            <div class="card-table table-responsive">
                                <table class="table table-vcenter" id="top5HospitalBasedOnEarning">
                                    <thead>
                                        <tr>
                                            <th>Hospital Name</th>
                                            <th>No of Appointment</th>
                                            <th>Earning</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                <?php
                }
                ?>
            </div>
        </div>
    </div>
</div>