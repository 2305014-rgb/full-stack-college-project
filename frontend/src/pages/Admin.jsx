import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useAdmin } from "@/contexts/AdminContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, PawPrint, Calendar, Heart, Package, Users, MessageSquare,
  Check, X, Plus, LogOut, UserCheck, UserX, Trash2
} from "lucide-react";
import { toast } from "sonner";
import AdminPetForm from "@/components/admin/AdminPetForm";
import AdminServiceForm from "@/components/admin/AdminServiceForm";
import { adminAPI } from "@/lib/api";


const Admin = () => {
  const { admin, signOut, loading: adminLoading } = useAdmin();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [showPetForm, setShowPetForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [pets, setPets] = useState([]);
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    if (!adminLoading && !admin) {
      navigate("/admin/login");
      return;
    }


    if (admin) {
      fetchData();
    }
  }, [admin, adminLoading, navigate]);


  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [overviewRes, usersRes, appointmentsRes, applicationsRes, contactsRes, petsRes, servicesRes] = await Promise.all([
        adminAPI.getOverview().then((r) => r).catch(() => null),
        adminAPI.getUsers().then((r) => r).catch(() => null),
        adminAPI.getAppointments().then((r) => r).catch(() => null),
        adminAPI.getAdoptions().then((r) => r).catch(() => null),
        adminAPI.getContacts().then((r) => r).catch(() => null),
        adminAPI.getAllPets().then((r) => r).catch(() => null),
        adminAPI.getAllServices().then((r) => r).catch(() => null),
      ]);


      if (overviewRes?.data?.data !== undefined) setOverview(overviewRes.data.data || {});
      if (usersRes?.data?.data !== undefined) setUsers(usersRes.data.data || []);
      if (appointmentsRes?.data?.data !== undefined) {
        const allAppointments = appointmentsRes.data.data || [];
        setAppointments(allAppointments);
        setBookings(allAppointments);
      }
      if (applicationsRes?.data?.data !== undefined) setApplications(applicationsRes.data.data || []);
      if (contactsRes?.data?.data !== undefined) setContacts(contactsRes.data.data || []);
      if (petsRes?.data?.data !== undefined) setPets(petsRes.data.data || []);
      if (servicesRes?.data?.data !== undefined) setServices(servicesRes.data.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };


  /** Refetch only appointments and overview (used after confirm/cancel to avoid full fetch and keep dashboard from going empty on partial failure) */
  const refetchAppointmentsAndOverview = async () => {
    try {
      const [overviewRes, appointmentsRes] = await Promise.all([
        adminAPI.getOverview().then((r) => r).catch(() => null),
        adminAPI.getAppointments().then((r) => r).catch(() => null),
      ]);
      if (overviewRes?.data?.data !== undefined) setOverview(overviewRes.data.data || {});
      if (appointmentsRes?.data?.data !== undefined) {
        const allAppointments = appointmentsRes.data.data || [];
        setAppointments(allAppointments);
        setBookings(allAppointments);
      }
    } catch (err) {
      console.error("Error refetching appointments:", err);
    }
  };


  const updateAppointment = async (id, status) => {
    try {
      await adminAPI.updateAppointment(id, { status });
      toast.success("Appointment updated successfully");
      await refetchAppointmentsAndOverview();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update appointment");
    }
  };


  const updateApplication = async (id, status) => {
    try {
      await adminAPI.updateAdoption(id, { status });
      toast.success("Adoption application updated successfully");
      const [overviewRes, applicationsRes] = await Promise.all([
        adminAPI.getOverview().then((r) => r).catch(() => null),
        adminAPI.getAdoptions().then((r) => r).catch(() => null),
      ]);
      if (overviewRes?.data?.data !== undefined) setOverview(overviewRes.data.data || {});
      if (applicationsRes?.data?.data !== undefined) setApplications(applicationsRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update application");
    }
  };


  const updateBooking = async (id, status) => {
    try {
      await adminAPI.updateAppointment(id, { status });
      toast.success("Service booking updated successfully");
      await refetchAppointmentsAndOverview();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update booking");
    }
  };


  const updateContact = async (id, data) => {
    try {
      await adminAPI.updateContact(id, data);
      toast.success("Contact updated successfully");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update contact");
    }
  };


  const deleteContact = async (id) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;
    try {
      await adminAPI.deleteContact(id);
      toast.success("Contact deleted successfully");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete contact");
    }
  };


  const toggleUserBlock = async (userId, blocked) => {
    try {
      await adminAPI.blockUser(userId, blocked);
      toast.success(`User ${blocked ? 'blocked' : 'unblocked'} successfully`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update user");
    }
  };


  const deletePet = async (id) => {
    if (!confirm("Are you sure you want to delete this pet?")) return;
    try {
      await adminAPI.deletePet(id);
      toast.success("Pet deleted");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete pet");
    }
  };


  const deleteService = async (id) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await adminAPI.deleteService(id);
      toast.success("Service deleted");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete service");
    }
  };


  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };


  const getStatusBadge = (status) => {
    const variants = {
      pending: "secondary",
      confirmed: "default",
      completed: "outline",
      cancelled: "destructive",
      approved: "default",
      rejected: "destructive",
      new: "secondary",
      read: "default",
      replied: "default",
      archived: "outline",
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
  };


  if (adminLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }


  if (!admin) return null;


  return (
    <>
      <Helmet>
        <title>Admin Dashboard - FurEver Care</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>


      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-button">
                    <PawPrint className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <span className="text-xl font-bold text-foreground">
                    Admin <span className="text-primary">Dashboard</span>
                  </span>
                </div>
              </div>
              <Button variant="ghost" onClick={handleLogout} className="text-muted-foreground">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </header>


        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalUsers || 0}</p>
                    <p className="text-sm text-muted-foreground">Users</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <PawPrint className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalPets || 0}</p>
                    <p className="text-sm text-muted-foreground">Pets</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalAppointments || 0}</p>
                    <p className="text-sm text-muted-foreground">Appointments</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <Package className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalAppointments || 0}</p>
                    <p className="text-sm text-muted-foreground">Bookings</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalAdoptionApplications || 0}</p>
                    <p className="text-sm text-muted-foreground">Adoptions</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalContacts || 0}</p>
                    <p className="text-sm text-muted-foreground">Contacts</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-soft">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Package className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{overview?.totalServices || 0}</p>
                    <p className="text-sm text-muted-foreground">Services</p>
                  </div>
                </CardContent>
              </Card>
            </div>


            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-8 lg:w-auto lg:inline-grid">
                <TabsTrigger value="overview" className="gap-2">
                  <Calendar className="w-4 h-4 hidden sm:inline" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="users" className="gap-2">
                  <Users className="w-4 h-4 hidden sm:inline" />
                  Users
                </TabsTrigger>
                <TabsTrigger value="appointments" className="gap-2">
                  <Calendar className="w-4 h-4 hidden sm:inline" />
                  Appointments
                </TabsTrigger>
                <TabsTrigger value="applications" className="gap-2">
                  <Heart className="w-4 h-4 hidden sm:inline" />
                  Applications
                </TabsTrigger>
                <TabsTrigger value="bookings" className="gap-2">
                  <Package className="w-4 h-4 hidden sm:inline" />
                  Bookings
                </TabsTrigger>
                <TabsTrigger value="pets" className="gap-2">
                  <PawPrint className="w-4 h-4 hidden sm:inline" />
                  Pets
                </TabsTrigger>
                <TabsTrigger value="contacts" className="gap-2">
                  <MessageSquare className="w-4 h-4 hidden sm:inline" />
                  Contacts
                </TabsTrigger>
                <TabsTrigger value="services" className="gap-2">
                  <Package className="w-4 h-4 hidden sm:inline" />
                  Services
                </TabsTrigger>
              </TabsList>


              <TabsContent value="overview" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Dashboard Overview</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Card className="shadow-soft">
                      <CardHeader>
                        <CardTitle>Upcoming Appointments</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {overview?.upcomingAppointments && overview.upcomingAppointments.length > 0 ? (
                          <div className="space-y-3">
                            {overview.upcomingAppointments.map((apt) => (
                              <div key={apt._id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div>
                                  <p className="font-semibold text-foreground">{apt.service}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {apt.pet_name} • {new Date(apt.date).toLocaleDateString()} at {apt.time}
                                  </p>
                                </div>
                                {getStatusBadge(apt.status)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground text-center py-4">No upcoming appointments</p>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </TabsContent>


              <TabsContent value="users" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">User Management</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : users.length > 0 ? (
                  <div className="grid gap-4">
                    {users.map((user) => (
                      <Card key={user._id || user.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{user.email}</h3>
                                {user.blocked ? (
                                  <Badge variant="destructive">Blocked</Badge>
                                ) : (
                                  <Badge variant="default">Active</Badge>
                                )}
                              </div>
                              {user.phone && (
                                <p className="text-sm text-muted-foreground">Phone: {user.phone}</p>
                              )}
                              <p className="text-sm text-muted-foreground">
                                Joined: {new Date(user.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              {user.blocked ? (
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => toggleUserBlock(user._id || user.id, false)}
                                >
                                  <UserCheck className="w-4 h-4 mr-1" />
                                  Unblock
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => toggleUserBlock(user._id || user.id, true)}
                                >
                                  <UserX className="w-4 h-4 mr-1" />
                                  Block
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No users found</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="appointments" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">All Appointments</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : appointments.length > 0 ? (
                  <div className="grid gap-4">
                    {appointments.map((apt) => (
                      <Card key={apt._id || apt.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{apt.service}</h3>
                                {getStatusBadge(apt.status)}
                              </div>
                              <p className="text-muted-foreground">
                                Pet: {apt.pet_name} ({apt.pet_type}) • Owner: {apt.owner_name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Date: {new Date(apt.date).toLocaleDateString()} at {apt.time}
                              </p>
                              <p className="text-sm text-muted-foreground">Phone: {apt.phone}</p>
                              {apt.payment?.method === "upi_qr" && (
                                <p className="text-sm text-muted-foreground">
                                  Payment:{" "}
                                  <span className="font-medium text-foreground">
                                    {apt.payment.status || "pending"}
                                  </span>
                                  {apt.payment.reference ? ` • Ref: ${apt.payment.reference}` : ""}
                                </p>
                              )}
                            </div>
                            {apt.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => updateAppointment(apt._id || apt.id, "confirmed")}
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => updateAppointment(apt._id || apt.id, "cancelled")}
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No appointments yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="applications" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Adoption Applications</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : applications.length > 0 ? (
                  <div className="grid gap-4">
                    {applications.map((app) => (
                      <Card key={app._id || app.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row gap-4">
                            {app.pet?.image_url && (
                              <img
                                src={app.pet.image_url}
                                alt={app.pet.name}
                                className="w-20 h-20 rounded-lg object-cover"
                              />
                            )}
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{app.pet?.name}</h3>
                                {getStatusBadge(app.status)}
                              </div>
                              <p className="text-muted-foreground">{app.pet?.breed} • {app.pet?.type}</p>
                              <p className="text-sm text-muted-foreground">
                                Applicant: {app.full_name} • {app.email} • {app.phone}
                              </p>
                              <p className="text-sm text-muted-foreground">Address: {app.address}</p>
                              <p className="text-sm text-muted-foreground">Reason: {app.reason}</p>
                            </div>
                            {app.status === "pending" && (
                              <div className="flex gap-2 lg:flex-col">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => updateApplication(app._id || app.id, "approved")}
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => updateApplication(app._id || app.id, "rejected")}
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No adoption applications yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="bookings" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Service Bookings</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : bookings.length > 0 ? (
                  <div className="grid gap-4">
                    {bookings.map((booking) => (
                      <Card key={booking._id || booking.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{booking.service}</h3>
                                {getStatusBadge(booking.status)}
                              </div>
                              <p className="text-muted-foreground">
                                Pet: {booking.pet_name} ({booking.pet_type}) • Owner: {booking.owner_name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Date: {new Date(booking.date).toLocaleDateString()} at {booking.time}
                              </p>
                              {booking.phone && (
                                <p className="text-sm text-muted-foreground">
                                  Contact: {booking.phone}
                                </p>
                              )}
                              {booking.notes && (
                                <p className="text-sm text-muted-foreground">Notes: {booking.notes}</p>
                              )}
                            </div>
                            {booking.status === "pending" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={() => updateBooking(booking._id || booking.id, "confirmed")}
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Confirm
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => updateBooking(booking._id || booking.id, "cancelled")}
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Cancel
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No service bookings yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="pets" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Manage Pets</h2>
                  <Button variant="hero" onClick={() => { setEditingPet(null); setShowPetForm(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Pet
                  </Button>
                </div>


                {showPetForm && (
                  <AdminPetForm
                    pet={editingPet}
                    onClose={() => { setShowPetForm(false); setEditingPet(null); }}
                    onSuccess={() => {
                      setShowPetForm(false);
                      setEditingPet(null);
                      fetchData();
                    }}
                  />
                )}


                {isLoading ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
                  </div>
                ) : pets.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {pets.map((pet) => (
                      <Card key={pet._id || pet.id} className="shadow-soft overflow-hidden">
                        {pet.image_url && (
                          <img
                            src={pet.image_url}
                            alt={pet.name}
                            className="w-full h-32 object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/Dog.jpeg';
                            }}
                          />
                        )}
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-foreground">{pet.name}</h3>
                            <Badge variant={pet.is_available ? "default" : "secondary"}>
                              {pet.is_available ? "Available" : "Adopted"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">
                            {pet.breed} • {pet.type} • {pet.gender}
                          </p>
                          <p className="text-sm text-muted-foreground mb-3">
                            Age: {pet.age}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => { setEditingPet(pet); setShowPetForm(true); }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deletePet(pet._id || pet.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <PawPrint className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No pets yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="contacts" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Contact Inquiries</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
                  </div>
                ) : contacts.length > 0 ? (
                  <div className="grid gap-4">
                    {contacts.map((contact) => (
                      <Card key={contact._id || contact.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-foreground">{contact.name}</h3>
                                {getStatusBadge(contact.status)}
                              </div>
                              <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">
                                  <strong>Email:</strong> <a href={`mailto:${contact.email}`} className="text-primary hover:underline">{contact.email}</a>
                                </p>
                                {contact.phone && (
                                  <p className="text-sm text-muted-foreground">
                                    <strong>Phone:</strong> <a href={`tel:${contact.phone}`} className="text-primary hover:underline">{contact.phone}</a>
                                  </p>
                                )}
                                <p className="text-sm text-muted-foreground">
                                  <strong>Submitted:</strong> {new Date(contact.createdAt).toLocaleDateString()} at {new Date(contact.createdAt).toLocaleTimeString()}
                                </p>
                              </div>
                              <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm font-medium text-foreground mb-1">Message:</p>
                                <p className="text-sm text-foreground whitespace-pre-wrap">{contact.message}</p>
                              </div>
                              {contact.admin_notes && (
                                <div className="mt-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                                  <p className="text-sm font-medium text-primary mb-1">Admin Notes:</p>
                                  <p className="text-sm text-foreground whitespace-pre-wrap">{contact.admin_notes}</p>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-2 lg:min-w-[200px]">
                              <select
                                value={contact.status}
                                onChange={(e) => updateContact(contact._id || contact.id, { status: e.target.value })}
                                className="px-3 py-2 rounded-md border border-border bg-background text-foreground text-sm"
                              >
                                <option value="new">New</option>
                                <option value="read">Read</option>
                                <option value="replied">Replied</option>
                                <option value="archived">Archived</option>
                              </select>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteContact(contact._id || contact.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No contact inquiries yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>


              <TabsContent value="services" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-foreground">Manage Services</h2>
                  <Button variant="hero" onClick={() => { setEditingService(null); setShowServiceForm(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Service
                  </Button>
                </div>


                {showServiceForm && (
                  <AdminServiceForm
                    service={editingService}
                    onClose={() => { setShowServiceForm(false); setEditingService(null); }}
                    onSuccess={() => {
                      setShowServiceForm(false);
                      setEditingService(null);
                      fetchData();
                    }}
                  />
                )}


                {isLoading ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
                  </div>
                ) : services.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {services.map((service) => (
                      <Card key={service._id || service.id} className="shadow-soft overflow-hidden">
                        {service.image_url && (
                          <img
                            src={service.image_url}
                            alt={service.name}
                            className="w-full h-32 object-cover"
                          />
                        )}
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-foreground">{service.name}</h3>
                            <Badge variant={service.is_active ? "default" : "secondary"}>
                              {service.is_active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1 line-clamp-2">
                            {service.description}
                          </p>
                          <p className="text-sm font-semibold text-primary mb-1">
                            {service.price === 0
                              ? 'Pricing varies'
                              : `₹${service.price.toLocaleString('en-IN')}`}
                            {service.duration && ` • ${service.duration}`}
                          </p>
                          <p className="text-xs text-muted-foreground mb-3">
                            {service.category === 'main' ? 'Main Service' : 'Additional Service'} • {service.color}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => { setEditingService(service); setShowServiceForm(true); }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteService(service._id || service.id)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="shadow-soft">
                    <CardContent className="p-8 text-center">
                      <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No services yet</p>
                      <Button variant="hero" className="mt-4" onClick={() => { setEditingService(null); setShowServiceForm(true); }}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Service
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        </main>
      </div>
    </>
  );
};


export default Admin;
