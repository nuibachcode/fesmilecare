import Login from '@/pages/Login';
import { AuthProvider } from '@/contexts/AuthContext';
import { useEffect } from 'react';

export default function LoginExample() {
  useEffect(() => {
    // Mock users for demo
    localStorage.setItem('users', JSON.stringify([
      {
        id: 'admin1',
        name: 'Admin User',
        email: 'admin@test.com',
        phone: '0909999999',
        role: 'admin',
        isActive: true,
      },
      {
        id: 'doctor1',
        name: 'BS. Nguyễn Văn A',
        email: 'doctor@test.com',
        phone: '0909888888',
        role: 'doctor',
        isActive: true,
        doctorInfo: {
          bio: 'Bác sĩ chuyên khoa',
          level: 'Thạc sĩ',
          specialtyId: '1',
        },
      },
      {
        id: 'user1',
        name: 'Nguyễn Văn B',
        email: 'user@test.com',
        phone: '0909777777',
        role: 'user',
        isActive: true,
      },
    ]));
  }, []);

  return (
    <AuthProvider>
      <Login />
    </AuthProvider>
  );
}
