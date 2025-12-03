import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const DOC_URL = 'https://cdn.builder.io/o/assets%2Fba611f0f4f0744bbba39695f205c78be%2Fbbdd9b36bb2445b5aa3ca8671a7e34d9?alt=media&token=d78b7a76-3e47-49c8-a5c3-87d589e0e230&apiKey=ba611f0f4f0744bbba39695f205c78be';

export default function AllanRR() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <Card className="bg-white/80 backdrop-blur-sm border-warm-200/50">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Allan RR — Escritor y Psicólogo, CEO y Fundador de TIOSKAP</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <h2 className="text-xl font-semibold">Biografía de Allan RR</h2>

          <p>
            Allan RR nació en el municipio de Campamento, departamento de Olancho, Honduras. Su vida comenzó marcada por la dureza de la infancia: un hogar dividido lo llevó a crecer bajo el cuidado de sus abuelos, quienes se convirtieron en el pilar de su formación como ser humano. Los detalles de su fecha de nacimiento y estudios se pierden en la memoria del tiempo, pero lo que no se desvanece es la fuerza de su carácter y la sensibilidad que lo acompañó desde siempre.
          </p>
          
          <p>
            Desde joven descubrió en la escritura un refugio y una voz. Con el paso de los años, dio vida a su obra “101, un poema”, un libro que refleja la profundidad de sus pensamientos y la mirada humana de un escritor que encuentra belleza incluso en medio de la adversidad.
          </p>

          <p>
            Su camino lo llevó también a convertirse en psicólogo, una profesión que no eligió por casualidad, sino por convicción: la de ayudar a los demás a cargar con sus sombras y a reencontrarse con la luz. Durante la pandemia del 2020, impulsado por el deseo de marcar una diferencia en medio de la incertidumbre, decidió crear una pequeña empresa dedicada a brindar apoyo a las personas. Aunque aquel primer intento no llegó a concretarse, sembró en él una idea que más adelante cobraría una fuerza inesperada.
          </p>

          <p>
            Allan observaba con preocupación cómo muchas personas evitaban acudir al psicólogo por miedo a ser juzgadas por la sociedad. Esa realidad lo llevó a soñar con una plataforma digital que rompiera barreras, un espacio seguro en el que cada persona pudiera recibir apoyo desde la intimidad de su hogar. Aunque en un principio la idea quedó en pausa por razones personales, la vida lo enfrentó a un golpe doloroso que cambiaría su rumbo.
          </p>

          <p>
            Una mañana de abril de 2022, Allan perdió a un amigo cercano a causa de la depresión. Esa ausencia se convirtió en un llamado profundo, una chispa que encendió su determinación. Fue entonces cuando decidió dar vida a su proyecto: TIOSkap, una página de ayuda personal destinada a brindar apoyo emocional y psicológico sin prejuicios ni estigmas.
          </p>

          <p>
            Hoy, Allan RR no solo es psicólogo y escritor, sino también un ser humano que, a través de su historia marcada por la resiliencia, demuestra que de las pérdidas y las heridas puede nacer un compromiso más grande: el de tender la mano a quienes lo necesitan, recordándoles que nunca están solos en la lucha contra la oscuridad.
          </p>

          <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">“La mente causa más muerte que el alcohol”. – Allan RR</blockquote>

          <div>
            <a href={DOC_URL} target="_blank" rel="noreferrer">
              <Button className="bg-primary text-white">Descargar biografía (DOCX)</Button>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
