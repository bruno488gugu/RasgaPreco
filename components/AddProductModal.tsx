import React, { useState } from 'react';
import { Product, UnitType } from '../types';
import { X, Save } from 'lucide-react';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (product: Omit<Product, 'id'>) => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [arrivalDate, setArrivalDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitType, setUnitType] = useState<UnitType>(UnitType.UNIT);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      name,
      arrivalDate,
      expiryDate,
      quantity,
      unitType,
    });
    // Reset form
    setName('');
    setExpiryDate('');
    setQuantity(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="bg-brand-600 p-4 flex justify-between items-center text-white">
          <h2 className="text-lg font-bold">Novo Produto</h2>
          <button onClick={onClose} className="hover:bg-brand-700 p-1 rounded-full">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none text-gray-900 placeholder-gray-500"
              placeholder="Ex: Leite Integral"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chegada</label>
              <input 
                type="date" 
                required
                value={arrivalDate}
                onChange={e => setArrivalDate(e.target.value)}
                className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vencimento</label>
              <input 
                type="date" 
                required
                value={expiryDate}
                onChange={e => setExpiryDate(e.target.value)}
                className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 text-gray-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
              <input 
                type="number" 
                required
                min="1"
                value={quantity}
                onChange={e => setQuantity(parseInt(e.target.value))}
                className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidade</label>
              <select 
                value={unitType}
                onChange={e => setUnitType(e.target.value as UnitType)}
                className="w-full p-3 border border-gray-300 bg-white rounded-lg focus:ring-2 focus:ring-brand-500 text-gray-900"
              >
                {Object.values(UnitType).map(u => (
                  <option key={u} value={u} className="text-gray-900 bg-white">{u}</option>
                ))}
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-brand-600 text-white font-bold py-3 rounded-lg hover:bg-brand-700 transition flex items-center justify-center gap-2"
          >
            <Save size={20} />
            Salvar Produto
          </button>
        </form>
      </div>
    </div>
  );
};