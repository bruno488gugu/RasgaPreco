import React, { useState } from 'react';
import { Product, ProductStatus } from '../types';
import { Trash2, AlertTriangle, Calendar, Package, Share2, Sparkles } from 'lucide-react';
import { generatePromoText } from '../services/geminiService';

interface ProductCardProps {
  product: Product;
  status: ProductStatus;
  daysRemaining: number;
  isAdmin: boolean;
  onRemove: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  status, 
  daysRemaining, 
  isAdmin, 
  onRemove 
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [promoText, setPromoText] = useState<string | null>(null);

  const getStatusStyles = () => {
    switch (status) {
      case ProductStatus.EXPIRED:
        return 'bg-purple-100 border-purple-500 text-purple-900';
      case ProductStatus.CRITICAL:
        return 'bg-red-100 border-red-500 text-red-900 critical-alert';
      case ProductStatus.WARNING:
        return 'bg-yellow-100 border-yellow-500 text-yellow-900';
      case ProductStatus.SAFE:
        return 'bg-green-100 border-green-500 text-green-900';
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case ProductStatus.EXPIRED: return 'VENCIDO';
      case ProductStatus.CRITICAL: return 'CRÍTICO';
      case ProductStatus.WARNING: return 'ATENÇÃO';
      case ProductStatus.SAFE: return 'EM DIA';
    }
  };

  const handleGeneratePromo = async () => {
    setIsGenerating(true);
    const text = await generatePromoText(product, daysRemaining);
    setPromoText(text);
    setIsGenerating(false);
  };

  const handleCopyPromo = () => {
    if (promoText) {
      navigator.clipboard.writeText(promoText);
      alert('Texto copiado para a área de transferência!');
    }
  };

  return (
    <div className={`relative border-l-8 rounded-lg shadow-md p-4 mb-4 transition-all duration-300 ${getStatusStyles()}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2 py-1 rounded bg-white bg-opacity-50 border border-current uppercase tracking-wider">
              {getStatusLabel()}
            </span>
            {status === ProductStatus.CRITICAL && <AlertTriangle size={16} className="animate-bounce" />}
          </div>
          
          <h3 className="text-xl font-bold mb-2 uppercase">{product.name}</h3>
          
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <div className="flex items-center gap-1">
              <Package size={14} />
              <span>{product.quantity} {product.unitType}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>Vence: {new Date(product.expiryDate).toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="col-span-2 text-xs opacity-75 mt-1">
               Chegou: {new Date(product.arrivalDate).toLocaleDateString('pt-BR')}
            </div>
             <div className="col-span-2 font-semibold mt-1">
              {daysRemaining < 0 
                ? `Venceu há ${Math.abs(daysRemaining)} dias` 
                : daysRemaining === 0 
                  ? "Vence HOJE!" 
                  : `Faltam ${daysRemaining} dias`}
            </div>
          </div>
        </div>

        {isAdmin && (
          <button 
            onClick={() => {
              if (window.confirm('Tem certeza que deseja remover este produto?')) {
                onRemove(product.id);
              }
            }}
            className="p-2 text-red-600 hover:bg-red-200 rounded-full transition-colors"
            title="Remover Produto"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {/* AI Promo Section */}
      {(status === ProductStatus.CRITICAL || status === ProductStatus.WARNING || status === ProductStatus.EXPIRED) && (
        <div className="mt-4 pt-3 border-t border-current border-opacity-20">
          {!promoText ? (
            <button 
              onClick={handleGeneratePromo}
              disabled={isGenerating}
              className="flex items-center justify-center gap-2 w-full py-2 bg-white bg-opacity-60 hover:bg-opacity-80 rounded text-sm font-semibold transition-all"
            >
              <Sparkles size={16} className={isGenerating ? "animate-spin" : ""} />
              {isGenerating ? "Criando Promoção..." : "Criar Anúncio com IA"}
            </button>
          ) : (
            <div className="bg-white bg-opacity-70 p-3 rounded text-sm whitespace-pre-wrap">
              <p className="mb-2 italic">"{promoText}"</p>
              <div className="flex gap-2">
                <button 
                  onClick={handleCopyPromo}
                  className="flex-1 flex items-center justify-center gap-1 py-1 bg-brand-600 text-white rounded hover:bg-brand-700"
                >
                  <Share2 size={14} /> Copiar Texto
                </button>
                <button 
                  onClick={() => setPromoText(null)}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};