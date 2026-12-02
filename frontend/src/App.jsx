import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import Adoptions from './pages/Adoptions';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import AdminLogin from './pages/AdminLogin';
import NotFound from './pages/NotFound';
import LoadingPage from './components/LoadingPage';
import AdminProtectedRoute from './components/AdminProtectedRoute';

// Import images for preloading
import Dog from './assets/Dog.jpeg';
import Dog1 from './assets/Dog1.jpeg';
import Dog2 from './assets/Dog2.jpeg';
import Dog3 from './assets/Dog3.jpeg';
import Dog4 from './assets/Dog4.jpeg';

const App = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Preload images for better performance
    const images = [Dog, Dog1, Dog2, Dog3, Dog4];
    
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  return (
    <>
      {isLoading && <LoadingPage onLoadingComplete={handleLoadingComplete} />}
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/adoptions" element={<Adoptions />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route 
          path="/admin/dashboard" 
          element={
            <AdminProtectedRoute>
              <Admin />
            </AdminProtectedRoute>
          } 
        />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default App;

