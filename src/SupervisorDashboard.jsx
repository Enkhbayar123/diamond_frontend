import React, { useState, useEffect } from 'react';
import { LogOut, Users, FileText, ChevronRight, BarChart2, TrendingUp, TrendingDown, Award, AlertTriangle, ArrowLeft, Sparkles, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, ResponsiveContainer } from 'recharts';

const SKILL_NAMES = {
  DEQ: 'Сэтгэлийн Тэнхээ', DPQ: 'Бие Бялдар', DSQ: 'Өөрийгөө Удирдах', DWQ: 'Оюуны Чадамж', DRQ: 'Бусадтай Харилцах'
};

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [teamResults, setTeamResults] = useState([]); 
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeResults, setEmployeeResults] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  
  // AI States
  const [aiAdvice, setAiAdvice] = useState('');
  const [teamAiAdvice, setTeamAiAdvice] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingTeam, setIsGeneratingTeam] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');
    if (!userId || !token) return navigate('/login');

    const authHeaders = { 'Authorization': `Bearer ${token}` };
    
    fetch(`https://diamond-api-w9bx.onrender.com/api/my-employees/${userId}`, { headers: authHeaders })
      .then(res => res.json())
      .then(async (empData) => {
        if (!Array.isArray(empData)) return; 
        setEmployees(empData);
        const resultsPromises = empData.map(emp => 
          fetch(`https://diamond-api-w9bx.onrender.com/api/test-results/${emp._id}`, { headers: authHeaders })
            .then(r => r.json())
            .then(data => ({ employee: emp, latestResult: (Array.isArray(data) && data.length > 0) ? data[0] : null }))
        );
        const allResults = await Promise.all(resultsPromises);
        setTeamResults(allResults.filter(item => item.latestResult !== null));
      });
  }, [navigate]);

  const viewEmployeeResult = (emp) => {
    setShowSummary(false);
    setSelectedEmployee(emp);
    setAiAdvice(''); 
    const empData = teamResults.find(r => r.employee._id === emp._id);
    setEmployeeResults(empData ? empData.latestResult : null);
  };

  // --- INDIVIDUAL AI ---
  const generateAIAdvice = async () => {
    if (!employeeResults) return;
    setIsGenerating(true);
    try {
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/generate-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ employeeName: selectedEmployee.name, detailsData: employeeResults.detailsData })
      });
      const data = await res.json();
      if (res.ok) setAiAdvice(data.advice);
    } catch (err) { alert("Сервертэй холбогдож чадсангүй."); }
    setIsGenerating(false);
  };

  // --- TEAM AI ---
  const generateTeamAIAdvice = async (skillStats) => {
    setIsGeneratingTeam(true);
    try {
      const payload = skillStats.map(s => ({ skill: s.name, averageScore: s.avg, bestEmployeeScore: s.bestScore, worstEmployeeScore: s.worstScore }));
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/generate-team-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ teamStats: payload })
      });
      const data = await res.json();
      if (res.ok) setTeamAiAdvice(data.advice);
    } catch (err) {}
    setIsGeneratingTeam(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // --- RENDER SUMMARY (Fully Restored with Graphs & Rankings) ---
  const renderSummary = () => {
    if (teamResults.length === 0) return (<div className="p-12 text-center text-gray-500">Мэдээлэл хангалтгүй байна.</div>);

    const rankedOverall = [...teamResults].sort((a, b) => b.latestResult.overallScore - a.latestResult.overallScore);
    const bestOverall = rankedOverall[0];
    const worstOverall = rankedOverall[rankedOverall.length - 1];
    const teamAverage = Math.round(rankedOverall.reduce((sum, item) => sum + item.latestResult.overallScore, 0) / rankedOverall.length);

    const skills = ['DEQ', 'DPQ', 'DSQ', 'DWQ', 'DRQ'];
    
    // Calculate Team Average Graph Data
    const teamAverageGraph = skills.map(skill => {
      const totalScore = teamResults.reduce((sum, emp) => sum + (emp.latestResult.overallData.find(s => s.subject === skill)?.A || 0), 0);
      return { subject: skill, A: Math.round(totalScore / teamResults.length) };
    });

    const skillStats = skills.map(skill => {
      const ranked = [...teamResults].sort((a, b) => (b.latestResult.overallData.find(s => s.subject === skill)?.A || 0) - (a.latestResult.overallData.find(s => s.subject === skill)?.A || 0));
      return {
        skill, name: SKILL_NAMES[skill],
        avg: Math.round(ranked.reduce((sum, emp) => sum + (emp.latestResult.overallData.find(s => s.subject === skill)?.A || 0), 0) / ranked.length),
        best: ranked[0],
        worst: ranked[ranked.length - 1],
        bestScore: ranked[0].latestResult.overallData.find(s => s.subject === skill)?.A || 0,
        worstScore: ranked[ranked.length - 1].latestResult.overallData.find(s => s.subject === skill)?.A || 0,
      };
    });

    const sortedSkills = [...skillStats].sort((a, b) => b.avg - a.avg);
    const strongestSkill = sortedSkills[0];
    const weakestSkill = sortedSkills[sortedSkills.length - 1];

    return (
      <div className="space-y-8 animate-fade-in print:p-0">
        <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-4">
            <button onClick={() => setShowSummary(false)} className="bg-white p-2 rounded-full shadow-sm hover:bg-gray-50"><ArrowLeft size={24} /></button>
            <h2 className="text-3xl font-bold text-gray-900">Багийн Нэгтгэсэн Тайлан</h2>
          </div>
          <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-md hover:bg-blue-700">
            <Printer size={18} /> Хэвлэх
          </button>
        </div>

        {/* TOP KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border-l-4 border-purple-500 shadow-sm print:shadow-none print:border-gray-200">
            <p className="text-sm text-gray-500 font-bold uppercase">Багийн Дундаж</p>
            <div className="text-4xl font-extrabold text-gray-900 mt-2">{teamAverage}%</div>
            <p className="text-xs text-gray-400 mt-2">Нийт {teamResults.length} ажилтан</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border-l-4 border-green-500 shadow-sm print:shadow-none print:border-gray-200">
            <p className="text-sm text-gray-500 font-bold uppercase">Хамгийн Сайн Ур Чадвар</p>
            <div className="text-2xl font-bold text-gray-900 mt-2">{strongestSkill.name}</div>
            <p className="text-sm text-green-600 font-bold mt-1 flex items-center gap-1"><TrendingUp size={16}/> {strongestSkill.avg}%</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border-l-4 border-red-500 shadow-sm print:shadow-none print:border-gray-200">
            <p className="text-sm text-gray-500 font-bold uppercase">Хамгийн Сул Ур Чадвар</p>
            <div className="text-2xl font-bold text-gray-900 mt-2">{weakestSkill.name}</div>
            <p className="text-sm text-red-500 font-bold mt-1 flex items-center gap-1"><TrendingDown size={16}/> {weakestSkill.avg}%</p>
          </div>
        </div>

        {/* TEAM AVERAGE RADAR CHART */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><BarChart2 className="text-purple-500" /> Багийн Дундаж Үзүүлэлт</h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={teamAverageGraph}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" />
                <Radar name="Багийн Дундаж" dataKey="A" stroke="#3b82f6" strokeWidth={3} fill="#60a5fa" fillOpacity={0.4} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* TEAM AI SECTION */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-800 p-6 rounded-2xl shadow-lg text-white print:bg-none print:text-black print:border print:border-gray-300">
          <h3 className="font-bold text-xl mb-3 flex items-center gap-2 print:text-gray-900"><Sparkles className="text-yellow-400" /> Багийн AI Стратеги</h3>
          {!teamAiAdvice ? (
            <button onClick={() => generateTeamAIAdvice(skillStats)} disabled={isGeneratingTeam} className="bg-white text-blue-900 px-6 py-2.5 rounded-xl font-bold text-sm print:hidden">
              {isGeneratingTeam ? 'Анализ хийж байна...' : 'Багийн дүгнэлт үүсгэх'}
            </button>
          ) : (
            <div className="bg-white/10 p-5 rounded-xl border border-white/20 print:border-none print:bg-white print:p-0"><p className="leading-relaxed text-sm print:text-gray-800">{teamAiAdvice}</p></div>
          )}
        </div>

        {/* OVERALL RANKING */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2"><Award className="text-yellow-500" /> Ерөнхий Эрэмбэ</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-green-50 rounded-xl p-6 border border-green-100 print:bg-white">
              <p className="text-sm font-bold text-green-700 uppercase mb-2">Шилдэг Ажилтан</p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">{bestOverall.employee.name}</span>
                <span className="bg-green-600 text-white px-3 py-1 rounded-full font-bold">{bestOverall.latestResult.overallScore}%</span>
              </div>
            </div>
            <div className="bg-red-50 rounded-xl p-6 border border-red-100 print:bg-white">
              <p className="text-sm font-bold text-red-700 uppercase mb-2">Анхаарал Хандуулах</p>
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">{worstOverall.employee.name}</span>
                <span className="bg-red-500 text-white px-3 py-1 rounded-full font-bold">{worstOverall.latestResult.overallScore}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* SKILLS BREAKDOWN RANKING */}
        <h3 className="text-xl font-bold text-gray-900 mt-10 mb-4 px-2">Ур Чадвар Бүрээрх Үзүүлэлт</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sortedSkills.map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
                <h4 className="font-bold text-gray-800 text-lg">{stat.name} <span className="text-gray-400 text-sm">({stat.skill})</span></h4>
                <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-bold">Дундаж: {stat.avg}%</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-green-500" />
                    <span className="text-sm text-gray-600">Шилдэг:</span>
                    <span className="font-bold text-gray-900">{stat.best.employee.name}</span>
                  </div>
                  <span className="font-bold text-green-600">{stat.bestScore}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingDown size={18} className="text-red-500" />
                    <span className="text-sm text-gray-600">Сул:</span>
                    <span className="font-bold text-gray-900">{stat.worst.employee.name}</span>
                  </div>
                  <span className="font-bold text-red-500">{stat.worstScore}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 print:bg-white print:pb-0">
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <span className="text-xl font-bold text-purple-700">Удирдлагын Хянах Самбар</span>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="text-gray-500 hover:text-red-600 flex items-center gap-2"><LogOut size={20} /> Гарах</button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 print:p-0">
        <div className="flex gap-4 mb-8 print:hidden">
          <button onClick={() => {setShowSummary(false); setSelectedEmployee(null);}} className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 ${!showSummary && !selectedEmployee ? 'bg-purple-600 text-white' : 'bg-white'}`}>
            <Users size={20} /> Миний Баг
          </button>
        </div>

        {showSummary ? renderSummary() : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:block">
            
            {/* SIDEBAR */}
            <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit print:hidden">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-gray-800">Ажилтнууд ({employees.length})</h3>
                <button onClick={() => setShowSummary(true)} className="flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg text-sm font-bold"><BarChart2 size={16} /> Нэгтгэл</button>
              </div>
              <div className="space-y-2">
                {employees.map(emp => (
                  <button key={emp._id} onClick={() => viewEmployeeResult(emp)} className={`w-full text-left p-4 rounded-xl border ${selectedEmployee?._id === emp._id ? 'bg-purple-50 border-purple-200' : 'bg-white hover:bg-gray-50'}`}>
                    <div className="font-bold text-gray-800">{emp.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* EMPLOYEE DETAIL VIEW */}
            <div className="lg:col-span-2 print:col-span-3">
              {selectedEmployee && employeeResults ? (
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 print:border-none print:shadow-none print:p-0">
                  
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900">{selectedEmployee.name}</h2>
                      <p className="text-gray-500">Үнэлгээний тайлан хуудас</p>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <button onClick={handlePrint} className="bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2 print:hidden">
                        <Printer size={18} /> Хэвлэх
                      </button>
                      <div>
                        <span className="text-4xl font-extrabold text-purple-600">{employeeResults.overallScore}%</span>
                        <p className="text-xs text-gray-400 font-bold uppercase">Ерөнхий оноо</p>
                      </div>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="h-[350px] w-full mb-8 print:h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={employeeResults.overallData}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 'bold' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" />
                        <Radar name="Үзүүлэлт" dataKey="A" stroke="#7c3aed" strokeWidth={3} fill="#8b5cf6" fillOpacity={0.4} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* AI Mentor Block */}
                  <div className="bg-gradient-to-r from-purple-900 to-indigo-800 p-6 rounded-2xl mb-8 text-white print:bg-none print:text-black print:border print:border-gray-300">
                    <h3 className="font-bold text-xl mb-2 flex items-center gap-2 print:text-gray-900">✨ Менторын Дүгнэлт</h3>
                    {!aiAdvice ? (
                      <button onClick={generateAIAdvice} className="bg-white text-purple-900 px-6 py-2.5 rounded-xl font-bold text-sm print:hidden">
                        Зөвлөмж үүсгэх (Хэвлэхээс өмнө дарна уу)
                      </button>
                    ) : (
                      <div className="bg-white/10 p-5 rounded-xl print:bg-white print:border-none print:p-0">
                        <p className="leading-relaxed text-sm print:text-gray-800">{aiAdvice}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* RESTORED: Detailed Scores with Traffic-Light Colors */}
                  <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2 print:mt-8"><FileText className="text-blue-500 print:hidden" /> Дэлгэрэнгүй Үзүүлэлт</h3>
                  <div className="space-y-4">
                    {employeeResults.overallData.map((item) => (
                      <div key={item.subject} className="bg-slate-50 p-5 rounded-xl border border-slate-100 print:bg-white print:border-gray-300">
                        <div className="flex justify-between mb-3">
                          <span className="font-bold text-gray-800 text-lg">{SKILL_NAMES[item.subject]}</span>
                          <span className={`font-bold text-lg ${item.A < 60 ? 'text-red-500' : 'text-green-600'}`}>{item.A}%</span>
                        </div>
                        
                        {/* THE RESTORED COLOR LOGIC FOR SUB-SKILLS */}
                        <div className="flex flex-wrap gap-2">
                          {employeeResults.detailsData[item.subject]?.map(sub => (
                            <span 
                              key={sub.name} 
                              className={`text-[11px] px-2.5 py-1.5 rounded-md font-bold border print:border-gray-400 ${
                                sub.value >= 80 ? 'bg-green-100 text-green-700 border-green-200' : 
                                sub.value >= 60 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                                'bg-red-100 text-red-700 border-red-200'
                              }`}
                            >
                              {sub.name}: {sub.value}%
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Print Signatures */}
                  <div className="hidden print:flex justify-between mt-16 pt-8 border-t border-gray-300">
                    <div className="text-center">
                      <div className="w-48 border-b border-gray-400 mb-2 h-8"></div>
                      <p className="text-sm font-bold text-gray-600">Удирдлагын гарын үсэг</p>
                    </div>
                    <div className="text-center">
                      <div className="w-48 border-b border-gray-400 mb-2 h-8"></div>
                      <p className="text-sm font-bold text-gray-600">Сурагчийн гарын үсэг</p>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="bg-slate-100 p-12 rounded-2xl text-center border border-dashed border-gray-300 text-gray-500 flex flex-col items-center justify-center h-full min-h-[400px] print:hidden">
                  <Users size={48} className="text-gray-300 mb-4" />
                  Зүүн талын жагсаалтаас ажилтан сонгох эсвэл "Нэгтгэл" товчийг дарж багийн тайланг харна уу.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SupervisorDashboard;
