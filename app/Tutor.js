'use client';
import { useEffect, useRef, useState } from 'react';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function Home() {
  const [profile, setProfile] = useState({ name: '', level: 'complete beginner', native: '', topic: '', accent: 'en-IN', voice: '', slow: true });
  const [history, setHistory] = useState([]);
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [draft, setDraft] = useState('');
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [canListen, setCanListen] = useState(true);
  const [voices, setVoices] = useState([]);
  const rec = useRef(null); // active MediaRecorder
  const notes = useRef([]);
  const session = useRef(0); // ignores replies that arrive after a lesson ends
  const end = useRef(null);

  useEffect(() => {
    setProfile((p) => ({ ...p, ...load('profile', {}) }));
    notes.current = load('notes', []);
    setCanListen(!!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder));
  }, []);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener?.('voiceschanged', update); // voices often load late
    return () => synth.removeEventListener?.('voiceschanged', update);
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [history, busy, summary]);

  const set = (key) => (e) => setProfile({ ...profile, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  // Android reports en_IN, other browsers en-IN
  // All English voices, one per voiceURI (some browsers repeat them), selected accent first
  const lang = (v) => v.lang.replace('_', '-');
  const englishVoices = [...new Map(voices.filter((v) => lang(v).startsWith('en')).map((v) => [v.voiceURI, v])).values()]
    .sort((a, b) => (lang(b) === profile.accent) - (lang(a) === profile.accent) || a.name.localeCompare(b.name));

  function speak(text) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = profile.accent;
    const chosen = englishVoices.find((v) => v.voiceURI === profile.voice);
    if (chosen) {
      u.voice = chosen;
      u.lang = chosen.lang;
    }
    u.rate = profile.slow ? 0.8 : 1;
    speechSynthesis.speak(u);
  }

  async function ask(next, action) {
    const id = session.current;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: { ...profile, notes: notes.current }, history: next, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (id !== session.current) return;
      if (action === 'summary') {
        setSummary(data);
        if (data.next) remember(`Practise next: ${data.next}`);
      } else {
        setHistory([...next, { role: 'assistant', text: data.reply, ...data }]);
        if (data.note) remember(data.note);
        speak(data.reply);
      }
    } catch (e) {
      if (id === session.current) setError(e.message || 'Something went wrong.');
    } finally {
      if (id === session.current) setBusy(false);
    }
  }

  function remember(note) {
    notes.current = [...notes.current, note].slice(-12);
    save('notes', notes.current);
  }

  function start() {
    save('profile', profile);
    speak(' '); // unlocks audio on iPhone, which needs a tap first
    setStarted(true);
    ask([]);
  }

  function send(text, typed) {
    if (!text.trim() || busy) return;
    const next = [...history, { role: 'user', text: text.trim(), typed }];
    setHistory(next);
    setDraft('');
    ask(next);
  }

  async function toggleMic() {
    if (listening) return rec.current?.stop();
    window.speechSynthesis?.cancel();
    setError('');
    setListening(true);
    const id = session.current;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      setListening(false);
      setError(e.name === 'NotAllowedError' ? 'Please allow the microphone, or type instead.' : 'No microphone found. You can type instead.');
      return;
    }
    const close = () => stream.getTracks().forEach((t) => t.stop());
    if (id !== session.current) return close();
    const r = new MediaRecorder(stream);
    const chunks = [];
    const timer = setTimeout(() => r.state === 'recording' && r.stop(), 60000);
    r.ondataavailable = (e) => chunks.push(e.data);
    r.onstop = () => {
      clearTimeout(timer);
      close();
      setListening(false);
      if (rec.current === r) transcribe(new Blob(chunks, { type: r.mimeType }));
    };
    rec.current = r;
    r.start();
  }

  async function transcribe(blob) {
    const id = session.current;
    setBusy(true);
    try {
      const form = new FormData();
      form.append('audio', blob, blob.type.includes('mp4') ? 'speech.mp4' : blob.type.includes('ogg') ? 'speech.ogg' : 'speech.webm');
      const res = await fetch('/api/transcribe', { method: 'POST', body: form });
      const data = await res.json();
      if (id !== session.current) return;
      if (!res.ok) throw new Error(data.error);
      if (!data.text) throw new Error('I did not hear any words. Speak a little louder and try again.');
      const next = [...history, { role: 'user', text: data.text, typed: false }];
      setHistory(next);
      await ask(next);
    } catch (e) {
      if (id === session.current) {
        setError(e.message);
        setBusy(false);
      }
    }
  }

  function leave() {
    session.current++;
    const r = rec.current;
    rec.current = null;
    if (r?.state === 'recording') r.stop();
    setListening(false);
    window.speechSynthesis?.cancel();
    setStarted(false); setHistory([]); setSummary(null); setError(''); setBusy(false);
  }

  if (!started) {
    return (
      <main className="setup">
        <h1>Start your lesson</h1>
        <p>Practise English by talking, one on one.</p>
        <label>Your name<input value={profile.name} onChange={set('name')} /></label>
        <label>Level
          <select value={profile.level} onChange={set('level')}>
            <option>complete beginner</option>
            <option>I know some words</option>
            <option>I can make simple sentences</option>
          </select>
        </label>
        <label>My language (for hints)<input value={profile.native} onChange={set('native')} placeholder="Tamil, Hindi, Telugu…" /></label>
        <label>Topic (leave empty for a surprise)<input value={profile.topic} onChange={set('topic')} placeholder="At the market" /></label>
        <label>Accent
          <select value={profile.accent} onChange={(e) => setProfile({ ...profile, accent: e.target.value, voice: '' })}>
            <option value="en-IN">Indian English</option>
            <option value="en-US">American English</option>
            <option value="en-GB">British English</option>
            <option value="en-AU">Australian English</option>
          </select>
        </label>
        <label>Voice
          <select value={profile.voice} onChange={set('voice')}>
            <option value="">Device default</option>
            {englishVoices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({lang(v)})</option>)}
          </select>
        </label>
        <button type="button" onClick={() => speak('Hello! I am your English tutor.')}>Test voice</button>
        <label className="row"><input type="checkbox" checked={profile.slow} onChange={set('slow')} />Speak slowly</label>
        <button className="primary" onClick={start}>Start talking</button>
      </main>
    );
  }

  const last = history[history.length - 1];
  return (
    <main className="chat">
      <header>
        <button onClick={leave}>Back</button>
        <button disabled={busy || listening || !history.some((m) => m.role === 'user')} onClick={() => ask(history, 'summary')}>Finish lesson</button>
      </header>

      <section aria-live="polite">
        {history.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <p>{m.text}</p>
            {m.role === 'assistant' && (
              <>
                {m.correction && (
                  <div className="fix">
                    <span>You said: <s>{m.correction.original}</s></span>
                    <strong>Better: {m.correction.better}</strong>
                    <span>{m.correction.why}</span>
                    <button onClick={() => speak(m.correction.better)}>Hear it</button>
                  </div>
                )}
                <button onClick={() => speak(m.text)}>Listen again</button>
                {m.hint && <details><summary>Help in my language</summary>{m.hint}</details>}
              </>
            )}
          </div>
        ))}
        {busy && <p className="status">Thinking…</p>}
        {summary && (
          <div className="summary">
            <h2>Your lesson</h2>
            <p>{summary.praise}</p>
            {summary.mistakes?.map((x, i) => <p key={i}><s>{x.said}</s> → <strong>{x.better}</strong></p>)}
            {summary.words?.length > 0 && <p>Words: {summary.words.join(', ')}</p>}
            <p>Next time: {summary.next}</p>
            <button className="primary" onClick={leave}>New lesson</button>
          </div>
        )}
        <div ref={end} />
      </section>

      {!summary && (
        <footer>
          {error && (
            <p className="error">
              {error}
              {!busy && (!last || last.role === 'user') && <button onClick={() => ask(history)}>Retry</button>}
            </p>
          )}
          {!busy && !listening && last?.suggestions?.length > 0 && (
            <details key={history.length}>
              <summary>I don&apos;t know what to say</summary>
              {last.suggestions.map((s) => <button key={s} onClick={() => speak(s)}>{s}</button>)}
            </details>
          )}
          {canListen ? (
            <button className={`primary ${listening ? 'on' : ''}`} disabled={busy} onClick={toggleMic}>
              {listening ? 'Tap when you finish' : 'Tap to speak'}
            </button>
          ) : <p className="status">The microphone needs localhost or https. You can type below.</p>}
          <form onSubmit={(e) => { e.preventDefault(); send(draft, true); }}>
            <input aria-label="Type your answer" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Or write here" />
            <button disabled={busy || listening}>Send</button>
          </form>
        </footer>
      )}
    </main>
  );
}