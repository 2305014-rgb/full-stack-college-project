import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Scissors, Stethoscope, Syringe, Heart, Utensils, Phone, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import groomingImg from "@/assets/grooming-service.jpg";
import vetCareImg from "@/assets/vet-care.jpg";
import vaccinationImg from "@/assets/vaccination.jpg";
import { servicesAPI } from "@/lib/api";

// Icon mapping for lucide-react icons
const iconMap = {
  Scissors,
  Stethoscope,
  Syringe,
  Heart,
  Utensils,
  Phone,
};

// Default fallback services
const defaultMainServices = [
  {
    icon: Scissors,
    title: "Pet Grooming",
    description: "Professional grooming services including bathing, haircuts, nail trimming, and styling for all breeds.",
    image: groomingImg,
    color: "primary",
    price: 1500,
  },
  {
    icon: Stethoscope,
    title: "Veterinary Care",
    description: "Comprehensive health checkups, treatments, and consultations with experienced veterinarians.",
    image: vetCareImg,
    color: "accent",
    price: 2000,
  },
  {
    icon: Syringe,
    title: "Vaccinations",
    description: "Complete vaccination schedules with reminders to keep your pets protected against diseases.",
    image: vaccinationImg,
    color: "primary",
    price: 1200,
  },
];

const defaultAdditionalServices = [
  {
    icon: Heart,
    title: "Pet Adoption",
    description: "Find your perfect companion from our loving pets waiting for a forever home.",
    price: "Varies",
  },
  {
    icon: Utensils,
    title: "Diet Planning",
    description: "Customized nutrition plans and diet recommendations for your pet's health.",
    price: 800,
  },
  {
    icon: Phone,
    title: "Emergency Care",
    description: "24/7 emergency veterinary assistance for urgent pet health situations.",
    price: 3000,
  },
];

const ServicesSection = ({ onBookAppointment }) => {
  const [services, setServices] = useState([]);
  const [additionalServices, setAdditionalServices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await servicesAPI.getAll({ is_active: true });
        const allServices = response.data.data || [];
        
        // If API returns empty array, use fallback services
        if (allServices.length === 0) {
          setServices(defaultMainServices);
          setAdditionalServices(defaultAdditionalServices);
          setIsLoading(false);
          return;
        }
        
        // Separate main and additional services
        const mainServices = allServices.filter(s => s.category === 'main');
        const additionalServicesList = allServices.filter(s => s.category === 'additional');
        
        // If no main services, use fallback
        if (mainServices.length === 0 && additionalServicesList.length === 0) {
          setServices(defaultMainServices);
          setAdditionalServices(defaultAdditionalServices);
          setIsLoading(false);
          return;
        }
        
        // Map services to include icon components and default images
        const mappedMainServices = mainServices.map(service => ({
          ...service,
          icon: iconMap[service.icon] || Scissors,
          image: service.image_url || (service.color === 'primary' ? groomingImg : vetCareImg),
          title: service.name,
          price: service.price,
        }));

        const mappedAdditionalServices = additionalServicesList.map(service => ({
          ...service,
          icon: iconMap[service.icon] || Heart,
          title: service.name,
          price: service.price,
        }));

        // Use mapped services if available, otherwise use fallback
        setServices(mappedMainServices.length > 0 ? mappedMainServices : defaultMainServices);
        setAdditionalServices(mappedAdditionalServices.length > 0 ? mappedAdditionalServices : defaultAdditionalServices);
      } catch (error) {
        console.error("Error fetching services:", error);
        // Fallback to default services if API fails
        setServices(defaultMainServices);
        setAdditionalServices(defaultAdditionalServices);
      } finally {
        setIsLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (isLoading) {
    return (
      <section id="services" className="py-24 bg-secondary">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="services" className="py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-teal-light text-primary font-semibold text-sm mb-4">
            Our Services
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Complete Pet Care Solutions
          </h2>
          <p className="text-muted-foreground">
            From grooming to healthcare, we offer everything your pet needs under one roof
          </p>
        </motion.div>

        {services.length > 0 && (
          <div className="grid md:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-lg transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  service.color === "primary" ? "gradient-hero" : "gradient-coral"
                }`}>
                  <service.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">{service.title}</h3>
                <p className="text-muted-foreground mb-3">{service.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">₹{service.price.toLocaleString('en-IN')}</span>
                  <span className="text-sm text-muted-foreground">per session</span>
                </div>
                <Button variant="outline" className="w-full" onClick={onBookAppointment}>
                  Book Now
                </Button>
              </div>
            </motion.div>
          ))}
          </div>
        )}

        {additionalServices.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
          {additionalServices.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-4 p-6 bg-card rounded-xl shadow-soft hover:shadow-card transition-shadow"
            >
              <div className="w-12 h-12 rounded-xl bg-teal-light flex items-center justify-center flex-shrink-0">
                <service.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-foreground mb-1">{service.title}</h4>
                <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
                {service.price && (
                  <p className="text-sm font-semibold text-primary">
                    {typeof service.price === 'number' 
                      ? `₹${service.price.toLocaleString('en-IN')} per session`
                      : service.price}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;

