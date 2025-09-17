import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Play, Pause, RotateCcw, Music } from 'lucide-react';

export default function WalkAndListen() {
  const [minutes, setMinutes] = useState<number>(20);
  const [remaining, setRemaining] = useState<number>(20 * 60);
  const [running, setRunning] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>('');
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
    if (running && audioUrl) audioRef.current.play().catch(() => {});
    if (!running) audioRef.current.pause();
  }, [running, audioUrl]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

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
              <label className="text-sm text-muted-foreground">URL de audio (MP3/stream)</label>
              <Input placeholder="https://...mp3" value={audioUrl} onChange={onAudioChange} />
            </div>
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

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Music className="h-4 w-4"/> Puedes pegar enlaces de audiolibros o música motivacional. Más adelante integraremos playlists.
          </div>

          <audio ref={audioRef} src={audioUrl} preload="none" controls className="w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
