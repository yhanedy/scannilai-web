import { useState, useEffect } from 'react';
import { Camera, Plus, Key, ScanLine, Trash2 } from 'lucide-react';
import ScannerModal from './components/ScannerModal';
import CreateExamModal from './components/CreateExamModal';
import { getExams, saveExam, deleteExam } from './api';

type Exam = {
  id: string;
  title: string;
  answer_key: string; // Data dari Turso
};

function App() {
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Simpan ujian yang sedang aktif di-scan
  const [activeExam, setActiveExam] = useState<Exam | null>(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const data = await getExams();
      setExams(data as unknown as Exam[]);
    } catch (error) {
      console.error("Gagal mengambil data", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExam = async (newExam: { title: string; totalQuestions: number, answerKey: string }) => {
    try {
      // Simpan ke Turso beserta kuncinya
      await saveExam(Date.now().toString(), newExam.title, newExam.answerKey);
      await fetchExams();
      setIsCreateOpen(false); 
    } catch (error) {
      alert("Gagal menyimpan ujian. Cek koneksi database.");
    }
  };

  const handleOpenScan = (exam: Exam) => {
    setActiveExam(exam);
    setIsScanOpen(true);
  };

  const handleDeleteExam = async (id: string) => {
    if (confirm("Yakin ingin menghapus ujian ini?")) {
      try {
        await deleteExam(id);
        await fetchExams(); // Refresh daftar
      } catch (error) {
        alert("Gagal menghapus ujian.");
      }
    }
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="font-bold text-xl text-blue-600 flex items-center gap-2">
          <ScanLine /> ScanNilai
        </div>
        <div className="text-sm font-medium text-slate-500">Halo, Guru Hebat!</div>
      </nav>

      <main className="max-w-5xl mx-auto p-4 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard Ujian</h1>
            <p className="text-slate-500 text-sm mt-1">Kelola kunci jawaban dan koreksi lembar siswa.</p>
          </div>
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
          >
            <Plus size={16} /> Buat Ujian Baru
          </button>
        </div>

        {isLoading ? (
          <p className="text-center text-slate-500">Memuat data dari server...</p>
        ) : exams.length === 0 ? (
          <div className="text-center p-10 bg-white rounded-xl border border-slate-200">
            <p className="text-slate-500 mb-4">Belum ada ujian. Silakan buat ujian baru.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((exam) => (
              <div key={exam.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                
                {/* Bagian Atas Kartu (Ikon Kunci & Tombol Hapus) */}
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-blue-600"><Key size={24} /></div>
                  <div className="flex items-center gap-2">
                    <span className="bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded">Aktif</span>
                    <button 
                      onClick={() => handleDeleteExam(exam.id)} 
                      className="text-red-400 hover:text-red-600 p-1 transition-colors" 
                      title="Hapus Ujian"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-lg text-slate-800">{exam.title}</h3>
                <p className="text-sm text-slate-500 mb-6">Kunci tersimpan</p>
                <button 
                  onClick={() => handleOpenScan(exam)} // Buka scan dengan data ujian ini
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                >
                  <Camera size={18} /> Mulai Scan Lembar
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Kirim data kunci jawaban ke ScannerModal */}
      {isScanOpen && activeExam && (
        <ScannerModal 
          onClose={() => setIsScanOpen(false)} 
          answerKey={activeExam.answer_key} 
        />
      )}
      {isCreateOpen && <CreateExamModal onClose={() => setIsCreateOpen(false)} onSave={handleAddExam} />}
    </div>
  );
}

export default App;
