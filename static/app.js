const h = React.createElement, { useState, useEffect, useRef } = React;
const languages = { en: 'English', hi: 'हिन्दी', pa: 'ਪੰਜਾਬੀ', ta: 'தமிழ்', te: 'తెలుగు', kn: 'ಕನ್ನಡ', mr: 'मराठी', bn: 'বাংলা' };
const roles = { agency: ['Travel agency', 'Create trips and assign guides.'], guide: ['Guide', 'Plan stops and update your group.'], tourist: ['Tourist', 'Find your group and your next stop.'] };
const button = (label, fn, props = {}) => h('button', { type: 'button', onClick: fn, ...props }, label);
const field = (name, label, type = 'text') => h('input', { key: name, name, type, placeholder: label, 'aria-label': label, required: true, maxLength: 500 }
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
    const recognition = useRef(null), receipts = useRef(new Set()), previousAlerts = useRef(null);
    const trip = trips.find(t => t.code === code) || trips[0], next = trip?.stops.find(s => s.kind === 'Meeting Point' && s.at * 1000 > now) || trip?.stops.find(s => s.at * 1000 > now), words = phrases[lang];
    const date = n => new Date(n * 1000).toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
    async function speak(text, language = lang) {
        status(text); if(config.tts && account) {
            try {
                const audio = await api('speech', account.token, { mode: 'speak', language, text });
                await new Audio('data:audio/mpeg;base64,' + audio).play();
                return;
            }
            catch { }
        } if(window.speechSynthesis) {
            const u = new SpeechSynthesisUtterance(text);
            u.lang = language + '-IN';
            speechSynthesis.speak(u);
        }
    }
    function leave() { if(account) api("logout", account.token, {}).catch(() => { }); clearTimeout(idle.current); setConversation(false); setBanner(''); sessionStorage.removeItem('pending'); recognition.current?.abort(); window.speechSynthesis?.cancel(); sessionStorage.removeItem('account'); sessionStorage.removeItem('itineraries'); setAccount(null); setTrips([]); setCode(''); setRole(''); setPlan(null); setCmd(''); status(''); receipts.current.clear(); previousAlerts.current = null; }
    useEffect(
        () => { localStorage.removeItem('trips'); fetch('/api/config').then(r => r.json()).then(setConfig).catch(() => { }); navigator.serviceWorker?.register('/sw.js'); const tick = setInterval(() => setNow(Date.now()), 10000); return () => clearInterval(tick); },
        []
    );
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
        }
        catch(e) {
            status(e.message);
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
            const text = trip.alerts[idx - 1], local = localizedAlert(text, lang);
            async function announce() {
                let result = local;
                if(lang !== 'en' && text === local) {
                    try {
                        result = await api('translate', account.token, { q: text, source: 'en', target: lang });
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
        if(listening) {
            recognition.current?.stop();
            return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if(config.stt && account) {
            listen(true);
            try {
                recognition.current = await recordSpeech(
                    account.token,
                    source,
                    text => {
                        setCmd(text); if(typeof callback === 'function')
                            callback(text);
                        else
                            status('Review your words below.');
                    },
                    status,
                    () => listen(false)
                );
            }
            catch(e) {
                listen(false);
                status(e.message);
            }
            return;
        }
        if(!SR) {
            status('Voice input unavailable in this browser · cloud key not set. Type your request below.');
            return;
        }
        const r = new SR;
        recognition.current = r;
        r.lang = source + '-IN';
        r.onresult = e => {
            const item = e.results[0][0]; if(item.confidence > 0 && item.confidence < 0.45) {
                status(words[7]);
                return;
            } setCmd(item.transcript); if(typeof callback === 'function')
                callback(item.transcript);
            else
                status('Review your words below.');
        };
        r.onerror = () => status(words[7]);
        r.onend = () => listen(false);
        try {
            r.start();
            listen(true);
        }
        catch {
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
        let location;
        const value = 'Please help me rejoin the group.';
        if(navigator.geolocation && confirm('Share your location only with your guide?')) {
            try {
                const p = await new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(ok, fail, { timeout: 8000 }));
                location = [p.coords.latitude, p.coords.longitude];
            }
            catch { }
        }
        if(await act('help', value, { location }) === true)
            status('Help request sent to your guide.');
    }
    function conversationTurn(source, to) {
        const renew = () => { clearTimeout(idle.current); idle.current = setTimeout(() => { setConversation(false); act('conversation', 'end'); }, 300000); };
        renew();
        mic(text => { renew(); translate(text, source, to); }, source);
    }
    async function request() {
        let intent = role === 'guide' ? (/\d+\s*(min|मिनट)/i.test(cmd) ? 'adjust_schedule' : 'plan_trip') : /help|lost|separated/i.test(cmd) ? 'request_help' : /meet|next|where/i.test(cmd) || normalizePhrase(cmd) === normalizePhrase(words[0]) ? 'ask_question' : 'unrecognized';
        let parsed;
        if(config.nlu && cmd.trim()) {
            try {
                parsed = await api('interpret', account.token, { text: cmd });
                intent = parsed.intent || 'unrecognized';
            }
            catch {
                status('Using local language rules.');
            }
        }
        if(cmd.trim())
            act('voice', cmd, { intent, language: lang });
        if(parsed?.intent === 'unknown')
            return speak(words[7]);
        if(parsed?.intent === 'translate')
            return translate();
        if(role === 'tourist' && parsed?.intent === 'request_help')
            return help();
        if(role === 'tourist' && parsed?.intent === 'ask_question')
            return speak(next ? words[4] + ' ' + next.place + ' · ' + date(next.at) : words[8]);
        if(role === 'guide' && parsed?.intent === 'adjust_schedule' && Number(parsed.minutes) > 0) {
            setPlan({ delay: String(parsed.minutes) });
            return;
        }
        if(!cmd.trim())
            return status(words[7]);
        if(role === 'tourist') {
            if(normalizePhrase(cmd) === normalizePhrase(words[1]) || /help|separated|lost/i.test(cmd))
                return help();
            if(normalizePhrase(cmd) === normalizePhrase(words[0]) || /meet|next|where|समय|कहाँ|kitne|kahan/i.test(cmd))
                return speak(next ? words[4] + ' ' + next.place + ' · ' + date(next.at) : words[8]);
            return speak(words[7]);
        }
        const delay = cmd.match(/(\d+)\s*(?:min|मिनट|मिनिट|ਮਿੰਟ|நிமிட|నిమిష|ನಿಮಿಷ|মিনিট)/i);
        if(delay) {
            setPlan({ delay: delay[1] });
            return;
        }
        const source = Array.isArray(parsed?.stops) && parsed.stops.length ? parsed.stops.join(', ') : cmd;
        const items = draftItinerary(source, trip, dayStart);
        try {
            const conditions = await api('conditions', account.token, { points: items.map(s => s.place), destination: trip.destination });
            let shift = 0;
            conditions.routes.forEach((route, i) => { shift += (route.minutes - 30) * 60; items[i + 1].at += shift; items[i + 1].instructions = route.minutes + ' min transit · ' + route.label; });
            status('Weather · ' + conditions.weather);
        }
        catch {
            status('Travel time and weather (simulated)');
        }
        if(items.length)
            setPlan({ items });
        else
            status(words[7]);
    }
    async function approve() {
        const result = await act(plan.delay ? 'delay' : 'approve', plan.delay || 'Approve itinerary', { items: plan.items }); if(result) {
            setPlan(null);
            setCmd('');
            if(result === true)
                status('Itinerary updated for your group.');
        }
    }
    const current = trip?.stops.find(s => s.status === 'Current');
    const cards = !role && h('div', { className: 'roles' },
        ...Object.entries(roles).map(([id, [label, description]]) => button(
            h(React.Fragment, null, h('b', null, label + ' ↗'), description),
            () => setRole(id),
            { className: 'role', key: id }
        ))
    );
    const entry = role && !account && h('section', null,
        selectLanguage(lang, 'Your language', changeLang),
        role === 'tourist' && button(
            'Say your language',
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
                role === 'agency' ? 'Agency password' : 'Joining code',
                role === 'agency' ? 'password' : 'text'
            ), ...(role === 'tourist' ? [field('name', 'Your name'), h('input', { key: 'phone', name: 'phone', type: 'tel', placeholder: 'Phone for guide (optional)', 'aria-label': 'Phone for guide (optional)' }
            )] : [])],
            'Open dashboard',
            login
        ),
        demo && h('p', null, 'Sample access · ' + ({ agency: 'demo', guide: 'GUIDE-JAIPUR', tourist: 'JAIPUR' }[role]))
    );
    const guides = Array.from(new Set(trips.map(t => t.guide))).sort();
    const agency = role === 'agency' && h('section', null,

        h('details', { open: !trips.length || undefined },

            h('summary', null, 'Create a trip'),

            form(
                [
                    field('name', 'Trip name'), field('destination', 'Destination'),
                    h('label', { key: 'start' }, 'Start date', field('start', 'Start date', 'date')),
                    h('label', { key: 'end' }, 'End date', field('end', 'End date', 'date')),
                    h('input', { key: 'guide', name: 'guide', list: 'guide-roster', placeholder: 'Choose or enter guide', required: true, 'aria-label': 'Guide name' }
                    ),
                    field('contact', 'Guide phone', 'tel')
                ],
                'Create trip',
                f => act('create', f.name, f)
            )

        ),

        h('datalist', { id: 'guide-roster' }, ...guides.map(name => h('option', { key: name, value: name }))),

        h('details', null,
            h('summary', null, 'Guide roster'),
            ...guides.map(name => h('article', { key: name },

                h('b', null, name),
                h('div', null, trips.filter(t => t.guide === name).map(t => t.name).join(' · '))
            ))
        ),

        trip && h('label', null,
            'Trip ',
            h('select', { 'aria-label': 'Active trip', value: trip.code, onChange: e => setCode(e.target.value) },

                ...trips.map(t => h('option', { key: t.code, value: t.code }, t.name + ' · ' + t.status))
            )
        )

    );
    const voice = trip && role !== 'agency' && h('section', null,
        button(
            h(React.Fragment, null,
                h('svg', { viewBox: '0 0 24 24', width: 28, height: 28, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true },
                    h('rect', { x: 9, y: 2, width: 6, height: 13, rx: 3 }),
                    h('path', { d: 'M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8' })
                ),
                listening ? 'Stop' : 'Speak'
            ),
            mic,
            { className: 'mic', 'aria-pressed': listening }
        ),
        h('input', { value: cmd, onChange: e => setCmd(e.target.value), 'aria-label': 'Voice request', placeholder: 'Speak or type your request' }
        ),
        role === 'guide' && h('label', null,
            'Day starts ',
            h('input', { type: 'time', value: dayStart, onChange: e => setDayStart(e.target.value || '09:00') })
        ),
        button('Review request', request),
        plan && h(Draft, { plan, setPlan, approve }),
        h('details', null,
            h('summary', null, 'Two-way translation'),
            conversation ? h('div', null,
                button('Speak ' + languages[lang], () => conversationTurn(lang, target)),
                button('Speak ' + languages[target], () => conversationTurn(target, lang)),
                button(
                    'End conversation',
                    () => { clearTimeout(idle.current); setConversation(false); act('conversation', 'end'); }
                )
            ) : button(
                'Start conversation',
                () => { setConversation(true); act('conversation', 'start', { languages: lang + ' / ' + target }); idle.current = setTimeout(() => setConversation(false), 300000); }
            ),
            selectLanguage(target, 'Translate into', setTarget),
            button('Translate and listen', translate),
            button('Switch speakers', () => { changeLang(target); setTarget(lang); setCmd(''); }),
            h('p', null, 'Offline phrasebook (simulated)'),
            ...words.slice(0, 4).map(p => button(p, () => setCmd(p), { key: p }))
        )
    );
    const staff = trip && role !== 'tourist' && h('section', null,
        h('h2', null, 'Group status'),
        h('p', null, trip.members.join(', ') || 'No travellers yet'),
        ...Object.entries(trip.help_requests || {}).sort((a, b) => a[1].status.localeCompare(b[1].status)).map(([id, r]) => h('article', { key: id },
            h('b', null, r.name + ' · ' + r.status),
            h('p', null, date(r.opened)),
            r.phone && h('a', { href: 'tel:' + r.phone.replace(/[^+0-9]/g, '') }, 'Call traveller'),
            r.location && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.location.join(',')), target: '_blank', rel: 'noreferrer' },
                'View shared location'
            ),
            r.status === 'Open' && button('Mark resolved', () => act('resolve', id))
        )),
        ...Object.entries(trip.receipts || {}).map(([name, value]) => h('article', { key: name }, (value.name || name) + ' received · ' + (value.message || value)))
    );
    return h(React.Fragment, null,
        h('header', null, h('strong', null, 'Wisper'), role ? button('Switch dashboard', leave) : 'Group travel'),
        h('h1', null, roles[role]?.[0] || 'Travel together.'),
        !role && h('p', null, 'Choose your dashboard to get started.'),
        cards,
        entry,
        banner && h('aside', { className: 'banner' }, banner),
        h('div', { role: 'status', 'aria-live': 'polite' }, message),
        account && h(React.Fragment, null,
            offline && h('p', null, 'Offline · saved itinerary'),
            selectLanguage(lang, 'Your language', changeLang),
            agency,
            trip && h('section', null,
                h('h2', null, trip.name),
                h('p', null, [trip.destination, trip.status, trip.start, trip.end].filter(Boolean).join(' · ')),
                h('p', null, 'Guide · ' + trip.guide),
                role !== 'tourist' && h('p', null,
                    'Tourist code · ' + trip.code,
                    button(
                        'Copy',
                        () => navigator.clipboard.writeText(trip.code).then(() => status('Code copied')).catch(() => status(trip.code))
                    )
                ),
                role === 'agency' && h('details', null,
                    h('summary', null, 'Guide access and assignment'),
                    h('p', null, 'Guide code · ' + trip.guide_code),
                    form(
                        [field('guide', 'Guide name'), field('contact', 'Guide phone', 'tel')],
                        'Assign guide',
                        f => act('assign', f.guide, f)
                    )
                ),
                voice,
                current && h('article', null,
                    h('small', null, 'Current activity'),
                    h('h2', null, current.place),
                    current.instructions
                ),
                h('h2', null, 'Next meeting'),
                next && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(next.place + ' ' + trip.destination), target: '_blank', rel: 'noreferrer' },
                    'Directions'
                ),
                h('p', null, next ? next.place + ' · ' + date(next.at) : words[8]),
                role === 'guide' && h('section', null,
                    h('h2', null, 'Add a scheduled stop'),
                    form(
                        [field('place', 'Meeting point'), field('at', 'Time', 'datetime-local')],
                        'Review stop',
                        f => setPlan({ items: [{ place: f.place, at: new Date(f.at).getTime() / 1000, minutes: 45, instructions: '' }] })
                    ),
                    form([field('message', 'Group announcement')], 'Send announcement', f => act('announce', f.message))
                ),
                h('h2', null, 'Itinerary'),
                ...trip.stops.map((s, i) => h('article', { key: i },
                    h('small', null,
                        date(s.at) + ' – ' + new Date(s.end * 1000).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }) + ' · ' + s.status
                    ),
                    h('div', null, s.place),
                    h('p', null, s.instructions),
                    role === 'tourist' && s.status !== 'Upcoming' && h('details', null,
                        h('summary', null, 'Log attendance'),
                        ...['on time', 'late', 'missed'].map(v => button(v, () => act('attendance', v, { stop: s.id }), { key: v }))
                    )
                )),
                h('p', null,
                    'Planning estimates (simulated) · 45-minute visit, 30-minute transit, visiting hours 08:00–18:00.'
                ),
                h('h2', null, 'Group updates'),
                ...trip.alerts.slice(-5).reverse().map((a, i) => h('article', { key: i }, localizedAlert(a, lang))),
                staff,
                role === 'tourist' && trip.my_help && h('article', null,
                    'Your help request · ' + trip.my_help.status,
                    trip.my_help.location && button('Revoke location sharing', () => act('revoke', 'remove location'))
                ),
                role !== 'agency' && h('details', null,
                    h('summary', null, 'Trip feedback'),
                    h('p', null, 'Was Wisper helpful on this trip?'),
                    button('Yes', () => act('feedback', 'positive')),
                    button('No', () => act('feedback', 'negative')),
                    role === 'guide' && form(
                        [field('before', 'Coordination minutes before', 'number'), field('after', 'Coordination minutes now', 'number')],
                        'Save comparison',
                        f => act('coordination', 'minutes', f)
                    )
                ),
                role === 'agency' && h('details', null,
                    h('summary', null, 'Trip management'),
                    ...['Planning', 'Active', 'Completed', 'Cancelled'].map(v => button(v, () => act('status', v), { key: v })),
                    h('h3', null, 'Changes'),
                    ...trip.history.slice(-8).reverse().map((v, i) => h('article', { key: i }, date(v.at) + ' · ' + v.action + ' · ' + v.description)),
                    h('h3', null, 'Trip measures'),
                    Object.entries(trip.metrics).map(([label, v]) => h('article', { key: label }, label + ' · ' + v)),
                    button(
                        'Download trip export',
                        () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' })); a.download = trip.code + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
                    )
                ),
                h('p', null,
                    'Guide contact · ',
                    h('a', { href: 'tel:' + trip.contact.replace(/[^+0-9]/g, '') }, trip.contact)
                ),
                role !== 'agency' && button(
                    'Enable background notifications',
                    async () => {
                        try {
                            await act('subscribe', 'push', { subscription: await enablePush(config.push) });
                        }
                        catch(e) {
                            status(e.message);
                        }
                    }
                ),
                role === 'tourist' && button('Help', help, { className: 'help' })
            )
        )
    );
}
ReactDOM.createRoot(document.querySelector('#root')).render(h(App));
