import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Play, Pause, RotateCcw, Music, Youtube } from 'lucide-react';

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
  const [minutes, setMinutes] = useState<number>(20);
  const [remaining, setRemaining] = useState<number>(20 * 60);
  const [running, setRunning] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>(PRESETS[0].url);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

  const start = () => setRunning(true);
  const pause = () => setRunning(false);
  const reset = () => { setRunning(false); setRemaining(minutes * 60); };

  const onAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAudioUrl(e.target.value);
  };

  useEffect(() => {
    if (!audioRef.current) return;
    if (running && audioUrl && !isYouTube(audioUrl)) audioRef.current.play().catch(() => {});
    if (!running && !isYouTube(audioUrl)) audioRef.current.pause();
  }, [running, audioUrl]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const embed = isYouTube(audioUrl) ? getYouTubeEmbed(audioUrl) : '';

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card className="bg-white/80 backdrop-blur-sm border-warm-200/50">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Salir a caminar + Audio de inspiración</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Minutos de caminata</label>
              <Input type="number" min={5} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">URL de audio (MP3 o YouTube)</label>
              <Input placeholder="https://...mp3 o https://youtube.com/watch?v=..." value={audioUrl} onChange={onAudioChange} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.url} variant="outline" size="sm" onClick={() => setAudioUrl(p.url)}>
                <Music className="h-3.5 w-3.5 mr-1" />{p.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 text-4xl font-mono">
            <span>{mm}:{ss}</span>
          </div>

          <div className="flex gap-2">
            {!running ? (
              <Button onClick={start} className="bg-primary hover:bg-primary/90"><Play className="h-4 w-4 mr-2"/>Iniciar</Button>
            ) : (
              <Button onClick={pause} variant="outline"><Pause className="h-4 w-4 mr-2"/>Pausar</Button>
            )}
            <Button onClick={reset} variant="ghost"><RotateCcw className="h-4 w-4 mr-2"/>Reiniciar</Button>
          </div>

          {embed ? (
            <div className="aspect-video w-full rounded-md overflow-hidden">
              <iframe
                className="w-full h-full"
                src={embed + (running ? '' : '')}
                title="YouTube player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : (
            <audio ref={audioRef} src={audioUrl} preload="none" controls className="w-full" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
