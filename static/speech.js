async function recordSpeech(token, language, onResult, onError, onEnd) {
    if (!window.MediaRecorder?.isTypeSupported('audio/webm;codecs=opus'))
        throw Error('This browser cannot record WebM audio. Type your request below.');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 48000, noiseSuppression: true } });
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' }), chunks = [];
    let cancelled = false;
    const stop = () => { if (recorder.state !== 'inactive')
        recorder.stop(); };
    const timer = setTimeout(stop, 20000);
    // End a conversational turn after the speaker pauses. The time limit also
    // covers noisy rooms and browsers without a working audio analyser.
    let context, poll;
    try {
        context = new AudioContext();
        const analyser = context.createAnalyser();
        context.createMediaStreamSource(stream).connect(analyser);
        const samples = new Float32Array(analyser.fftSize);
        let lastSpeech = 0;
        poll = setInterval(() => {
            analyser.getFloatTimeDomainData(samples);
            const rms = Math.sqrt(samples.reduce((sum, n) => sum + n*n, 0) / samples.length);
            if(rms > 0.018) lastSpeech = performance.now();
            else if(lastSpeech && performance.now() - lastSpeech > 1400) stop();
        }, 120);
    } catch { /* Manual stop and the recording limit remain available. */ }
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = async () => {
        clearTimeout(timer);
        clearInterval(poll);
        context?.close().catch(() => {});
        stream.getTracks().forEach(t => t.stop());
        try {
            if (cancelled)
                return;
            const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
            let binary = '';
            for (let i = 0; i < bytes.length; i += 8192)
                binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
            const text = await api('speech', token, { mode: 'listen', language, audio: btoa(binary) });
            if (!cancelled)
                onResult(text);
        }
        catch (e) {
            onError(e.message);
        }
        finally {
            onEnd();
        }
    };
    recorder.start();
    return { stop, abort: () => { cancelled = true; stop(); } };
}
async function enablePush(publicKey) {
    if (!publicKey)
        throw Error('Background push key not set. Reminders appear here while your dashboard is open.');
    if (!('PushManager' in window))
        throw Error('Background notifications unavailable in this browser.');
    const registration = await navigator.serviceWorker.ready;
    const raw = atob(publicKey.replace(/-/g, '+').replace(/_/g, '/'));
    const sub = await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, c => c.charCodeAt(0)) });
    return sub.toJSON();
}
