import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquare, Loader2 } from "lucide-react";
import { reviewsAPI } from "@/lib/api";
import ReviewModal from "./ReviewModal";

const ReviewsSection = ({ onRequireAuth }) => {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getAll();
      setReviews(response.data.data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewSubmit = () => {
    fetchReviews(); // Refresh reviews after submission
  };

  const renderStars = (rating) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? "fill-accent text-accent"
                : "fill-muted text-muted-foreground"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <section id="reviews" className="py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-coral-light text-accent font-semibold text-sm mb-4">
            Customer Reviews
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            What Our <span className="text-gradient">Customers Say</span>
          </h2>
          <p className="text-muted-foreground mb-6">
            Read what our satisfied pet owners have to say about our services
          </p>
          <Button
            variant="coral"
            size="lg"
            onClick={() => setIsModalOpen(true)}
            className="mb-8"
          >
            <MessageSquare className="w-5 h-5 mr-2" />
            Write a Review
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : reviews.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, index) => (
              <motion.div
                key={review._id || review.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="shadow-soft h-full hover:shadow-card transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-foreground">{review.full_name}</h3>
                        <p className="text-sm text-muted-foreground">{review.email}</p>
                      </div>
                      {renderStars(review.rating)}
                    </div>
                    <p className="text-foreground mb-4 line-clamp-4">{review.comment}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="shadow-soft">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No reviews yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Be the first to share your experience with us!
              </p>
              <Button variant="coral" onClick={() => setIsModalOpen(true)}>
                <MessageSquare className="w-4 h-4 mr-2" />
                Write First Review
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <ReviewModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onRequireAuth={onRequireAuth}
        onReviewSubmitted={handleReviewSubmit}
      />
    </section>
  );
};

export default ReviewsSection;

