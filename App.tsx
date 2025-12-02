import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Product, AppSettings, UserSession, ProductStatus, UnitType, Task, TaskSector, UserCredentials } from './types';
import { 
  fetchProducts, addProductToDB, removeProductFromDB,
  fetchTasks, addTaskToDB, updateTaskInDB, removeTaskFromDB,
  fetchUsers, addUserToDB, removeUserFromDB,
  getSettings, saveSettings 
} from './services/storageService';
import { ProductCard } from './components/ProductCard';
import { AddProductModal } from './components/AddProductModal';
import { AddTaskModal } from './components/AddTaskModal';
import { TaskCard } from './components/TaskCard';
import { UserManagementModal } from './components/UserManagementModal';
import { 
  LogOut, 
  Plus, 
  Settings as SettingsIcon, 
  Search, 
  Filter, 
  Volume2, 
  Download,
  ShoppingCart,
  Lock,
  Mail,
  RotateCcw,
  ClipboardList,
  LayoutList,
  CheckSquare,
  Users,
  Loader2
} from 'lucide-react';

type ViewMode = 'products' | 'tasks';

const App: React.FC = () => {
  // State
  const [session, setSession] = useState<UserSession>({ isLoggedIn: false, isAdmin: false });
  const [currentView, setCurrentView] = useState<ViewMode>('products');
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoadingLogin, setIsLoadingLogin] = useState(false);
  
  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserCredentials[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ warningDays: 10, criticalDays: 5 });
  const [isLoadingData, setIsLoadingData] = useState(false);
  
  // UI State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<ProductStatus | 'all'>('all');
  const [filterTaskSector, setFilterTaskSector] = useState<TaskSector | 'all'>('all');
  const [showCompletedTasks, setShowCompletedTasks] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [audioAllowed, setAudioAllowed] = useState(false);
  
  // Ref for list scrolling
  const listRef = useRef<HTMLDivElement>(null);

  // Load Initial Settings (Local)
  useEffect(() => {
    setSettings(getSettings());
  }, []);

  // Load Remote Data (Supabase)
  const loadData = async () => {
    setIsLoadingData(true);
    const [pData, tData, uData] = await Promise.all([
      fetchProducts(),
      fetchTasks(),
      fetchUsers()
    ]);
    setProducts(pData);
    setTasks(tData);
    setUsers(uData);
    setIsLoadingData(false);
  };

  useEffect(() => {
    if (session.isLoggedIn) {
      loadData();
    }
  }, [session.isLoggedIn]);

  // Search Interaction Logic
  useEffect(() => {
    if (searchTerm.trim()) {
      setFilterStatus('all');
      setFilterTaskSector('all');
    }
  }, [searchTerm]);

  // Audio Logic
  const playAlertSound = () => {
    if (!audioAllowed) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  const handleInteraction = () => {
    setAudioAllowed(true);
  };

  // Helper: Calculate Status
  const getProductInfo = (product: Product) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(product.expiryDate);
    expiry.setHours(0, 0, 0, 0);
    
    const diffTime = expiry.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let status = ProductStatus.SAFE;
    if (daysRemaining < 0) status = ProductStatus.EXPIRED;
    else if (daysRemaining <= settings.criticalDays) status = ProductStatus.CRITICAL;
    else if (daysRemaining <= settings.warningDays) status = ProductStatus.WARNING;

    return { daysRemaining, status };
  };

  // Check for critical alerts
  useEffect(() => {
    if (!session.isLoggedIn || isLoadingData) return;
    
    const hasCritical = products.some(p => {
      const { status } = getProductInfo(p);
      return status === ProductStatus.CRITICAL;
    });

    if (hasCritical) {
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      playAlertSound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, session.isLoggedIn, settings, isLoadingData]);

  // --- ACTIONS ---

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    handleInteraction();
    setIsLoadingLogin(true);
    setLoginError('');
    
    // Fetch users first to check credentials
    const currentUsers = await fetchUsers();
    
    // If no users exist in DB yet, allow default admin
    if (currentUsers.length === 0) {
      if (loginEmail === 'admin@rasgapreco.com' && loginPassword === 'admin') {
        setSession({ 
          isLoggedIn: true, 
          isAdmin: true,
          name: 'Administrador Padrão',
          email: 'admin@rasgapreco.com'
        });
        // Create the default user in DB for next time
        await addUserToDB({
          name: 'Administrador',
          email: 'admin@rasgapreco.com',
          password: 'admin',
          isAdmin: true
        });
        setIsLoadingLogin(false);
        return;
      }
    }
    
    const user = currentUsers.find(u => 
      u.email.toLowerCase() === loginEmail.toLowerCase().trim() && 
      u.password === loginPassword
    );

    setIsLoadingLogin(false);

    if (user) {
      setSession({ 
        isLoggedIn: true, 
        isAdmin: user.isAdmin,
        name: user.name,
        email: user.email
      });
      setLoginEmail('');
      setLoginPassword('');
    } else {
      setLoginError("E-mail ou senha inválidos. Verifique ou contate o administrador.");
    }
  };

  const handleAddProduct = async (newProduct: Omit<Product, 'id'>) => {
    const savedProduct = await addProductToDB(newProduct);
    if (savedProduct) {
      setProducts(prev => [...prev, savedProduct]);
    } else {
      alert("Erro ao salvar produto no banco de dados.");
    }
  };

  const handleRemoveProduct = async (id: string) => {
    const success = await removeProductFromDB(id);
    if (success) {
      setProducts(prev => prev.filter(p => p.id !== id));
    } else {
      alert("Erro ao remover produto.");
    }
  };

  const handleAddTask = async (newTask: Omit<Task, 'id' | 'isCompleted' | 'createdAt'>) => {
    const savedTask = await addTaskToDB(newTask);
    if (savedTask) {
      setTasks(prev => [savedTask, ...prev]);
    } else {
      alert("Erro ao criar tarefa.");
    }
  };

  const handleToggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const updatedTask = {
      ...task,
      isCompleted: !task.isCompleted,
      completedAt: !task.isCompleted ? new Date().toISOString() : undefined,
      completedBy: !task.isCompleted ? session.name : undefined
    };

    // Optimistic Update
    setTasks(prev => prev.map(t => t.id === id ? updatedTask : t));

    const success = await updateTaskInDB(updatedTask);
    if (!success) {
      // Revert if failed
      setTasks(prev => prev.map(t => t.id === id ? task : t));
      alert("Erro ao atualizar tarefa.");
    }
  };

  const handleRemoveTask = async (id: string) => {
    const success = await removeTaskFromDB(id);
    if (success) {
      setTasks(prev => prev.filter(t => t.id !== id));
    } else {
      alert("Erro ao excluir tarefa.");
    }
  };

  const handleUpdateSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    setShowSettings(false);
  };

  // User Management Actions
  const handleAddUser = async (newUser: Omit<UserCredentials, 'id'>) => {
    const savedUser = await addUserToDB(newUser);
    if (savedUser) {
      setUsers(prev => [...prev, savedUser]);
    } else {
      alert("Erro ao cadastrar usuário.");
    }
  };

  const handleRemoveUser = async (id: string) => {
    const success = await removeUserFromDB(id);
    if (success) {
      setUsers(prev => prev.filter(u => u.id !== id));
    } else {
      alert("Erro ao remover usuário.");
    }
  };

  const handleShareList = () => {
    if (currentView === 'products') {
      const listText = filteredProducts.map(p => {
        const { status, daysRemaining } = getProductInfo(p);
        return `[${status.toUpperCase()}] ${p.name} - ${p.quantity}${p.unitType} - Vence: ${new Date(p.expiryDate).toLocaleDateString('pt-BR')} (${daysRemaining} dias)`;
      }).join('\n');
      const header = `*RA$GA PREÇO - RELATÓRIO DE ESTOQUE*\nGerado em: ${new Date().toLocaleString('pt-BR')}\n\n`;
      shareText(header + listText);
    } else {
       const listText = filteredTasks.map(t => {
        return `[${t.isCompleted ? 'FEITO' : 'PENDENTE'}] ${t.title} (${t.sector})`;
      }).join('\n');
      const header = `*RA$GA PREÇO - LISTA DE TAREFAS*\nGerado em: ${new Date().toLocaleString('pt-BR')}\n\n`;
      shareText(header + listText);
    }
  };

  const shareText = (text: string) => {
    if (navigator.share) {
      navigator.share({ title: 'Relatório Rasga Preço', text: text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert('Relatório copiado para a área de transferência!');
    }
  };

  const toggleFilter = (status: ProductStatus) => {
    if (listRef.current) listRef.current.scrollTop = 0;
    if (filterStatus === status) setFilterStatus('all');
    else setFilterStatus(status);
  };

  // --- DERIVED STATE ---

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const { status } = getProductInfo(p);
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterStatus === 'all' || status === filterStatus;
      return matchesSearch && matchesFilter;
    }).sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  }, [products, searchTerm, filterStatus, settings]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSector = filterTaskSector === 'all' || t.sector === filterTaskSector;
      const matchesCompletion = showCompletedTasks ? true : !t.isCompleted;
      return matchesSearch && matchesSector && matchesCompletion;
    }).sort((a, b) => {
      // Sort: Pending first, then by creation date
      if (a.isCompleted === b.isCompleted) {
         return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return a.isCompleted ? 1 : -1;
    });
  }, [tasks, searchTerm, filterTaskSector, showCompletedTasks]);

  const productCounts = useMemo(() => {
    const c = { safe: 0, warning: 0, critical: 0, expired: 0, total: products.length };
    products.forEach(p => {
      const { status } = getProductInfo(p);
      if (status === ProductStatus.SAFE) c.safe++;
      if (status === ProductStatus.WARNING) c.warning++;
      if (status === ProductStatus.CRITICAL) c.critical++;
      if (status === ProductStatus.EXPIRED) c.expired++;
    });
    return c;
  }, [products, settings]);

  const taskCounts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, progress };
  }, [tasks]);

  // LOGIN SCREEN
  if (!session.isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" onClick={handleInteraction}>
        <div className="bg-brand-600 p-8 rounded-2xl shadow-2xl w-full max-w-md text-center border-4 border-white/20">
          <div className="w-24 h-24 bg-green-600 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 transform -rotate-3 border-4 border-white/10">
             <ShoppingCart size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-black mb-2 tracking-tighter">
            <span className="text-green-900">RA$GA</span> <span className="text-white">PREÇO</span>
          </h1>
          <p className="text-orange-100 mb-8 font-medium">Gestão Inteligente de Validade</p>
          
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="relative">
              <label className="block text-xs font-bold text-orange-50 mb-1 ml-1">E-MAIL</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full pl-10 pr-4 py-3 border border-transparent bg-white rounded-lg focus:ring-4 focus:ring-green-500/50 outline-none text-gray-900 placeholder-gray-400"
                  required
                />
              </div>
            </div>

            <div className="relative">
              <label className="block text-xs font-bold text-orange-50 mb-1 ml-1">SENHA</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 border border-transparent bg-white rounded-lg focus:ring-4 focus:ring-green-500/50 outline-none text-gray-900 placeholder-gray-400"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="bg-red-500 text-white p-2 rounded text-xs text-center font-bold">
                {loginError}
              </div>
            )}

            <button disabled={isLoadingLogin} type="submit" className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition shadow-lg shadow-green-900/20 mt-4 border border-green-500 disabled:opacity-50 flex justify-center">
              {isLoadingLogin ? <Loader2 className="animate-spin" /> : "ENTRAR"}
            </button>
            
          </form>
        </div>
      </div>
    );
  }

  // MAIN APP
  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto bg-gray-50 shadow-xl overflow-hidden relative">
      
      {/* --- HEADER --- */}
      <header className="p-4 shadow-lg sticky top-0 z-30 transition-colors bg-gradient-to-r from-brand-600 to-brand-500">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-green-600 text-white p-1.5 rounded-lg shadow-sm">
              {currentView === 'products' ? <ShoppingCart size={24} /> : <ClipboardList size={24} />}
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight leading-none drop-shadow-sm">
                <span className="text-green-900">RA$GA</span> <span className="text-white">PREÇO</span>
              </h1>
              <span className="text-[10px] opacity-90 text-white font-medium uppercase tracking-wide">
                {currentView === 'products' ? 'Controle de Validade' : 'Gestão de Tarefas'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <div className="hidden sm:block text-right mr-2 text-white">
                <p className="text-xs font-bold">{session.name}</p>
                <p className="text-[10px] uppercase opacity-70 bg-black/20 px-1.5 rounded inline-block">
                  {session.isAdmin ? 'Administração' : 'Funcionário'}
                </p>
             </div>
             {currentView === 'products' && (
               <button onClick={() => setAudioAllowed(!audioAllowed)} className={`p-2 rounded-full ${audioAllowed ? 'bg-white text-brand-600' : 'bg-brand-700 text-gray-300'}`}>
                  <Volume2 size={20} />
               </button>
             )}
            {session.isAdmin && (
              <>
                <button onClick={() => setIsUserModalOpen(true)} className="p-2 text-white hover:bg-white/20 rounded-full transition" title="Gerenciar Equipe">
                  <Users size={20} />
                </button>
                <button onClick={() => setShowSettings(true)} className="p-2 text-white hover:bg-white/20 rounded-full transition" title="Configurações">
                  <SettingsIcon size={20} />
                </button>
              </>
            )}
            <button onClick={() => setSession({ isLoggedIn: false, isAdmin: false })} className="p-2 text-white hover:bg-white/20 rounded-full transition" title="Sair">
              <LogOut size={20} />
            </button>
          </div>
        </div>

        {/* --- DYNAMIC HEADER STATS --- */}
        {currentView === 'products' ? (
          <div className="grid grid-cols-4 gap-2 text-center text-xs sm:text-sm font-medium mt-4">
              <button onClick={() => toggleFilter(ProductStatus.SAFE)} className={`rounded p-2 border transition-all shadow-sm ${filterStatus === ProductStatus.SAFE ? 'ring-2 ring-white scale-105 shadow-md z-10' : 'opacity-90 hover:opacity-100'} bg-green-600 text-white border-green-700`}>
                <span className="block text-xl font-bold">{productCounts.safe}</span> 
                <span className="text-[10px] sm:text-xs uppercase font-bold">EM DIA</span>
              </button>
              <button onClick={() => toggleFilter(ProductStatus.WARNING)} className={`rounded p-2 border transition-all shadow-sm ${filterStatus === ProductStatus.WARNING ? 'ring-2 ring-white scale-105 shadow-md z-10' : 'opacity-90 hover:opacity-100'} bg-yellow-500 text-white border-yellow-600 text-shadow`}>
                <span className="block text-xl font-bold">{productCounts.warning}</span> 
                <span className="text-[10px] sm:text-xs uppercase font-bold">ATENÇÃO</span>
              </button>
              <button onClick={() => toggleFilter(ProductStatus.CRITICAL)} className={`rounded p-2 border transition-all shadow-sm ${filterStatus === ProductStatus.CRITICAL ? 'ring-2 ring-white scale-105 shadow-md z-10' : 'opacity-90 hover:opacity-100'} bg-red-600 text-white border-red-700 animate-pulse`}>
                <span className="block text-xl font-bold">{productCounts.critical}</span> 
                <span className="text-[10px] sm:text-xs uppercase font-bold">CRÍTICO</span>
              </button>
              <button onClick={() => toggleFilter(ProductStatus.EXPIRED)} className={`rounded p-2 border transition-all shadow-sm ${filterStatus === ProductStatus.EXPIRED ? 'ring-2 ring-white scale-105 shadow-md z-10' : 'opacity-90 hover:opacity-100'} bg-purple-600 text-white border-purple-700`}>
                <span className="block text-xl font-bold">{productCounts.expired}</span> 
                <span className="text-[10px] sm:text-xs uppercase font-bold">VENCIDO</span>
              </button>
          </div>
        ) : (
          <div className="mt-4 bg-black/20 rounded-lg p-3 text-white border border-white/10">
            <div className="flex justify-between items-end mb-1">
              <span className="text-xs font-bold uppercase opacity-80">Progresso do Dia</span>
              <span className="text-lg font-bold">{taskCounts.progress}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2.5">
              <div className="bg-green-400 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${taskCounts.progress}%` }}></div>
            </div>
            <div className="flex justify-between mt-1 text-[10px] opacity-70">
              <span>{taskCounts.completed} Concluídas</span>
              <span>{taskCounts.pending} Pendentes</span>
            </div>
          </div>
        )}
      </header>

      {/* --- TOOLBAR --- */}
      <div className="p-4 bg-white shadow-sm z-20">
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder={currentView === 'products' ? "Buscar produto..." : "Buscar tarefa..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 text-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 placeholder-gray-500"
            />
          </div>
          {currentView === 'products' ? (
            <button onClick={() => setIsAddModalOpen(true)} className="bg-brand-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-brand-700 flex items-center gap-2 shadow-lg shadow-brand-500/30">
              <Plus size={20} /> <span className="hidden sm:inline">Novo</span>
            </button>
          ) : session.isAdmin && (
            <button onClick={() => setIsAddTaskModalOpen(true)} className="bg-brand-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-brand-700 flex items-center gap-2 shadow-lg shadow-brand-500/30">
              <Plus size={20} /> <span className="hidden sm:inline">Tarefa</span>
            </button>
          )}
        </div>

        {/* --- FILTERS --- */}
        {currentView === 'products' ? (
          filterStatus !== 'all' && (
            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-200 mb-2">
               <div className="flex items-center gap-2 text-sm text-gray-600">
                 <Filter size={16} />
                 <span>Filtrando por: <strong>{
                   filterStatus === ProductStatus.SAFE ? 'Em Dia' :
                   filterStatus === ProductStatus.WARNING ? 'Atenção' :
                   filterStatus === ProductStatus.CRITICAL ? 'Crítico' : 'Vencidos'
                 }</strong></span>
               </div>
               <button onClick={() => setFilterStatus('all')} className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded flex items-center gap-1">
                 <RotateCcw size={12} /> Limpar
               </button>
            </div>
          )
        ) : (
          <div className="overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            <div className="flex gap-2">
              <button onClick={() => setFilterTaskSector('all')} className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold border ${filterTaskSector === 'all' ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-300'}`}>Todos</button>
              {['Frente de Loja', 'Estoque', 'Açougue', 'Padaria', 'Hortifruti', 'Limpeza'].map(sector => (
                <button key={sector} onClick={() => setFilterTaskSector(sector as TaskSector)} className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold border ${filterTaskSector === sector ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-300'}`}>{sector}</button>
              ))}
            </div>
             <div className="mt-3 flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-gray-600">
                  <input type="checkbox" checked={showCompletedTasks} onChange={(e) => setShowCompletedTasks(e.target.checked)} className="rounded text-brand-600 focus:ring-brand-500" />
                  Mostrar Histórico de Concluídas
                </label>
             </div>
          </div>
        )}
        
        <div className="flex justify-end mt-2">
           <button onClick={handleShareList} className="text-brand-600 text-sm flex items-center gap-1 font-semibold hover:underline">
             <Download size={14} /> Exportar Lista
           </button>
        </div>
      </div>

      {/* --- MAIN CONTENT LIST --- */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 pb-24 space-y-4 bg-gray-50">
        {isLoadingData ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Loader2 size={40} className="animate-spin mb-4 text-brand-500" />
            <p>Carregando dados...</p>
          </div>
        ) : (
          <>
            {currentView === 'products' ? (
              filteredProducts.length === 0 ? (
                <div className="text-center text-gray-400 py-10">
                  <p className="text-lg">Nenhum produto encontrado.</p>
                  {filterStatus !== 'all' && (
                    <button onClick={() => setFilterStatus('all')} className="mt-2 text-brand-600 font-bold hover:underline">
                      Ver todos os produtos
                    </button>
                  )}
                </div>
              ) : (
                filteredProducts.map(product => {
                  const { daysRemaining, status } = getProductInfo(product);
                  return (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      status={status}
                      daysRemaining={daysRemaining}
                      isAdmin={session.isAdmin}
                      onRemove={handleRemoveProduct}
                    />
                  );
                })
              )
            ) : (
              filteredTasks.length === 0 ? (
                <div className="text-center text-gray-400 py-10">
                  <CheckSquare size={48} className="mx-auto mb-2 opacity-20" />
                  <p className="text-lg">Nenhuma tarefa encontrada.</p>
                  <p className="text-xs">Selecione outro setor ou verifique os filtros.</p>
                </div>
              ) : (
                filteredTasks.map(task => (
                  <TaskCard 
                    key={task.id}
                    task={task}
                    isAdmin={session.isAdmin}
                    onToggle={handleToggleTask}
                    onRemove={handleRemoveTask}
                  />
                ))
              )
            )}
          </>
        )}
      </div>

      {/* --- BOTTOM NAVIGATION BAR --- */}
      <div className="bg-white border-t border-gray-200 p-2 flex justify-around items-center shadow-lg pb-safe">
        <button 
          onClick={() => setCurrentView('products')}
          className={`flex flex-col items-center p-2 rounded-lg flex-1 transition-colors ${currentView === 'products' ? 'text-brand-600 bg-brand-50' : 'text-gray-400 hover:bg-gray-50'}`}
        >
          <LayoutList size={24} strokeWidth={currentView === 'products' ? 3 : 2} />
          <span className="text-[10px] font-bold mt-1">VALIDADE</span>
        </button>
        
        <div className="w-px h-8 bg-gray-200"></div>

        <button 
          onClick={() => setCurrentView('tasks')}
          className={`flex flex-col items-center p-2 rounded-lg flex-1 transition-colors ${currentView === 'tasks' ? 'text-brand-600 bg-brand-50' : 'text-gray-400 hover:bg-gray-50'}`}
        >
          <ClipboardList size={24} strokeWidth={currentView === 'tasks' ? 3 : 2} />
          <span className="text-[10px] font-bold mt-1">TAREFAS</span>
        </button>
      </div>

      {/* --- MODALS --- */}
      <AddProductModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddProduct} 
      />
      
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        onAdd={handleAddTask}
      />
      
      <UserManagementModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        users={users}
        onAddUser={handleAddUser}
        onRemoveUser={handleRemoveUser}
        currentUserEmail={session.email}
      />

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
            <div className="bg-gray-800 text-white p-4 font-bold flex justify-between items-center">
              <div className="flex items-center gap-2">
                <SettingsIcon size={20}/>
                <span>Configurações</span>
              </div>
              <button onClick={() => setShowSettings(false)} className="hover:text-gray-300">FECHAR</button>
            </div>
            <form onSubmit={handleUpdateSettings} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dias para Alerta Amarelo</label>
                <div className="flex items-center gap-2">
                   <span className="w-8 h-8 rounded-full bg-yellow-100 border border-yellow-500 flex items-center justify-center text-yellow-700 text-xs font-bold">!</span>
                   <input 
                    type="number" 
                    value={settings.warningDays}
                    onChange={(e) => setSettings({...settings, warningDays: parseInt(e.target.value)})}
                    className="flex-1 border p-2 rounded focus:ring-2 focus:ring-brand-500 bg-white outline-none text-gray-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dias para Alerta Vermelho</label>
                <div className="flex items-center gap-2">
                   <span className="w-8 h-8 rounded-full bg-red-100 border border-red-500 flex items-center justify-center text-red-700 text-xs font-bold">!!!</span>
                   <input 
                    type="number" 
                    value={settings.criticalDays}
                    onChange={(e) => setSettings({...settings, criticalDays: parseInt(e.target.value)})}
                    className="flex-1 border p-2 rounded focus:ring-2 focus:ring-brand-500 bg-white outline-none text-gray-900"
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-brand-600 text-white py-3 rounded-lg font-bold hover:bg-brand-700 transition">
                Salvar Configurações
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;