import React, { useState } from 'react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock authentication for the frontend preview
    // In the PHP version, this checks against the database users table
    if (username === 'admin' && password === 'admin') {
        onLogin();
    } else {
        setError('Invalid credentials (Try: admin / admin)');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-medical-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl">
                    <i className="fas fa-prescription-bottle-alt"></i>
                </div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Max Wellness Pharmacy</h1>
                <p className="text-gray-500">Please sign in to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                    <input 
                        type="text" 
                        required
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-medical-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                    <input 
                        type="password" 
                        required
                        className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-medical-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                <button className="w-full bg-medical-600 hover:bg-medical-700 text-white font-bold py-3 rounded-lg transition shadow-lg">
                    Login <i className="fas fa-arrow-right ml-2"></i>
                </button>
            </form>
            <div className="mt-6 text-center text-xs text-gray-400">
                <p>Protected System. Authorized Personnel Only.</p>
            </div>
        </div>
    </div>
  );
};

export default Login;