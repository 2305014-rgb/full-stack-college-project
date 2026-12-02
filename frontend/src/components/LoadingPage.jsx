import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PawPrint } from "lucide-react";

// Import dog images
import Dog from "@/assets/Dog.jpeg";
import Dog1 from "@/assets/Dog1.jpeg";
import Dog2 from "@/assets/Dog2.jpeg";
import Dog3 from "@/assets/Dog3.jpeg";
import Dog4 from "@/assets/Dog4.jpeg";

const dogImages = [Dog, Dog1, Dog2, Dog3, Dog4];

const LoadingPage = ({ onLoadingComplete }) => {
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    // Auto-complete after 3 seconds (adjust timing as needed)
    const timer = setTimeout(() => {
      setIsComplete(true);
      setTimeout(() => {
        if (onLoadingComplete) onLoadingComplete();
      }, 1000); // Fade out duration
    }, 3000);

    return () => clearTimeout(timer);
  }, [onLoadingComplete]);

  return (
    <AnimatePresence>
      {!isComplete && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background"
          style={{
            height: "100vh",
            overflow: "hidden",
            background: "linear-gradient(135deg, hsl(35 45% 97%) 0%, hsl(35 30% 92%) 100%)",
          }}
        >
          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-6xl font-bold mb-10 text-center"
            style={{
              color: "hsl(168 76% 42%)",
              textShadow: "0 0 20px hsl(168 76% 42% / 0.5), 0 0 40px hsl(168 76% 42% / 0.3)",
            }}
          >
            <PawPrint className="inline-block w-10 h-10 mr-3 mb-1" style={{ color: "hsl(168 76% 42%)" }} />
            FurEver Care
          </motion.h1>

          {/* 3D Carousel Container */}
          <div
            className="relative mx-auto"
            style={{
              width: "400px",
              height: "400px",
              perspective: "1500px",
              perspectiveOrigin: "50% 50%",
            }}
          >
            {/* 3D Carousel Inner */}
            <motion.div
              className="absolute"
              style={{
                width: "100%",
                height: "100%",
                transformStyle: "preserve-3d",
                left: "50%",
                top: "50%",
                marginLeft: "-200px",
                marginTop: "-200px",
              }}
              animate={{
                rotateY: 360,
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {dogImages.map((img, index) => {
                const angle = (360 / dogImages.length) * index;
                const translateZ = 300;
                return (
                  <div
                    key={index}
                    className="absolute"
                    style={{
                      width: "180px",
                      height: "180px",
                      left: "50%",
                      top: "50%",
                      marginLeft: "-90px",
                      marginTop: "-90px",
                      transform: `rotateY(${angle}deg) translateZ(${translateZ}px)`,
                      transformStyle: "preserve-3d",
                      willChange: "transform",
                    }}
                  >
                    <img
                      src={img}
                      alt={`Dog ${index + 1}`}
                      className="absolute inset-0 w-full h-full"
                      style={{
                        borderRadius: "15px",
                        objectFit: "cover",
                        border: "4px solid hsl(168 76% 42%)",
                        boxShadow: `
                          0 0 20px hsl(168 76% 42% / 0.4),
                          0 10px 30px hsl(220 25% 15% / 0.2),
                          inset 0 0 20px hsl(168 76% 42% / 0.1)
                        `,
                        backfaceVisibility: "visible",
                        WebkitBackfaceVisibility: "visible",
                        opacity: 1,
                        transform: "translateZ(0)",
                      }}
                    />
                    {/* Glow effect */}
                    <div
                      className="absolute inset-0"
                      style={{
                        borderRadius: "11px",
                        background: `radial-gradient(circle at center, hsl(168 76% 42% / 0.2) 0%, transparent 70%)`,
                        pointerEvents: "none",
                      }}
                    />
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Loading Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: 0.5,
            }}
            className="mt-10 text-xl font-semibold"
            style={{ 
              color: "hsl(168 76% 42%)",
            }}
          >
            Loading...
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingPage;

