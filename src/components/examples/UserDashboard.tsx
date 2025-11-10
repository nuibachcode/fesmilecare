import UserDashboard from '@/pages/UserDashboard';
import { AuthProvider } from '@/contexts/AuthContext';
import { useEffect } from 'react';

export default function UserDashboardExample() {
  useEffect(() => {
    // Mock patient user
    const mockUser = {
      id: 'user1',
      name: 'Nguyễn Văn Bệnh Nhân',
      email: 'user@example.com',
      phone: '0909777777',
      role: 'user' as const,
      isActive: true,
    };
    localStorage.setItem('currentUser', JSON.stringify(mockUser));

    localStorage.setItem('users', JSON.stringify([
      mockUser,
      {
        id: 'doctor1',
        name: 'BS. Trần Thị Lan',
        email: 'doctor1@example.com',
        phone: '0909888888',
        role: 'doctor',
        isActive: true,
        doctorInfo: {
          bio: 'Chuyên gia chỉnh nha',
          level: 'Thạc sĩ',
          specialtyId: '1',
        },
      },
      {
        id: 'doctor2',
        name: 'BS. Lê Văn Nam',
        email: 'doctor2@example.com',
        phone: '0909999999',
        role: 'doctor',
        isActive: true,
        doctorInfo: {
          bio: 'Bác sĩ nha khoa tổng quát',
          level: 'Bác sĩ',
          specialtyId: '1',
        },
      },
    ]));

    localStorage.setItem('specialties', JSON.stringify([
      { id: '1', name: 'Nha khoa tổng quát' },
      { id: '2', name: 'Chỉnh nha' },
    ]));

    localStorage.setItem('services', JSON.stringify([
      { id: '1', name: 'Khám tổng quát', specialtyId: '1', price: '200000' },
      { id: '2', name: 'Tẩy trắng răng', specialtyId: '1', price: '1500000' },
      { id: '3', name: 'Niềng răng', specialtyId: '2', price: '15000000' },
    ]));

    localStorage.setItem('schedules', JSON.stringify([
      {
        id: '1',
        doctorId: 'doctor1',
        date: '2024-12-20',
        startTime: '09:00',
        endTime: '12:00',
      },
      {
        id: '2',
        doctorId: 'doctor1',
        date: '2024-12-21',
        startTime: '14:00',
        endTime: '17:00',
      },
    ]));

    localStorage.setItem('bookings', JSON.stringify([
      {
        id: '1',
        patientId: 'user1',
        patientName: 'Nguyễn Văn Bệnh Nhân',
        doctorId: 'doctor1',
        doctorName: 'BS. Trần Thị Lan',
        serviceId: '1',
        serviceName: 'Khám tổng quát',
        date: '2024-12-15',
        time: '09:00',
        status: 'confirmed',
        notes: '',
      },
    ]));
  }, []);

  return (
    <AuthProvider>
      <UserDashboard />
    </AuthProvider>
  );
}
