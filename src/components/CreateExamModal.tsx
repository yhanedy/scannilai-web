import { useState } from 'react';
import { X } from 'lucide-react';

export default function CreateExamModal({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) {
  const [title, setTitle] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(5);
  // State untuk menyimpan array kunci jawaban (default 'A' semua)
  const [keys, setKeys] = useState<string[]>(Array(5).fill('A'));

  // Jika jumlah soal diubah, sesuaikan jumlah kotak kuncinya
  const handleTotalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseInt(e.target.value) || 1;
    setTotalQuestions(num);
    // Buat array baru sesuai jumlah soal, isi default 'A'
    setKeys(Array(num).fill('A'));
  };

  // Jika salah satu kunci diubah
  const handleKeyChange = (index: number, value: string) => {
    const newKeys = [...keys];
    newKeys[index] = value;
    setKeys(newKeys);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!title) return alert("Nama ujian harus diisi!");

    onSave({
      id: Date.now().toString(), 
      title: title,
      totalQuestions: totalQuestions,
      answerKey: JSON.stringify(keys) // Simpan sebagai string JSON
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">Buat Ujian Baru</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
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
                onChange={handleTotalChange}
                min="1"
                max="100"
                className="w-full border border-slate-300 rounded-lg p-2" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Kunci Jawaban</label>
            {/* Tampilan Grid Kotak Kunci Jawaban */}
            <div className="grid grid-cols-5 md:grid-cols-10 gap-2 p-4 bg-slate-50 rounded-lg border border-slate-200">
              {keys.map((key, index) => (
                <div key={index} className="flex flex-col items-center">
                  <span className="text-xs text-slate-500 mb-1">{index + 1}</span>
                  <select 
                    value={key}
                    onChange={(e) => handleKeyChange(index, e.target.value)}
                    className="w-full text-center border border-slate-300 rounded p-1 text-sm font-bold bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                    <option value="E">E</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors">
            Simpan Ujian & Kunci
          </button>
        </form>
      </div>
    </div>
  );
}
