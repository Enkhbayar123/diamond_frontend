import React, { useState, useEffect } from 'react';
import { LogOut, CheckCircle, Clock, RotateCcw, Calendar, BarChart3, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'https://diamond-api-w9bx.onrender.com'; // Switch to 'http://localhost:5000' when testing locally

const Dashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [results, setResults] = useState([]);
  const [canRetakeTest, setCanRetakeTest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedResultId, setExpandedResultId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    const name = localStorage.getItem('userName');

    if (!token || !userId) {
      navigate('/login');
      return;
    }
    setUserName(name);

    const headers = { 'Authorization': `Bearer ${token}` };

    Promise.all([
      fetch(`${API_URL}/api/me`, { headers }).then(res => res.ok ? res.json() : null),
      fetch(`${API_URL}/api/test-results/${userId}`, { headers }).then(res => res.ok ? res.json() : [])
    ])
      .then(([meData, resultsData]) => {
        if (meData && typeof meData.canRetakeTest === 'boolean') {
          setCanRetakeTest(meData.canRetakeTest);
        }
        if (Array.isArray(resultsData)) {
          setResults(resultsData);
          if (resultsData.length > 0) {
            setExpandedResultId(resultsData[0]._id);
          }
        }
      })
      .catch(err => console.error('Dashboard fetch error:', err))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const hasTested = results.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex justify-between items-center">
          <span className="text-xl font-bold bg-gradient-to-r from-purple-700 to-blue-500 bg-clip-text text-transparent">
            Diamondcollar
          </span>
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-gray-600 bg-slate-100 px-3 py-1.5 rounded-full">{userName}</span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 transition p-2 bg-red-50 rounded-full">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        {loading ? (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center text-gray-500">
            Уншиж байна...
          </div>
        ) : !hasTested ? (
          /* STATE 1: Never taken the test */
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-gray-100 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Тавтай морилно уу, {userName}</h2>
            <p className="text-gray-600 mb-8">
              Та одоогоор үнэлгээний тест өгөөгүй байна. Доорх товчийг дарж тестээ эхлүүлнэ үү.
            </p>
            <button
              onClick={() => navigate('/test')}
              className="bg-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition"
            >
              Тест эхлүүлэх
            </button>
          </div>
        ) : !canRetakeTest ? (
          /* STATE 2: Tested & no retake permission */
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-green-100 text-center">
            <div className="bg-green-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-500" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Тест амжилттай илгээгдлээ!</h2>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              Таны үнэлгээний дүн системд хадгалагдаж, удирдлага руу илгээгдлээ. 
              Удирдлага тань таны үр дүнг хэвлэж авсны дараа тантай ганцаарчилсан уулзалт хийж, үр дүнгээ танилцуулах болно.
            </p>
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-bold">
              <Clock size={16} /> Уулзалт хүлээгдэж байна
            </div>
          </div>
        ) : (
          /* STATE 3: Tested & Admin granted retake permission */
          <>
            <div className="bg-white p-10 rounded-3xl shadow-sm border border-purple-100 text-center">
              <div className="bg-purple-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
                <RotateCcw size={40} className="text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Дахин тест өгөх эрх нээгдлээ!</h2>
              <p className="text-gray-600 mb-7 leading-relaxed">
                Админ танд дахин үнэлгээний тест өгөх эрх олгосон байна. Та өмнөх үр дүнгээ доороос харж, шинээр тестээ эхлүүлэх боломжтой.
              </p>
              <button
                onClick={() => navigate('/test')}
                className="inline-flex items-center gap-2 bg-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition"
              >
                <RotateCcw size={18} /> Дахин тест эхлүүлэх
              </button>
            </div>

            {/* Previous Test Results */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-slate-50">
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                  <BarChart3 size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Өмнөх тестийн үр дүн</h3>
                  <p className="text-xs text-gray-500">Нийт {results.length} удаа өгсөн</p>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {results.map((result, index) => {
                  const isExpanded = expandedResultId === result._id;
                  const attemptNumber = results.length - index;

                  return (
                    <div key={result._id} className="p-6">
                      <button
                        onClick={() => setExpandedResultId(isExpanded ? null : result._id)}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-4">
                          <span className="bg-purple-50 text-purple-700 font-bold text-sm px-3 py-1.5 rounded-lg">
                            #{attemptNumber}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Calendar size={14} />
                              <span>{new Date(result.date).toLocaleDateString('mn-MN')}</span>
                            </div>
                            <p className="font-bold text-gray-900 mt-0.5">
                              Дундаж оноо: <span className="text-purple-600">{result.overallScore}%</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-gray-400">
                          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                      </button>

                      {isExpanded && Array.isArray(result.overallData) && (
                        <div className="mt-5 pt-5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {result.overallData.map((item, i) => (
                            <div key={i} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                              <div className="flex justify-between text-sm font-medium text-gray-700 mb-1.5">
                                <span>{item.subject}</span>
                                <span className="font-bold text-gray-900">{item.A}</span>
                              </div>
                              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-gradient-to-r from-purple-600 to-blue-500 h-2 rounded-full"
                                  style={{ width: `${Math.min(100, item.A)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
