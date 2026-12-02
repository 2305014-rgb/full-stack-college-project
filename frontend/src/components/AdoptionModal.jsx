import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { adoptionsAPI } from "@/lib/api";
import { PawPrint, User, Phone, Mail, Home, FileText, Loader2 } from "lucide-react";

const AdoptionModal = ({ open, onOpenChange, pet, onRequireAuth }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    reason: "",
  });

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^[\d\s\-+()]+$/;
    return phone.length >= 10 && phoneRegex.test(phone);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to apply for adoption");
      onOpenChange(false);
      onRequireAuth();
      return;
    }

    if (!pet?._id && !pet?.id) {
      toast.error("Invalid pet selected. Please try again.");
      return;
    }

    const newErrors = {};

    if (formData.fullName.length < 3) {
      newErrors.fullName = "Full name must be at least 3 characters";
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!validatePhone(formData.phone)) {
      newErrors.phone = "Phone number must be at least 10 digits";
    }

    if (formData.address.length < 10) {
      newErrors.address = "Please provide your complete address";
    }

    if (formData.reason.length < 20) {
      newErrors.reason = "Please tell us why you want to adopt (at least 20 characters)";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      await adoptionsAPI.create({
        pet: pet._id || pet.id,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        reason: formData.reason,
      });

      toast.success(`Thank you for applying to adopt ${pet.name}! We'll contact you within 24-48 hours.`);

      setFormData({ fullName: "", email: "", phone: "", address: "", reason: "" });
      setErrors({});
      onOpenChange(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit application. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!pet) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
            <PawPrint className="w-6 h-6 text-accent" />
            Adopt {pet.name}
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 p-4 rounded-xl bg-muted/50 border border-border mb-4">
          <img
            src={pet.image_url || '/placeholder.svg'}
            alt={pet.name}
            className="w-24 h-24 rounded-lg object-cover"
          />
          <div className="flex-1">
            <h3 className="font-bold text-lg text-foreground">{pet.name}</h3>
            <p className="text-muted-foreground">{pet.breed}</p>
            <div className="flex gap-4 mt-2 text-sm">
              <span className="text-foreground">Age: {pet.age}</span>
              <span className="text-foreground">Gender: {pet.gender}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-foreground flex items-center gap-2">
                <User className="w-4 h-4" />
                Full Name *
              </Label>
              <Input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                disabled={isLoading}
                className="bg-background border-border text-foreground"
              />
              {errors.fullName && <p className="text-destructive text-sm">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email Address *
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                disabled={isLoading}
                className="bg-background border-border text-foreground"
              />
              {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Phone Number *
              </Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                disabled={isLoading}
                className="bg-background border-border text-foreground"
              />
              {errors.phone && <p className="text-destructive text-sm">{errors.phone}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-foreground flex items-center gap-2">
                <Home className="w-4 h-4" />
                Complete Address *
              </Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Your complete address"
                disabled={isLoading}
                className="bg-background border-border text-foreground"
              />
              {errors.address && <p className="text-destructive text-sm">{errors.address}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Why do you want to adopt {pet.name}? *
            </Label>
            <Textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Tell us about yourself and why you'd be a great pet parent..."
              rows={4}
              disabled={isLoading}
              className="bg-background border-border text-foreground resize-none"
            />
            {errors.reason && <p className="text-destructive text-sm">{errors.reason}</p>}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="coral" className="flex-1" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <PawPrint className="w-4 h-4" />
                  Submit Application
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdoptionModal;

