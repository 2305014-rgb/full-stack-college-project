import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Calendar, Heart, Settings, LogOut, PawPrint } from "lucide-react";
import ProfileEditForm from "@/components/ProfileEditForm";
import { profilesAPI, appointmentsAPI, adoptionsAPI } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const Profile = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("appointments");
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [adoptionApplications, setAdoptionApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: "all",
    from: "",
    to: "",
    service: "",
  });
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [selectedApt, setSelectedApt] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", time: "", notes: "" });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchData();
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [profileRes, appointmentsRes, adoptionsRes] = await Promise.all([
        profilesAPI.getMe().then((r) => r).catch(() => null),
        appointmentsAPI.getAll().then((r) => r).catch(() => null),
        adoptionsAPI.getAll().then((r) => r).catch(() => null),
      ]);

      if (profileRes?.data?.data !== undefined) setProfile(profileRes.data.data);
      if (appointmentsRes?.data?.data !== undefined) setAppointments(appointmentsRes.data.data || []);
      if (adoptionsRes?.data?.data !== undefined) setAdoptionApplications(adoptionsRes.data.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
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
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
  };

  const timeSlots = useMemo(
    () => [
      "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
      "12:00 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM",
      "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
    ],
    []
  );

  const timeToMinutes = (time12h) => {
    if (!time12h) return 0;
    const [time, modifier] = time12h.split(" ");
    let [hours, minutes] = time.split(":");
    hours = parseInt(hours, 10);
    minutes = parseInt(minutes || 0, 10);
    if (hours === 12) hours = 0;
    if (modifier === "PM") hours += 12;
    return hours * 60 + minutes;
  };

  const availableTimeSlots = useMemo(() => {
    if (!rescheduleForm.date) return timeSlots;

    const today = new Date();
    const selectedDate = new Date(rescheduleForm.date);
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate.getTime() === today.getTime()) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      return timeSlots.filter((slot) => timeToMinutes(slot) > currentMinutes);
    }

    return timeSlots;
  }, [rescheduleForm.date, timeSlots]);

  const filteredAppointments = useMemo(() => {
    return (appointments || []).filter((apt) => {
      if (filters.status !== "all" && apt.status !== filters.status) return false;
      if (filters.service && !String(apt.service || "").toLowerCase().includes(filters.service.toLowerCase().trim()))
        return false;

      if (filters.from) {
        const fromDate = new Date(filters.from);
        fromDate.setHours(0, 0, 0, 0);
        const aptDate = new Date(apt.date);
        aptDate.setHours(0, 0, 0, 0);
        if (aptDate < fromDate) return false;
      }

      if (filters.to) {
        const toDate = new Date(filters.to);
        toDate.setHours(23, 59, 59, 999);
        const aptDate = new Date(apt.date);
        if (aptDate > toDate) return false;
      }

      return true;
    });
  }, [appointments, filters]);

  const canUserModify = (apt) => {
    if (!apt) return false;
    if (apt.status === "cancelled" || apt.status === "completed") return false;
    // If appointment date is in the past, don't allow modify
    const aptDate = new Date(apt.date);
    const today = new Date();
    aptDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return aptDate >= today;
  };

  const handleCancelAppointment = async (apt) => {
    try {
      await appointmentsAPI.cancel(apt._id || apt.id);
      toast.success("Appointment cancelled");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel appointment");
    }
  };

  const openReschedule = (apt) => {
    setSelectedApt(apt);
    const dateStr = apt?.date ? new Date(apt.date).toISOString().split("T")[0] : "";
    setRescheduleForm({ date: dateStr, time: "", notes: apt?.notes || "" });
    setRescheduleOpen(true);
  };

  const convertTo24Hour = (time12h) => {
    if (!time12h) return "";
    const [time, modifier] = time12h.split(" ");
    let [hours, minutes] = time.split(":");
    if (hours === "12") hours = "00";
    if (modifier === "PM") hours = parseInt(hours, 10) + 12;
    return `${hours.toString().padStart(2, "0")}:${minutes}`;
  };

  const handleRescheduleSubmit = async () => {
    if (!selectedApt) return;
    if (!rescheduleForm.date) return toast.error("Please select a date");
    if (!rescheduleForm.time) return toast.error("Please select a time");

    setRescheduleLoading(true);
    try {
      // Convert date to ISO at local start-of-day, same as other booking flows
      const [year, month, day] = rescheduleForm.date.split("-");
      const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 0, 0, 0);
      const dateISO = dateObj.toISOString();

      const time24h = convertTo24Hour(rescheduleForm.time);

      await appointmentsAPI.reschedule(selectedApt._id || selectedApt.id, {
        date: dateISO,
        time: time24h,
        notes: rescheduleForm.notes,
      });

      toast.success("Appointment rescheduled");
      setRescheduleOpen(false);
      setSelectedApt(null);
      fetchData();
    } catch (error) {
      const msg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).join(", ")
        : error.response?.data?.message;
      toast.error(msg || "Failed to reschedule appointment");
    } finally {
      setRescheduleLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <Helmet>
        <title>My Profile - FurEver Care</title>
        <meta name="description" content="Manage your profile, view appointments, and track adoption applications." />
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
                    FurEver<span className="text-primary"> Care</span>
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
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-2">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">
                    {isLoading ? (
                      <Skeleton className="h-8 w-40" />
                    ) : (
                      profile?.username || user?.email?.split("@")[0] || "User"
                    )}
                  </h1>
                  <p className="text-muted-foreground">{user?.email}</p>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
                <TabsTrigger value="appointments" className="gap-2">
                  <Calendar className="w-4 h-4 hidden sm:inline" />
                  Appointments
                </TabsTrigger>
                <TabsTrigger value="adoptions" className="gap-2">
                  <Heart className="w-4 h-4 hidden sm:inline" />
                  Adoptions
                </TabsTrigger>
                <TabsTrigger value="services" className="gap-2">
                  <PawPrint className="w-4 h-4 hidden sm:inline" />
                  Services
                </TabsTrigger>
                <TabsTrigger value="settings" className="gap-2">
                  <Settings className="w-4 h-4 hidden sm:inline" />
                  Settings
                </TabsTrigger>
              </TabsList>

              <TabsContent value="appointments" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Appointment History</h2>
                <Card className="shadow-soft">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="text-sm text-muted-foreground">Status</label>
                        <Select
                          value={filters.status}
                          onValueChange={(v) => setFilters((p) => ({ ...p, status: v }))}
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue placeholder="All" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground">From</label>
                        <Input
                          type="date"
                          value={filters.from}
                          onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value }))}
                          className="h-10"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground">To</label>
                        <Input
                          type="date"
                          value={filters.to}
                          onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value }))}
                          className="h-10"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-muted-foreground">Service</label>
                        <Input
                          placeholder="Search service"
                          value={filters.service}
                          onChange={(e) => setFilters((p) => ({ ...p, service: e.target.value }))}
                          className="h-10"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end mt-3">
                      <Button
                        variant="outline"
                        onClick={() => setFilters({ status: "all", from: "", to: "", service: "" })}
                      >
                        Clear Filters
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-32 w-full" />
                    ))}
                  </div>
                ) : filteredAppointments.length > 0 ? (
                  <div className="grid gap-4">
                    {filteredAppointments.map((apt) => (
                      <Card key={apt._id || apt.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-foreground">{apt.service}</h3>
                                {getStatusBadge(apt.status)}
                              </div>
                              <p className="text-muted-foreground">
                                Pet: {apt.pet_name} ({apt.pet_type})
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Date: {new Date(apt.date).toLocaleDateString()} at {apt.time}
                              </p>
                              {apt.notes && (
                                <p className="text-sm text-muted-foreground">Notes: {apt.notes}</p>
                              )}
                            </div>
                            {canUserModify(apt) && (
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => openReschedule(apt)}
                                >
                                  Reschedule
                                </Button>
                                <Button
                                  variant="destructive"
                                  onClick={() => handleCancelAppointment(apt)}
                                >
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
                      <p className="text-muted-foreground">No appointments match your filters</p>
                      <Button variant="hero" className="mt-4" onClick={() => navigate("/")}>
                        Book an Appointment
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="adoptions" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Adoption Applications</h2>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <Skeleton key={i} className="h-32 w-full" />
                    ))}
                  </div>
                ) : adoptionApplications.length > 0 ? (
                  <div className="grid gap-4">
                    {adoptionApplications.map((app) => (
                      <Card key={app._id || app.id} className="shadow-soft">
                        <CardContent className="p-6">
                          <div className="flex flex-col sm:flex-row gap-4">
                            {app.pet?.image_url && (
                              <img
                                src={app.pet.image_url}
                                alt={app.pet.name}
                                className="w-20 h-20 rounded-lg object-cover"
                              />
                            )}
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-foreground">
                                  {app.pet?.name || "Pet"}
                                </h3>
                                {getStatusBadge(app.status)}
                              </div>
                              <p className="text-muted-foreground">
                                {app.pet?.breed} • {app.pet?.type}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Applied: {new Date(app.createdAt).toLocaleDateString()}
                              </p>
                            </div>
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
                      <Button variant="hero" className="mt-4" onClick={() => navigate("/adoptions")}>
                        Browse Pets
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="services" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Service Bookings</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Service bookings are now shown in the Appointments tab above.
                </p>
                <Card className="shadow-soft">
                  <CardContent className="p-8 text-center">
                    <PawPrint className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">View your service bookings in the Appointments tab</p>
                    <Button variant="hero" className="mt-4" onClick={() => setActiveTab("appointments")}>
                      View Appointments
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground">Profile Settings</h2>
                <Card className="shadow-soft">
                  <CardHeader>
                    <CardTitle>Update Your Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ) : (
                      <ProfileEditForm profile={profile} userId={user?.id || ""} />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </main>
      </div>

      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
            <DialogDescription>
              Select a new date and time for your appointment.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">
            <div>
              <label className="text-sm text-muted-foreground">Date</label>
              <Input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={rescheduleForm.date}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, date: e.target.value }))}
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Time</label>
              <Select
                value={rescheduleForm.time}
                onValueChange={(v) => setRescheduleForm((p) => ({ ...p, time: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {availableTimeSlots.length > 0 ? (
                    availableTimeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="__none" disabled>
                      No available times for today
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">Notes (optional)</label>
              <Textarea
                value={rescheduleForm.notes}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, notes: e.target.value }))}
                className="min-h-[80px] resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRescheduleOpen(false)} disabled={rescheduleLoading}>
              Close
            </Button>
            <Button variant="hero" onClick={handleRescheduleSubmit} disabled={rescheduleLoading}>
              {rescheduleLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Profile;

