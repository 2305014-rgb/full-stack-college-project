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

const AdminPetForm = ({ pet, onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    breed: "",
    age: "",
    type: "Dog",
    gender: "Male",
    image_url: "",
    description: "",
    vaccinated: false,
    is_available: true,
  });

  useEffect(() => {
    if (pet) {
      setFormData({
        name: pet.name || "",
        breed: pet.breed || "",
        age: pet.age || "",
        type: pet.type || "Dog",
        gender: pet.gender || "Male",
        image_url: pet.image_url || "",
        description: pet.description || "",
        vaccinated: pet.vaccinated || false,
        is_available: pet.is_available ?? true,
      });
    }
  }, [pet]);

  const validateUrl = (url) => {
    if (!url) return true;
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
      toast.error("Name is required");
      return;
    }

    if (!formData.breed.trim()) {
      toast.error("Breed is required");
      return;
    }

    if (!formData.age.trim()) {
      toast.error("Age is required");
      return;
    }

    if (formData.image_url && !validateUrl(formData.image_url)) {
      toast.error("Must be a valid URL");
      return;
    }

    setIsSubmitting(true);
    try {
      if (pet?._id || pet?.id) {
        await adminAPI.updatePet(pet._id || pet.id, {
          name: formData.name,
          breed: formData.breed,
          age: formData.age,
          type: formData.type,
          gender: formData.gender,
          image_url: formData.image_url || null,
          description: formData.description || null,
          vaccinated: formData.vaccinated,
          is_available: formData.is_available,
        });
        toast.success("Pet updated successfully");
      } else {
        await adminAPI.createPet({
          name: formData.name,
          breed: formData.breed,
          age: formData.age,
          type: formData.type,
          gender: formData.gender,
          image_url: formData.image_url || null,
          description: formData.description || null,
          vaccinated: formData.vaccinated,
          is_available: formData.is_available,
        });
        toast.success("Pet added successfully");
      }

      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save pet");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-card mb-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{pet ? "Edit Pet" : "Add New Pet"}</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Pet name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="breed">Breed</Label>
              <Input
                id="breed"
                placeholder="Breed"
                value={formData.breed}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                placeholder="e.g., 2 years"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                required
              />
            </div>

            <div>
              <Label htmlFor="type">Type</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dog">Dog</SelectItem>
                  <SelectItem value="Cat">Cat</SelectItem>
                  <SelectItem value="Bird">Bird</SelectItem>
                  <SelectItem value="Rabbit">Rabbit</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="image_url">Image URL</Label>
            <Input
              id="image_url"
              placeholder="https://example.com/image.jpg"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Pet description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.vaccinated}
                onCheckedChange={(checked) => setFormData({ ...formData, vaccinated: checked })}
              />
              <Label>Vaccinated</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_available}
                onCheckedChange={(checked) => setFormData({ ...formData, is_available: checked })}
              />
              <Label>Available for Adoption</Label>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="hero" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {pet ? "Update Pet" : "Add Pet"}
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

export default AdminPetForm;

