import React, { useState } from 'react';
import { Brain, Heart, Activity, Clock, Users, ChevronRight, Menu, X, Gem } from 'lucide-react';

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

// Navigation Links
const navLinks = [
    { name: 'Нүүр', href: '/' },
    { name: 'Бидний тухай', href: '/about' },
    { name: 'Тест', href: '/login' }, // <--- CHANGED FROM '#test' TO '/login'
    { name: 'Холбоо барих', href: '/contact' },
];

  // The 5 Pillars based on the provided text [cite: 242, 244-279]
  const pillars = [
    {
      id: 'DEQ',
      title: 'Сэтгэлийн Тэнхээ',
      subtitle: '(DEQ)',
      description: 'Дотоод хүч, сэтгэлийн хат, сэтгэл хөдлөлийн оюун ухаан.',
      icon: <Heart size={40} className="text-purple-600" />,
      code: 'Mental & Emotional Strength'
    },
    {
      id: 'DPQ',
      title: 'Бие Бялдар',
      subtitle: '(DPQ)',
      description: 'Эрүүл мэнд, сахилга бат болон өдөр тутмын зөв дадал.',
      icon: <Activity size={40} className="text-purple-600" />,
      code: 'Physical Wellness'
    },
    {
      id: 'DSQ',
      title: 'Өөрийгөө Удирдах',
      subtitle: '(DSQ)',
      description: 'Цагийн менежмент, төлөвлөлт, ажлыг гүйцэтгэх чадвар.',
      icon: <Clock size={40} className="text-purple-600" />,
      code: 'Self-Management'
    },
    {
      id: 'DWQ',
      title: 'Оюуны Чадамж',
      subtitle: '(DWQ)',
      description: 'Суралцах арга барил, мэдээлэл боловсруулах хурд.',
      icon: <Brain size={40} className="text-purple-600" />,
      code: 'Intellectual Capacity'
    },
    {
      id: 'DRQ',
      title: 'Бусадтай Харилцах',
      subtitle: '(DRQ)',
      description: 'Өөртэйгөө, гэр бүлтэйгээ болон нийгэмтэй харилцах харилцаа.',
      icon: <Users size={40} className="text-purple-600" />,
      code: 'Social Skills'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* --- NAVBAR --- */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm fixed w-full z-50 border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            {/* Logo & Gradient Text */}
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => window.location.href = '#home'}>
              {/* Icon Logo (You can replace this <Gem /> with <img src="/logo.png" /> later) */}
              <img 
                    src="/logo.png" 
                    alt="Diamondcollar Logo" 
                    className="h-10 w-auto object-contain hover:opacity-80 transition" 
                />
              
              {/* Gradient Text */}
              <span className="text-2xl font-extrabold bg-gradient-to-r from-purple-700 via-purple-600 to-blue-500 bg-clip-text text-transparent tracking-tight">
                Diamondcollar
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8 items-center">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="text-gray-600 hover:text-purple-700 font-semibold transition duration-300 relative group"
                >
                  {link.name}
                  {/* Hover underline animation */}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-purple-600 transition-all duration-300 group-hover:w-full"></span>
                </a>
              ))}
              <button 
                    onClick={() => window.location.href = '/login'}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2.5 rounded-full font-bold shadow-lg hover:shadow-purple-500/30 hover:-translate-y-0.5 transition-all duration-300"
                    >
                    Нэвтрэх
                </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600 hover:text-purple-600 focus:outline-none transition">
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden bg-white shadow-xl absolute w-full border-t border-gray-100">
            <div className="px-4 pt-2 pb-4 space-y-2">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href} 
                  className="block px-4 py-3 text-base font-medium text-gray-700 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-2">
                <button className="w-full bg-purple-600 text-white px-4 py-3 rounded-xl font-bold">
                  Нэвтрэх
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* --- HERO SECTION --- */}
      <section id="home" className="pt-32 pb-20 bg-gradient-to-br from-purple-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 leading-tight">
            Шилдэг Манлайлагч <br />
            <span className="text-purple-600">Diamondcollar Quotient</span>
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-600">
            Манлайлал болон хувь хүний хөгжлийн цогц систем. Таныг зөвхөн ажил мэргэжлийн хувьд бус, хүн талаас нь бүрэн хөгжүүлэх 5 тулгуур зарчим.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <button 
                onClick={() => window.location.href = '/login'} // <--- Add this
                className="bg-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-purple-700 transition shadow-xl hover:-translate-y-1 transform"
                >
                Тест өгөх
            </button>
            <button 
              onClick={() => window.location.href = '/about'} 
              className="bg-white text-purple-600 border-2 border-purple-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-purple-50 transition"
            >
              Дэлгэрэнгүй
            </button>
          </div>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Бидний тухай
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Энэхүү хөтөлбөр нь тусгай кодоор (DEQ, DPQ, DSQ, DWQ, DRQ) тэмдэглэгдсэн 5 үндсэн зарчим дээр суурилдаг. Энэ нь зөвхөн ажил мэргэжлийн ур чадвараар хязгаарлагдахгүйгээр хүнийг бүхэлд нь хэмжиж хөгжүүлэхийг зорьдог.
            </p>
          </div>

          {/* Pillars Section - Changed to Flexbox to center the last row */}
          <div className="flex flex-wrap justify-center gap-8">
            {pillars.map((pillar) => (
              <div 
                key={pillar.id} 
                // Added specific widths (sm:w-80, lg:w-96) to make them look like consistent cards
                className="bg-slate-50 rounded-2xl p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:border-purple-200 transition-all duration-300 group w-full sm:w-80 lg:w-96"
              >
                <div className="bg-white rounded-full w-16 h-16 flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  {pillar.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {pillar.title} <span className="text-purple-600">{pillar.subtitle}</span>
                </h3>
                <p className="text-sm text-purple-500 font-semibold mb-3 uppercase tracking-wide">
                  {pillar.code}
                </p>
                <p className="text-gray-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- TEST PREVIEW SECTION --- */}
      <section id="test" className="py-20 bg-purple-700 text-white relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-0 left-0 -ml-20 -mt-20 w-64 h-64 rounded-full bg-purple-600 opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 -mr-20 -mb-20 w-80 h-80 rounded-full bg-purple-800 opacity-50 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl mb-6">
            Та өөрийгөө сориход бэлэн үү?
          </h2>
          <p className="text-purple-100 text-lg mb-8 max-w-2xl mx-auto">
            Энэ шалгуур тест нь таныг бусадтай харьцуулж дүгнэх гээгүй, харин таны одоогийн хандлага ба зуршилд тулгуурлан хөгжих боломжийг олгоно.
          </p>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-4xl mx-auto border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="flex items-start gap-4">
                <div className="bg-purple-500 p-2 rounded-lg">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Хугацаа</h4>
                  <p className="text-purple-200 text-sm">Тест бүр 4-5 минут зарцуулна.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-purple-500 p-2 rounded-lg">
                  <Activity size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Үнэлгээ</h4>
                  <p className="text-purple-200 text-sm">0-3 оноогоор үнэн зөв хариулах.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-purple-500 p-2 rounded-lg">
                  <Brain size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">Үр дүн</h4>
                  <p className="text-purple-200 text-sm">Өөрийн давуу ба сул талаа нээнэ.</p>
                </div>
              </div>
            </div>
            
            <div className="mt-10 text-center">
               <button 
                    onClick={() => window.location.href = '/login'} // <--- Add this
                    className="bg-white text-purple-700 px-10 py-4 rounded-full text-lg font-bold hover:bg-gray-100 transition shadow-lg inline-flex items-center gap-2"
                    >
                    Тест эхлүүлэх <ChevronRight size={20} />
                </button>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer id="contact" className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <span className="text-2xl font-bold text-purple-400">Diamondcollar</span>
              <p className="mt-4 text-gray-400 max-w-xs">
                Шилдэг манлайлагч буюу Diamond-collar бие хүнийг төлөвшүүлэх цогц хөтөлбөр.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-purple-400">Цэс</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#home" className="hover:text-white transition">Нүүр</a></li>
                <li><a href="#about" className="hover:text-white transition">Бидний тухай</a></li>
                <li><a href="#test" className="hover:text-white transition">Тест</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4 text-purple-400">Холбоо барих</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Улаанбаатар, Монгол улс</li>
                <li>enkhbayare111@gmail.com</li>
                <li>+976 9900-3433</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Diamondcollar Quotient. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;