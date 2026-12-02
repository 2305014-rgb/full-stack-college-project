import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Heart, Info, Search, Filter, PawPrint, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdoptionModal from "@/components/AdoptionModal";
import AuthModal from "@/components/AuthModal";
import { useAuth } from "@/contexts/AuthContext";
import { petsAPI } from "@/lib/api";


const Adoptions = () => {
  const { user, signOut } = useAuth();
  const [selectedPet, setSelectedPet] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [favorites, setFavorites] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    const fetchPets = async () => {
      try {
        const response = await petsAPI.getAll();
        setPets(response.data.data || []);
      } catch (error) {
        console.error('Error fetching pets:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPets();
  }, []);


  const handleLoginClick = () => {
    setAuthMode("login");
    setIsAuthModalOpen(true);
  };


  const handleRegisterClick = () => {
    setAuthMode("register");
    setIsAuthModalOpen(true);
  };


  const filteredPets = pets.filter((pet) => {
    const matchesSearch = pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || pet.type === typeFilter;
    const matchesGender = genderFilter === "all" || pet.gender === genderFilter;
    return matchesSearch && matchesType && matchesGender && pet.is_available;
  });


  const handleApply = (pet) => {
    setSelectedPet(pet);
    setIsModalOpen(true);
  };


  const toggleFavorite = (petId) => {
    setFavorites((prev) =>
      prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]
    );
  };


  return (
    <>
      <Helmet>
        <title>Adopt a Pet | FurEver Care</title>
        <meta name="description" content="Find your perfect companion. Browse our adorable pets available for adoption and give them a forever home." />
      </Helmet>


      <Navbar
        onLoginClick={handleLoginClick}
        onRegisterClick={handleRegisterClick}
        user={user}
        onLogout={signOut}
      />


      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-coral-light text-accent font-semibold text-sm mb-4">
              Pet Adoption
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Find Your <span className="text-gradient">Perfect Companion</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Every pet deserves a loving home. Browse our adorable pets waiting for their forever families.
            </p>
          </motion.div>


          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col md:flex-row gap-4 mb-8 p-4 rounded-xl bg-card border border-border"
          >
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or breed..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-border"
              />
            </div>
            <div className="flex gap-4">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Pet Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Dog">Dogs</SelectItem>
                  <SelectItem value="Cat">Cats</SelectItem>
                  <SelectItem value="Bird">Birds</SelectItem>
                  <SelectItem value="Rabbit">Rabbits</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger className="w-[140px] bg-background border-border">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Gender</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>


          <p className="text-muted-foreground mb-6">
            Showing {filteredPets.length} pets available for adoption
          </p>


          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredPets.map((pet, index) => (
                  <motion.div
                    key={pet._id || pet.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="group bg-card rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-all duration-300 border border-border"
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
                        onClick={() => toggleFavorite(pet._id || pet.id)}
                        className={`absolute top-3 right-3 w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors ${
                          favorites.includes(pet._id || pet.id)
                            ? "bg-accent text-accent-foreground"
                            : "bg-card/90 hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${favorites.includes(pet._id || pet.id) ? "fill-current" : ""}`} />
                      </button>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-lg text-foreground">{pet.name}</h3>
                        <span className="text-xs px-2 py-1 rounded-full bg-teal-light text-primary">
                          {pet.gender}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{pet.breed}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Info className="w-4 h-4" />
                        {pet.age} • {pet.type}
                      </div>
                      <Button
                        variant="coral"
                        size="sm"
                        className="w-full"
                        onClick={() => handleApply(pet)}
                      >
                        <PawPrint className="w-4 h-4" />
                        Apply to Adopt
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>


              {filteredPets.length === 0 && (
                <div className="text-center py-16">
                  <PawPrint className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No pets found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>


      <Footer />


      <AdoptionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        pet={selectedPet}
        onRequireAuth={handleLoginClick}
      />


      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={() => setAuthMode(authMode === "login" ? "register" : "login")}
      />
    </>
  );
};


export default Adoptions;
