const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

function mount(platform, account = null, supported = true) {
    const state = [], refs = [], handlers = {};
    let stateIndex, refIndex, tree, microphone, effects;
    const context = {
        navigator: {platform}, localStorage: {lang: 'en'},
        sessionStorage: {getItem: key => key === 'account' ? JSON.stringify(account) : null},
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
                return [state[index], value => { state[index] = value; }];
            },
            useRef(initial) {
                const index = refIndex++;
                return refs[index] ??= {current: initial};
            },
            useEffect(callback, dependencies) {
                if (dependencies === undefined) effects.push(callback);
            }
        },
        ReactDOM: {createRoot: () => ({render: element => { context.component = element.type; }})}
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
