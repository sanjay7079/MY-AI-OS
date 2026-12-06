import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Mail, User } from 'lucide-react';

export default function Auth() {
  const { loginUser, registerUser } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    let result;
    if (isRegister) {
      result = await registerUser(email, '', fullName);
    } else {
      result = await loginUser(email, '');
    }
    if (!result?.success) {
      setError(result?.error || 'Authentication failed. Please verify credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4 relative overflow-hidden">
      {/* Background radial gold glow lights */}
      <div className="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] rounded-full bg-gold/5 blur-[120px] animate-pulse-glow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] rounded-full bg-gold/3 blur-[120px] animate-pulse-glow" style={{ animationDelay: '1.5s' }}></div>

      <div className="w-full max-w-md glass-card p-8 border border-gold/15 relative z-10 hover:shadow-gold-glow duration-500">
        
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-gold/10 border border-gold/25 mb-4 text-gold animate-float">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans text-glow">
            SHELBY <span className="text-gold">AI OS</span>
          </h1>
          <p className="text-xs text-dark-muted mt-2 italic font-medium">
            Your personal planning workspace, saved in this browser.
          </p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-200 text-sm rounded-lg p-3 mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-2">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Thomas Shelby"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-dark-muted mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="tommy@shelby.co"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>


          <button
            type="submit"
            disabled={loading}
            className="w-full btn-gold py-2.5 mt-2 flex justify-center items-center gap-2"
          >
            {loading ? (
              <span className="border-2 border-black border-t-transparent w-5 h-5 rounded-full animate-spin"></span>
            ) : isRegister ? (
              'Create Workspace'
            ) : (
              'Continue to Workspace'
            )}
          </button>
        </form>

        <p className="text-center text-[11px] text-dark-muted mt-5 leading-relaxed">
          This is a local workspace, not a secure account. Your data stays in this browser on this device.
        </p>

        <div className="text-center mt-6">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-gold hover:underline cursor-pointer tracking-wide uppercase font-semibold"
          >
            {isRegister ? 'Return to Decrypt Access' : 'Register New Agent Credentials'}
          </button>
        </div>
      </div>
    </div>
  );
}

