import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // 1. Send credentials to your Backend
      const response = await fetch('https://diamond-api-w9bx.onrender.com/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      // 2. Check if the server said "Error"
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (response.ok) {
        // --- THIS IS THE CRITICAL PART ---
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.user.role);
        localStorage.setItem('userName', data.user.name);
        
        // ADD THIS LINE IF IT IS MISSING:
        localStorage.setItem('userId', data.user.id); 
        // ---------------------------------

        // Redirect based on role
        if (data.user.role === 'admin') {
          navigate('/admin');
        } else if (data.user.role === 'supervisor') {
          navigate('/supervisor');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(data.message || 'Нэвтрэхэд алдаа гарлаа');
      }

    } catch (err) {
      // 5. Show error message on screen
      if (err.message === 'Invalid credentials' || err.message === 'User not found') {
        setError('Имэйл эсвэл нууц үг буруу байна.');
      } else if (err.message.includes('Failed to fetch')) {
        setError('Сервертэй холбогдож чадсангүй. (Backend ажиллаж байгаа юу?)');
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-purple-700 lg:bg-gradient-to-r lg:from-purple-800 lg:to-blue-600 rounded-b-[3rem] shadow-2xl z-0"></div>

      <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-slate-50 p-8 text-center border-b border-slate-100">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-100 text-purple-600 mb-4">
            <Lock size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Нэвтрэх</h2>
          <p className="text-gray-500 mt-2 text-sm">
            Diamondcollar сургалтын системд тавтай морил.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="p-8 space-y-6">
          
          {/* Error Message Alert */}
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2 border border-red-100">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Имэйл хаяг</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail size={18} className="text-gray-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition outline-none text-gray-700"
                placeholder="name@example.com"
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Нууц үг</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock size={18} className="text-gray-400" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition outline-none text-gray-700"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-lg hover:shadow-purple-500/30 transform hover:-translate-y-0.5"
          >
            Нэвтрэх
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Footer */}
        <div className="bg-slate-50 p-4 text-center text-xs text-gray-500 border-t border-slate-100">
          Хэрэв та нууц үгээ мартсан бол сургалтын албатай холбоо барина уу.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;