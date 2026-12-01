const terminalContent = document.getElementById('terminal-content');
const inputArea = document.getElementById('input-area');
const commandInput = document.getElementById('command-input');
const btnSubmitCode = document.getElementById('btn-submit-code');
const quickChipsContainer = document.getElementById('quick-chips-container');
const choiceArea = document.getElementById('choice-area');
const btnContinue = document.getElementById('btn-continue');
const btnContinueText = document.getElementById('btn-continue-text');
const btnSkipTyping = document.getElementById('btn-skip-typing');
const yearDisplay = document.getElementById('year-display');
const mapBanner = document.getElementById('map-banner');
const mapStatus = document.getElementById('map-status');
const mapInstructionText = document.getElementById('map-instruction-text');

let regions = [];
let isTyping = false;
let currentFullText = "";
let currentMsgClass = "";
let typeInterval = null;
const TYPE_SPEED = 12;
let cutsceneInterval = null;
let currentCallback = null;
let isCutsceneEnding = false;

let state = {
    cohesion: 50, logistics: 50, morale: 50,
    currentScenario: 0, phase: 'intro'
};

const scenarios = [
    {
        year: "1938", title: "DE SUDETENCRISIS", hotspot: "region-germany",
        cutscene: { bg: "https://placehold.co/1200x800/1e1710/f59e0b?text=1938+Grenstroepen+Sudetenland", date: "September 1938 - Grensgebied Tsjecho-Slowakije", text: "Liefste Maria,\n\nDe spanning is hier om te snijden. De Duitse troepen verzamelen zich vlak aan de grens. Men zegt dat mannen in strakke pakken in München over ons lot beslissen.\n\nHoe kunnen leiders in Londen en Parijs weten wat wij hier voelen? Als zij ons opofferen voor vrede, wie beschermt onze kinderen dan nog?\n\n- Dagboek van een Tsjechische grenswachter" },
        dossier: "[EDUCATIEF DOSSIER: APPEASEMENT]\nHitler eist de uitbreiding van het Duitse Rijk om alle Duitstaligen te verenigen (Heim ins Reich) en leefruimte te creëren (Lebensraum). Hij dreigt met oorlog als hij het Sudetenland (in Tsjecho-Slowakije) niet krijgt.\n\nDe Britse premier Chamberlain wil een gruwelijke oorlog zoals WO1 voorkomen. Hij voert een politiek van 'Appeasement' (verzoening): toegeven aan Hitlers eisen om de vrede te bewaren.",
        briefing: "De leiders van Groot-Brittannië, Frankrijk, Italië en Duitsland ontmoeten elkaar in München. Tsjecho-Slowakije zelf én de Sovjet-Unie (Stalin) zijn niet uitgenodigd.\n\nStalin kijkt met argusogen toe. Hij vreest dat het Westen Hitler bewust naar het Oosten (richting de USSR) stuurt.",
        decoding: { prompt: "DECODEER DE ONDERHANDELINGSSTRATEGIE ('MÜNCHEN'):", codes: ['MUNCHEN', 'MÜNCHEN'] }, mapInstruction: null,
        choices: [
            { text: "A: TEKEN VERDRAG VAN MÜNCHEN (Geef Sudetenland aan Hitler)", hiddenEffect: { c: -15, l: 15, m: 10 }, actionCutscene: { title: "VERDRAG VAN MÜNCHEN ONDERTEKEND", desc: "Diplomaten schudden handen in München. Tsjechische grensposten worden ontruimd terwijl Duitse colonnes het Sudetenland binnentrekken...", bg: "https://placehold.co/1200x800/2a1a08/f59e0b?text=Munchen+1938" }, debrief: "Je tekent het verdrag. Chamberlain keert terug met de belofte 'Peace for our time'. De oorlog is uitgesteld (Logistiek +, Moraal +).\n\nHISTORISCHE REALITEIT: Dit is wat er echt gebeurde. Het pact was echter een ramp voor de Cohesie. Stalin concludeerde dat hij het Westen niet kon vertrouwen en tekende een jaar later tot ieders shock een niet-aanvalsverdrag met Hitler (Molotov-Ribbentroppact)." },
            { text: "B: WEIGER EN DREIG MET MILITAIR INGRIJPEN", hiddenEffect: { c: 15, l: -20, m: -20 }, actionCutscene: { title: "MOBILISATIE AFGEKONDIGD", desc: "Troepen worden naar de grenzen gestuurd. Luchtalarmsirenes loeien in Londen en Parijs. Oorlog lijkt onvermijdelijk...", bg: "https://placehold.co/1200x800/3a0808/ef4444?text=Oorlogsdreiging+1938" }, debrief: "Je weigert. Hitler is woedend. Stalin ziet dat je betrouwbaar bent (Cohesie +). Maar onze legers zijn zwak en de Britse en Franse bevolking raakt in paniek (Moraal -, Logistiek -).\n\nHISTORISCHE REALITEIT: Dit gebeurde NIET. Historici debatteren nog steeds of de geallieerden in 1938 een oorlog met Duitsland hadden kunnen winnen. Door de appeasement-politiek kreeg Duitsland de tijd om enorm sterk te worden." }
        ]
    },
    {
        year: "1940", title: "DE VAL VAN FRANKRIJK & SLAG OM ENGELAND", hotspot: "region-france",
        cutscene: { bg: "https://placehold.co/1200x800/182a23/a8d4c4?text=1940+De+Blitz+Londen", date: "Zomer 1940 - Londen, Engeland", text: "Lieve Vader,\n\nWe hebben wéér de hele nacht in de schuilkelder gezeten. Het angstaanjagende geluid van de sirenes en vallende bommen gaat door merg en been.\n\nOverdag zie ik de brave Spitfire-piloten hoog in de blauwe lucht vechten. Ze lijken zo klein, maar zij zijn het enige dat tussen ons en de totale ondergang staat.\n\n- Brief van een burger tijdens De Blitz" },
        dossier: "[EDUCATIEF DOSSIER: BLITZKRIEG]\nIn mei 1940 valt Duitsland West-Europa aan. Door de tactiek van 'Blitzkrieg' (een snelle samenwerking tussen tanks, vliegtuigen en infanterie) wordt het Franse leger binnen enkele weken compleet verslagen.\n\nGroot-Brittannië (nu onder leiding van Winston Churchill) is van het continent verdreven en staat er helemaal alleen voor tegen het Duitse rijk.",
        briefing: "Frankrijk is gevallen. Hitler bereidt Operatie Seelöwe voor: de invasie van Engeland. De Luftwaffe begint met enorme bombardementen op Britse steden (De Blitz).\n\nTegelijkertijd proberen Duitse U-boten (onderzeeërs) Groot-Brittannië uit te hongeren door schepen op de Atlantische Oceaan te torpederen. Waar zetten we onze middelen in?",
        decoding: null, mapInstruction: { text: "MAP VERPLICHT: Klik op 'Groot-Brittannië' (Luchtmacht) of 'Atlantische Oceaan' (Marine)", validTargets: ['region-uk', 'region-atlantic'] },
        choices: [
            { targetId: 'region-uk', text: "BOUW RADARSTATIONS EN SPITFIRES (Slag om Engeland)", hiddenEffect: { c: 0, l: -10, m: 20 }, actionCutscene: { title: "LUCHTGEVECHTEN BOVEN HET KANAAL", desc: "Spitfires stijgen op! Bommenwerpers worden onderschept dankzij radar-detectie. Explosies vullen de lucht boven het zuiden van Engeland...", bg: "https://placehold.co/1200x800/0f2b48/60a5fa?text=Battle+of+Britain" }, debrief: "De Royal Air Force (RAF) verslaat de Luftwaffe mede dankzij de nieuwe radar! Het moraal van de bevolking stijgt enorm. De Atlantische vloot lijdt echter zware verliezen.\n\nHISTORISCHE REALITEIT: Groot-Brittannië won de Slag om Engeland door superieure technologie (radar) en de inzet van piloten. Churchill zei: 'Nooit in de geschiedenis hebben zo velen, zo veel te danken gehad, aan zo weinigen.'" },
            { targetId: 'region-atlantic', text: "FOCUS OP KONVOOIBESCHERMING & ANTI-DUIKBOOT", hiddenEffect: { c: 10, l: 15, m: -15 }, actionCutscene: { title: "SLAG OM DE ATLANTISCHE OCEAAN", desc: "Dieptebommen exploderen onder water. Konvooien varen zwaar bewaakt door de woeste golven terwijl Duitse U-boten op de loer liggen...", bg: "https://placehold.co/1200x800/081e28/38bdf8?text=U-Boat+Warfare" }, debrief: "De aanvoerlijnen over zee blijven veilig. Logistiek verbetert. Maar door het gebrek aan luchtverdediging worden Britse steden platgebombardeerd (Moraal daalt zwaar).\n\nHISTORISCHE REALITEIT: Hoewel de Slag om de Atlantische Oceaan cruciaal was, kregen de gevechtsvliegtuigen in 1940 historische prioriteit, waardoor een Duitse invasie van land werd voorkomen." }
        ]
    },
    {
        year: "1941", title: "OPERATIE BARBAROSSA", hotspot: "region-ussr",
        cutscene: { bg: "https://placehold.co/1200x800/1f2024/ffffff?text=1941+Oostfront+Winter", date: "November 1941 - Buitenwijken van Moskou", text: "Liefste Moeder,\n\nDe kou is niet te beschrijven. Onze geweren vriezen vast aan onze handschoenen. We wijken dag na dag terug door verbrande dorpen, maar achter ons ligt Moskou.\n\nWe vechten voor elke meter sneeuw. Ze zeggen dat er hulp onderweg is uit Amerika, maar de tanks en vrachtwagens laten op zich wachten. Als zij ons opgeven, valt het hele Oosten.\n\n- Brief van een Russische soldaat" },
        dossier: "[EDUCATIEF DOSSIER: LEND-LEASE & HET OOSTFRONT]\nIn juni 1941 verbreekt Hitler het pact met Stalin en valt de Sovjet-Unie binnen (Operatie Barbarossa). De nazi-ideologie ziet de Slavische volkeren als 'Untermenschen'. Het wordt een vernietigingsoorlog.\n\nStalin sluit zich noodgedwongen aan bij de Geallieerden. Amerika is officieel nog neutraal, maar president Roosevelt bedenkt de 'Lend-Lease Act' om wapens te 'lenen' aan landen die vechten tegen nazi-Duitsland.",
        briefing: "Het Rode Leger lijdt miljoenen verliezen en trekt zich terug in de bittere kou. Stalin eist dat de VS en Groot-Brittannië massaal vrachtwagens, voedsel en staal naar de USSR sturen om ze in de strijd te houden.",
        decoding: { prompt: "ONTSLEUTEL HET MATERIEEL VERDRAG ('LENDLEASE'):", codes: ['LENDLEASE'] }, mapInstruction: null,
        choices: [
            { text: "STUUR LEND-LEASE MATERIEEL NAAR STALIN", hiddenEffect: { c: 25, l: -15, m: 0 }, actionCutscene: { title: "KONVOOIEN NAAR MURMANSK", desc: "Duizenden Amerikaanse Studebaker-vrachtwagens en tonnen graan worden door ijszeeën naar de havens van de Sovjet-Unie gevaren...", bg: "https://placehold.co/1200x800/1e293b/38bdf8?text=Lend-Lease+Supply" }, debrief: "Britse en Amerikaanse schepen maken de gevaarlijke tocht naar het noorden. Het wantrouwen van Stalin neemt af (Cohesie stijgt), maar dit kost onze eigen legers wapens.\n\nHISTORISCHE REALITEIT: Dit is precies wat de VS deed. Hoewel de USSR de meeste nazi-soldaten versloeg (met enorm bloedvergieten), gebeurde dit voor een aanzienlijk deel op wielen (vrachtwagens en jeeps) geleverd door de Amerikaanse industrie." },
            { text: "HOUD VOORRADEN ACHTER VOOR EIGEN LEGEROPBOUW", hiddenEffect: { c: -30, l: 20, m: 0 }, actionCutscene: { title: "GEEN HULP VOOR HET OOSTFRONT", desc: "Vrachtwagens en voorraden blijven in Britse en Amerikaanse havens. Het Rode Leger moet zonder geallieerde steun standhouden in de bittere Russische winter...", bg: "https://placehold.co/1200x800/1f2024/ef4444?text=Geen+Lend-Lease+1941" }, debrief: "Je weigert hulp. Stalin voelt zich verraden en moet in de winter voor Moskou vechten met gigantische tekortsituaties. Het bondgenootschap balanceert op de rand van de afgrond (Cohesie -30!).\n\nHISTORISCHE REALITEIT: Dit werd niet gekozen. Als Stalin de wapens niet had gekregen, had de USSR mogelijk een aparte vrede met Duitsland gesloten of de oorlog verloren, waardoor Hitler heel Europa zou beheersen." }
        ]
    },
    {
        year: "1944", title: "HET TWEEDE FRONT & D-DAY", hotspot: "region-france",
        cutscene: { bg: "https://placehold.co/1200x800/0f172a/94a3b8?text=1944+Normandie+Landing", date: "6 juni 1944 - Het Kanaal, voor de kust van Normandië", text: "Beste Sarah,\n\nDe zee is ruw en iedereen in de landingsboot is doodstil. Voor ons liggen de stranden van Normandië, vol bunkers en prikkeldraad.\n\nGeneraal Eisenhower zei dat de ogen van de hele wereld op ons gericht zijn. Vandaag begint de bevrijding van West-Europa.\n\n- Brief van een Amerikaanse infanterist" },
        dossier: "[EDUCATIEF DOSSIER: OPERATIE OVERLORD]\nNa de Duitse nederlaag bij Stalingrad (1943) rukt het Rode Leger op vanuit het Oosten. Stalin eist al jaren een 'Tweede Front' in West-Europa om de druk te verlichten.\n\nDe VS en Groot-Brittannië bereiden de grootste amfibische invasie uit de geschiedenis voor: Operatie Overlord (D-Day).",
        briefing: "De weersomstandigheden zijn onzeker en de Duitse Atlantikwall is zwaar verdedigd. Stalin dreigt met een aparte vrede als we nog langer wachten, maar een mislukte landing kost tienduizenden levens.",
        decoding: { prompt: "BEVESTIG DE INVASIECODE ('OVERLORD'):", codes: ['OVERLORD'] }, mapInstruction: null,
        choices: [
            { text: "A: START OPERATIE OVERLORD (Invasie in Normandië)", hiddenEffect: { c: 25, l: -15, m: 15 }, actionCutscene: { title: "D-DAY: LANDING IN NORMANDIË", desc: "Duizenden schepen en vliegtuigen bestormen de Franse kust. Ondanks zware verliezen op Omaha Beach wordt een bruggenhoofd geslagen...", bg: "https://placehold.co/1200x800/1e293b/60a5fa?text=D-Day+1944" }, debrief: "De landing slaagt! West-Europa wordt bevrijd en Stalin is tevreden dat het Tweede Front eindelijk geopend is (Cohesie +25, Moraal +15).\n\nHISTORISCHE REALITEIT: D-Day op 6 juni 1944 was het beslissende keerpunt in West-Europa en zorgde ervoor dat Duitsland vanuit twee kanten werd ingesloten." },
            { text: "B: STEL DE INVASIE UIT TOT HET NAJAAR", hiddenEffect: { c: -25, l: 15, m: -15 }, actionCutscene: { title: "INVASIE UITGESTELD", desc: "De vloot blijft in de Britse havens liggen. In Moskou groeit de woede over het uitblijven van westerse steun...", bg: "https://placehold.co/1200x800/2a1a08/f59e0b?text=Uitstel+1944" }, debrief: "Door het uitstel raken de manschappen gedemotiveerd en loopt het bondgenootschap met Stalin ernstige schade op (Cohesie -25, Moraal -15).\n\nHISTORISCHE REALITEIT: Dit gebeurde niet. Uitstel had betekent dat het Rode Leger mogelijk heel Duitsland en zelfs delen van West-Europa had veroverd." }
        ]
    },
    {
        year: "1945", title: "CONFERENTIE VAN JALTA & EINDE IN EUROPA", hotspot: "region-germany",
        cutscene: { bg: "https://placehold.co/1200x800/1c1917/fbbf24?text=1945+Berlijn+en+Jalta", date: "Februari 1945 - Jalta, Krim", text: "Waarde Collega,\n\nNazi-Duitsland staat op instorten. In Jalta zitten Churchill, Roosevelt en Stalin aan tafel om de wereld na de oorlog te verdelen.\n\nDe gezamenlijke vijand verdwijnt bijna, en daarmee ook de lijm die dit bondgenootschap bij elkaar hield.\n\n- Notitie van een Britse diplomaat" },
        dossier: "[EDUCATIEF DOSSIER: DE KOUDE OORLOG IN KIEM]\nNu Berlijn omsingeld is, draait alles om de toekomst van Europa: krijgen landen in Oost-Europa (zoals Polen) vrije verkiezingen, of vallen ze onder de invloedssfeer van de Sovjet-Unie?",
        briefing: "Stalin heeft Oost-Europa bezet met het Rode Leger. Hoe sluiten we de oorlog in Europa af?",
        decoding: { prompt: "VOER DE EINDCONFERENTIECODE IN ('JALTA' of 'VERRAAD'):", codes: ['JALTA', 'VERRAAD'] }, mapInstruction: null,
        choices: [
            { text: "A: SLUIT COMPROMIS VAN JALTA (Verdeel Duitsland & belofte vrije verkiezingen)", hiddenEffect: { c: 10, l: 10, m: 15 }, actionCutscene: { title: "OVERWINNING IN EUROPA (VE-DAY)", desc: "Duitsland capituleert op 8 mei 1945. In Londen, Parijs, New York en Moskou vieren miljoenen mensen het einde van de oorlog...", bg: "https://placehold.co/1200x800/064e3b/34d399?text=VE-Day+1945" }, debrief: "De Asmogendheden zijn verslagen! Hoewel Stalin zijn belofte van vrije verkiezingen in Oost-Europa niet nakomt (begin van de Koude Oorlog), is de wereldvrede in West-Europa hersteld.\n\nHISTORISCHE REALITEIT: Dit is wat er gebeurde. Duitsland werd verdeeld in vier bezettingszones en de Verenigde Naties werden opgericht." },
            { text: "B: VERRAAD BONDGENOOT EN VAL SOVJET-UNIE AAN (Operatie Unthinkable)", hiddenEffect: { c: -80, l: -30, m: -30 }, actionCutscene: { title: "BONDGENOOTSCHAP INGESTORT", desc: "In plaats van vrede breekt direct een nieuwe wereldoorlog uit tussen de oude geallieerden in het hart van Duitsland...", bg: "https://placehold.co/1200x800/450a0a/ef4444?text=Verraad+1945" }, debrief: "Je kiest voor een directe aanval op het Rode Leger. De cohesie stort volledig in (-80) en de uitgeputte bevolking keert zich tegen het opperbevel.\n\nHISTORISCHE REALITEIT: Churchill liet dit plan ('Operation Unthinkable') daadwerkelijk onderzoeken, maar het werd afgewezen omdat het militair onhaalbaar was." }
        ]
    }
];

// =========================================
// INTRO MODAL FUNCTIES (ONBOARDING)
// =========================================
function goToStep(step) {
    document.getElementById('modal-step-1').style.display = 'none';
    document.getElementById('modal-step-2').style.display = 'none';
    document.getElementById('modal-step-3').style.display = 'none';
    const target = document.getElementById(`modal-step-${step}`);
    if (target) target.style.display = 'block';
}

function closeIntroModal() {
    const overlay = document.getElementById('intro-modal-overlay');
    if (overlay) overlay.style.display = 'none';
    startScenario(0);
}

// =========================================
// METERS & STATUS UPDATES
// =========================================
function updateMeters() {
    state.cohesion = Math.max(0, Math.min(100, state.cohesion));
    state.logistics = Math.max(0, Math.min(100, state.logistics));
    state.morale = Math.max(0, Math.min(100, state.morale));

    document.getElementById('val-cohesion').textContent = `${state.cohesion}%`;
    document.getElementById('meter-cohesion').style.width = `${state.cohesion}%`;

    document.getElementById('val-logistics').textContent = `${state.logistics}%`;
    document.getElementById('meter-logistics').style.width = `${state.logistics}%`;

    document.getElementById('val-morale').textContent = `${state.morale}%`;
    document.getElementById('meter-morale').style.width = `${state.morale}%`;
}

// =========================================
// TERMINAL TYPEMACHINE EFFECT
// =========================================
function typeMessage(text, msgClass = 'msg-intel', callback = null) {
    clearInterval(typeInterval);
    isTyping = true;
    currentFullText = text;
    currentMsgClass = msgClass;
    btnSkipTyping.classList.remove('hidden');

    const msgDiv = document.createElement('div');
    msgDiv.className = `${msgClass} whitespace-pre-wrap`;
    terminalContent.appendChild(msgDiv);

    let index = 0;
    typeInterval = setInterval(() => {
        if (index < text.length) {
            msgDiv.textContent += text.charAt(index);
            index++;
            terminalContent.scrollTop = terminalContent.scrollHeight;
        } else {
            finishTyping(msgDiv, callback);
        }
    }, TYPE_SPEED);

    btnSkipTyping.onclick = () => finishTyping(msgDiv, callback);
}

function finishTyping(msgDiv, callback) {
    clearInterval(typeInterval);
    msgDiv.textContent = currentFullText;
    isTyping = false;
    btnSkipTyping.classList.add('hidden');
    terminalContent.scrollTop = terminalContent.scrollHeight;
    if (callback) callback();
}

// =========================================
// VELDPOST BRIEF CUTSCENE
// =========================================
function showCutscene(cutsceneData, onComplete) {
    const overlay = document.getElementById('cutscene-overlay');
    const visual = document.getElementById('cutscene-visual');
    const dateEl = document.getElementById('cutscene-date');
    const textEl = document.getElementById('cutscene-text');
    const skipBtn = document.getElementById('btn-skip-cutscene');

    currentCallback = onComplete;
    isCutsceneEnding = false;

    visual.style.backgroundImage = `url('${cutsceneData.bg}')`;
    dateEl.textContent = cutsceneData.date;
    textEl.textContent = "";

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    setTimeout(() => overlay.classList.remove('opacity-0'), 20);

    clearInterval(cutsceneInterval);
    let i = 0;
    let letterFinished = false;

    cutsceneInterval = setInterval(() => {
        if (i < cutsceneData.text.length) {
            textEl.textContent += cutsceneData.text.charAt(i);
            i++;
        } else {
            clearInterval(cutsceneInterval);
            letterFinished = true;
        }
    }, 18);

    skipBtn.onclick = () => {
        if (!letterFinished) {
            clearInterval(cutsceneInterval);
            textEl.textContent = cutsceneData.text;
            letterFinished = true;
            return;
        }
        if (isCutsceneEnding) return;
        isCutsceneEnding = true;

        overlay.classList.add('opacity-0');
        setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
            if (currentCallback) currentCallback();
        }, 500);
    };
}

// =========================================
// ACTIE CUTSCENE (GEVOLGEN VAN KEUZE)
// =========================================
function playActionCutscene(actionData, callback) {
    const data = actionData || {
        title: "OORLOGSHANDELING",
        desc: "Bevelen worden uitgevoerd aan het front...",
        bg: "https://placehold.co/1200x800/1e293b/f59e0b?text=Oorlogshandeling"
    };

    const overlay = document.getElementById('action-cutscene-overlay');
    const bgEl = document.getElementById('action-cutscene-bg');
    const titleEl = document.getElementById('action-cutscene-title');
    const descEl = document.getElementById('action-cutscene-desc');
    const progressEl = document.getElementById('action-progress');

    bgEl.style.backgroundImage = `url('${data.bg}')`;
    titleEl.textContent = data.title;
    descEl.textContent = data.desc;
    progressEl.style.width = '0%';

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
    setTimeout(() => {
        overlay.classList.remove('opacity-0');
        progressEl.style.width = '100%';
    }, 30);

    setTimeout(() => {
        overlay.classList.add('opacity-0');
        setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.classList.remove('flex');
            if (callback) callback();
        }, 450);
    }, 3100);
}

// =========================================
// SCENARIO FLOW & INTERACTIES
// =========================================
function startScenario(index) {
    state.currentScenario = index;
    state.phase = 'briefing';
    const scenario = scenarios[index];

    yearDisplay.textContent = scenario.year;
    terminalContent.innerHTML = '';
    inputArea.classList.add('hidden');
    choiceArea.classList.add('hidden');
    btnContinue.classList.add('hidden');
    hideMapBanner();
    setMapHotspot(scenario.hotspot);

    showCutscene(scenario.cutscene, () => {
        typeMessage(`=== ${scenario.year}: ${scenario.title} ===`, 'msg-alert', () => {
            typeMessage(scenario.dossier, 'msg-dossier', () => {
                typeMessage(scenario.briefing, 'msg-intel', () => {
                    btnContinueText.textContent = "BEGRIJPEN & VERDER";
                    btnContinue.classList.remove('hidden');
                    btnContinue.onclick = () => {
                        btnContinue.classList.add('hidden');
                        proceedToAction(scenario);
                    };
                });
            });
        });
    });
}

function proceedToAction(scenario) {
    if (scenario.decoding) {
        state.phase = 'decoding';
        inputArea.classList.remove('hidden');
        document.getElementById('input-prompt-label').textContent = scenario.decoding.prompt;
        commandInput.value = '';
        commandInput.focus();

        quickChipsContainer.innerHTML = '<span class="text-xs text-slate-500">Ontcijferde codes:</span>';
        scenario.decoding.codes.forEach(code => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'text-xs bg-slate-800 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 px-2.5 py-1 rounded font-mono-military transition cursor-pointer';
            chip.textContent = code;
            chip.onclick = () => {
                commandInput.value = code;
                checkCodeInput();
            };
            quickChipsContainer.appendChild(chip);
        });
    } else if (scenario.mapInstruction) {
        state.phase = 'map-select';
        showMapBanner(scenario.mapInstruction.text);
        setMapTargets(scenario.mapInstruction.validTargets);
        mapStatus.textContent = "DOELWIT VEREIST";
        mapInstructionText.textContent = scenario.mapInstruction.text;
    } else {
        showChoices(scenario);
    }
}

function checkCodeInput() {
    if (isTyping || state.phase !== 'decoding') return;
    const scenario = scenarios[state.currentScenario];
    const entered = commandInput.value.trim().toUpperCase();

    if (!entered || !scenario.decoding.codes.includes(entered)) {
        typeMessage(`[FOUTIEVE CODE] '${entered || 'LEEG'}' wordt niet herkend door Enigma. Probeer opnieuw.`, 'msg-alert');
        return;
    }

    inputArea.classList.add('hidden');
    typeMessage(`[CODE BEVESTIGD: ${entered}] Verbinding met hoofdkwartier tot stand gebracht.`, 'msg-success', () => {
        showChoices(scenario);
    });
}

btnSubmitCode.addEventListener('click', checkCodeInput);
commandInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkCodeInput();
});

function showChoices(scenario, filterTargetId = null) {
    state.phase = 'choice';
    choiceArea.innerHTML = '';
    choiceArea.classList.remove('hidden');

    scenario.choices.forEach((choice) => {
        const btn = document.createElement('button');
        const isHighlighted = filterTargetId && choice.targetId === filterTargetId;
        btn.className = `w-full text-left p-3.5 rounded-xl border transition font-mono-military text-xs md:text-sm cursor-pointer ${
            isHighlighted
                ? 'bg-blue-900/50 border-blue-400 text-white shadow-lg'
                : 'bg-slate-800/90 hover:bg-slate-700 border-slate-600 text-slate-100'
        }`;
        btn.textContent = choice.text;
        btn.onclick = () => selectChoice(choice);
        choiceArea.appendChild(btn);
    });
}

function selectChoice(choice) {
    if (isTyping) return;
    choiceArea.classList.add('hidden');
    hideMapBanner();
    clearMapHighlights();

    playActionCutscene(choice.actionCutscene, () => {
        state.cohesion += choice.hiddenEffect.c;
        state.logistics += choice.hiddenEffect.l;
        state.morale += choice.hiddenEffect.m;
        updateMeters();

        typeMessage(choice.debrief, 'msg-history', () => {
            if (state.cohesion <= 0 || state.logistics <= 0 || state.morale <= 0) {
                typeMessage("\n[KRITIEKE MISLUKKING] Een van de pijlers van het Geallieerd Opperbevel is op 0% beland. Het bondgenootschap is ingestort!", 'msg-alert', () => {
                    showRestartButton();
                });
                return;
            }

            if (state.currentScenario < scenarios.length - 1) {
                btnContinueText.textContent = `DOORGAAN NAAR ${scenarios[state.currentScenario + 1].year}`;
                btnContinue.classList.remove('hidden');
                btnContinue.onclick = () => {
                    btnContinue.classList.add('hidden');
                    startScenario(state.currentScenario + 1);
                };
            } else {
                typeMessage(`\n=== EINDE VAN DE CAMPAGNE (1938 - 1945) ===\nEindstand — Cohesie: ${state.cohesion}% | Logistiek: ${state.logistics}% | Moraal: ${state.morale}%\nDe Asmogendheden zijn gestopt!`, 'msg-success', () => {
                    showRestartButton();
                });
            }
        });
    });
}

function showRestartButton() {
    btnContinueText.textContent = "CAMPAGNE OPNIEUW STARTEN";
    btnContinue.classList.remove('hidden');
    btnContinue.onclick = () => {
        state = { cohesion: 50, logistics: 50, morale: 50, currentScenario: 0, phase: 'briefing' };
        updateMeters();
        btnContinue.classList.add('hidden');
        startScenario(0);
    };
}

// =========================================
// D3 EUROPA KAART & INTERACTIE
// =========================================
function showMapBanner(text) {
    mapBanner.textContent = text;
    mapBanner.classList.remove('translate-y-16', 'opacity-0');
}

function hideMapBanner() {
    mapBanner.classList.add('translate-y-16', 'opacity-0');
    mapStatus.textContent = "STANDBY";
    mapInstructionText.textContent = "Wacht op instructies van de inlichtingendienst.";
}

function clearMapHighlights() {
    d3.selectAll('.map-region, .clickable-ocean')
        .classed('hotspot', false)
        .classed('active-target', false);
}

function setMapHotspot(regionId) {
    clearMapHighlights();
    if (regionId) {
        d3.select(`#${regionId}`).classed('hotspot', true);
    }
}

function setMapTargets(targetIds) {
    clearMapHighlights();
    targetIds.forEach(id => {
        d3.select(`#${id}`).classed('active-target', true);
    });
}

function handleMapClick(regionId) {
    if (isTyping) return;
    const scenario = scenarios[state.currentScenario];

    if (state.phase === 'map-select' && scenario.mapInstruction) {
        if (scenario.mapInstruction.validTargets.includes(regionId)) {
            hideMapBanner();
            clearMapHighlights();
            typeMessage(`[REGIO GESELECTEERD: ${regionId.replace('region-', '').toUpperCase()}] Kies nu je operationele bevel.`, 'msg-success', () => {
                showChoices(scenario, regionId);
            });
        } else {
            typeMessage(`[KAART] Deze regio is momenteel geen geldig operatiedoel. ${scenario.mapInstruction.text}`, 'msg-alert');
        }
    }
}

async function loadRealMap() {
    const container = document.getElementById('d3-map-root');
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 400;

    const countryIdMap = {
        'Germany': 'region-germany',
        'France': 'region-france',
        'United Kingdom': 'region-uk',
        'England': 'region-uk',
        'Russia': 'region-ussr',
        'Italy': 'region-italy',
        'Poland': 'region-poland'
    };

    try {
        const res = await fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson');
        const geoData = await res.json();

        container.innerHTML = '';
        const svg = d3.select('#d3-map-root')
            .append('svg')
            .attr('viewBox', `0 0 ${width} ${height}`)
            .attr('class', 'w-full h-full');

        // Klikbare Atlantische Oceaan achtergrond
        svg.append('rect')
            .attr('id', 'region-atlantic')
            .attr('width', width)
            .attr('height', height)
            .attr('class', 'clickable-ocean')
            .on('click', () => handleMapClick('region-atlantic'));

        const projection = d3.geoMercator()
            .center([15, 52])
            .scale(width * 0.85)
            .translate([width / 2, height / 2]);

        const pathGenerator = d3.geoPath().projection(projection);

        svg.selectAll('path')
            .data(geoData.features)
            .enter()
            .append('path')
            .attr('d', pathGenerator)
            .attr('id', d => countryIdMap[d.properties.name] || `region-${d.id}`)
            .attr('class', d => countryIdMap[d.properties.name] ? 'map-region' : 'map-region-neutral')
            .attr('stroke', '#334155')
            .attr('stroke-width', 0.7)
            .on('click', function(event, d) {
                const mappedId = countryIdMap[d.properties.name];
                if (mappedId) handleMapClick(mappedId);
            });

        regions = Object.values(countryIdMap);
    } catch (err) {
        container.innerHTML = `<div class="p-4 text-center text-xs text-rose-400 font-mono-military">Kaartdata kon niet worden geladen. Controleer je internetverbinding.</div>`;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    updateMeters();
    loadRealMap();
});