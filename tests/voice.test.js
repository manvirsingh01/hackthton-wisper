const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

function mount(platform, account = null, supported = true, trips = [], extra = {}) {
    const state = [], refs = [], handlers = {};
    let stateIndex, refIndex, tree, microphone, effects;
    const context = {
        navigator: {platform}, localStorage: {lang: 'en'},
        sessionStorage: {getItem: key => key === 'account' ? JSON.stringify(account) : key === 'itineraries' ? JSON.stringify(trips) : null},
        document: {querySelector: () => ({})},
        window: {
            SpeechRecognition: supported ? class {
                start() { microphone = this; }
                stop() { this.onend(); }
            } : undefined,
            addEventListener: (name, callback) => { handlers[name] = callback; },
            removeEventListener() {}
        },
        React: {
            createElement: (type, props, ...children) => ({type, props, children}),
            useState(initial) {
                const index = stateIndex++;
                if (!(index in state)) state[index] = initial;
                return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value; }];
            },
            useRef(initial) {
                const index = refIndex++;
                return refs[index] ??= {current: initial};
            },
            useEffect(callback, dependencies) {
                if (dependencies === undefined) effects.push(callback);
            }
        },
        ReactDOM: {createRoot: () => ({render: element => { context.component = element.type; }})},
        crypto: {randomUUID: () => 'id-' + Math.random()},
        ...extra
    };
    vm.createContext(context);
    for (const file of ['language', 'speech', 'planner', 'app']) {
        vm.runInContext(fs.readFileSync('static/' + file + '.js', 'utf8'), context);
    }
    function render() {
        stateIndex = refIndex = 0;
        effects = [];
        tree = context.component();
        effects.forEach(run => run());
    }
    function find(predicate, node) {
        if (!node || typeof node !== 'object') return undefined;
        return predicate(node) ? node : node.children?.map(child => find(predicate, child)).find(Boolean);
    }
    function key(overrides = {}) {
        let prevented = false;
        handlers.keydown({
            code: 'KeyW', ctrlKey: true, altKey: true, preventDefault() { prevented = true; },
            getModifierState: () => false, ...overrides
        });
        return prevented;
    }
    render();
    return {render, find: predicate => find(predicate, tree), key, microphone: () => microphone};
}

for (const [platform, label] of [['MacIntel', 'Control + Option + W'], ['Win32', 'Ctrl + Alt + W'], ['Linux x86_64', 'Ctrl + Alt + W']]) {
    test(platform + ' activates voice, ignores repeats and releases the microphone', () => {
        const app = mount(platform);
        assert.ok(app.find(node => node.children?.includes('Talk to Wisper · ' + label)));
        assert.equal(app.key({ctrlKey:false}), false);
        assert.equal(app.key({repeat:true}), false);
        assert.equal(app.microphone(), undefined);
        assert.equal(app.key(), true);
        assert.ok(app.microphone());
        app.key();
        app.render();
        assert.ok(app.find(node => node.children?.includes('Talk to Wisper · ' + label)));
    });
}

test('voice-first dashboard reveals typed requests when capture is unavailable', () => {
    const app = mount('MacIntel', {role:'guide', token:'test'}, false);
    const typedRequest = node => node.props?.['aria-label'] === 'Voice request';
    assert.equal(app.find(typedRequest), undefined);
    assert.equal(app.key(), true);
    app.render();
    assert.ok(app.find(typedRequest));
    app.find(node => node.children?.includes('Hide typed requests')).props.onClick();
    app.render();
    assert.equal(app.find(typedRequest), undefined);
});

for (const role of ['agency', 'guide', 'tourist']) {
    test(role + ' opens its calendar and retains access to other sections', () => {
        const trip = {code:'TEST', name:'City tour', stops:[], alerts:[], contact:'', guide:'Pat',
            members:[], history:[], metrics:{}, receipts:{}, reminders:[]};
        const app = mount('MacIntel', {role, token:'test'}, true, [trip]);
        assert.ok(app.find(node => node.props?.['data-assistant-trip'] === trip.code));
        assert.ok(app.find(node => node.props?.className === 'calendar-grid'));
        const section = role === 'agency' ? 'trips' : 'itinerary';
        assert.equal(app.find(node => node.props?.['data-section'] === section).props.hidden, true);
        const title = {agency:'Trips & creation', guide:'Itinerary & planning', tourist:'Itinerary & next stop'}[role];
        app.find(node => node.type === 'button' && node.children.some(child => child?.children?.includes(title))).props.onClick();
        app.render();
        assert.equal(app.find(node => node.props?.['data-section'] === section).props.hidden, false);
    });
}

function tripWithStops() {
    const start = Math.floor(Date.now() / 1000) + 3600;
    return {code:'TEST', name:'City tour', status:'Active', start:'', end:'', guide:'Pat', contact:'',
        stops:[{id:'a', place:'Fort gate', at:start, end:start + 2700, kind:'Meeting Point', instructions:'Bring water'}],
        alerts:[], members:[], history:[], metrics:{}, receipts:{}, reminders:[],
        help_requests:{x:{name:'Sam', status:'Open', opened:start - 7200, detail:'Lost'}}};
}

function say(app, text) {
    // Typing is a fallback: reveal it the way a user would.
    if (!app.find(node => node.props?.className === 'chat-input')) {
        app.find(node => node.type === 'button' && node.children?.includes('Use typed requests')).props.onClick();
        app.render();
    }
    app.find(node => node.props?.className === 'chat-input').children[0].props.onChange({target:{value:text}});
    app.render();
    app.find(node => node.props?.className === 'chat-input').props.onSubmit({preventDefault() {}});
    app.render();
}

test('calendar shows a colour key, status summary and colour-coded blocks', () => {
    const app = mount('MacIntel', {role:'agency', token:'test'}, true, [tripWithStops()]);
    const legend = app.find(node => node.props?.className === 'calendar-legend');
    assert.ok(legend);
    for (const name of ['Ongoing', 'Upcoming', 'Planning / draft', 'Completed', 'Cancelled', 'Meeting Point', 'Help Alert'])
        assert.ok(app.find(node => node === legend ? false : node.children?.includes(name)) || JSON.stringify(legend).includes(name), name);
    assert.ok(app.find(node => node.props?.className === 'stats-row'));
    assert.ok(app.find(node => /\btoday\b/.test(node.props?.className || '')));
    const block = app.find(node => /time-block status-Upcoming kind-Meeting-Point/.test(node.props?.className || ''));
    assert.ok(block, 'meeting point block is coloured by status and activity');
    assert.ok(app.find(node => /time-block status-Active kind-Help-Alert/.test(node.props?.className || '')));
    block.props.onClick();
    app.render();
    assert.ok(app.find(node => /event-detail/.test(node.props?.className || '')));
});

test('week and day views render hourly time slots', () => {
    const app = mount('MacIntel', {role:'guide', token:'test'}, true, [tripWithStops()]);
    for (const view of ['Week', 'Day']) {
        app.find(node => node.type === 'button' && node.children?.includes(view)).props.onClick();
        app.render();
        assert.ok(app.find(node => node.props?.className === (view === 'Week' ? 'week-grid' : 'day-timeline')));
        assert.ok(app.find(node => node.props?.className === 'hour-slot'));
    }
});

for (const [role, spoken, section] of [['agency', 'open metrics', 'metrics'], ['guide', 'show the translation tab', 'translation'], ['tourist', 'go to help', 'help']]) {
    test(role + ' can open a sidebar section by voice: ' + spoken, () => {
        const app = mount('MacIntel', {role, token:'test'}, true, [tripWithStops()]);
        assert.equal(app.find(node => node.props?.['data-section'] === section).props.hidden, true);
        say(app, spoken);
        assert.equal(app.find(node => node.props?.['data-section'] === section).props.hidden, false);
    });
}

test('saying stop cancels instead of opening the next stop section', () => {
    const app = mount('MacIntel', {role:'tourist', token:'test'}, true, [tripWithStops()]);
    say(app, 'stop');
    assert.equal(app.find(node => node.props?.['data-section'] === 'itinerary').props.hidden, true);
});

function routeTrip(stops) {
    return {...tripWithStops(), help_requests:{}, stops:stops.map(([fromMinutes, toMinutes], i) => {
        const now = Math.floor(Date.now() / 1000);
        return {id:'s' + i, place:'Stop ' + i, at:now + fromMinutes * 60, end:now + toMinutes * 60, kind:'Sightseeing', instructions:''};
    })};
}

test('journey route places the bus by completed stops plus the active stop share', () => {
    // One finished stop, one halfway through, one still ahead.
    const app = mount('MacIntel', {role:'tourist', token:'test'}, true, [routeTrip([[-180, -120], [-30, 30], [60, 105]])]);
    const bar = app.find(node => node.props?.role === 'progressbar');
    assert.equal(bar.props['aria-valuenow'], 50);
    assert.match(bar.props['aria-valuetext'], /1 of 3 stops completed/);
    const route = app.find(node => node.props?.className === 'route');
    assert.ok(Math.abs(route.props.style['--position'] - 1.5) < 0.02);
    const sides = [];
    const collect = node => { if (/route-stop/.test(node?.props?.className || '')) sides.push(node.props.className); node?.children?.forEach(collect); };
    collect(route);
    assert.deepEqual(sides, ['route-stop done left', 'route-stop now right', 'route-stop next left']);
    assert.ok(app.find(node => node.props?.className === 'route-bus'));
});

test('a single-stop journey keeps the bus at that stop and shows its own progress', () => {
    const app = mount('MacIntel', {role:'guide', token:'test'}, true, [routeTrip([[-15, 15]])]);
    assert.equal(app.find(node => node.props?.className === 'route').props.style['--position'], 0);
    assert.equal(app.find(node => node.props?.role === 'progressbar').props['aria-valuenow'], 50);
});

test('the welcome scene is decorative and the idle microphone is calm', () => {
    const app = mount('MacIntel');
    const scenery = app.find(node => node.type?.name === 'Scenery');
    assert.equal(scenery.props.travelling, true, 'the bus drives on the welcome scene');
    const art = scenery.type(scenery.props);
    assert.equal(art.props.className, 'scenery');
    assert.equal(art.props['aria-hidden'], 'true');
    const mic = app.find(node => /\borb\b/.test(node.props?.className || '') && node.props['aria-keyshortcuts']);
    assert.ok(mic);
    assert.doesNotMatch(mic.props.className, /listening/);
});

test('clicking a trip on the calendar opens its details with tabs', () => {
    const trip = {...tripWithStops(), start:new Date().toISOString().slice(0, 10), end:new Date().toISOString().slice(0, 10)};
    const app = mount('MacIntel', {role:'agency', token:'test'}, true, [trip]);
    app.find(node => node.type === 'button' && /trip-block/.test(node.props?.className || '')).props.onClick();
    app.render();
    const drawer = app.find(node => node.props?.role === 'dialog');
    assert.ok(drawer, 'drawer opens');
    for (const tab of ['Overview', 'Itinerary', 'Guide & contact', 'Help & alerts', 'Ask Wisper'])
        assert.ok(app.find(node => node.props?.role === 'tab' && node.children.includes(tab)), tab);
    app.find(node => node.props?.role === 'tab' && node.children.includes('Guide & contact')).props.onClick();
    app.render();
    assert.ok(app.find(node => node.props?.href === 'tel:112'), 'emergency number is one tap away');
    app.find(node => node.props?.['aria-label'] === 'Close trip details').props.onClick();
    app.render();
    assert.equal(app.find(node => node.props?.role === 'dialog'), undefined);
});

test('every role has a live map section that summarises the current plan', () => {
    for (const role of ['agency', 'guide', 'tourist']) {
        const app = mount('MacIntel', {role, token:'test'}, true, [tripWithStops()]);
        say(app, 'open live map');
        assert.ok(app.find(node => node.props?.className === 'map-layout'), role);
        assert.ok(app.find(node => typeof node.children?.[0] === 'string' && node.children[0].startsWith('○ Next: Fort gate')), role);
    }
});

test('the assistant proposes agent steps and runs them only after confirmation', async () => {
    const calls = [];
    const created = {...tripWithStops(), code:'GOA-10DEC-ABCDEFGH', name:'Goa Coastal Escape', start:'2026-12-10', end:'2026-12-13', stops:[]};
    const fetch = async (url, options) => {
        const body = options?.body ? JSON.parse(options.body) : null;
        calls.push([url, body]);
        const reply = url === '/api/assistant'
            ? {action:'answer', values:[], reply:'Here is the plan.', operations:[
                {op:'create_trip', name:'Goa Coastal Escape', destination:'Goa', start:'2026-12-10', end:'2026-12-13',
                    stops:[{at:'2026-12-10T09:00', place:'Baga Beach', kind:'Sightseeing', minutes:90}]},
                {op:'rename_trip', name:'Goa Coastal Escape · Dec 2026'}]}
            : url === '/api/action' ? (body.op === 'create' ? created : {...created, name:body.value}) : {};
        return {ok:true, json:async () => reply};
    };
    const app = mount('MacIntel', {role:'agency', token:'test'}, true, [tripWithStops()], {fetch,
        document:{querySelector:selector => selector === '[data-assistant-trip]' ? {dataset:{assistantTrip:'TEST'}} : null, querySelectorAll:() => []}});
    app.find(node => node.type === 'button' && node.children?.includes('Use typed requests')).props.onClick();
    app.render();
    app.find(node => node.props?.className === 'chat-input').children[0].props.onChange({target:{value:'Create a Goa beach trip for 10 to 13 December'}});
    app.render();
    app.find(node => node.props?.className === 'chat-input').props.onSubmit({preventDefault() {}});
    await new Promise(resolve => setTimeout(resolve, 10));
    app.render();
    const plan = app.find(node => node.props?.className === 'agent-plan');
    assert.ok(plan, 'plan card is shown');
    assert.match(JSON.stringify(plan), /Create “Goa Coastal Escape” in Goa/);
    assert.equal(calls.filter(([url]) => url === '/api/action').length, 0, 'nothing changes before confirmation');
    app.find(node => node.props?.className === 'confirm').props.onClick();
    await new Promise(resolve => setTimeout(resolve, 10));
    const actions = calls.filter(([url]) => url === '/api/action').map(([, body]) => body);
    assert.deepEqual(actions.map(body => body.op), ['create', 'rename']);
    assert.equal(actions[0].items[0].place, 'Baga Beach');
    assert.equal(actions[1].code, created.code, 'later steps target the new trip');
    app.render();
    assert.equal(app.find(node => node.props?.className === 'agent-plan'), undefined);
    assert.ok(app.find(node => node.props?.role === 'dialog'), 'the new trip opens in the details drawer');
});

function recordingFetch(replies = {}) {
    const calls = [];
    const fetch = async (url, options) => {
        const body = options?.body ? JSON.parse(options.body) : null;
        calls.push([url, body]);
        return {ok:true, json:async () => replies[url]?.(body) ?? {...tripWithStops(), ...(body?.op ? {} : {})}};
    };
    return {calls, fetch};
}
const settle = () => new Promise(resolve => setTimeout(resolve, 10));

test('the approval card walks each role through the plan stages', () => {
    const draft = {...tripWithStops(), approval:'Awaiting guide plan', tourist_code:null};
    const guide = mount('MacIntel', {role:'guide', token:'test'}, true, [draft]);
    assert.ok(guide.find(node => node.type === 'button' && node.children?.includes('Submit plan for approval')));
    assert.ok(guide.find(node => node.children?.includes('Issued after approval')), 'no code before approval');
    const pending = {...draft, approval:'Awaiting agency approval', plan_note:'Fort first'};
    const agency = mount('MacIntel', {role:'agency', token:'test'}, true, [pending]);
    assert.ok(agency.find(node => node.type === 'button' && node.children?.includes('Approve plan')));
    assert.ok(agency.find(node => node.children?.includes('📝 Guide’s note: Fort first')));
    const approved = mount('MacIntel', {role:'agency', token:'test'}, true, [{...draft, approval:'Approved', tourist_code:'TEST'}]);
    assert.ok(approved.find(node => node.props?.className === 'join-code' && node.children.includes('TEST')));
});

test('a tourist calls the guide by voice and speech is sent for translation once connected', async () => {
    const {calls, fetch} = recordingFetch();
    const document = {querySelector:() => ({dataset:{assistantTrip:'TEST'}}), querySelectorAll:() => []};
    const app = mount('MacIntel', {role:'tourist', token:'test'}, true, [tripWithStops()], {fetch, document});
    say(app, 'call my guide');
    await settle();
    assert.deepEqual(calls.find(([url]) => url === '/api/action')[1].op, 'call');
    const live = {...tripWithStops(), calls:[{id:'c1', tourist:'me', tourist_name:'Sam', guide:'Pat', started_by:'tourist', status:'active', languages:{tourist:'en', guide:'hi'}, turns:[]}]};
    const onCall = mount('MacIntel', {role:'tourist', token:'test'}, true, [live], {fetch, document});
    say(onCall, 'Where are you standing?');
    await settle();
    assert.deepEqual(calls.at(-1), ['/api/call-say', {call:'c1', text:'Where are you standing?', language:'en'}]);
    say(onCall, 'end call');
    await settle();
    assert.deepEqual([calls.at(-1)[1].op, calls.at(-1)[1].value], ['hangup', 'c1']);
});

test('a ringing call can be answered by saying answer', async () => {
    const {calls, fetch} = recordingFetch();
    const ringing = {...tripWithStops(), calls:[{id:'c2', tourist:'t1', tourist_name:'Meera', guide:'Pat', started_by:'tourist', status:'ringing', languages:{tourist:'hi'}, turns:[]}]};
    const app = mount('MacIntel', {role:'guide', token:'test'}, true, [ringing],
        {fetch, document:{querySelector:() => ({dataset:{assistantTrip:'TEST'}}), querySelectorAll:() => []}});
    assert.ok(app.find(node => node.props?.className === 'call-banner'));
    say(app, 'answer');
    await settle();
    assert.deepEqual([calls.at(-1)[1].op, calls.at(-1)[1].value], ['answer', 'c2']);
});

test('new alerts and approval requests show on the notification bell', () => {
    const trip = {...tripWithStops(), events:[
        {id:'e1', at:1, kind:'alert', text:'Help alert: Sam — lost', audience:['agency']},
        {id:'e2', at:2, kind:'approval', text:'Pat submitted the plan', audience:['agency']}]};
    const app = mount('MacIntel', {role:'agency', token:'test'}, true, [trip]);
    const bell = app.find(node => node.props?.className === 'bell');
    assert.equal(bell.props['aria-label'], 'Notifications, 2 new');
    bell.props.onClick();
    app.render();
    assert.ok(app.find(node => node.props?.className === 'notif-panel'));
    assert.match(JSON.stringify(app.find(node => node.props?.className === 'notif-panel')), /Help alert: Sam — lost/);
});
