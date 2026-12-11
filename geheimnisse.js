// Versteckte Geheimnisse: eines im Hauptmenü, eines in Level 5 (der Debug-Raum).
// Gefundene Geheimnisse bleiben gespeichert, bis jemand im Menü "Neuer Spieler" wählt.

const secretsKey = "glitchSecrets";
const secretIds = ["logo", "debugraum"];
const timeFragment = { id: "zeitfragment", name: "Zeitfragment · +60 s", symbol: "⧗" };
const timeFragmentSeconds = 60;

// Liste der gefundenen Geheimnisse lesen
function getFoundSecrets() {
    try {
        const saved = JSON.parse(localStorage.getItem(secretsKey));
        return Array.isArray(saved) ? saved.filter(id => secretIds.includes(id)) : [];
    } catch (error) {
        return [];
    }
}

// Geheimnis merken; true, wenn es zum ersten Mal gefunden wurde
function markSecret(id) {
    const found = getFoundSecrets();

    if (found.includes(id)) return false;

    found.push(id);

    try {
        localStorage.setItem(secretsKey, JSON.stringify(found));
    } catch (error) {
        console.warn("Geheimnis konnte nicht gespeichert werden.");
    }

    return true;
}

function getSecretCountText() {
    return "Geheimnisse " + getFoundSecrets().length + "/" + secretIds.length;
}

/* ---------- Hauptmenü: fünfmal schnell auf das Logo klicken ---------- */

function setupMenuSecret() {
    const logo = document.querySelector(".menu-intro h1");

    if (!logo) return;

    // Zähler zeigt, dass es etwas zu finden gibt
    const counter = document.createElement("span");
    counter.className = "secret-count";
    counter.textContent = getSecretCountText();
    (document.querySelector(".menu-facts") || logo.parentElement).append(counter);

    const guide = document.querySelector(".glitch-guide-content");

    if (guide) {
        guide.insertAdjacentHTML("beforeend",
            "<h4>Geheimnisse</h4><p>Im Spiel sind zwei Geheimnisse versteckt. Nicht alles, was leuchtet, ist nur Dekoration.</p>");
    }

    let hits = 0;
    let hitTimer = null;

    logo.classList.add("secret-logo");
    logo.addEventListener("click", () => {
        hits++;
        clearTimeout(hitTimer);
        hitTimer = setTimeout(() => { hits = 0; }, 1500);

        // Wackeln bei jedem Klick neu starten
        logo.classList.remove("secret-hit");
        void logo.offsetWidth;
        logo.classList.add("secret-hit");

        if (hits >= 5) {
            hits = 0;
            showMenuSecret(logo, counter);
        }
    });
}

function showMenuSecret(logo, counter) {
    const isNew = markSecret("logo");
    counter.textContent = getSecretCountText();

    logo.classList.add("secret-broken");
    setTimeout(() => logo.classList.remove("secret-broken"), 1200);

    let note = document.getElementById("secretNote");

    if (!note) {
        note = document.createElement("section");
        note.id = "secretNote";
        note.className = "secret-note";
        note.setAttribute("role", "status");
        (logo.closest(".menu-intro") || logo.parentElement).append(note);
    }

    note.innerHTML = `
        <p class="secret-eyebrow">${isNew ? "GEHEIMNIS GEFUNDEN" : "SCHON GEFUNDEN"} // ${getFoundSecrets().length} VON ${secretIds.length}</p>
        <h3>Ein Riss im Logo</h3>
        <p>Zwischen den Pixeln klebt eine alte Notiz der Entwickler:</p>
        <p class="secret-quote">„Im Ausstieg endet der Raum nicht am Boden. Schalte dort den Glitch-Modus ein und geh tiefer.“</p>
        <button type="button" class="secret-btn">NOTIZ SCHLIESSEN</button>`;

    note.querySelector("button").addEventListener("click", () => note.remove());
}

/* ---------- Level 5: Riss unter dem Raum, nur im Glitch-Modus ---------- */

function setupDebugRoom() {
    const room = document.querySelector(".level-five .game-room");

    if (!room) return;

    const depth = document.createElement("div");
    depth.className = "secret-depth";
    depth.innerHTML = `
        <p class="secret-depth-hint">⌄ SIGNAL UNTERHALB DES AUSSTIEGS ⌄</p>
        <div class="secret-depth-noise" aria-hidden="true">
            <span style="--x:6%;--y:10%">0x00 // SPEICHER NICHT ZUGEORDNET</span>
            <span style="--x:48%;--y:30%">ERR: BODEN.TEXTUR FEHLT</span>
            <span style="--x:14%;--y:52%">// TODO: diesen Raum löschen</span>
            <span style="--x:55%;--y:74%">SEKTOR 00 ███ ZUGRIFF ?</span>
            <span style="--x:24%;--y:90%">▒▒▒ HIER ENDET DIE SIMULATION ▒▒▒</span>
        </div>
        <button type="button" id="secretCrack" class="secret-crack">▚ RISS IM CODE ▞</button>`;

    room.append(depth);
    depth.querySelector("#secretCrack").addEventListener("click", openDebugRoom);
}

function openDebugRoom() {
    if (currentState !== GameState.PLAYING || levelChanging || document.getElementById("secretRoom")) return;

    markSecret("debugraum");

    const taken = hasItem(timeFragment.id);
    const overlay = document.createElement("section");
    overlay.id = "secretRoom";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "secretRoomTitle");
    overlay.tabIndex = -1;
    overlay.innerHTML = `
        <div class="secret-card">
            <p class="secret-eyebrow">SEKTOR 00 // NICHT DOKUMENTIERT · RESTZEIT <span id="secretTimer">${formatTime(getTimeLeft())}</span></p>
            <h1 id="secretRoomTitle">DER DEBUG-RAUM</h1>
            <p class="secret-lead">Du bist durch einen Fehler hinter die Wände der Simulation gefallen. Hier lassen die Entwickler liegen, was niemand finden sollte.</p>
            <div class="secret-pedestal${taken ? " empty" : ""}">
                <span class="secret-item-symbol" aria-hidden="true">${timeFragment.symbol}</span>
                <h2>ZEITFRAGMENT</h2>
                <p>Ein Stück eingefrorene Systemzeit. Wer es aufnimmt, bekommt ${timeFragmentSeconds} Sekunden mehr Restzeit.</p>
                ${taken ? "" : `<button type="button" id="takeFragment" class="secret-btn primary">AUFNEHMEN</button>`}
                <p id="fragmentStatus" class="secret-status" role="status">${taken ? "Der Sockel ist leer. Das Zeitfragment ist schon in deinem Inventar." : ""}</p>
            </div>
            <ul class="secret-devnotes" aria-label="Notizen der Entwickler">
                <li>// TODO: Ausgang endlich reparieren. – Faruk</li>
                <li>// Wer das hier liest, hat definitiv zu viel Zeit. – Kaito</li>
                <li>// 15 Rätsel sind genug. Oder? – Laurentiu</li>
            </ul>
            <button type="button" id="leaveSecretRoom" class="secret-btn">ZURÜCK IN DEN AUSSTIEG</button>
        </div>`;

    document.body.append(overlay);
    document.querySelectorAll(".hud, .game-room").forEach(element => { element.inert = true; });

    // Die Zeit läuft im Debug-Raum weiter
    const timerText = overlay.querySelector("#secretTimer");
    const clock = setInterval(() => {
        if (currentState !== GameState.PLAYING) {
            closeDebugRoom();
            return;
        }
        timerText.textContent = formatTime(getTimeLeft());
    }, 500);

    overlay.dataset.clock = String(clock);
    overlay.addEventListener("keydown", event => {
        if (event.key === "Escape") closeDebugRoom();
    });

    const takeButton = overlay.querySelector("#takeFragment");

    if (takeButton) takeButton.addEventListener("click", takeTimeFragment);

    overlay.querySelector("#leaveSecretRoom").addEventListener("click", closeDebugRoom);
    (takeButton || overlay.querySelector("#leaveSecretRoom")).focus({ preventScroll: true });
}

// Zeitfragment ins Inventar legen und die Restzeit verlängern
function takeTimeFragment() {
    const overlay = document.getElementById("secretRoom");

    if (!overlay || currentState !== GameState.PLAYING || levelChanging || getTimeLeft() === 0) return;
    if (!addItem(timeFragment)) return;

    if (levelEndTime !== null) {
        levelEndTime += timeFragmentSeconds * 1000;
        saveGameState();
    }

    const timer = document.getElementById("timer");

    if (timer) timer.textContent = formatTime(getTimeLeft());
    if (typeof showInventory === "function") showInventory();

    overlay.querySelector(".secret-pedestal").classList.add("fragment-taken");
    overlay.querySelector("#secretTimer").textContent = formatTime(getTimeLeft());
    overlay.querySelector("#fragmentStatus").textContent =
        "+" + timeFragmentSeconds + " SEKUNDEN · Zeitfragment im Inventar";
    overlay.querySelector("#takeFragment").remove();
    overlay.querySelector("#leaveSecretRoom").focus({ preventScroll: true });
}

function closeDebugRoom() {
    const overlay = document.getElementById("secretRoom");

    if (!overlay) return;

    clearInterval(Number(overlay.dataset.clock));
    overlay.remove();
    document.querySelectorAll(".hud, .game-room").forEach(element => { element.inert = false; });

    // Zurück nach oben, damit Timer und Inventar sichtbar sind
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("glitchButton")?.focus({ preventScroll: true });
}

document.addEventListener("DOMContentLoaded", () => {
    setupMenuSecret();
    setupDebugRoom();
});
