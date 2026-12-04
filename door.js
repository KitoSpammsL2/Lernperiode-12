
let doorUnlocked = false;

// Prüfen, ob die Tür geöffnet werden darf
function checkDoor() {
    doorUnlocked = allPuzzlesSolved();

    if (doorUnlocked) {
        console.log("Alle Rätsel gelöst! Tür freigeschaltet.");
    } else {
        console.log("Tür verschlossen! Löse zuerst alle Rätsel.");
    }

    return doorUnlocked;
}

// Spieler versucht, die Tür zu öffnen
function openDoor() {
    if (currentState !== GameState.PLAYING || levelChanging) {
        console.log("Das Spiel läuft noch nicht.");
        return false;
    }

    if (getTimeLeft() === 0) {
        loseGame();
        return false;
    }

    if (!checkDoor()) {
        return false;
    }

    console.log("Tür geöffnet! Level abgeschlossen.");
    completeLevel();

    return true;
}

// Vollbild für das Spielende erstellen (Gewinn oder Niederlage)
function showEndScreen(id, color, html) {
    let screen = document.getElementById(id);

    if (!screen) {
        screen = document.createElement("div");
        screen.id = id;

        screen.className = "game-end";
        screen.setAttribute("role", "dialog");
        screen.setAttribute("aria-modal", "true");

        document.body.appendChild(screen);
    }

    screen.style.color = color;
    screen.innerHTML = html;
    document.querySelectorAll(".game-room, .hud").forEach(element => { element.inert = true; });
    return screen;
}

// Zeilen mit der benötigten Zeit und der Bestzeit
function getTimeLines() {
    const lines = [];
    const bestTime = getBestTime();

    if (runSeconds !== null) {
        lines.push("Deine Zeit: " + formatTime(runSeconds));
    }

    if (newBestTime) {
        lines.push("Neue Bestzeit!");
    }
    if (bestTime !== null) lines.push("Bestzeit: " + formatTime(bestTime));

    return lines.map(line => `<p>${line}</p>`).join("");
}

// Gewinnbildschirm erstellen
function showWinScreen() {
    const completeRun = runSeconds !== null;
    const online = typeof isServerAvailable === "function" && isServerAvailable();
    const screen = showEndScreen("winScreen", "#00ffff", `
        <div class="end-card finish-card">
            <p class="end-eyebrow">GLITCH // VERBINDUNG GETRENNT</p>
            <div class="finish-portal" aria-hidden="true"><span>↗</span></div>
            <h1 id="winTitle" tabindex="-1">DU BIST DRAUSSEN</h1>
            <p class="finish-story">Das letzte Programm läuft fehlerfrei. Das Neonraster bricht auf und gibt den Weg frei. Du trittst hinaus. Die Simulation liegt hinter dir.</p>
            <div class="finish-metrics">${completeRun ? getTimeLines() : "<p>Letzten Sektor abgeschlossen.</p>"}</div>
            <div class="finish-rank">
                <p id="rankNotice">${!completeRun ? "Für eine Gesamtzeit und einen Ranglistenplatz startest du in Level 1." : online ? "Dein Ranglistenplatz wird ermittelt …" : "Deine Zeit ist lokal gespeichert. Die Online-Rangliste ist ohne Server nicht verfügbar."}</p>
                <p id="rankLine" role="status" hidden></p>
            </div>
            <div class="end-actions"><button type="button" id="backToMenu">HAUPTMENÜ</button>
                <button type="button" id="playAgain">NOCH EINMAL SPIELEN</button></div>
        </div>`);
    screen.setAttribute("aria-labelledby", "winTitle");
    document.getElementById("winTitle").focus({ preventScroll: true });
    document.getElementById("backToMenu").addEventListener("click", () => {
        returnToMenu();
        screen.remove();
    });
    document.getElementById("playAgain").addEventListener("click", () => startGame());
    // Eine reine Anzeigeinformation wiederherstellen, ohne eine Zeit erneut zu senden.
    if (completeRun) {
        try {
            const cached = JSON.parse(sessionStorage.getItem("glitchFinalRank"));
            if (cached && cached.start === gameStartTime && cached.seconds === runSeconds) showRank(cached.result);
        } catch (error) { /* Ohne Cache bleibt die Anzeige der Serverantwort erhalten. */ }
    }
}

// Platz aus Kaitos Serverantwort anzeigen; keine eigene Rangberechnung.
function showRank(result) {
    const line = document.getElementById("rankLine");
    if (!line || runSeconds === null) return;
    if (!result) {
        line.textContent = "Rangliste nicht erreichbar. Deine Zeit bleibt lokal gespeichert.";
    } else if (Number.isInteger(result.rank)) {
        line.textContent = "Platz " + result.rank + " in der Rangliste" +
            (result.rank <= 10 ? " – du bist in den Top 10!" : "");
    } else {
        line.textContent = "Nicht unter den besten 100 Zeiten.";
    }
    document.getElementById("rankNotice").hidden = true;
    line.hidden = false;
    try {
        sessionStorage.setItem("glitchFinalRank", JSON.stringify({
            start: gameStartTime, seconds: runSeconds, result: result ? { rank: result.rank } : null
        }));
    } catch (error) { /* Die Anzeige funktioniert auch ohne verfügbaren Sitzungsspeicher. */ }
}

// Verlustbildschirm erstellen
function showLoseScreen() {
    showEndScreen("loseScreen", "#ff00aa", `
        <div class="end-card lose-card"><p class="end-eyebrow">GLITCH // VERBINDUNG VERLOREN</p>
        <h1 id="loseTitle" tabindex="-1">ZEIT ABGELAUFEN</h1>
        <p class="finish-story">Die Simulation hat dich behalten. Versuche den aktuellen Sektor noch einmal oder beginne einen neuen Durchgang.</p>
        <div class="end-actions"><button type="button" id="restartLevel">LEVEL NEU STARTEN</button>
        <button type="button" id="restartGame">NEUES SPIEL</button>
        <button type="button" id="loseToMenu">HAUPTMENÜ</button></div></div>
    `);

    document.getElementById("loseScreen").setAttribute("aria-labelledby", "loseTitle");
    document.getElementById("loseTitle").focus({ preventScroll: true });
    document.getElementById("restartLevel")
        .addEventListener("click", restartLevel);

    document.getElementById("restartGame")
        .addEventListener("click", () => startGame());

    document.getElementById("loseToMenu")
        .addEventListener("click", returnToMenu);
}

// Passenden Bildschirm zum Spielzustand anzeigen
document.addEventListener("gameStateChanged", (event) => {
    if (event.detail.state === GameState.WON) {
        showWinScreen();
    }

    if (event.detail.state === GameState.LOST) {
        showLoseScreen();
    }
});
