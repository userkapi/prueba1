import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';

const PRODUCTS = [
  { id: 'shirt', name: 'Camisa TIOSKAP', price: '$20', desc: 'Algodón suave, logo bordado', color: '#f97316' },
  { id: 'mug', name: 'Taza TIOSKAP', price: '$12', desc: 'Cerámica blanca, 350ml', color: '#0ea5e9' },
  { id: 'book', name: 'Libro: 101, un poema', price: '$15', desc: 'Obra de Allan RR', color: '#8b5cf6' },
];

export default function Store() {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-6">Tienda</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PRODUCTS.map((p) => (
          <Card key={p.id} className="bg-white/80 backdrop-blur-sm border-warm-200/50 hover-lift">
            <CardHeader>
              <CardTitle>{p.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-28 rounded-md mb-3" style={{ backgroundColor: p.color }} />
              <p className="text-muted-foreground text-sm">{p.desc}</p>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <span className="font-semibold">{p.price}</span>
              <a href="/coffee">
                <Button size="sm" className="bg-primary text-white">
                  <ShoppingCart className="h-4 w-4 mr-2" /> Comprar
                </Button>
              </a>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
