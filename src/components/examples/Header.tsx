import Header from '../Header';
import { AuthProvider } from '@/contexts/AuthContext';

export default function HeaderExample() {
  return (
    <AuthProvider>
      <Header />
      <div className="h-screen" />
    </AuthProvider>
  );
}
