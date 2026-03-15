import React from 'react';
import { BookOpen, Award, Users, Star, ArrowLeft } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* --- HEADER / BACK BUTTON --- */}
      {/* Note: In a real app, you would use <Link to="/"> from react-router-dom */}
      <div className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-purple-700 font-bold hover:text-purple-900 transition">
            <ArrowLeft size={20} />
            Нүүр хуудас руу буцах
          </a>
          <span className="text-xl font-extrabold bg-gradient-to-r from-purple-700 to-blue-500 bg-clip-text text-transparent">
            Diamondcollar
          </span>
        </div>
      </div>

      {/* --- FOUNDER SECTION --- */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center gap-12">
            
            {/* Founder Image (Placeholder) */}
            <div className="w-full md:w-1/3 flex justify-center">
              <div className="relative">
                <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-purple-100 shadow-2xl relative z-10">
                  {/* REPLACE THIS SRC WITH THE REAL PHOTO LATER */}
                  <img 
                    src="/mama.jpeg" 
                    alt="Гэрэлмаа Дагдан" 
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Decorative Pattern behind */}
                <div className="absolute top-0 right-0 -mr-4 -mt-4 w-64 h-64 rounded-full bg-blue-50 blur-3xl opacity-50"></div>
                <div className="absolute bottom-0 left-0 -ml-4 -mb-4 w-64 h-64 rounded-full bg-purple-50 blur-3xl opacity-50"></div>
              </div>
            </div>

            {/* Founder Bio */}
            <div className="w-full md:w-2/3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-sm font-semibold mb-4">
                <Star size={16} fill="currentColor" />
                Үүсгэн байгуулагч
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                Дагдангийн Гэрэлмаа
              </h1>
              <p className="text-xl text-purple-600 font-medium mb-6">
                Боловсрол судлаач, Багш
              </p>
              
              <div className="space-y-4 text-gray-600 leading-relaxed text-lg">
                <p>
                  Дагдангийн Гэрэлмаа нь боловсролын салбарт <span className="font-bold text-gray-900">30 орчим жил</span> тасралтгүй ажилласан туршлагатай сурган хүмүүжүүлэгч юм.
                </p>
                <p>
                  Тэрээр "Багш, сурагчийн харилцаа" (Student and Teacher Interaction) сэдвээр <span className="font-bold text-purple-700">Бакалавр</span> болон <span className="font-bold text-purple-700">Магистрын</span> зэрэг хамгаалсан бөгөөд хүний хөгжлийн сэтгэл зүйн чиглэлээр мэргэшсэн эрхэм юм.
                </p>
                <p>
                  1999 оноос эхлэн тэрээр Монгол хүний онцлогт тохирсон, хувь хүнийг цогцоор нь хөгжүүлэх "Diamondcollar" хөтөлбөрийг санаачлан хөгжүүлж эхэлсэн түүхтэй.
                </p>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-10 border-t border-gray-100 pt-8">
                <div>
                  <div className="text-3xl font-bold text-purple-700">30+</div>
                  <div className="text-sm text-gray-500">Жилийн туршлага</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-700">1999</div>
                  <div className="text-sm text-gray-500">Оноос эхэлсэн</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-700">M.A.</div>
                  <div className="text-sm text-gray-500">Магистрын зэрэг</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- CURRICULUM HISTORY & CORE SECTION --- */}
      <section className="py-20 bg-slate-900 text-white relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 to-purple-900 opacity-90"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Хөтөлбөрийн Мөн Чанар</h2>
            <p className="max-w-3xl mx-auto text-gray-300 text-lg">
              Энэхүү хөтөлбөр нь зөвхөн мэргэжлийн ур чадвар олгох бус, хүнийг "ХҮН" талаас нь бүрэн төлөвшүүлэх зорилготой.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:bg-white/20 transition">
              <div className="bg-purple-500 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <BookOpen size={24} text-white />
              </div>
              <h3 className="text-xl font-bold mb-3">Түүхэн Замнал</h3>
              <p className="text-gray-300 leading-relaxed">
                1999 онд анхны суурь тавигдаж, олон жилийн судалгаа, туршилт болон бодит үр дүн дээр үндэслэн боловсруулагдсан систем юм.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:bg-white/20 transition">
              <div className="bg-blue-500 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <Award size={24} text-white />
              </div>
              <h3 className="text-xl font-bold mb-3">Diamond-Collar</h3>
              <p className="text-gray-300 leading-relaxed">
                Бид "Цагаан захтан" эсвэл "Хөх захтан" гэж ярьдаг. Харин "Diamond-Collar" нь оюун ухаан, бие бялдар, сэтгэл зүйн хувьд төгс тэнцвэртэй шилдэг манлайлагчийг илэрхийлнэ.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/10 hover:bg-white/20 transition">
              <div className="bg-pink-500 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                <Users size={24} text-white />
              </div>
              <h3 className="text-xl font-bold mb-3">Хүний Хөгжил</h3>
              <p className="text-gray-300 leading-relaxed">
                Хөтөлбөрийн цөм нь багш, сурагчийн харилцан ойлголцол болон хувь хүний дотоод нөөц бололцоог нээхэд оршино.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- CTA --- */}
      <section className="py-20 bg-purple-50 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Та өөрийгөө хөгжүүлэхэд бэлэн үү?
        </h2>
        <a href="/" className="inline-block bg-purple-600 text-white px-8 py-3 rounded-full font-bold hover:bg-purple-700 transition shadow-lg">
          Тест өгөх
        </a>
      </section>

    </div>
  );
};

export default AboutPage;