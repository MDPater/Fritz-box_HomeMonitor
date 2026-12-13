//Application entry point

import dotenv from "dotenv";
dotenv.config();

import { startPolling } from "./jsonParser.js";

const stopPolling = startPolling(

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
        console.log("Excluded by Hostname:", data.excludedByHostname);
        console.log("Excluded by Interface:", data.excludedByConnection);

        console.log("\nFiltered devices:");
        console.table(data.devices);
    },

    // Error handling
    (message, error) => {
        console.error(message, error);
    }
);


// Graceful shutdown
process.on("SIGINT", () => {
    console.log("\n[APP] Shutting down...");

    stopPolling();

    process.exit(0);
});
