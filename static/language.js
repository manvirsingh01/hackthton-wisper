// The same phrase index is used for offline translation and localized reminders.
const phrases = {
    en: ['Where is the meeting point?', 'I need help', 'Thank you', 'Where is the station?', 'Meet at', 'Schedule delayed by', 'minutes', 'Please repeat your request', 'No upcoming stops'],
    hi: ['मिलने की जगह कहाँ है?', 'मुझे मदद चाहिए', 'धन्यवाद', 'स्टेशन कहाँ है?', 'यहाँ मिलें', 'कार्यक्रम में देरी', 'मिनट', 'कृपया फिर से कहें', 'कोई अगला पड़ाव नहीं'],
    pa: ['ਮਿਲਣ ਦੀ ਥਾਂ ਕਿੱਥੇ ਹੈ?', 'ਮੈਨੂੰ ਮਦਦ ਚਾਹੀਦੀ ਹੈ', 'ਧੰਨਵਾਦ', 'ਸਟੇਸ਼ਨ ਕਿੱਥੇ ਹੈ?', 'ਇੱਥੇ ਮਿਲੋ', 'ਸਮਾਂ ਬਦਲਿਆ', 'ਮਿੰਟ', 'ਦੁਬਾਰਾ ਕਹੋ', 'ਕੋਈ ਅਗਲਾ ਪੜਾਅ ਨਹੀਂ'],
    ta: ['சந்திக்கும் இடம் எங்கே?', 'எனக்கு உதவி வேண்டும்', 'நன்றி', 'நிலையம் எங்கே?', 'இங்கே சந்திக்கவும்', 'தாமதம்', 'நிமிடங்கள்', 'மீண்டும் சொல்லுங்கள்', 'அடுத்த நிறுத்தம் இல்லை'],
    te: ['కలిసే చోటు ఎక్కడ?', 'నాకు సహాయం కావాలి', 'ధన్యవాదాలు', 'స్టేషన్ ఎక్కడ?', 'ఇక్కడ కలవండి', 'ఆలస్యం', 'నిమిషాలు', 'మళ్ళీ చెప్పండి', 'తదుపరి స్టాప్ లేదు'],
    kn: ['ಭೇಟಿಯ ಸ್ಥಳ ಎಲ್ಲಿದೆ?', 'ನನಗೆ ಸಹಾಯ ಬೇಕು', 'ಧನ್ಯವಾದಗಳು', 'ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?', 'ಇಲ್ಲಿ ಭೇಟಿಯಾಗಿ', 'ವೇಳಾಪಟ್ಟಿ ವಿಳಂಬ', 'ನಿಮಿಷಗಳು', 'ಮತ್ತೆ ಹೇಳಿ', 'ಮುಂದಿನ ನಿಲ್ದಾಣ ಇಲ್ಲ'],
    mr: ['भेटण्याचे ठिकाण कुठे आहे?', 'मला मदत हवी आहे', 'धन्यवाद', 'स्थानक कुठे आहे?', 'येथे भेटा', 'वेळापत्रकाला विलंब', 'मिनिटे', 'पुन्हा सांगा', 'पुढील थांबा नाही'],
    bn: ['দেখা করার জায়গা কোথায়?', 'আমার সাহায্য দরকার', 'ধন্যবাদ', 'স্টেশন কোথায়?', 'এখানে দেখা করুন', 'সময়সূচিতে বিলম্ব', 'মিনিট', 'আবার বলুন', 'পরবর্তী স্টপ নেই']
};
function normalizePhrase(text) { return text.toLocaleLowerCase().replace(/[?.!।]/g, '').trim(); }
function localizedAlert(text, lang) {
    const delay = text.match(/^Schedule delayed by (\d+) minutes$/);
    return delay ? [phrases[lang][5], delay[1], phrases[lang][6]].join(' ') : text;
}
function proposeStop(text, stops) {
    const match = text.match(/(?:\bat\s+|\b)(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje|बजे|o.clock)?\b/i);
    let place = text, at = new Date();
    if (match) {
        let hour = Number(match[1]), minute = Number(match[2] || 0);
        if (hour > 23 || minute > 59)
            return null;
        if (match[3]?.toLowerCase() === 'pm' && hour < 12)
            hour += 12;
        if (match[3]?.toLowerCase() === 'am' && hour === 12)
            hour = 0;
        at.setHours(hour, minute, 0, 0);
        if (/tomorrow|\bkal\b|कल/i.test(text) || at < Date.now())
            at.setDate(at.getDate() + 1);
        place = text.replace(match[0], '').replace(/\b(?:tomorrow|today|kal|morning|visit|add|stop at|jaana hai|go to)\b/gi, '').trim();
    }
    else {
        const last = stops.filter(s => s.at > Date.now() / 1000).at(-1);
        at = new Date(Math.max(Date.now(), (last?.at || 0) * 1000) + 75 * 60000);
        if (at.getHours() < 8)
            at.setHours(8, 0, 0, 0);
        if (at.getHours() >= 18) {
            at.setDate(at.getDate() + 1);
            at.setHours(8, 0, 0, 0);
        }
    }
    return place ? { place, at: Math.floor(at / 1000) } : null;
}
