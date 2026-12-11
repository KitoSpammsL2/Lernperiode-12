// Levelauswahl im Hauptmenü
// Freigeschaltete Levels können direkt gestartet werden (Logik in script.js).

function showLevelSelect() {
    const startButton = document.getElementById("startButton");

    if (!startButton) return;

    const section = document.createElement("section");
    section.className = "level-select";
    section.innerHTML = `
        <h3>LEVEL WÄHLEN</h3>
        <div class="level-buttons"></div>
        <p class="level-note">Die Bestzeit zählt nur bei einem Start in Level 1.</p>
        <button type="button" id="resetPlayer" class="reset-player" aria-describedby="resetPlayerHelp">NEUER SPIELER</button>
        <p id="resetPlayerHelp" class="level-note">Löscht Fortschritt, Inventar, Freischaltung und Namen auf diesem Gerät. Die Rangliste bleibt.</p>
    `;

    const buttons = section.querySelector(".level-buttons");
    const unlockedLevel = getUnlockedLevel();

    for (let level = 1; level <= maxLevels; level++) {
        const locked = level > unlockedLevel;
        const button = document.createElement("button");

        button.type = "button";
        button.dataset.level = level;
        button.disabled = locked;
        button.textContent = "LEVEL " + level + (locked ? " 🔒" : "");
        button.setAttribute(
            "aria-label",
            "Level " + level + (locked ? " (noch gesperrt)" : " starten")
        );
        button.addEventListener("click", () => startGame(level));

        buttons.appendChild(button);
    }

    setupResetButton(section.querySelector("#resetPlayer"));
    startButton.after(section);
}

// Neue Person am selben Gerät, z.B. bei der Vorführung: lokalen Spielstand löschen.
// Die Bestzeiten auf dem Server bleiben erhalten.
function resetPlayer() {
    resetAllPuzzles();

    try {
        [unlockedLevelKey, bestTimeKey, playerIdKey, playerNameKey, lastRunKey, "glitchSecrets"]
            .forEach(key => localStorage.removeItem(key));
        sessionStorage.removeItem(stateStorageKey);
    } catch (error) {
        console.error("Spielstand konnte nicht zurückgesetzt werden.", error);
    }

    location.reload();
}

// Erst der zweite Klick löscht, damit niemand den Spielstand aus Versehen verliert
function setupResetButton(button) {
    let confirmTimer = null;

    button.addEventListener("click", () => {
        if (confirmTimer === null) {
            button.textContent = "WIRKLICH LÖSCHEN?";
            button.classList.add("confirm");
            confirmTimer = setTimeout(() => {
                confirmTimer = null;
                button.textContent = "NEUER SPIELER";
                button.classList.remove("confirm");
            }, 4000);
            return;
        }

        clearTimeout(confirmTimer);
        resetPlayer();
    });
}

document.addEventListener("DOMContentLoaded", showLevelSelect);
