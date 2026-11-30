const h = React.createElement, { useState, useEffect, useRef } = React;
const languages = { en: 'English', hi: 'हिन्दी', pa: 'ਪੰਜਾਬੀ', ta: 'தமிழ்', te: 'తెలుగు', kn: 'ಕನ್ನಡ', mr: 'मराठी', bn: 'বাংলা' };
const roles = { agency: ['Travel agency', 'Create trips and assign guides.'], guide: ['Guide', 'Plan stops and update your group.'], tourist: ['Tourist', 'Find your group and your next stop.'] };
const hindiLabels = {
    'Talk to Wisper':'Wisper से बात करें',
    'Agency password or personal key':'एजेंसी पासवर्ड या निजी कुंजी',
    'Joining code or personal key':'जॉइनिंग कोड या निजी कुंजी',
    'Register as a new ':'नए रूप में पंजीकरण करें: ',
    'Continue to dashboard':'डैशबोर्ड पर जाएँ',
    'Travel together.':'साथ मिलकर यात्रा करें', 'Travel agency':'यात्रा एजेंसी',
    'Create trips and assign guides.':'यात्राएँ बनाएँ और गाइड नियुक्त करें।', 'Guide':'गाइड',
    'Plan stops and update your group.':'पड़ाव बनाएँ और समूह को जानकारी दें।', 'Tourist':'यात्री',
    'travel agency':'यात्रा एजेंसी', 'guide':'गाइड', 'tourist':'यात्री',
    'Find your group and your next stop.':'अपने समूह और अगले पड़ाव की जानकारी देखें।',
    'Your language':'आपकी भाषा', 'Say your language':'अपनी भाषा बोलें',
    'Open dashboard':'डैशबोर्ड खोलें', 'Switch dashboard':'डैशबोर्ड बदलें',
    'Use typed requests':'लिखकर अनुरोध करें', 'Hide typed requests':'लिखित अनुरोध छिपाएँ',
    'Send typed request':'अनुरोध भेजें', 'Type a request':'अनुरोध लिखें',
    'Create a trip':'यात्रा बनाएँ', 'Trip name':'यात्रा का नाम', 'Destination':'गंतव्य',
    'Start date':'शुरू होने की तारीख', 'End date':'समाप्ति की तारीख', 'Guide name':'गाइड का नाम',
    'Guide phone':'गाइड का फ़ोन', 'Assign guide':'गाइड नियुक्त करें', 'Guide roster':'गाइड सूची',
    'Trip ':'यात्रा ', 'Guide access and assignment':'गाइड प्रवेश और नियुक्ति',
    'Guide code':'गाइड कोड', 'Tourist code':'यात्री कोड', 'Copy':'कॉपी करें',
    'Add a scheduled stop':'निर्धारित पड़ाव जोड़ें', 'Meeting point':'मिलने की जगह',
    'Time':'समय', 'Review stop':'पड़ाव जाँचें', 'Group announcement':'समूह सूचना',
    'Send announcement':'सूचना भेजें', 'Current activity':'वर्तमान गतिविधि',
    'Next meeting':'अगली मुलाक़ात', 'Directions':'दिशा-निर्देश', 'Itinerary':'यात्रा कार्यक्रम',
    'Upcoming':'आगामी', 'Current':'वर्तमान', 'Active':'सक्रिय', 'Planning':'नियोजन',
    'Completed':'पूरा हुआ', 'Cancelled':'रद्द',
    'Log attendance':'उपस्थिति दर्ज करें', 'on time':'समय पर', 'late':'देर से', 'missed':'अनुपस्थित',
    'Group updates':'समूह की जानकारी', 'Group status':'समूह की स्थिति',
    'Trip feedback':'यात्रा पर प्रतिक्रिया', 'Was Wisper helpful on this trip?':'क्या Wisper इस यात्रा में उपयोगी रहा?',
    'Yes':'हाँ', 'No':'नहीं', 'Save comparison':'तुलना सहेजें',
    'Enable background notifications':'बैकग्राउंड सूचनाएँ चालू करें',
    'Background notifications enabled':'बैकग्राउंड सूचनाएँ चालू हैं',
    'Background notifications are not configured.':'बैकग्राउंड सूचनाएँ सेट नहीं हैं।',
    'Help':'मदद', 'Guide contact':'गाइड से संपर्क', 'Group status':'समूह की स्थिति',
    'Active trip':'सक्रिय यात्रा', 'Choose or enter guide':'गाइड चुनें या नाम लिखें',
    'Agency name':'एजेंसी का नाम', 'Your name':'आपका नाम', 'Phone for guide (optional)':'गाइड का फ़ोन (वैकल्पिक)',
    'Guide invitation code':'गाइड आमंत्रण कोड', 'Trip invitation code':'यात्रा आमंत्रण कोड',
    'Register':'पंजीकरण करें', 'Save your personal sign-in key':'अपनी निजी साइन-इन कुंजी सुरक्षित रखें',
    'Registration complete.':'पंजीकरण पूरा हुआ।', 'Group travel':'समूह यात्रा',
    'Offline · saved itinerary':'ऑफ़लाइन · सहेजा गया यात्रा कार्यक्रम',
    'Itinerary updated':'यात्रा कार्यक्रम अपडेट हुआ',
    'No travellers yet':'अभी कोई यात्री नहीं',
    'Download trip export':'यात्रा डेटा डाउनलोड करें',
    'Planning estimates (simulated) · 45-minute visit, 30-minute transit, visiting hours 08:00–18:00.':
        'योजना अनुमान · 45 मिनट का भ्रमण, 30 मिनट का सफ़र, समय 08:00–18:00।',
    'Enter your agency password or access code.':'एजेंसी पासवर्ड या प्रवेश कोड दर्ज करें।',
    'Enter your name to join this trip.':'इस यात्रा में शामिल होने के लिए अपना नाम दर्ज करें।',
    'Tap the microphone for each answer. Say your access code or say register. For a mixed-case key, say spell and use capital, dash, or underscore.':
        'हर उत्तर के लिए माइक्रोफ़ोन दबाएँ। अपना प्रवेश कोड बोलें या पंजीकरण कहें। बड़े अक्षर वाले कोड के लिए अक्षर, बड़ा, डैश या अंडरस्कोर बोलें।',
    'Tap the microphone and choose a role by saying agency, guide, or tourist.':
        'माइक्रोफ़ोन दबाकर एजेंसी, गाइड या यात्री कहें।',
    'Sample access':'उदाहरण प्रवेश', 'Planning settings':'योजना सेटिंग',
    'Day starts ':'दिन की शुरुआत ', 'Two-way translation':'दो-तरफ़ा अनुवाद',
    'Speak ':'बोलें ', 'End conversation':'बातचीत समाप्त करें',
    'Start conversation':'बातचीत शुरू करें', 'Translate into':'इस भाषा में अनुवाद',
    'Translate and listen':'अनुवाद करें और सुनें', 'Switch speakers':'वक्ता बदलें',
    'Offline phrasebook (simulated)':'ऑफ़लाइन वाक्य-पुस्तिका (सिम्युलेटेड)',
    'Call traveller':'यात्री को कॉल करें', 'View shared location':'साझा स्थान देखें',
    'Mark resolved':'समस्या हल चिह्नित करें', 'Your help request':'आपका सहायता अनुरोध',
    'Revoke location sharing':'स्थान साझा करना बंद करें', 'Open':'खुला'
};
const macShortcut = /Mac/.test(navigator.userAgentData?.platform || navigator.platform || '');
const shortcutLabel = macShortcut ? 'Control + Option + W' : 'Ctrl + Alt + W';
const button = (label, fn, props = {}) => h('button', { type: 'button', onClick: fn, ...props }, label);
const field = (name, label, type = 'text', required = true) => h('input', { key: name, name, type, placeholder: label, 'aria-label': label, required, maxLength: 500 }
);
const selectLanguage = (value, label, onChange) => h('label', null,
    label,
    ' ',
    h('select', { value, onChange: e => onChange(e.target.value) },
        ...Object.entries(languages).map(([k, v]) => h('option', { key: k, value: k }, v))
    )
);
function form(fields, label, submit) {
    return h('form', { onSubmit: e => { e.preventDefault(); submit(Object.fromEntries(new FormData(e.currentTarget))); } },
        ...fields,
        h('button', null, label)
    );
}
function stored(key, fallback) {
    try {
        return JSON.parse(sessionStorage.getItem(key)) ?? fallback;
    }
    catch {
        return fallback;
    }
}
// Small side-view bus used on the welcome road and as the route progress marker.
function busIcon(width = 56) {
    return h('svg', {viewBox:'0 0 64 34', width, height:width * 34 / 64, 'aria-hidden':'true', focusable:'false', className:'bus-icon'},
        h('rect', {x:2, y:3, width:58, height:24, rx:6, fill:'#A34F37'}),
        h('rect', {x:2, y:17, width:58, height:4, fill:'#F5ECD9', opacity:.85}),
        ...[8, 20, 32, 44].map(x => h('rect', {key:x, x, y:7, width:9, height:7, rx:1.5, fill:'#E4F1EB'})),
        h('rect', {x:54, y:7, width:5, height:10, rx:1.5, fill:'#E4F1EB'}),
        ...[15, 47].map(x => h('g', {key:x}, h('circle', {cx:x, cy:28, r:5, fill:'#172A22'}), h('circle', {cx:x, cy:28, r:2, fill:'#E8DCC0'}))));
}
// Decorative landscape behind the whole app. It never receives pointer or screen-reader focus.
function Scenery({ travelling }) {
    const tree = (x, y, s = 1) => h('g', {key:x + '/' + y, transform:`translate(${x} ${y}) scale(${s})`},
        h('rect', {x:-3, y:0, width:6, height:26, fill:'#52664D'}),
        h('circle', {cx:0, cy:-6, r:16, fill:'#5B875C'}), h('circle', {cx:-10, cy:2, r:11, fill:'#5B875C'}), h('circle', {cx:10, cy:2, r:11, fill:'#4E7A50'}));
    return h('div', {className:'scenery', 'aria-hidden':'true'},
        h('svg', {viewBox:'0 0 1440 900', preserveAspectRatio:'xMidYMax slice', focusable:'false'},
            h('defs', null,
                h('linearGradient', {id:'sky', x1:0, y1:0, x2:0, y2:1},
                    h('stop', {offset:'0', stopColor:'#E4F1EB'}), h('stop', {offset:'.62', stopColor:'#F5ECD9'}), h('stop', {offset:'1', stopColor:'#E8DCC0'})),
                h('radialGradient', {id:'sun'}, h('stop', {offset:'0', stopColor:'#F2C879'}), h('stop', {offset:'1', stopColor:'#F2C879', stopOpacity:0}))),
            h('rect', {width:1440, height:900, fill:'url(#sky)'}),
            h('circle', {cx:1130, cy:250, r:150, fill:'url(#sun)', opacity:.7}),
            h('circle', {cx:1130, cy:250, r:58, fill:'#EDBB6A', opacity:.55}),
            // Distant fort walls, domes and a minaret: generic Indian skyline, kept faint.
            h('g', {fill:'#788B61', opacity:.22},
                h('path', {d:'M120 560 v-60 h18 v-14 h14 v14 h20 v-14 h14 v14 h20 v-14 h14 v14 h18 v60 z'}),
                h('path', {d:'M300 560 v-70 h120 v70 z M310 490 a50 50 0 0 1 100 0 z'}),
                h('rect', {x:352, y:410, width:16, height:30}),
                h('path', {d:'M440 560 v-120 h16 v120 z M436 440 a12 12 0 0 1 24 0 z'}),
                h('path', {d:'M920 560 v-56 h170 v56 z M940 504 a26 26 0 0 1 52 0 z M1010 504 a40 40 0 0 1 80 0 z'})),
            h('path', {d:'M0 600 C180 520 360 540 520 580 S860 520 1040 560 S1320 600 1440 560 V900 H0 Z', fill:'#788B61', opacity:.28}),
            h('path', {d:'M0 660 C240 600 420 640 640 650 S1000 600 1200 640 S1380 660 1440 650 V900 H0 Z', fill:'#5B875C', opacity:.3}),
            h('path', {d:'M0 730 C260 690 520 720 760 720 S1180 690 1440 720 V900 H0 Z', fill:'#214433', opacity:.2}),
            tree(160, 650, .9), tree(214, 662, .7), tree(1260, 640, 1), tree(1320, 655, .75), tree(760, 690, .6),
            h('path', {d:'M0 800 H1440', stroke:'#E8DCC0', strokeWidth:34, opacity:.9}),
            h('path', {d:'M0 800 H1440', stroke:'#C8D3C5', strokeWidth:2, strokeDasharray:'22 18'}),
            travelling && h('g', {className:'scenery-bus'}, h('g', {transform:'translate(0 754) scale(1.4)'}, busIcon(64)))),
        h('div', {className:'scenery-wash'}));
}
const MAP_BUS = '<svg viewBox="0 0 64 34" width="40" height="22" aria-hidden="true"><rect x="2" y="3" width="58" height="24" rx="6" fill="#A34F37" stroke="#F5ECD9" stroke-width="2"/>' +
    '<rect x="8" y="7" width="9" height="7" rx="1.5" fill="#E4F1EB"/><rect x="20" y="7" width="9" height="7" rx="1.5" fill="#E4F1EB"/><rect x="32" y="7" width="9" height="7" rx="1.5" fill="#E4F1EB"/>' +
    '<rect x="44" y="7" width="9" height="7" rx="1.5" fill="#E4F1EB"/><circle cx="15" cy="28" r="5" fill="#172A22"/><circle cx="47" cy="28" r="5" fill="#172A22"/></svg>';
// Popups and tooltips get DOM text nodes, never HTML, because place names are user input.
function textBlock(lines) {
    const box = document.createElement('div');
    for(const [i, line] of lines.entries()) {
        const row = document.createElement(i ? 'div' : 'strong');
        row.textContent = line;
        box.append(row);
    }
    return box;
}
function MapView({ tiles, attribution, layers, focusKey }) {
    const element = useRef(null), map = useRef(null), group = useRef(null);
    useEffect(() => {
        if(!window.L || !element.current) return;
        map.current = L.map(element.current, {scrollWheelZoom:false}).setView([22.5, 79], 4);
        L.tileLayer(tiles, {attribution, maxZoom:18}).addTo(map.current);
        group.current = L.layerGroup().addTo(map.current);
        return () => { map.current.remove(); map.current = null; };
    }, []);
    const signature = JSON.stringify(layers);
    useEffect(() => {
        if(!map.current) return;
        group.current.clearLayers();
        const bounds = [];
        for(const layer of layers) {
            if(layer.type === 'route') {
                if(layer.done.length > 1) L.polyline(layer.done, {color:'#5B875C', weight:5, opacity:.95}).addTo(group.current);
                if(layer.ahead.length > 1) L.polyline(layer.ahead, {color:'#788B61', weight:4, opacity:.85, dashArray:'8 8'}).addTo(group.current);
                continue;
            }
            let marker;
            if(layer.type === 'bus')
                marker = L.marker(layer.point, {icon:L.divIcon({className:'map-bus', html:MAP_BUS, iconSize:[40, 22], iconAnchor:[20, 11]}), keyboard:false, zIndexOffset:1000});
            else if(layer.type === 'help')
                marker = L.circleMarker(layer.point, {radius:10, color:'#A34F37', weight:3, fillColor:'#B23A2B', fillOpacity:.85});
            else
                marker = L.circleMarker(layer.point, {radius:layer.state === 'now' ? 11 : 8, color:'#173C35', weight:2,
                    fillColor:{done:'#5B875C', now:'#C0892F', next:'#F5ECD9'}[layer.state], fillOpacity:1});
            marker.bindTooltip(textBlock([layer.label]));
            if(layer.lines) marker.bindPopup(textBlock(layer.lines));
            marker.addTo(group.current);
            bounds.push(layer.point);
        }
        if(bounds.length === 1) map.current.setView(bounds[0], 13);
        else if(bounds.length) map.current.fitBounds(bounds, {padding:[40, 40], maxZoom:14});
    }, [signature, focusKey]);
    return h('div', {ref:element, className:'map-canvas', role:'region', 'aria-label':'Map of trip stops and group position'});
}
async function api(path, token, body) {
    const headers = { Authorization: 'Bearer ' + token };
    const options = { headers };
    if(body) {
        headers['Content-Type'] = 'application/json';
        options.method = 'POST';
        options.body = JSON.stringify(body);
    }
    const response = await fetch('/api/' + path, options), result = await response.json();
    if(!response.ok) {
        const error = new Error(result.detail || 'Request failed');
        error.status = response.status;
        throw error;
    }
    return result;
}
function App() {
    const [account, setAccount] = useState(stored('account', null)), [role, setRole] = useState(account?.role || ''), [config, setConfig] = useState({}), demo = config.demo;
    const [trips, setTrips] = useState(stored('itineraries', [])), [code, setCode] = useState(''), [message, status] = useState(''), [cmd, setCmd] = useState('');
    const [lang, setLang] = useState(localStorage.lang || 'en'), [target, setTarget] = useState('hi'), [now, setNow] = useState(Date.now()), [listening, listen] = useState(false);
    const [dayStart, setDayStart] = useState('09:00');
    const [plan, setPlan] = useState(null), [offline, setOffline] = useState(false);
    const [conversation, setConversation] = useState(false), [banner, setBanner] = useState("");
    const idle = useRef(null), flushing = useRef(false), activeToken = useRef(account?.token);
    activeToken.current = account?.token;
    const [manual, setManual] = useState(false);
    const [activeTab, setActiveTab] = useState('calendar');
    const [calendarView, setCalendarView] = useState('month');
    const [calendarCursor, setCalendarCursor] = useState(new Date());
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [drawer, setDrawer] = useState(null), [agentPlan, setAgentPlan] = useState(null), [places, setPlaces] = useState({}), [mapFocus, setMapFocus] = useState(null);
    const recognition = useRef(null), receipts = useRef(new Set()), previousAlerts = useRef(null);
    const trip = trips.find(t => t.code === code) || trips[0], next = trip?.stops.find(s => s.kind === 'Meeting Point' && s.at * 1000 > now) || trip?.stops.find(s => s.at * 1000 > now), words = phrases[lang];
    const label = value => lang === 'hi' ? hindiLabels[value] || value : value;
    const dateLocale = lang === 'en' ? 'en-IN' : lang + '-IN';
    const date = n => new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(n * 1000));
    const time = n => new Intl.DateTimeFormat(dateLocale, { hour: '2-digit', minute: '2-digit' }).format(new Date(n * 1000));
    const dateOnly = value => value ? new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value + 'T12:00:00Z')) : '';
    const tripLabel = t => [t.name, t.destination, [dateOnly(t.start), dateOnly(t.end)].filter(Boolean).join(' – '), label(t.status)].filter(Boolean).join(' · ');
    const thread = account ? account.token + '/' + (trip?.code || '') : '';
    const activeThread = useRef(thread);
    activeThread.current = thread;
    const chats = useRef(stored('assistantChats', {}));
    const [, renderChat] = useState(0);
    const chatLog = useRef(null);
    const [handsFree, setHandsFree] = useState(false);
    const playback = useRef(null), autoListen = useRef(null), speechSequence = useRef(0);
    autoListen.current = () => {
        if(handsFree && account && !recognition.current && !voiceBusy.current) mic(voiceTask);
    };
    function stopPlayback() {
        speechSequence.current++;
        playback.current?.pause();
        playback.current = null;
        window.speechSynthesis?.cancel();
    }
    useEffect(() => {
        setHandsFree(false);
        stopPlayback();
    }, [thread]);
    const turns = chats.current[thread] || [];
    useEffect(() => {
        if(chatLog.current) chatLog.current.scrollTop = chatLog.current.scrollHeight;
    }, [turns]);
    function remember(role, text) {
        if(!thread || activeThread.current !== thread) return;
        chats.current[thread] = [...(chats.current[thread] || []), {role, text}].slice(-60);
        try { sessionStorage.setItem('assistantChats', JSON.stringify(chats.current)); } catch {}
        renderChat(count => count + 1);
    }
    async function speak(text, language = lang) {
        if(thread && activeThread.current !== thread) return;
        stopPlayback();
        const sequence = speechSequence.current;
        const finished = () => {
            if(thread && activeThread.current === thread && sequence === speechSequence.current)
                autoListen.current();
        };
        remember('assistant', text);
        status(text); if(config.tts && account) {
            try {
                const audio = await api('speech', account.token, { mode: 'speak', language, text });
                if(activeThread.current !== thread || sequence !== speechSequence.current) return;
                const player = new Audio('data:audio/wav;base64,' + audio);
                playback.current = player;
                player.onended = finished;
                await player.play();
                return;
            }
            catch { /* Try the device voice when hosted playback fails. */ }
        }
        if(activeThread.current !== thread || sequence !== speechSequence.current) return;
        if(window.speechSynthesis) {
            const u = new SpeechSynthesisUtterance(text);
            u.lang = language + '-IN';
            u.onend = finished;
            speechSynthesis.speak(u);
        }
    }
    function leave() { chats.current = {}; sessionStorage.removeItem('assistantChats'); if(account) api("logout", account.token, {}).catch(() => { }); clearTimeout(idle.current); setConversation(false); setBanner(''); sessionStorage.removeItem('pending'); recognition.current?.abort(); recognition.current = null; listen(false); setManual(false); window.speechSynthesis?.cancel(); sessionStorage.removeItem('account'); sessionStorage.removeItem('itineraries'); setAccount(null); setTrips([]); setCode(''); setRole(''); setPlan(null); setCmd(''); status(''); receipts.current.clear(); previousAlerts.current = null; }
    useEffect(
        () => { localStorage.removeItem('trips'); fetch('/api/config').then(r => r.json()).then(setConfig).catch(() => { }); navigator.serviceWorker?.register('/sw.js'); const tick = setInterval(() => setNow(Date.now()), 10000); return () => clearInterval(tick); },
        []
    );
    useEffect(() => { setActiveTab('calendar'); }, [role]);
    useEffect(() => {
        if(account && !window.SpeechRecognition)
            setManual(true);
    }, [account]);
    useEffect(() => { document.documentElement.lang = lang; }, [lang]);
    useEffect(
        () => {
            if(!account)
                return;
            let active = true, socket, retry, revision = 0;
            async function refresh() {
                const seq = ++revision;
                try {
                    const list = await api('trips', account.token);
                    if(!active || seq !== revision)
                        return;
                    setTrips(list);
                    setOffline(false);
                    sessionStorage.setItem(
                        'itineraries',
                        JSON.stringify(list.map(t => ({ ...t, help_requests: {}, my_help: null, reminders: [], pending_updates: [] })))
                    );
                }
                catch(e) {
                    if(active) {
                        if(e.status === 401) {
                            leave();
                            status(e.message);
                        }
                        else
                            setOffline(true);
                    }
                }
            }
            function connect() {
                socket = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/live'); socket.onopen = () => socket.send(account.token); socket.onmessage = refresh; socket.onclose = () => {
                    if(active)
                        retry = setTimeout(connect, 3000);
                };
            }
            refresh();
            // Serverless hosts (Vercel) have no WebSockets; skip it so the app
            // doesn't churn through failed reconnects. Data refreshes on each action.
            if(config.realtime !== false) connect();
            else { const poll = setInterval(refresh, 20000); return () => { active = false; clearInterval(poll); }; }
            return () => { active = false; clearTimeout(retry); socket?.close(); };
        },
        [account]
    );
    async function login(data) {
        if(!String(data.key || '').trim()) {
            status(label('Enter your agency password or access code.'));
            document.querySelector('input[name=key]')?.focus();
            return false;
        }
        if(role === 'tourist' && !String(data.name || '').trim()) {
            status(label('Enter your name to join this trip.'));
            document.querySelector('input[name=name]')?.focus();
            return false;
        }
        try {
            const resumeKey = 'wisper-member/' + String(data.key).trim().toUpperCase() + '/' + String(data.name).trim();
            const { token, resume } = await api(
                'session',
                '',
                { role, ...data, language: lang, resume: role === 'tourist' ? localStorage.getItem(resumeKey) : undefined }
            );
            if(resume)
                localStorage.setItem(resumeKey, resume);
            const session = { role, token };
            sessionStorage.setItem('account', JSON.stringify(session));
            setAccount(session);
            status('');
            return true;
        }
        catch(e) {
            status(e.message);
            return false;
        }
    }
    async function flush() {
        if(flushing.current || !account)
            return;
        flushing.current = true;
        try {
            for(const item of stored('pending', [])) {
                if(activeToken.current !== account.token)
                    break;
                try {
                    await api('action', account.token, item);
                }
                catch(e) {
                    if(!e.status || e.status >= 500)
                        break;
                    status(e.message);
                }
                sessionStorage.setItem(
                    'pending',
                    JSON.stringify(stored('pending', []).filter(x => x.requestId !== item.requestId))
                );
            }
        }
        finally {
            flushing.current = false;
        }
    }
    useEffect(
        () => {
            if(account) {
                flush();
                window.addEventListener('online', flush);
                const t = setInterval(flush, 15000);
                return () => { window.removeEventListener('online', flush); clearInterval(t); };
            }
        },
        [account]
    );
    async function act(op, value, extra = {}) {
        const body = { op, value, code: trip?.code, ...extra, requestId: crypto.randomUUID() };
        try {
            const updated = await api('action', account.token, body);
            if(activeToken.current !== account.token)
                return false;
            setTrips(old => old.some(t => t.code === updated.code) ? old.map(t => t.code === updated.code ? updated : t) : [...old, updated]);
            setCode(updated.code);
            const acknowledgements = {create_batch:'New batch trip created.', create:'Trip created.', assign:'Guide assigned.', status:'Trip status updated.', announce:'Announcement sent.', delay:'Schedule updated.', approve:'Itinerary saved.', feedback:'Feedback saved.', attendance:'Attendance saved.', coordination:'Comparison saved.', resolve:'Help request resolved.'};
            if(acknowledgements[op]) speak(acknowledgements[op]);
            return true;
        }
        catch(e) {
            if(!e.status && ['approve', 'delay', 'announce', 'feedback', 'language', 'attendance', 'revoke', 'help'].includes(op)) {
                if(body.location) {
                    status('Location was not sent. Please retry when connected.');
                    return false;
                }
                sessionStorage.setItem('pending', JSON.stringify([...stored('pending', []), body]));
                status('Saved on this device. Will send when connected.');
                return 'queued';
            }
            status(e.message);
            return false;
        }
    }
    function receipt(id) {
        if(receipts.current.has(id) || offline)
            return; receipts.current.add(id); act('receipt', id).then(ok => {
                if(!ok)
                    receipts.current.delete(id);
            });
    }
    useEffect(
        () => {
            if(role !== 'tourist' || !trip)
                return;
            const r = trip.reminders?.find(r => r.active && !r.delivered && !receipts.current.has(r.id));
            if(!r)
                return;
            const text = words[4] + ' ' + r.place + ' · ' + date(r.at) + ' ' + r.instructions;
            speak(text);
            setBanner(text);
            receipt(r.id);
        },
        [role, trip, lang, offline]
    );
    useEffect(
        () => {
            if(!banner)
                return; const timer = setTimeout(() => setBanner(''), 8000); return () => clearTimeout(timer);
        },
        [banner]
    );
    useEffect(
        () => {
            if(role !== 'tourist' || !trip)
                return;
            const idx = trip.pending_updates?.find(i => !receipts.current.has('Update ' + i));
            if(!idx || offline)
                return;
            let cancelled = false;
            const text = trip.update_texts?.[idx] || trip.alerts[idx - 1], local = trip.localized_updates?.[idx] || label(localizedAlert(text, lang));
            async function announce() {
                let result = local;
                if(lang !== 'en' && text === local) {
                    try {
                        result = await api('translate', account.token, { q: text, source: 'en', target: lang, announcement: idx });
                    }
                    catch {
                        result = text + ' (translation unavailable)';
                    }
                }
                if(!cancelled) {
                    speak(result);
                    setBanner(result);
                    receipt('Update ' + idx);
                }
            }
            announce();
            return () => { cancelled = true; };
        },
        [role, trip, lang, offline]
    );
    function changeLang(v) {
        setLang(v); localStorage.lang = v; if(role !== 'agency' && account)
            act('language', v);
    }
    async function mic(callback, source = lang) {
        if(recognition.current) {
            recognition.current.stop();
            return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if(config.stt && account) {
            const session = account.token, pending = {stop() {}, abort() {}};
            recognition.current = pending;
            listen(true);
            try {
                const recording = await recordSpeech(
                    account.token,
                    source,
                    text => {
                        setCmd(text); if(typeof callback === 'function')
                            callback(text);
                        else
                            status('Review your words below.');
                    },
                    error => { if(activeToken.current === session) { setManual(true); status(error); } },
                    () => {
                        if(recognition.current === recording) {
                            recognition.current = null;
                            listen(false);
                        }
                    }
                );
                if(recognition.current === pending && activeToken.current === session)
                    recognition.current = recording;
                else
                    recording.abort();
            }
            catch(e) {
                if(recognition.current === pending) {
                    recognition.current = null;
                    listen(false);
                    setManual(true);
                    status(e.message);
                }
            }
            return;
        }
        if(!SR) {
            setManual(true);
            status('Voice input unavailable. You can use the manual controls.');
            return;
        }
        const r = new SR;
        recognition.current = r;
        r.lang = source + '-IN';
        r.onresult = e => {
            if(recognition.current !== r) return;
            const item = e.results[0][0]; if(item.confidence > 0 && item.confidence < 0.45) {
                status(words[7]);
                return;
            } if(account) setCmd(item.transcript); if(typeof callback === 'function')
                callback(item.transcript);
            else
                status('Review your words below.');
        };
        r.onerror = e => {
            if(e.error === 'aborted' || recognition.current !== r) return;
            setManual(true);
            status('Could not capture speech (' + e.error + '). Try again or use manual controls.');
        };
        r.onend = () => {
            if(recognition.current === r) {
                recognition.current = null;
                listen(false);
            }
        };
        try {
            r.start();
            listen(true);
        }
        catch {
            recognition.current = null;
            listen(false);
            setManual(true);
            status(words[7]);
        }
    }
    async function translate(text = cmd, source = lang, to = target) {
        if(typeof text !== 'string')
            text = cmd;
        if(!text.trim())
            return status('Enter or speak a phrase.');
        try {
            speak(await api('translate', account.token, { q: text, source, target: to }), to);
        }
        catch(e) {
            const index = phrases[source].findIndex(p => normalizePhrase(p) === normalizePhrase(text));
            if(index >= 0) {
                speak(phrases[to][index], to);
                status(phrases[to][index] + ' · phrasebook (simulated)');
            }
            else
                status(e.message + ' · Choose a phrase from the offline phrasebook.');
        }
    }
    async function help() {
        if(!confirm('Send a private help request to your guide?'))
            return;
        await sendHelp(navigator.geolocation && confirm('Share your location only with your guide?'));
    }
    async function sendHelp(shareLocation = false, detail = 'Please help me rejoin the group.', shareAgency = false) {
        let location;
        if(shareLocation && navigator.geolocation) {
            try {
                const p = await new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(ok, fail, { timeout: 8000 }));
                location = [p.coords.latitude, p.coords.longitude];
            }
            catch { }
        }
        if(activeThread.current !== thread) return;
        const sent = await act('help', detail, { location, shareAgency });
        if(sent === 'queued') return speak('Your request is saved on this device for delivery when connected.');
        if(sent === true)
            await speak('Help request sent to your guide' + (shareAgency ? ' and agency' : '') + (location ? ' with your location.' : ' without device location.'));
    }
    function conversationTurn(source, to) {
        const renew = () => { clearTimeout(idle.current); idle.current = setTimeout(() => { setConversation(false); act('conversation', 'end'); }, 300000); };
        renew();
        mic(text => { renew(); translate(text, source, to); }, source);
    }
    async function request(spoken) {
        const command = typeof spoken === "string" ? spoken : cmd;
        let intent = role === 'guide' ? (/\d+\s*(min|मिनट)/i.test(command) ? 'adjust_schedule' : 'plan_trip') : /help|lost|separated/i.test(command) ? 'request_help' : /meet|next|where/i.test(command) || normalizePhrase(command) === normalizePhrase(words[0]) ? 'ask_question' : 'unrecognized';
        let parsed;
        if(config.nlu && command.trim()) {
            try {
                parsed = await api('interpret', account.token, { text: command });
                intent = parsed.intent || 'unrecognized';
            }
            catch {
                status('Using local language rules.');
            }
        }
        if(command.trim())
            act('voice', command, { intent, language: lang });
        if(parsed?.intent === 'unknown')
            return speak(words[7]);
        if(parsed?.intent === 'translate')
            return translate(command);
        if(role === 'tourist' && parsed?.intent === 'request_help')
            return reviewVoiceHelp();
        if(role === 'tourist' && parsed?.intent === 'ask_question') {
            try {
                const answer = await api('trip-question', account.token, {q:command});
                let text = answer.available && answer.value ? (answer.field === 'time' ? date(answer.value) : answer.value) : 'That trip detail is unavailable.';
                if(lang !== 'en' && answer.field !== 'time') {
                    try { text = await api('translate', account.token, {q:text, source:'en', target:lang}); } catch {}
                }
                return speak(text);
            } catch {}

            return speak(next ? words[4] + ' ' + next.place + ' · ' + date(next.at) : words[8]);
        }
        if(role === 'guide' && parsed?.intent === 'adjust_schedule' && Number(parsed.minutes) > 0) {
            setPlan({ delay: String(parsed.minutes) });
            await speak('Delay upcoming stops by ' + parsed.minutes + ' minutes? Say approve change to continue.');
            return;
        }
        if(!command.trim())
            return status(words[7]);
        if(role === 'tourist') {
            if(normalizePhrase(command) === normalizePhrase(words[1]) || /help|separated|lost/i.test(command))
                return reviewVoiceHelp();
            if(normalizePhrase(command) === normalizePhrase(words[0]) || /meet|next|where|समय|कहाँ|kitne|kahan/i.test(command))
                return speak(next ? words[4] + ' ' + next.place + ' · ' + date(next.at) : words[8]);
            return speak(words[7]);
        }
        const delay = command.match(/(\d+)\s*(?:min|मिनट|मिनिट|ਮਿੰਟ|நிமிட|నిమిష|ನಿಮಿಷ|মিনিট)/i);
        if(delay) {
            setPlan({ delay: delay[1] });
            return;
        }
        const source = Array.isArray(parsed?.stops) && parsed.stops.length ? parsed.stops.join(', ') : command;
        const items = draftItinerary(source, trip, dayStart);
        try {
            const conditions = await api('conditions', account.token, { points: items.map(s => s.place), destination: trip.destination });
            let shift = 0;
            conditions.routes.forEach((route, i) => { shift += (route.minutes - 30) * 60; items[i + 1].at += shift; items[i + 1].instructions = route.minutes + ' min transit · ' + route.label; });
            conditions.instructions?.forEach((line,i) => { items[i].instructions = [line,items[i].instructions].filter(Boolean).join(' · '); });
            status('Weather · ' + conditions.weather);
        }
        catch {
            status('Travel time and weather (simulated)');
        }
        if(items.length) {
            setPlan({ items });
            await speak('Proposed stops: ' + items.map(s => s.place).join(', ') + '. Say approve change to save.');
        }
        else
            status(words[7]);
    }
    async function approve() {
        if(plan.destination) {
            const dates = plan.items.map(item => localDateTime(item.at).slice(0,10)).sort();
            if(await act('batch_proposal', plan.destination, {items:plan.items,start:dates[0],end:dates[dates.length-1]}) === true) {
                setPlan(null);
                await speak('Your approved batch plan is ready for the agency to create the trip.');
            }
            return;
        }
        const result = await act(plan.delay ? 'delay' : 'approve', plan.delay || 'Approve itinerary', { items: plan.items }); if(result) {
            setPlan(null);
            setCmd('');
            if(result === true)
                status('Itinerary updated for your group.');
        }
    }
    const current = trip?.stops.find(s => s.status === 'Current');
    const [registrationKey, setRegistrationKey] = useState('');
    const voiceDraft = useRef(null), voiceBusy = useRef(false);
    useEffect(() => { voiceDraft.current = null; setPlan(null); setAgentPlan(null); }, [account?.token, trip?.code]);
    useEffect(() => { setDrawer(null); setMapFocus(null); setPlaces({}); }, [account?.token]);
    // Look up stop coordinates for the map. The server geocodes a few new places
    // per request, so keep asking while it reports more are pending.
    const mapSignature = trips.map(t => t.code + ':' + t.stops.map(s => s.id).join(',')).join('|');
    useEffect(() => {
        if(activeTab !== 'map' || !account) return;
        let cancelled = false, timer;
        const wanted = (role === 'agency' ? trips : trip ? [trip] : []).filter(t => t.status !== 'Cancelled' && (t.stops.length || t.destination));
        async function load(attempt) {
            let pending = false;
            for(const t of wanted) {
                try {
                    const result = await api('geocode', account.token, {code:t.code});
                    if(cancelled) return;
                    setPlaces(old => ({...old, [t.code]:result}));
                    pending = pending || result.pending;
                } catch { /* The status list still works without coordinates. */ }
            }
            if(pending && attempt < 8 && !cancelled) timer = setTimeout(() => load(attempt + 1), 1500);
        }
        load(0);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [activeTab, account?.token, mapSignature, trip?.code]);
    function reviewVoiceHelp() {
        voiceDraft.current = {confirm: () => sendHelp()};
        return speak('Send a private help request without your location? Activate Wisper and say confirm or cancel.');
    }
    function reviewAssistance(detail) {
        voiceDraft.current = {assistance:detail, confirm:() => sendHelp(false, detail, true)};
        return speak('Send your message and trip contact details to your guide and agency? Say confirm, confirm with location, or cancel.');
    }
    async function voiceTask(text) {
        text = text.trim();
        if(!text || voiceBusy.current || activeThread.current !== thread) return;
        // Calls: answer, hang up, start, or pass speech through with translation.
        if(ringingCall && /^(answer|pick up|accept|haan|हाँ|हां)( the)?( call)?[.! ]*$/iu.test(text)) return answerCall(ringingCall);
        const callNow = liveCall || ringingCall || outgoingCall;
        if(callNow && /^(decline|reject|hang up|end( the)? call|disconnect|cut the call)[.! ]*$/i.test(text)) return endCall(callNow);
        if(liveCall && !/^(stop listening|end hands.free chat)[.! ]*$/i.test(text)) return sendCallTurn(liveCall, text);
        const dial = text.match(/^(?:please )?call (?:my |the )?(.+?)[.! ]*$/i);
        if(dial && role === 'tourist' && /guide/i.test(dial[1])) return startCall('guide');
        if(dial && role === 'guide' && (trip?.travellers || []).some(p => p.name.toLowerCase().includes(dial[1].toLowerCase().replace(/^traveller /, ''))))
            return startCall(dial[1]);
        remember('user', text);
        const session = account.token, selected = trip?.code;
        const valid = () => activeToken.current === session && document.querySelector('[data-assistant-trip]')?.dataset.assistantTrip === (selected || '');
        const navigation = text.toLowerCase().replace(/[.!?]+$/, '').replace(/^(?:please )?(?:open|show(?: me)?|go to|switch to) (?:the |my )?/, '').replace(/ (?:tab|section|page|screen)$/, '');
        const tab = findSection(navigation);
        const view = navigation.match(/^(month|week|day)(?: view)?$/);
        const dateCommand = navigation.match(/^(?:calendar (?:on |for )?)?(today|tomorrow|yesterday|\d{4}-\d{2}-\d{2})$/);
        const step = navigation.match(/^(next|previous|last) (day|week|month)$/);
        if(tab || view || dateCommand || step) {
            voiceDraft.current = null;
            setActiveTab(tab ? tab[0] : 'calendar');
            if(view) setCalendarView(view[1]);
            if(step) {
                setCalendarView(step[2]);
                setCalendarCursor(shiftDate(calendarCursor, step[2], step[1] === 'next' ? 1 : -1));
            }
            if(dateCommand) {
                const value = dateCommand[1];
                const day = value.includes('-') ? new Date(value+'T12:00:00') : new Date();
                if(isNaN(day)) return speak('Which date should I show?');
                day.setDate(day.getDate() + (value==='tomorrow' ? 1 : value==='yesterday' ? -1 : 0));
                setCalendarCursor(day);
            }
            return speak(tab ? tab[1] : 'Showing '+navigation);
        }
        const prior = voiceDraft.current;
        if(prior?.assistance && /^(confirm with location|with location|share location)[.! ]*$/i.test(text)) {
            voiceDraft.current = null;
            return sendHelp(true, prior.assistance, true);
        }
        if(!prior?.confirm && plan && role === 'guide' && /^(confirm|approve|approve change|approve plan)[.! ]*$/i.test(text)) return approve();
        if(prior?.confirm && /^(yes|confirm|do it|okay|हाँ|हां|ਹਾਂ|ಹೌದು|हो|ஆம்|అవును|হ্যাঁ)[.! ]*$/iu.test(text.trim())) {
            voiceDraft.current = null;
            if(valid()) await prior.confirm();
            return;
        }
        if(/^(end hands.free chat|stop listening|end chat)[.! ]*$/i.test(text)) {
            setHandsFree(false);
            voiceDraft.current = null;
            return speak('Hands-free chat ended.');
        }
        if(/^(cancel|stop|no|रद्द|नहीं|ਰੱਦ|ਨਹੀਂ|ರದ್ದು|ಬೇಡ|வேண்டாம்|వద్దు|না|नको)[.! ]*$/iu.test(text.trim())) {
            voiceDraft.current = null;
            setPlan(null);
            setAgentPlan(null);
            return speak('Cancelled.');
        }
        if(/^(switch dashboard|switch role|sign out|log out)[.! ]*$/i.test(text)) {
            voiceDraft.current = {confirm: () => { if(valid()) leave(); }};
            return speak('Sign out and choose another dashboard? Say confirm or cancel.');
        }
        if(role === 'tourist' && /^(share my location with (my|the) guide|send help with my location)[.! ]*$/i.test(text)) {
            voiceDraft.current = {confirm: () => { if(valid()) return sendHelp(true); }};
            return speak('Share your device location with your guide in a private help request? Say confirm or cancel.');
        }
        if(role === 'tourist' && /medical (help|assistance)|not feel(?:ing)? (?:good|well)|feel(?:ing)? (?:sick|unwell)/i.test(text))
            return reviewAssistance(text);
        if(voiceBusy.current) return;
        voiceBusy.current = true;
        voiceDraft.current = null;
        try {
            const entries = [];
            for(const f of document.querySelectorAll('form:not([data-voice-ignore])')) {
                const inputs = [...f.querySelectorAll('input[name]')];
                const label = f.querySelector('button')?.textContent;
                if(label && inputs.length) entries.push({label, inputs, f});
            }
            for(const b of document.querySelectorAll('button')) {
                if(b.closest('form') || b.closest('header') || b.dataset.voiceIgnore !== undefined || b.disabled) continue;
                const label = b.textContent.trim();
                if(b.closest('.sidebar, .notif-panel, .calendar-grid, .week-grid, .day-timeline')) continue;
                if(!label || ['Speak','Stop','Review request','Copy'].includes(label)) continue;
                const context = b.closest('article')?.querySelector('b, h2, small')?.textContent;
                entries.push({label:context ? label + ' · ' + context : label, b});
            }
            for(const select of document.querySelectorAll('select')) {
                const stop = select.closest('fieldset')?.querySelector('legend')?.textContent;
                const label = select.getAttribute('aria-label') || select.closest('label')?.firstChild?.textContent || 'Choose option';
                entries.push({label:stop ? stop + ' ' + label : label, select});
            }
            for(const input of document.querySelectorAll('.draft input, input[type="time"]')) {
                const stop = input.closest('fieldset')?.querySelector('legend')?.textContent || '';
                const label = stop + ' ' + (input.closest('label')?.firstChild?.textContent || 'Time');
                entries.push({label:label.trim(), edit:input});
            }
            const choices = entries.slice(0,140).map((e,i) => ({id:String(i), label:e.label,
                fields:e.select ? [{name:'value',type:'text',required:true}] : e.edit ? [{name:'value',type:e.edit.type,required:true}] : e.inputs?.map(v => ({name:v.name, required:v.required, type:v.type})),
                options:e.select ? [...e.select.options].map(o => o.textContent) : undefined}));
            for(const [id,title] of sidebarItems) choices.push({id:'tab:'+id, label:'Open the ' + title + ' section'});
            if(trip && role !== 'agency') choices.push({id:'travel',label:'Plan itinerary, delay, translate or ask trip question'});
            if(!config.assistant && trip && role !== 'agency') return await request(text);
            const r = await api('assistant', session, {text, choices, code:selected, history:turns.slice(-12).map(t => ({...t,text:t.text.slice(0,2000)})), timezone:Intl.DateTimeFormat().resolvedOptions().timeZone, language:lang, today:localDateTime(Date.now()/1000).slice(0,10), draft:prior?.data, tabs:sidebarItems.map(([id]) => id)});
            if(!valid()) return;
            if(r.operations?.length) {
                // Agent mode: show the proposed steps and wait for confirmation,
                // except plain navigation, which changes nothing.
                const immediate = new Set(['open', 'call', 'answer_call', 'end_call', 'set_language']);
                if(r.operations.every(step => immediate.has(step.op))) {
                    for(const step of r.operations) await runImmediate(step);
                    return speak(r.reply || 'Done.');
                }
                let steps;
                try { steps = prepareOperations(r.operations); }
                catch(e) { return speak(e.message); }
                const proposal = {steps, thread};
                setAgentPlan(proposal);
                voiceDraft.current = {confirm: () => runAgentPlan(proposal)};
                return speak((r.reply ? r.reply.trim() + ' ' : '') + 'Say confirm or press Confirm to carry out ' +
                    (steps.length === 1 ? 'this step.' : 'these ' + steps.length + ' steps.'));
            }
            if(r.action === 'calendar') {
                const values = Object.fromEntries(r.values.map(v => [v.field,v.value]));
                if(values.date) {
                    const day = new Date(values.date+'T12:00:00');
                    if(isNaN(day) || localDateTime(day.getTime()/1000).slice(0,10)!==values.date)
                        return speak('Which calendar date should I open?');
                    setCalendarCursor(day);
                }
                if(['day','week','month'].includes(values.view)) setCalendarView(values.view);
                setActiveTab('calendar');
                return speak(r.reply);
            }
            if(r.action.startsWith('tab:')) {
                const section = sidebarItems.find(([id]) => 'tab:' + id === r.action);
                if(section) {
                    setActiveTab(section[0]);
                    return speak(r.reply || section[1]);
                }
            }
            if(r.action === 'assistance' && role === 'tourist') return await reviewAssistance(text);
            if(['itinerary','batch'].includes(r.action) && role === 'guide' && trip) {
                const batch = r.action === 'batch';
                const destination = batch && r.values.find(v => v.field === 'destination')?.value.trim();
                if(batch && !destination) return await speak('Where is the new batch going?');
                const items = r.values.filter(v => v.field !== 'destination').map(({field, value}) => ({
                    place:value.trim(), at:new Date(field).getTime()/1000, minutes:45,
                    kind:'Sightseeing', instructions:'', local:field
                }));
                if(!items.length || items.some(item => !item.place || !Number.isFinite(item.at) ||
                    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(item.local) ||
                    localDateTime(item.at) !== item.local ||
                    (!batch && trip.start && item.local.slice(0,10) < trip.start) ||
                    (!batch && trip.end && item.local.slice(0,10) > trip.end)))
                    return await speak(batch ? 'Which date should I use for the new batch?' : 'Which date during the assigned trip should I plan for?');
                items.sort((a,b) => a.at-b.at);
                setPlan({items, destination});
                return await speak('Proposed for ' + (destination ? 'a new batch in ' + destination : trip.name) + '. ' + items.map(i => i.place + ', ' + date(i.at)).join('. ') + '. Say approve or cancel.');
            }
            if(r.action === 'travel' && trip && role !== 'agency') {
                voiceDraft.current = null;
                return await request(text);
            }
            const entry = choices.some(choice => choice.id === r.action) ? entries[Number(r.action)] : null;
            if(!entry) return speak(r.reply || 'Please say that again.');
            const supplied = Object.fromEntries(r.values.filter(v => v && typeof v.field === 'string' && typeof v.value === 'string').map(v => [v.field,v.value]));
            const values = {...(prior?.data?.action === entry.label ? prior.data.values : {}), ...supplied};
            const data = {action:entry.label, values};
            let run;
            if(entry.f) {
                const draft = entry.f.cloneNode(true);
                const copyValues = form => {
                    for(const input of form.querySelectorAll('input[name]')) {
                        if(Object.hasOwn(values, input.name)) input.value = values[input.name];
                        else input.value = entry.inputs.find(field => field.name === input.name).value;
                    }
                };
                copyValues(draft);
                if(!draft.checkValidity()) {
                    voiceDraft.current = {data};
                    return speak(r.reply || 'What is the missing detail?');
                }
                run = () => { copyValues(entry.f); entry.f.requestSubmit(); };
            } else if(entry.edit) {
                if(!values.value) return speak('What value should I use?');
                run = () => {
                    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(entry.edit,values.value);
                    entry.edit.dispatchEvent(new Event('input',{bubbles:true}));
                };
            } else if(entry.select) {
                const option = [...entry.select.options].find(o => Object.values(values).includes(o.textContent));
                if(!option) return speak('Which option would you like?');
                run = () => { entry.select.value = option.value; entry.select.dispatchEvent(new Event('change',{bubbles:true})); };
            } else run = entry.b.classList.contains('help') ? () => sendHelp() : () => entry.b.click();
            const summary = entry.label + ' ' + (entry.inputs ? entry.inputs.map(x => x.name + ' ' + (values[x.name] ?? x.value)) : Object.values(values)).join(', ');
            voiceDraft.current = {data, confirm: () => { const control = entry.f || entry.edit || entry.select || entry.b;
                if(valid() && control.isConnected && !control.disabled) {
                    const section = control.closest('[data-section]');
                    if(section) setActiveTab(section.dataset.section);
                    run();
                } }};
            await speak(summary + '. Tap the assistant and say confirm or cancel.');
        } catch(e) {
            if(valid()) {
                setManual(true);
                if(!config.assistant && trip && role !== 'agency') await request(text);
                else await speak(e.message);
            }
        }
        finally { voiceBusy.current = false; }
    }
    function openScreen(step) {
        if(step.code && trips.some(t => t.code === step.code)) setCode(step.code);
        setActiveTab(sidebarItems.find(([id]) => id === step.tab)?.[0] || 'calendar');
        if(['day', 'week', 'month'].includes(step.view)) setCalendarView(step.view);
        if(/^\d{4}-\d{2}-\d{2}$/.test(step.date || '')) setCalendarCursor(new Date(step.date + 'T12:00:00'));
    }
    async function runImmediate(step) {
        if(step.op === 'open') return openScreen(step);
        if(step.op === 'set_language' && languages[step.language]) return changeLang(step.language);
        if(step.op === 'call') {
            const name = role === 'tourist' ? 'guide' : step.name;
            if(!name) return speak('Who should I call?');
            return startCall(name);
        }
        const current = liveCall || ringingCall || outgoingCall;
        if(!current) return speak('There is no call right now.');
        return step.op === 'answer_call' ? answerCall(current) : endCall(current);
    }
    function openTrip(tripCode, tab = 'overview') {
        setCode(tripCode);
        setSelectedEvent(null);
        setDrawer({code:tripCode, tab});
    }
    function prepareOperations(steps) {
        return steps.map(step => {
            const items = (step.stops || []).map(stop => {
                const at = new Date(stop.at).getTime() / 1000;
                if(!Number.isFinite(at) || localDateTime(at) !== stop.at)
                    throw new Error('I could not read the time for ' + stop.place + '. Please say it again.');
                return {place:stop.place, at, minutes:stop.minutes || 45, kind:stop.kind || 'Sightseeing', instructions:stop.instructions || ''};
            }).sort((a, b) => a.at - b.at);
            if(step.op === 'create_trip' && (!step.destination || !step.start || !step.end))
                throw new Error('Which destination and dates should the new trip have?');
            if(step.op === 'add_stops' && !items.length) throw new Error('Which stops should I add?');
            if(step.op === 'request_changes' && !step.text) throw new Error('What should the guide change?');
            if(step.op === 'resolve_alert' && !step.name) throw new Error('Whose help request should I resolve?');
            return {...step, items};
        });
    }
    function describeStep(step) {
        const target = trips.find(t => t.code === step.code)?.name;
        const names = step.items.slice(0, 4).map(item => item.place).join(', ') + (step.items.length > 4 ? '…' : '');
        switch(step.op) {
            case 'create_trip': return 'Create “' + (step.name || step.destination) + '” in ' + step.destination + ', ' +
                dateOnly(step.start) + ' – ' + dateOnly(step.end) + (step.guide ? ', guide ' + step.guide : '') +
                (step.items.length ? ', with ' + step.items.length + ' stops: ' + names : '');
            case 'add_stops': return 'Add ' + step.items.length + ' stop' + (step.items.length === 1 ? '' : 's') + (target ? ' to ' + target : '') + ': ' + names;
            case 'rename_trip': return 'Rename ' + (target ? '“' + target + '”' : 'the trip') + ' to “' + step.name + '”';
            case 'set_status': return 'Mark ' + (target || 'the trip') + ' as ' + step.status;
            case 'assign_guide': return 'Assign guide ' + step.guide + (step.contact ? ' (' + step.contact + ')' : '');
            case 'delay': return 'Delay all upcoming stops by ' + step.minutes + ' minutes';
            case 'announce': return 'Announce to the group: “' + step.text + '”';
            case 'submit_plan': return 'Submit the plan' + (target ? ' for ' + target : '') + ' to the agency for approval' + (step.text ? ': “' + step.text + '”' : '');
            case 'approve_plan': return 'Approve the plan' + (target ? ' for ' + target : '') + ' and issue the tourist joining code';
            case 'request_changes': return 'Ask the guide' + (target ? ' of ' + target : '') + ' to change: “' + step.text + '”';
            case 'raise_alert': return 'Send a help alert to your guide and agency: “' + (step.text || 'I need help') + '”';
            case 'resolve_alert': return 'Mark the help request from ' + step.name + ' resolved';
            case 'call': return 'Call ' + (step.name || 'the guide');
            case 'answer_call': return 'Answer the call';
            case 'end_call': return 'End the call';
            case 'set_language': return 'Switch language to ' + (languages[step.language] || step.language);
            case 'open': return 'Open ' + (sidebarItems.find(([id]) => id === step.tab)?.[1] || 'Calendar') + (step.date ? ' on ' + dateOnly(step.date) : '');
        }
        return step.op;
    }
    async function runAgentPlan(proposal) {
        if(!account || proposal.thread !== activeThread.current) return;
        setAgentPlan(null);
        const session = account.token;
        let tripCode = trip?.code, done = 0, created = null, navigated = false;
        try {
            for(const step of proposal.steps) {
                if(step.code && trips.some(t => t.code === step.code)) tripCode = step.code;
                if(step.op === 'open') { openScreen({...step, code:tripCode}); navigated = true; done++; continue; }
                if(['call', 'answer_call', 'end_call', 'set_language'].includes(step.op)) { await runImmediate(step); done++; continue; }
                if(step.op === 'raise_alert') {
                    if(await act('help', step.text || 'I need help', {shareAgency:true}) === false) throw new Error('The alert was not sent');
                    done++;
                    continue;
                }
                if(step.op === 'resolve_alert') {
                    const owner = trips.find(t => t.code === tripCode);
                    const match = Object.entries(owner?.help_requests || {}).find(([, r]) => r.status === 'Open' && r.name.toLowerCase().includes(step.name.toLowerCase()));
                    if(!match) throw new Error('No open help request from ' + step.name);
                    step.uid = match[0];
                }
                const body = {
                    create_trip: {op:'create', value:step.name || step.destination, destination:step.destination, start:step.start, end:step.end,
                        guide:step.guide || '', contact:step.contact || '', items:step.items.length ? step.items : undefined},
                    add_stops: {op:role === 'agency' ? 'plan' : 'approve', value:'Itinerary from the Wisper assistant', items:step.items},
                    rename_trip: {op:'rename', value:step.name || ''},
                    set_status: {op:'status', value:step.status || ''},
                    assign_guide: {op:'assign', value:step.guide || '', contact:step.contact || ''},
                    delay: {op:'delay', value:String(step.minutes || '')},
                    announce: {op:'announce', value:step.text || ''},
                    submit_plan: {op:'submit_plan', value:step.text || 'submit'},
                    approve_plan: {op:'approve_plan', value:'approve'},
                    request_changes: {op:'request_changes', value:step.text || ''},
                    resolve_alert: {op:'resolve', value:step.uid || ''}
                }[step.op];
                const updated = await api('action', session, {...body, code:tripCode, requestId:crypto.randomUUID()});
                if(activeToken.current !== session) return;
                setTrips(old => old.some(t => t.code === updated.code) ? old.map(t => t.code === updated.code ? updated : t) : [...old, updated]);
                tripCode = updated.code;
                if(step.op === 'create_trip') created = updated;
                done++;
            }
        } catch(e) {
            if(tripCode) setCode(tripCode);
            return speak((done ? 'Finished ' + done + ' of ' + proposal.steps.length + ' steps. ' : '') + 'Stopped: ' + e.message);
        }
        if(tripCode) setCode(tripCode);
        if(created && !navigated) {
            setActiveTab('calendar');
            setCalendarView('week');
            if(created.start) setCalendarCursor(new Date(created.start + 'T12:00:00'));
            setDrawer({code:created.code, tab:'overview'});
        }
        speak(created ? 'Done. “' + created.name + '” is ready. Its tourist joining code is ' + created.code + '.'
            : 'Done. ' + done + ' step' + (done === 1 ? '' : 's') + ' completed.');
    }
    const accessTurn = useRef(null);
    useEffect(() => { accessTurn.current = null; }, [account?.token]);
    function beginAccess(id, register = false) {
        setRole(id);
        setRegistrationKey('');
        const step = register && id === 'agency' ? 'name' : 'key';
        accessTurn.current = {role:id, register, step, data:{}};
        speak(step === 'name' ? 'Say your agency name.' :
            'Say your ' + (id === 'agency' ? 'agency password' : 'joining code') + ', or say register.');
    }
    async function accessSpeech(raw) {
        const text = raw.trim().replace(/[.!?]$/, '');
        const command = text.toLowerCase();
        if(!role || /^(switch to|sign in as|log in as|register as) /.test(command)) {
            const id = /agency|agent|एजेंसी|ਏਜੰਸੀ|ಏಜೆನ್ಸಿ/.test(command) ? 'agency' : /guide|गाइड|ਗਾਈਡ|ಗೈಡ್/.test(command) ? 'guide' :
                /tourist|travell?er|यात्री|पर्यटक|ਯਾਤਰੀ|ಪ್ರವಾಸಿ/.test(command) ? 'tourist' : '';
            if(id) beginAccess(id, /register|sign up/.test(command));
            else speak('Say travel agency, guide, or tourist.');
            return;
        }
        if(/^(register|sign up|create account)$/.test(command)) return beginAccess(role,true);
        if(/^(cancel|start over)$/.test(command)) return beginAccess(role);
        const turn = accessTurn.current || {role, register:false, step:'key', data:{}};
        accessTurn.current = turn;
        if(turn.step === 'continue' && /^(continue|open dashboard|sign in)$/.test(command)) {
            if(await login({key:turn.data.key})) speak('Dashboard open.');
            return;
        }
        if(turn.step === 'key') {
            let key = text.replace(/^(?:my (?:code|password) is|code is|password is)\s+/i,'');
            if(/^spell /i.test(key)) {
                key = key.slice(6).split(/\s+/).map((v,i,a) => {
                    if(/^(capital|uppercase|lowercase)$/i.test(v)) return '';
                    if(/^(dash|hyphen)$/i.test(v)) return '-';
                    if(/^underscore$/i.test(v)) return '_';
                    return /^(capital|uppercase)$/i.test(a[i-1]) ? v.toUpperCase() : v.toLowerCase();
                }).join('');
            } else if(role === 'guide' && /^guide[ -]+jaipur$/i.test(key)) key='GUIDE-JAIPUR';
            else if(role === 'agency' && /^demo$/i.test(key)) key='demo';
            turn.data.key = key;
            if(turn.register || (role === 'tourist' && !key.startsWith('WSP-'))) {
                turn.step = 'name';
                return speak('Say your name.');
            }
        } else if(turn.step === 'name') {
            turn.data.name = text.replace(/^(?:my name is|my agency is|agency name is)\s+/i,'');
        } else if(turn.step === 'confirm') {
            if(!/^(yes|confirm|register)$/.test(command)) return speak('Say yes to register or cancel to start again.');
            try {
                const result = await api('register','',{role, ...turn.data, language:lang});
                setRegistrationKey(result.key);
                document.querySelector('details[data-registration]').open = true;
                turn.data = {key:result.key};
                turn.step = 'continue';
                return speak('Registered. Save the personal key shown. Say continue to open your dashboard.');
            } catch(e) { beginAccess(role,true); return speak(e.message + '. Please try again.'); }
        }
        if(turn.register) {
            turn.step = 'confirm';
            return speak('Register ' + turn.data.name + ' as ' + roles[role][0] + '? Say yes or cancel.');
        }
        if(await login(turn.data)) speak('Dashboard open.');
        else { accessTurn.current = null; speak('Sign-in failed. Say your access code again.'); }
    }
    function wake() {
        if(voiceBusy.current) return;
        stopPlayback();
        if(account) {
            mic(voiceTask);
        } else {
            mic(accessSpeech);
        }
    }
    useEffect(() => {
        function shortcut(e) {
            if(e.key === 'Escape' && drawer) {
                setDrawer(null);
                return;
            }
            if(!e.defaultPrevented && !e.isComposing && !e.repeat && e.ctrlKey && e.altKey &&
                !e.metaKey && !e.shiftKey && !e.getModifierState('AltGraph') && e.code === 'KeyW') {
                e.preventDefault();
                wake();
            }
        }
        window.addEventListener('keydown', shortcut);
        return () => window.removeEventListener('keydown', shortcut);
    });
    const sidebarItems = role === 'agency'
        ? [['calendar','Calendar'],['map','Live map'],['trips','Trips & creation'],['guides','Guides & roster'],['alerts','Group & help alerts'],['metrics','Metrics & analytics']]
        : role === 'guide'
        ? [['calendar','Calendar'],['map','Live map'],['itinerary','Itinerary & planning'],['announcements','Announcements & alerts'],['alerts','Group & help inbox'],['call','Live call'],['translation','Two-way translation'],['metrics','Feedback & metrics']]
        : role === 'tourist'
        ? [['calendar','Calendar'],['map','Live map'],['itinerary','Itinerary & next stop'],['call','Live call'],['translation','Two-way translation'],['updates','Updates & reminders'],['help','Help & feedback']]
        : [];
    function findSection(spoken) {
        const words = spoken.split(/\s+/);
        return sidebarItems.find(([id, title]) => {
            const name = title.toLowerCase();
            return spoken === id || spoken === name ||
                name.split(/\s*&\s*/).includes(spoken) ||
                (words.length === 1 && !['next', 'stop', 'group', 'two-way'].includes(spoken) && name.split(/[\s&]+/).includes(spoken));
        });
    }
    function shiftDate(value, view, step) {
        const d = new Date(value);
        if(view === 'month') d.setMonth(d.getMonth() + step, 1);
        else d.setDate(d.getDate() + step * (view === 'week' ? 7 : 1));
        return d;
    }
    const todayKey = localDateTime(now / 1000).slice(0, 10);
    // Trips stay "Active" on the server; the calendar separates ongoing from not yet started.
    const tripPhase = t => t.status === 'Active' && t.start && t.start > todayKey ? 'Upcoming' : t.status;
    const phaseNames = {Active:'Ongoing', Upcoming:'Upcoming', Planning:'Planning / draft', Completed:'Completed', Cancelled:'Cancelled'};
    const activityKinds = ['Sightseeing', 'Meal', 'Shopping', 'Travel', 'Meeting Point', 'Free Time', 'Help Alert'];
    const kindClass = kind => 'kind-' + String(kind || 'Sightseeing').replace(/\s+/g, '-');
    function calendarEvents(scoped) {
        const events = [];
        for(const owner of scoped) {
            const phase = tripPhase(owner);
            const add = (item, status) => events.push({...item, owner, status, key:[owner.code, item.id, item.at, item.place].join('/')});
            for(const stop of owner.stops) {
                const status = ['Cancelled','Completed','Planning'].includes(phase) ? phase :
                    stop.end*1000 <= now ? 'Completed' : stop.at*1000 <= now ? 'Active' : 'Upcoming';
                add(stop, status);
            }
            for(const batch of owner.batch_proposals || []) {
                for(const stop of batch.items) add({...stop, place:batch.destination + ' · ' + stop.place, instructions:'Proposed new batch, awaiting agency'}, 'Planning');
            }
            for(const alert of Object.values(owner.help_requests || (owner.my_help ? [owner.my_help] : []))) {
                add({at:alert.opened, end:alert.opened + 900, place:'Help · ' + (alert.name || 'traveller') + ' · ' + alert.status,
                    kind:'Help Alert', instructions:alert.detail || ''}, alert.status === 'Open' ? 'Active' : 'Completed');
            }
        }
        return events.sort((a, b) => a.at - b.at);
    }
    function calendarNode() {
        const cursor = new Date(calendarCursor);
        const scoped = role === 'agency' ? trips : trip ? [trip] : [];
        const events = calendarEvents(scoped);
        const month = calendarView === 'month', week = calendarView === 'week';
        const start = new Date(cursor);
        if(month) start.setDate(1);
        if(month || week) start.setDate(start.getDate() - start.getDay());
        start.setHours(0,0,0,0);
        const length = month ? 42 : week ? 7 : 1;
        const finish = new Date(start);
        finish.setDate(finish.getDate() + length);
        const inWindow = events.filter(e => e.at*1000 < finish && e.end*1000 > start);
        // Show working hours, widened to include any early or late event in view.
        let firstHour = 7, lastHour = 21;
        for(const e of inWindow) {
            firstHour = Math.min(firstHour, new Date(Math.max(e.at*1000, start.getTime())).getHours());
            lastHour = Math.max(lastHour, new Date(Math.min(e.end*1000, finish.getTime() - 1)).getHours());
        }
        const hours = Array.from({length:lastHour - firstHour + 1}, (_, i) => firstHour + i);
        const selected = events.find(e => e.key === selectedEvent);
        const block = e => h('button', {type:'button', key:e.key, 'data-voice-ignore':'',
                className:'time-block status-' + e.status + ' ' + kindClass(e.kind) + (e.key === selectedEvent ? ' selected' : ''),
                title:[e.place, phaseNames[e.status], e.kind].join(' · '),
                onClick:() => setSelectedEvent(e.key === selectedEvent ? null : e.key)},
            h('strong', null, time(e.at) + (e.end > e.at ? ' – ' + time(e.end) + ' · ' + Math.round((e.end - e.at)/60) + ' min' : '')),
            h('span', {className:'block-place'}, e.place),
            h('small', null, [e.kind || 'Sightseeing', phaseNames[e.status], role === 'agency' ? e.owner.name : ''].filter(Boolean).join(' · ')));
        function dayCell(index) {
            const d = new Date(start);
            d.setDate(d.getDate() + index);
            const tomorrow = new Date(d);
            tomorrow.setDate(d.getDate() + 1);
            const dayKey = localDateTime(d.getTime()/1000).slice(0,10);
            const dayEvents = inWindow.filter(e => e.at*1000 < tomorrow && e.end*1000 > d);
            const tripsToday = scoped.filter(t => t.start && t.end && t.start <= dayKey && t.end >= dayKey);
            const visibleEvents = month ? dayEvents.slice(0, 3) : dayEvents;
            const classes = ['calendar-cell', dayKey === todayKey && 'today', month && d.getMonth() !== cursor.getMonth() && 'other-month'];
            return h('section', {key:index, className:classes.filter(Boolean).join(' '), 'aria-label':d.toDateString()},
                button(d.toLocaleDateString(dateLocale, month ? {day:'numeric'} : {weekday:'short', month:'short', day:'numeric'}),
                    () => { setCalendarCursor(d); setCalendarView('day'); }, {'data-voice-ignore':'', className:'day-num'}),
                ...tripsToday.map(t => h('button', {type:'button', key:t.code, className:'trip-block status-' + tripPhase(t), title:'Open details · ' + tripLabel(t),
                        'data-voice-ignore':'', onClick:() => openTrip(t.code)},
                    [t.name, role === 'agency' ? t.guide : '', phaseNames[tripPhase(t)]].filter(Boolean).join(' · '))),
                ...(month ? visibleEvents.map(block) : hours.map(hour => h('div', {key:hour, className:'hour-slot'},
                    h('small', {className:'hour-label'}, String(hour).padStart(2, '0') + ':00'),
                    ...dayEvents.filter(e => new Date(Math.max(e.at*1000, d.getTime())).getHours() === hour).map(block)))),
                month && dayEvents.length > 3 && button('+' + (dayEvents.length - 3) + ' more',
                    () => { setCalendarCursor(d); setCalendarView('day'); }, {'data-voice-ignore':'', className:'more-trips'}),
                !month && !week && !dayEvents.length && h('p', {className:'empty-day'}, 'No scheduled stops on this day.'));
        }
        const upcoming = events.filter(e => e.status === 'Upcoming' && e.kind !== 'Help Alert');
        const openHelp = events.filter(e => e.kind === 'Help Alert' && e.status === 'Active');
        const stats = role === 'tourist'
            ? [['Next meeting', next ? time(next.at) : '—', next ? next.place : words[8]],
               ['Upcoming stops', upcoming.length, 'Still ahead on this trip'],
               ['Completed stops', events.filter(e => e.status === 'Completed' && e.kind !== 'Help Alert').length, 'Already visited'],
               ['Your help request', trip?.my_help?.status || 'None', 'Say “I need help” to ask your guide']]
            : [['Ongoing trips', scoped.filter(t => tripPhase(t) === 'Active').length, 'Happening now'],
               ['Upcoming trips', scoped.filter(t => tripPhase(t) === 'Upcoming').length, upcoming.length + ' stops scheduled ahead'],
               ['Planning / drafts', scoped.filter(t => t.status === 'Planning').length + scoped.reduce((n, t) => n + (t.batch_proposals?.length || 0), 0), 'Trips and batch proposals'],
               ['Open help alerts', openHelp.length, openHelp.length ? 'Needs attention' : 'All clear']];
        const heading = month ? cursor.toLocaleDateString(dateLocale, {month:'long', year:'numeric'})
            : week ? start.toLocaleDateString(dateLocale, {day:'numeric', month:'short'}) + ' – ' + new Date(finish - 1).toLocaleDateString(dateLocale, {day:'numeric', month:'short', year:'numeric'})
            : cursor.toLocaleDateString(dateLocale, {weekday:'long', day:'numeric', month:'long', year:'numeric'});
        return h(React.Fragment, null,
            h('div', {className:'stats-row'}, ...stats.map(([name, value, hint]) => h('div', {key:name, className:'stat-card'},
                h('div', {className:'stat-value'}, String(value)), h('div', {className:'stat-label'}, name), h('small', null, hint)))),
            h('div', {className:'calendar-header'},
                h('h2', null, heading),
                h('div', {className:'calendar-nav'},
                    button('Previous', () => setCalendarCursor(shiftDate(cursor, calendarView, -1)), {'data-voice-ignore':''}),
                    button('Today', () => setCalendarCursor(new Date()), {'data-voice-ignore':'', className:'today-btn'}),
                    button('Next', () => setCalendarCursor(shiftDate(cursor, calendarView, 1)), {'data-voice-ignore':''})),
                h('input', {type:'date', 'aria-label':'Calendar date', value:localDateTime(cursor.getTime()/1000).slice(0,10),
                    onChange:e => { if(e.target.value) setCalendarCursor(new Date(e.target.value + 'T12:00:00')); }}),
                h('div', {className:'calendar-view-switch'}, ...['month','week','day'].map(v =>
                    button(v[0].toUpperCase() + v.slice(1), () => setCalendarView(v), {key:v, 'data-voice-ignore':'', className:v === calendarView ? 'active' : ''})))),
            h('details', {className:'calendar-legend', 'aria-label':'Calendar colour key'},
                h('summary', null, 'Colour key'),
                ...Object.entries(phaseNames).map(([id, name]) => h('span', {key:id}, h('i', {className:'dot status-' + id}), name)),
                h('span', {className:'legend-divider'}),
                ...activityKinds.map(kind => h('span', {key:kind}, h('i', {className:'swatch ' + kindClass(kind)}), kind))),
            h('div', {className:month ? 'calendar-grid' : week ? 'week-grid' : 'day-timeline'},
                month && ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(v => h('strong', {key:v, className:'day-header'}, v)),
                ...Array.from({length}, (_, i) => dayCell(i))),
            selected && h('article', {className:'event-detail status-' + selected.status},
                h('h3', null, selected.place),
                h('p', null, date(selected.at) + (selected.end > selected.at ? ' – ' + time(selected.end) + ' · ' + Math.round((selected.end - selected.at)/60) + ' min' : '')),
                h('p', null, [selected.kind || 'Sightseeing', phaseNames[selected.status], selected.owner.name, selected.owner.guide && 'Guide ' + selected.owner.guide].filter(Boolean).join(' · ')),
                selected.instructions && h('p', null, selected.instructions),
                h('div', {className:'event-actions'},
                    button('Open trip details', () => openTrip(selected.owner.code, selected.kind === 'Help Alert' ? 'help' : 'itinerary'), {'data-voice-ignore':''}),
                    button('Close', () => setSelectedEvent(null), {'data-voice-ignore':''}))));
    }
    const tel = value => 'tel:' + String(value).replace(/[^+0-9]/g, '');
    const quickAsks = {
        agency: ['Plan a full itinerary for this trip', 'Give this trip a meaningful full name', 'Mark this trip active', 'What is the status of this trip?'],
        guide: ['What is next on the plan?', 'Delay the group by 15 minutes', 'Announce the next meeting point', 'Plan stops for tomorrow'],
        tourist: ['Where do we meet next?', 'What should I do at the next stop?', 'Who is my guide?', 'What happens tomorrow?']
    }[role] || [];
    function tripDrawer() {
        const t = drawer && trips.find(x => x.code === drawer.code);
        if(!t) return null;
        const stops = [...t.stops].sort((a, b) => a.at - b.at);
        const progress = routeProgress(stops);
        const helpList = t.help_requests ? Object.entries(t.help_requests) : t.my_help ? [['me', t.my_help]] : [];
        const tabs = [['overview', 'Overview'], ['itinerary', 'Itinerary'], ['contact', 'Guide & contact'], ['help', 'Help & alerts'], ['assistant', 'Ask Wisper']];
        const facts = [
            ['Status', phaseNames[tripPhase(t)] || t.status],
            ['Dates', [dateOnly(t.start), dateOnly(t.end)].filter(Boolean).join(' – ') || 'Not set'],
            ['Progress', progress.percent + '% · ' + progress.completed + ' of ' + stops.length + ' stops done'],
            ['Tourist joining code', t.code],
            role === 'agency' && ['Guide access code', t.guide_code],
            role !== 'tourist' && ['Travellers', (t.members || []).join(', ') || label('No travellers yet')],
            ['Latest update', t.alerts?.length ? label(localizedAlert(t.alerts[t.alerts.length - 1], lang)) : 'No updates yet']
        ].filter(Boolean);
        const content = {
            overview: () => h(React.Fragment, null,
                tripOverview(t),
                h('dl', {className:'detail-list'}, ...facts.map(([name, value]) => h('div', {key:name}, h('dt', null, name), h('dd', null, value)))),
                (t.batch_proposals || []).length > 0 && h('p', null, t.batch_proposals.length + ' batch proposal(s) waiting for the agency.')),
            itinerary: () => stops.length ? h('ol', {className:'detail-stops'}, ...stops.map(s => h('li', {key:s.id,
                    className:'status-' + (s.end * 1000 <= now ? 'Completed' : s.at * 1000 <= now ? 'Active' : 'Upcoming')},
                h('strong', null, date(s.at) + ' – ' + time(s.end)),
                h('span', null, s.place),
                h('small', null, [s.kind || 'Sightseeing', s.end * 1000 <= now ? '✓ Completed' : s.at * 1000 <= now ? '● Happening now' : '○ Upcoming'].join(' · ')),
                s.instructions && h('p', null, s.instructions),
                h('a', {href:'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.place + ' ' + (t.destination || '')), target:'_blank', rel:'noreferrer'}, 'Directions'))))
                : h('p', null, 'No stops planned yet. Open “Ask Wisper” and say “Plan a full itinerary for this trip”.'),
            contact: () => h('div', {className:'contact-cards'},
                h('article', null, h('small', {className:'eyebrow'}, 'Guide'), h('h3', null, t.guide || 'Not assigned'),
                    t.contact ? h('a', {className:'call', href:tel(t.contact)}, 'Call ' + t.contact) : h('p', null, 'No phone number on file.')),
                h('article', null, h('small', {className:'eyebrow'}, 'Meeting point'),
                    h('h3', null, stops.find(s => s.end * 1000 > now)?.place || 'No upcoming stop'),
                    stops.find(s => s.end * 1000 > now) && h('p', null, date(stops.find(s => s.end * 1000 > now).at))),
                h('article', null, h('small', {className:'eyebrow'}, 'Emergency in India'), h('h3', null, '112'),
                    h('p', null, 'Police, fire and ambulance.'), h('a', {className:'call', href:'tel:112'}, 'Call 112')),
                role !== 'tourist' && h('article', null, h('small', {className:'eyebrow'}, 'Travellers'),
                    h('p', null, (t.members || []).join(', ') || label('No travellers yet')))),
            help: () => h(React.Fragment, null,
                role === 'tourist' && h('button', {type:'button', className:'help', 'data-voice-ignore':'', onClick:help}, 'Ask my guide for help'),
                helpList.length ? helpList.map(([id, r]) => h('article', {key:id, className:'help-item'},
                    h('strong', null, (r.name || 'You') + ' · ' + label(r.status)),
                    h('p', null, [r.detail, date(r.opened)].filter(Boolean).join(' · ')),
                    r.phone && h('a', {href:tel(r.phone)}, label('Call traveller')),
                    r.location && h('a', {href:'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.location.join(',')), target:'_blank', rel:'noreferrer'}, label('View shared location')),
                    role === 'guide' && r.status === 'Open' && h('button', {type:'button', 'data-voice-ignore':'', onClick:() => act('resolve', id)}, label('Mark resolved'))))
                    : h('p', null, 'No help requests on this trip.'),
                h('h3', null, 'Recent updates'),
                (t.alerts || []).length ? (t.alerts || []).slice(-5).reverse().map((a, i) => h('p', {key:i, className:'update-line'}, label(localizedAlert(a, lang)))) : h('p', null, 'No updates yet.')),
            assistant: () => h('div', {className:'drawer-ask'},
                h('p', null, 'Ask or instruct Wisper about ' + t.name + '. It proposes the steps and waits for your confirmation.'),
                h('div', {className:'quick-asks'}, ...quickAsks.map(q => h('button', {type:'button', key:q, 'data-voice-ignore':'', onClick:() => voiceTask(q)}, q))),
                h('form', {'data-voice-ignore':'', onSubmit:e => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get('q') || ''); e.currentTarget.reset(); if(q.trim()) voiceTask(q); }},
                    h('input', {name:'q', 'aria-label':'Ask Wisper about this trip', placeholder:'e.g. Add a lunch stop on day 2', maxLength:2000}),
                    h('button', {type:'submit'}, 'Send')),
                agentPlan && h('p', {className:'drawer-note'}, 'Review the proposed steps in the assistant panel.'),
                h('div', {className:'drawer-chat', role:'log'}, ...turns.slice(-4).map((turn, i) => h('p', {key:i, className:'chat-msg ' + turn.role}, turn.text))))
        }[drawer.tab] || (() => null);
        return h('div', {className:'drawer-backdrop', onClick:e => { if(e.target === e.currentTarget) setDrawer(null); }},
            h('aside', {className:'detail-panel open', role:'dialog', 'aria-modal':'true', 'aria-label':t.name + ' details'},
                h('div', {className:'panel-header'},
                    h('div', null, h('small', {className:'eyebrow'}, phaseNames[tripPhase(t)] || t.status), h('h3', null, t.name)),
                    h('button', {type:'button', className:'close-btn', 'aria-label':'Close trip details', 'data-voice-ignore':'', onClick:() => setDrawer(null)}, '×')),
                h('div', {className:'drawer-tabs', role:'tablist'}, ...tabs.map(([id, name]) => h('button', {key:id, type:'button', role:'tab',
                    'aria-selected':drawer.tab === id, 'data-voice-ignore':'', className:drawer.tab === id ? 'active' : '', onClick:() => setDrawer({...drawer, tab:id})}, name))),
                h('div', {className:'panel-body', role:'tabpanel'}, content())));
    }
    function stopState(s, i, progress) {
        return s.end * 1000 <= now ? 'done' : i === progress.active ? 'now' : 'next';
    }
    function mapLayers(t) {
        const info = places[t.code];
        if(!info) return [];
        const stops = [...t.stops].sort((a, b) => a.at - b.at);
        const progress = routeProgress(stops);
        const points = stops.map(s => info.stops?.[s.id]?.point || null);
        const layers = [];
        const lower = Math.floor(progress.position), upper = Math.ceil(progress.position);
        const from = points[lower], to = points[upper];
        const bus = from && to ? [from[0] + (to[0] - from[0]) * (progress.position - lower), from[1] + (to[1] - from[1]) * (progress.position - lower)] : from || to;
        const done = points.filter((p, i) => p && i <= lower), ahead = points.filter((p, i) => p && i > lower);
        layers.push({type:'route', done:bus && progress.completed ? [...done, bus] : done, ahead:bus ? [bus, ...ahead] : ahead});
        stops.forEach((s, i) => {
            if(!points[i]) return;
            const state = stopState(s, i, progress);
            layers.push({type:'stop', point:points[i], state, label:(i + 1) + '. ' + s.place + ' · ' + time(s.at),
                lines:[s.place, date(s.at) + ' – ' + time(s.end), (s.kind || 'Sightseeing') + ' · ' + {done:'Completed', now:'Happening now', next:'Upcoming'}[state],
                    info.stops[s.id].approximate ? 'Approximate location near ' + (t.destination || 'the destination') : '', role === 'agency' ? t.name : ''].filter(Boolean)});
        });
        if(bus && stops.length) layers.push({type:'bus', point:bus, label:t.name + ' · ' + progress.percent + '% of the route'});
        if(!stops.length && info.center) layers.push({type:'stop', point:info.center, state:'next', label:t.destination, lines:[t.name, t.destination]});
        for(const [id, r] of Object.entries(t.help_requests || {}))
            if(r.location && r.status === 'Open') layers.push({type:'help', point:r.location, label:'Help needed · ' + (r.name || 'traveller'), lines:['Help needed', r.name || 'Traveller', r.detail || '', date(r.opened)].filter(Boolean), key:id});
        return layers;
    }
    function mapNode() {
        // Selected trip first, then what is happening now, then what is coming, then empty drafts.
        const order = {Active:0, Upcoming:1, Planning:2, Completed:3};
        const scoped = (role === 'agency' ? trips : trip ? [trip] : []).filter(t => t.status !== 'Cancelled')
            .sort((a, b) => (b.code === mapFocus) - (a.code === mapFocus) || (!a.stops.length) - (!b.stops.length) ||
                (order[tripPhase(a)] ?? 4) - (order[tripPhase(b)] ?? 4));
        const focused = scoped.find(t => t.code === mapFocus);
        const shown = focused ? [focused] : scoped;
        const layers = shown.flatMap(mapLayers);
        const pending = shown.some(t => !places[t.code] || places[t.code].pending);
        const source = Object.values(places).find(p => p.source)?.source;
        const approximate = shown.some(t => Object.values(places[t.code]?.stops || {}).some(s => s.approximate));
        return h('div', {className:'map-layout'},
            h('section', {className:'map-status', 'aria-label':'Current status of each plan'},
                h('h2', null, role === 'agency' ? 'Plans right now' : 'Your plan right now'),
                !scoped.length && h('p', null, 'No active plans yet.'),
                focused && h('button', {type:'button', className:'link-button', 'data-voice-ignore':'', onClick:() => setMapFocus(null)}, '← Show all trips'),
                ...scoped.map(t => {
                    const stops = [...t.stops].sort((a, b) => a.at - b.at);
                    const progress = routeProgress(stops);
                    const nowStop = stops[progress.active], nextStop = stops.find(s => s.at * 1000 > now);
                    const openHelp = Object.values(t.help_requests || {}).filter(r => r.status === 'Open').length;
                    return h('article', {key:t.code, className:'map-trip status-' + tripPhase(t) + (t.code === mapFocus ? ' focused' : '')},
                        h('div', {className:'map-trip-head'},
                            h('h3', null, t.name),
                            h('span', {className:'phase-chip'}, phaseNames[tripPhase(t)] || t.status)),
                        h('p', null, nowStop ? '● Now: ' + nowStop.place + ' until ' + time(nowStop.end)
                            : nextStop ? '○ Next: ' + nextStop.place + ' · ' + date(nextStop.at)
                            : stops.length ? '✓ All stops completed' : 'No stops planned yet'),
                        h('div', {className:'progress-track small', role:'progressbar', 'aria-label':t.name + ' progress', 'aria-valuemin':0, 'aria-valuemax':100, 'aria-valuenow':progress.percent},
                            h('span', {style:{width:progress.percent + '%'}})),
                        h('small', null, progress.completed + ' of ' + stops.length + ' stops done · ' + progress.percent + '%' +
                            (openHelp ? ' · ' + openHelp + ' open help request' + (openHelp > 1 ? 's' : '') : '') +
                            (t.alerts?.length ? ' · Latest: ' + label(localizedAlert(t.alerts[t.alerts.length - 1], lang)) : '')),
                        h('div', {className:'event-actions'},
                            button('Show on map', () => setMapFocus(t.code), {'data-voice-ignore':''}),
                            button('Full details', () => openTrip(t.code), {'data-voice-ignore':''})));
                })),
            h('section', {className:'map-panel'},
                window.L ? h(MapView, {tiles:config.map_tiles || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                        attribution:config.map_attribution || '© OpenStreetMap contributors', layers, focusKey:mapFocus || 'all'})
                    : h('p', {className:'map-note'}, 'The map is unavailable right now. The status list still updates live.'),
                h('div', {className:'map-legend'},
                    h('span', null, h('i', {className:'dot status-Completed'}), 'Completed stop'),
                    h('span', null, h('i', {className:'dot status-Upcoming'}), 'Happening now'),
                    h('span', null, h('i', {className:'dot hollow'}), 'Upcoming stop'),
                    h('span', null, h('i', {className:'dot help-dot'}), 'Help request with location'),
                    h('span', null, '🚌 Group position from trip progress')),
                h('p', {className:'map-note'}, [pending ? 'Locating places…' : '', source ? 'Places located with ' + source + '.' : '',
                    approximate ? 'Places that could not be found are shown near the destination.' : ''].filter(Boolean).join(' '))));
    }
    function panel(id, render) {
        if (!sidebarItems.some(([tab]) => tab === id)) return null;
        return h('section', {className:'section-card', hidden:activeTab !== id, 'data-section':id}, render());
    }
    // Route progress follows the trip itself: completed stops, the active stop's
    // elapsed share, or the share of the transfer between two stops.
    function routeProgress(stops) {
        const n = stops.length, at = now / 1000;
        if(!n) return {position:0, percent:0, completed:0, active:-1};
        const completed = stops.filter(s => s.end <= at).length;
        const active = stops.findIndex(s => s.at <= at && at < s.end);
        const share = (from, to) => to > from ? Math.min(1, Math.max(0, (at - from) / (to - from))) : 1;
        let position, units;
        if(active >= 0) {
            const f = share(stops[active].at, stops[active].end);
            units = active + f;
            position = n === 1 ? 0 : active + (active < n - 1 ? f : 0);
        } else if(completed === n) {
            units = n;
            position = n - 1;
        } else if(completed === 0) {
            units = 0;
            position = 0;
        } else {
            units = completed;
            position = completed - 1 + share(stops[completed - 1].end, stops[completed].at);
        }
        return {position, percent:Math.round(100 * units / n), completed, active};
    }
    function tripOverview(t) {
        const phase = tripPhase(t);
        const upcomingStop = t.stops.find(s => s.at * 1000 > now);
        return h('section', {className:'trip-overview', 'aria-label':'Trip overview'},
            h('div', {className:'overview-main'},
                h('small', {className:'eyebrow'}, phaseNames[phase] || t.status),
                h('h2', null, t.name),
                h('p', null, [t.destination, [dateOnly(t.start), dateOnly(t.end)].filter(Boolean).join(' – ')].filter(Boolean).join(' · '))),
            h('dl', {className:'overview-facts'},
                h('div', null, h('dt', null, label('Guide')), h('dd', null, t.guide || '—')),
                h('div', null, h('dt', null, 'Travellers'), h('dd', null, String(t.member_count ?? t.members?.length ?? 0))),
                h('div', null, h('dt', null, label('Next meeting')), h('dd', null, upcomingStop ? upcomingStop.place + ' · ' + time(upcomingStop.at) : words[8]))));
    }
    function journeyNode(t) {
        const stops = [...t.stops].sort((a, b) => a.at - b.at);
        if(!stops.length) return h('section', {className:'journey empty'}, h('p', null, 'No stops yet. ' + (role === 'guide' ? 'Say “plan Amber Fort at 9 then City Palace” to draft a route.' : 'Your route will appear here once the guide approves it.')));
        const progress = routeProgress(stops);
        const statusText = progress.completed === stops.length ? 'Trip route completed' :
            progress.completed + ' of ' + stops.length + ' stops completed · ' + progress.percent + '% of the route';
        return h('section', {className:'journey', 'aria-label':'Trip route'},
            h('div', {className:'journey-head'},
                h('h2', null, 'Your route'),
                h('p', {className:'journey-status'}, statusText)),
            h('div', {className:'progress-track', role:'progressbar', 'aria-label':'Trip progress', 'aria-valuemin':0, 'aria-valuemax':100,
                'aria-valuenow':progress.percent, 'aria-valuetext':statusText},
                h('span', {style:{width:progress.percent + '%'}})),
            h('ol', {className:'route', style:{'--stops':stops.length, '--position':progress.position}},
                h('li', {className:'route-spine', 'aria-hidden':'true'}, h('span', {className:'route-fill'})),
                h('li', {className:'route-bus', 'aria-hidden':'true'}, busIcon(44)),
                ...stops.map((s, i) => {
                    const state = s.end * 1000 <= now ? 'done' : i === progress.active ? 'now' : 'next';
                    const stateLabel = {done:'✓ Completed', now:'● Happening now', next:'○ Upcoming'}[state];
                    return h('li', {key:s.id, className:'route-stop ' + state + (i % 2 ? ' right' : ' left')},
                        h('span', {className:'route-dot', 'aria-hidden':'true'}, state === 'done' ? '✓' : ''),
                        h('article', {className:'stop-card'},
                            h('small', null, time(s.at) + ' – ' + time(s.end), h('span', {className:'stop-kind'}, ' · ' + (s.kind || 'Sightseeing'))),
                            h('h3', null, s.place),
                            h('span', {className:'stop-state'}, stateLabel),
                            s.instructions && h('p', null, s.instructions)));
                })));
    }
    const voiceState = listening ? 'Listening… speak now' : offline ? 'Offline · typed requests are saved' : 'Ready when you are';
    const orb = (props, text) => h('button', {type:'button', onClick:wake, 'aria-pressed':listening, 'data-voice-ignore':'',
            ...props, className:props.className + ' orb' + (listening ? ' listening' : '')},
        h('span', {className:'orb-core', 'aria-hidden':'true'}),
        listening && h('span', {className:'orb-waves', 'aria-hidden':'true'}, h('i'), h('i'), h('i')),
        text);
    const cards = !role && h('div', { className: 'roles' },
        ...Object.entries(roles).map(([id, [roleTitle, description]]) => button(
            h(React.Fragment, null, h('b', null, label(roleTitle) + ' ↗'), label(description)),
            () => beginAccess(id),
            { className: 'role', key: id }
        ))
    );
    const entry = role && !account && h('section', null,
        selectLanguage(lang, label('Your language'), changeLang),
        role === 'tourist' && button(
            label('Say your language'),
            () => mic(text => {
                const names = ['english', 'hindi', 'punjabi', 'tamil', 'telugu', 'kannada', 'marathi', 'bengali']; const id = Object.keys(languages).find((k, i) => text.toLowerCase().includes(names[i]) || text.includes(languages[k])); if(id)
                    changeLang(id);
                else
                    status(words[7]);
            })
        ),
        form(
            [field(
                'key',
                label(role === 'agency' ? 'Agency password or personal key' : 'Joining code or personal key'),
                role === 'agency' ? 'password' : 'text', false
            ), ...(role === 'tourist' ? [h('input', {name:'name', key:'name', placeholder:'Your name (for trip code)', 'aria-label':'Your name (for trip code)'}), h('input', { key: 'phone', name: 'phone', type: 'tel', placeholder: 'Phone for guide (optional)', 'aria-label': 'Phone for guide (optional)' }
            )] : [])],
            label('Open dashboard'),
            login
        ),
        h('details', {'data-registration':''}, h('summary', null, label('Register as a new ') + label(roles[role][0].toLowerCase())),
            form([field('name', label(role === 'agency' ? 'Agency name' : 'Your name')),
                ...(role === 'agency' ? [] : [field('key', label(role === 'guide' ? 'Guide invitation code' : 'Trip invitation code'))])],
                label('Register'), async data => {
                    try {
                        const result = await api('register', '', {role, ...data, language:lang});
                        setRegistrationKey(result.key);
                        status('Registration complete.');
                    } catch (e) { status(e.message); }
                }),
            registrationKey && h('div', null,
                h('p', null, label('Save your personal sign-in key'), h('code', null, registrationKey)),
                button(label('Continue to dashboard'), () => login({key:registrationKey}))
            )),
        demo && h('p', null, label('Sample access') + ' · ' + ({ agency: 'demo', guide: 'GUIDE-JAIPUR', tourist: 'JAIPUR' }[role]))
    );
    const guides = Array.from(new Set(trips.map(t => t.guide))).sort();
    const agency = role === 'agency' && h('section', null,

        h('details', { open: !trips.length || undefined },

            h('summary', null, label('Create a trip')),

            form(
                [
                    field('name', label('Trip name')), field('destination', label('Destination')),
                    h('label', { key: 'start' }, label('Start date'), field('start', label('Start date'), 'date')),
                    h('label', { key: 'end' }, label('End date'), field('end', label('End date'), 'date')),
                    h('input', { key: 'guide', name: 'guide', list: 'guide-roster', placeholder: label('Choose or enter guide'), required: true, 'aria-label': label('Guide name') }
                    ),
                    field('contact', label('Guide phone'), 'tel')
                ],
                label('Create a trip'),
                f => act('create', f.name, f)
            )

        ),

        h('datalist', { id: 'guide-roster' }, ...guides.map(name => h('option', { key: name, value: name }))),

        h('details', null,
            h('summary', null, label('Guide roster')),
            ...guides.map(name => h('article', { key: name },

                h('b', null, name),
                h('div', null, trips.filter(t => t.guide === name).map(tripLabel).join(' · '))
            ))
        ),

        trip && h('label', null,
            label('Trip '),
            h('select', { 'aria-label': label('Active trip'), value: trip.code, onChange: e => setCode(e.target.value) },

                ...trips.map(t => h('option', { key: t.code, value: t.code }, tripLabel(t)))
            )
        )

    );
    const voice = trip && role !== 'agency' && h('section', null,
        role === 'guide' && h('details', null,
            h('summary', null, label('Planning settings')),
            h('label', null, label('Day starts '),
                h('input', { type: 'time', value: dayStart, onChange: e => setDayStart(e.target.value || '09:00') })
            )
        ),
        h('details', null,
            h('summary', null, label('Two-way translation')),
            conversation ? h('div', null,
                button(label('Speak ') + languages[lang], () => conversationTurn(lang, target)),
                button(label('Speak ') + languages[target], () => conversationTurn(target, lang)),
                button(
                    label('End conversation'),
                    () => { clearTimeout(idle.current); setConversation(false); act('conversation', 'end'); }
                )
            ) : button(
                label('Start conversation'),
                () => { setConversation(true); act('conversation', 'start', { languages: lang + ' / ' + target }); idle.current = setTimeout(() => setConversation(false), 300000); }
            ),
            selectLanguage(target, label('Translate into'), setTarget),
            h('input',{value:cmd,onChange:e=>setCmd(e.target.value),'aria-label':'Text to translate'}),
            button(label('Translate and listen'), () => translate()),
            button(label('Switch speakers'), () => { changeLang(target); setTarget(lang); setCmd(''); }),
            h('p', null, label('Offline phrasebook (simulated)')),
            ...words.slice(0, 4).map(p => button(p, () => setCmd(p), { key: p }))
        )
    );
    const staff = trip && role !== 'tourist' && h('section', null,
        ...Object.entries(trip.help_requests || {}).sort((a, b) => a[1].status.localeCompare(b[1].status)).map(([id, r]) => h('article', { key: id, className:'alert-card' + (r.status === 'Open' ? ' open' : '') },
            h('b', null, (r.status === 'Open' ? '🚨 ' : '✔ ') + r.name + ' · ' + label(r.status)),
            r.detail && h('p', null, r.detail),
            h('small', null, date(r.opened)),
            h('div', {className:'event-actions'},
                r.phone && h('a', { href: tel(r.phone) }, label('Call traveller')),
                r.location && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.location.join(',')), target: '_blank', rel: 'noreferrer' }, label('View shared location')),
                role === 'guide' && r.status === 'Open' && button(label('Mark resolved'), () => act('resolve', id))))),
        !Object.keys(trip.help_requests || {}).length && h('p', {className:'quiet'}, 'No help alerts. When a traveller asks for help, you will hear it and see it here.'),
        ...(trip.batch_proposals || []).map(batch => h('article', {key:batch.id},
            h('b', null, 'New batch · ' + batch.destination),
            ...batch.items.map(stop => h('p', {key:stop.id}, date(stop.at) + ' · ' + stop.place)),
            role === 'agency' && button('Create trip for ' + batch.destination, () => act('create_batch', batch.id)))),
        h('h3', null, label('Group status')),
        h('p', null, trip.members.join(', ') || label('No travellers yet')));
    // --- Notifications: alerts, approvals, assignments and calls, newest first ---
    const allEvents = trips.flatMap(t => (t.events || []).map(e => ({...e, tripName:t.name, code:t.code}))).sort((a, b) => b.at - a.at);
    const readSeen = () => { try { return JSON.parse(localStorage.getItem('wisper-seen-events') || '[]'); } catch { return []; } };
    const [seenEvents, setSeenEvents] = useState(readSeen());
    const [bellOpen, setBellOpen] = useState(false);
    const unread = allEvents.filter(e => !seenEvents.includes(e.id));
    const spokenEvents = useRef(null), spokenTurns = useRef(new Set()), announcedCall = useRef('');
    const eventIcon = {alert:'🚨', call:'📞', approval:'📝', approved:'✅', changes:'✏️', assignment:'🧭', join:'👋', delay:'⏱', announcement:'📣', resolved:'✔'};
    const urgent = new Set(['alert', 'call', 'approval', 'approved', 'changes', 'assignment']);
    const eventsKey = allEvents.map(e => e.id).join(',');
    useEffect(() => {
        if(!account) { spokenEvents.current = null; return; }
        if(!allEvents.length && !trips.length) return;
        if(spokenEvents.current === null) {
            // First load: summarise anything new instead of reading every item.
            spokenEvents.current = new Set(allEvents.map(e => e.id));
            const fresh = unread.filter(e => urgent.has(e.kind));
            if(fresh.length) {
                setBanner(eventIcon[fresh[0].kind] + ' ' + fresh[0].text);
                speak((fresh.length > 1 ? 'You have ' + fresh.length + ' new notifications. Latest: ' : '') + fresh[0].text);
            }
            return;
        }
        const fresh = allEvents.filter(e => !spokenEvents.current.has(e.id));
        fresh.forEach(e => spokenEvents.current.add(e.id));
        const important = fresh.find(e => urgent.has(e.kind) && e.kind !== 'call');
        if(important) {
            setBanner(eventIcon[important.kind] + ' ' + important.text);
            speak(important.text);
        }
    }, [eventsKey, account?.token]);
    function openBell() {
        const next = !bellOpen;
        setBellOpen(next);
        if(next) {
            const ids = allEvents.map(e => e.id).slice(0, 200);
            setSeenEvents(ids);
            try { localStorage.setItem('wisper-seen-events', JSON.stringify(ids)); } catch { /* Read state is a convenience. */ }
        }
    }
    // --- Translated calls between a guide and a tourist ---
    const calls = trip?.calls || [];
    const liveCall = calls.findLast(c => c.status === 'active');
    const ringingCall = calls.findLast(c => c.status === 'ringing' && c.started_by !== role);
    const outgoingCall = calls.findLast(c => c.status === 'ringing' && c.started_by === role);
    const otherParty = c => role === 'guide' ? c.tourist_name : c.guide;
    useEffect(() => {
        if(!ringingCall || announcedCall.current === ringingCall.id) return;
        announcedCall.current = ringingCall.id;
        setBanner('📞 ' + otherParty(ringingCall) + ' is calling');
        speak(otherParty(ringingCall) + ' is calling. Say answer or decline.');
    }, [ringingCall?.id]);
    useEffect(() => {
        if(!liveCall) { setHandsFree(false); return; }
        liveCall.turns.forEach(turn => spokenTurns.current.add(turn.id));
        setActiveTab('call');
        setHandsFree(true);
        speak('Connected with ' + otherParty(liveCall) + '. Just speak — Wisper translates for you.');
    }, [liveCall?.id]);
    useEffect(() => {
        if(!liveCall) return;
        const incoming = liveCall.turns.filter(turn => turn.speaker !== role && !spokenTurns.current.has(turn.id));
        liveCall.turns.forEach(turn => spokenTurns.current.add(turn.id));
        if(incoming.length) {
            recognition.current?.abort();
            recognition.current = null;
            listen(false);
            const turn = incoming[incoming.length - 1];
            speak(turn.translation, turn.target in languages ? turn.target : lang);
        }
    }, [liveCall?.turns.length]);
    async function startCall(target) {
        if(await act('call', target, {language:lang})) {
            setActiveTab('call');
            speak(role === 'tourist' ? 'Calling your guide.' : 'Calling ' + target + '.');
        }
    }
    async function answerCall(call) {
        await act('answer', call.id, {language:lang});
    }
    async function endCall(call) {
        if(await act('hangup', call.id)) { setHandsFree(false); speak('Call ended.'); }
    }
    async function sendCallTurn(call, text) {
        try {
            const turn = await api('call-say', account.token, {call:call.id, text, language:lang});
            spokenTurns.current.add(turn.id);
            status(turn.translated ? 'Sent · they hear: ' + turn.translation : 'Sent without translation');
        } catch(e) { speak(e.message); }
    }
    const approvalStages = ['Guide assigned', 'Guide plans the stops', 'Agency approval', 'Tourist code issued'];
    function approvalCard(t) {
        if(role === 'tourist') return null;
        const stage = {'Awaiting guide plan':1, 'Changes requested':1, 'Awaiting agency approval':2, 'Approved':4}[t.approval] ?? 1;
        const hint = role === 'guide' && stage === 1 ? 'Say “plan stops for day one”, then “submit the plan for approval”.'
            : role === 'agency' && stage === 2 ? 'Say “approve the plan” or “ask for changes: add a lunch stop”.'
            : role === 'agency' && stage === 1 ? 'Waiting for ' + t.guide + ' to plan and submit the itinerary.'
            : role === 'guide' && stage === 2 ? 'Submitted. The agency has been notified.' : '';
        return h('section', {className:'approval-card', 'aria-label':'Plan approval'},
            h('ol', {className:'stage-track'}, ...approvalStages.map((name, i) => h('li', {key:name,
                className:i < stage ? 'done' : i === stage ? 'current' : ''}, h('span', null, i < stage ? '✓' : String(i + 1)), name))),
            t.approval === 'Changes requested' && t.review_note && h('p', {className:'note'}, '✏️ Agency asked: ' + t.review_note),
            t.approval === 'Awaiting agency approval' && t.plan_note && h('p', {className:'note'}, '📝 Guide’s note: ' + t.plan_note),
            h('div', {className:'approval-row'},
                h('div', null, h('small', {className:'eyebrow'}, 'Tourist joining code'),
                    h('strong', {className:'join-code'}, t.tourist_code || 'Issued after approval')),
                t.tourist_code && button(label('Copy'), () => navigator.clipboard.writeText(t.tourist_code).then(() => status('Code copied')).catch(() => status(t.tourist_code)), {'data-voice-ignore':''}),
                role === 'guide' && stage === 1 && t.stops.length > 0 && button('Submit plan for approval', () => act('submit_plan', 'submit'), {className:'primary'}),
                role === 'agency' && stage === 2 && button('Approve plan', () => act('approve_plan', 'approve'), {className:'primary'})),
            role === 'agency' && stage === 2 && h('details', null, h('summary', null, 'Request changes'),
                form([field('note', 'What should the guide change?')], 'Send to guide', f => act('request_changes', f.note))),
            hint && h('p', {className:'voice-hint'}, '🎙 ' + hint));
    }
    function callNode() {
        if(!trip) return null;
        const current = liveCall || ringingCall || outgoingCall;
        const theirLanguage = c => languages[c.languages?.[role === 'guide' ? 'tourist' : 'guide']] || (role === 'guide' ? 'their language' : languages[trip.guide_language] || 'their language');
        return h(React.Fragment, null,
            current ? h('section', {className:'call-card ' + current.status},
                h('small', {className:'eyebrow'}, current.status === 'active' ? '● On call' : current === ringingCall ? 'Incoming call' : 'Calling…'),
                h('h2', null, otherParty(current)),
                h('p', {className:'quiet'}, 'You speak ' + languages[lang] + ' · they hear ' + theirLanguage(current) + '. Wisper translates each sentence both ways.'),
                h('div', {className:'event-actions'},
                    current === ringingCall && button('Answer', () => answerCall(current), {className:'primary', 'data-voice-ignore':''}),
                    button(current === ringingCall ? 'Decline' : 'End call', () => endCall(current), {className:'danger', 'data-voice-ignore':''})),
                current.status === 'active' && h('ol', {className:'captions', 'aria-live':'polite'},
                    ...current.turns.slice(-30).map(turn => h('li', {key:turn.id, className:turn.speaker === role ? 'mine' : 'theirs'},
                        h('small', null, (turn.speaker === role ? 'You' : turn.name) + ' · ' + time(turn.at)),
                        h('p', null, turn.speaker === role ? turn.text : turn.translation),
                        h('small', {className:'original'}, turn.speaker === role
                            ? (turn.translated ? 'They heard: ' + turn.translation : 'Sent as spoken')
                            : 'Original (' + (languages[turn.language] || turn.language) + '): ' + turn.text)))),
                current.status === 'active' && !current.turns.length && h('p', {className:'voice-hint'}, '🎙 Just speak. Say “end call” to hang up.'))
            : h('section', {className:'call-card idle'},
                h('h2', null, role === 'tourist' ? 'Talk to your guide' : 'Call a traveller'),
                h('p', {className:'quiet'}, 'Each of you speaks your own language. Wisper translates every sentence and reads it aloud.'),
                role === 'tourist'
                    ? button('📞 Call ' + trip.guide, () => startCall('guide'), {className:'primary big', 'data-voice-ignore':''})
                    : h('div', {className:'traveller-list'}, ...(trip.travellers || []).map(p => h('div', {key:p.id, className:'traveller'},
                        h('span', null, p.name, h('small', null, ' · ' + (languages[p.language] || p.language))),
                        button('📞 Call', () => startCall(p.name), {'data-voice-ignore':''}))),
                        !(trip.travellers || []).length && h('p', null, label('No travellers yet'))),
                h('p', {className:'voice-hint'}, '🎙 Say ' + (role === 'tourist' ? '“call my guide”.' : '“call ' + ((trip.travellers || [])[0]?.name || 'Meera') + '”.'))),
            calls.filter(c => c.status === 'ended').length > 0 && h('details', null, h('summary', null, 'Recent calls'),
                ...calls.filter(c => c.status === 'ended').slice(-5).reverse().map(c => h('p', {key:c.id}, otherParty(c) + ' · ' + date(c.at) + ' · ' + c.turns.length + ' messages'))));
    }
    const manualControls = (...children) => h('details', {className:'manual'}, h('summary', null, 'Manual controls'), ...children);
    const statusLine = h('div', { role: 'status', 'aria-live': 'polite', className: 'status-line' }, message);
    const sampleAccess = {agency:'demo', guide:'GUIDE-JAIPUR (live trip) · GUIDE-GOA (needs a plan) · GUIDE-VARANASI (awaiting approval)', tourist:'JAIPUR'};
    return h(React.Fragment, null,
        h(Scenery, {travelling:!account}),
        !account && h('div', {className:'login-screen'}, h('div', {className:'login-card'},
            h('header', {className:'login-header'}, h('span', {className:'brand'}, h('strong', null, 'Wisper'), h('span', {className:'brand-tag'}, 'for travel')), role ? button(label('Switch dashboard'), leave, {className:'link-button'}) : h('small', null, label('Group travel'))),
            h('h1', null, label(roles[role]?.[0] || 'Travel together.')),
            !role && h('p', null, label('Tap the microphone and choose a role by saying agency, guide, or tourist.')),
            h('div', {className:'login-mic'},
                orb({className:'mic', 'aria-keyshortcuts':'Control+Alt+W', 'data-assistant-trip':trip?.code || ''},
                    listening ? 'Stop listening' : label('Talk to Wisper') + ' · ' + shortcutLabel),
                h('span', {className:'voice-state'}, voiceState)),
            role && h('p', null, label('Tap the microphone for each answer. Say your access code or say register. For a mixed-case key, say spell and use capital, dash, or underscore.')),
            cards,
            entry,
            demo && role && h('p', {className:'sample'}, label('Sample access') + ' · ' + sampleAccess[role]),
            statusLine)),
        banner && h('aside', { className: 'banner', role:'alert' }, banner),
        account && tripDrawer(),
        account && h('div',{className:'app-layout','data-assistant-trip':trip?.code || ''},
            h('aside',{className:'sidebar'},
                h('div',{className:'sidebar-brand'},h('span',{className:'brand'},h('strong',null,'Wisper'),h('span',{className:'brand-tag'},'for travel')),h('small',null,role),
                    h('button',{type:'button',className:'sign-out','aria-label':'Switch dashboard',title:'Sign out',onClick:leave},'⎋')),
                h('nav',{className:'sidebar-nav'},...sidebarItems.map(([id,title])=>h('button',{key:id,type:'button',className:'sidebar-item'+(activeTab===id?' active':''),onClick:()=>setActiveTab(id)},
                    h('span',{className:'icon'},id==='calendar'?'◫':id==='trips'||id==='itinerary'?'▤':id==='guides'?'◎':id==='alerts'?'!':id==='metrics'?'▥':id==='translation'?'文':id==='map'?'⌖':id==='call'?'☏':'◇'),
                    h('span',null,title),
                    id==='alerts'&&Object.values(trip?.help_requests||{}).some(r=>r.status==='Open')&&h('span',{className:'badge'},'!'),
                    id==='call'&&(ringingCall||liveCall)&&h('span',{className:'badge'},liveCall?'●':'☏')))),
                h('section',{className:'assistant-dock','aria-label':'Wisper assistant'},
                    h('div',{className:'assistant-head'},h('h3',null,'Wisper assistant'),h('small',null,offline?'Offline':liveCall?'On call':'Listening for you')),
                    h('div',{className:'chat-messages',role:'log',ref:chatLog},
                        turns.length?turns.map((turn,i)=>h('div',{key:i,className:'chat-msg '+turn.role},turn.text)):
                        h('div',{className:'chat-msg assistant'},role==='agency'?'Try: “Plan a 3-day Goa trip from 10 December with guide Ravi” or “approve the Varanasi plan”.':
                            role==='guide'?'Try: “What is next?”, “Delay by 15 minutes”, “Announce lunch at 1 PM” or “call Meera”.':
                            'Try: “Where do we meet next?”, “I need help” or “call my guide”.')),
                    agentPlan && h('div',{className:'agent-plan','aria-live':'polite'},
                        h('strong',null,'Wisper will:'),
                        h('ol',null,...agentPlan.steps.map((step,i)=>h('li',{key:i},describeStep(step)))),
                        h('div',{className:'agent-actions'},
                            h('button',{type:'button',className:'confirm','data-voice-ignore':'',onClick:()=>{voiceDraft.current=null;runAgentPlan(agentPlan);}},'Confirm'),
                            h('button',{type:'button','data-voice-ignore':'',onClick:()=>{voiceDraft.current=null;setAgentPlan(null);speak('Cancelled.');}},'Cancel'))),
                    h('div',{className:'voice-dock'},
                        orb({className:'mic-btn','aria-label':listening?'Stop listening':'Talk to Wisper','aria-keyshortcuts':'Control+Alt+W'}, null),
                        h('div',{className:'voice-copy'},h('strong',null,listening?'Listening…':liveCall?'On call · just speak':'Talk to Wisper'),h('small',null,shortcutLabel)),
                        h('div',{className:'dock-actions'},
                            h('button',{type:'button',className:handsFree?'active':'','aria-pressed':handsFree,onClick:()=>{setHandsFree(!handsFree);stopPlayback();if(handsFree)recognition.current?.abort();else if(!recognition.current)mic(voiceTask);}},handsFree?'Hands-free on':'Hands-free'),
                            h('button',{type:'button',onClick:()=>setManual(!manual)},label(manual?'Hide typed requests':'Use typed requests')))),
                    manual && h('form',{className:'chat-input','data-voice-ignore':'',onSubmit:e=>{e.preventDefault();voiceTask(cmd);setCmd('');}},
                        h('input',{value:cmd,onChange:e=>setCmd(e.target.value),'aria-label':'Voice request',placeholder:label('Type a request'),required:true,maxLength:2000}),
                        h('button',{type:'submit','aria-label':'Send request'},'›')))),
            h('div',{className:'main-area'},
                h('header',{className:'topbar'},
                    h('div',{className:'page-title'},sidebarItems.find(x=>x[0]===activeTab)?.[1]||'Calendar'),
                    trip&&h('select',{'aria-label':'Active trip',value:trip.code,onChange:e=>setCode(e.target.value)},...trips.map(t=>h('option',{key:t.code,value:t.code},t.name))),
                    h('select',{'aria-label':label('Your language'),value:lang,onChange:e=>changeLang(e.target.value)},...Object.entries(languages).map(([k,v])=>h('option',{key:k,value:k},v))),
                    h('div',{className:'bell-wrap'},
                        h('button',{type:'button',className:'bell','aria-label':'Notifications'+(unread.length?', '+unread.length+' new':''),'aria-expanded':bellOpen,'data-voice-ignore':'',onClick:openBell},
                            '🔔',unread.length>0&&h('span',{className:'count'},String(Math.min(unread.length,99)))),
                        bellOpen&&h('div',{className:'notif-panel',role:'dialog','aria-label':'Notifications'},
                            h('div',{className:'notif-head'},h('strong',null,'Notifications'),h('button',{type:'button','aria-label':'Close notifications','data-voice-ignore':'',onClick:()=>setBellOpen(false)},'×')),
                            allEvents.length?h('ol',null,...allEvents.slice(0,30).map(e=>h('li',{key:e.id},
                                h('button',{type:'button','data-voice-ignore':'',onClick:()=>{setBellOpen(false);openTrip(e.code,e.kind==='alert'||e.kind==='resolved'?'help':'overview');}},
                                    h('span',{className:'notif-icon'},eventIcon[e.kind]||'•'),
                                    h('span',null,e.text,h('small',null,(role==='agency'?e.tripName+' · ':'')+date(e.at))))))):h('p',{className:'quiet'},'Nothing yet.'),
                            role!=='agency'&&trip&&(config.push?button(label(trip.notifications_enabled?'Background notifications enabled':'Enable background notifications'),async()=>{
                                try{const subscription=await enablePush(config.push);if(await act('subscribe','push',{subscription}))status(label('Background notifications enabled'));}catch(e){status(e.message);}
                            },{className:'push','data-voice-ignore':''}):h('small',{className:'quiet'},label('Background notifications are not configured.')))))),
                message && statusLine,
                ringingCall && activeTab!=='call' && h('div',{className:'call-banner',role:'alert'},
                    h('span',null,'📞 ' + otherParty(ringingCall) + ' is calling · say “answer”'),
                    button('Answer',()=>answerCall(ringingCall),{className:'primary','data-voice-ignore':''}),
                    button('Decline',()=>endCall(ringingCall),{'data-voice-ignore':''})),
                role === 'tourist' && trip && h('button', {type:'button', className:'help-fab', 'data-voice-ignore':'', 'aria-label':label('Help'), onClick:help}, label('Help')),
                h('main',{className:'content'},
                    activeTab==='calendar'&&calendarNode(),
                    activeTab==='map'&&h('section',{className:'map-section','data-section':'map'},mapNode()),
                    panel('trips', () => h(React.Fragment,null,
                        h('div',{className:'trip-list'},...trips.map(t=>h('button',{key:t.code,type:'button','data-voice-ignore':'',
                                className:'trip-row status-'+tripPhase(t)+(t.code===trip?.code?' selected':''),onClick:()=>setCode(t.code)},
                            h('strong',null,t.name),h('span',{className:'phase-chip'},t.approval==='Approved'?phaseNames[tripPhase(t)]:t.approval)))),
                        trip && tripOverview(trip), trip && approvalCard(trip), trip && journeyNode(trip),
                        manualControls(agency, trip && role === 'agency' && h('div', null,
                            h('h3', null, label('Trip status')),
                            ...['Planning', 'Active', 'Completed', 'Cancelled'].map(v => button(v, () => act('status', v), { key: v })),
                            h('h3', null, label('Changes')),
                            ...trip.history.slice(-6).reverse().map((v, i) => h('p', { key: i, className:'quiet' }, date(v.at) + ' · ' + v.action + ' · ' + v.description)),
                            button('Download trip export', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' })); a.download = trip.code + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }))))),
                    panel('guides', () => h(React.Fragment,null,
                        ...guides.map(name=>h('article',{key:name,className:'roster-row'},h('strong',null,name),h('span',{className:'quiet'},trips.filter(t=>t.guide===name).map(t=>t.name).join(' · ')))),
                        h('p',{className:'voice-hint'},'🎙 Say “assign Ravi Naik, 98450 12345, as guide for the Goa trip”.'),
                        trip && role === 'agency' && manualControls(
                            h('p', null, label('Guide code') + ' · ' + trip.guide_code),
                            form([field('guide', label('Guide name')), field('contact', label('Guide phone'), 'tel')], label('Assign guide'), f => act('assign', f.guide, f))))),
                    panel('itinerary', () => trip && h(React.Fragment,null,
                        tripOverview(trip), approvalCard(trip), plan && h(Draft,{plan,setPlan,approve}), journeyNode(trip),
                        role === 'guide' && manualControls(
                            form([field('place', label('Meeting point')), field('at', label('Time'), 'datetime-local')], label('Review stop'),
                                f => setPlan({ items: [{ place: f.place, at: new Date(f.at).getTime() / 1000, minutes: 45, instructions: '' }] })),
                            h('label', null, label('Day starts '), h('input', { type: 'time', value: dayStart, onChange: e => setDayStart(e.target.value || '09:00') }))),
                        role === 'tourist' && trip.stops.some(s => s.status !== 'Upcoming') && manualControls(
                            h('p', null, label('Log attendance')),
                            ...trip.stops.filter(s => s.status !== 'Upcoming').slice(-3).map(s => h('div', {key:s.id, className:'event-actions'},
                                h('span', null, s.place), ...['on time', 'late', 'missed'].map(v => button(label(v), () => act('attendance', v, { stop: s.id }), { key: v }))))))),
                    panel('announcements', () => h(React.Fragment,null,
                        h('p',{className:'voice-hint'},'🎙 Say “announce: meet at the main gate at 4:30”. Every traveller hears it in their own language.'),
                        trip && h('h3', null, label('Group updates')),
                        ...(trip?.alerts || []).slice(-6).reverse().map((a, i) => h('article', { key: i }, label(localizedAlert(a, lang)))),
                        manualControls(form([field('message',label('Group announcement'))],label('Send announcement'),f=>act('announce',f.message))))),
                    panel('alerts', () => staff),
                    panel('call', callNode),
                    panel('translation', () => voice),
                    panel('updates', () => trip && h(React.Fragment,null,
                        ...trip.alerts.slice(-6).reverse().map((a, i) => h('article', { key: i }, label(localizedAlert(a, lang)))),
                        ...(trip.reminders || []).map(r=>h('article',{key:r.id},'⏰ ' + date(r.at)+' · '+r.place)),
                        !trip.alerts.length && !(trip.reminders || []).length && h('p', {className:'quiet'}, 'Updates from your guide will be read aloud and listed here.'))),
                    panel('help', () => trip && h(React.Fragment,null,
                        button('🚨 ' + label('Help') + ' · alert my guide and agency', help, {className:'help big'}),
                        h('p',{className:'voice-hint'},'🎙 Or just say “I need help, I am near the stepwell”.'),
                        trip.my_help && h('article', {className:'alert-card' + (trip.my_help.status === 'Open' ? ' open' : '')},
                            label('Your help request') + ' · ' + label(trip.my_help.status),
                            h('p', null, [trip.my_help.detail, date(trip.my_help.opened)].filter(Boolean).join(' · ')),
                            trip.my_help.location && button(label('Revoke location sharing'), () => act('revoke', 'remove location'))),
                        h('p', null, 'Guide · ' + trip.guide + ' · ', h('a', { href: tel(trip.contact) }, trip.contact)),
                        manualControls(h('p', null, label('Was Wisper helpful on this trip?')),
                            button(label('Yes'), () => act('feedback', 'positive')), button(label('No'), () => act('feedback', 'negative'))))),
                    panel('metrics', () => trip && h(React.Fragment,null,
                        h('div',{className:'stats-row'},...Object.entries(trip.metrics||{}).map(([name,value])=>h('div',{key:name,className:'stat-card'},h('div',{className:'stat-value'},value),h('div',{className:'stat-label'},name)))),
                        role === 'guide' && manualControls(
                            h('p', null, label('Was Wisper helpful on this trip?')),
                            button(label('Yes'), () => act('feedback', 'positive')), button(label('No'), () => act('feedback', 'negative')),
                            form([field('before', 'Coordination minutes before', 'number'), field('after', 'Coordination minutes now', 'number')], 'Save comparison', f => act('coordination', 'minutes', f))))))))
    );
}
ReactDOM.createRoot(document.querySelector('#root')).render(h(App));
