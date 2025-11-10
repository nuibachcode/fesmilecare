import AdminDashboard from '@/pages/AdminDashboard';
import { AuthProvider } from '@/contexts/AuthContext';
import { useEffect } from 'react';

export default function AdminDashboardExample() {
  useEffect(() => {
    // Mock admin user
    const mockAdmin = {
      id: 'admin1',
      name: 'Admin User',
      email: 'admin@example.com',
      phone: '0909999999',
      role: 'admin' as const,
      isActive: true,
    };
    localStorage.setItem('currentUser', JSON.stringify(mockAdmin));

    // Mock data
    localStorage.setItem('users', JSON.stringify([
      mockAdmin,
      { id: '1', name: 'Nguyễn Văn A', email: 'a@example.com', phone: '0901111111', role: 'user', isActive: true },
      { id: '2', name: 'BS. Trần Thị B', email: 'b@example.com', phone: '0902222222', role: 'doctor', isActive: true, doctorInfo: { bio: 'Bác sĩ chuyên khoa', level: 'Thạc sĩ', specialtyId: '1' } },
    ]));

    localStorage.setItem('specialties', JSON.stringify([
      { id: '1', name: 'Nha khoa tổng quát' },
      { id: '2', name: 'Chỉnh nha' },
    ]));

    localStorage.setItem('services', JSON.stringify([
      { id: '1', name: 'Khám tổng quát', specialtyId: '1', price: '200000' },
      { id: '2', name: 'Niềng răng', specialtyId: '2', price: '15000000' },
    ]));

    localStorage.setItem('bookings', JSON.stringify([
      {
        id: '1',
        patientId: '1',
        patientName: 'Nguyễn Văn A',
        doctorId: '2',
        doctorName: 'BS. Trần Thị B',
        serviceId: '1',
        serviceName: 'Khám tổng quát',
        date: '2024-12-20',
        time: '09:00',
        status: 'pending',
        notes: 'Đau răng',
      },
    ]));
  }, []);

  return (
    <AuthProvider>
      <AdminDashboard />
    </AuthProvider>
  );
}
