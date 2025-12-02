import React from 'react';
import { Task } from '../types';
import { Trash2, CheckCircle, Circle, User } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  isAdmin: boolean;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, isAdmin, onToggle, onRemove }) => {
  return (
    <div className={`relative border-l-4 rounded-lg shadow-sm p-4 mb-3 transition-all duration-300 bg-white ${task.isCompleted ? 'border-green-500 opacity-75' : 'border-brand-500'}`}>
      <div className="flex items-start gap-3">
        {/* Checkbox Area */}
        <button 
          onClick={() => onToggle(task.id)}
          className={`mt-1 flex-shrink-0 transition-colors ${task.isCompleted ? 'text-green-600' : 'text-gray-300 hover:text-brand-500'}`}
        >
          {task.isCompleted ? <CheckCircle size={28} weight="fill" /> : <Circle size={28} />}
        </button>

        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className={`font-bold text-gray-900 ${task.isCompleted ? 'line-through text-gray-500' : ''}`}>
              {task.title}
            </h3>
            {isAdmin && (
              <button 
                onClick={() => onRemove(task.id)}
                className="text-gray-400 hover:text-red-500 p-1"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2 mt-1 mb-1">
             <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-600 border border-gray-200">
               {task.sector}
             </span>
             {task.description && (
               <p className="text-xs text-gray-600 w-full mt-1">{task.description}</p>
             )}
          </div>

          {task.isCompleted && (
            <div className="text-[10px] text-green-700 flex items-center gap-1 mt-2 bg-green-50 p-1 rounded w-fit">
              <User size={10} />
              <span>Feito por: <strong>{task.completedBy || 'Desconhecido'}</strong> em {new Date(task.completedAt!).toLocaleDateString('pt-BR')} às {new Date(task.completedAt!).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};