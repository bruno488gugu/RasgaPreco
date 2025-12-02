import React, { useState } from 'react';
import { UserCredentials } from '../types';
import { X, Save, UserPlus, Trash2, Shield, User } from 'lucide-react';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserCredentials[];
  onAddUser: (user: Omit<UserCredentials, 'id'>) => void;
  onRemoveUser: (id: string) => void;
  currentUserEmail?: string;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ 
  isOpen, 
  onClose, 
  users, 
  onAddUser, 
  onRemoveUser,
  currentUserEmail
}) => {
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  // Default to false (Funcionario) as usually Admin creates employees
  const [newIsAdmin, setNewIsAdmin] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.some(u => u.email === newEmail)) {
      alert('Já existe um usuário com este e-mail.');
      return;
    }
    onAddUser({
      name: newName,
      email: newEmail,
      password: newPassword,
      isAdmin: newIsAdmin
    });
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewIsAdmin(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]">
        <div className="bg-brand-600 p-4 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-2">
            <UserPlus size={24} />
            <h2 className="text-lg font-bold">Gerenciar Equipe</h2>
          </div>
          <button onClick={onClose} className="hover:bg-brand-700 p-1 rounded-full">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {/* Add User Form */}
          <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
            <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <UserPlus size={16} /> Cadastrar Novo Acesso
            </h3>
            
            <div className="space-y-3">
              <div>
                <input 
                  type="text" 
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full p-2 border border-gray-300 bg-white rounded focus:ring-2 focus:ring-brand-500 text-gray-900 text-sm"
                  placeholder="Nome do Funcionário"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input 
                  type="email" 
                  required
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  className="w-full p-2 border border-gray-300 bg-white rounded focus:ring-2 focus:ring-brand-500 text-gray-900 text-sm"
                  placeholder="E-mail de Acesso"
                />
                <input 
                  type="text" 
                  required
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full p-2 border border-gray-300 bg-white rounded focus:ring-2 focus:ring-brand-500 text-gray-900 text-sm"
                  placeholder="Senha Temporária"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={newIsAdmin} 
                    onChange={e => setNewIsAdmin(e.target.checked)}
                    className="rounded text-brand-600 focus:ring-brand-500"
                  />
                  Dar acesso de <strong>Administrador</strong>?
                </label>
              </div>

              <button 
                type="submit" 
                className="w-full bg-brand-600 text-white font-bold py-2 rounded hover:bg-brand-700 transition flex items-center justify-center gap-2 text-sm"
              >
                <Save size={16} />
                Cadastrar Usuário
              </button>
            </div>
          </form>

          {/* User List */}
          <h3 className="font-bold text-gray-700 mb-3">Usuários Cadastrados</h3>
          <div className="space-y-2">
            {users.map(user => (
              <div key={user.id} className="flex justify-between items-center bg-white p-3 rounded border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${user.isAdmin ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-600'}`}>
                    {user.isAdmin ? <Shield size={20} /> : <User size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                
                {user.email !== currentUserEmail && user.email !== 'admin@rasgapreco.com' && (
                  <button 
                    onClick={() => {
                      if(window.confirm(`Remover acesso de ${user.name}?`)) {
                        onRemoveUser(user.id);
                      }
                    }}
                    className="p-2 text-red-500 hover:bg-red-50 rounded transition"
                    title="Remover Acesso"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                {user.email === currentUserEmail && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Você</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};