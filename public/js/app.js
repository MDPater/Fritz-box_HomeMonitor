
/*
 * Frontend Device Dashboard
 *
 * Retrieves device data from the server
 * and updates the dashboard.
 */

// Configuration
const REFRESH_INTERVAL = 5000;


// DOM Elements
const deviceList = document.getElementById("deviceList");

const totalRegistered = document.getElementById("totalRegistered");
const totalIncluded = document.getElementById("totalIncluded");
const totalOnline = document.getElementById("totalOnline");

const refreshButton = document.getElementById("refreshButton");
const refreshIcon = document.getElementById("refreshIcon");
const refreshText = document.getElementById("refreshText");

const lastUpdated = document.getElementById("lastUpdated");
const connectionStatus = document.getElementById("connectionStatus");

let isLoading = false;


// Format timestamp
function formatTimestamp(timestamp) {

    if (!timestamp) return "Unknown";

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) return "Unknown";

    return date.toLocaleString("de-DE", {
        timeZone: "Europe/Berlin",
        dateStyle: "short",
        timeStyle: "medium"
    });
}


// Create device card
function createDeviceCard(device) {

    const isOnline = device.active === true;

    const column = document.createElement("div");
    column.className = "col-12 col-md-6 col-lg-4";

    const card = document.createElement("div");
    card.className = "device-card";

    // Device header
    const header = document.createElement("div");
    header.className = "d-flex justify-content-between align-items-start mb-3";

    const hostname = document.createElement("div");
    hostname.className = "device-name";
    hostname.textContent = device.hostname || "Unknown device";

    const status = document.createElement("span");
    status.className = "badge " + (
        isOnline ? "text-bg-success" : "text-bg-secondary"
    );

    const dot = document.createElement("span");
    dot.className = "status-dot " + (
        isOnline ? "status-online" : "status-offline"
    );

    status.append(dot);
    status.append(document.createTextNode(
        isOnline ? "Online" : "Offline"
    ));

    header.append(hostname, status);

    // Device information
    const info = document.createElement("div");
    info.className = "device-info";

    const fields = [
        ["IP Address", device.ip],
        ["MAC Address", device.mac],
    ];

    fields.forEach(([label, value]) => {

        const line = document.createElement("p");
        line.className = "mb-2";

        const strong = document.createElement("strong");
        strong.textContent = label + ": ";

        const text = document.createElement("span");
        text.textContent = value || "Unknown";

        line.append(strong, text);
        info.appendChild(line);
    });

    card.append(header, info);
    column.appendChild(card);

    return column;
}


// Display devices
function displayDevices(data) {

    const devices = Array.isArray(data.devices) ? data.devices : [];

    // Statistics
    totalRegistered.textContent = data.totalRegistered ?? 0;
    totalIncluded.textContent = data.totalIncluded ?? devices.length;

    const onlineDevices = devices.filter(
        device => device.active === true
    );

    totalOnline.textContent = onlineDevices.length;

    // Last update
    lastUpdated.textContent = formatTimestamp(data.timestamp);

    // Clear previous device cards
    deviceList.replaceChildren();

    // Empty state
    if (devices.length === 0) {

        const empty = document.createElement("div");
        empty.className = "col-12 text-center text-secondary py-5";
        empty.textContent = "No devices found.";

        deviceList.appendChild(empty);
        return;
    }

    // Create device cards
    devices.forEach(device => {
        deviceList.appendChild(createDeviceCard(device));
    });
}


// Load device data
async function loadDevices() {

    if (isLoading) return;

    isLoading = true;

    try {

        const response = await fetch("/api/devices", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        displayDevices(data);

        connectionStatus.textContent = "Connected";
        connectionStatus.className = "badge text-bg-success";

    } catch (error) {

        console.error("[WEB] Failed to load devices:", error);

        connectionStatus.textContent = "Connection error";
        connectionStatus.className = "badge text-bg-danger";

    } finally {

        isLoading = false;
    }
}


// Initial load
loadDevices();

// Manually trigger device polling
async function refreshDevices() {

    if (isLoading) return;

    refreshButton.disabled = true;
    refreshIcon.classList.add("spinning");
    refreshText.textContent = "Refreshing...";

    try {

        const response = await fetch("/api/poll", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        // Reload device data after polling finishes
        await loadDevices();

    } catch (error) {

        console.error("[WEB] Manual refresh failed:", error);

    } finally {

        refreshButton.disabled = false;
        refreshIcon.classList.remove("spinning");
        refreshText.textContent = "Refresh";

    }
}


// Manual refresh button
refreshButton.addEventListener("click", refreshDevices);


// Automatic refresh
setInterval(loadDevices, REFRESH_INTERVAL);
