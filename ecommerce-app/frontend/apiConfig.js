import axios from 'axios';
import Constants from 'expo-constants';

// --- This is the new automatic IP detection logic ---

// 1. Get the "manifest" from Expo. This has information about the dev server.
const { manifest } = Constants;

// 2. Find the "debuggerHost" IP. This is the IP of your computer.
//    We split it by the colon (e.g., "10.0.9.246:19000") and just take the IP part.
const host = manifest?.debuggerHost?.split(':').shift();

// 3. Set a fallback for safety (though the 'host' should always work in Expo Go)
const API_BASE_URL = `http://${host || 'localhost'}:3000/api`;

// 4. Log the address to the console so you can always see what it's trying to connect to.
console.log(`Connecting to API at: ${API_BASE_URL}`);

// --- The rest of the file is the same ---
const apiClient = axios.create({
    baseURL: API_BASE_URL,
});

export default apiClient;