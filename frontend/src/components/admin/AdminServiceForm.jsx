import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2, X } from "lucide-react";
import { adminAPI } from "@/lib/api";
import { toast } from "sonner";

const AdminServiceForm = ({ service, onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    image_url: "",
    icon: "Scissors",
    color: "primary",
    category: "main",
    duration: "",
    is_active: true,
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || "",
        description: service.description || "",
        price: service.price || 0,
        image_url: service.image_url || "",
        icon: service.icon || "Scissors",
        color: service.color || "primary",
        category: service.category || "main",
        duration: service.duration || "",
        is_active: service.is_active ?? true,
      });
    }
  }, [service]);

  const validateUrl = (url) => {
    if (!url) return true;
    if (url.startsWith("/")) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Service name is required");
      return;
    }

    if (!formData.description.trim() || formData.description.trim().length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }

    if (formData.price < 0 || isNaN(formData.price)) {
      toast.error("Price must be a positive number");
      return;
    }

    if (formData.image_url && !validateUrl(formData.image_url)) {
      toast.error("Image URL must be a valid URL");
      return;
    }

    setIsSubmitting(true);
    try {
      if (service?._id || service?.id) {
        await adminAPI.updateService(service._id || service.id, {
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          image_url: formData.image_url || null,
          icon: formData.icon,
          color: formData.color,
          category: formData.category,
          duration: formData.duration || null,
          is_active: formData.is_active,
        });
        toast.success("Service updated successfully");
      } else {
        await adminAPI.createService({
          name: formData.name,
          description: formData.description,
          price: parseFloat(formData.price),
          image_url: formData.image_url || null,
          icon: formData.icon,
          color: formData.color,
          category: formData.category,
          duration: formData.duration || null,
          is_active: formData.is_active,
        });
        toast.success("Service added successfully");
      }

      onSuccess();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.errors 
        ? Object.values(error.response.data.errors).join(", ")
        : "Failed to save service";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconOptions = [
    { value: "Scissors", label: "Scissors (Grooming)" },
    { value: "Stethoscope", label: "Stethoscope (Veterinary)" },
    { value: "Syringe", label: "Syringe (Vaccination)" },
    { value: "Heart", label: "Heart (Adoption)" },
    { value: "Utensils", label: "Utensils (Diet)" },
    { value: "Phone", label: "Phone (Emergency)" },
  ];

  return (
    <Card className="shadow-card mb-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{service ? "Edit Service" : "Add New Service"}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="name">Service Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Pet Grooming"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="price">Price (₹) *</Label>
              <Input
                id="price"
                type="number"
                placeholder="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main">Main Service</SelectItem>
                  <SelectItem value="additional">Additional Service</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="icon">Icon</Label>
              <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select icon" />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="color">Color Theme</Label>
              <Select value={formData.color} onValueChange={(value) => setFormData({ ...formData, color: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="accent">Accent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration (Optional)</Label>
              <Input
                id="duration"
                placeholder="e.g., 30 minutes, 1 hour"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Service description (at least 10 characters)..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          <div>
            <Label htmlFor="image_url">Image URL (Optional)</Label>
            <Input
              id="image_url"
              placeholder="https://example.com/image.jpg"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
            />
            <Label>Active (Service is visible to users)</Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="hero" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {service ? "Update Service" : "Add Service"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AdminServiceForm;


