import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Users,
  FileText,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Award,
  ArrowLeft,
  Sparkles,
  Printer,
  Minus,
  Calendar,
  GitCompare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const API_URL = 'https://diamond-api-w9bx.onrender.com'; // Switch to 'http://localhost:5000' when testing locally

const SKILL_NAMES = {
  DEQ: 'Сэтгэлийн Тэнхээ',
  DPQ: 'Бие Бялдар',
  DSQ: 'Өөрийгөө Удирдах',
  DWQ: 'Оюуны Чадамж',
  DRQ: 'Бусадтай Харилцах'
};

const SKILL_KEYS = ['DEQ', 'DPQ', 'DSQ', 'DWQ', 'DRQ'];

const DeltaBadge = ({ value }) => {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
        <TrendingUp size={13} /> +{value}%
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
        <TrendingDown size={13} /> {value}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
      <Minus size={13} /> 0%
    </span>
  );
};

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [teamResults, setTeamResults] = useState([]); // [{ employee, allResults, latestResult }]
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedEmpResults, setSelectedEmpResults] = useState([]); // All attempts (newest first)
  const [selectedResultIndex, setSelectedResultIndex] = useState(0); // Which single attempt is viewed
  const [viewMode, setViewMode] = useState('individual'); // 'individual' | 'compare'
  const [compareFromIndex, setCompareFromIndex] = useState(1); // Older attempt (default: previous)
  const [compareToIndex, setCompareToIndex] = useState(0);     // Newer attempt (default: latest)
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

    fetch(`${API_URL}/api/my-employees/${userId}`, { headers: authHeaders })
      .then(res => res.json())
      .then(async (empData) => {
        if (!Array.isArray(empData)) return;
        setEmployees(empData);

        const resultsPromises = empData.map(emp =>
          fetch(`${API_URL}/api/test-results/${emp._id}`, { headers: authHeaders })
            .then(r => r.json())
            .then(data => {
              const all = Array.isArray(data) ? data : [];
              return {
                employee: emp,
                allResults: all,
                latestResult: all.length > 0 ? all[0] : null
              };
            })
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
    const list = empData ? empData.allResults : [];
    setSelectedEmpResults(list);
    setSelectedResultIndex(0);
    setViewMode('individual');
    if (list.length >= 2) {
      setCompareToIndex(0);
      setCompareFromIndex(1);
    }
  };

  const activeResult = selectedEmpResults[selectedResultIndex] || null;

  // Helper to get human-readable attempt label (oldest = #1)
  const getAttemptLabel = (idx, list = selectedEmpResults) => {
    const item = list[idx];
    if (!item) return '';
    const attemptNum = list.length - idx;
    const dateStr = new Date(item.date).toLocaleDateString('mn-MN');
    return `#${attemptNum} (${dateStr}) — ${item.overallScore}%`;
  };

  // --- INDIVIDUAL AI ---
  const generateAIAdvice = async () => {
    if (!activeResult) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_URL}/api/generate-advice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          employeeName: selectedEmployee.name,
          detailsData: activeResult.detailsData
        })
      });
      const data = await res.json();
      if (res.ok) setAiAdvice(data.advice);
    } catch (err) {
      alert('Сервертэй холбогдож чадсангүй.');
    }
    setIsGenerating(false);
  };

  // --- TEAM AI ---
  const generateTeamAIAdvice = async (skillStats) => {
    setIsGeneratingTeam(true);
    try {
      const payload = skillStats.map(s => ({
        skill: s.name,
        averageScore: s.avg,
        bestEmployeeScore: s.bestScore,
        worstEmployeeScore: s.worstScore
      }));
      const res = await fetch(`${API_URL}/api/generate-team-advice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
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

  // --- RENDER COMPARATIVE ANALYSIS FOR SELECTED EMPLOYEE ---
  const renderComparativeAnalysis = () => {
    const baseResult = selectedEmpResults[compareFromIndex];
    const currResult = selectedEmpResults[compareToIndex];
    if (!baseResult || !currResult) return null;

    const baseAttemptNum = selectedEmpResults.length - compareFromIndex;
    const currAttemptNum = selectedEmpResults.length - compareToIndex;
    const overallDelta = currResult.overallScore - baseResult.overallScore;

    const radarData = SKILL_KEYS.map(skill => {
      const prevScore = baseResult.overallData?.find(s => s.subject === skill)?.A || 0;
      const newScore = currResult.overallData?.find(s => s.subject === skill)?.A || 0;
      return {
        subject: skill,
        prev: prevScore,
        curr: newScore,
        delta: newScore - prevScore
      };
    });

    const improvedCount = radarData.filter(d => d.delta > 0).length;
    const declinedCount = radarData.filter(d => d.delta < 0).length;

    return (
      <div className="space-y-6">
        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 print:hidden">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
              Өмнөх тест (Эхлэлийн цэг)
            </label>
            <select
              className="w-full p-2.5 rounded-lg border bg-white text-sm font-medium"
              value={compareFromIndex}
              onChange={(e) => setCompareFromIndex(Number(e.target.value))}
            >
              {selectedEmpResults.map((_, idx) => (
                <option key={idx} value={idx}>
                  {getAttemptLabel(idx)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-purple-600 uppercase mb-1.5">
              Шинэ тест (Харьцуулах үр дүн)
            </label>
            <select
              className="w-full p-2.5 rounded-lg border border-purple-200 bg-white text-sm font-medium"
              value={compareToIndex}
              onChange={(e) => setCompareToIndex(Number(e.target.value))}
            >
              {selectedEmpResults.map((_, idx) => (
                <option key={idx} value={idx}>
                  {getAttemptLabel(idx)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
            <p className="text-xs font-bold text-gray-500 uppercase">Тест #{baseAttemptNum} → #{currAttemptNum}</p>
            <div className="text-2xl font-extrabold text-gray-900 mt-1">
              {baseResult.overallScore}% <span className="text-gray-400 font-normal">→</span> {currResult.overallScore}%
            </div>
            <div className="mt-2">
              <DeltaBadge value={overallDelta} />
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-xl border border-green-100 text-center">
            <p className="text-xs font-bold text-green-700 uppercase">Ахисан үзүүлэлт</p>
            <div className="text-3xl font-extrabold text-green-600 mt-1">{improvedCount}</div>
            <p className="text-xs text-green-700 mt-1">Нийт {SKILL_KEYS.length} чадвараас</p>
          </div>
          <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-center">
            <p className="text-xs font-bold text-red-700 uppercase">Буурсан үзүүлэлт</p>
            <div className="text-3xl font-extrabold text-red-500 mt-1">{declinedCount}</div>
            <p className="text-xs text-red-700 mt-1">Анхаарал хандуулах</p>
          </div>
        </div>

        {/* Overlaid Dual Radar Chart */}
        <div className="h-[360px] w-full bg-white border border-gray-100 rounded-xl p-4">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="78%" data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 'bold' }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" />
              <Radar
                name={`Тест #${baseAttemptNum}`}
                dataKey="prev"
                stroke="#94a3b8"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="#cbd5e1"
                fillOpacity={0.25}
              />
              <Radar
                name={`Тест #${currAttemptNum}`}
                dataKey="curr"
                stroke="#7c3aed"
                strokeWidth={3}
                fill="#8b5cf6"
                fillOpacity={0.35}
              />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed Skill & Sub-Skill Delta Breakdown */}
        <div className="space-y-4">
          <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
            <GitCompare className="text-purple-600" size={20} />
            Ур чадвар бүрээрх өөрчлөлт
          </h3>
          {radarData.map(row => {
            const baseSubs = baseResult.detailsData?.[row.subject] || [];
            const currSubs = currResult.detailsData?.[row.subject] || [];

            return (
              <div key={row.subject} className="bg-slate-50 p-5 rounded-xl border border-slate-200 print:bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200">
                  <div>
                    <span className="font-bold text-gray-900 text-base">{SKILL_NAMES[row.subject]}</span>
                    <span className="text-xs text-gray-400 ml-1.5">({row.subject})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">
                      {row.prev}% → <strong className="text-gray-900">{row.curr}%</strong>
                    </span>
                    <DeltaBadge value={row.delta} />
                  </div>
                </div>

                {/* Sub-skill comparison chips */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currSubs.map(sub => {
                    const prevSub = baseSubs.find(s => s.name === sub.name);
                    const prevVal = prevSub ? prevSub.value : 0;
                    const diff = sub.value - prevVal;
                    return (
                      <div
                        key={sub.name}
                        className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-gray-100 text-xs"
                      >
                        <span className="font-medium text-gray-700 truncate pr-2">{sub.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-gray-400">{prevVal}% →</span>
                          <span className="font-bold text-gray-900">{sub.value}%</span>
                          <span
                            className={`font-bold ${
                              diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-500' : 'text-gray-400'
                            }`}
                          >
                            ({diff > 0 ? `+${diff}` : diff}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- RENDER SUMMARY ---
  const renderSummary = () => {
    if (teamResults.length === 0) return (<div className="p-12 text-center text-gray-500">Мэдээлэл хангалтгүй байна.</div>);

    const rankedOverall = [...teamResults].sort((a, b) => b.latestResult.overallScore - a.latestResult.overallScore);
    const bestOverall = rankedOverall[0];
    const worstOverall = rankedOverall[rankedOverall.length - 1];
    const teamAverage = Math.round(rankedOverall.reduce((sum, item) => sum + item.latestResult.overallScore, 0) / rankedOverall.length);

    const teamAverageGraph = SKILL_KEYS.map(skill => {
      const totalScore = teamResults.reduce((sum, emp) => sum + (emp.latestResult.overallData.find(s => s.subject === skill)?.A || 0), 0);
      return { subject: skill, A: Math.round(totalScore / teamResults.length) };
    });

    const skillStats = SKILL_KEYS.map(skill => {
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
          <button onClick={() => { setShowSummary(false); setSelectedEmployee(null); }} className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 ${!showSummary && !selectedEmployee ? 'bg-purple-600 text-white' : 'bg-white'}`}>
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
                {employees.map(emp => {
                  const empData = teamResults.find(r => r.employee._id === emp._id);
                  const testCount = empData ? empData.allResults.length : 0;
                  return (
                    <button
                      key={emp._id}
                      onClick={() => viewEmployeeResult(emp)}
                      className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-2 transition ${
                        selectedEmployee?._id === emp._id ? 'bg-purple-50 border-purple-200' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-gray-800 truncate">{emp.name}</div>
                        <div className="text-xs text-gray-400 truncate">{emp.email}</div>
                      </div>
                      <span className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                        testCount >= 2 ? 'bg-purple-100 text-purple-700' : testCount === 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {testCount > 0 ? `${testCount} тест` : 'Өгөөгүй'}
                      </span>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* EMPLOYEE DETAIL VIEW */}
            <div className="lg:col-span-2 print:col-span-3">
              {selectedEmployee && activeResult ? (
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 print:border-none print:shadow-none print:p-0">

                  {/* Header */}
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-6 border-b border-gray-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 className="text-3xl font-bold text-gray-900">{selectedEmployee.name}</h2>
                        <span className="text-sm text-gray-400 font-medium">{selectedEmployee.email}</span>
                      </div>
                      <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm">
                        <Calendar size={14} />
                        {new Date(activeResult.date).toLocaleDateString('mn-MN')} — Нийт {selectedEmpResults.length} удаа тест өгсөн
                      </p>
                    </div>

                    <div className="text-right flex items-center gap-4">
                      <button onClick={handlePrint} className="bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2 print:hidden">
                        <Printer size={18} /> Хэвлэх
                      </button>
                      {viewMode === 'individual' && (
                        <div>
                          <span className="text-4xl font-extrabold text-purple-600">{activeResult.overallScore}%</span>
                          <p className="text-xs text-gray-400 font-bold uppercase">Ерөнхий оноо</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mode Switcher (only shown if employee has 2+ tests) */}
                  {selectedEmpResults.length >= 2 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
                      <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                        <button
                          onClick={() => setViewMode('individual')}
                          className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
                            viewMode === 'individual' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          Дангаар харах
                        </button>
                        <button
                          onClick={() => setViewMode('compare')}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition ${
                            viewMode === 'compare' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <GitCompare size={15} /> Харьцуулсан шинжилгээ
                        </button>
                      </div>
                    </div>
                  )}

                  {viewMode === 'compare' && selectedEmpResults.length >= 2 ? (
                    renderComparativeAnalysis()
                  ) : (
                    <>
                      {/* Attempt Selector Pills */}
                      {selectedEmpResults.length > 1 && (
                        <div className="flex flex-wrap gap-2 mb-6 print:hidden">
                          {selectedEmpResults.map((res, idx) => {
                            const attemptNum = selectedEmpResults.length - idx;
                            const isSelected = idx === selectedResultIndex;
                            return (
                              <button
                                key={res._id || idx}
                                onClick={() => { setSelectedResultIndex(idx); setAiAdvice(''); }}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                                  isSelected
                                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                                    : 'bg-white text-gray-700 border-gray-200 hover:bg-purple-50'
                                }`}
                              >
                                #{attemptNum} • {new Date(res.date).toLocaleDateString('mn-MN')} • {res.overallScore}%
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Chart */}
                      <div className="h-[350px] w-full mb-8 print:h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={activeResult.overallData}>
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
                          <button onClick={generateAIAdvice} disabled={isGenerating} className="bg-white text-purple-900 px-6 py-2.5 rounded-xl font-bold text-sm print:hidden">
                            {isGenerating ? 'Үүсгэж байна...' : 'Зөвлөмж үүсгэх (Хэвлэхээс өмнө дарна уу)'}
                          </button>
                        ) : (
                          <div className="bg-white/10 p-5 rounded-xl print:bg-white print:border-none print:p-0">
                            <p className="leading-relaxed text-sm print:text-gray-800">{aiAdvice}</p>
                          </div>
                        )}
                      </div>

                      {/* Detailed Scores with Traffic-Light Colors */}
                      <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2 print:mt-8"><FileText className="text-blue-500 print:hidden" /> Дэлгэрэнгүй Үзүүлэлт</h3>
                      <div className="space-y-4">
                        {activeResult.overallData.map((item) => (
                          <div key={item.subject} className="bg-slate-50 p-5 rounded-xl border border-slate-100 print:bg-white print:border-gray-300">
                            <div className="flex justify-between mb-3">
                              <span className="font-bold text-gray-800 text-lg">{SKILL_NAMES[item.subject]}</span>
                              <span className={`font-bold text-lg ${item.A < 60 ? 'text-red-500' : 'text-green-600'}`}>{item.A}%</span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {activeResult.detailsData[item.subject]?.map(sub => (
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
                    </>
                  )}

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
