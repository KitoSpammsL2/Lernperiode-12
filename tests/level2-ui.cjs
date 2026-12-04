// Ohne npm-Abhängigkeiten: node tests/level2-ui.cjs (Chrome muss installiert sein).
const {spawn} = require('node:child_process');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const pause = ms => new Promise(r => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'glitch-ui-'));
let chrome, ws;
const server = http.createServer((req,res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if (name === '/favicon.ico') { res.writeHead(204).end(); return; }
    fs.readFile(file, (err,data) => {
        if (err) {res.writeHead(404).end(); return;}
        res.setHeader('Content-Type', ({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[path.extname(file)] || 'application/octet-stream');
        res.end(data);
    });
});
(async () => {
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const base = `http://127.0.0.1:${server.address().port}`;
    chrome = spawn(chromePath, ['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], {windowsHide:true, stdio:'ignore'});
    let port;
    for(let i=0;i<100;i++) {
        try {port = fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]; break;} catch {}
        await pause(100);
    }
    assert.ok(port, 'Chrome debugging port');
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    ws = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise(r=>ws.addEventListener('open',r,{once:true}));
    let serial=0; const pending = new Map(); const errors=[]; const failed=[];
    ws.addEventListener('message',event=>{
        const msg=JSON.parse(event.data);
        if(msg.id) {const p=pending.get(msg.id); pending.delete(msg.id); msg.error?p.reject(msg.error):p.resolve(msg.result);}
        if(msg.method==='Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails);
        if(msg.method==='Runtime.consoleAPICalled' && msg.params.type==='error') errors.push(msg.params.args);
        if(msg.method==='Network.responseReceived' && msg.params.response.status>=400) failed.push(msg.params.response.url);
        // Beim bewussten Seitenwechsel bricht Chrome laufende Ladevorgänge ab.
        if(msg.method==='Network.loadingFailed' && !msg.params.canceled) failed.push(msg.params.errorText);
    });
    const cdp=(method,params={})=>new Promise((resolve,reject)=>{
        const id=++serial; pending.set(id,{resolve,reject}); ws.send(JSON.stringify({id,method,params}));
    });
    const evaluate = async expression=>{
        const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
        if(result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const waitFor=async expression=>{
        for(let i=0;i<100;i++) {try{if(await evaluate(expression))return;}catch{} await pause(50);}
        throw new Error('Timeout: '+expression+' '+JSON.stringify(await evaluate('({url:location.href,state:typeof currentState, errors:document.readyState})')));
    };
    const click=async selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const fill=async(selector,value)=>evaluate(`document.querySelector(${JSON.stringify(selector)}).value=${JSON.stringify(value)}`);
    const object=name=>click(`[data-object="${name}"]`);
    const check=async(expression,label)=>{assert.ok(await evaluate(expression),label); console.log('PASS '+label);};
    const checkStationLayout = async name => {
        const initialScan = await evaluate("document.body.classList.contains('glitch-active')");
        const initialProgress = await evaluate('getSolvedCount()');
        for(const width of [1440,768,390,320]) {
            await cdp('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<=390});
            await evaluate('document.getElementById("puzzleArea").scrollIntoView({block:"start"})');
            await check("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#puzzleArea button')].every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.right<=innerWidth&&r.left>=0})", `${name}: bedienbare Schaltflächen ohne Überlauf bei ${width}px`);
            await check("['timer','progress'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})", `${name}: Timer und Fortschritt sichtbar bei ${width}px`);
            if(process.env.SCREENSHOT_PATH && [1440,390].includes(width)) {
                const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
                fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-'+name+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
            }
        }
        await click('#puzzleGlitchButton');
        await check(initialScan
            ? "[...document.querySelectorAll('#puzzleArea .glitch-hint')].every(e=>getComputedStyle(e).display==='none')"
            : "[...document.querySelectorAll('#puzzleArea .glitch-hint')].every(e=>getComputedStyle(e).display!=='none')", `${name}: Scan blendet sämtliche Regeln und Zustände um`);
        await click('#puzzleGlitchButton');
        assert.equal(await evaluate('getSolvedCount()'),initialProgress);
    };
    const touchTap = async selector => {
        await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
        await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
        const point=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
        await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,radiusX:2,radiusY:2,force:1,id:1}]});
        await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    };
    await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Network.enable');
    await cdp('Page.navigate',{url:base+'/room2.html'}); await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete'");
    console.log('PASS direkter Levelzugriff führt ins Menü');
    await click('#startButton'); await waitFor("location.pathname.endsWith('room.html') && typeof puzzleArea !== 'undefined'");
    await object('schrank'); await fill('#codeInput','20');
    await object('schrank');
    await check("document.getElementById('codeInput').value==='20' && document.activeElement.id==='codeInput'", 'erneuter Objektklick behält Eingabe und fokussiert Eingabefeld');
    await click('#puzzleGlitchButton');
    await check("document.body.classList.contains('glitch-active') && document.getElementById('glitchButton').getAttribute('aria-pressed')==='true' && document.getElementById('puzzleGlitchButton').getAttribute('aria-pressed')==='true'", 'Hinweise direkt im Level-1-Rätsel einschalten');
    await click('#glitchButton');
    await check("document.getElementById('puzzleGlitchButton').getAttribute('aria-pressed')==='false' && document.getElementById('codeInput').value==='20'", 'beide Hinweis-Buttons synchron und Eingabe bleibt erhalten');
    for(const width of [390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false});
        await check('document.documentElement.scrollWidth<=innerWidth', `Level 1 und geöffneter Dialog bei ${width}px ohne Überlauf`);
    }
    if(process.env.SCREENSHOT_PATH) {
        await evaluate('document.getElementById("puzzleArea").scrollIntoView({block:"start"})'); await pause(100);
        const shot=await cdp('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-level1-mobile.png'),Buffer.from(shot.data,'base64'));
    }
    await click('#backToObjects');
    await check("document.getElementById('puzzleArea').hidden && document.activeElement.dataset.object==='schrank'", 'Rückweg zu Level-1-Objekten mit Fokus');
    await object('schrank');
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await check("document.getElementById('puzzleArea').hidden && document.querySelector('[data-object=schrank]').getAttribute('aria-expanded')==='false'", 'Escape schliesst Rätsel auch in Level 1');
    await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await object('schrank'); await fill('#codeInput','2048'); await click('#codeForm button');
    await object('terminal'); for(const letter of 'GLITCH') await click(`[data-letter="${letter}"]`);
    await object('stromkasten'); await click('#switchA'); await click('#switchC'); await click('#switchSubmit');
    await check('getSolvedCount()===3','Level 1 weiterhin lösbar');
    await check("document.querySelectorAll('.object.solved').length===3 && document.getElementById('puzzleProgress').value===3 && document.querySelector('[data-object=tuer] .object-status').textContent.includes('Freigeschaltet')", 'Level 1 zeigt drei gelöste Objekte, vollen Balken und offenen Ausgang');
    await object('tuer');
    await check("!!document.getElementById('levelTransition') && document.querySelector('.game-room').inert && document.activeElement.id==='levelTransition'", 'Abschluss- und Ladebildschirm sperrt den alten Raum');
    await check("currentLevel===2 && JSON.parse(sessionStorage.getItem(stateStorageKey)).level===2 && getUnlockedLevel()===2", 'nächstes Level vor Animation gespeichert und freigeschaltet');
    await check("openDoor()===false && submitAnswer('puzzle1','2048')===false && currentState===GameState.PLAYING", 'Doppelklick und Antworten während Übergang gesperrt');
    if(process.env.SCREENSHOT_PATH) {
        await pause(300);
        const shot=await cdp('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-transition.png'),Buffer.from(shot.data,'base64'));
    }
    await waitFor("location.pathname.endsWith('room2.html') && !!document.querySelector('.level-two') && typeof puzzlePanel === 'undefined' && document.readyState==='complete'");
    await check("getSolvedCount()===0 && getTimeLeft()>=295",'Levelwechsel setzt Level-2-Fortschritt und Timer korrekt');
    await check("document.querySelectorAll('.game-room').length===1 && document.querySelectorAll('.object').length===4 && !document.querySelector('[data-faruk-object]')",'genau ein Raum mit vier Originalobjekten');
    await check("new Set([...document.scripts].map(s=>s.src)).size===document.scripts.length",'keine doppelten Skripte');
    await check("document.styleSheets.length===5 && [...document.styleSheets].every(s=>s.cssRules.length>0)",'alle fünf Stylesheets geladen');
    await object('tuer'); await check("!document.getElementById('winScreen') && document.getElementById('message').textContent.includes('0/3')",'Tür bleibt bei 0/3 gesperrt');
    await object('konsole');
    await fill('#textInput','   '); await click('#textForm button');
    await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('zuerst einen Befehl')", 'leerer Level-2-Befehl erklärt');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none'",'Hinweis zunächst verborgen');
    await click('#glitchButton');
    await check("document.body.classList.contains('glitch-active') && document.getElementById('glitchButton').getAttribute('aria-pressed')==='true' && getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display!=='none'",'Glitch-Modus zeigt Hinweise und gedrückten Zustand');
    await check("document.getElementById('glitchStatus').textContent.includes('HINWEISSCAN AKTIV') && [...document.querySelectorAll('.glitch-signal')].every(e=>getComputedStyle(e).display!=='none')", 'Scan-Anzeige und Signale an den drei Rätselobjekten sichtbar');
    await fill('#textInput','UHVHW');
    await click('#glitchButton');
    await check("document.getElementById('textInput').value==='UHVHW' && getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none' && document.getElementById('glitchStatus').textContent.includes('deaktiviert')", 'Scan ausschalten erhält Eingabe und verbirgt Hinweise');
    await click('#glitchButton'); await click('#textForm button');
    await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('Verschiebung')",'Konsole erklärt falschen Befehl');
    await check("document.getElementById('puzzleFeedback').classList.contains('error') && document.getElementById('textInput').getAttribute('aria-invalid')==='true' && document.getElementById('puzzleProgress').value===0 && !document.querySelector('[data-object=konsole]').classList.contains('solved')", 'falsche Antwort markiert Eingabe und verändert weder Karte noch Fortschritt');
    await fill('#textInput',' reset '); await click('#textForm button');
    await check("getSolvedCount()===1 && document.querySelector('[data-object=konsole]').classList.contains('solved')",'Konsole gelöst und Karte aktualisiert');
    await check("document.getElementById('puzzleFeedback').classList.contains('success') && document.getElementById('puzzleFeedback').textContent.includes('Noch 2 Rätsel') && document.getElementById('textInput').getAttribute('aria-invalid')==='false' && document.getElementById('puzzleProgress').value===1", 'Erfolgsmeldung zeigt verbleibende Rätsel und aktualisiert Fortschrittsbalken');
    const deadline=await evaluate('levelEndTime');
    await cdp('Page.reload'); await waitFor("document.readyState==='complete' && document.querySelector('.object.solved')");
    await check("document.getElementById('puzzleProgress').value===1 && document.querySelector('[data-object=konsole] .object-status').textContent.includes('Gelöst')", 'Kartenstatus und Balken nach Neuladen wiederhergestellt');
    assert.equal(await evaluate('levelEndTime'),deadline); console.log('PASS Restzeit und Fortschritt nach Neuladen erhalten');
    await object('konsole'); await check("document.getElementById('puzzleFeedback').textContent.includes('bereits gelöst') && getSolvedCount()===1",'gelöstes Rätsel ohne Doppelzählung');
    await object('tresor');
    const hintHidden = "getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none'";
    await fill('#codeInput','68'); await click('#puzzleGlitchButton');
    await check("document.getElementById('puzzleGlitchButton').getAttribute('aria-pressed')==='true' && document.getElementById('codeInput').value==='68' && document.getElementById('glitchButton').getAttribute('aria-pressed')==='true'", 'lokaler Hinweis-Button in Level 2 erhält Eingabe und schaltet echten Glitch-Modus');
    await click('#puzzleGlitchButton');
    await check(hintHidden, 'Tresor-Hinweis bei ausgeschaltetem Glitch-Modus verborgen');
    await click('#glitchButton');
    await check(`!(${hintHidden}) && document.querySelector('#puzzleArea .glitch-hint').textContent.includes('C → A → D → B')`, 'Tresor-Hinweis zeigt Lesereihenfolge');
    await click('#glitchButton');
    await check(hintHidden, 'Tresor-Hinweis lässt sich wieder ausblenden');
    await fill('#codeInput','68'); await click('#codeForm button');
    await check("getSolvedCount()===1 && document.getElementById('puzzleFeedback').textContent.includes('genau 4 Zahlen')",'Tresor erklärt ungültiges Format');
    await fill('#codeInput','8264'); await click('#codeForm button');
    await check("getSolvedCount()===1 && document.getElementById('puzzleFeedback').textContent.includes('Reihenfolge')",'Tresor erklärt falschen Code');
    await fill('#codeInput','6842'); await click('#codeForm button');
    await check("!document.getElementById('backToObjects').disabled && !document.getElementById('puzzleGlitchButton').disabled", 'Navigation und Hinweissteuerung nach Lösung weiter bedienbar');
    await object('server');
    await click('#moduleSubmit');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('genau zwei')", 'Server erklärt fehlende Modulauswahl');
    await check(hintHidden, 'Server-Hinweis bei ausgeschaltetem Glitch-Modus verborgen');
    await click('#glitchButton');
    await check(`!(${hintHidden}) && document.querySelector('#puzzleArea .glitch-hint').textContent.includes('B und D sind intakt')`, 'Server-Hinweis zeigt intakte Module');
    await click('#glitchButton');
    await check(hintHidden, 'Server-Hinweis lässt sich wieder ausblenden');
    await click('[data-module=A]'); await click('[data-module=B]'); await click('#moduleSubmit');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('intakten Module')",'Server erklärt falsche Auswahl');
    await click('[data-module=A]'); await click('[data-module=D]'); await click('#moduleSubmit');
    await check("getSolvedCount()===3 && document.querySelector('[data-object=tuer]').classList.contains('unlocked') && document.querySelector('[data-object=tuer] .object-status').textContent.includes('Freigeschaltet')",'alle Rätsel lösen und Ausgang freischalten');
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await pause(50);
    await check("document.activeElement.dataset.object==='server' && document.querySelector('[data-object=server]').getAttribute('aria-expanded')==='false'",'Fokus kehrt nach Schliessen zum Objekt zurück');
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await check("document.activeElement.dataset.object==='tuer' && document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle==='solid'",'Tastaturnavigation mit sichtbarem Fokus');
    // Ungelöstes Rätsel für Layout-/Hinweisprüfung wiederherstellen, nur im Test.
    await evaluate("puzzles.puzzle3.solved=false;updateDoor()"); await object('server'); await click('#glitchButton');
    for(const width of [1440,768,390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
        await evaluate('window.scrollTo(0,document.body.scrollHeight)'); await pause(150);
        await check("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('.object')].every(e=>{const r=e.getBoundingClientRect();return r.width>100&&r.left>=0&&r.right<=innerWidth})",`Layout ${width}px ohne horizontalen Überlauf`);
        if(width===390 && process.env.SCREENSHOT_PATH) {
            await evaluate('window.scrollTo(0,0)'); await pause(100);
            const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
            fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-mobile.png'),Buffer.from(shot.data,'base64'));
            await evaluate('window.scrollTo(0,document.body.scrollHeight)');
        }
        await check("['timer','progress'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})",`HUD bei ${width}px nach Scrollen sichtbar`);
    }
    await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await check("getComputedStyle(document.querySelector('.game-room h1')).animationName==='none'",'reduzierte Bewegung berücksichtigt');
    await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    await click('#closePuzzle'); await evaluate('window.scrollTo(0,0)'); await pause(300);
    if(process.env.SCREENSHOT_PATH) {
        const shot=await cdp('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(process.env.SCREENSHOT_PATH,Buffer.from(shot.data,'base64'));
    }
    await evaluate("puzzles.puzzle3.solved=true"); await object('tuer');
    await waitFor("location.pathname.endsWith('room3.html') && document.readyState==='complete' && typeof puzzleArea !== 'undefined'");
    await check("currentLevel===3 && getUnlockedLevel()===3 && getSolvedCount()===0 && getTimeLeft()>=295",'Level 2 führt zu Level 3 mit neuem Timer');
    await object('tuer'); await check("currentState===GameState.PLAYING && !document.getElementById('winScreen')",'Level-3-Ausgang bleibt bei 0/3 gesperrt');
    await evaluate("const oldProgress=loadProgress();oldProgress.level3={puzzle1:true,puzzle2:true,puzzle3:true};localStorage.setItem(progressStorageKey,JSON.stringify(oldProgress))");
    await cdp('Page.reload');
    await waitFor("document.readyState==='complete' && typeof puzzleArea!=='undefined'");
    await check("getSolvedCount()===0 && loadProgress().level2.puzzle1===true", 'alte Level-3-Erfolge verworfen und Level 2 erhalten');
    await object('zugriff');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none'", 'Level-3-Regeln zunächst verborgen');
    await click('#glitchButton');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display!=='none'", 'Level-3-Regeln im Scan sichtbar');
    await checkStationLayout('chipfolge');
    await click('#chipCheck');
    await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('fünf')", 'unvollständige Chipfolge abgelehnt');
    for(const chip of '69742') await click(`[data-chip="${chip}"]`);
    await click('#chipCheck');
    await check('getSolvedCount()===0', 'Chipfolge mit falschen Nachbarn abgelehnt');
    for(let i=0;i<5;i++) await click('#chipUndo');
    for(const chip of '97624') await click(`[data-chip="${chip}"]`);
    await click('#chipCheck');
    await check("getSolvedCount()===1 && document.getElementById('chipUndo').disabled", 'Chipfolge gelöst und Eingaben gesperrt');
    await cdp('Page.reload');
    await waitFor("document.readyState==='complete' && document.querySelector('.object.solved')");
    await check('getSolvedCount()===1', 'Level-3-Erfolg nach Neuladen erhalten');
    await object('puffer');
    await checkStationLayout('bitreparatur');
    await click('#bitForm button');
    await check("document.getElementById('puzzleFeedback').textContent.includes('Wähle zuerst')", 'fehlende Bitposition erklärt');
    for(const position of [1,2,3,4,5,7]) {
        await click(`[data-bit="${position}"]`);
        await fill('#payload','1011'); await click('#bitForm button');
        await check('getSolvedCount()===1', `falsche Bitposition ${position} abgelehnt`);
    }
    for(const payload of ['', '101', '1012', 'abcd']) {
        await fill('#payload',payload); await click('#bitForm button');
        await check("getSolvedCount()===1 && document.getElementById('puzzleFeedback').textContent.includes('vier Bits')", 'ungültige Nutzbits mit Formatmeldung abgelehnt');
    }
    await touchTap('[data-bit="7"]');
    await check("document.querySelector('[data-bit=\"7\"]').getAttribute('aria-pressed')==='true'", 'Bitposition per Touch ausgewählt');
    await fill('#payload','1011'); await click('#bitForm button');
    await check('getSolvedCount()===1', 'falsche Bitposition abgelehnt');
    await click('[data-bit="6"]'); await fill('#payload','1111'); await click('#bitForm button');
    await check("getSolvedCount()===1 && document.getElementById('puzzleFeedback').textContent.includes('Lesereihenfolge')", 'falsche Nutzbits erklärt');
    await check("document.getElementById('bitPreview').textContent.includes('0110011')", 'repariertes Paket sichtbar');
    await fill('#payload','1011'); await click('#bitForm button');
    await check('getSolvedCount()===2', 'Bitposition und Nutzdaten gemeinsam geprüft');
    await object('route');
    await click('#glitchButton');
    await check("[...document.querySelectorAll('#puzzleArea .glitch-hint')].every(e=>getComputedStyle(e).display!=='none')", 'Route zeigt Regeln und Leitungsstatus');
    await checkStationLayout('routenpult');
    await check("document.querySelectorAll('.route-connections li').length===quarantineEdges.length && document.querySelectorAll('.route-connections [data-unstable=\"true\"]').length===quarantineEdges.filter(e=>e.unstable).length", 'Verbindungsübersicht zeigt alle echten Leitungen');
    for(const node of 'AEZ') await click(`[data-node="${node}"]`);
    await click('#routeCheck');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('Kontrollpunkt')", 'Route ohne C abgelehnt');
    for(let i=0;i<3;i++) await click('#routeUndo');
    for(const node of 'BCEZ') await click(`[data-node="${node}"]`);
    await click('#routeCheck');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('instabile')", 'Route ohne instabile Leitung abgelehnt');
    for(let i=0;i<4;i++) await click('#routeUndo');
    for(const node of 'ACDZ') await click(`[data-node="${node}"]`);
    await click('#routeCheck');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('instabile')", 'Route mit zwei instabilen Leitungen abgelehnt');
    for(let i=0;i<4;i++) await click('#routeUndo');
    for(const node of 'AECDZ') await click(`[data-node="${node}"]`);
    await click('#routeCheck');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('Budget')", 'Route über Budget abgelehnt');
    for(let i=0;i<5;i++) await click('#routeUndo');
    for(const node of 'ACEZ') await click(`[data-node="${node}"]`);
    await click('#routeCheck');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('günstigeren')", 'zulässige aber langsamere Route abgelehnt');
    for(let i=0;i<4;i++) await click('#routeUndo');
    for(const node of 'BCDZ') await click(`[data-node="${node}"]`);
    await check("document.getElementById('routePreview').textContent.includes('Kosten: 10')", 'Routenkosten korrekt');
    for(const width of [1440,390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
        await pause(150);
        await check('document.documentElement.scrollWidth<=innerWidth', `Level-3-Routenpult bei ${width}px ohne Überlauf`);
    }
    await click('#routeCheck');
    await check('getSolvedCount()===3', 'alle Level-3-Rätsel über Eingaben gelöst');
    await check("!![...document.styleSheets].find(s=>s.href.endsWith('room3.css')) && document.querySelectorAll('.objects svg').length===4", 'eigenes Level-3-Layout und vier Stationssymbole geladen');
    for(const width of [1440,768,390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
        await evaluate('window.scrollTo(0,0)');
        await check("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('.object')].every(e=>{const r=e.getBoundingClientRect();return r.width>100&&r.left>=0&&r.right<=innerWidth})", `Level 3 bei ${width}px ohne Überlauf und alle Stationen innerhalb der Breite`);
        if(process.env.SCREENSHOT_PATH && [1440,390].includes(width)) {
            const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
            fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-level3-'+width+'.png'),Buffer.from(shot.data,'base64'));
        }
    }
    await object('tuer');
    await waitFor("location.pathname.endsWith('room4.html') && document.readyState==='complete' && typeof puzzleArea !== 'undefined'");
    await check("currentLevel===4 && getUnlockedLevel()===4 && getSolvedCount()===0 && getTimeLeft()>=415 && getTimeLeft()<=420",'Level 3 führt zu Level 4 mit sieben Minuten');
    await evaluate("const oldLevel4=loadProgress();oldLevel4.level4={puzzle1:true,puzzle2:true,puzzle3:true};localStorage.setItem(progressStorageKey,JSON.stringify(oldLevel4));addItem({id:'zugangskarte',name:'Zugangskarte'});saveInventory([...loadInventory(),{id:'level3-test-item',name:'Erhalten',level:3}])");
    await cdp('Page.reload'); await waitFor("document.readyState==='complete' && typeof puzzles!=='undefined'");
    await check("getSolvedCount()===0 && !hasItem('zugangskarte') && hasItem('level3-test-item') && loadProgress().level3.puzzle1", 'Level-4-Platzhalter migriert und andere Levels erhalten');
    await object('kontrolle');
    await check("!!document.querySelector('.puzzle-locked') && !document.getElementById('processForm')", 'Kontrollraum braucht die Zugangskarte');
    await object('schacht');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none'", 'Level-4-Regeln zunächst verborgen');
    await click('#puzzleGlitchButton');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display!=='none'", 'Wartungsregeln im Scan sichtbar');
    for(const answer of ['', '4', 'abcd', '728']) {
        await fill('#textInput',answer); await click('#textForm button');
        await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('vier Ziffern')", 'ungültiger Wartungscode erklärt');
    }
    await fill('#textInput','2578'); await click('#textForm button');
    await check('getSolvedCount()===0 && !hasItem("zugangskarte")', 'falsche Radreihenfolge gibt keine Karte');
    await fill('#textInput','7285'); await click('#textForm button');
    await check('getSolvedCount()===1 && hasItem("zugangskarte")', 'richtiger Wartungscode gibt Zugangskarte');
    await cdp('Page.reload'); await waitFor("document.readyState==='complete' && document.querySelector('.object.solved')");
    await check('getSolvedCount()===1 && hasItem("zugangskarte")', 'Level-4-Fortschritt und Karte bleiben gespeichert');
    await object('verstaerker');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display==='none'", 'XOR-Hinweis zunächst verborgen');
    await click('#puzzleGlitchButton');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display!=='none'", 'XOR-Regeln im Scan sichtbar');
    await click('#signalCheck');
    await check('getSolvedCount()===1', 'falsches XOR-Signal abgelehnt');
    await click('[data-signal-bit="1"]'); await click('#signalReset');
    await check("document.getElementById('signalPreview').textContent.includes('000000')", 'XOR-Eingabe zurückgesetzt');
    await click('[data-signal-bit="4"]'); await click('#signalCheck');
    await check('getSolvedCount()===2 && document.getElementById("signalReset").disabled', 'XOR-Signal akzeptiert und Eingaben gesperrt');
    await object('kontrolle');
    await click('#processForm button');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('ganzen Zahlen')", 'leerer Prozessplan erklärt');
    for(const invalid of ['-1','1.5','ABC']) {
        await fill('#processC',invalid); await fill('#processE','10'); await fill('#processEnd','12');
        await click('#processForm button');
        await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('ganzen Zahlen')", 'ungültige Prozesszeit erklärt');
    }
    for(const [id,value] of [['processC','8'],['processE','19'],['processEnd','21']]) await fill('#'+id,value);
    await click('#processForm button'); await check('getSolvedCount()===2', 'sequentieller statt paralleler Prozessplan abgelehnt');
    for(const [id,value] of [['processC','5'],['processE','10'],['processEnd','12']]) await fill('#'+id,value);
    for(const width of [1440,390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
        await pause(150);
        await check('document.documentElement.scrollWidth<=innerWidth', `Level-4-Prozessplan bei ${width}px ohne Überlauf`);
    }
    await click('#processForm button');
    await check('getSolvedCount()===3', 'alle drei neuen Level-4-Rätsel über die Oberfläche gelöst');
    await object('tuer');
    await waitFor("location.pathname.endsWith('room5.html') && document.readyState==='complete' && typeof puzzleArea!=='undefined'");
    await check('currentLevel===5 && getUnlockedLevel()===5 && getSolvedCount()===0 && getTimeLeft()>=595', 'Finale mit zehn Minuten freigeschaltet');
    await check("document.querySelector('[data-object=programm] .object-status').textContent==='Ausstiegsschlüssel & Signalmodul benötigt'", 'Stationskarte nennt beide benötigten Gegenstände');
    await object('programm');
    await check("document.querySelector('.puzzle-locked').textContent.includes('Ausstiegsschlüssel')", 'Programm verlangt zuerst Schlüssel');
    await object('schluessel');
    await click('#keyForm button');
    await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('zwischen 1 und 6')", 'leere Schlüsselbelegung erklärt');
    for(const letter of 'ABCD') await fill('#key'+letter,'2');
    await click('#keyForm button');
    await check("getSolvedCount()===0 && document.getElementById('puzzleFeedback').textContent.includes('unterschiedlich')", 'doppelte Schlüsselziffern erklärt');
    for(const [letter,digit] of [...'ABCD'].map((letter,i)=>[letter,'1652'[i]])) await fill('#key'+letter,digit);
    await click('#keyForm button'); await check('getSolvedCount()===0', 'falscher Schlüssel abgelehnt');
    await click('#puzzleGlitchButton');
    await check("getComputedStyle(document.querySelector('#puzzleArea .glitch-hint')).display!=='none'", 'Schlüsselbedingungen im Scan sichtbar');
    await checkStationLayout('schluesselkern');
    for(const [letter,digit] of [...'ABCD'].map((letter,i)=>[letter,'2561'[i]])) await fill('#key'+letter,digit);
    await click('#keyForm button');
    await check("getSolvedCount()===1 && loadInventory().find(i=>i.id==='ausstiegsschluessel').value===25", 'Schlüssel mit Startwert gefunden');
    await check("document.querySelector('[data-object=programm] .object-status').textContent==='Signalmodul benötigt'", 'Stationskarte nennt nach dem Schlüssel nur noch das fehlende Modul');
    await evaluate("saveInventory(loadInventory().filter(item=>item.id!=='ausstiegsschluessel'))");
    await click('#closePuzzle'); await object('schluessel');
    await check("getSolvedCount()===1 && loadInventory().find(i=>i.id==='ausstiegsschluessel').value===25", 'fehlende Belohnung nach unterbrochenem Speichern wiederhergestellt');
    await object('programm');
    await check("document.querySelector('.puzzle-locked').textContent.includes('Signalmodul')", 'ein einzelner Gegenstand öffnet das Programm nicht');
    await object('notversorgung'); await click('#escapeModuleCheck');
    await check("getSolvedCount()===1 && document.getElementById('puzzleFeedback').textContent.includes('genau drei')", 'fehlende Modulauswahl erklärt');
    await checkStationLayout('notversorgung');
    await touchTap('.escape-module-card:nth-child(2)');
    await check("document.querySelector('[data-escape-module=B]').checked", 'Modulkarte per Touch auswählbar');
    await click('[data-escape-module="B"]');
    const triples=[];
    for(let a=0;a<6;a++) for(let b=a+1;b<6;b++) for(let c=b+1;c<6;c++) triples.push([a,b,c].map(i=>'ABCDEF'[i]).join(''));
    for(const choice of triples.filter(choice=>choice!=='BCD')) {
        await evaluate("document.querySelectorAll('[data-escape-module]:checked').forEach(input=>input.click())");
        for(const letter of choice) await click(`[data-escape-module="${letter}"]`);
        await click('#escapeModuleCheck');
        await check('getSolvedCount()===1 && !hasItem("signalmodul")', `Modulauswahl ${choice} abgelehnt`);
    }
    await evaluate("document.querySelectorAll('[data-escape-module]:checked').forEach(input=>input.click())");
    for(const letter of 'BCD') await click(`[data-escape-module="${letter}"]`);
    await click('#escapeModuleCheck');
    await check("getSolvedCount()===2 && loadInventory().find(i=>i.id==='signalmodul').value===19", 'optimale Notversorgung gibt Signalmodul');
    await check("!document.querySelector('[data-object=programm]').classList.contains('item-required') && document.querySelector('[data-object=programm] .object-status').textContent==='Untersuchen →'", 'Stationskarte zeigt nach beiden Gegenständen freien Zugriff');
    await cdp('Page.reload'); await waitFor("document.readyState==='complete' && document.querySelector('.object.solved')");
    await check("getSolvedCount()===2 && hasItem('ausstiegsschluessel') && hasItem('signalmodul')", 'beide Gegenstände und Fortschritt nach Neuladen erhalten');
    await object('programm');
    await check("document.getElementById('programSeed').textContent==='44'", 'Programm verwendet die Werte der Gegenstände');
    await click('#programForm button');
    await check("getSolvedCount()===2 && document.getElementById('puzzleFeedback').textContent.includes('Wähle eine Anweisung')", 'fehlende Reparatureingabe erklärt');
    for(const offset of [-3,-1,3]) {
        await click(`input[name="programOffset"][value="${offset}"]`); await fill('#programThird','34');
        await click('#programForm button'); await check('getSolvedCount()===2', 'falsche Programmreparatur abgelehnt');
    }
    await click('input[name="programOffset"][value="1"]'); await fill('#programThird','35');
    await click('#programForm button'); await check('getSolvedCount()===2', 'falscher Zwischenwert abgelehnt');
    for(const width of [1440,768,390,320]) {
        await cdp('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
        await pause(150);
        await check('document.documentElement.scrollWidth<=innerWidth', `Level 5 bei ${width}px ohne Überlauf`);
    }
    await checkStationLayout('ausstiegsprogramm');
    await fill('#programThird','034'); await click('#programForm button');
    await check('getSolvedCount()===3', 'Ausstiegsprogramm gelöst und finale Tür freigeschaltet');
    await object('tuer');
    await check("currentState===GameState.WON && !!document.getElementById('winScreen') && getBestTime()>0",'Gewinnbildschirm und Bestzeit');
    await click('#backToMenu'); await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete'");
    const best=await evaluate('localStorage.getItem("glitchBestTime")');
    await click('#startButton'); await waitFor("location.pathname.endsWith('room.html') && document.readyState==='complete'");
    await check('getSolvedCount()===0','Neustart löscht alten Rätselfortschritt');
    // Ablauf gezielt in Level 2 prüfen, ohne fünf Minuten Wartezeit.
    await evaluate("returnToMenu()");
    await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete' && document.querySelector('.level-buttons')");
    await click('[data-level="2"]');
    await waitFor("location.pathname.endsWith('room2.html') && document.readyState==='complete' && typeof puzzles!=='undefined'");
    await evaluate("levelEndTime=Date.now()-1000;saveGameState()");
    await waitFor("location.pathname.endsWith('room2.html') && !!document.getElementById('loseScreen')");
    await check("currentState===GameState.LOST && document.getElementById('timer').textContent==='00:00' && document.getElementById('puzzleArea').hidden",'Zeitablauf zeigt Niederlage und schliesst Rätsel');
    await cdp('Page.reload'); await waitFor("document.readyState==='complete' && !!document.getElementById('loseScreen')");
    console.log('PASS Niederlage bleibt nach Neuladen erhalten');
    assert.equal(await evaluate('localStorage.getItem("glitchBestTime")'),best);
    await click('#restartGame'); await waitFor("location.pathname.endsWith('room.html') && document.readyState==='complete'");
    await check('currentLevel===1 && getSolvedCount()===0 && getTimeLeft()>=295','Neustart nach Niederlage');
    // Levelauswahl aus Kaitos aktuellem Stand bleibt bedienbar.
    await evaluate('returnToMenu()');
    await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete' && document.querySelector('[data-level]')");
    await click('[data-level="2"]');
    await waitFor("location.pathname.endsWith('room2.html') && document.readyState==='complete'");
    await check('currentLevel===2 && getSolvedCount()===0 && gameStartTime===null', 'freigeschaltetes Level 2 direkt starten');
    await evaluate("returnToMenu()");
    await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete'");
    await click('#startButton');
    await waitFor("location.pathname.endsWith('room.html') && document.readyState==='complete'");
    // Für die weiteren Navigationsfälle bereits separat geprüfte Rätsel abkürzen.
    await evaluate("Object.values(puzzles).forEach(p=>p.solved=true);savePuzzles();updateDoor()");
    await object('tuer');
    await waitFor("location.pathname.endsWith('room2.html') && document.readyState==='complete'");
    await check('currentLevel===2 && getSolvedCount()===0', 'Levelwechsel auch mit reduzierter Bewegung');
    await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await evaluate('returnToMenu()');
    await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete'");
    await click('#startButton');
    await waitFor("location.pathname.endsWith('room.html') && document.readyState==='complete'");
    await evaluate("Object.values(puzzles).forEach(p=>p.solved=true);savePuzzles();updateDoor()");
    await cdp('Emulation.setDeviceMetricsOverride',{width:320,height:700,deviceScaleFactor:1,mobile:false});
    await object('tuer');
    await check("document.getElementById('levelTransition').scrollWidth<=innerWidth && getComputedStyle(document.querySelector('.transition-loader span')).animationName==='sectorLoad'", 'Ladebildschirm auf 320px ohne Überlauf und mit Animation');
    if(process.env.SCREENSHOT_PATH) {
        await pause(250);
        const shot=await cdp('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(process.env.SCREENSHOT_PATH.replace(/\.png$/, '-transition-mobile.png'),Buffer.from(shot.data,'base64'));
    }
    await cdp('Page.reload');
    await waitFor("location.pathname.endsWith('room2.html') && document.readyState==='complete'");
    await check("currentLevel===2 && getSolvedCount()===0 && !document.getElementById('levelTransition') && !document.querySelector('.game-room').inert", 'Neuladen während Übergang erreicht spielbares Level 2');
    await evaluate('returnToMenu()');
    await waitFor("location.pathname.endsWith('index.html') && document.readyState==='complete' && document.querySelector('.level-buttons')");
    await click('[data-level="5"]');
    await waitFor("location.pathname.endsWith('room5.html') && document.readyState==='complete' && typeof puzzles!=='undefined'");
    await object('schluessel');
    for(const [letter,digit] of [...'ABCD'].map((letter,i)=>[letter,'2561'[i]])) await fill('#key'+letter,digit);
    await click('#keyForm button');
    await object('notversorgung');
    for(const letter of 'BCD') await click(`[data-escape-module="${letter}"]`);
    await click('#escapeModuleCheck');
    await object('programm');
    await click('input[name="programOffset"][value="1"]'); await fill('#programThird','34');
    await evaluate('levelEndTime=Date.now()-1');
    await click('#programForm button');
    await check("currentState===GameState.LOST && getSolvedCount()===2 && !!document.getElementById('loseScreen')", 'richtige Antwort nach Zeitablauf führt nicht zum Gewinn');
    await click('#restartLevel');
    await waitFor("location.pathname.endsWith('room5.html') && document.readyState==='complete' && currentState===GameState.PLAYING");
    await check("getSolvedCount()===0 && !hasItem('ausstiegsschluessel') && !hasItem('signalmodul') && getTimeLeft()>=595", 'Level-5-Neustart entfernt beide Gegenstände und setzt zehn Minuten');
    await evaluate("Object.values(puzzles).forEach(p=>p.solved=true);levelEndTime=Date.now()-1;openDoor()");
    await check("currentState===GameState.LOST && !document.getElementById('winScreen')", 'Ausgang nach Ablauf bleibt gesperrt');
    assert.deepEqual(errors,[],'keine Browser- oder Konsolenfehler'); assert.deepEqual(failed,[],'keine fehlgeschlagenen Ressourcen');
    console.log('PASS keine Browserfehler oder fehlgeschlagenen Ressourcen');
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{
    if(ws?.readyState===1) ws.close();
    if(chrome) chrome.kill();
    server.closeAllConnections(); server.close();
    await pause(700);
    // Nur das eigens angelegte temporäre Chrome-Profil entfernen.
    if(profile.startsWith(path.join(os.tmpdir(),'glitch-ui-'))) {
        try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});}catch{}
    }
});
