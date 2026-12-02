import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { reviewsAPI } from "@/lib/api";
import { Star, User, Mail, MessageSquare, Loader2 } from "lucide-react";

const ReviewModal = ({ open, onOpenChange, onRequireAuth, onReviewSubmitted }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    rating: 0,
    comment: "",
  });

  // Pre-fill email if user is logged in
  useEffect(() => {
    if (user && user.email) {
      setFormData((prev) => ({ ...prev, email: user.email }));
    }
  }, [user]);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRatingClick = (rating) => {
    setFormData((prev) => ({ ...prev, rating }));
    if (errors.rating) {
      setErrors((prev) => ({ ...prev, rating: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please login to submit a review");
      onOpenChange(false);
      onRequireAuth();
      return;
    }

    const newErrors = {};

    if (formData.fullName.length < 2) {
      newErrors.fullName = "Full name must be at least 2 characters";
    }

    if (formData.fullName.length > 100) {
      newErrors.fullName = "Full name must be less than 100 characters";
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = "Please select a rating";
    }

    if (formData.comment.length < 10) {
      newErrors.comment = "Review comment must be at least 10 characters";
    }

    if (formData.comment.length > 1000) {
      newErrors.comment = "Review comment must be less than 1000 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      await reviewsAPI.create({
        full_name: formData.fullName,
        email: formData.email,
        rating: parseInt(formData.rating),
        comment: formData.comment,
      });

      toast.success("Thank you for your review! It has been submitted successfully.");

      setFormData({ fullName: "", email: "", rating: 0, comment: "" });
      setErrors({});
      onOpenChange(false);
      if (onReviewSubmitted) {
        onReviewSubmitted();
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        setErrors(backendErrors);
        const errorMessages = Object.values(backendErrors).join(', ');
        toast.error(errorMessages || "Validation failed. Please check the form.");
      } else {
        toast.error(error.response?.data?.message || "Failed to submit review. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-accent" />
            Write a Review
          </DialogTitle>
        </DialogHeader>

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
          </div>

          <div className="space-y-2">
            <Label className="text-foreground flex items-center gap-2">
              <Star className="w-4 h-4" />
              Rating *
            </Label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  disabled={isLoading}
                  className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all ${
                    formData.rating >= star
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      formData.rating >= star ? "fill-current" : ""
                    }`}
                  />
                </button>
              ))}
            </div>
            {errors.rating && <p className="text-destructive text-sm">{errors.rating}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment" className="text-foreground flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Your Review *
            </Label>
            <Textarea
              id="comment"
              name="comment"
              value={formData.comment}
              onChange={handleChange}
              placeholder="Share your experience with our services..."
              rows={6}
              disabled={isLoading}
              className="bg-background border-border text-foreground resize-none"
            />
            <p className="text-xs text-muted-foreground">
              {formData.comment.length}/1000 characters
            </p>
            {errors.comment && <p className="text-destructive text-sm">{errors.comment}</p>}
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
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Submit Review
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewModal;

