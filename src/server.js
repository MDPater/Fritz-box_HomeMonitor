/*
 * Web Server
 *
 * Serves the frontend and provides API endpoints
 * for device and connection history data.
 */

import express from "express";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pollDevices } from "../src/jsonParser.js"

// Paths
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEVICES_FILE = path.join(__dirname, "../data/devices.json");
const HISTORY_FILE = path.join(__dirname, "../data/history.json");

const PUBLIC_DIR = path.join(__dirname, "../public");
const INDEX_FILE = path.join(PUBLIC_DIR, "index.html");

// Configuration
const app = express();
const PORT = 3000;


// Serve frontend
app.use(express.static(PUBLIC_DIR));

app.get("/", (req, res) => {
    res.sendFile(INDEX_FILE);
});


// Read JSON files
async function readJSON(file, fallback = null) {
    try {
        const content = await readFile(file, "utf-8");
        return JSON.parse(content);

    } catch (error) {
        if (error.code === "ENOENT" && fallback !== null) {
            return fallback;
        }

        throw error;
    }
}


// API: Current devices
app.get("/api/devices", async (req, res) => {
    try {
        const data = await readJSON(DEVICES_FILE);

        res.set("Cache-Control", "no-store");
        res.json(data);

    } catch (error) {
        console.error("[WEB] Could not read devices.json:", error.message);

        res.status(503).json({
            error: "Device data currently unavailable."
        });
    }
});


// API: Connection history
app.get("/api/history", async (req, res) => {
    try {
        const data = await readJSON(HISTORY_FILE, {
            events: []
        });

        res.set("Cache-Control", "no-store");
        res.json(data);

    } catch (error) {
        console.error("[WEB] Could not read history.json:", error.message);

        res.status(500).json({
            error: "Could not load connection history."
        });
    }
});

app.post("/api/poll", async (req, res) => {

    try {

        await pollDevices();

        res.json({
            success: true
        });

    } catch (error) {

        console.error("[WEB] Manual poll failed:", error);

        res.status(500).json({
            success: false,
            error: "Polling failed"
        });

    }

});


// Start web server
export function startServer() {
    return new Promise((resolve, reject) => {
        const server = app.listen(PORT, '0.0.0.0');

        server.once("error", reject);

        server.once("listening", () => {
            console.log(`[WEB] Server running at http://localhost:${PORT}`);
            resolve(server);
        });
    });
}