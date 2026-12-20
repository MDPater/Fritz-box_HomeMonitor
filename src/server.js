/*

Start and keep run the website

display JSON from jsonParser.js

*/
/*
 * Web Server
 *
 * Serves the frontend and provides API endpoints
 * for device and connection history data.
 */

import "dotenv/config";
import express from "express";
import { readFile } from "node:fs/promises";
import { startPolling } from "./jsonParser.js";

import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data files
const DEVICES_FILE = path.join(__dirname, "../data/devices.json");
const HISTORY_FILE = path.join(__dirname, "../data/history.json");

// Frontend
const PUBLIC_DIR = path.join(__dirname, "../public");
const INDEX_FILE = path.join(PUBLIC_DIR, "index.html");

// Configuration
const app = express();
const PORT = Number(process.env.WEB_PORT) || 3000;


// Serve frontend files (CSS, JS, images)
app.use(express.static(PUBLIC_DIR));

// Homepage
app.get("/", (req, res) => {
    res.sendFile(INDEX_FILE);
});


// Read JSON file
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


// Start server
const server = app.listen(PORT, () => {

    console.log(`[WEB] Server running at http://localhost:${PORT}`);

    startPolling();
});


// Graceful shutdown
function shutdown() {

    console.log("\n[WEB] Shutting down...");

    server.close(() => {
        console.log("[WEB] Server stopped.");
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);