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
            connect();
            return () => { active = false; clearTimeout(retry); socket.close(); };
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
        setLang(v); localStorage.lang = v; if(role === 'tourist' && account)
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
    useEffect(() => { voiceDraft.current = null; setPlan(null); }, [account?.token, trip?.code]);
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
        remember('user', text);
        const session = account.token, selected = trip?.code;
        const valid = () => activeToken.current === session && document.querySelector('[data-assistant-trip]')?.dataset.assistantTrip === (selected || '');
        const navigation = text.toLowerCase().replace(/[.!?]+$/, '').replace(/^(?:open|show|go to|switch to) (?:the )?/, '');
        const tab = sidebarItems.find(([id,title]) => navigation === id || navigation === title.toLowerCase());
        const view = navigation.match(/^(month|week|day)(?: view)?$/);
        const dateCommand = navigation.match(/^(?:calendar (?:on |for )?)?(today|tomorrow|yesterday|\d{4}-\d{2}-\d{2})$/);
        if(tab || view || dateCommand) {
            voiceDraft.current = null;
            setActiveTab(tab ? tab[0] : 'calendar');
            if(view) setCalendarView(view[1]);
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
                if(b.closest('.assistant-panel, .calendar-grid, .week-grid, .day-timeline')) continue;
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
            const choices = entries.slice(0,149).map((e,i) => ({id:String(i), label:e.label,
                fields:e.select ? [{name:'value',type:'text',required:true}] : e.edit ? [{name:'value',type:e.edit.type,required:true}] : e.inputs?.map(v => ({name:v.name, required:v.required, type:v.type})),
                options:e.select ? [...e.select.options].map(o => o.textContent) : undefined}));
            if(trip && role !== 'agency') choices.push({id:'travel',label:'Plan itinerary, delay, translate or ask trip question'});
            if(!config.assistant && trip && role !== 'agency') return await request(text);
            const r = await api('assistant', session, {text, choices, code:selected, history:turns.slice(-12).map(t => ({...t,text:t.text.slice(0,2000)})), timezone:Intl.DateTimeFormat().resolvedOptions().timeZone, language:lang, today:localDateTime(Date.now()/1000).slice(0,10), draft:prior?.data});
            if(!valid()) return;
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
        ? [['calendar','Calendar'],['trips','Trips & creation'],['guides','Guides & roster'],['alerts','Group & help alerts'],['metrics','Metrics & analytics']]
        : role === 'guide'
        ? [['calendar','Calendar'],['itinerary','Itinerary & planning'],['announcements','Announcements & alerts'],['alerts','Group & help inbox'],['translation','Two-way translation'],['metrics','Feedback & metrics']]
        : role === 'tourist'
        ? [['calendar','Calendar'],['itinerary','Itinerary & next stop'],['translation','Two-way translation'],['updates','Updates & reminders'],['help','Help & feedback']]
        : [];
    function calendarNode() {
        const cursor = new Date(calendarCursor);
        const scoped = role === 'agency' ? trips : trip ? [trip] : [];
        const events = [];
        const colors = {'Sightseeing':'#26745d', Meal:'#985311', Shopping:'#9c4981', Travel:'#3579a0',
            'Meeting Point':'#6844ae', 'Free Time':'#527325', 'Help Alert':'#bd313d'};
        for(const owner of scoped) {
            const add = (item, status) => events.push({...item, owner, status});
            for(const stop of owner.stops) {
                const status = ['Cancelled','Completed','Planning'].includes(owner.status) ? owner.status :
                    stop.end*1000 <= now ? 'Completed' : stop.at*1000 <= now ? 'Active' : 'Upcoming';
                add(stop,status);
            }
            for(const batch of owner.batch_proposals || []) {
                for(const stop of batch.items) add({...stop,place:batch.destination+' · '+stop.place},'Planning');
            }
            for(const alert of Object.values(owner.help_requests || (owner.my_help ? [owner.my_help] : []))) {
                add({at:alert.opened,end:alert.opened,place:'Help · '+alert.status,kind:'Help Alert'}, alert.status==='Open'?'Active':'Completed');
            }
        }
        events.sort((a,b)=>a.at-b.at);
        const move = step => {
            const d = new Date(cursor);
            if(calendarView==='month') d.setMonth(d.getMonth()+step,1);
            else d.setDate(d.getDate()+step*(calendarView==='week'?7:1));
            setCalendarCursor(d);
        };
        const month = calendarView==='month', week = calendarView==='week';
        const start = new Date(cursor);
        if(month) start.setDate(1);
        if(month || week) start.setDate(start.getDate()-start.getDay());
        start.setHours(0,0,0,0);
        function dayCell(index) {
            const d = new Date(start);
            d.setDate(d.getDate()+index);
            const tomorrow = new Date(d);
            tomorrow.setDate(d.getDate()+1);
            const dayKey = localDateTime(d.getTime()/1000).slice(0,10);
            const dayEvents = events.filter(e=>e.at*1000<tomorrow && (e.end*1000>d || e.at*1000>=d));
            const tripsToday = scoped.filter(t=>t.start<=dayKey && t.end>=dayKey);
            const block = e => h('div',{key:[e.owner.code,e.id,e.at,e.place].join('/'),className:'time-block status-'+e.status},
                h('strong',null,time(e.at)+(e.end>e.at?' – '+time(e.end)+' · '+Math.round((e.end-e.at)/60)+' min':'')),
                h('div',null,e.place),h('small',{style:{color:colors[e.kind]}},[e.kind,e.status,e.owner.name].filter(Boolean).join(' · ')));
            return h('section',{key:index,className:'calendar-cell'},
                button(d.toLocaleDateString(dateLocale,month?{day:'numeric'}:{weekday:'short',month:'short',day:'numeric'}),()=>{setCalendarCursor(d);setCalendarView('day');},{'data-voice-ignore':''}),
                ...tripsToday.map(t=>h('div',{key:t.code,className:'trip-block status-'+t.status},[t.name,t.guide,t.status].join(' · '))),
                ...(week ? Array.from({length:24},(_,hour)=>h('div',{key:hour,className:'hour-slot'},h('small',null,String(hour).padStart(2,'0')+':00'),
                    ...dayEvents.filter(e=>new Date(Math.max(e.at*1000,d.getTime())).getHours()===hour).map(block))) : dayEvents.map(block)),
                !month && !week && !dayEvents.length && h('p',null,'No scheduled stops.'));
        }
        return h(React.Fragment,null,h('div',{className:'calendar-header'},
            h('h2',null,cursor.toLocaleDateString(dateLocale,{month:'long',year:'numeric'})),
            h('div',{className:'calendar-nav'},button('Previous',()=>move(-1)),button('Today',()=>setCalendarCursor(new Date())),button('Next',()=>move(1))),
            h('input',{type:'date','aria-label':'Calendar date',value:localDateTime(cursor.getTime()/1000).slice(0,10),onChange:e=>{if(e.target.value)setCalendarCursor(new Date(e.target.value+'T12:00:00'));}}),
            h('div',{className:'calendar-view-switch'},...['month','week','day'].map(v=>button(v,()=>setCalendarView(v),{key:v,className:v===calendarView?'active':''})))),
            h('div',{className:month?'calendar-grid':week?'week-grid':'day-timeline'},
                month && ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(v=>h('strong',{key:v,className:'day-header'},v)),
                ...Array.from({length:month?42:week?7:1},(_,i)=>dayCell(i))));
    }
    function panel(id, render) {
        if (!sidebarItems.some(([tab]) => tab === id)) return null;
        return h('section', {className:'section-card', hidden:activeTab !== id, 'data-section':id}, render());
    }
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
        ...(trip.batch_proposals || []).map(batch => h('article', {key:batch.id},
            h('b', null, 'New batch · ' + batch.destination),
            ...batch.items.map(stop => h('p', {key:stop.id}, date(stop.at) + ' · ' + stop.place)),
            role === 'agency' && button('Create trip for ' + batch.destination, () => act('create_batch', batch.id)))),
        h('h2', null, label('Group status')),
        h('p', null, trip.members.join(', ') || label('No travellers yet')),
        ...Object.entries(trip.help_requests || {}).sort((a, b) => a[1].status.localeCompare(b[1].status)).map(([id, r]) => h('article', { key: id },
            h('b', null, r.name + ' · ' + label(r.status)),
            h('p', null, date(r.opened)),
            r.detail && h('p', null, r.detail),
            r.phone && h('a', { href: 'tel:' + r.phone.replace(/[^+0-9]/g, '') }, label('Call traveller')),
            r.location && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.location.join(',')), target: '_blank', rel: 'noreferrer' },
                label('View shared location')
            ),
            role === 'guide' && r.status === 'Open' && button(label('Mark resolved'), () => act('resolve', id))
        )),
        ...Object.entries(trip.receipts || {}).map(([name, value]) => h('article', { key: name }, (value.name || name) + ' received · ' + (value.message || value)))
    );
    return h(React.Fragment, null,
        !account && h('header', null, h('strong', null, 'Wisper'), role ? button(label('Switch dashboard'), leave) : label('Group travel')),
        !account && h('h1', null, label(roles[role]?.[0] || 'Travel together.')),
        !role && h('p', null, label('Tap the microphone and choose a role by saying agency, guide, or tourist.')),
        !account && button(listening ? 'Stop listening' : label('Talk to Wisper') + ' · ' + shortcutLabel, wake,
            {className:'mic', 'aria-pressed':listening, 'aria-keyshortcuts':'Control+Alt+W',
                'data-assistant-trip':trip?.code || '', 'data-voice-ignore':''}),
        role && !account && h('p', null, label('Tap the microphone for each answer. Say your access code or say register. For a mixed-case key, say spell and use capital, dash, or underscore.')),
        cards,
        entry,
        banner && h('aside', { className: 'banner' }, banner),
        h('div', { role: 'status', 'aria-live': 'polite' }, message),
        account && manual && h('form', {'data-voice-ignore':'', onSubmit:e=>{e.preventDefault();voiceTask(cmd);setCmd('');}},
            h('input',{value:cmd,onChange:e=>setCmd(e.target.value),'aria-label':'Voice request',placeholder:label('Type a request'),required:true,maxLength:2000}),
            h('button',{type:'submit',className:'btn-primary'},label('Send typed request'))),
        account && h('div',{className:'app-layout','data-assistant-trip':trip?.code || ''},
            h('aside',{className:'sidebar'},
                h('div',{className:'sidebar-brand'},h('strong',null,'Wisper'),h('small',null,role)),
                h('nav',{className:'sidebar-nav'},...sidebarItems.map(([id,title])=>h('button',{key:id,type:'button',className:'sidebar-item'+(activeTab===id?' active':''),onClick:()=>setActiveTab(id)},
                    h('span',{className:'icon'},id==='calendar'?'◫':id==='trips'||id==='itinerary'?'▤':id==='guides'?'◎':id==='alerts'?'!':id==='metrics'?'▥':id==='translation'?'文':'◇'),
                    h('span',null,title)))),
                h('div',{className:'sidebar-user'},
                    h('div',{className:'avatar'},role[0].toUpperCase()),
                    h('div',{className:'info'},h('div',null,roles[role][0]),h('small',null,offline?'Offline':'Connected')),
                    h('button',{type:'button','aria-label':'Switch dashboard',onClick:leave},'×'))),
            h('div',{className:'main-area'},
                h('header',{className:'topbar'},
                    h('div',{className:'page-title'},sidebarItems.find(x=>x[0]===activeTab)?.[1]||'Calendar'),
                    selectLanguage(lang,label('Your language'),changeLang),
                    trip&&h('select',{'aria-label':'Active trip',value:trip.code,onChange:e=>setCode(e.target.value)},...trips.map(t=>h('option',{key:t.code,value:t.code},t.name))),
                    h('button',{type:'button',className:'mic-btn','aria-label':'Talk to Wisper','aria-pressed':listening,onClick:wake},listening?'■':'●'),
                    h('button',{type:'button',onClick:()=>setManual(!manual)},label(manual?'Hide typed requests':'Use typed requests'))),
                h('main',{className:'content'},
                    activeTab==='calendar'&&calendarNode(),
                    panel('trips', () => h(React.Fragment,null,
                        agency, trip && h(React.Fragment,null,role !== 'tourist' && h('p', null,
                    label('Tourist code') + ' · ' + trip.code,
                    button(
                        label('Copy'),
                        () => navigator.clipboard.writeText(trip.code).then(() => status('Code copied')).catch(() => status(trip.code))
                    )
                ),role === 'agency' && h('details', null,
                    h('summary', null, label('Trip management')),
                    ...['Planning', 'Active', 'Completed', 'Cancelled'].map(v => button(v, () => act('status', v), { key: v })),
                    h('h3', null, label('Changes')),
                    ...trip.history.slice(-8).reverse().map((v, i) => h('article', { key: i }, date(v.at) + ' · ' + v.action + ' · ' + v.description)),
                    h('h3', null, label('Trip measures')),
                    Object.entries(trip.metrics).map(([label, v]) => h('article', { key: label }, label + ' · ' + v)),
                    button(
                        'Download trip export',
                        () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' })); a.download = trip.code + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
                    )
                )))),
                    panel('guides', () => h(React.Fragment,null,
                        trip && h(React.Fragment,null,role === 'agency' && h('details', null,
                    h('summary', null, label('Guide access and assignment')),
                    h('p', null, label('Guide code') + ' · ' + trip.guide_code),
                    form(
                        [field('guide', label('Guide name')), field('contact', label('Guide phone'), 'tel')],
                        label('Assign guide'),
                        f => act('assign', f.guide, f)
                    )
                ), ...guides.map(name=>h('article',{key:name},name+' · '+trips.filter(t=>t.guide===name).map(tripLabel).join(', ')))))),
                    panel('itinerary', () => h(React.Fragment,null,
                        trip && h(React.Fragment,null,plan && h(Draft,{plan,setPlan,approve}),current && h('article', null,
                    h('small', null, label('Current activity')),
                    h('h2', null, current.place),
                    current.instructions
                ),
                h('h2', null, label('Next meeting')),
                next && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(next.place + ' ' + trip.destination), target: '_blank', rel: 'noreferrer' },
                    label('Directions')
                ),
                h('p', null, next ? next.place + ' · ' + date(next.at) : words[8]),role === 'guide' && h('section', null,
                    h('h2', null, label('Add a scheduled stop')),
                    form(
                        [field('place', label('Meeting point')), field('at', label('Time'), 'datetime-local')],
                        label('Review stop'),
                        f => setPlan({ items: [{ place: f.place, at: new Date(f.at).getTime() / 1000, minutes: 45, instructions: '' }] })
                    )),h('h2', null, label('Itinerary')),
                ...trip.stops.map(s => h('article', { key: s.id },
                    h('small', null,
                        date(s.at) + ' – ' + time(s.end) + ' · ' + label(s.status)
                    ),
                    h('div', null, s.place),
                    h('p', null, s.instructions),
                    role === 'tourist' && s.status !== 'Upcoming' && h('details', null,
                        h('summary', null, label('Log attendance')),
                        ...['on time', 'late', 'missed'].map(v => button(label(v), () => act('attendance', v, { stop: s.id }), { key: v }))
                    )
                ))))),
                    panel('announcements', () => h(React.Fragment,null,
                        form([field('message',label('Group announcement'))],label('Send announcement'),f=>act('announce',f.message)),trip && h('h2', null, label('Group updates')),
                ...(trip?.alerts || []).slice(-5).reverse().map((a, i) => h('article', { key: i }, label(localizedAlert(a, lang)))))),
                    panel('alerts', () => h(React.Fragment,null,
                        staff)),
                    panel('translation', () => h(React.Fragment,null,
                        voice)),
                    panel('updates', () => h(React.Fragment,null,
                        trip && h(React.Fragment,null,h('h2', null, label('Group updates')),
                ...trip.alerts.slice(-5).reverse().map((a, i) => h('article', { key: i }, label(localizedAlert(a, lang)))),...(trip.reminders || []).map(r=>h('article',{key:r.id},date(r.at)+' · '+r.place))))),
                    panel('help', () => h(React.Fragment,null,
                        trip && h(React.Fragment,null,button(label('Help'),help,{className:'help'}),role === 'tourist' && trip.my_help && h('article', null,
                    label('Your help request') + ' · ' + label(trip.my_help.status),
                    h('p', null, [trip.my_help.detail, date(trip.my_help.opened)].filter(Boolean).join(' · ')),
                    trip.my_help.location && button(label('Revoke location sharing'), () => act('revoke', 'remove location'))
                ),
                role !== 'agency' && h('details', null,
                    h('summary', null, label('Trip feedback')),
                    h('p', null, label('Was Wisper helpful on this trip?')),
                    button(label('Yes'), () => act('feedback', 'positive')),
                    button(label('No'), () => act('feedback', 'negative')),
                    role === 'guide' && form(
                        [field('before', 'Coordination minutes before', 'number'), field('after', 'Coordination minutes now', 'number')],
                        'Save comparison',
                        f => act('coordination', 'minutes', f)
                    )
                ),h('p', null,
                    'Guide contact · ',
                    h('a', { href: 'tel:' + trip.contact.replace(/[^+0-9]/g, '') }, trip.contact)
                )))),
                    panel('metrics', () => h(React.Fragment,null,
                        trip && h(React.Fragment,null,...Object.entries(trip.metrics||{}).map(([name,value])=>h('article',{key:name},name+' · '+value)),role !== 'agency' && h('details', null,
                    h('summary', null, label('Trip feedback')),
                    h('p', null, label('Was Wisper helpful on this trip?')),
                    button(label('Yes'), () => act('feedback', 'positive')),
                    button(label('No'), () => act('feedback', 'negative')),
                    role === 'guide' && form(
                        [field('before', 'Coordination minutes before', 'number'), field('after', 'Coordination minutes now', 'number')],
                        'Save comparison',
                        f => act('coordination', 'minutes', f)
                    )
                )))),
                    trip && role !== 'agency' && (config.push ? button(
                    label(trip.notifications_enabled ? 'Background notifications enabled' : 'Enable background notifications'),
                    async () => {
                        try {
                            const subscription = await enablePush(config.push);
                            if(await act('subscribe', 'push', { subscription }))
                                status(label('Background notifications enabled'));
                        }
                        catch(e) {
                            status(e.message);
                        }
                    }
                ) : h('p', null, label('Background notifications are not configured.'))))),
            h('aside',{className:'assistant-panel','aria-label':'Trip assistant'},
                h('div',{className:'assistant-header'},h('h3',null,'Trip assistant'),h('span',{className:'dot-live'})),
                h('div',{className:'chat-messages',role:'log',ref:chatLog},
                    turns.length?turns.map((turn,i)=>h('div',{key:i,className:'chat-msg '+turn.role},h('span',{className:'msg-label'},turn.role==='user'?'You':'Wisper'),turn.text)):
                    h('div',{className:'chat-msg assistant'},h('span',{className:'msg-label'},'Wisper'),'Ask about your trip or tell Wisper what you need.')),
                h('div',{className:'chat-actions'},h('button',{type:'button',className:listening?'active':'',onClick:wake},listening?'Stop':'Talk'),h('button',{type:'button',className:handsFree?'active':'',onClick:()=>{setHandsFree(!handsFree);stopPlayback();if(handsFree)recognition.current?.abort();else if(!recognition.current)mic(voiceTask);}},handsFree?'End hands-free':'Hands-free')),
                h('form',{className:'chat-input','data-voice-ignore':'',onSubmit:e=>{e.preventDefault();voiceTask(cmd);setCmd('');}},h('input',{value:cmd,onChange:e=>setCmd(e.target.value),placeholder:'Ask Wisper...',maxLength:2000}),h('button',{type:'submit','aria-label':'Send request'},'›'))),
            )
    );
}
ReactDOM.createRoot(document.querySelector('#root')).render(h(App));
