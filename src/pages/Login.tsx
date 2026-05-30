import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type Mode = 'login' | 'register';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setError('Por favor, preencha e-mail e senha.');
      return;
    }

    if (mode === 'register' && !fullName) {
      setError('Por favor, informe seu nome completo.');
      return;
    }

    setLoading(true);

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        setError('E-mail ou senha inválidos. Verifique suas credenciais.');
        setLoading(false);
      } else {
        navigate('/dashboard');
      }
    } else {
      const { error } = await signUp(email, password, fullName);
      if (error) {
        setError(error);
        setLoading(false);
      } else {
        setSuccessMsg('Conta criada! Verifique seu e-mail para confirmar o cadastro, depois faça login.');
        setMode('login');
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-[-80px] left-[-80px] h-72 w-72 rounded-full bg-white/10" />
        <div className="absolute bottom-[-60px] right-[-60px] h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute top-1/2 right-[-40px] h-32 w-32 rounded-full bg-white/5" />

        <div className="relative z-10 text-center max-w-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm shadow-xl mx-auto mb-6">
            <Wallet size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">FinançasPro</h1>
          <p className="text-white/80 text-lg leading-relaxed">
            Controle suas finanças pessoais de forma simples, visual e eficiente.
          </p>

          {/* Features */}
          <div className="mt-10 space-y-4 text-left">
            {[
              { icon: '📊', text: 'Dashboard completo com gráficos' },
              { icon: '💰', text: 'Controle de entradas e saídas' },
              { icon: '🔒', text: 'Dados seguros e privados' },
              { icon: '📱', text: 'Funciona em qualquer dispositivo' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <span className="text-white/90 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600">
              <Wallet size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-800">
              Finanças<span className="text-violet-500">Pro</span>
            </span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-1">
              {mode === 'login' ? 'Bem-vindo de volta!' : 'Criar conta'}
            </h2>
            <p className="text-slate-500 text-sm mb-6">
              {mode === 'login'
                ? 'Entre com suas credenciais para continuar.'
                : 'Preencha os dados abaixo para começar.'}
            </p>

            {/* Mode toggle */}
            <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
              <button
                onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                  mode === 'login' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Entrar
              </button>
              <button
                onClick={() => { setMode('register'); setError(null); setSuccessMsg(null); }}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                  mode === 'register' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full name (register only) */}
              {mode === 'register' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome completo</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              )}

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm text-slate-800 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Error / Success messages */}
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
                  {successMsg}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:from-violet-600 hover:to-indigo-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Entrar' : 'Criar conta'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Demo credentials note */}
            <div className="mt-6 rounded-xl bg-violet-50 border border-violet-100 px-4 py-3">
              <p className="text-xs text-violet-700 font-medium mb-1">💡 Configuração necessária</p>
              <p className="text-xs text-violet-600">
                Configure suas credenciais Supabase no arquivo <code className="font-mono bg-violet-100 px-1 rounded">.env</code> para usar o app. Veja o README para o SQL de criação das tabelas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
