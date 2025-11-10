import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Smile, Sparkles, Braces, Wind, Siren } from 'lucide-react';

const services = [
  {
    id: '1',
    name: 'Khám tổng quát',
    description: 'Kiểm tra sức khỏe răng miệng toàn diện',
    icon: Smile,
  },
  {
    id: '2',
    name: 'Tẩy trắng răng',
    description: 'Làm trắng răng an toàn, hiệu quả',
    icon: Sparkles,
  },
  {
    id: '3',
    name: 'Niềng răng',
    description: 'Chỉnh nha, phục hình răng đẹp',
    icon: Braces,
  },
  {
    id: '4',
    name: 'Cạo vôi răng',
    description: 'Vệ sinh răng miệng chuyên sâu',
    icon: Wind,
  },
  {
    id: '5',
    name: 'Nhổ răng',
    description: 'Nhổ răng khôn an toàn, không đau',
    icon: Siren,
  },
];

export default function Services() {
  return (
    <section id="services" className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-services-title">
            Dịch vụ nổi bật
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-services-description">
            Chúng tôi cung cấp đa dạng dịch vụ nha khoa chất lượng cao
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card key={service.id} className="hover-elevate" data-testid={`card-service-${service.id}`}>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <service.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{service.name}</CardTitle>
                <CardDescription>{service.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
