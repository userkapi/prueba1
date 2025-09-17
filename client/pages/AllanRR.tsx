import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AllanRR() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <Card className="bg-white/80 backdrop-blur-sm border-warm-200/50">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Allan RR — Escritor y Psicólogo, CEO y Fundador de TIOSKAP</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Próximamente: biografía completa, misión, trayectoria profesional y fotografías oficiales. Envía el texto y enlaces cuando gustes y lo integramos aquí.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
