import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';
import heroImage from '@assets/generated_images/Modern_dental_clinic_interior_a17baa95.png';

export default function Hero() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleBooking = () => {
    if (user) {
      if (user.role === 'user') {
        setLocation('/user/dashboard');
      } else {
        setLocation(`/${user.role}/dashboard`);
      }
    } else {
      setLocation('/login');
    }
  };

  return (
    <section className="relative min-h-[500px] md:min-h-[600px] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50" />
      
      <div className="relative z-10 container mx-auto px-4 sm:px-6 text-center text-white">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6" data-testid="text-hero-title">
          Chăm sóc nụ cười của bạn mỗi ngày
        </h1>
        <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto opacity-90" data-testid="text-hero-subtitle">
          Đội ngũ bác sĩ chuyên nghiệp, trang thiết bị hiện đại, dịch vụ tận tâm
        </p>
        <Button
          size="lg"
          className="bg-primary text-primary-foreground border border-primary-border hover-elevate active-elevate-2"
          onClick={handleBooking}
          data-testid="button-book-now"
        >
          Đặt lịch ngay
        </Button>
      </div>
    </section>
  );
}
