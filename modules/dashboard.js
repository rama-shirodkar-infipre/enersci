// Global variables to track the selected period for each section
let currentAppointmentPeriod = 1;  // Default: Last 7 days
let currentRevenuePeriod = 1;
let currentDoctorPeriod = 1;
let currentPatientPeriod = 1;
let mentionsChart = null;
document.addEventListener("DOMContentLoaded", function () {
    const apexChartElement = document.getElementById('chart-mentions');
    if (apexChartElement) {
        if (window.ApexCharts) {
            mentionsChart = new ApexCharts(document.getElementById('chart-mentions'), {
                chart: {
                    type: "bar",
                    fontFamily: 'inherit',
                    height: 240,
                    parentHeightOffset: 0,
                    toolbar: { show: false },
                    animations: { enabled: false },
                    stacked: true,
                },
                plotOptions: {
                    bar: {
                        columnWidth: '50%',
                    }
                },
                dataLabels: { enabled: false },
                fill: { opacity: 1 },
                series: [
                    { name: "Completed Appointments", data: [] },
                    { name: "All Appointments", data: [] }
                ],
                tooltip: {
                    theme: 'dark',
                    marker: { show: false }
                },
                grid: {
                    padding: { top: -20, right: 0, left: -4, bottom: -4 },
                    strokeDashArray: 4,
                    xaxis: {
                        lines: { show: true }
                    },
                },
                xaxis: {
                    labels: { padding: 0 },
                    tooltip: { enabled: false },
                    axisBorder: { show: false },
                    type: 'datetime',
                },
                yaxis: {
                    labels: { padding: 4 }
                },
                labels: [], // Will be updated
                colors: [tabler.getColor("green"), tabler.getColor("primary")],
                legend: { show: false }
            });

            mentionsChart.render();
        }
    }
});

// Common function to update the data for all sections based on the selected period
async function getDashboardDetails() {
    // API URLs for each section
    let apiUrl = `${apiCallUrl}getDashboardDetails?appointment_period=${currentAppointmentPeriod}&revenue_period=${currentRevenuePeriod}&doctor_period=${currentDoctorPeriod}&patient_period=${currentPatientPeriod}`;

    try {
        var response = await RequestHandler.get(apiUrl);
        if (!response) {
            throw new Error('Failed to fetch data from the server.');
        }
        var result = response.data;
        var tredingUp = '<svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-trending-up"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 17l6 -6l4 4l8 -8" /><path d="M14 7l7 0l0 7" /></svg>';
        var tredingDown = '<svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-trending-down"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 7l6 6l4 -4l8 8" /><path d="M21 10l0 7l-7 0" /></svg>';

        // Update Total Medical Professionals
        $("#totalMedicalProfessional").html(result.totalMedicalProfessional + " Total Medical Professional")
        $("#totalHospital").html(result.totalHospital + " Total Hospitals")
        $("#totalPatients").html(result.totalPatient + " Total Patients")
        $("#totalAppointments").html(result.totalAppointment + " Total Appointments")
        $("#totalRevenue").html(formatNumber(result.totalRevenue) + " Total Revenue")

        // Update Appointment Details
        var appointmentDetails = result.appointmentDetails;
        document.getElementById('totalAppointment').textContent = appointmentDetails.totalAppointment;
        var strApt = '';
        if (appointmentDetails.conversationRate > 0) {
            strApt = ` <span class="text-green d-inline-flex align-items-center lh-1" >${appointmentDetails.conversationRate}% ${tredingUp}</span>`;
        } else if (appointmentDetails.conversationRate < 0) {
            strApt = ` <span class="text-red d-inline-flex align-items-center lh-1" >${appointmentDetails.conversationRate}% ${tredingDown}</span>`;
        }
        $('#appointmentConversionRate').html(strApt);
        // document.getElementById('appointmentConversionRate').textContent = `${appointmentDetails.conversationRate}%`;
        var appointmentProgress = Math.min(100, Math.max(0, appointmentDetails.conversationRate));
        document.getElementById('appointmentProgressBar').style.width = `${appointmentProgress}%`;
        document.getElementById('appointmentProgressBar').setAttribute('aria-valuenow', appointmentProgress);

        // Update Revenue Details
        var revenueDetails = result.revenue;
        document.getElementById('revenueAmount').textContent = `TZS ${formatNumber(revenueDetails.amount)}`;
        var strRev = '';
        if (revenueDetails.conversationRate > 0) {
            strRev = ` <span class="text-green d-inline-flex align-items-center lh-1" >${revenueDetails.conversationRate}% ${tredingUp}</span>`;
        } else if (revenueDetails.conversationRate < 0) {
            strRev = ` <span class="text-red d-inline-flex align-items-center lh-1" >${revenueDetails.conversationRate}% ${tredingDown}</span>`;
        }
        $('#revenueConversionRate').html(strRev);
        // document.getElementById('revenueConversionRate').textContent = `${revenueDetails.conversationRate}%`;

        // Update New Doctors Details
        var doctorDetails = result.doctor;
        document.getElementById('newDoctorsCount').textContent = doctorDetails.newDoctors;
        var strDoc = '';
        if (doctorDetails.conversationRate > 0) {
            strDoc = ` <span class="text-green d-inline-flex align-items-center lh-1" >${doctorDetails.conversationRate}% ${tredingUp}</span>`;
        } else if (doctorDetails.conversationRate < 0) {
            strDoc = ` <span class="text-red d-inline-flex align-items-center lh-1" >${doctorDetails.conversationRate}% ${tredingDown}</span>`;
        }
        $('#doctorConversionRate').html(strDoc);
        // document.getElementById('doctorConversionRate').textContent = `${doctorDetails.conversationRate}%`;

        // Update Active Patients Details
        var patientDetails = result.patient;
        document.getElementById('activePatientsCount').textContent = patientDetails.activePatients;
        var strPat = '';
        if (patientDetails.conversationRate > 0) {
            strPat = ` <span class="text-green d-inline-flex align-items-center lh-1" >${patientDetails.conversationRate}% ${tredingUp}</span>`;
        } else if (patientDetails.conversationRate < 0) {
            strPat = ` <span class="text-red d-inline-flex align-items-center lh-1" >${patientDetails.conversationRate}% ${tredingDown}</span>`;
        }
        $('#patientConversionRate').html(strPat);
        // document.getElementById('patientConversionRate').textContent = `${patientDetails.conversationRate}%`;

        updateMentionsChart(
            result.trafficSummary.last15Days.perDayCompletedAppointmentCountArray,
            result.trafficSummary.last15Days.perDayAllAppointmentCountArray,
            result.trafficSummary.last15Days.perDayWiseDateArray
        );

        renderDoctors(result.top5DoctorBasedOnRating);
        renderHospitals(result.top5HospitalBasedOnRating);
        renderDoctorsByEarning(result.top5DoctorBasedOnEarning);
        renderHospitalsByEarning(result.top5HospitalBasedOnEarning);

        initializeAndUpdateMap(result.MapData);

    } catch (error) {
        // alertErrorMessage(error.message);
        return false;
    }
}

// Change the Appointment Period and fetch data accordingly
function changeAppointmentPeriod(period) {
    currentAppointmentPeriod = period;
    document.getElementById('selectedAppointmentPeriod').textContent = getPeriodText(period);
    getDashboardDetails();
}

// Change the Revenue Period and fetch data accordingly
function changeRevenuePeriod(period) {
    currentRevenuePeriod = period;
    document.getElementById('selectedRevenuePeriod').textContent = getPeriodText(period);
    getDashboardDetails();
}

// Change the Doctor Period and fetch data accordingly
function changeDoctorPeriod(period) {
    currentDoctorPeriod = period;
    document.getElementById('selectedDoctorPeriod').textContent = getPeriodText(period);
    getDashboardDetails();
}

// Change the Patient Period and fetch data accordingly
function changePatientPeriod(period) {
    currentPatientPeriod = period;
    document.getElementById('selectedPatientPeriod').textContent = getPeriodText(period);
    getDashboardDetails();
}

// Helper function to get the period text based on the period code
function getPeriodText(period) {
    if (period === 1) return 'Last 7 days';
    if (period === 2) return 'Last 30 days';
    if (period === 3) return 'Lifetime';
    return '';
}

function updateMentionsChart(completed, all, labels) {
    if (mentionsChart) {
        mentionsChart.updateOptions({
            labels: labels
        });

        mentionsChart.updateSeries([
            {
                name: "Completed Appointments",
                data: completed
            },
            {
                name: "All Appointments",
                data: all
            }
        ]);
    }
}

function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        let active = i <= Math.round(rating) ? 'gl-active' : '';
        let fillColor = i <= Math.round(rating) ? '#FFD700' : '#E0E0E0'; // Gold for active, gray for inactive
        stars += `
            <span data-index="${i - 1}" data-value="${i}" class="${active}">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="${fillColor}" class="icon gl-star-full icon-sm" viewBox="0 0 24 24">
                    <path d="M8.243 7.34l-6.38 .925a1 1 0 0 0 -.44 1.684l4.622 4.499-1.09 6.355a1 1 0 0 0 1.464 .944l5.706 -3 5.693 3a1 1 0 0 0 1.352 -1.1l-1.091 -6.355 4.624 -4.5a1 1 0 0 0 -.633 -1.62l-6.38 -.926-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z"/>
                </svg>
            </span>
        `;
    }
    return stars;
}

function renderDoctors(data) {
    const table = document.querySelector("#top5DoctorBasedOnRating tbody");
    table.innerHTML = "";
    data.forEach(doc => {
        const row = `
            <tr>
                <td>
                    <div class="d-flex py-1 align-items-center">
                        <span class="avatar me-2" style="background-image: url(${doc.profile_img})"></span>
                        <div class="flex-fill">
                            <a href="medical-professional-management?action=view&id=${btoa(doc.doctor_id)}&userId=${btoa(doc.user_id)}" class="text-reset d-block">${doc.doctor_name}</a>
                            <div class="d-flex text-muted fs-12">
                                <div>${doc.speciality_names}</div>
                            </div>
                        </div>
                    </div>
                </td>
                <td class="text-secondary">
                    <span class="gl-star-rating gl-star-rating--ltr">
                        <span class="gl-star-rating--stars" data-rating="${doc.rating}">
                            ${generateStars(doc.rating)}
                        </span>
                    </span>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                        <span class="badge bg-green me-1"></span>
                        <span>${doc.noOfAppointment}</span>
                    </div>
                </td>
            </tr>
        `;
        table.innerHTML += row;
    });
}

function renderHospitals(data) {
    const table = document.querySelector("#top5HospitalBasedOnRating tbody");
    table.innerHTML = "";
    data.forEach(hospital => {
        const row = `
            <tr>
                <td>
                    <div class="d-flex py-1 align-items-center">
                        <span class="avatar me-2" style="background-image: url(${hospital.hospital_logo})"></span>
                        <div class="flex-fill">
                            <a href="hospital-management?action=view&id=${btoa(hospital.hospital_id)}&userId=${btoa(hospital.user_id)}" class="text-reset d-block">${hospital.hospital_name}</a>
                        </div>
                    </div>
                </td>
                <td class="text-secondary">
                    <span class="gl-star-rating gl-star-rating--ltr">
                        <span class="gl-star-rating--stars" data-rating="${hospital.rating}">
                            ${generateStars(hospital.rating)}
                        </span>
                    </span>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                        <span class="badge bg-green me-1"></span>
                        <span>${hospital.noOfAppointment}</span>
                    </div>
                </td>
            </tr>
        `;
        table.innerHTML += row;
    });
}

function renderDoctorsByEarning(data) {
    const table = document.querySelector("#top5DoctorBasedOnEarning tbody");
    table.innerHTML = "";
    data.forEach(doc => {
        const row = `
            <tr>
                <td>
                   <div class="d-flex py-1 align-items-center">
                        <span class="avatar me-2" style="background-image: url(${doc.profile_img})"></span>
                        <div class="flex-fill">
                            <a href="medical-professional-management?action=view&id=${btoa(doc.doctor_id)}&userId=${btoa(doc.user_id)}" class="text-reset d-block">${doc.doctor_name}</a>
                            <div class="d-flex text-muted fs-12">
                                <div>${doc.speciality_names}</div>
                            </div>
                        </div>
                    </div>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                        <span class="badge bg-green me-1"></span>
                        <span>${doc.noOfAppointment}</span>
                    </div>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                       TZS ${formatNumber(doc.total_earning)}
                     </div>
                </td>
            </tr>
        `;
        table.innerHTML += row;
    });
}

function renderHospitalsByEarning(data) {
    const table = document.querySelector("#top5HospitalBasedOnEarning tbody");
    table.innerHTML = "";
    data.forEach(hospital => {
        const row = `
            <tr>
                <td>
                    <div class="d-flex py-1 align-items-center">
                        <span class="avatar me-2" style="background-image: url(${hospital.hospital_logo})"></span>
                        <div class="flex-fill">
                            <a href="hospital-management?action=view&id=${btoa(hospital.hospital_id)}&userId=${btoa(hospital.user_id)}" class="text-reset d-block">${hospital.hospital_name}</a>
                        </div>
                    </div>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                        <span class="badge bg-green me-1"></span>
                        <span>${hospital.noOfAppointment}</span>
                    </div>
                </td>
                <td class="text-secondary">
                    <div class="d-flex align-items-center">
                       TZS ${formatNumber(hospital.total_earning)}
                     </div>
                </td>
            </tr>
        `;
        table.innerHTML += row;
    });
}

// Initial call to fetch data for the default period (Last 7 days)
getDashboardDetails();


// Function to initialize and update the Leaflet Map with patient locations
async function initializeAndUpdateMap(MapData=[]) {
    const mapElement = document.getElementById('map-world');
    if (mapElement) {
        // Initialize the map centered on Tanzania
        const map = L.map('map-world').setView([-6.3690, 34.8888], 6);

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        }).addTo(map);

        // Add markers for each patient
        MapData.forEach(patient => {
            if (patient.location_latitude && patient.location_longitude && patient.patient_name) {
                L.marker([patient.location_latitude, patient.location_longitude])
                    .addTo(map)
                    .bindTooltip(patient.patient_name, { permanent: false, direction: 'top' });
            }
        });

        // Optionally hide leaflet bottom-right controls
        const leafletControl = document.querySelector('.leaflet-bottom.leaflet-right');
        if (leafletControl) {
            leafletControl.style.display = 'none';
        }

    }
}
