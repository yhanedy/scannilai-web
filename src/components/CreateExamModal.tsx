import { useState } from 'react';
import { X } from 'lucide-react';

export default function CreateExamModal({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) {
  const [title, setTitle] = useState('');
  const [totalQuestions, setTotalQuestions] = useState('5'); // Default 5 soal untuk tes
  const [answerKey, setAnswerKey] = useState('A B C D E'); // Default kunci

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!title) return alert("Nama ujian harus diisi!");

    // Ubah string kunci jawaban menjadi format JSON (Array)
    // Contoh input: "A B C D E" -> ["A", "B", "C", "D", "E"]
    const keyArray = answerKey.toUpperCase().split(/[\s,]+/).filter(Boolean);

    if (keyArray.length !== parseInt(totalQuestions)) {
      return alert(`Jumlah kunci jawaban (${keyArray.length}) tidak sesuai dengan jumlah soal (${totalQuestions})`);
    }

    onSave({
      id: Date.now().toString(), 
      title: title,
      totalQuestions: parseInt(totalQuestions),
      answerKey: JSON.stringify(keyArray) // Simpan sebagai string JSON untuk database
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-lg">Buat Ujian Baru</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24}/></button>
        </div>
        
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
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Kunci Jawaban (Pisahkan dengan spasi)</label>
            <textarea 
              value={answerKey}
              onChange={(e) => setAnswerKey(e.target.value)}
              rows={3}
              className="w-full border border-slate-300 rounded-lg p-2 font-mono text-sm" 
              placeholder="A B C D E A B C D E" 
            />
            <p className="text-xs text-slate-500 mt-1">Contoh: A B C D E (untuk 5 soal)</p>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg mt-4 font-medium transition-colors">
            Simpan Ujian & Kunci
          </button>
        </form>
      </div>
    </div>
  );
}
