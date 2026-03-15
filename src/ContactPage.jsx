import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ContactPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('https://diamond-api-w9bx.onrender.com/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSubmitted(true);
        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({ name: '', email: '', message: '' });
        }, 3000);
      } else {
        alert('Алдаа гарлаа. Дахин оролдоно уу.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Сервертэй холбогдож чадсангүй.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* --- HEADER --- */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-purple-700 font-bold hover:text-purple-900 transition"
          >
            <ArrowLeft size={20} />
            Нүүр хуудас
          </button>
          <span className="text-xl font-extrabold bg-gradient-to-r from-purple-700 to-blue-500 bg-clip-text text-transparent">
            Diamondcollar
          </span>
        </div>
      </nav>

      {/* --- MAIN CONTENT --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Холбоо барих</h1>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Та манай хөтөлбөрийн талаар дэлгэрэнгүй мэдээлэл авахыг хүсвэл доорх мэдээллүүдийг ашиглан бидэнтэй холбогдоорой.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* LEFT: Contact Information */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Мэдээлэл</h3>
              
              <div className="space-y-6">
                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="bg-purple-100 p-3 rounded-lg text-purple-600">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Утас</p>
                    <a href="tel:+97699003433" className="text-lg font-bold text-gray-900 hover:text-purple-700 transition">
                      +976 9900 3433
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Имэйл</p>
                    <a href="mailto:enkhbayare111@gmail.com" className="text-lg font-bold text-gray-900 hover:text-purple-700 transition break-all">
                      enkhbayare111@gmail.com
                    </a>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="bg-pink-100 p-3 rounded-lg text-pink-600">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Хаяг</p>
                    <p className="text-lg font-bold text-gray-900">
                      Ulaanbaatar, Mongolia
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Placeholder (Optional) */}
            <div className="bg-slate-200 h-64 rounded-2xl flex items-center justify-center text-slate-400 font-medium">
              Google Maps байршил
            </div>
          </div>

          {/* RIGHT: Contact Form */}
          <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Зурвас илгээх</h3>
            
            {isSubmitted ? (
              <div className="bg-green-50 text-green-700 p-6 rounded-xl text-center animate-fade-in">
                <p className="font-bold text-lg mb-2">Баярлалаа!</p>
                <p>Таны зурвасыг хүлээж авлаа. Бид удахгүй холбогдох болно.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Таны нэр</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                    placeholder="Нэрээ бичнэ үү"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Имэйл хаяг</label>
                  <input 
                    type="email" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Зурвас</label>
                  <textarea 
                    required
                    rows="4"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition resize-none"
                    placeholder="Таны асуухыг хүссэн зүйл юу вэ?"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-purple-600 text-white font-bold py-4 rounded-xl hover:bg-purple-700 transition shadow-lg hover:shadow-purple-500/30 flex items-center justify-center gap-2"
                >
                  <Send size={20} />
                  Илгээх
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContactPage;