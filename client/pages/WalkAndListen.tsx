import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Play, Pause, RotateCcw, Music } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContextDatabase';

const PRESETS = [
  { label: 'Audiolibro 1', url: 'https://www.youtube.com/watch?v=-MKCNIeZ5RI' },
  { label: 'Audiolibro 2', url: 'https://www.youtube.com/watch?v=zYWpQbxDhfU' },
  { label: 'Música relajante 1', url: 'https://www.youtube.com/watch?v=263Vb6xiifo&list=RD263Vb6xiifo&start_radio=1' },
  { label: 'Música relajante 2', url: 'https://www.youtube.com/watch?v=dmSbahgZZ2U&list=RDdmSbahgZZ2U&start_radio=1' },
  { label: 'Relajante extra', url: 'https://www.youtube.com/watch?v=i7El9YzjV2k&list=RDi7El9YzjV2k&start_radio=1' },
];

function isYouTube(url: string) {
  return /youtu\.be|youtube\.com/.test(url);
}

function isAudioUrl(url: string) {
  return /\.(mp3|m4a|aac|wav|ogg)$/i.test(url);
}

function getYouTubeEmbed(url: string) {
  try {
    const u = new URL(url);
    let id = '';
    if (u.hostname === 'youtu.be') id = u.pathname.slice(1);
    if (!id && u.searchParams.get('v')) id = u.searchParams.get('v') || '';
    const list = u.searchParams.get('list');
    const base = `https://www.youtube.com/embed/${id}`;
    const params = new URLSearchParams();
    params.set('autoplay', '1');
    params.set('controls', '1');
    if (list) params.set('list', list);
    return `${base}?${params.toString()}`;
  } catch {
    return '';
  }
}

export default function WalkAndListen() {
  const { user, isAuthenticated } = useAuth();
  const [minutes, setMinutes] = useState<number>(20);
  const [remaining, setRemaining] = useState<number>(20 * 60);
  const [running, setRunning] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>(PRESETS[0].url);
  const [error, setError] = useState<string>('');
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = window.setInterval(() => {
      setRemaining((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [running]);

  useEffect(() => {
    setRemaining(minutes * 60);
  }, [minutes]);

  // Load and save preferences when authenticated
  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated || !user) return;
      try {
        const res = await fetch(`/api/preferences/${user.id}`);
        const prefs = await res.json();
        if (prefs) {
          if (typeof prefs.walk_minutes === 'number') setMinutes(prefs.walk_minutes);
          if (typeof prefs.walk_audio_url === 'string' && prefs.walk_audio_url) setAudioUrl(prefs.walk_audio_url);
        }
      } catch {}
    };
    load();
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      try {
        await fetch(`/api/preferences/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ walk_minutes: minutes, walk_audio_url: audioUrl })
        });
      } catch {}
    }, 500);
    return () => { if (saveTimer.current) window.clearTimeout(saveTimer.current); };
  }, [minutes, audioUrl, isAuthenticated, user?.id]);

  const start = () => {
    setRunning(true);
    // Auto-start audio for non-YouTube sources
    if (audioRef.current && audioUrl && !isYouTube(audioUrl)) {
      audioRef.current.play().catch((error) => {
        console.warn('Audio autoplay blocked or failed:', error);
      });
    }
  };

  const pause = () => setRunning(false);
  const reset = () => { setRunning(false); setRemaining(minutes * 60); };

  const onAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value.trim();
  setAudioUrl(value);
  setError('');
  if (value && !isYouTube(value) && !isAudioUrl(value)) {
    setError('URL inválida. Usa un enlace de YouTube o un archivo .mp3/.m4a/.aac/.wav/.ogg');
  }
};

  useEffect(() => {
    if (!audioRef.current) return;
    if (running && audioUrl && !isYouTube(audioUrl)) {
      audioRef.current.play().catch(() => {});
    }
    if (!running && !isYouTube(audioUrl)) {
      audioRef.current.pause();
    }
  }, [running, audioUrl]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const embed = isYouTube(audioUrl) ? getYouTubeEmbed(audioUrl) : '';
const progress = 1 - remaining / (Math.max(1, minutes) * 60);
const pct = Math.max(0, Math.min(1, progress));
const radius = 48;
const circ = 2 * Math.PI * radius;
const dash = circ * pct;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card className="bg-white/80 backdrop-blur-sm border-warm-200/50">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Salir a caminar + Audio de inspiración</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground" htmlFor="walk-minutes">Minutos de caminata</label>
              <Input id="walk-minutes" type="number" min={5} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="Minutos de caminata" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground" htmlFor="audio-url">URL de audio (MP3 o YouTube)</label>
              <Input id="audio-url" placeholder="https://...mp3 o https://youtube.com/watch?v=..." value={audioUrl} onChange={onAudioChange} aria-invalid={!!error} aria-describedby={error ? 'audio-error' : undefined} />
              {error && <p id="audio-error" className="text-xs text-red-600 mt-1">{error}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.url} variant="outline" size="sm" onClick={() => setAudioUrl(p.url)} aria-label={`Preset ${p.label}`}>
                <Music className="h-3.5 w-3.5 mr-1" />{p.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6">
            <div className="relative">
              <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={`Progreso ${Math.round(pct*100)}%`}>
                <circle cx="60" cy="60" r={radius} stroke="#eee" strokeWidth="10" fill="none" />
                <circle cx="60" cy="60" r={radius} stroke="#22c55e" strokeWidth="10" fill="none" strokeDasharray={`${dash} ${circ}`} transform="rotate(-90 60 60)" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-2xl font-mono">{mm}:{ss}</div>
            </div>
          </div>

          <div className="flex gap-2" role="group" aria-label="Controles de reproducción">
            {!running ? (
              <Button onClick={start} className="bg-primary hover:bg-primary/90" aria-label="Iniciar"><Play className="h-4 w-4 mr-2"/>Iniciar</Button>
            ) : (
              <Button onClick={pause} variant="outline" aria-label="Pausar"><Pause className="h-4 w-4 mr-2"/>Pausar</Button>
            )}
            <Button onClick={reset} variant="ghost" aria-label="Reiniciar"><RotateCcw className="h-4 w-4 mr-2"/>Reiniciar</Button>
          </div>

          {embed ? (
            <div className="aspect-video w-full rounded-md overflow-hidden">
              <iframe
                className="w-full h-full"
                src={embed}
                title="YouTube player"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <audio
              ref={audioRef}
              src={audioUrl}
              preload="metadata"
              controls
              className="w-full"
              onPlay={() => console.log('Audio playing')}
              onError={(e) => console.error('Audio error:', e)}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
