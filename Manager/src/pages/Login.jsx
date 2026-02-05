import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Card';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (email === 'abc@gmail.com' && password === '1234') {
        // Placeholder auth: accept any input and set a flag
        localStorage.setItem('auth', '1');
        navigate('/');
      }
      else {
        alert('Invalid credentials. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full">
      <div className="absolute inset-0 bg-sky-900/40" />

      <div className="relative z-10 grid min-h-screen place-items-center px-4">
        <div className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-2xl border border-sky-200 shadow-xl p-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-sky-800 mb-2">Arogya Drishti</h1>
            <p className="text-sm text-sky-700/70">Sign in to manage villages and health data</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white shadow-sm"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:border-sky-500 bg-white shadow-sm"
                placeholder="••••••••"
              />
            </div>

            <div className="flex justify-center pt-2">
              <Button className="w-full max-w-xs py-3 text-base font-semibold" variant="primary">
                {loading ? 'Signing in…' : 'Sign In'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Cover bottom-right Spline watermark with official label */}
      <div className="fixed bottom-4 right-4 z-40">
        <div className="min-w-[280px] min-h-[46px] px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold shadow-lg flex items-center justify-center">
          Ministry of North-East Government
        </div>
      </div>
    </div>
  );
};

export default Login;


