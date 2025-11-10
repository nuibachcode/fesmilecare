import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Edit, Trash2, Users, Stethoscope, Briefcase, Calendar } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { User, Specialty, Service, Booking } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Fetch all specialties
  const { data: specialties = [], isLoading: specialtiesLoading } = useQuery<Specialty[]>({
    queryKey: ['/api/specialties'],
  });

  // Fetch all services
  const { data: services = [], isLoading: servicesLoading } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  // Fetch all bookings
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ['/api/bookings'],
  });

  // Update user role mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: Partial<User> }) => {
      await apiRequest('PATCH', `/api/users/${userId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({ title: 'Cập nhật vai trò thành công' });
    },
  });

  // Add specialty mutation
  const addSpecialtyMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      await apiRequest('POST', '/api/specialties', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/specialties'] });
      toast({ title: 'Thêm chuyên khoa thành công' });
    },
  });

  // Delete specialty mutation
  const deleteSpecialtyMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/specialties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/specialties'] });
      toast({ title: 'Xóa chuyên khoa thành công' });
    },
  });

  // Add service mutation
  const addServiceMutation = useMutation({
    mutationFn: async (data: { name: string; specialtyId: string; price: string }) => {
      await apiRequest('POST', '/api/services', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      toast({ title: 'Thêm dịch vụ thành công' });
    },
  });

  // Delete service mutation
  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      toast({ title: 'Xóa dịch vụ thành công' });
    },
  });

  // Update booking status mutation
  const updateBookingStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: 'confirmed' | 'canceled' }) => {
      await apiRequest('PATCH', `/api/bookings/${bookingId}/status`, { status });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      toast({ title: `Đã ${variables.status === 'confirmed' ? 'xác nhận' : 'hủy'} lịch hẹn` });
    },
  });

  const handleUpdateUserRole = (userId: string, newRole: 'user' | 'doctor' | 'admin') => {
    updateUserMutation.mutate({ userId, updates: { role: newRole } });
  };

  const handleToggleUserStatus = (userId: string, currentStatus: boolean) => {
    updateUserMutation.mutate({ userId, updates: { isActive: !currentStatus } });
  };

  const handleAddSpecialty = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('specialtyName') as HTMLInputElement).value;
    
    addSpecialtyMutation.mutate({ name });
    form.reset();
  };

  const handleDeleteSpecialty = (id: string) => {
    deleteSpecialtyMutation.mutate(id);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const name = (form.elements.namedItem('serviceName') as HTMLInputElement).value;
    const specialtyId = (form.elements.namedItem('specialtyId') as HTMLSelectElement).value;
    const price = (form.elements.namedItem('price') as HTMLInputElement).value;
    
    addServiceMutation.mutate({ name, specialtyId, price });
    form.reset();
  };

  const handleDeleteService = (id: string) => {
    deleteServiceMutation.mutate(id);
  };

  const handleUpdateBookingStatus = (bookingId: string, newStatus: 'confirmed' | 'canceled') => {
    updateBookingStatusMutation.mutate({ bookingId, status: newStatus });
  };

  return (
    <>
      <Header />
      <div className="min-h-screen pt-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-dashboard-title">
              Bảng điều khiển quản trị
            </h1>
            <p className="text-muted-foreground">Quản lý toàn bộ hệ thống phòng khám</p>
          </div>

          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
              <TabsTrigger value="users" className="gap-2" data-testid="tab-users">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Người dùng</span>
              </TabsTrigger>
              <TabsTrigger value="specialties" className="gap-2" data-testid="tab-specialties">
                <Stethoscope className="w-4 h-4" />
                <span className="hidden sm:inline">Chuyên khoa</span>
              </TabsTrigger>
              <TabsTrigger value="services" className="gap-2" data-testid="tab-services">
                <Briefcase className="w-4 h-4" />
                <span className="hidden sm:inline">Dịch vụ</span>
              </TabsTrigger>
              <TabsTrigger value="doctors" className="gap-2" data-testid="tab-doctors">
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Bác sĩ</span>
              </TabsTrigger>
              <TabsTrigger value="bookings" className="gap-2" data-testid="tab-bookings">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Lịch hẹn</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quản lý người dùng</CardTitle>
                  <CardDescription>Xem và chỉnh sửa thông tin người dùng</CardDescription>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Tên</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Vai trò</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead>Hành động</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {users.map(u => (
                            <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                              <TableCell>{u.name}</TableCell>
                              <TableCell>{u.email}</TableCell>
                              <TableCell>
                                <Select
                                  value={u.role}
                                  onValueChange={(value) => handleUpdateUserRole(u.id, value as any)}
                                  disabled={updateUserMutation.isPending}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="user">Bệnh nhân</SelectItem>
                                    <SelectItem value="doctor">Bác sĩ</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant={u.isActive ? 'default' : 'secondary'}
                                  size="sm"
                                  onClick={() => handleToggleUserStatus(u.id, u.isActive)}
                                  disabled={updateUserMutation.isPending}
                                  data-testid={`button-toggle-status-${u.id}`}
                                >
                                  {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                                </Button>
                              </TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm" data-testid={`button-edit-${u.id}`}>
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="specialties" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quản lý chuyên khoa</CardTitle>
                  <CardDescription>Thêm, sửa, xóa chuyên khoa</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddSpecialty} className="flex gap-4">
                    <Input 
                      name="specialtyName" 
                      placeholder="Tên chuyên khoa" 
                      required 
                      disabled={addSpecialtyMutation.isPending}
                      data-testid="input-specialty-name" 
                    />
                    <Button 
                      type="submit" 
                      disabled={addSpecialtyMutation.isPending}
                      data-testid="button-add-specialty"
                    >
                      {addSpecialtyMutation.isPending ? 'Đang thêm...' : 'Thêm'}
                    </Button>
                  </form>
                  
                  {specialtiesLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {specialties.map(specialty => (
                        <div key={specialty.id} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`specialty-${specialty.id}`}>
                          <span>{specialty.name}</span>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteSpecialty(specialty.id)}
                            disabled={deleteSpecialtyMutation.isPending}
                            data-testid={`button-delete-specialty-${specialty.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quản lý dịch vụ</CardTitle>
                  <CardDescription>Thêm, sửa, xóa dịch vụ</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={handleAddService} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Input 
                      name="serviceName" 
                      placeholder="Tên dịch vụ" 
                      required 
                      disabled={addServiceMutation.isPending}
                      data-testid="input-service-name" 
                    />
                    <select
                      name="specialtyId"
                      className="h-11 rounded-lg border border-input bg-background px-3 text-sm"
                      required
                      disabled={addServiceMutation.isPending}
                      data-testid="select-specialty"
                    >
                      <option value="">Chọn chuyên khoa</option>
                      {specialties.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <Input 
                      name="price" 
                      placeholder="Giá (VNĐ)" 
                      required 
                      disabled={addServiceMutation.isPending}
                      data-testid="input-price" 
                    />
                    <Button 
                      type="submit" 
                      disabled={addServiceMutation.isPending}
                      data-testid="button-add-service"
                    >
                      {addServiceMutation.isPending ? 'Đang thêm...' : 'Thêm'}
                    </Button>
                  </form>
                  
                  {servicesLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tên dịch vụ</TableHead>
                          <TableHead>Chuyên khoa</TableHead>
                          <TableHead>Giá</TableHead>
                          <TableHead>Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {services.map(service => (
                          <TableRow key={service.id} data-testid={`row-service-${service.id}`}>
                            <TableCell>{service.name}</TableCell>
                            <TableCell>
                              {specialties.find(s => s.id === service.specialtyId)?.name || 'N/A'}
                            </TableCell>
                            <TableCell>{service.price} VNĐ</TableCell>
                            <TableCell>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteService(service.id)}
                                disabled={deleteServiceMutation.isPending}
                                data-testid={`button-delete-service-${service.id}`}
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

            <TabsContent value="doctors" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Quản lý bác sĩ</CardTitle>
                  <CardDescription>Danh sách bác sĩ trong hệ thống</CardDescription>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Tên bác sĩ</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Chuyên khoa</TableHead>
                          <TableHead>Trình độ</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.filter(u => u.role === 'doctor').map(doctor => (
                          <TableRow key={doctor.id} data-testid={`row-doctor-${doctor.id}`}>
                            <TableCell>{doctor.name}</TableCell>
                            <TableCell>{doctor.email}</TableCell>
                            <TableCell>
                              {doctor.doctorInfo?.specialtyId 
                                ? specialties.find(s => s.id === doctor.doctorInfo?.specialtyId)?.name 
                                : 'Chưa cập nhật'}
                            </TableCell>
                            <TableCell>{doctor.doctorInfo?.level || 'Chưa cập nhật'}</TableCell>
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
                  <CardTitle>Quản lý lịch hẹn</CardTitle>
                  <CardDescription>Xem và cập nhật trạng thái lịch hẹn</CardDescription>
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
                          <TableHead>Bác sĩ</TableHead>
                          <TableHead>Dịch vụ</TableHead>
                          <TableHead>Ngày</TableHead>
                          <TableHead>Giờ</TableHead>
                          <TableHead>Trạng thái</TableHead>
                          <TableHead>Hành động</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map(booking => (
                          <TableRow key={booking.id} data-testid={`row-booking-${booking.id}`}>
                            <TableCell>{booking.patientName}</TableCell>
                            <TableCell>{booking.doctorName}</TableCell>
                            <TableCell>{booking.serviceName}</TableCell>
                            <TableCell>{booking.date}</TableCell>
                            <TableCell>{booking.time}</TableCell>
                            <TableCell>
                              <StatusBadge status={booking.status} />
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                {booking.status === 'pending' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                                      disabled={updateBookingStatusMutation.isPending}
                                      data-testid={`button-confirm-${booking.id}`}
                                    >
                                      Xác nhận
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleUpdateBookingStatus(booking.id, 'canceled')}
                                      disabled={updateBookingStatusMutation.isPending}
                                      data-testid={`button-cancel-${booking.id}`}
                                    >
                                      Hủy
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
