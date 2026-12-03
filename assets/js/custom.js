// Show the loading spinner until the page content is ready
window.onload = function () {
  // Hide the spinner
  //  document.getElementById("loading").style.display = "none";

  // Show the page content
  // document.getElementById("page-wrapper").style.display = "block";
};

function alertErrorMessage(e) {
  toastr.error(e);
}
function alertSuccessMessage(e) {
  toastr.success(e);
}
var fcm_device_token = '';

var selectInstancesTomSelect = {}; // Store TomSelect instances

function initializeTomSelect(elementDefaults) {
  Object.keys(elementDefaults).forEach(function (elementId) {
    var el = document.getElementById(elementId);
    var defaultValue = elementDefaults[elementId];
    if (el && window.TomSelect) {
      if (selectInstancesTomSelect[elementId]) {
        selectInstancesTomSelect[elementId].destroy();
      }
      selectInstancesTomSelect[elementId] = new TomSelect(el, {
        items: defaultValue,
      });
    }
  });
}

// Function to encrypt data using AES-CBC with Web Crypto API
// Function to encrypt data using AES-CBC with Web Crypto API
function encryptData(data) {
  const encryptKey = "HEALTHCARE"; // Base key

  // Convert the key into a CryptoKey using the Web Crypto API
  return generate256BitKey(encryptKey)
    .then((key) => {
      return window.crypto.subtle.importKey(
        "raw",
        key, // Use a 256-bit key
        {
          name: "AES-CBC",
        },
        false,
        ["encrypt"]
      );
    })
    .then((key) => {
      // Generate a random IV (Initialization Vector)
      const iv = window.crypto.getRandomValues(new Uint8Array(16)); // 16 bytes for AES-256-CBC

      // Encode the data to an ArrayBuffer
      const encodedData = new TextEncoder().encode(data);

      // Encrypt the data
      return window.crypto.subtle.encrypt(
        {
          name: "AES-CBC",
          iv: iv,
        },
        key,
        encodedData
      ).then((encrypted) => {
        // Combine the IV and encrypted data
        const combinedData = new Uint8Array(iv.length + encrypted.byteLength);
        combinedData.set(iv);
        combinedData.set(new Uint8Array(encrypted), iv.length);

        // Convert to Base64 and make it URL-safe
        const base64Data = arrayBufferToBase64(combinedData);
        return base64Data.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); // URL-safe Base64
      });
    });
}

// Helper function to generate a 256-bit key from a string
function generate256BitKey(key) {
  const keyBytes = new TextEncoder().encode(key);
  const paddedKey = new Uint8Array(32); // 256 bits = 32 bytes

  // Copy the key into the first part of the padded array
  paddedKey.set(keyBytes.slice(0, 32)); // Take only up to 32 bytes

  return Promise.resolve(paddedKey); // Return a resolved promise with raw bytes
}

// Helper function to convert ArrayBuffer to Base64
function arrayBufferToBase64(buffer) {
  const binary = String.fromCharCode(...new Uint8Array(buffer));
  return btoa(binary);
}

function multipleClickDisabled(btnId, btnName = "") {
  var button = $("#" + btnId);
  button.prop("disabled", true).addClass("disabled");
  if (btnName) button.text(btnName);
  else button.text("Saving...");
}

function multipleClickEnable(btnId, btnName = "") {
  var button = $("#" + btnId);
  button.prop("disabled", false).removeClass("disabled");
  if (btnName) button.text(btnName);
  else button.text("Save");
}


function togglePasswordVisibility() {
  const passwordField = document.getElementById("password");
  const toggleIcon = document.querySelector(".toggle-password");
  if (passwordField.type === "password") {
    passwordField.type = "text";
    toggleIcon.classList.remove("fa-eye");
    toggleIcon.classList.add("fa-eye-slash");
  } else {
    passwordField.type = "password";
    toggleIcon.classList.remove("fa-eye-slash");
    toggleIcon.classList.add("fa-eye");
  }
}

var options = {
  plugins: ["remove_button"],
  create: true, // Enables creating new options
  persist: false, // Prevents saving new items in dropdown permanently
  maxItems: null, // Allows multiple selections
  onItemRemove: function (value) {
    const option = this.getOption(value);
    if (option) {
      option.remove();
    }
  },
  render: {
    option: function (data, escape) {
      return '<div class="d-flex"><span>' + escape(data.text) + "</span></div>";
    },
    item: function (data, escape) {
      return "<div>" + escape(data.text) + "</div>";
    },
  },
  onItemAdd: function () {
    this.setTextboxValue("");
    this.refreshOptions();
  },
};

var imageFileInput = document.getElementById("imageFile");
if (imageFileInput) {
  imageFileInput.addEventListener("change", function (event) {
    // Get the file from the input
    var file = event.target.files[0];

    // Check if a file was selected
    if (file) {
      // Create a new FileReader object
      var reader = new FileReader();

      // Define what happens when the file is loaded
      reader.onload = function (e) {
        // Create an image element
        var img = document.createElement("img");
        img.src = e.target.result; // Set the source of the image to the result of the FileReader

        // Set the style of the image to fit within the div (optional)
        img.style.maxWidth = "100%";
        img.style.height = "auto";

        // Clear any existing content in the photoPreview div
        var previewDiv = document.getElementById("photoPreview");
        previewDiv.innerHTML = ""; // Clear previous images or content

        // Append the new image to the div
        previewDiv.appendChild(img);
      };

      // Read the file as a data URL
      reader.readAsDataURL(file);
    }
  });
}

$(document).ready(function () {
  $(".input-group-text a").on("click", function (e) {
    e.preventDefault();
    let inputField = $(this).closest(".input-group").find("input");
    let icon = $(this).find("svg");

    if (inputField.attr("type") === "password") {
      inputField.attr("type", "text");
      icon.attr("stroke", "#007bff"); // Change icon color to indicate visibility
    } else {
      inputField.attr("type", "password");
      icon.attr("stroke", "currentColor"); // Reset icon color
    }
  });
});

async function logout() {
  var result = await RequestHandler.post(apiCallUrl + 'logout?fcm_token=' + fcm_device_token, {});
  window.location.href = siteUrl + 'logout.php';
}

document.addEventListener('DOMContentLoaded', function () {
  // Get all tabs and tab content
  const allTabs = document.querySelectorAll('.page-body .nav-link:not(.modal .nav-link)');
  const allTabContents = document.querySelectorAll('.tab-pane:not(.modal .tab-pane)');

  // If no activeTab is found in localStorage, leave the default tab as active
  const activeTab = localStorage.getItem('activeTab');

  if (activeTab) {

    // Set the active tab from localStorage
    const tabToActivate = document.querySelector(`.nav-link[href="#${activeTab}"]:not(.modal .nav-link)`);
    if (tabToActivate) {
      // Deactivate all tabs and content initially if there is a saved active tab
      allTabs.forEach(tab => tab.classList.remove('active'));
      allTabContents.forEach(content => content.classList.remove('active', 'show'));

      tabToActivate.classList.add('active');  // Activate the tab

      const tabContent = document.getElementById(activeTab);
      if (tabContent) {
        tabContent.classList.add('active', 'show');  // Activate the content
      }
    }
  } else {
    // If no active tab in localStorage or the saved tab doesn't exist, keep the first tab and its content as active
    const firstTab = allTabs[0];
    console.log(firstTab);

    const firstTabContent = firstTab ? document.querySelector(firstTab.getAttribute('href')) : null;

    if (firstTab && firstTabContent) {
      firstTab.classList.add('active');
      firstTabContent.classList.add('active', 'show');
    }
  }

  // Add click event listeners to all tabs to save the active tab in localStorage
  allTabs.forEach(tabLink => {
    tabLink.addEventListener('click', function (e) {
      e.preventDefault(); // Prevent default anchor behavior
      console.log("click tab");

      const activeTabId = this.getAttribute('href').substring(1); // Remove the '#' character
      localStorage.setItem('activeTab', activeTabId);

      // Activate the clicked tab and its content
      allTabs.forEach(tab => tab.classList.remove('active'));
      allTabContents.forEach(content => content.classList.remove('active', 'show'));

      this.classList.add('active');
      const tabContent = document.getElementById(activeTabId);
      if (tabContent) {
        tabContent.classList.add('active', 'show');
      }
    });
  });
});


getConfigurationDynamicImages();
var adeCareLogo = [];
var adeCareLoginImages = [];

function getConfigurationDynamicImages() {
  // Show skeleton loader for the logo
  var logoElement = document.getElementById("adecareLogo");
  var classRandomElement = document.getElementsByClassName("random-bg-image");
  if (logoElement) {
    logoElement.src = siteUrl + "assets/images/logo/adecare-logo.png"; // Replace with the path to your skeleton loader image
  }

  $.ajax({
    url: apiCallUrl + "config/get-images",
    method: "GET",
    dataType: "json",
    success: function (response) {
      if (response.status) {
        adeCareLogo = response.data.logo || []; // Set the logo URL
        adeCareLoginImages = response.data.login_images || []; // Set the Login Images URL

        // Check adeCareLogo if it exists, then set the image for the <img> element
        if (adeCareLogo.length > 0) {
          var logoUrl = adeCareLogo[0] || ""; // Get the logo URL
          if (logoElement) {
            logoElement.src = logoUrl; // Set the logo image for the <img> element
          }
        }

        if (classRandomElement.length > 0) {
          for (var i = 0; i < classRandomElement.length; i++) {
            var randomImageUrl = adeCareLoginImages[Math.floor(Math.random() * adeCareLoginImages.length)];
            classRandomElement[i].style.backgroundImage = `url(${randomImageUrl})`;
          }

        }
      } else {
        alertErrorMessage(response.message || "Failed to load images.");
      }
    },
    error: function (xhr, status, error) {
      alertErrorMessage("An error occurred while fetching images: " + error);
    },
  });
}

function formatNumber(num) {
  // Format number with commas
  let formattedNum = num.toLocaleString();

  // If the number is large, shorten it (e.g., 1000 -> "1k", 1000000 -> "1M")
  if (num >= 1000000) {
    formattedNum = (num / 1000000).toFixed(1) + 'M'; // Converts to million with 1 decimal
  } else if (num >= 1000) {
    formattedNum = (num / 1000).toFixed(1) + 'k'; // Converts to thousand with 1 decimal
  }

  return formattedNum;
}


function getDeviceInfo() {
  var deviceInfo = {
    userAgent: navigator.userAgent,                // Full user agent string
    platform: navigator.platform,                  // OS platform (e.g., "Win32", "MacIntel")
    language: navigator.language,                  // Browser language (e.g., "en-US")
    screenWidth: window.innerWidth,                // Browser window width
    screenHeight: window.innerHeight,              // Browser window height
    deviceMemory: navigator.deviceMemory || 'N/A', // Available device memory (if supported)
    hardwareConcurrency: navigator.hardwareConcurrency || 'N/A', // Number of logical processor cores
    appVersion: navigator.appVersion,              // Browser version
    appName: navigator.appName,                    // Browser name (e.g., "Netscape")
    browser: detectBrowser(),                      // Browser name (using helper function)
    isMobile: /Mobi|Android/i.test(navigator.userAgent), // Simple check for mobile device
    isTouchDevice: 'ontouchstart' in window,       // Check if it's a touch device (e.g., tablet, phone)
  };

  // Convert the device info object into a single string (JSON format)
  var deviceInfoString = JSON.stringify(deviceInfo);

  return deviceInfoString;
}

// Helper function to detect the browser
function detectBrowser() {
  const userAgent = navigator.userAgent;
  if (/chrome/i.test(userAgent)) return "Chrome";
  if (/firefox/i.test(userAgent)) return "Firefox";
  if (/safari/i.test(userAgent)) return "Safari";
  if (/msie/i.test(userAgent)) return "Internet Explorer";
  return "Unknown";
}

// Firebase configuration (replace with your Firebase config)
var firebaseConfig = {
  apiKey: "AIzaSyBS8FZ1O5xJ4tI5xJeQj_3H0dasvaD0X-Q",
  authDomain: "adecarehealth.firebaseapp.com",
  projectId: "adecarehealth",
  storageBucket: "adecarehealth.firebasestorage.app",
  messagingSenderId: "808627861588",
  appId: "1:808627861588:web:f38482c4d33aea0faf55c1",
  measurementId: "G-S9YF4HLDKD"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get Firebase messaging instance
var messaging = firebase.messaging();
// Request permission to show notifications (native browser prompt)
async function requestPermission() {
  const permission = await Notification.requestPermission();

  if (permission === "granted") {
    await getFcmToken();
  } else if (permission === "denied") {
    console.warn("Notifications are blocked. Prompting user to open settings.");
    openBrowserSettings();
  } else {
    console.log("Notification permission was dismissed or closed.");
  }
}

// Get FCM token function
async function getFcmToken() {
  try {
    const currentToken = await messaging.getToken({
      vapidKey: 'BLg_RwDkEL8MZ3nP9-RUErURoxxwY-097vEDWB9mFgB32OpBZW1W0b5GpoOMUO5XJb5XmRTzuzjQk5C9dbjk98s',
    });

    if (currentToken) {
      console.log('FCM Token:', currentToken);
      window.fcm_device_token = currentToken;
    } else {
      console.warn('No registration token available');
    }
  } catch (error) {
    console.error('Error retrieving FCM token:', error);
  }
}

// Show browser-specific instructions for enabling notifications
function openBrowserSettings() {
  const userAgent = navigator.userAgent.toLowerCase();

  if (userAgent.includes("chrome")) {
    // Only works if typed directly into address bar
    alertErrorMessage("To enable notifications: Go to Chrome settings > Privacy and security > Site settings > Notifications.");
    window.open("chrome://settings/content/notifications", "_blank");
  } else if (userAgent.includes("firefox")) {
    alertErrorMessage("To enable notifications: Go to Firefox settings > Privacy & Security > Permissions > Notifications > Settings.");
  } else if (userAgent.includes("safari")) {
    alertErrorMessage("To enable notifications: Go to Safari > Preferences > Websites > Notifications.");
  } else if (userAgent.includes("edge")) {
    alertErrorMessage("To enable notifications: Go to Edge settings > Cookies and site permissions > Notifications.");
    window.open("edge://settings/content/notifications", "_blank");
  } else {
    alertErrorMessage("Please go to your browser's settings to allow notifications for this site.");
  }
}

// Handle foreground push notifications
messaging.onMessage(function (payload) {
  console.log("Message received. ", payload); // Log the incoming payload

  // Notification title and options
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon
  };

  // Show the notification (only if permission is granted)
  if (Notification.permission === "granted") {
    new Notification(notificationTitle, notificationOptions);
  }
});

async function getUnreadNotification() {
  try {
    var unreadNotification = await RequestHandler.get(apiCallUrl + 'notification/get');
    if (unreadNotification.status) {
      const notifications = unreadNotification.data.slice(0, 20); // Get the latest 20 notifications
      const notificationList = document.querySelector('.list-group.list-group-flush');

      // Clear existing notifications
      notificationList.innerHTML = '';

      if (notifications.length > 0) {
        notifications.forEach(notification => {
          const isReadClass = notification.is_read ? '' : 'status-dot-animated bg-red';
          const listItem = `
            <div class="list-group-item">
              <div class="row align-items-center">
                <div class="col-auto"><span class="status-dot ${isReadClass} d-block"></span></div>
                <div class="col text-truncate">
                  <a href="#" class="text-body d-block">${notification.message}</a>
                  <div class="d-block text-secondary text-truncate mt-n1">${notification.notification_datetime}</div>
                </div>
                <div class="col-auto">
                  <a href="#" class="list-group-item-actions">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon text-muted icon-2">
                      <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          `;
          notificationList.insertAdjacentHTML('beforeend', listItem);
        });
      } else {
        // If no notifications, show a message
        notificationList.innerHTML = `
          <div class="text-center text-muted my-5">
            <p>No new notifications</p>
          </div>
        `;
      }

      return notifications;
    } else {
      return 0;
    }
  } catch (error) {
    console.error('Error fetching unread notifications:', error);
    return 0;
  }
}

if (loginRoleId == 4) {
  getUnreadNotification(); // Fetch unread notifications for role ID 4

  // requestPermission(); // Request permission for notifications
}

function closeDropdown(button) {
  const dropdownMenu = button.closest('.dropdown-menu');
  const dropdown = bootstrap.Dropdown.getInstance(dropdownMenu.previousElementSibling);
  if (dropdown) {
    dropdown.hide();
  }
}