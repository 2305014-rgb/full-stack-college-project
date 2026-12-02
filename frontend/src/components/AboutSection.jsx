import { motion } from "framer-motion";
import { Award, Users, Clock, ThumbsUp } from "lucide-react";

const AboutSection = () => {
  const features = [
    {
      icon: Award,
      title: "Certified Professionals",
      description: "Our team consists of licensed veterinarians and trained groomers with years of experience.",
    },
    {
      icon: Users,
      title: "Pet-First Approach",
      description: "We treat every pet with love, care, and patience as if they were our own.",
    },
    {
      icon: Clock,
      title: "24/7 Availability",
      description: "Emergency services available round the clock for your pet's urgent needs.",
    },
    {
      icon: ThumbsUp,
      title: "Trusted by Thousands",
      description: "Join our community of 5000+ satisfied pet parents who trust us with their companions.",
    },
  ];

  return (
    <section id="about" className="py-24 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-2 rounded-full bg-teal-light text-primary font-semibold text-sm mb-4">
              About Us
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Your Trusted Partner in Pet Care
            </h2>
            <p className="text-muted-foreground mb-6">
              Founded with a passion for animal welfare, Vet & Pet Grooming has grown into a 
              comprehensive pet care center. We believe every pet deserves the best care, 
              and we're committed to providing that through our dedicated team and modern facilities.
            </p>
            <p className="text-muted-foreground mb-8">
              From routine checkups to emergency care, grooming sessions to adoption services, 
              we're here for all your pet's needs. Our state-of-the-art facility ensures your 
              pets receive the highest standard of care in a comfortable environment.
            </p>

            <div className="grid grid-cols-2 gap-6">
              {[
                { number: "10+", label: "Years Experience" },
                { number: "15+", label: "Expert Vets" },
                { number: "5000+", label: "Happy Pets" },
                { number: "98%", label: "Satisfaction Rate" },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card p-6 rounded-xl shadow-soft text-center"
                >
                  <div className="text-3xl font-bold text-primary mb-1">{stat.number}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-4 p-6 bg-card rounded-xl shadow-soft hover:shadow-card transition-shadow"
              >
                <div className="w-14 h-14 rounded-xl gradient-hero flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

