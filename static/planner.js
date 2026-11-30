


function localDateTime(timestamp) {
    const d = new Date(timestamp * 1000);
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function draftItinerary(text, trip, dayStart = "09:00") {
    const parts = text.replace(/^\s*(?:one|two|three|\d+)\s+days?\s+in\s+[^,]+,\s*/i, '').split(/\s*(?:,\s*(?:and\s+)?|;|\bthen\b|\band then\b)\s*/i).filter(Boolean);
    const existing = [...trip.stops], result = [];
    const days = Number(text.match(/^(\d+) days?/i)?.[1]) || (/^two days/i.test(text) ? 2 : /^three days/i.test(text) ? 3 : 1);
    for(const [index, part] of parts.entries()) {
        const stop = proposeStop(part, existing);
        if(!stop)
            return [];
        const explicit = /\b\d{1,2}(?::\d{2}|\s*(?:am|pm|baje|बजे))/.test(part);
        if(!explicit && index === 0 && trip.start && !existing.length) {
            stop.at = Math.max(Math.ceil(Date.now() / 60000) * 60, new Date(trip.start + 'T' + dayStart).getTime() / 1000);
        }
        if(!explicit && index > 0) {
            const start = new Date((result[index - 1].at + (result[index - 1].minutes + 30) * 60) * 1000);
            if(index % Math.ceil(parts.length / days) === 0 || start.getHours() >= 18) {
                start.setDate(start.getDate() + 1);
                start.setHours(...dayStart.split(":").map(Number), 0, 0);
            }
            stop.at = start.getTime() / 1000;
        }
        stop.kind = /shop|bazaar|market/i.test(part) ? 'Shopping' : /lunch|dinner|meal/i.test(part) ? 'Meal' : /meet/i.test(part) ? 'Meeting Point' : 'Sightseeing';
        stop.minutes = stop.kind === 'Meal' ? 60 : 45;
        stop.instructions = '';
        existing.push(stop);
        result.push(stop);
    }
    return result;
}
function Draft({ plan, setPlan, approve }) {
    const edit = (index, values) => setPlan({ ...plan, items: plan.items.map((s, i) => i === index ? { ...s, ...values } : s) });
    return h('section', { className: 'draft' },
        h('h3', null,
            plan.delay ? 'Delay all upcoming stops by ' + plan.delay + ' minutes?' : 'Review itinerary draft'
        ),
        plan.items?.map((s, i) => h('fieldset', { key: i },
            h('legend', null, 'Stop ' + (i + 1)),
            h('label', null,
                'Activity',
                h('select', { value: s.kind || 'Sightseeing', onChange: e => edit(i, { kind: e.target.value }) },
                    ...['Travel', 'Sightseeing', 'Meal', 'Shopping', 'Free Time', 'Meeting Point'].map(k => h('option', { key: k }, k))
                )
            ),
            ...[
                ['Meeting point', 'text', s.place, v => ({ place: v })], ['Start time', 'datetime-local', localDateTime(s.at), v => ({ at: new Date(v).getTime() / 1000 })], ['Visit minutes', 'number', s.minutes, v => ({ minutes: Number(v) })], ['Instructions', 'text', s.instructions, v => ({ instructions: v })]
            ].map(([label, type, value, update]) => h('label', { key: label },
                label,
                h('input', {
                    type, value, onChange: e => {
                        if(type !== 'datetime-local' || e.target.value)
                            edit(i, update(e.target.value));
                    }
                }
                )
            ))
        )),
        button('Approve change', approve),
        button('Discard draft', () => setPlan(null))
    );
}
