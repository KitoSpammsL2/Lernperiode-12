// Verbindung zum Backend (backend/server.js)
// Das Spiel funktioniert auch ohne Server, z.B. direkt als Datei geöffnet.

const apiUrl = "/api";
const playerIdKey = "glitchPlayerId";
const playerNameKey = "glitchPlayerName";
const lastRunKey = "glitchLastRun";

// Läuft das Spiel über den Express-Server? (Der Server setzt window.glitchServer)
function isServerAvailable() {
    return window.glitchServer === true;
}

// Zufällige Kennung dieses Browsers, damit der Server den Spielstand zuordnen kann
function getPlayerId() {
    try {
        let playerId = localStorage.getItem(playerIdKey);

        if (!playerId) {
            playerId = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
            localStorage.setItem(playerIdKey, playerId);
        }

        return playerId;
    } catch (error) {
        return null;
    }
}

// Gespeicherter Spielername ("" = noch keiner eingegeben)
function getSavedPlayerName() {
    try {
        return localStorage.getItem(playerNameKey) || "";
    } catch (error) {
        return "";
    }
}

// Name für die Rangliste, ohne Eingabe "Anonym"
function getPlayerName() {
    return getSavedPlayerName() || "Anonym";
}

function setPlayerName(name) {
    try {
        localStorage.setItem(playerNameKey, name.trim().slice(0, 20));
    } catch (error) {
        console.error("Spielername konnte nicht gespeichert werden.", error);
    }
}

// Die zehn besten Zeiten vom Server laden (null = kein Server erreichbar)
async function loadBestTimesFromServer() {
    if (!isServerAvailable()) return null;

    try {
        const response = await fetch(apiUrl + "/bestzeiten");

        if (!response.ok) return null;

        return await response.json();
    } catch (error) {
        return null;
    }
}

// Daten an die API senden; keepalive, damit die Anfrage einen Seitenwechsel übersteht
async function sendToServer(route, body) {
    if (!isServerAvailable()) return null;

    try {
        const response = await fetch(apiUrl + route, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            keepalive: true
        });

        if (!response.ok) return null;

        return await response.json();
    } catch (error) {
        console.warn("Server nicht erreichbar, Daten bleiben lokal gespeichert.");
        return null;
    }
}

// Freigeschaltetes Level und Bestzeit auf dem Server speichern
function saveProgressOnServer() {
    const playerId = getPlayerId();

    if (!playerId) return Promise.resolve(null);

    return sendToServer("/spielstand", {
        playerId: playerId,
        unlockedLevel: getUnlockedLevel(),
        bestTime: getBestTime()
    });
}

// Zeit eines ganzen Durchgangs an die Bestzeiten auf dem Server senden.
// Der eigene Eintrag wird gemerkt, damit die Rangliste ihn hervorheben kann.
async function saveRunOnServer(seconds) {
    const result = await sendToServer("/bestzeiten", { name: getPlayerName(), seconds: seconds });

    if (result && result.entry) {
        try {
            localStorage.setItem(lastRunKey, result.entry.date);
        } catch (error) {
            console.warn("Eigener Eintrag konnte nicht gemerkt werden.");
        }
    }

    return result;
}

// Zeitpunkt des eigenen letzten Durchgangs auf dem Server ("" = noch keiner)
function getLastRunDate() {
    try {
        return localStorage.getItem(lastRunKey) || "";
    } catch (error) {
        return "";
    }
}

// Status des Servers abfragen (null = kein Server erreichbar)
async function getServerStatus() {
    try {
        const response = await fetch(apiUrl + "/status");

        if (!response.ok) return null;

        return await response.json();
    } catch (error) {
        return null;
    }
}

// Ergebnis auf der Testseite server-test.html anzeigen
async function showServerStatus() {
    const statusText = document.getElementById("serverStatus");
    const answerText = document.getElementById("serverAnswer");

    if (!statusText) return;

    statusText.textContent = "Prüfe Verbindung …";
    answerText.textContent = "";

    const startTime = performance.now();
    const status = await getServerStatus();
    const duration = Math.round(performance.now() - startTime);

    if (status) {
        statusText.textContent = "SERVER VERBUNDEN (" + duration + " ms)";
        statusText.style.color = "#5effa6";
        answerText.textContent = JSON.stringify(status, null, 2);
    } else {
        statusText.textContent = "KEIN SERVER ERREICHBAR – starte ihn mit «npm start» im Ordner backend.";
        statusText.style.color = "#ff00aa";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const checkButton = document.getElementById("checkServer");

    if (checkButton) {
        checkButton.addEventListener("click", showServerStatus);
    }

    showServerStatus();
});
