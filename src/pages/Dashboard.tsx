import { useAuth } from '../contexts/AuthContext';
import { useAllTransactions } from '../hooks/useTransactions';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const INCOME_COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5', '#059669', '#047857', '#065f46', '#ecfdf5', '#6ee7b7'];
const EXPENSE_COLORS = ['#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#e11d48', '#be123c', '#9f1239', '#881337', '#ff6384', '#ff8fa3'];

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: 'emerald' | 'rose' | 'violet';
  subtitle?: string;
}) {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50',
      icon: 'bg-emerald-500',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
      arrow: <ArrowUpRight size={16} className="text-emerald-500" />,
    },
    rose: {
      bg: 'bg-rose-50',
      icon: 'bg-rose-500',
      text: 'text-rose-600',
      border: 'border-rose-100',
      arrow: <ArrowDownRight size={16} className="text-rose-500" />,
    },
    violet: {
      bg: 'bg-violet-50',
      icon: 'bg-violet-500',
      text: 'text-violet-600',
      border: 'border-violet-100',
      arrow: null,
    },
  };
  const c = colorMap[color];

  return (
    <div className={`rounded-2xl border ${c.border} ${c.bg} p-6 flex items-center gap-5`}>
      <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${c.icon} shadow-lg`}>
        <Icon size={26} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-500 mb-0.5">{label}</p>
        <p className={`text-2xl font-bold ${c.text} truncate`}>{formatCurrency(value)}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {c.arrow && <div className="shrink-0">{c.arrow}</div>}
    </div>
  );
}

interface CategoryEntry {
  name: string;
  value: number;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-lg text-sm">
        <p className="font-semibold text-slate-700">{payload[0].name}</p>
        <p className="text-slate-600">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const { totalIncome, totalExpense, balance, incomeByCategory, expenseByCategory, loading } = useAllTransactions();

  const firstName = (user?.user_metadata?.full_name || user?.email || 'Usuário').split(' ')[0];

  const incomeData: CategoryEntry[] = Object.entries(incomeByCategory).map(([name, value]) => ({ name, value }));
  const expenseData: CategoryEntry[] = Object.entries(expenseByCategory).map(([name, value]) => ({ name, value }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-violet-200 border-t-violet-500 animate-spin" />
          <p className="text-slate-500 text-sm">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Olá, <span className="text-violet-600">{firstName}</span> 👋
        </h1>
        <p className="text-slate-500 mt-1">Aqui está um resumo das suas finanças.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Total de Entradas" value={totalIncome} icon={TrendingUp} color="emerald" subtitle="Receitas acumuladas" />
        <StatCard label="Total de Saídas" value={totalExpense} icon={TrendingDown} color="rose" subtitle="Despesas acumuladas" />
        <StatCard
          label="Saldo Atual"
          value={balance}
          icon={Wallet}
          color="violet"
          subtitle={balance >= 0 ? 'Saldo positivo ✓' : 'Saldo negativo ⚠️'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Income by category */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100">
              <TrendingUp size={18} className="text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Entradas por Categoria</h2>
              <p className="text-xs text-slate-400">Distribuição das receitas</p>
            </div>
          </div>
          {incomeData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <TrendingUp size={40} className="mb-2 opacity-30" />
              <p className="text-sm">Nenhuma entrada registrada ainda.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={incomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={105}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {incomeData.map((_, index) => (
                    <Cell key={`cell-income-${index}`} fill={INCOME_COLORS[index % INCOME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Expense by category */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100">
              <TrendingDown size={18} className="text-rose-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Saídas por Categoria</h2>
              <p className="text-xs text-slate-400">Distribuição das despesas</p>
            </div>
          </div>
          {expenseData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
              <TrendingDown size={40} className="mb-2 opacity-30" />
              <p className="text-sm">Nenhuma saída registrada ainda.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={expenseData} margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {expenseData.map((_, index) => (
                    <Cell key={`cell-expense-${index}`} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Balance Summary bar */}
      {(totalIncome > 0 || totalExpense > 0) && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-800 mb-4">Proporção Entradas vs Saídas</h2>
          <div className="space-y-3">
            {/* Income bar */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-emerald-600 font-medium">Entradas</span>
                <span className="text-slate-500">{formatCurrency(totalIncome)}</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-700"
                  style={{ width: `${totalIncome + totalExpense > 0 ? (totalIncome / (totalIncome + totalExpense)) * 100 : 0}%` }}
                />
              </div>
            </div>
            {/* Expense bar */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-rose-500 font-medium">Saídas</span>
                <span className="text-slate-500">{formatCurrency(totalExpense)}</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-700"
                  style={{ width: `${totalIncome + totalExpense > 0 ? (totalExpense / (totalIncome + totalExpense)) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
