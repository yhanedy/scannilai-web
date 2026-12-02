import { useState } from 'react';
import { X } from 'lucide-react';

// Tambahkan prop onSave
export default function CreateExamModal({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) {
  const [title, setTitle] = useState('');
  const [totalQuestions, setTotalQuestions] = useState('60');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); // Mencegah halaman refresh
    if (!title) return alert("Nama ujian harus diisi!");

    // Kirim data ke App.tsx
    onSave({
      id: Date.now().toString(), // ID unik sementara
      title: title,
      totalQuestions: parseInt(totalQuestions)
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">Buat Ujian Baru</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24}/></button>
        </div>
        
        {/* Bungkus dengan form agar bisa tekan Enter */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama Ujian</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2" 
              placeholder="Contoh: UTS Matematika" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Jumlah Soal</label>
            <input 
              type="number" 
              value={totalQuestions}
              onChange={(e) => setTotalQuestions(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2" 
              placeholder="60" 
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg mt-4 font-medium transition-colors">
            Simpan Ujian
          </button>
        </form>
      </div>
    </div>
  );
}