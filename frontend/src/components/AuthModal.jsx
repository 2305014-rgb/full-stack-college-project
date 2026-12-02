import { motion, AnimatePresence } from "framer-motion";
import { X, PawPrint, Mail, Lock, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import OTPVerificationModal from "./OTPVerificationModal";

const AuthModal = ({ isOpen, onClose, mode, onSwitchMode }) => {
  const { signIn, signUp, resetPassword, sendOTP } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (mode === "register") {
      if (formData.username.length < 3) {
        newErrors.username = "Username must be at least 3 characters";
      }
      if (formData.username.length > 20) {
        newErrors.username = "Username must be less than 20 characters";
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsLoading(true);

    try {
      if (mode === "login") {
        const { error, email: otpEmail } = await signIn(formData.email, formData.password);
        
        if (error) {
          // Check if OTP is required (wrong password)
          if (error.message === "OTP_REQUIRED" && otpEmail) {
            // Send OTP automatically
            setIsLoading(true);
            const { error: otpError } = await sendOTP(otpEmail);
            setIsLoading(false);
            
            if (otpError) {
              toast.error(otpError.message || "Failed to send verification code");
              return;
            }
            
            // Show OTP modal
            setOtpEmail(otpEmail);
            setShowOTPModal(true);
            toast.info("Verification code sent to your email");
            return;
          }
          
          toast.error(error.message === "Invalid login credentials" 
            ? "Email is invalid or password is incorrect" 
            : (error.message === "Invalid email or password" ? "Email is invalid or password is incorrect" : error.message));
          return;
        }

        toast.success("Welcome back! A login notification was sent to your email.");
      } else {
        const { error } = await signUp(formData.email, formData.password, formData.username);
        
        if (error) {
          const msg = (error.message || "").toLowerCase();
          if (msg.includes("email") && (msg.includes("already registered") || msg.includes("already exists"))) {
            toast.error("This email is already registered. Please login instead.");
          } else {
            toast.error(error.message);
          }
          return;
        }

        toast.success("Registration Successful! Check your email for a welcome message.");
      }

      onClose();
      setFormData({ username: "", email: "", password: "", confirmPassword: "" });
      setErrors({});
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email) {
      toast.error("Please enter your email address first");
      return;
    }
    
    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    const { error } = await sendOTP(formData.email);
    setIsLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setOtpEmail(formData.email);
    setShowOTPModal(true);
    toast.success("Verification code sent to your email");
  };

  const handleOTPVerified = (resetToken) => {
    // OTP verified - now user can reset password
    // For now, just show success and close
    // You can add a password reset form here if needed
    toast.success("Verification successful! You can now reset your password.");
    setShowOTPModal(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md my-8"
            >
              <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                <div className="gradient-hero p-6 text-center relative">
                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/30 transition-colors"
                    disabled={isLoading}
                  >
                    <X className="w-5 h-5 text-primary-foreground" />
                  </button>
                  <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                    <PawPrint className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h2 className="text-2xl font-bold text-primary-foreground">
                    {mode === "login" ? "Welcome Back!" : "Create Account"}
                  </h2>
                  <p className="text-primary-foreground/80 text-sm mt-1">
                    {mode === "login" 
                      ? "Sign in to access your account" 
                      : "Join us to care for your pets"}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  {mode === "register" && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Username
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          placeholder="johndoe123"
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.username ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.username && (
                        <p className="text-destructive text-sm mt-1">{errors.username}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        disabled={isLoading}
                        className={`pl-10 h-12 ${errors.email ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-destructive text-sm mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                        disabled={isLoading}
                        className={`pl-10 h-12 ${errors.password ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.password && (
                      <p className="text-destructive text-sm mt-1">{errors.password}</p>
                    )}
                  </div>

                  {mode === "register" && (
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="password"
                          placeholder="••••••••"
                          value={formData.confirmPassword}
                          onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                          required
                          disabled={isLoading}
                          className={`pl-10 h-12 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-destructive text-sm mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  {mode === "login" && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-sm text-primary hover:underline"
                        disabled={isLoading}
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <Button variant="hero" size="lg" type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {mode === "login" ? "Signing In..." : "Creating Account..."}
                      </>
                    ) : (
                      mode === "login" ? "Sign In" : "Create Account"
                    )}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                    <button
                      type="button"
                      onClick={onSwitchMode}
                      className="text-primary font-semibold hover:underline"
                      disabled={isLoading}
                    >
                      {mode === "login" ? "Register" : "Sign In"}
                    </button>
                  </p>
                </form>
              </div>
            </motion.div>
          </div>
        </>
      )}

      <OTPVerificationModal
        isOpen={showOTPModal}
        onClose={() => {
          setShowOTPModal(false);
          setOtpEmail("");
        }}
        email={otpEmail}
        onVerified={handleOTPVerified}
      />
    </AnimatePresence>
  );
};

export default AuthModal;

