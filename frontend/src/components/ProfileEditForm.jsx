import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { profilesAPI } from "@/lib/api";

const ProfileEditForm = ({ profile, userId }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    phone: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || "",
        phone: profile.phone || "",
      });
    }
  }, [profile]);

  const validatePhone = (phone) => {
    if (!phone) return true;
    const phoneRegex = /^[0-9+\-\s()]*$/;
    return phoneRegex.test(phone) && phone.length <= 20;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.username.length < 2) {
      toast.error("Username must be at least 2 characters");
      return;
    }

    if (formData.username.length > 50) {
      toast.error("Username too long");
      return;
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      toast.error("Invalid phone number format");
      return;
    }

    setIsSubmitting(true);
    try {
      await profilesAPI.update({
        username: formData.username,
        phone: formData.phone || null,
      });

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          placeholder="Your username"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          placeholder="+91 1234567890"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />
      </div>

      <div className="pt-4">
        <Button type="submit" variant="hero" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Changes
        </Button>
      </div>
    </form>
  );
};

export default ProfileEditForm;

