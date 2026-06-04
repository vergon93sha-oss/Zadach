import React, { useState, useEffect, useRef } from 'react';
import { Plus, Video, LayoutList, Archive, Check, ChevronDown, Download, Upload } from 'lucide-react';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [activeTab, setActiveTab] = useState('active');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedVideo, setExpandedVideo] = useState(null);
  const [subtaskInputs, setSubtaskInputs] = useState({});
  const fileInputRef = useRef(null);

  // Загрузка при старте
  useEffect(() => {
    const saved = localStorage.getItem('taskmaster-phoenix-data');
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  // Автосохранение при каждом изменении tasks
  useEffect(() => {
    localStorage.setItem('taskmaster-phoenix-data', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (title, parentId = null) => {
    if (!title?.trim()) return;
    const newTask = {
      id: Date.now(),
      displayId: `T-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      status: 'in-progress',
      link: '',
      date: new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      parentId: parentId
    };
    setTasks([...tasks, newTask]);
    if (parentId) setSubtaskInputs({ ...subtaskInputs, [parentId]: '' });
    else setInputValue('');
  };

  const updateTask = (id, updates) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  // Экспорт
  const exportData = () => {
    const dataStr = JSON.stringify(tasks);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'taskmaster-data.json';
    a.click();
  };

  // Импорт
  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setTasks(JSON.parse(event.target.result));
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen p-6 font-sans text-white" style={{ background: "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2574&auto=format&fit=crop') center/cover" }}>
      <main className="max-w-4xl mx-auto backdrop-blur-xl bg-black/30 p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">TaskMaster</h1>
          <div className="flex gap-2">
            <button onClick={exportData} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition"><Download size={18} /></button>
            <button onClick={() => fileInputRef.current?.click()} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition"><Upload size={18} /></button>
            <input type="file" ref={fileInputRef} onChange={importData} className="hidden" />
          </div>
        </div>
        
        <div className="flex gap-4 mb-8 items-center">
          <div className="flex gap-2">
            <button onClick={() => setActiveTab('active')} className={`px-5 py-1.5 rounded-full text-sm font-medium transition ${activeTab === 'active' ? 'bg-white text-black' : 'bg-white/10 hover:bg-white/20'}`}>Активные</button>
            <button onClick={() => setActiveTab('all')} className={`px-5 py-1.5 rounded-full text-sm font-medium transition ${activeTab === 'all' ? 'bg-white text-black' : 'bg-white/10 hover:bg-white/20'}`}>Все</button>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-white/10 rounded-full px-4 py-1.5 text-sm appearance-none cursor-pointer hover:bg-white/20 border-none outline-none">
            <option value="all">Все статусы</option>
            <option value="in-progress">В работе</option>
            <option value="done">Выполнено</option>
          </select>
        </div>

        <div className="flex gap-2 mb-8">
          <input value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Добавить задачу..." className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-white/30" />
          <button onClick={() => addTask(inputValue)} className="px-6 py-3 bg-orange-600 rounded-xl font-bold hover:bg-orange-500 transition">Добавить</button>
        </div>

        <div className="space-y-3">
          {tasks
            .filter(t => (activeTab === 'active' ? t.status !== 'done' : true))
            .filter(t => (statusFilter !== 'all' ? t.status === statusFilter : true))
            .map(task => {
              const parent = tasks.find(p => p.id === task.parentId);
              return (
                <div key={task.id} className="bg-black/30 border border-white/10 rounded-2xl p-4 transition hover:bg-black/40 flex flex-col gap-2">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex flex-col text-[10px] text-stone-400 w-16 font-mono leading-tight">
                      <span>{task.displayId}</span>
                      <span>{task.date}</span>
                    </div>
                    
                    <div className="flex-1 flex flex-col">
                      <input value={task.title} onChange={(e) => updateTask(task.id, { title: e.target.value })} className="bg-transparent w-full outline-none font-medium" />
                      {task.parentId && <div className="text-[10px] text-orange-200/70 italic">↳ {parent?.title || 'Подзадача'}</div>}
                    </div>

                    <select value={task.status} onChange={(e) => updateTask(task.id, { status: e.target.value })} className="text-[10px] uppercase font-bold px-3 py-1 rounded-full border border-white/10 bg-black/50 cursor-pointer">
                      <option value="in-progress">В работе</option>
                      <option value="done">Выполнено</option>
                    </select>

                    <input className="bg-black/50 rounded-lg px-3 py-1.5 text-xs w-32 outline-none border border-white/5" placeholder="Ссылка..." value={task.link} onChange={(e) => updateTask(task.id, { link: e.target.value })} />
                    
                    <button onClick={() => setExpandedVideo(expandedVideo === task.id ? null : task.id)} className={`p-2 rounded-lg ${expandedVideo === task.id ? 'bg-orange-600' : 'bg-white/10 hover:bg-white/20'}`}>
                      <Video size={16} />
                    </button>
                    
                    <div className="flex items-center bg-black/50 rounded-lg p-0.5 border border-white/5 w-24">
                      <input className="bg-transparent w-full text-xs px-2 outline-none" placeholder="+" value={subtaskInputs[task.id] || ''} onChange={(e) => setSubtaskInputs({...subtaskInputs, [task.id]: e.target.value})} />
                      <button onClick={() => addTask(subtaskInputs[task.id], task.id)} className="p-1 hover:bg-white/10 rounded-md"><Plus size={14} /></button>
                    </div>
                  </div>
                  
                  {expandedVideo === task.id && (
                    <div className="pt-2">
                      <iframe src={task.link.includes('drive.google.com') ? task.link.replace('/view', '/preview') : task.link} className="w-full h-64 mt-2 rounded-xl border border-white/10" allow="autoplay" />
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </main>
    </div>
  );
};
export default App;
