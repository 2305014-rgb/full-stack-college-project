import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Calendar, Heart, Shield } from "lucide-react";
import heroPets from "@/assets/hero-pets.jpg";

const HeroSection = ({ onBookAppointment }) => {
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 gradient-soft" />
      <div className="absolute top-20 right-0 w-96 h-96 bg-teal/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-0 w-96 h-96 bg-coral/10 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-light border border-primary/20"
            >
              <Heart className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Caring for your furry friends since 2024
              </span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight">
              Complete Care for Your{" "}
              <span className="text-gradient">Beloved Pets</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg">
              From grooming to veterinary care, vaccinations to adoption - we provide 
              comprehensive pet care services with love and expertise.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button variant="hero" size="xl" onClick={onBookAppointment}>
                <Calendar className="w-5 h-5" />
                Book Appointment
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="#services">Explore Services</a>
              </Button>
            </div>

            <div className="flex flex-wrap gap-8 pt-8">
              {[
                { number: "5000+", label: "Happy Pets" },
                { number: "15+", label: "Expert Vets" },
                { number: "24/7", label: "Emergency Care" },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-3xl font-bold text-primary">{stat.number}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-card">
              <img
                src={heroPets}
                alt="Happy pets at our veterinary clinic"
                className="w-full h-auto object-cover"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute -bottom-4 -left-4 bg-card p-4 rounded-2xl shadow-card"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center">
                    <Shield className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">100% Safe</p>
                    <p className="text-sm text-muted-foreground">Certified Care</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1 }}
                className="absolute -top-4 -right-4 bg-card p-4 rounded-2xl shadow-card animate-float"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">⭐</span>
                  <div>
                    <p className="font-bold text-foreground">4.9 Rating</p>
                    <p className="text-sm text-muted-foreground">2000+ Reviews</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

