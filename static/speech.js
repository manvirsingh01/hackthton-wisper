async function recordSpeech(token, language, onResult, onError, onEnd) {
    if (!window.MediaRecorder?.isTypeSupported('audio/webm;codecs=opus'))
        throw Error('This browser cannot record WebM audio. Type your request below.');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 48000, noiseSuppression: true } });
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' }), chunks = [];
    let cancelled = false;
    const stop = () => { if (recorder.state !== 'inactive')
        recorder.stop(); };
    const timer = setTimeout(stop, 20000);
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = async () => {
        clearTimeout(timer);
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
