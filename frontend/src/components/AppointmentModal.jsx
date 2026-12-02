import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, PawPrint, User, Phone, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { appointmentsAPI } from "@/lib/api";
import qrCodeImage from "@/assets/QR-code.jpeg";

const AppointmentModal = ({ isOpen, onClose, onRequireAuth }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    ownerName: "",
    petName: "",
    petType: "",
    service: "",
    date: "",
    time: "",
    phone: "",
    notes: "",
    paymentRef: "",
  });
  const [errors, setErrors] = useState({});
  const envQrUrl = import.meta.env.VITE_UPI_QR_URL || "";
  const UPI_QR_URL = envQrUrl && !envQrUrl.includes("your-domain.com") ? envQrUrl : qrCodeImage;
  const UPI_ID = import.meta.env.VITE_UPI_ID || "";
  const UPI_NAME = import.meta.env.VITE_UPI_NAME || "FurEver Care";

  // Service prices mapping
  const servicePrices = {
    grooming: 1500,
    checkup: 2000,
    vaccination: 1200,
    consultation: 1500,
    emergency: 3000,
  };

  const validatePhone = (phone) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    // Must be exactly 10 digits
    return cleaned.length === 10;
  };

  // Convert 12-hour time to 24-hour format
  const convertTo24Hour = (time12h) => {
    if (!time12h) return '';
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    if (hours === '12') {
      hours = '00';
    }
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  };

  // Capitalize first letter
  const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.ownerName.trim()) {
      newErrors.ownerName = "Owner name is required";
    }

    if (!formData.petName.trim()) {
      newErrors.petName = "Pet name is required";
    }

    if (!formData.petType) {
      newErrors.petType = "Please select pet type";
    }

    if (!formData.service) {
      newErrors.service = "Please select a service";
    }

    if (!formData.date) {
      newErrors.date = "Please select a date";
    }

    if (!formData.time) {
      newErrors.time = "Please select a time";
    }

    if (!validatePhone(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number (exactly 10 digits)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to book an appointment");
      onClose();
      onRequireAuth();
      return;
    }

    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsLoading(true);

    try {
      // Clean phone number (remove all non-digits)
      const cleanedPhone = formData.phone.replace(/\D/g, '');
      
      // Convert date to ISO format (YYYY-MM-DD to ISO)
      // Use start of day in local timezone, then convert to UTC
      let dateISO = formData.date;
      if (formData.date) {
        // Create date at start of day (00:00:00) in local timezone
        const [year, month, day] = formData.date.split('-');
        const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), 0, 0, 0);
        // Convert to ISO string (this will be in UTC)
        dateISO = dateObj.toISOString();
      }
      
      // Convert time to 24-hour format
      const time24h = convertTo24Hour(formData.time);
      
      // Capitalize pet type and service
      const petTypeCapitalized = capitalize(formData.petType);
      const serviceCapitalized = capitalize(formData.service);

      await appointmentsAPI.create({
        owner_name: formData.ownerName.trim(),
        pet_name: formData.petName.trim(),
        pet_type: petTypeCapitalized,
        service: serviceCapitalized,
        date: dateISO,
        time: time24h,
        phone: cleanedPhone,
        notes: formData.notes?.trim() || null,
        payment: {
          method: formData.paymentRef?.trim() ? "upi_qr" : "none",
          reference: formData.paymentRef?.trim() || null,
        },
      });

      toast.success(`Your appointment for ${formData.petName} has been scheduled for ${formData.date} at ${formData.time}.`);
      onClose();
      setFormData({
        ownerName: "",
        petName: "",
        petType: "",
        service: "",
        date: "",
        time: "",
        phone: "",
        notes: "",
        paymentRef: "",
      });
      setErrors({});
    } catch (error) {
      // Show backend validation errors
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        setErrors(backendErrors);
        const errorMessages = Object.values(backendErrors).join(', ');
        toast.error(errorMessages || error.response?.data?.message || "Validation failed. Please check the form.");
      } else {
        toast.error(error.response?.data?.message || "Failed to book appointment. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const timeSlots = [
    "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM",
    "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
  ];

  // Convert 12-hour time to minutes for comparison
  const timeToMinutes = (time12h) => {
    if (!time12h) return 0;
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    hours = parseInt(hours, 10);
    minutes = parseInt(minutes || 0, 10);
    
    if (hours === 12) {
      hours = 0;
    }
    if (modifier === 'PM') {
      hours += 12;
    }
    return hours * 60 + minutes;
  };

  // Get available time slots based on selected date
  const availableTimeSlots = useMemo(() => {
    if (!formData.date) {
      return timeSlots;
    }

    const today = new Date();
    const selectedDate = new Date(formData.date);
    
    // Reset time to midnight for comparison
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    // If selected date is today, filter out past times
    if (selectedDate.getTime() === today.getTime()) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      
      return timeSlots.filter(slot => {
        const slotMinutes = timeToMinutes(slot);
        return slotMinutes > currentMinutes;
      });
    }

    // For future dates, show all time slots
    return timeSlots;
  }, [formData.date]);

  // Reset time if it's no longer available when date changes
  useEffect(() => {
    if (formData.date && formData.time) {
      if (!availableTimeSlots.includes(formData.time)) {
        setFormData(prev => ({ ...prev, time: "" }));
      }
    }
  }, [formData.date, availableTimeSlots]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
          />

          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg my-8"
            >
              <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                <div className="gradient-hero p-6 text-center relative">
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30 transition-colors"
                    disabled={isLoading}
                  >
                    <X className="w-5 h-5 text-primary-foreground" />
                  </button>
                  <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                    <Calendar className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h2 className="text-2xl font-bold text-primary-foreground">
                    Book Appointment
                  </h2>
                  <p className="text-primary-foreground/80 text-sm mt-1">
                    Schedule a visit for your pet
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Owner Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          placeholder="Your name"
                          value={formData.ownerName}
                          onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.ownerName ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.ownerName && (
                        <p className="text-destructive text-sm mt-1">{errors.ownerName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="tel"
                          placeholder="+91 123 456 7890"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.phone ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-destructive text-sm mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Pet Name
                      </label>
                      <div className="relative">
                        <PawPrint className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          placeholder="Your pet's name"
                          value={formData.petName}
                          onChange={(e) => setFormData({ ...formData, petName: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.petName ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.petName && (
                        <p className="text-destructive text-sm mt-1">{errors.petName}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Pet Type
                      </label>
                      <Select
                        value={formData.petType}
                        onValueChange={(value) => setFormData({ ...formData, petType: value })}
                        disabled={isLoading}
                      >
                        <SelectTrigger className={`h-12 ${errors.petType ? 'border-destructive' : ''}`}>
                          <SelectValue placeholder="Select pet type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dog">Dog</SelectItem>
                          <SelectItem value="cat">Cat</SelectItem>
                          <SelectItem value="bird">Bird</SelectItem>
                          <SelectItem value="rabbit">Rabbit</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.petType && (
                        <p className="text-destructive text-sm mt-1">{errors.petType}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Service Required
                    </label>
                    <Select
                      value={formData.service}
                      onValueChange={(value) => setFormData({ ...formData, service: value })}
                      disabled={isLoading}
                    >
                      <SelectTrigger className={`h-12 ${errors.service ? 'border-destructive' : ''}`}>
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="grooming">Pet Grooming - ₹1,500</SelectItem>
                        <SelectItem value="checkup">Health Checkup - ₹2,000</SelectItem>
                        <SelectItem value="vaccination">Vaccination - ₹1,200</SelectItem>
                        <SelectItem value="consultation">Vet Consultation - ₹1,500</SelectItem>
                        <SelectItem value="emergency">Emergency Care - ₹3,000</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.service && servicePrices[formData.service] && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Price: <span className="font-semibold text-primary">₹{servicePrices[formData.service].toLocaleString('en-IN')}</span> per session
                      </p>
                    )}
                    {errors.service && (
                      <p className="text-destructive text-sm mt-1">{errors.service}</p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Preferred Date
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.date ? 'border-destructive' : ''}`}
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </div>
                      {errors.date && (
                        <p className="text-destructive text-sm mt-1">{errors.date}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Preferred Time
                      </label>
                      <Select
                        value={formData.time}
                        onValueChange={(value) => setFormData({ ...formData, time: value })}
                        disabled={isLoading}
                      >
                        <SelectTrigger className={`h-12 ${errors.time ? 'border-destructive' : ''}`}>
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
                            <SelectItem value="" disabled>
                              No available times for today
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      {errors.time && (
                        <p className="text-destructive text-sm mt-1">{errors.time}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Additional Notes (Optional)
                    </label>
                    <Textarea
                      placeholder="Any special requirements or notes about your pet..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="min-h-[80px] resize-none"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="border border-border rounded-xl p-4 bg-secondary/40">
                    <p className="font-semibold text-foreground mb-1">Payment (Optional)</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      You can pay by scanning UPI QR and enter the transaction/reference ID here. Booking works even without payment.
                    </p>

                    {(UPI_QR_URL || UPI_ID) ? (
                      <div className="grid md:grid-cols-2 gap-4 items-start">
                        <div className="space-y-2">
                          {UPI_QR_URL ? (
                            <img
                              src={UPI_QR_URL}
                              alt="UPI QR"
                              className="w-full max-w-[220px] rounded-lg border border-border bg-background"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full max-w-[220px] h-[220px] rounded-lg border border-border bg-background flex items-center justify-center text-sm text-muted-foreground">
                              Add UPI QR image
                            </div>
                          )}
                          {UPI_ID && (
                            <p className="text-sm text-muted-foreground">
                              UPI: <span className="font-medium text-foreground">{UPI_ID}</span>
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground">Pay to: {UPI_NAME}</p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">
                            Transaction / Reference ID
                          </label>
                          <Input
                            placeholder="e.g. 1234567890"
                            value={formData.paymentRef}
                            onChange={(e) => setFormData({ ...formData, paymentRef: e.target.value })}
                            disabled={isLoading}
                            className="h-12"
                          />
                          <p className="text-xs text-muted-foreground mt-2">
                            After payment, copy the UPI reference number here so admin can verify.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Admin has not configured UPI QR yet. (Set `VITE_UPI_QR_URL` or `VITE_UPI_ID` in frontend env.)
                      </p>
                    )}
                  </div>

                  <Button variant="hero" size="lg" type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      "Book Appointment"
                    )}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    {user ? "You'll receive a confirmation with appointment details" : "Please login to book an appointment"}
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AppointmentModal;

