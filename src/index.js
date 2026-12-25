/*
 * Application Entry Point
 *
 * Starts and manages the web server and device polling.
 */

import "dotenv/config";

import { startServer } from "./server.js";
import { startPolling } from "./jsonParser.js";


// Application state
let server;
let stopPolling = () => { };


// Graceful shutdown
async function shutdown() {

    console.log("\n[APP] Shutting down...");

    // Stop automatic polling
    stopPolling();

    // Stop web server
    if (server) {
        await new Promise(resolve => {
            server.close(resolve);
        });

        console.log("[WEB] Server stopped.");
    }

    console.log("[APP] Shutdown complete.");
}


// Start application
async function main() {

    try {

        // Start web server
        server = await startServer();

        // Start device polling
        stopPolling = startPolling(

            // Called whenever new data is available
            (data) => {

                console.log("\n========== NETWORK UPDATE ==========");

                console.log(
                    "Timestamp:",
                    new Date(data.timestamp).toLocaleString("de-DE", {
                        timeZone: "Europe/Berlin",
                        dateStyle: "short",
                        timeStyle: "medium"
                    })
                );

                console.log("\nDevice statistics:");
                console.log("Registered:", data.totalRegistered);
                console.log("Included:", data.totalIncluded);

                console.log("\nFiltered devices:");
                console.table(data.devices);
            },

            // Error handling
            (message, error) => {
                console.error(message, error);
            }
        );

    } catch (error) {

        console.error("[APP] Failed to start:", error.message);
        process.exitCode = 1;

        if (server) {
            await new Promise(resolve => server.close(resolve));
        }
    }
}


// Shutdown handlers
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);


// Run application
main();