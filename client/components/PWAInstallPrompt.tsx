import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export default function PWAInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem('pwa_install_dismissed') === '1';
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener('beforeinstallprompt', handler as any);
    return () => window.removeEventListener('beforeinstallprompt', handler as any);
  }, []);

  if (!visible || !deferred) return null;

  const onInstall = async () => {
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === 'dismissed') {
        localStorage.setItem('pwa_install_dismissed', '1');
      }
      setVisible(false);
      setDeferred(null);
    } catch {
      setVisible(false);
      setDeferred(null);
    }
  };

  const onClose = () => {
    localStorage.setItem('pwa_install_dismissed', '1');
    setVisible(false);
    setDeferred(null);
  };

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-[480px] z-50">
      <div className="bg-white/95 dark:bg-neutral-900/95 border border-warm-200 rounded-lg shadow-xl p-3 flex items-center justify-between gap-3 backdrop-blur">
        <div>
          <div className="text-sm font-medium">Instala TIOSKAP</div>
          <div className="text-xs text-muted-foreground">Accede rápido y úsala sin conexión</div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onClose}>Más tarde</Button>
          <Button size="sm" onClick={onInstall}>Instalar</Button>
        </div>
      </div>
    </div>
  );
}
