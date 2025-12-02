import React, { useState } from 'react';
import { Task, TaskSector } from '../types';
import { X, Save, ClipboardList } from 'lucide-react';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: Omit<Task, 'id' | 'isCompleted' | 'createdAt'>) => void;
}

const SECTORS: TaskSector[] = ['Geral', 'Frente de Loja', 'Estoque', 'Açougue', 'Padaria', 'Hortifruti', 'Limpeza'];

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sector, setSector] = useState<TaskSector>('Geral');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      title,
      description,
      sector,
    });
    // Reset form
    setTitle('');
    setDescription('');
    setSector('Geral');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="bg-brand-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <ClipboardList size={24} />
            <h2 className="text-lg font-bold">Nova Tarefa</h2>
          </div>
          <button onClick={onClose} className="hover:bg-brand-700 p-1 rounded-full">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Título da Tarefa</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-gray-900 placeholder-gray-500"
              placeholder="Ex: Limpar balcão de frios"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Setor</label>
            <select 
              value={sector}
              onChange={e => setSector(e.target.value as TaskSector)}
              className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 text-gray-900"
            >
              {SECTORS.map(s => (
                <option key={s} value={s} className="text-gray-900 bg-white">{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descrição (Opcional)</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-gray-900 placeholder-gray-500 h-24 resize-none"
              placeholder="Detalhes adicionais..."
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-brand-600 text-white font-bold py-3 rounded-lg hover:bg-brand-700 transition flex items-center justify-center gap-2"
          >
            <Save size={20} />
            Criar Tarefa
          </button>
        </form>
      </div>
    </div>
  );
};