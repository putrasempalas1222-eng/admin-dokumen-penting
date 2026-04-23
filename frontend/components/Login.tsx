
import React, { useState } from 'react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin123' && password === 'password123') {
      onLogin();
    } else {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-6 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl p-10 text-center transform transition-all animate-slide-up border border-white/20">
        <div className="bg-gradient-to-br from-brand-500 to-brand-700 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-brand-500/30">
          <i className="fas fa-shield-halved text-white text-3xl"></i>
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">Admin Portal</h2>
        <p className="text-slate-500 mb-8 font-medium">Silakan masuk untuk mengelola dokumen.</p>
        
        <form onSubmit={handleLogin} className="space-y-5 text-left">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <i className="fas fa-user text-slate-400"></i>
            </div>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username" 
              className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent font-medium transition-all"
            />
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <i className="fas fa-lock text-slate-400"></i>
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password" 
              className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent font-medium transition-all"
            />
          </div>
          
          {error && (
            <div className="text-red-500 text-sm font-semibold text-center animate-fade-in">
              <i className="fas fa-exclamation-circle mr-1"></i> Username atau Password salah!
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all mt-2"
          >
            Masuk Sistem
          </button>
        </form>
      </div>
    </div>
  );
};
