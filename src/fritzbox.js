/*

Connection to fritz.box

API calls to fritz.box

*/

import { Fritzbox } from "fritzbox";

let connectionInitialized = false;
const HOSTS_SERVICE = "urn:dslforum-org:service:Hosts:1";

var options = {
    host: process.env.FRITZ_HOST || "fritz.box",
    port: Number(process.env.FRITZ_PORT) || 49000,
    ssl: false,
    user: process.env.FRITZ_USER,
    password: process.env.FRITZ_PASSWORD
}

var fritzbox = new Fritzbox(options);

//Initialize TR-064 connection.
async function connect() {
    if (connectionInitialized) return fritzbox;

    try {
        await fritzbox.initTR064Device();


        connectionInitialized = true;

        console.log("[FRITZ!Box] Successfully initialized!");

        return fritzbox;

    } catch (error) {
        console.error("[FRITZ!Box] Connection failed: ", error);
        throw error;
    }
}

//Retrieve all registered devices
export async function getConnectedDevices() {
    try {
        await connect();

        const hosts = fritzbox.services[HOSTS_SERVICE];

        if (!hosts) {
            throw new Error("Hosts service not found!");
        }

        // Get the number of registered devices
        const response =
            await hosts.actions.GetHostNumberOfEntries();

        const count = Number(response.NewHostNumberOfEntries);

        const devices = [];

        // Retrieve each device
        for (let index = 0; index < count; index++) {

            const result = await hosts.actions.GetGenericHostEntry({
                NewIndex: String(index)
            });

            devices.push({
                hostname: result.NewHostName || "Unknown",
                mac: result.NewMACAddress || null,
                ip: result.NewIPAddress || null,
                active: String(result.NewActive) === "1",
                interfaceType: result.NewInterfaceType || "Unknown",
                addressSource: result.NewAddressSource || "Unknown",
                leaseTimeRemaining: Number(result.NewLeaseTimeRemaining || 0)
            });
        }

        return devices;

    } catch (error) {
        connectionInitialized = false;

        console.error("[FRITZ!Box]", error.message);

        throw error;
    }
}


//Retrieve currently active devices
export async function getActiveDevices() {
    const devices = await getConnectedDevices();

    return devices.filter(device => device.active);
}

// Retrieve the mesh topology path
export async function getMeshListPath() {
    try {
        await connect();

        const hosts = fritzbox.services[HOSTS_SERVICE];

        const response =
            await hosts.actions["X_AVM-DE_GetMeshListPath"]();

        console.log("[FRITZ!Box] Mesh list path:", response);

        return response;

    } catch (error) {
        console.error("[FRITZ!Box] Could not retrieve mesh path:", error.message);
        return null;
    }
}