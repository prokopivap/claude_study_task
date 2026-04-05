import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await onLogout();
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-6">
        <span className="font-bold text-lg">Expense Tracker</span>
        <Link to="/" className="hover:underline text-sm">Dashboard</Link>
        <Link to="/transactions" className="hover:underline text-sm">Transactions</Link>
        <Link to="/categories" className="hover:underline text-sm">Categories</Link>
        <Link to="/budget" className="hover:underline text-sm">Budget</Link>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="opacity-80">{user?.name}</span>
        <button
          onClick={handleLogout}
          className="bg-white text-indigo-700 px-3 py-1 rounded hover:bg-indigo-100 font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
