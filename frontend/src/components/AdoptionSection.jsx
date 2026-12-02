import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, Info, PawPrint, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import adoptionImg from "@/assets/adoption.jpg";
import AdoptionModal from "@/components/AdoptionModal";
import { petsAPI } from "@/lib/api";


const AdoptionSection = ({ onRequireAuth }) => {
  const navigate = useNavigate();
  const [selectedPet, setSelectedPet] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await petsAPI.getAll();
        // Limit to only 3 pets for home page
        const limitedPets = (response.data.data || []).slice(0, 3);
        setPets(limitedPets);
      } catch (error) {
        console.error('Error fetching pets:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPets();
  }, []);


  const handleApply = (pet) => {
    setSelectedPet(pet);
    setIsModalOpen(true);
  };


  return (
    <section id="adoption" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block px-4 py-2 rounded-full bg-coral-light text-accent font-semibold text-sm mb-4">
              Pet Adoption
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Give a Pet a Forever Home
            </h2>
            <p className="text-muted-foreground mb-6">
              Our adoption program connects loving families with pets in need. Every pet deserves
              a caring home, and we make the adoption process simple and heartwarming.
            </p>


            <div className="space-y-4 mb-8">
              {[
                "All pets are vaccinated and health-checked",
                "Complete medical history provided",
                "Post-adoption support and guidance",
                "Meet-and-greet sessions available",
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full gradient-coral flex items-center justify-center">
                    <span className="text-primary-foreground text-sm">✓</span>
                  </div>
                  <span className="text-foreground">{item}</span>
                </div>
              ))}
            </div>


            <div className="relative rounded-2xl overflow-hidden shadow-card">
              <img
                src={adoptionImg}
                alt="Pets available for adoption"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent flex items-end p-6">
                <div className="text-primary-foreground">
                  <p className="text-2xl font-bold">50+ Pets</p>
                  <p className="text-sm opacity-90">Waiting for a loving home</p>
                </div>
              </div>
            </div>
          </motion.div>


          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {pets.map((pet, index) => (
                  <motion.div
                    key={pet._id || pet.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleApply(pet)}
                    className="group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 cursor-pointer"
                  >
                    <div className="aspect-square overflow-hidden relative">
                      <img
                        src={pet.image_url || '/Dog.jpeg'}
                        alt={pet.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/Dog.jpeg';
                        }}
                      />
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-3 right-3 w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        <Heart className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-foreground">{pet.name}</h3>
                        <span className="text-xs px-2 py-1 rounded-full bg-teal-light text-primary">
                          {pet.gender}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{pet.breed}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        <Info className="w-3 h-3" />
                        {pet.age}
                      </div>
                      <Button
                        variant="coral"
                        size="sm"
                        className="w-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApply(pet);
                        }}
                      >
                        <PawPrint className="w-4 h-4" />
                        Apply to Adopt
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}


            <div className="mt-6 text-center">
              <Button
                variant="coral"
                size="lg"
                onClick={() => navigate("/adoptions")}
              >
                <Heart className="w-5 h-5" />
                View All Pets for Adoption
              </Button>
            </div>
          </motion.div>
        </div>
      </div>


      <AdoptionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        pet={selectedPet}
        onRequireAuth={onRequireAuth}
      />
    </section>
  );
};


export default AdoptionSection;


