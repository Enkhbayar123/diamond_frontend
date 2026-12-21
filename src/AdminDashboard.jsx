import React, { useState, useEffect } from 'react';
import { UserPlus, LogOut, Shield, MessageSquare, Trash2, Users, Building2, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  // --- STATES ---
  // Company Form
  const [companyData, setCompanyData] = useState({ name: '', affiliations: '', positions: '' });
  const [companyMessage, setCompanyMessage] = useState('');
  const [companies, setCompanies] = useState([]);

  // User Form
  const [formData, setFormData] = useState({ 
    name: '', email: '', password: '', role: 'student', 
    supervisorId: '', companyId: '', affiliation: '', position: '' 
  });
  const [createMessage, setCreateMessage] = useState('');
  
  // Data Lists & Toggles
  const [users, setUsers] = useState([]);
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [showUsers, setShowUsers] = useState(false);
  const [showMessages, setShowMessages] = useState(false);

  // Derived State for dynamic dropdowns
  const selectedCompany = companies.find(c => c._id === formData.companyId);

  // --- INITIAL LOAD ---
  useEffect(() => {
    const role = localStorage.getItem('userRole');
    const token = localStorage.getItem('token');
    if (role !== 'admin' || !token) return navigate('/login');
    
    fetchSupervisors();
    fetchCompanies();
  }, [navigate]);

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  });

  // --- API CALLS ---
  const fetchCompanies = async () => {
    try {
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/companies', { headers: getAuthHeaders() });
      if (res.ok) setCompanies(await res.json());
    } catch (err) { console.error('Failed to load companies'); }
  };

  const fetchSupervisors = async () => {
    try {
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/supervisors-list', { headers: getAuthHeaders() });
      if (res.ok) setSupervisorsList(await res.json());
    } catch (err) { console.error('Failed to load supervisors'); }
  };

  const fetchUsers = async () => {
    if (users.length > 0 && showUsers) { setShowUsers(false); return; }
    try {
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/users', { headers: getAuthHeaders() });
      if (res.ok) { setUsers(await res.json()); setShowUsers(true); }
    } catch (err) { alert('Сервертэй холбогдож чадсангүй'); }
  };

  const fetchInquiries = async () => {
    if (inquiries.length > 0 && showMessages) { setShowMessages(false); return; }
    try {
      const res = await fetch('https://diamond-api-w9bx.onrender.com/api/inquiries', { headers: getAuthHeaders() });
      if (res.ok) { setInquiries(await res.json()); setShowMessages(true); }
    } catch (err) { alert('Сервертэй холбогдож чадсангүй'); }
  };

  // --- ACTIONS ---
  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCompanyMessage('');

    // Convert comma-separated strings into arrays
    const payload = {
      name: companyData.name,
      affiliations: companyData.affiliations.split(',').map(s => s.trim()).filter(Boolean),
      positions: companyData.positions.split(',').map(s => s.trim()).filter(Boolean)
    };

    try {
      const response = await fetch('https://diamond-api-w9bx.onrender.com/api/companies', {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok) {
        setCompanyMessage('Амжилттай! Компани бүртгэгдлээ.');
        setCompanyData({ name: '', affiliations: '', positions: '' });
        fetchCompanies();
        setTimeout(() => setCompanyMessage(''), 3000);
      } else {
        setCompanyMessage('Алдаа: ' + data.message);
      }
    } catch (error) { setCompanyMessage('Серверийн алдаа гарлаа.'); }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateMessage('');
    try {
      const response = await fetch('https://diamond-api-w9bx.onrender.com/api/register', {
        method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        setCreateMessage('Амжилттай! Шинэ хэрэглэгч үүслээ.');
        setFormData({ name: '', email: '', password: '', role: 'student', supervisorId: '', companyId: '', affiliation: '', position: '' });
        fetchSupervisors(); 
        if (showUsers) fetchUsers(); 
        setTimeout(() => setCreateMessage(''), 3000);
      } else {
        setCreateMessage('Алдаа: ' + (data.message || data.error));
      }
    } catch (error) { setCreateMessage('Серверийн алдаа гарлаа.'); }
  };

  const handleToggleRetake = async (userId, currentStatus) => {
    const newStatus = !currentStatus;
    try {
      const res = await fetch(`https://diamond-api-w9bx.onrender.com/api/users/${userId}/retake-permission`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ canRetakeTest: newStatus })
      });
      const data = await res.json();
      if (res.ok) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, canRetakeTest: newStatus } : u));
      } else {
        alert(data.message || 'Эрх өөрчлөхөд алдаа гарлаа');
      }
    } catch (err) {
      alert('Сервертэй холбогдож чадсангүй');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Та энэ хэрэглэгчийг устгахдаа итгэлтэй байна уу?')) return;
    try {
      const res = await fetch(`https://diamond-api-w9bx.onrender.com/api/users/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      if (res.ok) setUsers(users.filter(user => user._id !== id));
    } catch (err) { alert('Сервертэй холбогдож чадсангүй'); }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-20">
      <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 font-bold text-xl"><Shield size={20} className="text-purple-400" /><span>Админ Панель</span></div>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="flex items-center gap-2 hover:text-red-400"><LogOut size={18} /> <span className="hidden sm:inline">Гарах</span></button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-6 space-y-8">
        
        {/* --- SECTION 1: CREATE COMPANY --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-white">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Building2 size={24} /></div>
            <h2 className="text-xl font-bold text-gray-800">1. Компани Бүртгэх</h2>
          </div>
          <div className="p-6">
            {companyMessage && (<div className={`p-4 rounded-lg mb-6 font-medium ${companyMessage.includes('Алдаа') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{companyMessage}</div>)}
            <form onSubmit={handleCreateCompany} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="col-span-1 md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Компанийн Нэр</label>
                <input type="text" required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500" value={companyData.name} onChange={(e) => setCompanyData({...companyData, name: e.target.value})} placeholder="Жишээ: Diamond Collar ХХК" />
              </div>
              <div className="col-span-1 md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Хэлтэс / Салбар (Таслалаар тусгаарлах)</label>
                <textarea rows="2" className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" value={companyData.affiliations} onChange={(e) => setCompanyData({...companyData, affiliations: e.target.value})} placeholder="Хүний нөөц, Мэдээллийн технологи, Борлуулалт..."></textarea>
              </div>
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Албан тушаалууд (Таслалаар тусгаарлах)</label>
                <textarea rows="2" className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm" value={companyData.positions} onChange={(e) => setCompanyData({...companyData, positions: e.target.value})} placeholder="Менежер, Ахлах хөгжүүлэгч, Нягтлан бодогч..."></textarea>
              </div>
              <div className="col-span-1 md:col-span-3">
                <button type="submit" className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700 shadow-md">Компани нэмэх</button>
              </div>
            </form>
          </div>
        </div>

        {/* --- SECTION 2: CREATE USER --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gradient-to-r from-purple-50 to-white">
            <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><UserPlus size={24} /></div>
            <h2 className="text-xl font-bold text-gray-800">2. Хэрэглэгч Бүртгэх</h2>
          </div>
          
          <div className="p-6">
            {createMessage && (<div className={`p-4 rounded-lg mb-6 font-medium ${createMessage.includes('Алдаа') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{createMessage}</div>)}
            
            <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Бүтэн нэр</label>
                <input type="text" required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Имэйл хаяг</label>
                <input type="email" required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Нууц үг</label>
                <input type="text" required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Эрх (Role)</label>
                <select className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500 font-medium" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                  <option value="student">Сурагч / Ажилтан</option>
                  <option value="supervisor">Ахлах / Удирдагч</option>
                  <option value="admin">Админ</option>
                </select>
              </div>

              {/* Company Organization Info */}
              <div className="col-span-2 bg-slate-50 p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                <h3 className="col-span-1 md:col-span-3 text-sm font-bold text-gray-800 uppercase tracking-wider mb-2 border-b pb-2">Байгууллагын Мэдээлэл</h3>
                
                <div className="col-span-1 md:col-span-3">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Компани сонгох</label>
                  <select className="w-full p-3 border rounded-lg bg-white" value={formData.companyId} onChange={(e) => setFormData({...formData, companyId: e.target.value, affiliation: '', position: ''})}>
                    <option value="">-- Компанигүй --</option>
                    {companies.map(c => (<option key={c._id} value={c._id}>{c.name}</option>))}
                  </select>
                </div>

                {selectedCompany && (
                  <>
                    <div className="col-span-1 md:col-span-1">
                      <label className="block text-sm font-bold text-gray-700 mb-1">Хэлтэс / Салбар</label>
                      <select className="w-full p-3 border rounded-lg bg-white" value={formData.affiliation} onChange={(e) => setFormData({...formData, affiliation: e.target.value})}>
                        <option value="">-- Сонгох --</option>
                        {selectedCompany.affiliations.map((aff, i) => (<option key={i} value={aff}>{aff}</option>))}
                      </select>
                    </div>
                    <div className="col-span-1 md:col-span-1">
                      <label className="block text-sm font-bold text-gray-700 mb-1">Албан тушаал</label>
                      <select className="w-full p-3 border rounded-lg bg-white" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})}>
                        <option value="">-- Сонгох --</option>
                        {selectedCompany.positions.map((pos, i) => (<option key={i} value={pos}>{pos}</option>))}
                      </select>
                    </div>
                    {formData.role === 'student' && (
                      <div className="col-span-1 md:col-span-1">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Шууд Удирдагч</label>
                        <select className="w-full p-3 border rounded-lg bg-white border-purple-300" value={formData.supervisorId} onChange={(e) => setFormData({...formData, supervisorId: e.target.value})}>
                          <option value="">-- Удирдагчгүй --</option>
                          {supervisorsList.map(sup => (<option key={sup._id} value={sup._id}>{sup.name}</option>))}
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>

              <button type="submit" className="col-span-2 bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 shadow-lg mt-2">Бүртгэх</button>
            </form>
          </div>
        </div>

        {/* --- SECTION 3: USERS LIST --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg text-green-600"><Users size={24} /></div>
              <h2 className="text-xl font-bold text-gray-800">Бүртгэлтэй Хэрэглэгчид</h2>
            </div>
            <button onClick={fetchUsers} className="text-green-600 hover:bg-green-50 px-4 py-2 rounded-lg font-medium transition">{showUsers ? 'Нуух' : 'Жагсаалт харах'}</button>
          </div>
          
          {showUsers && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-gray-900 font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-4">Нэр</th>
                    <th className="p-4">Эрх</th>
                    <th className="p-4">Компани</th>
                    <th className="p-4">Албан тушаал</th>
                    <th className="p-4">Удирдагч</th>
                    <th className="p-4 text-center">Тестийн эрх</th>
                    <th className="p-4 text-center">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.length === 0 ? (
                    <tr><td colSpan="7" className="p-4 text-center text-gray-400">Хэрэглэгч олдсонгүй</td></tr>
                  ) : users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50 transition">
                      <td className="p-4 font-bold text-gray-900">
                        {user.name} <br/><span className="text-xs text-gray-400 font-normal">{user.email}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-red-100 text-red-700' : user.role === 'supervisor' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{user.role}</span>
                      </td>
                      <td className="p-4 font-medium text-gray-800">{user.companyId ? user.companyId.name : '-'}</td>
                      <td className="p-4">
                        {user.position || '-'} <br/><span className="text-xs text-gray-400">{user.affiliation}</span>
                      </td>
                      <td className="p-4 text-gray-500 italic">{user.supervisorId ? user.supervisorId.name : '-'}</td>
                      <td className="p-4 text-center">
                        {user.role === 'student' ? (
                          <button
                            onClick={() => handleToggleRetake(user._id, user.canRetakeTest)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              user.canRetakeTest
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            }`}
                          >
                            <RotateCcw size={13} />
                            {user.canRetakeTest ? 'Нээлттэй (Хаах)' : 'Дахин өгөх эрх олгох'}
                          </button>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <button onClick={() => handleDeleteUser(user._id)} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* --- SECTION 4: INQUIRIES --- */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-slate-100 p-2 rounded-lg text-slate-600"><MessageSquare size={24} /></div>
              <h2 className="text-xl font-bold text-gray-800">Ирсэн Зурвасууд</h2>
            </div>
            <button onClick={fetchInquiries} className="text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-lg font-medium transition">{showMessages ? 'Нуух' : 'Зурвас харах'}</button>
          </div>
          {showMessages && (
            <div className="p-6 space-y-4 bg-slate-50 max-h-[400px] overflow-y-auto">
              {inquiries.length === 0 ? (<p className="text-center text-gray-400">Зурвас ирээгүй байна.</p>) : inquiries.map((msg, i) => (
                <div key={i} className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900">{msg.name} <span className="text-gray-400 font-normal text-sm ml-1">({msg.email})</span></h3>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{new Date(msg.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
