import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DOC_URL = 'https://cdn.builder.io/o/assets%2Fba611f0f4f0744bbba39695f205c78be%2Fbbdd9b36bb2445b5aa3ca8671a7e34d9?alt=media&token=d78b7a76-3e47-49c8-a5c3-87d589e0e230&apiKey=ba611f0f4f0744bbba39695f205c78be';
const GVIEW = `https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(DOC_URL)}`;

export default function AllanRR() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <Card className="bg-white/80 backdrop-blur-sm border-warm-200/50">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Allan RR — Escritor y Psicólogo, CEO y Fundador de TIOSKAP</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="aspect-[3/4] w-full border rounded-md overflow-hidden">
            <iframe title="Biografía de Allan RR" src={GVIEW} className="w-full h-full" />
          </div>
          <div className="flex gap-2">
            <a href={DOC_URL} target="_blank" rel="noreferrer">
              <Button className="bg-primary text-white">Descargar biografía (DOCX)</Button>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
