// Gesamttest mit echtem Backend: node tests/gesamttest.cjs
// Braucht Chrome und Express (einmal im Ordner backend: npm install).
// Spielt alle fünf Levels über die Rätselsteuerung durch und prüft Rangliste,
// Spielstand auf dem Server und den Knopf "Neuer Spieler".
// Der Server speichert dabei in einem temporären Ordner, echte Bestzeiten bleiben unberührt.
const {spawn} = require('node:child_process');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = ms => new Promise(r => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'glitch-gesamttest-'));
const dataDir = path.join(profile, 'serverdaten');
let chrome, ws, backend;

// Freien Port suchen, damit ein laufender Server auf Port 3000 nicht stört
const freePort = () => new Promise(resolve => {
    const probe = net.createServer().listen(0, '127.0.0.1', () => {
        const port = probe.address().port;
        probe.close(() => resolve(port));
    });
});

(async () => {
    assert.ok(fs.existsSync(path.join(root, 'backend', 'node_modules', 'express')), 'Express fehlt: zuerst im Ordner backend "npm install" ausführen');

    const serverPort = await freePort();
    backend = spawn(process.execPath, [path.join(root, 'backend', 'server.js')], {
        env: {...process.env, PORT: String(serverPort), GLITCH_DATA_DIR: dataDir},
        windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']
    });
    let backendLog = '';
    backend.stdout.on('data', chunk => { backendLog += chunk; });
    backend.stderr.on('data', chunk => { backendLog += chunk; });
    for (let i = 0; i < 100 && !backendLog.includes('läuft auf'); i++) await pause(100);
    assert.ok(backendLog.includes('läuft auf'), 'Backend startet: ' + backendLog);
    const base = `http://127.0.0.1:${serverPort}`;
    const api = async route => (await fetch(base + '/api' + route)).json();

    chrome = spawn(chromePath, ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {windowsHide:true, stdio:'ignore'});
    let port;
    for (let i = 0; i < 100; i++) {
        try { port = fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]; break; } catch {}
        await pause(100);
    }
    assert.ok(port, 'Chrome debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(r => ws.addEventListener('open', r, {once:true}));
    let serial = 0; const pending = new Map(); const errors = []; const failed = [];
    ws.addEventListener('message', event => {
        const msg = JSON.parse(event.data);
        if (msg.id) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(msg.error) : p.resolve(msg.result); }
        if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails);
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args);
        if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) failed.push(msg.params.response.url);
        if (msg.method === 'Network.loadingFailed') failed.push(msg.params.errorText);
    });
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++serial; pending.set(id, {resolve, reject}); ws.send(JSON.stringify({id, method, params}));
    });
    const evaluate = async expression => {
        const result = await cdp('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
        if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const waitFor = async expression => {
        for (let i = 0; i < 100; i++) { try { if (await evaluate(expression)) return; } catch {} await pause(50); }
        throw new Error('Timeout: ' + expression);
    };
    const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const check = async (expression, label) => { assert.ok(await evaluate(expression), label); console.log('PASS ' + label); };
    const menuReady = "location.pathname.endsWith('index.html') && document.readyState==='complete' && !!document.querySelector('.level-buttons')";
    const levelReady = n => `location.pathname.endsWith(${JSON.stringify(n === 1 ? 'room.html' : `room${n}.html`)}) && document.readyState==='complete' && typeof puzzleViews!=='undefined' && currentState===GameState.PLAYING`;

    // Ein Level wie ein Spieler lösen: Objekt öffnen, Antwort über die Rätselsteuerung
    // prüfen lassen (inkl. Gegenstände), danach den Ausgang anklicken.
    const playLevel = async n => {
        await waitFor(levelReady(n));
        await check(`currentLevel===${n} && getSolvedCount()===0 && getTimeLeft()>=(levelDurations[${n}]||levelSeconds)-5`, `Level ${n} startet mit vollem Timer`);
        await check("document.querySelector('[data-object=\"tuer\"]').textContent.includes('Gesperrt')", `Ausgang von Level ${n} ist zuerst gesperrt`);
        for (const [object, puzzleId] of Object.entries(await evaluate('levelObjects[currentLevel]'))) {
            await click(`[data-object="${object}"]`);
            assert.ok(await evaluate(`submitAnswer('${puzzleId}', levelPuzzles[currentLevel]['${puzzleId}'])`), `Level ${n}: ${object} lässt sich lösen`);
        }
        await check('allPuzzlesSolved()', `Level ${n}: alle drei Rätsel gelöst`);
        await click('[data-object="tuer"]');
    };

    await cdp('Runtime.enable'); await cdp('Network.enable');
    await cdp('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:'reduce'}]});

    const checkResponsive = async (name, panel) => {
        for(const width of [1440,768,390,320]) {
            await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<=390});
            await check(`document.documentElement.scrollWidth<=innerWidth && document.querySelector(${JSON.stringify(panel)}).scrollWidth<=document.querySelector(${JSON.stringify(panel)}).clientWidth`, `${name} bei ${width}px ohne seitlichen Überlauf`);
            if(process.env.SCREENSHOT_PATH && [1440,390].includes(width)) {
                const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:panel!== '#winScreen'});
                fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-'+name+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
            }
        }
    };

    // Hauptmenü über den Server
    await cdp('Page.navigate', {url: base + '/index.html'});
    await waitFor("document.readyState==='complete' && !!document.getElementById('rankingList') && document.getElementById('rankingList').dataset.state!=='loading'");
    await evaluate('localStorage.clear(); sessionStorage.clear(); location.reload()');
    await waitFor(menuReady + " && !!document.getElementById('rankingList') && document.getElementById('rankingList').dataset.state!=='loading'");
    await check("window.glitchServer===true && document.getElementById('rankingList').textContent.includes('Noch keine Zeiten')", 'Rangliste im Menü ist leer');
    await evaluate("const nameInput=document.getElementById('playerName'); nameInput.value='Testlauf'; nameInput.dispatchEvent(new Event('input'))");
    const playerId = await evaluate('getPlayerId()');
    await check("!!document.querySelector('.menu-intro') && document.querySelectorAll('.menu-quickstart li').length===3", 'Startbildschirm zeigt Geschichte und drei Bedienungsschritte');
    await evaluate("document.querySelector('.glitch-guide').open=true");
    await checkResponsive('start-anleitung', '.menu');
    await check("document.querySelector('.glitch-guide-content').textContent.includes('Escape') && document.querySelector('.glitch-guide-content').textContent.includes('automatisch')", 'Anleitung erklärt Tastatur und Inventar');
    await evaluate("document.querySelector('.glitch-guide').open=false");
    await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});

    // Ganzer Durchgang von Level 1 bis 5
    await click('#startButton');
    for (let n = 1; n <= 5; n++) {
        await playLevel(n);
        if (n === 4) await check("hasItem('zugangskarte')", 'Level 4: Zugangskarte aus dem Wartungsschacht genutzt');
        if (n === 5) await check("hasItem('ausstiegsschluessel') && hasItem('signalmodul')", 'Level 5: Schlüssel und Signalmodul im Inventar');
    }
    await waitFor("currentState===GameState.WON && !!document.getElementById('winScreen')");
    await check("runSeconds>0 && document.getElementById('winScreen').textContent.includes('Deine Zeit')", 'Gewinnbildschirm zeigt die Zeit');
    await waitFor("!document.getElementById('rankLine').hidden");
    await check("document.getElementById('rankLine').textContent.includes('Platz 1 in der Rangliste')", 'Gewinnbildschirm zeigt Platz 1');

    await check("document.activeElement.id==='winTitle' && document.querySelector('.game-room').inert && !!document.querySelector('.finish-story')", 'Abschluss erzählt das Ende und setzt den Tastaturfokus');
    await checkResponsive('abschluss', '#winScreen');
    await check("getComputedStyle(document.querySelector('.finish-card')).animationName==='none'", 'Abschluss respektiert reduzierte Bewegung');
    await evaluate('window.finishReloadMarker=true');
    await cdp('Page.reload');
    await waitFor("!window.finishReloadMarker && document.readyState==='complete' && !!document.getElementById('winScreen') && !document.getElementById('rankLine').hidden");
    await check("document.getElementById('rankLine').textContent.includes('Platz 1')", 'Ranglistenplatz bleibt nach Neuladen sichtbar');
    const bestTimes = await api('/bestzeiten');
    assert.equal(bestTimes.length, 1); assert.equal(bestTimes[0].name, 'Testlauf');
    assert.equal(bestTimes[0].seconds, await evaluate('runSeconds'));
    console.log('PASS Zeit mit Spielername auf dem Server gespeichert');
    const spielstand = await api('/spielstand/' + playerId);
    assert.equal(spielstand.unlockedLevel, 5); assert.equal(spielstand.bestTime, bestTimes[0].seconds);
    console.log('PASS Spielstand auf dem Server: Level 5 frei, Bestzeit gespeichert');

    // Zurück ins Menü: eigener Eintrag ist markiert
    await click('#backToMenu');
    await waitFor(menuReady + " && document.getElementById('rankingList').dataset.state==='ready'");
    await check("[...document.querySelectorAll('.level-buttons button')].every(b=>!b.disabled)", 'alle fünf Levels im Menü frei');
    await check("document.querySelectorAll('#rankingList .ranking-own').length===1 && document.querySelector('.ranking-own').textContent.includes('Testlauf') && document.querySelector('.ranking-own .ranking-you').textContent==='DU'", 'eigener Eintrag in der Rangliste markiert');

    // Start in Level 2 kommt nicht in die Rangliste
    await click('.level-buttons [data-level="2"]');
    for (let n = 2; n <= 5; n++) await playLevel(n);
    await waitFor("currentState===GameState.WON && !!document.getElementById('winScreen')");
    await pause(300);
    await check("runSeconds===null && document.getElementById('rankLine').hidden", 'Durchgang ab Level 2 zeigt keinen Ranglistenplatz');
    assert.equal((await api('/bestzeiten')).length, 1);
    console.log('PASS Durchgang ab Level 2 kommt nicht in die Rangliste');

    await click('#playAgain');
    await waitFor(levelReady(1));
    await check('getSolvedCount()===0 && loadInventory().length===0', 'Noch einmal spielen startet einen frischen Durchgang');
    await evaluate('returnToMenu()');
    await waitFor(menuReady + " && document.getElementById('rankingList').dataset.state==='ready'");

    // Neuer Spieler: lokaler Stand weg, Rangliste auf dem Server bleibt
    await waitFor(menuReady + " && !!document.getElementById('resetPlayer')");
    await evaluate('window.alteSeite=true'); await click('#resetPlayer'); await click('#resetPlayer');
    await waitFor("!window.alteSeite && " + menuReady + " && document.getElementById('rankingList').dataset.state==='ready'");
    await check("getUnlockedLevel()===1 && getBestTime()===null && document.getElementById('playerName').value===''", 'Neuer Spieler beginnt in Level 1 ohne Namen');
    await check(`getPlayerId()!==${JSON.stringify(playerId)}`, 'Neuer Spieler bekommt eine neue Kennung');
    await check("document.getElementById('rankingList').textContent.includes('Testlauf') && !document.querySelector('.ranking-own')", 'Rangliste bleibt, aber ohne Markierung');

    assert.deepEqual(errors, [], 'keine Browser- oder Konsolenfehler'); assert.deepEqual(failed, [], 'keine fehlgeschlagenen Anfragen');
    console.log('PASS keine Browserfehler oder fehlgeschlagenen Anfragen');
})().catch(err => { console.error(err); process.exitCode = 1; }).finally(async () => {
    if (ws?.readyState === 1) ws.close();
    if (chrome) chrome.kill();
    if (backend) backend.kill();
    await pause(700);
    // Nur das eigens angelegte temporäre Profil samt Serverdaten entfernen.
    if (profile.startsWith(path.join(os.tmpdir(), 'glitch-gesamttest-'))) {
        try { fs.rmSync(profile, {recursive:true, force:true, maxRetries:3}); } catch {}
    }
});
