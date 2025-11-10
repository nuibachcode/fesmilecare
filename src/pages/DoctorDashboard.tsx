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
import { Calendar, Clock, User, Trash2 } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Schedule, Booking, Specialty } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';

export default function DoctorDashboard() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const [doctorInfo, setDoctorInfo] = useState({
    bio: user?.doctorInfo?.bio || '',
    level: user?.doctorInfo?.level || '',
    specialtyId: user?.doctorInfo?.specialtyId || '',
  });

  useEffect(() => {
    if (user?.doctorInfo) {
      setDoctorInfo({
        bio: user.doctorInfo.bio || '',
        level: user.doctorInfo.level || '',
        specialtyId: user.doctorInfo.specialtyId || '',
      });
    }
  }, [user?.doctorInfo]);

  // Fetch schedules for this doctor
  const { data: schedules = [], isLoading: schedulesLoading } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await fetch(`/api/schedules?doctorId=${user.id}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch schedules');
      return res.json();
    },
    enabled: !!user,
  });

  // Fetch bookings for this doctor
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ['/api/bookings', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await fetch(`/api/bookings?doctorId=${user.id}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch bookings');
      return res.json();
    },
    enabled: !!user,
  });

  // Fetch specialties for dropdown
  const { data: specialties = [] } = useQuery<Specialty[]>({
    queryKey: ['/api/specialties'],
  });

  // Add schedule mutation
  const addScheduleMutation = useMutation({
    mutationFn: async (data: { doctorId: string; date: string; startTime: string; endTime: string }) => {
      await apiRequest('POST', '/api/schedules', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules', user?.id] });
      toast({ title: 'Thêm ca làm việc thành công' });
    },
  });

  // Delete schedule mutation
  const deleteScheduleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/schedules/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedules', user?.id] });
      toast({ title: 'Xóa ca làm việc thành công' });
    },
  });

  // Update doctor profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (doctorInfo: { bio: string; level: string; specialtyId: string }) => {
      if (!user) throw new Error('No user');
      await apiRequest('PATCH', `/api/users/${user.id}`, { doctorInfo });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user?.id] });
      toast({ title: 'Cập nhật thông tin thành công' });
      
      // Update local auth context
      updateUser({
        doctorInfo: {
          bio: doctorInfo.bio,
          level: doctorInfo.level,
          specialtyId: doctorInfo.specialtyId,
        },
      });
    },
  });

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const form = e.target as HTMLFormElement;
    const data = {
      doctorId: user.id,
      date: (form.elements.namedItem('date') as HTMLInputElement).value,
      startTime: (form.elements.namedItem('startTime') as HTMLInputElement).value,
      endTime: (form.elements.namedItem('endTime') as HTMLInputElement).value,
    };

    addScheduleMutation.mutate(data);
    form.reset();
  };

  const handleDeleteSchedule = (id: string) => {
    deleteScheduleMutation.mutate(id);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    updateProfileMutation.mutate(doctorInfo);
  };

  return (
    <>
      <Header />
      <div className="min-h-screen pt-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-dashboard-title">
              Bảng điều khiển bác sĩ
            </h1>
            <p className="text-muted-foreground">Quản lý lịch làm việc và lịch hẹn</p>
          </div>

          <Tabs defaultValue="schedules" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-auto">
              <TabsTrigger value="schedules" className="gap-2" data-testid="tab-schedules">
                <Calendar className="w-4 h-4" />
                Lịch làm việc
              </TabsTrigger>
              <TabsTrigger value="bookings" className="gap-2" data-testid="tab-bookings">
                <Clock className="w-4 h-4" />
                Lịch hẹn
              </TabsTrigger>
              <TabsTrigger value="profile" className="gap-2" data-testid="tab-profile">
                <User className="w-4 h-4" />
                Thông tin
              </TabsTrigger>
            </TabsList>

            <TabsContent value="schedules" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Lịch làm việc</CardTitle>
                  <CardDescription>Tạo và quản lý ca làm việc của bạn</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddSchedule} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Ngày</Label>
                      <Input 
                        type="date" 
                        name="date" 
                        required 
                        disabled={addScheduleMutation.isPending}
                        data-testid="input-schedule-date" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="startTime">Giờ bắt đầu</Label>
                      <Input 
                        type="time" 
                        name="startTime" 
                        required 
                        disabled={addScheduleMutation.isPending}
                        data-testid="input-start-time" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endTime">Giờ kết thúc</Label>
                      <Input 
                        type="time" 
                        name="endTime" 
                        required 
                        disabled={addScheduleMutation.isPending}
                        data-testid="input-end-time" 
                      />
                    </div>
                    <div className="flex items-end">
                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={addScheduleMutation.isPending}
                        data-testid="button-add-schedule"
                      >
                        {addScheduleMutation.isPending ? 'Đang thêm...' : 'Thêm ca'}
                      </Button>
                    </div>
                  </form>

                  {schedulesLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Ngày</TableHead>
                          <TableHead>Giờ bắt đầu</TableHead>
                          <TableHead>Giờ kết thúc</TableHead>
                          <TableHead>Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {schedules.map(schedule => (
                          <TableRow key={schedule.id} data-testid={`row-schedule-${schedule.id}`}>
                            <TableCell>{schedule.date}</TableCell>
                            <TableCell>{schedule.startTime}</TableCell>
                            <TableCell>{schedule.endTime}</TableCell>
                            <TableCell>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteSchedule(schedule.id)}
                                disabled={deleteScheduleMutation.isPending}
                                data-testid={`button-delete-schedule-${schedule.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bookings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Lịch hẹn của tôi</CardTitle>
                  <CardDescription>
                    Tổng số lịch hẹn: {bookings.length} | 
                    Tháng này: {bookings.filter(b => new Date(b.date).getMonth() === new Date().getMonth()).length}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {bookingsLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Bệnh nhân</TableHead>
                          <TableHead>Dịch vụ</TableHead>
                          <TableHead>Ngày</TableHead>
                          <TableHead>Giờ</TableHead>
                          <TableHead>Trạng thái</TableHead>
                          <TableHead>Ghi chú</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map(booking => (
                          <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                            <TableCell>{booking.patientName}</TableCell>
                            <TableCell>{booking.serviceName}</TableCell>
                            <TableCell>{booking.date}</TableCell>
                            <TableCell>{booking.time}</TableCell>
                            <TableCell>
                              <StatusBadge status={booking.status} />
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{booking.notes || '-'}</TableCell>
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
                  <CardDescription>Cập nhật thông tin bác sĩ</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="bio">Giới thiệu</Label>
                      <Textarea
                        id="bio"
                        value={doctorInfo.bio}
                        onChange={(e) => setDoctorInfo({ ...doctorInfo, bio: e.target.value })}
                        placeholder="Giới thiệu về bản thân..."
                        rows={4}
                        disabled={updateProfileMutation.isPending}
                        data-testid="input-bio"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="level">Trình độ</Label>
                      <Input
                        id="level"
                        value={doctorInfo.level}
                        onChange={(e) => setDoctorInfo({ ...doctorInfo, level: e.target.value })}
                        placeholder="Bác sĩ, Thạc sĩ, Tiến sĩ..."
                        disabled={updateProfileMutation.isPending}
                        data-testid="input-level"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="specialty">Chuyên khoa</Label>
                      <select
                        id="specialty"
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        value={doctorInfo.specialtyId}
                        onChange={(e) => setDoctorInfo({ ...doctorInfo, specialtyId: e.target.value })}
                        disabled={updateProfileMutation.isPending}
                        data-testid="select-specialty"
                      >
                        <option value="">Chọn chuyên khoa</option>
                        {specialties.map((s: Specialty) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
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
