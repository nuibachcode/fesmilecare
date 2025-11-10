import DoctorDashboard from '@/pages/DoctorDashboard';
import { AuthProvider } from '@/contexts/AuthContext';
import { useEffect } from 'react';

export default function DoctorDashboardExample() {
  useEffect(() => {
    // Mock doctor user
    const mockDoctor = {
      id: 'doctor1',
      name: 'BS. Nguyễn Văn Bác Sĩ',
      email: 'doctor@example.com',
      phone: '0909888888',
      role: 'doctor' as const,
      isActive: true,
      doctorInfo: {
        bio: 'Bác sĩ có 10 năm kinh nghiệm',
        level: 'Tiến sĩ',
        specialtyId: '1',
      },
    };
    localStorage.setItem('currentUser', JSON.stringify(mockDoctor));

    localStorage.setItem('specialties', JSON.stringify([
      { id: '1', name: 'Nha khoa tổng quát' },
    ]));

    localStorage.setItem('schedules', JSON.stringify([
      {
        id: '1',
        doctorId: 'doctor1',
        date: '2024-12-20',
        startTime: '09:00',
        endTime: '17:00',
      },
    ]));

    localStorage.setItem('bookings', JSON.stringify([
      {
        id: '1',
        patientName: 'Nguyễn Văn A',
        doctorId: 'doctor1',
        serviceName: 'Khám tổng quát',
        date: '2024-12-20',
        time: '09:00',
        status: 'confirmed',
        notes: 'Đau răng',
      },
    ]));
  }, []);

  return (
    <AuthProvider>
      <DoctorDashboard />
    </AuthProvider>
  );
}
