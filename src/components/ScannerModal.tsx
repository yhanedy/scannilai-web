import { useState, useRef, useEffect } from 'react';
import { X, Camera, Loader2, RefreshCw } from 'lucide-react';

export default function ScannerModal({ onClose }: { onClose: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{score: number, correct: number} | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Nyalakan kamera saat modal dibuka
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        // Minta izin akses kamera belakang
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setCameraError("Kamera tidak dapat diakses. Pastikan Anda memberi izin, atau gunakan tombol 'Ambil Gambar' di bawah.");
      }
    };

    startCamera();

    // Matikan kamera saat modal ditutup
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsLoading(true);
      setTimeout(() => {
        setResult({ score: 85, correct: 51 });
        setIsLoading(false);
      }, 2000);
    }
  };

  // Fungsi simulasi ambil gambar dari video stream
  const handleTakePhoto = () => {
    setIsLoading(true);
    // Di sini nanti logika untuk capture frame video dan kirim ke API
    setTimeout(() => {
      setResult({ score: 85, correct: 51 });
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-white">
          <h3 className="font-bold">Scan Lembar Jawaban</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24}/></button>
        </div>

        <div className="p-6 flex flex-col items-center min-h-[300px] justify-center bg-slate-900 relative">
          
          {!isLoading && !result && (
            <>
              {/* Video Kamera */}
              <div className="w-full h-64 bg-black rounded-xl overflow-hidden relative mb-6 border-2 border-slate-600 flex items-center justify-center">
                {cameraError ? (
                   <p className="text-white text-sm text-center px-4">{cameraError}</p>
                ) : (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover"
                  />
                )}
                {/* Overlay Kotak Panduan */}
                {!cameraError && (
                  <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-lg pointer-events-none"></div>
                )}
              </div>

              {/* Tombol Aksi */}
              <div className="flex gap-4">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-slate-700 text-white p-4 rounded-full font-bold shadow-lg flex items-center justify-center"
                  title="Pilih dari Galeri"
                >
                  <RefreshCw size={24} />
                </button>
                
                <button 
                  onClick={handleTakePhoto}
                  disabled={!!cameraError}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-500 text-white px-8 py-4 rounded-full font-bold shadow-lg flex items-center gap-2"
                >
                  <Camera size={24} /> Jepret
                </button>
              </div>
              
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleCapture} 
              />
            </>
          )}

          {isLoading && (
            <div className="flex flex-col items-center text-blue-400">
              <Loader2 size={48} className="animate-spin mb-4" />
              <p className="font-medium text-white">Membaca lembar jawaban...</p>
            </div>
          )}

          {result && (
            <div className="text-center w-full bg-white rounded-xl p-6">
              <div className="bg-green-100 text-green-700 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                {result.score}
              </div>
              <h4 className="text-xl font-bold mb-2 text-slate-800">Skor Berhasil Dihitung!</h4>
              <p className="text-slate-500 mb-6">Benar: {result.correct} | Salah: {60 - result.correct}</p>
              <button onClick={() => { setResult(null); }} className="bg-slate-900 text-white w-full py-3 rounded-lg font-medium">
                Scan Lembar Lain
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}