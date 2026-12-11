const icons = { mail: '<path d="M3 5h18v14H3z"/><path d="m3 6 9 7 9-7"/>', lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>', arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>', spark: '<path d="m12 2 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>', shield: '<path d="M12 3 4 6v5c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-5"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', chart: '<path d="M4 19V9m6 10V5m6 14v-7m5 7H2"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/>', stethoscope: '<path d="M4 3v6a5 5 0 0 0 10 0V3M2 3h4m6 0h4M14 9v5a4 4 0 0 0 8 0v-1"/><circle cx="20" cy="11" r="2"/>', activity: '<path d="M3 12h4l2-7 4 14 2-7h6"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', wallet: '<path d="M3 6h16v14H3zM3 9h18v8h-5a3 3 0 0 1 0-6h5"/>', file: '<path d="M6 2h8l4 4v16H6zM14 2v5h5M9 12h6m-6 4h6"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>', support: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 17h.01"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', download: '<path d="M12 3v12m-4-4 4 4 4-4M5 20h14"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="m5 12 4 4L19 6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', filter: '<path d="M3 5h18l-7 8v5l-4 2v-7z"/>', device: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>', pause: '<path d="M9 6v12M15 6v12"/>', expand: '<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/>', upload: '<path d="M12 16V4m-4 4 4-4 4 4M5 20h14"/>' };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
function hydrate(root = document) { root.querySelectorAll("[data-icon]").forEach(el => { const key = el.dataset.icon; if (!icons[key]) return; el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>` }) }
const sidebar = document.querySelector('#sidebar');
const backdrop = document.querySelector('#backdrop');
const closeMenu = () => { sidebar?.classList.remove('open'); backdrop?.classList.remove('show'); document.querySelector('#menuBtn')?.setAttribute('aria-expanded', 'false') };
document.querySelector('#menuBtn')?.addEventListener('click', () => { sidebar?.classList.add('open'); backdrop?.classList.add('show'); document.querySelector('#menuBtn')?.setAttribute('aria-expanded', 'true') });
document.querySelector('#closeSide')?.addEventListener('click', closeMenu);
backdrop?.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu() });
window.showToast = function (title, message) { const toast = document.querySelector('#toast'); if (!toast) return; const titleNode = document.querySelector('#toastTitle'), messageNode = document.querySelector('#toastMessage'); if (titleNode) titleNode.textContent = title || 'Done'; if (messageNode) messageNode.textContent = message || 'Action completed.'; toast.classList.add('show'); window.setTimeout(() => toast.classList.remove('show'), 2800) };
hydrate();


// Sign out
jQuery(function ($) {

    function signOut() {
        $.ajax({
            url: window.apiCallUrl + 'logout',
            method: 'POST',
            headers: { Authorization: 'Bearer ' + window.apiToken, Accept: 'application/json' }
        }).always(function () {
            window.location.href = window.siteUrl + 'logout';
        });
    }

    function setNavCount(key, value) {
        var $el = $('[data-nav-count="' + key + '"]');
        if (!$el.length || value === undefined || value === null) return;
        $el.text(String(value)).prop('hidden', false);
    }

    function loadSidebarCounts() {
        if (!window.apiCallUrl || !window.apiToken || !$('[data-nav-count]').length) return;
        $.ajax({
            url: window.apiCallUrl + 'admin/dashboard',
            method: 'GET',
            headers: { Authorization: 'Bearer ' + window.apiToken, Accept: 'application/json' }
        }).done(function (res) {
            var d = (res && res.data) || {};
            if (d.patients) setNavCount('patients', d.patients.total);
            if (d.clinicians) setNavCount('cardiologists', d.clinicians.total);
            if (d.consultations) setNavCount('consultations', d.consultations.total);
        });
    }

    window.refreshSidebarCounts = loadSidebarCounts;
    loadSidebarCounts();

    // Prevent <label> click from opening the hidden native <select> alongside Select2
    $(document).on('click', 'label', function (e) {
        if ($(this).children('select.select2-hidden-accessible').length) {
            e.preventDefault();
        }
    });

    $('#signOutBtn').on('click', signOut);
});