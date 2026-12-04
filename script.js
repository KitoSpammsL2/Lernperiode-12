const GameState = {
    START: "start",
    PLAYING: "playing",
    WON: "won",
    LOST: "lost"
};

// Seiten des Spiels: neue Levels werden hier der Reihe nach eingetragen
const menuPage = "index.html";
const levelPages = ["room.html", "room2.html", "room3.html", "room4.html", "room5.html"];
const maxLevels = levelPages.length;

const stateStorageKey = "glitchGameState";
const bestTimeKey = "glitchBestTime";
const unlockedLevelKey = "glitchUnlockedLevel";

// Zeit pro Level in Sekunden
const levelSeconds = 300;
// Mehr Lese- und Rechenzeit für Systemkern und Finale.
const levelDurations = { 4: 420, 5: 600 };

let currentState = GameState.START;
let currentLevel = 1;

// Verhindert, dass ein Doppelklick auf den Ausgang zwei Levels auf einmal abschliesst
let levelChanging = false;

// Zeitpunkt, an dem die Zeit des aktuellen Levels abläuft (null = noch nicht gestartet)
let levelEndTime = null;

// Startzeit des Spiels und Ergebnis des aktuellen Durchgangs
let gameStartTime = null;
let runSeconds = null;
let newBestTime = false;

// Name der aktuellen Seite, z.B. "room.html"
function getCurrentPage() {
    return location.pathname.split("/").pop() || menuPage;
}

function isLevelPage() {
    return levelPages.includes(getCurrentPage());
}

// Spielzustand für den Seitenwechsel speichern (gilt nur für diesen Tab)
function saveGameState() {
    try {
        sessionStorage.setItem(
            stateStorageKey,
            JSON.stringify({
                state: currentState,
                level: currentLevel,
                levelEndTime: levelEndTime,
                gameStartTime: gameStartTime,
                runSeconds: runSeconds,
                newBestTime: newBestTime
            })
        );
    } catch (error) {
        console.error("Spielzustand konnte nicht gespeichert werden.", error);
    }
}

// Gespeicherten Spielzustand laden und auf Gültigkeit prüfen
function loadGameState() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(stateStorageKey));

        if (saved && Object.values(GameState).includes(saved.state)) {
            currentState = saved.state;
        }

        if (saved && Number.isInteger(saved.level) && saved.level >= 1 && saved.level <= maxLevels) {
            currentLevel = saved.level;
        }

        if (saved && Number.isFinite(saved.levelEndTime)) {
            levelEndTime = saved.levelEndTime;
        }

        if (saved && Number.isFinite(saved.gameStartTime)) {
            gameStartTime = saved.gameStartTime;
        }

        if (saved && Number.isFinite(saved.runSeconds)) {
            runSeconds = saved.runSeconds;
        }

        newBestTime = Boolean(saved) && saved.newBestTime === true;
    } catch (error) {
        console.error("Spielzustand konnte nicht geladen werden.", error);
    }
}

// Alle Seiten über den aktuellen Zustand informieren
function announceState() {
    document.dispatchEvent(
        new CustomEvent("gameStateChanged", {
            detail: { state: currentState, level: currentLevel }
        })
    );
}

// Zeit des aktuellen Levels starten, nach dem Neuladen läuft die gespeicherte Zeit weiter
function startLevelTime() {
    if (levelEndTime === null && currentState === GameState.PLAYING) {
        levelEndTime = Date.now() + (levelDurations[currentLevel] || levelSeconds) * 1000;
        saveGameState();
    }
}

// Restzeit des aktuellen Levels in Sekunden
function getTimeLeft() {
    if (levelEndTime === null) return levelDurations[currentLevel] || levelSeconds;

    return Math.max(0, Math.ceil((levelEndTime - Date.now()) / 1000));
}

// Zeit als mm:ss anzeigen
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

// Gespeicherte Bestzeit in Sekunden lesen (null = noch keine)
function getBestTime() {
    try {
        const saved = Number(localStorage.getItem(bestTimeKey));
        return Number.isInteger(saved) && saved > 0 ? saved : null;
    } catch (error) {
        console.error("Bestzeit konnte nicht geladen werden.", error);
        return null;
    }
}

// Benötigte Zeit messen und eine neue Bestzeit speichern
function saveRunTime() {
    if (gameStartTime === null) return;

    runSeconds = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));

    const bestTime = getBestTime();
    newBestTime = bestTime === null || runSeconds < bestTime;

    if (newBestTime) {
        try {
            localStorage.setItem(bestTimeKey, String(runSeconds));
        } catch (error) {
            console.error("Bestzeit konnte nicht gespeichert werden.", error);
        }
    }
}

// Fortschritt und Zeit an den Server senden, wenn das Spiel über das Backend läuft (api.js)
function sendProgress() {
    if (typeof saveProgressOnServer !== "function") return;

    saveProgressOnServer();

    // Nur ein ganzer Durchgang ab Level 1 kommt in die Bestzeiten
    // Die Antwort enthält den Platz in der Rangliste (Anzeige in door.js)
    if (currentState === GameState.WON && runSeconds !== null) {
        saveRunOnServer(runSeconds).then(result => {
            if (typeof showRank === "function") showRank(result);
        });
    }
}

// Spielzustand ändern
function changeState(newState) {
    currentState = newState;
    console.log("Spielzustand:", currentState);

    saveGameState();
    announceState();
}

// Höchstes freigeschaltetes Level lesen (Level 1 ist immer frei)
function getUnlockedLevel() {
    try {
        const saved = Number(localStorage.getItem(unlockedLevelKey));
        return Number.isInteger(saved) && saved >= 1 ? Math.min(saved, maxLevels) : 1;
    } catch (error) {
        console.error("Freigeschaltete Levels konnten nicht geladen werden.", error);
        return 1;
    }
}

// Level dauerhaft freischalten, sobald das Level davor abgeschlossen ist
function unlockLevel(level) {
    if (level <= getUnlockedLevel()) return;

    try {
        localStorage.setItem(unlockedLevelKey, String(level));
    } catch (error) {
        console.error("Level konnte nicht freigeschaltet werden.", error);
    }
}

// Neues Spiel ab einem freigeschalteten Level, alter Rätselfortschritt wird gelöscht.
// Die Bestzeit zählt nur bei einem Start in Level 1.
function startGame(level = 1) {
    if (!Number.isInteger(level) || level < 1 || level > getUnlockedLevel()) return;

    currentLevel = level;
    levelEndTime = null;
    gameStartTime = level === 1 ? Date.now() : null;
    runSeconds = null;
    newBestTime = false;
    resetAllPuzzles();
    changeState(GameState.PLAYING);
    location.href = levelPages[level - 1];
}

// Aktuelles Level neu starten: nur dessen Rätsel und Zeit zurücksetzen
function restartLevel() {
    resetLevelProgress(currentLevel);
    levelEndTime = null;
    changeState(GameState.PLAYING);
    location.href = levelPages[currentLevel - 1];
}

// Level abschliessen: nächstes Level laden oder gewinnen
function completeLevel() {
    if (currentState !== GameState.PLAYING || levelChanging) return;

    if (currentLevel < maxLevels) {
        levelChanging = true;
        currentLevel++;
        levelEndTime = null;
        unlockLevel(currentLevel);
        sendProgress();
        console.log("Level", currentLevel, "gestartet");
        changeState(GameState.PLAYING);
        const nextPage = levelPages[currentLevel - 1];
        if (typeof showLevelTransition === "function") {
            showLevelTransition(currentLevel - 1, currentLevel, () => { location.href = nextPage; });
        } else {
            location.href = nextPage;
        }
    } else {
        saveRunTime();
        changeState(GameState.WON);
        sendProgress();
    }
}

// Spiel verlieren
function loseGame() {
    if (currentState !== GameState.PLAYING) return;
    changeState(GameState.LOST);
}

// Zurück zum Hauptmenü
function returnToMenu() {
    currentLevel = 1;
    changeState(GameState.START);

    if (getCurrentPage() !== menuPage) {
        location.href = menuPage;
    }
}

loadGameState();

// Ein Level ohne gestartetes Spiel führt zurück ins Hauptmenü
if (isLevelPage() && currentState === GameState.START) {
    location.replace(menuPage);
} else if (isLevelPage() && getCurrentPage() !== levelPages[currentLevel - 1]) {
    // Immer das aktuelle Level anzeigen, z.B. nach dem Zurück-Knopf des Browsers
    location.replace(levelPages[currentLevel - 1]);
}

// Der Browser kann eine Seite samt altem Zustand aus dem Speicher wiederherstellen
window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
        location.reload();
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const startButton = document.getElementById("startButton");

    // Im Hauptmenü läuft kein Spiel
    if (startButton) {
        if (currentState !== GameState.START) {
            returnToMenu();
        }

        startButton.addEventListener("click", () => startGame());
    }

    // Nach einem Neuladen den gespeicherten Zustand erneut anzeigen
    if (isLevelPage()) {
        announceState();
    }
});
