import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Transaction, TransactionType, TransactionFormData } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function useTransactions(type: TransactionType) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', type)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  }, [user, type]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const addTransaction = async (formData: TransactionFormData): Promise<{ error: string | null }> => {
    if (!user) return { error: 'Não autenticado' };
    try {
      const { error } = await supabase.from('transactions').insert({
        user_id: user.id,
        type,
        name: formData.name,
        category: formData.category,
        value: Number(formData.value),
        description: formData.description || null,
      });
      if (error) throw error;
      await fetchTransactions();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao adicionar' };
    }
  };

  const updateTransaction = async (id: string, formData: TransactionFormData): Promise<{ error: string | null }> => {
    try {
      const { error } = await supabase
        .from('transactions')
        .update({
          name: formData.name,
          category: formData.category,
          value: Number(formData.value),
          description: formData.description || null,
        })
        .eq('id', id);
      if (error) throw error;
      await fetchTransactions();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao atualizar' };
    }
  };

  const deleteTransaction = async (id: string): Promise<{ error: string | null }> => {
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) throw error;
      await fetchTransactions();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Erro ao deletar' };
    }
  };

  return { transactions, loading, error, addTransaction, updateTransaction, deleteTransaction, refetch: fetchTransactions };
}

export function useAllTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setTransactions(data || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const incomes = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalIncome = incomes.reduce((sum, t) => sum + t.value, 0);
  const totalExpense = expenses.reduce((sum, t) => sum + t.value, 0);
  const balance = totalIncome - totalExpense;

  const incomeByCategory = incomes.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.value;
    return acc;
  }, {} as Record<string, number>);

  const expenseByCategory = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.value;
    return acc;
  }, {} as Record<string, number>);

  return { transactions, loading, totalIncome, totalExpense, balance, incomeByCategory, expenseByCategory, refetch: fetchAll };
}
