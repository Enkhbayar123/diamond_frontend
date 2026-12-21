import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ChevronRight, AlertCircle, ArrowLeft, Save, Clock } from 'lucide-react';
import { TEST_DATA } from './data/testQuestions';

const API_URL = 'https://diamond-api-w9bx.onrender.com'; // Switch to 'http://localhost:5000' when testing locally

const SCORING = [
  { value: 0, label: '0 - Огт үгүй', color: 'bg-gray-100 text-gray-600 hover:bg-gray-200' },
  { value: 1, label: '1 - Заримдаа', color: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-yellow-200' },
  { value: 2, label: '2 - Ихэвчлэн', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200' },
  { value: 3, label: '3 - Байнга', color: 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200' },
];

const SECTIONS = Object.keys(TEST_DATA);

const TestPage = () => {
  const navigate = useNavigate();
  
  // --- STATE ---
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); 
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  
  // Timer State: 25 minutes = 1500 seconds
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // --- CHECK AUTH & RETAKE PERMISSION ON MOUNT ---
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');

    if (!token || !userId) {
      alert('Та эхлээд нэвтрэх шаардлагатай.');
      navigate('/login');
      return;
    }

    const headers = { 'Authorization': `Bearer ${token}` };

    Promise.all([
      fetch(`${API_URL}/api/me`, { headers }).then(res => res.ok ? res.json() : null),
      fetch(`${API_URL}/api/test-results/${userId}`, { headers }).then(res => res.ok ? res.json() : [])
    ])
      .then(([meData, resultsData]) => {
        const hasTaken = Array.isArray(resultsData) && resultsData.length > 0;
        const canRetake = meData && meData.canRetakeTest === true;

        if (hasTaken && !canRetake) {
          alert('Танд дахин тест өгөх эрх олгогдоогүй байна.');
          navigate('/dashboard');
          return;
        }
        setCheckingAccess(false);
      })
      .catch(() => {
        setCheckingAccess(false);
      });
  }, [navigate]);

  // --- TIMER ---
  useEffect(() => {
    if (checkingAccess) return;

    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, checkingAccess]);

  const currentSectionKey = SECTIONS[currentSectionIndex];
  const currentData = TEST_DATA[currentSectionKey];
  const currentQuestions = currentData.questions;

  // Initialize answers array for current section if empty
  if (!answers[currentSectionKey]) {
    setAnswers({ ...answers, [currentSectionKey]: new Array(currentQuestions.length).fill(null) });
  }

  // --- ACTIONS ---
  const handleAnswer = (questionIndex, value) => {
    const newSectionAnswers = [...(answers[currentSectionKey] || [])];
    newSectionAnswers[questionIndex] = value;
    setAnswers({ ...answers, [currentSectionKey]: newSectionAnswers });
  };

  const isSectionComplete = () => {
    const currentAns = answers[currentSectionKey] || [];
    return currentAns.length === currentQuestions.length && !currentAns.includes(null) && !currentAns.includes(undefined);
  };

  const handleTimeUp = () => {
    alert('Цаг дууслаа! Таны тестийг автоматаар илгээж байна.');
    finishTest();
  };

  // --- SCORING LOGIC ---
  const calculateResults = () => {
    const overall = [];
    const details = {};

    SECTIONS.forEach(section => {
      const sectionAnswers = answers[section] || new Array(TEST_DATA[section].questions.length).fill(null);
      
      const sectionTotal = sectionAnswers.reduce((a, b) => a + (b || 0), 0);
      const maxScore = sectionAnswers.length * 3;
      
      const percentage = Math.round((sectionTotal / maxScore) * 100);
      overall.push({ subject: section, A: percentage, fullMark: 100 });

      const categoryScores = [0, 0, 0, 0, 0];
      const categoryCounts = [0, 0, 0, 0, 0];
      
      sectionAnswers.forEach((score, index) => {
        const catIndex = index % 5;
        categoryScores[catIndex] += (score || 0);
        categoryCounts[catIndex] += 3; 
      });

      const sectionDetails = TEST_DATA[section].categories.map((name, index) => ({
        name: name,
        value: Math.round((categoryScores[index] / categoryCounts[index]) * 100)
      }));

      details[section] = sectionDetails;
    });

    return { overall, details };
  };

  const handleNext = () => {
    if (currentSectionIndex < SECTIONS.length - 1) {
      window.scrollTo(0, 0);
      setCurrentSectionIndex(currentSectionIndex + 1);
    } else {
      finishTest();
    }
  };

  // --- SAVE TO DATABASE ---
  const finishTest = async () => {
    setIsSubmitting(true);
    const results = calculateResults();
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');

    if (!userId || !token) {
      alert('Хэрэглэгчийн мэдээлэл олдсонгүй. Дахин нэвтэрнэ үү.');
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/test-results`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: userId,
          overallData: results.overall,
          detailsData: results.details
        }),
      });

      if (response.ok) {
        localStorage.setItem('testResults', JSON.stringify(results));
        navigate('/dashboard');
      } else {
        const errData = await response.json();
        alert('Алдаа: ' + (errData.message || 'Үр дүнг хадгалж чадсангүй'));
        setIsSubmitting(false);
      }
    } catch (error) {
      alert('Сервертэй холбогдож чадсангүй.');
      setIsSubmitting(false);
    }
  };

  if (checkingAccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-gray-500 font-medium">
        Эрх шалгаж байна...
      </div>
    );
  }

  // --- PROGRESS & TIME FORMATTING ---
  const totalQuestions = SECTIONS.reduce((acc, key) => acc + TEST_DATA[key].questions.length, 0);
  const answeredCount = Object.values(answers).flat().filter(v => v !== null && v !== undefined).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isTimeRunningOut = timeLeft < 300; // Less than 5 minutes

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      {/* HEADER */}
      <div className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-gray-600 transition">
              <ArrowLeft size={20} />
            </button>
            <span className="font-bold text-gray-800 hidden sm:inline">Шилдэг манлайлагч тест</span>
          </div>

          <div className="flex items-center gap-4">
            {/* TIMER DISPLAY */}
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${isTimeRunningOut ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
              <Clock size={16} />
              {formatTime(timeLeft)}
            </div>
            
            <div className="text-sm font-bold text-purple-600 bg-purple-50 px-3 py-1 rounded-full hidden sm:block">
              {progressPercent}% Дууссан
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1 w-full bg-slate-100">
          <div 
            className="h-1 bg-gradient-to-r from-purple-600 to-blue-500 transition-all duration-500 ease-out" 
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 mt-8">
        
        {/* SECTION INFO */}
        <div className="mb-8 animate-fade-in">
          <span className="text-xs font-bold text-purple-600 tracking-wider uppercase mb-1 block">
            Бүлэг {currentSectionIndex + 1} / 5
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentData.title}</h1>
          <p className="text-gray-500 text-lg leading-relaxed">{currentData.description}</p>
        </div>

        {/* QUESTIONS LIST */}
        <div className="space-y-8">
          {currentQuestions.map((q, qIdx) => {
            const currentVal = answers[currentSectionKey] ? answers[currentSectionKey][qIdx] : null;
            const isAnswered = currentVal !== null;
            
            return (
              <div 
                key={qIdx} 
                className={`p-6 rounded-2xl border transition-all duration-300 ${
                  isAnswered 
                    ? 'bg-white border-purple-200 shadow-sm' 
                    : 'bg-white border-gray-100 opacity-90 hover:opacity-100'
                }`}
              >
                <div className="flex gap-4 mb-4">
                  <span className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${isAnswered ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-400'}`}>
                    {qIdx + 1}
                  </span>
                  <p className="text-lg font-medium text-gray-800 leading-relaxed pt-1">
                    {q}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pl-12">
                  {SCORING.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleAnswer(qIdx, option.value)}
                      className={`py-3 px-2 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${
                        currentVal === option.value 
                          ? option.color + ' ring-2 ring-offset-2 ring-purple-100 border-transparent scale-105 shadow-sm' 
                          : 'bg-white border-slate-100 text-gray-400 hover:border-gray-300 hover:bg-slate-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* NAVIGATION FOOTER */}
        <div className="mt-12 flex justify-end pb-12">
          <button
            onClick={handleNext}
            disabled={!isSectionComplete() || isSubmitting}
            className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl ${
              isSectionComplete() 
                ? 'bg-purple-600 text-white hover:bg-purple-700 hover:-translate-y-1' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Save className="animate-spin" size={20} /> Хадгалж байна...
              </span>
            ) : (
              <>
                {currentSectionIndex === SECTIONS.length - 1 ? 'Дуусгах' : 'Дараах бүлэг'}
                <ChevronRight size={24} />
              </>
            )}
          </button>
        </div>

        {/* Sticky Alert if Incomplete */}
        {!isSectionComplete() && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-gray-900/90 backdrop-blur text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 text-sm z-50">
            <AlertCircle size={18} className="text-yellow-400" />
            <span className="whitespace-nowrap">Энэ бүлгийн бүх асуултад хариулна уу.</span>
          </div>
        )}

      </div>
    </div>
  );
};

export default TestPage;
