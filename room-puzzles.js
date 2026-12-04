// Rätsel im Spielraum
// Verbindet die Gegenstände mit dem Rätselsystem (puzzles.js)
// und die Ausgangstür mit der Türmechanik (door.js).
// Rätselideen und Hinweise: Laurentiu (Idee.MD, laurentiu/demo.html)

// Welcher Gegenstand öffnet welches Rätsel, pro Level
const levelObjects = {
    1: {
        schrank: "puzzle1",
        terminal: "puzzle2",
        stromkasten: "puzzle3"
    },
    2: {
        konsole: "puzzle1",
        tresor: "puzzle2",
        server: "puzzle3"
    },
    3: {
        zugriff: "puzzle1",
        puffer: "puzzle2",
        route: "puzzle3"
    },
    4: {
        schacht: "puzzle1",
        verstaerker: "puzzle2",
        kontrolle: "puzzle3"
    },
    5: {
        schluessel: "puzzle1",
        notversorgung: "puzzle2",
        programm: "puzzle3"
    }
};

const puzzleObjects = levelObjects[currentLevel] || {};

// Inhalt und Steuerung der drei Rätsel von Level 1
const level1Views = {
    puzzle1: {
        title: "ZAHLENSCHLOSS",
        html: `
            <p>Der Schrank ist mit einem Zahlenschloss gesichert.
               Die Reihenfolge ist Rot, Blau, Grün, Gelb.</p>
            <div class="color-code">
                <span class="color red">Rot <b class="glitch-hint">2</b></span>
                <span class="color blue">Blau <b class="glitch-hint">0</b></span>
                <span class="color green">Grün <b class="glitch-hint">4</b></span>
                <span class="color yellow">Gelb <b class="glitch-hint">8</b></span>
            </div>
            <form id="codeForm">
                <input id="codeInput" type="text" inputmode="numeric" maxlength="4"
                       autocomplete="off" placeholder="4 Zahlen" aria-label="Code">
                <button type="submit">PRÜFEN</button>
            </form>
        `,
        setup: setupCodeLock
    },
    puzzle2: {
        title: "GEHEIMSCHRIFT",
        html: `
            <p>Auf dem Terminal blinken sechs Symbole.
               Klicke sie in der Reihenfolge des Wortes GLITCH an.</p>
            <p class="glitch-hint">★ = G, ▲ = L, ● = I, ◆ = T, ■ = C, ✚ = H</p>
            <div class="symbol-buttons">
                <button type="button" data-letter="H" aria-label="Plus">✚</button>
                <button type="button" data-letter="I" aria-label="Kreis">●</button>
                <button type="button" data-letter="L" aria-label="Dreieck">▲</button>
                <button type="button" data-letter="G" aria-label="Stern">★</button>
                <button type="button" data-letter="C" aria-label="Quadrat">■</button>
                <button type="button" data-letter="T" aria-label="Raute">◆</button>
            </div>
            <p id="symbolCount">Ausgewählt: 0 / 6</p>
            <button type="button" id="symbolReset">LÖSCHEN</button>
        `,
        setup: setupSymbolPuzzle
    },
    puzzle3: {
        title: "ENERGIESCHALTER",
        html: `
            <p>Genau zwei Schalter müssen eingeschaltet sein, damit der Strom fliesst.</p>
            <p class="glitch-hint">Warnung: Schalter B ist kaputt und muss AUS bleiben!</p>
            <div class="switches">
                <label><input type="checkbox" id="switchA"> Schalter A</label>
                <label><input type="checkbox" id="switchB"> Schalter B</label>
                <label><input type="checkbox" id="switchC"> Schalter C</label>
            </div>
            <button type="button" id="switchSubmit">PRÜFEN</button>
        `,
        setup: setupSwitchPuzzle
    }
};

// Laurentius Rätsel für Level 2; die bestehende Objektgruppe bleibt erhalten.
const level2Views = {
    puzzle1: textPuzzle(
        "KONSOLE – VERSCHOBENE DATEN",
        "Die Konsole zeigt UHVHW. Entschlüssle den Befehl aus fünf Buchstaben.",
        "Jeder Buchstabe wurde im Alphabet um 3 Stellen nach vorne verschoben. " +
        "Gehe für jeden angezeigten Buchstaben 3 Stellen zurück (D → A, E → B).",
        "Die Konsole akzeptiert den Befehl nicht. Prüfe die Verschiebung für jeden Buchstaben."
    ),
    puzzle2: {
        title: "TRESOR – DATENFRAGMENTE",
        html: `
            <p>Vier Fragmente enthalten je eine Ziffer des Tresorcodes.
               Bringe die Fragmente in die ursprüngliche Reihenfolge.</p>
            <div class="color-code" aria-label="Datenfragmente">
                <span class="color">A = 8</span>
                <span class="color">B = 2</span>
                <span class="color">C = 6</span>
                <span class="color">D = 4</span>
            </div>
            <p class="glitch-hint">Reihenfolge: C → A → D → B. Lies die Ziffern in dieser Reihenfolge ab.</p>
            <form id="codeForm">
                <input id="codeInput" type="text" inputmode="numeric" maxlength="4"
                       autocomplete="off" placeholder="4 Zahlen" aria-label="Tresorcode">
                <button type="submit">PRÜFEN</button>
            </form>
        `,
        setup: setupCodeLock,
        incorrect: "Der Tresor bleibt gesperrt. Prüfe die Reihenfolge der Fragmente."
    },
    puzzle3: {
        title: "SERVER – SICHERER NEUSTART",
        html: `
            <p>Aktiviere genau zwei intakte Module und prüfe die Auswahl.
               Beschädigte Module müssen ausgeschaltet bleiben.</p>
            <p class="glitch-hint">Diagnose: A und C sind beschädigt. B und D sind intakt.
               Ein gesetzter Haken schaltet das Modul ein.</p>
            <div class="switches">
                <label><input type="checkbox" data-module="A"> Modul A</label>
                <label><input type="checkbox" data-module="B"> Modul B</label>
                <label><input type="checkbox" data-module="C"> Modul C</label>
                <label><input type="checkbox" data-module="D"> Modul D</label>
            </div>
            <button type="button" id="moduleSubmit">PRÜFEN</button>
        `,
        setup: setupServerPuzzle,
        incorrect: "Der Server startet nicht. Lass nur die beiden intakten Module eingeschaltet."
    }
};

const puzzleViews = { 1: level1Views, 2: level2Views,
    3: typeof level3Views === "undefined" ? {} : level3Views,
    4: typeof level4Views === "undefined" ? {} : level4Views,
    5: typeof level5Views === "undefined" ? {} : level5Views }[currentLevel] || {};

// Bereich, in dem das geöffnete Rätsel angezeigt wird
const puzzleArea = document.createElement("section");
puzzleArea.id = "puzzleArea";
puzzleArea.hidden = true;
puzzleArea.setAttribute("role", "region");
puzzleArea.setAttribute("aria-labelledby", "puzzleTitle");
puzzleArea.tabIndex = -1;
let activePuzzleObject = null;
let activePuzzleId = null;
document.querySelector(".game-room").appendChild(puzzleArea);

const doorObject = document.querySelector('[data-object="tuer"]');

function showRoomMessage(text) {
    document.getElementById("message").textContent = text;
}

// Rätsel eines Gegenstands öffnen
function openPuzzle(puzzleId) {
    if (currentState !== GameState.PLAYING || levelChanging) return;

    if (activePuzzleId === puzzleId && !puzzleArea.hidden) {
        puzzleArea.scrollIntoView({ behavior: "auto", block: "start" });
        (puzzleArea.querySelector("input:not(:disabled)") || puzzleArea).focus({ preventScroll: true });
        return;
    }
    activePuzzleId = puzzleId;
    activePuzzleObject = document.querySelector(`[data-object="${Object.keys(puzzleObjects).find(name => puzzleObjects[name] === puzzleId)}"]`);
    document.querySelectorAll(".object[aria-controls='puzzleArea']").forEach(object => {
        object.setAttribute("aria-expanded", String(object === activePuzzleObject));
    });
    const view = puzzleViews[puzzleId];
    const solved = isPuzzleSolved(puzzleId);
    // Falls das Speichern zwischen Rätselerfolg und Gegenstand unterbrochen wurde.
    if (solved && view.reward && !hasItem(view.reward.id)) {
        addItem(view.reward);
        showInventory();
    }

    // Manche Rätsel brauchen zuerst einen Gegenstand aus dem Inventar
    const requirements = Array.isArray(view.requires) ? view.requires : (view.requires ? [view.requires] : []);
    const missingItem = !solved && requirements.find(item => !hasItem(item.id));
    const content = missingItem
        ? `<p class="puzzle-locked">Hier fehlt noch etwas: <strong>${missingItem.name}</strong>. Finde diesen Gegenstand zuerst.</p>`
        : view.html;

    puzzleArea.innerHTML = `
        <div class="puzzle-head">
            <h3 id="puzzleTitle">${view.title}</h3>
            <button type="button" id="closePuzzle" aria-label="Rätsel schliessen">✕</button>
        </div>
        ${solved || missingItem ? "" : `<div class="puzzle-tools">
            <button type="button" id="puzzleGlitchButton" aria-pressed="false">HINWEISE ANZEIGEN</button>
            <span>Der Timer läuft weiter.</span>
        </div>`}
        ${solved ? "" : content}
        <p class="puzzle-feedback" id="puzzleFeedback" role="status"></p>
        <button type="button" id="backToObjects">ZURÜCK ZU DEN OBJEKTEN</button>
    `;
    puzzleArea.hidden = false;

    document.getElementById("closePuzzle").addEventListener("click", closePuzzle);
    document.getElementById("backToObjects").addEventListener("click", closePuzzle);
    document.getElementById("puzzleGlitchButton")?.addEventListener("click", () => {
        document.getElementById("glitchButton").click();
    });
    syncPuzzleHintButton();

    if (solved) {
        showPuzzleFeedback("Dieses Rätsel ist bereits gelöst.", true);
    } else if (!missingItem) {
        view.setup(puzzleId);
    }

    puzzleArea.scrollIntoView({ behavior: "auto", block: "start" });
    (puzzleArea.querySelector("input:not(:disabled)") || puzzleArea).focus({ preventScroll: true });
}

function closePuzzle() {
    const wasOpen = !puzzleArea.hidden;
    puzzleArea.hidden = true;
    puzzleArea.innerHTML = "";
    activePuzzleId = null;
    document.querySelectorAll(".object[aria-controls='puzzleArea']").forEach(object => {
        object.setAttribute("aria-expanded", "false");
    });
    if (wasOpen && currentState === GameState.PLAYING && !levelChanging) {
        activePuzzleObject?.focus();
    }
}

function syncPuzzleHintButton() {
    const button = document.getElementById("puzzleGlitchButton");
    if (!button) return;
    const active = document.body.classList.contains("glitch-active");
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "HINWEISE AUSBLENDEN" : "HINWEISE ANZEIGEN";
}
document.addEventListener("glitchModeChanged", syncPuzzleHintButton);
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !puzzleArea.hidden) closePuzzle();
});

function showPuzzleFeedback(text, success) {
    const feedback = document.getElementById("puzzleFeedback");
    feedback.textContent = (success ? "✓ " : "! ") + text;
    feedback.setAttribute("aria-atomic", "true");
    puzzleArea.querySelectorAll('input[type="text"]').forEach(input => {
        input.setAttribute("aria-invalid", String(!success));
        input.setAttribute("aria-describedby", "puzzleFeedback");
    });
    feedback.className = success ? "puzzle-feedback success" : "puzzle-feedback error";
}

// Nach dem Lösen keine weiteren Eingaben zulassen
function lockPuzzleInputs() {
    puzzleArea.querySelectorAll("input, button:not(#closePuzzle):not(#backToObjects):not(#puzzleGlitchButton)")
        .forEach(element => element.disabled = true);
}

// Antwort vom Rätselsystem prüfen lassen und den Raum aktualisieren
function submitAnswer(puzzleId, answer) {
    if (currentState !== GameState.PLAYING || levelChanging) return false;
    if (getTimeLeft() === 0) {
        loseGame();
        return false;
    }
    const requires = puzzleViews[puzzleId].requires;
    const requirements = Array.isArray(requires) ? requires : (requires ? [requires] : []);
    if (requirements.some(item => !hasItem(item.id))) return false;

    const correct = checkPuzzle(puzzleId, answer);

    if (correct) {
        const left = Object.keys(puzzles).length - getSolvedCount();
        const reward = puzzleViews[puzzleId].reward;
        const found = reward && addItem(reward) ? " Gefunden: " + reward.name + "." : "";
        showPuzzleFeedback("Richtig! Rätsel gelöst." + found + " " + (left > 0
            ? "Noch " + left + " Rätsel bis zum Ausgang."
            : "Der Ausgang ist jetzt freigeschaltet."), true);
        showInventory();
        activePuzzleObject?.classList.add("just-solved");
        const solvedObject = activePuzzleObject;
        setTimeout(() => solvedObject?.classList.remove("just-solved"), 700);
        lockPuzzleInputs();
        updateProgress();
        updateDoor();
    } else {
        showPuzzleFeedback(puzzleViews[puzzleId].incorrect ?? "Leider falsch. Versuche es nochmals.", false);
    }

    return correct;
}

// Rätsel 1: vierstelliger Code
function setupCodeLock(puzzleId) {
    document.getElementById("codeForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const code = document.getElementById("codeInput").value.trim();

        if (!/^\d{4}$/.test(code)) {
            showPuzzleFeedback("Bitte genau 4 Zahlen eingeben.", false);
            return;
        }

        submitAnswer(puzzleId, code);
    });
}

// Rätsel 2: Symbole in der richtigen Reihenfolge anklicken
function setupSymbolPuzzle() {
    const buttons = puzzleArea.querySelectorAll("[data-letter]");
    const counter = document.getElementById("symbolCount");
    let letters = "";

    function clearSymbols() {
        letters = "";
        buttons.forEach(button => button.disabled = false);
        counter.textContent = "Ausgewählt: 0 / 6";
    }

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            letters += button.dataset.letter;
            button.disabled = true;
            counter.textContent = "Ausgewählt: " + letters.length + " / 6";

            if (letters.length === buttons.length && !submitAnswer("puzzle2", letters)) {
                clearSymbols();
            }
        });
    });

    document.getElementById("symbolReset").addEventListener("click", clearSymbols);
}

// Rätsel 3: Schalterstellung als Zahlenfolge, z.B. "101" = A an, B aus, C an
function setupSwitchPuzzle() {
    document.getElementById("switchSubmit").addEventListener("click", () => {
        const answer = ["switchA", "switchB", "switchC"]
            .map(id => document.getElementById(id).checked ? "1" : "0")
            .join("");

        submitAnswer("puzzle3", answer);
    });
}

// Level 2: vier Servermodule in der festen Reihenfolge A, B, C, D prüfen.
function setupServerPuzzle(puzzleId) {
    document.getElementById("moduleSubmit").addEventListener("click", () => {
        const answer = ["A", "B", "C", "D"]
            .map(name => puzzleArea.querySelector(`[data-module="${name}"]`).checked ? "1" : "0")
            .join("");

        if (answer.split("1").length - 1 !== 2) {
            showPuzzleFeedback("Schalte genau zwei Module ein. Die anderen beiden müssen ausgeschaltet bleiben.", false);
            return;
        }
        submitAnswer(puzzleId, answer);
    });
}

// Rätsel mit freier Texteingabe
function textPuzzle(title, question, hint, incorrect) {
    return {
        title: title,
        html: `
            <p>${question}</p>
            <p class="glitch-hint">${hint}</p>
            <form id="textForm">
                <input id="textInput" type="text" autocomplete="off"
                       placeholder="Antwort" aria-label="Antwort">
                <button type="submit">PRÜFEN</button>
            </form>
        `,
        setup: setupTextPuzzle,
        incorrect
    };
}

function setupTextPuzzle(puzzleId) {
    document.getElementById("textForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const answer = document.getElementById("textInput").value.trim();
        if (answer === "") {
            showPuzzleFeedback("Gib zuerst einen Befehl ein.", false);
            return;
        }
        submitAnswer(puzzleId, answer);
    });
}

// Ausgangstür freischalten, sobald alle Rätsel gelöst sind
function updateDoor() {
    for (const [name, puzzleId] of Object.entries(puzzleObjects)) {
        const object = document.querySelector(`[data-object="${name}"]`);
        if (!object) continue;
        const solved = isPuzzleSolved(puzzleId);
        object.classList.toggle("solved", solved);
        let status = object.querySelector(".object-status");
        if (!status) {
            status = document.createElement("span");
            status.className = "object-status";
            object.appendChild(status);
        }
        const required = puzzleViews[puzzleId].requires;
        const requirements = Array.isArray(required) ? required : (required ? [required] : []);
        const missing = solved ? [] : requirements.filter(item => !hasItem(item.id));
        object.classList.toggle("item-required", missing.length > 0);
        status.textContent = solved ? "Gelöst ✓" : missing.length > 0
            ? missing.map(item => item.name).join(" & ") + " benötigt" : "Untersuchen →";
    }
    const unlocked = allPuzzlesSolved();
    let doorStatus = doorObject.querySelector(".object-status");
    if (!doorStatus) {
        doorStatus = document.createElement("span");
        doorStatus.className = "object-status";
        doorObject.appendChild(doorStatus);
    }
    doorStatus.textContent = unlocked ? "Freigeschaltet →" : "Gesperrt";
    updateProgress();
    doorObject.classList.toggle("unlocked", unlocked);

    if (unlocked) {
        showRoomMessage("Alle Rätsel gelöst! Die Ausgangstür ist offen.");
    }
}

// Inventar im Raum anzeigen (unter dem Glitch-Knopf)
function showInventory() {
    let inventory = document.getElementById("inventory");

    if (!inventory) {
        inventory = document.createElement("section");
        inventory.id = "inventory";
        inventory.setAttribute("aria-label", "Inventar");
        inventory.innerHTML = `<div class="inventory-head"><h3>INVENTAR</h3><span id="inventoryCount"></span></div>
            <p class="inventory-help">Gefundene Gegenstände werden bei passenden Rätseln automatisch verwendet.</p>
            <ul aria-live="polite" aria-label="Gefundene Gegenstände"></ul>`;
        (document.querySelector(".control-panel") || puzzleArea).after(inventory);
    }

    const list = inventory.querySelector("ul");
    const items = loadInventory();
    document.getElementById("inventoryCount").textContent = items.length + (items.length === 1 ? " Gegenstand" : " Gegenstände");

    list.replaceChildren(...items.map(item => {
        const entry = document.createElement("li");
        entry.className = "inventory-item";
        const symbol = document.createElement("span");
        symbol.className = "inventory-symbol";
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = item.symbol || "◆";
        const name = document.createElement("strong");
        name.className = "inventory-name";
        name.textContent = item.name;
        const status = document.createElement("span");
        status.className = "inventory-item-status";
        status.textContent = "Verfügbar";
        entry.append(symbol, name, status);
        return entry;
    }));

    if (items.length === 0) {
        const empty = document.createElement("li");
        empty.className = "inventory-empty";
        empty.textContent = "Noch keine Gegenstände gefunden.";
        list.appendChild(empty);
    }
}

// Gegenstände mit ihren Rätseln verbinden
for (const objectName in puzzleObjects) {
    const object = document.querySelector(`[data-object="${objectName}"]`);

    if (object) {
        object.setAttribute("aria-controls", "puzzleArea");
        object.setAttribute("aria-expanded", "false");
        object.addEventListener("click", () => openPuzzle(puzzleObjects[objectName]));
    }
}

// Ausgangstür mit der Türmechanik verbinden
doorObject.addEventListener("click", () => {
    if (!openDoor()) {
        showRoomMessage(
            "Die Ausgangstür ist verschlossen. Gelöste Rätsel: " + getSolvedCount() + "/3"
        );
    }
});

// Rätsel schliessen, sobald das Spiel gewonnen oder verloren ist
document.addEventListener("gameStateChanged", (event) => {
    if (event.detail.state !== GameState.PLAYING) {
        closePuzzle();
    }
});

showInventory();
updateDoor();
