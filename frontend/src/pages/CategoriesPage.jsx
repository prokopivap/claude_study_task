import { useState, useEffect } from 'react';
import { api } from '../api/client';
import toast from 'react-hot-toast';
import CategoryModal from '../components/CategoryModal';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null);

  const load = () => api.get('/categories').then(setCategories);
  useEffect(() => { load(); }, []);

  const handleSave = async (form) => {
    try {
      if (modal && modal.id) {
        await api.put(`/categories/${modal.id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Deleted');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
        <button
          onClick={() => setModal('new')}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >+ New</button>
      </div>

      <div className="bg-white rounded-xl shadow divide-y">
        {categories.length === 0 ? (
          <p className="px-4 py-6 text-center text-gray-400">No categories yet.</p>
        ) : categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50">
            <span className="font-medium">{c.name}</span>
            <div className="flex gap-3 text-sm">
              <button onClick={() => setModal(c)} className="text-indigo-600 hover:underline">Edit</button>
              <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <CategoryModal
          category={modal === 'new' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
