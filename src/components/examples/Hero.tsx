import Hero from '../Hero';
import { AuthProvider } from '@/contexts/AuthContext';

export default function HeroExample() {
  return (
    <AuthProvider>
      <Hero />
    </AuthProvider>
  );
}
