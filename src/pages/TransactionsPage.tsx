import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, ChevronUp, ChevronDown } from 'lucide-react';
import type { Transaction, TransactionType } from '../types';
import { useTransactions } from '../hooks/useTransactions';
import TransactionModal from '../components/TransactionModal';
import type { TransactionFormData } from '../types';

interface TransactionsPageProps {
  type: TransactionType;
}

type SortField = 'name' | 'category' | 'value' | 'created_at';
type SortDir = 'asc' | 'desc';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function TransactionsPage({ type }: TransactionsPageProps) {
  const isIncome = type === 'income';
  const { transactions, loading, error, addTransaction, updateTransaction, deleteTransaction } = useTransactions(type);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedCategory, setSelectedCategory] = useState('');

  const accentColor = isIncome ? 'emerald' : 'rose';
  const pageTitle = isIncome ? 'Entradas' : 'Saídas';
  const pageSubtitle = isIncome ? 'Gerencie suas receitas' : 'Gerencie suas despesas';

  // Unique categories for filter
  const uniqueCategories = [...new Set(transactions.map(t => t.category))].sort();

  // Filter & sort
  const filtered = transactions
    .filter(t => {
      const matchSearch =
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = !selectedCategory || t.category === selectedCategory;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
      else if (sortField === 'value') cmp = a.value - b.value;
      else cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const total = filtered.reduce((sum, t) => sum + t.value, 0);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp size={14} className="text-slate-300" />;
    return sortDir === 'asc' ? <ChevronUp size={14} className="text-violet-500" /> : <ChevronDown size={14} className="text-violet-500" />;
  };

  const handleOpenAdd = () => { setEditingTransaction(null); setModalOpen(true); };
  const handleOpenEdit = (t: Transaction) => { setEditingTransaction(t); setModalOpen(true); };
  const handleCloseModal = () => { setModalOpen(false); setEditingTransaction(null); };

  const handleSubmit = async (data: TransactionFormData) => {
    if (editingTransaction) {
      return updateTransaction(editingTransaction.id, data);
    }
    return addTransaction(data);
  };

  const handleDelete = async (id: string) => {
    await deleteTransaction(id);
    setDeleteConfirm(null);
  };

  const headerColors: Record<string, string> = {
    emerald: 'from-emerald-500 to-teal-600',
    rose: 'from-rose-500 to-pink-600',
  };

  const badgeColors: Record<string, string> = {
    emerald: 'bg-emerald-100 text-emerald-700',
    rose: 'bg-rose-100 text-rose-700',
  };

  const btnColors: Record<string, string> = {
    emerald: 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200',
    rose: 'bg-rose-500 hover:bg-rose-600 shadow-rose-200',
  };

  const valueColors: Record<string, string> = {
    emerald: 'text-emerald-600 font-semibold',
    rose: 'text-rose-500 font-semibold',
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className={`rounded-2xl bg-gradient-to-r ${headerColors[accentColor]} p-6 text-white shadow-lg`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{pageTitle}</h1>
            <p className="text-white/80 text-sm mt-0.5">{pageSubtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 backdrop-blur-sm px-4 py-2 text-center">
              <p className="text-xs text-white/70">Total ({filtered.length} registros)</p>
              <p className="text-lg font-bold">{formatCurrency(total)}</p>
            </div>
            <button
              onClick={handleOpenAdd}
              className={`flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold shadow-lg transition-all hover:scale-105 ${
                isIncome ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              <Plus size={16} />
              {isIncome ? 'Adicionar Receita' : 'Adicionar Gasto'}
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pesquisar por nome ou categoria..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-4 py-2.5 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-all"
            />
          </div>
          {uniqueCategories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 bg-white transition-all"
            >
              <option value="">Todas as categorias</option>
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="h-8 w-8 rounded-full border-4 border-violet-200 border-t-violet-500 animate-spin" />
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-500">
            <p className="font-medium">Erro ao carregar dados</p>
            <p className="text-sm text-slate-400 mt-1">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-2">
            <div className="text-4xl">{isIncome ? '💰' : '💸'}</div>
            <p className="text-sm font-medium">Nenhum registro encontrado.</p>
            <button
              onClick={handleOpenAdd}
              className={`mt-2 flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white ${btnColors[accentColor]} shadow-lg transition-all`}
            >
              <Plus size={14} />
              {isIncome ? 'Adicionar primeira receita' : 'Adicionar primeiro gasto'}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {[
                    { field: 'name' as SortField, label: 'Nome' },
                    { field: 'category' as SortField, label: 'Categoria' },
                    { field: 'value' as SortField, label: 'Valor' },
                    { field: 'created_at' as SortField, label: 'Data' },
                  ].map(({ field, label }) => (
                    <th
                      key={field}
                      className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 select-none"
                      onClick={() => handleSort(field)}
                    >
                      <div className="flex items-center gap-1">
                        {label}
                        <SortIcon field={field} />
                      </div>
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Descrição</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(transaction => (
                  <tr key={transaction.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-800">{transaction.name}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeColors[accentColor]}`}>
                        {transaction.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm ${valueColors[accentColor]}`}>
                        {isIncome ? '+' : '-'} {formatCurrency(transaction.value)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">{formatDate(transaction.created_at)}</td>
                    <td className="px-5 py-4 text-sm text-slate-500 max-w-[180px]">
                      <p className="truncate">{transaction.description || <span className="italic text-slate-300">—</span>}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEdit(transaction)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-500 hover:bg-violet-100 transition-colors"
                          title="Editar"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(transaction.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-400 hover:bg-rose-100 transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              {/* Footer totals */}
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50">
                  <td colSpan={2} className="px-5 py-3 text-sm font-semibold text-slate-600">
                    Total ({filtered.length} registros)
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-sm font-bold ${valueColors[accentColor]}`}>{formatCurrency(total)}</span>
                  </td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        type={type}
        editingTransaction={editingTransaction}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 mb-4">
              <Trash2 size={22} className="text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Confirmar exclusão</h3>
            <p className="text-sm text-slate-500 mb-6">
              Tem certeza que deseja excluir este registro? Essa ação não pode ser desfeita.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-600 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
