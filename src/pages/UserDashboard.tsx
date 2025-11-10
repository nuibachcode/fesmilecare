import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { CalendarPlus, User as UserIcon, History, Stethoscope } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { User, Booking, Specialty, Service, Schedule } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';

export default function UserDashboard() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
  });
  
  const [bookingForm, setBookingForm] = useState({
    specialtyId: '',
    doctorId: '',
    serviceId: '',
    date: '',
    time: '',
    notes: '',
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
      });
    }
  }, [user]);

  // Fetch specialties
  const { data: specialties = [] } = useQuery<Specialty[]>({
    queryKey: ['/api/specialties'],
  });

  // Fetch services
  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  // Fetch all schedules
  const { data: schedules = [] } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules'],
  });

  // Fetch all users (to get doctors)
  const { data: allUsers = [] } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Fetch bookings for this patient
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ['/api/bookings', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await fetch(`/api/bookings?patientId=${user.id}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!user,
  });

  // Update user profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name: string; phone: string; email: string }) => {
      if (!user) throw new Error('No user');
      await apiRequest('PATCH', `/api/users/${user.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id] });
      toast({ title: 'Cập nhật thông tin thành công' });
      
      // Update local auth context
      updateUser(profileData);
    },
  });

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (data: {
      patientId: string;
      patientName: string;
      doctorId: string;
      doctorName: string;
      serviceId: string;
      serviceName: string;
      date: string;
      time: string;
      status: 'pending';
      notes: string;
    }) => {
      await apiRequest('POST', '/api/bookings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings', user?.id] });
      toast({ 
        title: 'Đặt lịch thành công', 
        description: 'Chúng tôi sẽ liên hệ với bạn sớm để xác nhận!' 
      });
      
      // Reset form
      setBookingForm({
        specialtyId: '',
        doctorId: '',
        serviceId: '',
        date: '',
        time: '',
        notes: '',
      });
    },
  });

  const doctors = allUsers.filter((u: User) => u.role === 'doctor');

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileData);
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const doctor = doctors.find((d: User) => d.id === bookingForm.doctorId);
    const service = services.find((s: Service) => s.id === bookingForm.serviceId);

    if (!doctor || !service) {
      toast({ 
        title: 'Lỗi', 
        description: 'Vui lòng chọn đầy đủ thông tin',
        variant: 'destructive'
      });
      return;
    }

    createBookingMutation.mutate({
      patientId: user.id,
      patientName: user.name,
      doctorId: bookingForm.doctorId,
      doctorName: doctor.name,
      serviceId: bookingForm.serviceId,
      serviceName: service.name,
      date: bookingForm.date,
      time: bookingForm.time,
      status: 'pending',
      notes: bookingForm.notes,
    });
  };

  const filteredDoctors = doctors.filter((d: User) => 
    !bookingForm.specialtyId || d.doctorInfo?.specialtyId === bookingForm.specialtyId
  );

  const filteredServices = services.filter((s: Service) => 
    !bookingForm.specialtyId || s.specialtyId === bookingForm.specialtyId
  );

  const availableSchedules = schedules.filter((s: Schedule) => 
    s.doctorId === bookingForm.doctorId && s.date >= new Date().toISOString().split('T')[0]
  );

  return (
    <>
      <Header />
      <div className="min-h-screen pt-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-dashboard-title">
              Bảng điều khiển bệnh nhân
            </h1>
            <p className="text-muted-foreground">Quản lý thông tin và đặt lịch hẹn</p>
          </div>

          <Tabs defaultValue="booking" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-auto">
              <TabsTrigger value="booking" className="gap-2" data-testid="tab-booking">
                <CalendarPlus className="w-4 h-4" />
                Đặt lịch
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2" data-testid="tab-history">
                <History className="w-4 h-4" />
                Lịch sử
              </TabsTrigger>
              <TabsTrigger value="profile" className="gap-2" data-testid="tab-profile">
                <UserIcon className="w-4 h-4" />
                Thông tin
              </TabsTrigger>
            </TabsList>

            <TabsContent value="booking" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Đặt lịch hẹn</CardTitle>
                  <CardDescription>Chọn chuyên khoa, bác sĩ và thời gian phù hợp</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleBooking} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="specialty">Chuyên khoa</Label>
                      <select
                        id="specialty"
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={bookingForm.specialtyId}
                        onChange={(e) => setBookingForm({ ...bookingForm, specialtyId: e.target.value, doctorId: '', serviceId: '' })}
                        required
                        disabled={createBookingMutation.isPending}
                        data-testid="select-specialty"
                      >
                        <option value="">Chọn chuyên khoa</option>
                        {specialties.map((s: Specialty) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    {bookingForm.specialtyId && (
                      <>
                        <div className="space-y-2">
                          <Label>Chọn bác sĩ</Label>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredDoctors.map((doctor: User) => (
                              <Card 
                                key={doctor.id}
                                className={`cursor-pointer hover-elevate ${bookingForm.doctorId === doctor.id ? 'border-primary' : ''}`}
                                onClick={() => setBookingForm({ ...bookingForm, doctorId: doctor.id })}
                                data-testid={`card-doctor-${doctor.id}`}
                              >
                                <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                                  <Avatar>
                                    <AvatarFallback className="bg-primary/10 text-primary">
                                      <Stethoscope className="w-5 h-5" />
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <CardTitle className="text-lg">{doctor.name}</CardTitle>
                                    <CardDescription>
                                      {doctor.doctorInfo?.level || 'Bác sĩ'}
                                    </CardDescription>
                                  </div>
                                </CardHeader>
                              </Card>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="service">Dịch vụ</Label>
                          <select
                            id="service"
                            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                            value={bookingForm.serviceId}
                            onChange={(e) => setBookingForm({ ...bookingForm, serviceId: e.target.value })}
                            required
                            disabled={createBookingMutation.isPending}
                            data-testid="select-service"
                          >
                            <option value="">Chọn dịch vụ</option>
                            {filteredServices.map((s: Service) => (
                              <option key={s.id} value={s.id}>{s.name} - {s.price} VNĐ</option>
                            ))}
                          </select>
                        </div>
                      </>
                    )}

                    {bookingForm.doctorId && (
                      <>
                        {availableSchedules.length > 0 ? (
                          <div className="space-y-2">
                            <Label>Chọn lịch trống</Label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {availableSchedules.map((schedule: Schedule) => (
                                <Button
                                  key={schedule.id}
                                  type="button"
                                  variant={bookingForm.date === schedule.date && bookingForm.time === schedule.startTime ? 'default' : 'outline'}
                                  className="h-auto py-3 flex flex-col items-start"
                                  onClick={() => setBookingForm({ ...bookingForm, date: schedule.date, time: schedule.startTime })}
                                  disabled={createBookingMutation.isPending}
                                  data-testid={`button-schedule-${schedule.id}`}
                                >
                                  <span className="font-semibold">{schedule.date}</span>
                                  <span className="text-sm">{schedule.startTime} - {schedule.endTime}</span>
                                </Button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">Bác sĩ chưa có lịch trống. Vui lòng chọn thời gian:</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="date">Ngày hẹn</Label>
                                <Input
                                  type="date"
                                  id="date"
                                  value={bookingForm.date}
                                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                                  min={new Date().toISOString().split('T')[0]}
                                  required
                                  disabled={createBookingMutation.isPending}
                                  data-testid="input-date"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="time">Giờ hẹn</Label>
                                <Input
                                  type="time"
                                  id="time"
                                  value={bookingForm.time}
                                  onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                                  required
                                  disabled={createBookingMutation.isPending}
                                  data-testid="input-time"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {bookingForm.date && (
                      <div className="space-y-2">
                        <Label htmlFor="notes">Ghi chú</Label>
                        <Textarea
                          id="notes"
                          value={bookingForm.notes}
                          onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                          placeholder="Mô tả triệu chứng hoặc ghi chú khác..."
                          rows={3}
                          disabled={createBookingMutation.isPending}
                          data-testid="input-notes"
                        />
                      </div>
                    )}

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={!bookingForm.specialtyId || !bookingForm.doctorId || !bookingForm.serviceId || !bookingForm.date || createBookingMutation.isPending}
                      data-testid="button-submit-booking"
                    >
                      {createBookingMutation.isPending ? 'Đang đặt lịch...' : 'Xác nhận đặt lịch'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Lịch sử đặt lịch</CardTitle>
                  <CardDescription>Xem các lịch hẹn của bạn</CardDescription>
                </CardHeader>
                <CardContent>
                  {bookingsLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Bạn chưa có lịch hẹn nào</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Bác sĩ</TableHead>
                          <TableHead>Dịch vụ</TableHead>
                          <TableHead>Ngày</TableHead>
                          <TableHead>Giờ</TableHead>
                          <TableHead>Trạng thái</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map(booking => (
                          <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                            <TableCell>{booking.doctorName}</TableCell>
                            <TableCell>{booking.serviceName}</TableCell>
                            <TableCell>{booking.date}</TableCell>
                            <TableCell>{booking.time}</TableCell>
                            <TableCell>
                              <StatusBadge status={booking.status} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="profile" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin cá nhân</CardTitle>
                  <CardDescription>Cập nhật thông tin của bạn</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Họ và tên</Label>
                      <Input
                        id="name"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        disabled={updateProfileMutation.isPending}
                        data-testid="input-profile-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Số điện thoại</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        disabled={updateProfileMutation.isPending}
                        data-testid="input-profile-phone"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        disabled={updateProfileMutation.isPending}
                        data-testid="input-profile-email"
                      />
                    </div>
                    <Button 
                      type="submit" 
                      disabled={updateProfileMutation.isPending}
                      data-testid="button-update-profile"
                    >
                      {updateProfileMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
