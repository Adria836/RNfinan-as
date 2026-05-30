import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Transaction, TransactionType, TransactionFormData } from '../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TransactionFormData) => Promise<{ error: string | null }>;
  type: TransactionType;
  editingTransaction?: Transaction | null;
}

export default function TransactionModal({ isOpen, onClose, onSubmit, type, editingTransaction }: TransactionModalProps) {
  const [form, setForm] = useState<TransactionFormData>({ name: '', category: '', value: '', description: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const isIncome = type === 'income';

  useEffect(() => {
    if (editingTransaction) {
      setForm({
        name: editingTransaction.name,
        category: editingTransaction.category,
        value: editingTransaction.value,
        description: editingTransaction.description || '',
      });
    } else {
      setForm({ name: '', category: '', value: '', description: '' });
    }
    setError(null);
  }, [editingTransaction, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.value) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await onSubmit(form);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
    } else {
      onClose();
    }
  };

  const accentColor = isIncome ? 'emerald' : 'rose';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className={`flex items-center justify-between rounded-t-2xl px-6 py-4 ${isIncome ? 'bg-emerald-500' : 'bg-rose-500'}`}>
          <h2 className="text-lg font-semibold text-white">
            {editingTransaction
              ? `Editar ${isIncome ? 'Entrada' : 'Saída'}`
              : `Nova ${isIncome ? 'Entrada' : 'Saída'}`}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1 text-white/80 hover:bg-white/20 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nome <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder={isIncome ? 'Ex: Salário de Junho' : 'Ex: Conta de Luz'}
              className={`w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition-all focus:border-${accentColor}-400 focus:ring-2 focus:ring-${accentColor}-100`}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Categoria <span className="text-rose-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className={`w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition-all focus:border-${accentColor}-400 focus:ring-2 focus:ring-${accentColor}-100 bg-white`}
            >
              <option value="">Selecione uma categoria</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Value */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Valor (R$) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.value}
              onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
              placeholder="0,00"
              className={`w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition-all focus:border-${accentColor}-400 focus:ring-2 focus:ring-${accentColor}-100`}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Descrição <span className="text-slate-400 font-normal">(opcional)</span>
            </label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Adicione uma observação..."
              rows={3}
              className={`w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none transition-all focus:border-${accentColor}-400 focus:ring-2 focus:ring-${accentColor}-100 resize-none`}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-600">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-all disabled:opacity-60 ${
                isIncome ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'
              }`}
            >
              {submitting ? 'Salvando...' : editingTransaction ? 'Atualizar' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
