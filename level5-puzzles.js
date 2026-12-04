const escapeModules = [
    { id: "A", power: 4, heat: 3, signal: 7 },
    { id: "B", power: 3, heat: 2, signal: 6 },
    { id: "C", power: 5, heat: 5, signal: 10 },
    { id: "D", power: 2, heat: 1, signal: 3 },
    { id: "E", power: 4, heat: 4, signal: 8 },
    { id: "F", power: 1, heat: 3, signal: 2 }
];

const level5Views = {
    puzzle1: {
        title: "SCHLÜSSELKERN – VIER ZIFFERN",
        html: `
            <p>Belege A, B, C und D mit vier unterschiedlichen Ziffern zwischen 1 und 6.</p>
            <p class="glitch-hint"><span class="scan-hint-label">SCAN / ZIFFERNREGELN</span>A + B = 7. C + D = 7. A × C = 12. B ist grösser als D.
                A ist kleiner als C.</p>
            <details><summary>Denkanstoss</summary><p>Beginne mit den möglichen Faktoren von 12.
                Prüfe dann die beiden Summen und schliesse doppelte Ziffern aus.</p></details>
            <form id="keyForm" class="escape-form">
                <div class="key-grid">${[..."ABCD"].map(letter => `<div class="key-slot"><label for="key${letter}">Feld ${letter}</label>
                    <input id="key${letter}" type="text" inputmode="numeric" maxlength="1" autocomplete="off"></div>`).join("")}</div>
                <button type="submit">PRÜFEN</button>
            </form>`,
        setup: setupEscapeKey,
        incorrect: "Die Belegung verletzt mindestens eine Regel. Vergleiche Summen, Produkt und Grössenverhältnisse.",
        reward: { id: "ausstiegsschluessel", name: "Ausstiegsschlüssel · Startwert 25", symbol: "⚿", value: 25 }
    },
    puzzle2: {
        title: "NOTVERSORGUNG – MODULAUSWAHL",
        html: `
            <p>Wähle genau drei Module mit der höchsten gemeinsamen Signalstärke.</p>
            <p class="glitch-hint"><span class="scan-hint-label">SCAN / MODULGRENZEN</span>Leistungsbudget: höchstens 10. Wärmebudget: höchstens 8.
                Mindestens ein Gateway B oder E muss gewählt werden. Unter allen zulässigen
                Kombinationen zählt die mit dem stärksten Signal.</p>
            <details><summary>Denkanstoss</summary><p>Vergleiche nur Dreiergruppen mit einem Gateway.
                Streiche Gruppen, die eines der Budgets überschreiten.</p></details>
            <div class="escape-modules">
                ${escapeModules.map(module => `<label class="escape-module-card"><input type="checkbox" data-escape-module="${module.id}">
                    <strong>Modul ${module.id}</strong><span class="module-spec">Leistung ${module.power} · Wärme ${module.heat}</span>
                    <b class="glitch-hint">Signal ${module.signal}</b></label>`).join("")}
            </div>
            <p id="moduleTotals" class="escape-preview" role="status" aria-atomic="true">Auswahl: 0 · Leistung: 0 · Wärme: 0</p>
            <button type="button" id="escapeModuleCheck">PRÜFEN</button>`,
        setup: setupEscapeModules,
        incorrect: "Diese Auswahl ist zulässig, aber eine andere Kombination liefert mehr Signal.",
        reward: { id: "signalmodul", name: "Signalmodul · Wert 19", symbol: "◆", value: 19 }
    },
    puzzle3: {
        title: "AUSSTIEGSPROGRAMM – ANWEISUNG REPARIEREN",
        html: `
            <p>Startwert aus deinen beiden Gegenständen: <strong id="programSeed"></strong>.</p>
            <p>Das Programm läuft genau sechs Mal. Bei geradem x wird x halbiert.
                Bei ungeradem x wird x durch 3 × x − 1 ersetzt. Der Zielwert nach sechs
                Durchläufen ist 26. Repariere die ungerade Anweisung und gib zusätzlich
                den Wert nach dem dritten Durchlauf ein.</p>
            <p class="glitch-hint"><span class="scan-hint-label">SCAN / PROGRAMMDIAGNOSE</span>Nur die Konstante der ungeraden Anweisung ist defekt.
                Teste −3, −1, +1 oder +3. Prüfe die Gerade/Ungerade-Bedingung zu Beginn
                jedes Durchlaufs neu. Ein Durchlauf führt genau eine Anweisung aus.</p>
            <details><summary>Denkanstoss</summary><p>Schreibe sechs Zeilen auf.
                Aus 44 wird zuerst 22, dann 11. Erst beim dritten Durchlauf wird die
                reparierte ungerade Anweisung gebraucht.</p></details>
            <pre class="program-listing" aria-label="Zu reparierender Programmablauf">6 DURCHLÄUFE
GERADE:   x = x / 2
UNGERADE: x = 3 × x − 1
ZIEL:     x = 26</pre>
            <form id="programForm" class="escape-form">
                <fieldset><legend>Reparierte Anweisung für ungerades x</legend>
                    ${[-3, -1, 1, 3].map(offset => `<label><input type="radio" name="programOffset" value="${offset}">
                        3 × x ${offset > 0 ? "+" : "−"} ${Math.abs(offset)}</label>`).join("")}
                </fieldset>
                <label for="programThird">x nach dem dritten Durchlauf</label>
                <input id="programThird" type="text" inputmode="numeric" maxlength="4" autocomplete="off">
                <button type="submit">PRÜFEN</button>
            </form>`,
        setup: setupEscapeProgram,
        incorrect: "Mit dieser Reparatur und diesem Zwischenwert erreicht das Programm das Ziel nicht.",
        requires: [
            { id: "ausstiegsschluessel", name: "Ausstiegsschlüssel" },
            { id: "signalmodul", name: "Signalmodul" }
        ]
    }
};

function setupEscapeKey(puzzleId) {
    document.getElementById("keyForm").addEventListener("submit", event => {
        event.preventDefault();
        const digits = [..."ABCD"].map(letter => document.getElementById("key" + letter).value.trim());
        if (!digits.every(value => /^[1-6]$/.test(value))) {
            showPuzzleFeedback("Fülle jedes Feld mit einer Ziffer zwischen 1 und 6 aus.", false);
            return;
        }
        if (new Set(digits).size !== 4) {
            showPuzzleFeedback("Jede der vier Ziffern muss unterschiedlich sein.", false);
            return;
        }
        submitAnswer(puzzleId, digits.join(""));
    });
}

function setupEscapeModules(puzzleId) {
    const inputs = [...puzzleArea.querySelectorAll("[data-escape-module]")];
    function selection() {
        return escapeModules.filter(module =>
            inputs.find(input => input.dataset.escapeModule === module.id).checked);
    }
    function totals(chosen) {
        return chosen.reduce((sum, module) => ({
            power: sum.power + module.power,
            heat: sum.heat + module.heat
        }), { power: 0, heat: 0 });
    }
    inputs.forEach(input => input.addEventListener("change", () => {
        const chosen = selection();
        const sum = totals(chosen);
        document.getElementById("moduleTotals").textContent =
            `Auswahl: ${chosen.length} · Leistung: ${sum.power} · Wärme: ${sum.heat}`;
    }));
    document.getElementById("escapeModuleCheck").addEventListener("click", () => {
        const chosen = selection();
        const sum = totals(chosen);
        let error = "";
        if (chosen.length !== 3) error = "Wähle genau drei Module.";
        else if (!chosen.some(module => module.id === "B" || module.id === "E")) error = "Mindestens ein Gateway B oder E muss dabei sein.";
        else if (sum.power > 10 || sum.heat > 8) error = "Die Auswahl überschreitet das Leistungs- oder Wärmebudget.";
        if (error) {
            showPuzzleFeedback(error, false);
            return;
        }
        submitAnswer(puzzleId, chosen.map(module => module.id).join(""));
    });
}

function setupEscapeProgram(puzzleId) {
    const items = loadInventory();
    const key = items.find(item => item.id === "ausstiegsschluessel");
    const signal = items.find(item => item.id === "signalmodul");
    const seed = key.value + signal.value;
    document.getElementById("programSeed").textContent = String(seed);
    document.getElementById("programForm").addEventListener("submit", event => {
        event.preventDefault();
        const selected = puzzleArea.querySelector('input[name="programOffset"]:checked');
        const third = document.getElementById("programThird").value.trim();
        if (!selected || !/^\d{1,4}$/.test(third)) {
            showPuzzleFeedback("Wähle eine Anweisung und gib einen ganzzahligen Zwischenwert ein.", false);
            return;
        }
        let value = seed;
        let thirdValue = null;
        for (let step = 1; step <= 6; step++) {
            value = value % 2 === 0 ? value / 2 : 3 * value + Number(selected.value);
            if (step === 3) thirdValue = value;
        }
        if (value !== 26 || Number(third) !== thirdValue) {
            showPuzzleFeedback("Prüfe alle sechs Durchläufe und den Zwischenwert nach Schritt 3.", false);
            return;
        }
        submitAnswer(puzzleId, selected.value + ":" + Number(third));
    });
}
