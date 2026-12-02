import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { authAPI } from "@/lib/api";

const OTPVerificationModal = ({ isOpen, onClose, email, onVerified }) => {
  const { verifyOTP, sendOTP } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [errors, setErrors] = useState({});
  const [isVerified, setIsVerified] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [passwordData, setPasswordData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [isResetting, setIsResetting] = useState(false);
  const inputRefs = useRef([]);

  // Auto-focus first input when modal opens
  useEffect(() => {
    if (isOpen && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [isOpen]);

  const handleOTPChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newOTP = [...otpCode];
    newOTP[index] = value;
    setOtpCode(newOTP);
    setErrors({});

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    // Handle paste
    if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard.readText().then((text) => {
        const digits = text.replace(/\D/g, "").slice(0, 6).split("");
        const newOTP = [...otpCode];
        digits.forEach((digit, i) => {
          if (i < 6) newOTP[i] = digit;
        });
        setOtpCode(newOTP);
        if (digits.length === 6) {
          inputRefs.current[5]?.focus();
        }
      });
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const code = otpCode.join("");
    if (code.length !== 6) {
      setErrors({ otpCode: "Please enter the complete 6-digit code" });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const { error, resetToken } = await verifyOTP(email, code);

      if (error) {
        setErrors({ otpCode: error.message });
        return;
      }

      // OTP verified - show password reset form
      setIsVerified(true);
      setResetToken(resetToken);
      toast.success("Verification successful! Now set your new password.");
    } catch (error) {
      setErrors({ otpCode: "Verification failed. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (passwordData.password.length < 8) {
      setErrors({ password: "Password must be at least 8 characters" });
      return;
    }

    if (passwordData.password !== passwordData.confirmPassword) {
      setErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    setIsResetting(true);
    setErrors({});

    try {
      const response = await authAPI.resetPassword({
        token: resetToken,
        email: email,
        password: passwordData.password,
      });

      if (response.data.success) {
        toast.success("Password reset successful! You can now login with your new password.");
        if (onVerified) {
          onVerified(resetToken);
        }
        onClose();
        // Reset state
        setIsVerified(false);
        setResetToken(null);
        setPasswordData({ password: "", confirmPassword: "" });
        setOtpCode(["", "", "", "", "", ""]);
      }
    } catch (error) {
      setErrors({
        password: error.response?.data?.message || "Failed to reset password",
      });
    } finally {
      setIsResetting(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setErrors({});
    setOtpCode(["", "", "", "", "", ""]);

    try {
      const { error } = await sendOTP(email);

      if (error) {
        toast.error(error.message || "Failed to resend code. Please try again.");
        return;
      }

      toast.success("Verification code resent! Check your email.");
      // Reset focus to first input
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    } catch (error) {
      toast.error("Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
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
                    {isVerified ? (
                      <Lock className="w-8 h-8 text-primary-foreground" />
                    ) : (
                      <Mail className="w-8 h-8 text-primary-foreground" />
                    )}
                  </div>
                  <h2 className="text-2xl font-bold text-primary-foreground">
                    {isVerified ? "Reset Password" : "Check your inbox"}
                  </h2>
                  {!isVerified && (
                    <>
                      <p className="text-primary-foreground/80 text-sm mt-1">
                        Enter the verification code we just sent to
                      </p>
                      <p className="text-primary-foreground font-semibold text-sm mt-1">
                        {email}
                      </p>
                    </>
                  )}
                  {isVerified && (
                    <p className="text-primary-foreground/80 text-sm mt-1">
                      Enter your new password below
                    </p>
                  )}
                </div>

                {!isVerified ? (
                  <form onSubmit={handleVerify} className="p-6 space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3 text-center">
                        Code
                      </label>
                      <div className="flex justify-center gap-2">
                        {otpCode.map((digit, index) => (
                          <Input
                            key={index}
                            ref={(el) => (inputRefs.current[index] = el)}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOTPChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            disabled={isLoading}
                            className={`w-12 h-14 text-center text-xl font-semibold ${
                              errors.otpCode ? "border-destructive" : ""
                            }`}
                          />
                        ))}
                      </div>
                      {errors.otpCode && (
                        <p className="text-destructive text-sm mt-2 text-center">
                          {errors.otpCode}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="hero"
                      size="lg"
                      type="submit"
                      className="w-full"
                      disabled={isLoading || otpCode.join("").length !== 6}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        "Continue"
                      )}
                    </Button>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={isResending || isLoading}
                        className="text-sm text-primary hover:underline disabled:opacity-50"
                      >
                        {isResending ? "Resending..." : "Resend email"}
                      </button>
                    </div>

                    <div className="text-center text-xs text-muted-foreground space-x-2">
                      <a href="#" className="hover:underline">
                        Terms of Use
                      </a>
                      <span>|</span>
                      <a href="#" className="hover:underline">
                        Privacy Policy
                      </a>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="password"
                          placeholder="Enter new password"
                          value={passwordData.password}
                          onChange={(e) =>
                            setPasswordData({ ...passwordData, password: e.target.value })
                          }
                          required
                          disabled={isResetting}
                          className={`pl-10 h-12 ${errors.password ? "border-destructive" : ""}`}
                        />
                      </div>
                      {errors.password && (
                        <p className="text-destructive text-sm mt-1">{errors.password}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                          type="password"
                          placeholder="Confirm new password"
                          value={passwordData.confirmPassword}
                          onChange={(e) =>
                            setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                          }
                          required
                          disabled={isResetting}
                          className={`pl-10 h-12 ${
                            errors.confirmPassword ? "border-destructive" : ""
                          }`}
                        />
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-destructive text-sm mt-1">
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="hero"
                      size="lg"
                      type="submit"
                      className="w-full"
                      disabled={isResetting}
                    >
                      {isResetting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Resetting...
                        </>
                      ) : (
                        "Reset Password"
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OTPVerificationModal;

