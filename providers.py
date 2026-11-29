import json
import os
import urllib.parse
import urllib.request
from fastapi import APIRouter, Depends, HTTPException
from access import identity

router=APIRouter(prefix="/api")
languages={"en","hi","mr","bn","pa","kn","te","ta"}


def request_json(url, body=None, headers=None):
    data=None if body is None else json.dumps(body).encode()
    request=urllib.request.Request(url,data=data,headers={"Content-Type":"application/json",**(headers or {})})
    try:
        with urllib.request.urlopen(request,timeout=12) as response: return json.load(response)
    except (OSError,ValueError):
        raise HTTPException(503,"Provider temporarily unavailable")


def google(service,url,body):
    key=os.getenv(service+"_API_KEY")
    if not key: raise HTTPException(503,service+" key not set")
    return request_json(url,body,{"X-Goog-Api-Key":key})


@router.post("/speech")
def speech(b:dict,user=Depends(identity)):
    lang=b.get("language")
    if lang not in languages: raise HTTPException(400,"Unsupported language")
    if b.get("mode")=="listen":
        audio=b.get("audio")
        if not isinstance(audio,str) or not 0<len(audio)<=2500000: raise HTTPException(400,"Record a shorter request")
        data=google("STT","https://speech.googleapis.com/v1/speech:recognize",{"config":{"encoding":"WEBM_OPUS","languageCode":lang+"-IN","sampleRateHertz":48000},"audio":{"content":audio}})
        choices=data.get("results",[{}]) or [{}]
        candidate=(choices[0].get("alternatives") or [{}])[0]
        if not candidate.get("transcript") or 0<candidate.get("confidence",1)<0.45: raise HTTPException(422,"Please repeat your request")
        return candidate["transcript"]
    text=b.get("text","")
    if not isinstance(text,str) or not 0<len(text)<=2000: raise HTTPException(400,"Enter a shorter message")
    data=google("TTS","https://texttospeech.googleapis.com/v1/text:synthesize",{"input":{"text":text},"voice":{"languageCode":lang+"-IN"},"audioConfig":{"audioEncoding":"MP3"}})
    if not data.get("audioContent"): raise HTTPException(503,"Speech unavailable")
    return data["audioContent"]


@router.post("/interpret")
def interpret(b:dict,user=Depends(identity)):
    key=os.getenv("GEMINI_API_KEY")
    if not key: raise HTTPException(503,"Gemini key not set")
    transcript=str(b.get("text",""))[:2000]
    instruction=("Parse group travel commands in Indian languages and code-mixed speech. Return only a JSON object "
                 "with intent (plan_trip, adjust_schedule, ask_question, request_help, translate or unknown), "
                 "minutes (integer delay), and stops (array of place names in travel order). Use unknown if unclear.")
    model = urllib.parse.quote(os.getenv("GEMINI_MODEL") or "gemini-3.8-flash", safe="")
    payload = {
        "systemInstruction": {"parts": [{"text": instruction}]},
        "contents": [{"role": "user", "parts": [{"text": transcript}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }
    data = request_json(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        payload, {"X-Goog-Api-Key": key},
    )
    try:
        parts = data["candidates"][0]["content"]["parts"]
        parsed = json.loads("".join(part.get("text", "") for part in parts if not part.get("thought")))
        if not isinstance(parsed,dict): raise ValueError()
        return parsed
    except (ValueError,KeyError,TypeError,IndexError): raise HTTPException(503,"Unable to interpret speech")


@router.post("/conditions")
def conditions(b:dict,user=Depends(identity)):
    points=b.get("points",[])
    if not isinstance(points,list) or not 1<=len(points)<=30 or not all(isinstance(p,str) and len(p)<=500 for p in points): raise HTTPException(400,"Check the proposed stops")
    weather="Clear (simulated)"
    rain=False
    if os.getenv("WEATHER_API_KEY"):
        try:
            key = os.environ["WEATHER_API_KEY"]
            query = urllib.parse.urlencode({"address": str(b.get("destination", ""))[:120], "key": key})
            places = request_json("https://maps.googleapis.com/maps/api/geocode/json?" + query)
            coords = places["results"][0]["geometry"]["location"]
            query = urllib.parse.urlencode({"location.latitude": coords["lat"], "location.longitude": coords["lng"]})
            current = request_json("https://weather.googleapis.com/v1/currentConditions:lookup?" + query,
                                   headers={"X-Goog-Api-Key": key})
            condition = current["weatherCondition"]
            weather = condition["description"]["text"]
            rain = any(word in condition["type"] for word in ("RAIN", "STORM", "SNOW", "SHOWER"))
        except (HTTPException, KeyError, IndexError, TypeError): pass
    routes=[]
    for i in range(1,len(points)):
        minutes=30
        label="Traffic and distance (simulated)"
        if os.getenv("MAPS_API_KEY"):
            try:
                url="https://maps.googleapis.com/maps/api/distancematrix/json?"+urllib.parse.urlencode({"origins":points[i-1],"destinations":points[i],"departure_time":"now","key":os.environ["MAPS_API_KEY"]})
                row=request_json(url)["rows"][0]["elements"][0]
                minutes=max(1,round(row.get("duration_in_traffic",row["duration"])["value"]/60))
                label=row["distance"]["text"]
            except (HTTPException,KeyError,IndexError): pass
        routes.append({"minutes":minutes+(10 if rain else 0),"label":label})
    return {"routes":routes,"weather":weather}
