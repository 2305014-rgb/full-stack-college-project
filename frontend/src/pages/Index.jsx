import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import AdoptionSection from "@/components/AdoptionSection";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import ReviewsSection from "@/components/ReviewsSection";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import AppointmentModal from "@/components/AppointmentModal";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { user, signOut } = useAuth();
  const [authModal, setAuthModal] = useState({
    isOpen: false,
    mode: "login",
  });
  const [appointmentModal, setAppointmentModal] = useState(false);

  const handleLoginClick = () => setAuthModal({ isOpen: true, mode: "login" });
  const handleRegisterClick = () => setAuthModal({ isOpen: true, mode: "register" });
  const handleAuthClose = () => setAuthModal({ ...authModal, isOpen: false });
  const handleSwitchMode = () =>
    setAuthModal({ ...authModal, mode: authModal.mode === "login" ? "register" : "login" });

  return (
    <>
      <Helmet>
        <title>FurEver Care - Complete Care for Your Beloved Pets</title>
        <meta
          name="description"
          content="Professional veterinary care, pet grooming, vaccinations, and adoption services. Book appointments online for your furry friends. 24/7 emergency care available."
        />
        <meta
          name="keywords"
          content="pet grooming, veterinary care, pet vaccination, pet adoption, animal hospital, pet clinic, dog grooming, cat grooming"
        />
        <meta property="og:title" content="FurEver Care - Complete Pet Care" />
        <meta
          property="og:description"
          content="Professional veterinary care, pet grooming, vaccinations, and adoption services. Book appointments online."
        />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://furevercare.com" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar 
          onLoginClick={handleLoginClick} 
          onRegisterClick={handleRegisterClick}
          user={user}
          onLogout={signOut}
        />
        
        <main>
          <HeroSection onBookAppointment={() => setAppointmentModal(true)} />
          <ServicesSection onBookAppointment={() => setAppointmentModal(true)} />
          <AdoptionSection onRequireAuth={handleLoginClick} />
          <AboutSection />
          <ReviewsSection onRequireAuth={handleLoginClick} />
          <ContactSection />
        </main>

        <Footer />

        <AuthModal
          isOpen={authModal.isOpen}
          onClose={handleAuthClose}
          mode={authModal.mode}
          onSwitchMode={handleSwitchMode}
        />
        <AppointmentModal
          isOpen={appointmentModal}
          onClose={() => setAppointmentModal(false)}
          onRequireAuth={handleLoginClick}
        />
      </div>
    </>
  );
};

export default Index;

