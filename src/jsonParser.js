/*
 * JSON Parser and Device Polling
 *
 * Retrieves devices from the FRITZ!Box,
 * filters them and prepares the data.
 */

import { readFile } from "node:fs/promises";
import { getActiveDevices } from "./fritzbox.js";

// Configuration
const POLL_INTERVAL = Number(process.env.POLL_INTERVAL) || 900000;

// exclude.json is located in the project root
const EXCLUDE_FILE = new URL("../data/exclude.json", import.meta.url);


// Load exclusion configuration
async function loadExclusions() {
    try {
        const file = await readFile(EXCLUDE_FILE, "utf-8");
        const exclusions = JSON.parse(file);

        return {
            hostnames: (exclusions.hostnames || [])
                .map(name => name.toLowerCase().trim()),

            connectionTypes: (exclusions.connectionTypes || [])
                .map(type => type.toLowerCase().trim())
        };

    } catch (error) {
        console.error("[POLL] Could not load exclude.json:", error.message);
        throw error;
    }
}


// Parse and filter devices
export async function parseDevices(rawDevices) {

    const exclusions = await loadExclusions();

    const filteredDevices = [];

    let excludedByHostname = 0;
    let excludedByConnection = 0;

    for (const device of rawDevices) {

        const hostname = String(device.hostname || "Unknown")
            .trim();

        const interfaceType = String(device.interfaceType || "")
            .trim()
            .toLowerCase();

        // Check excluded hostnames
        const hostnameExcluded = exclusions.hostnames.some(
            pattern => hostname.toLowerCase().includes(pattern)
        );

        if (hostnameExcluded) {
            excludedByHostname++;
            continue;
        }

        // Check excluded connection types
        if (exclusions.connectionTypes.includes(interfaceType)) {
            excludedByConnection++;
            continue;
        }

        // Keep device
        filteredDevices.push({
            hostname,
            mac: device.mac,
            ip: device.ip,
            active: device.active,
            interfaceType: device.interfaceType,
            addressSource: device.addressSource,
            leaseTimeRemaining: device.leaseTimeRemaining
        });
    }

    return {
        timestamp: new Date().toISOString(),
        totalRegistered: rawDevices.length,
        totalIncluded: filteredDevices.length,
        excludedByHostname,
        excludedByConnection,
        devices: filteredDevices
    };
}


// Retrieve and parse devices
export async function pollDevices() {

    console.log("\n[POLL] Starting device poll...");

    const rawDevices = await getActiveDevices();

    const parsedData = await parseDevices(rawDevices);

    console.log("[POLL] Poll completed.");
    console.log(`[POLL] Registered: ${parsedData.totalRegistered}`);
    console.log(`[POLL] Included: ${parsedData.totalIncluded}`);

    return parsedData;
}


// Start recurring polling
export function startPolling(onUpdate, onError = console.error) {

    let stopped = false;
    let timeoutId;

    async function runPoll() {

        if (stopped) return;

        try {
            const data = await pollDevices();

            if (onUpdate) {
                onUpdate(data);
            }

        } catch (error) {
            onError("[POLL] Failed:", error);
        }

        // Schedule next poll after current poll finishes
        if (!stopped) {
            timeoutId = setTimeout(runPoll, POLL_INTERVAL);
        }
    }

    // Run immediately
    runPoll();

    console.log(
        `[POLL] Automatic polling enabled: every ${POLL_INTERVAL / 60000} minutes`
    );

    // Return stop function
    return function stopPolling() {
        stopped = true;
        clearTimeout(timeoutId);
        console.log("[POLL] Polling stopped.");
    };
}
