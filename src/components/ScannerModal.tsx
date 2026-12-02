import { useState, useRef, useEffect } from 'react';
import { X, Camera, Loader2, RefreshCw } from 'lucide-react';

export default function ScannerModal({ onClose, answerKey }: { onClose: () => void, answerKey: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{score: number, correct: number, total: number} | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // PASTIKAN URL INI SAMA DENGAN YANG DI COLAB
  const API_URL = "https://askew-anytime-unsworn.ngrok-free.dev/api/scan";

  useEffect(() => {
    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        setCameraError("Kamera tidak dapat diakses. Gunakan tombol Galeri.");
      }
    };
    startCamera();
    return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
  }, []);

  const processImage = async (file: File) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("answer_key", answerKey); 

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
        headers: { "ngrok-skip-browser-warning": "true" }
      });

      const data = await response.json();
      console.log("Respons dari AI:", data); // Untuk melihat data di console browser
      
      if (data.status === "success") {
        // Set data hasil scan ke state
        setResult({ 
          score: data.score, 
          correct: data.correct, 
          total: data.total 
        });
      } else {
        alert("Gagal memproses gambar.");
      }
    } catch (error) {
      alert("Koneksi ke AI terputus. Pastikan link Ngrok di Colab berjalan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) processImage(e.target.files[0]);
  };

  const handleTakePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async (blob) => {
          if (blob) {
            const file = new File([blob], "scan.jpg", { type: "image/jpeg" });
            await processImage(file);
          }
        }, "image/jpeg", 0.8);
      }
    }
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
              <div className="w-full h-64 bg-black rounded-xl overflow-hidden relative mb-6 border-2 border-slate-600 flex items-center justify-center">
                {cameraError ? (
                   <p className="text-white text-sm text-center px-4">{cameraError}</p>
                ) : (
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                )}
                {!cameraError && <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-lg pointer-events-none"></div>}
              </div>

              <div className="flex gap-4">
                <button onClick={() => fileInputRef.current?.click()} className="bg-slate-700 text-white p-4 rounded-full shadow-lg">
                  <RefreshCw size={24} />
                </button>
                <button onClick={handleTakePhoto} disabled={!!cameraError} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-full font-bold shadow-lg flex items-center gap-2">
                  <Camera size={24} /> Jepret
                </button>
              </div>
              <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCapture} />
            </>
          )}

          {isLoading && (
            <div className="flex flex-col items-center text-blue-400">
              <Loader2 size={48} className="animate-spin mb-4" />
              <p className="font-medium text-white">Menghubungi AI & Mencocokkan Kunci...</p>
            </div>
          )}

          {result && (
            <div className="text-center w-full bg-white rounded-xl p-6">
              <div className="bg-green-100 text-green-700 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
                {result.score}
              </div>
              <h4 className="text-xl font-bold mb-2 text-slate-800">Skor Berhasil Dihitung!</h4>
              {/* PERBAIKAN: Pastikan total dikurangi correct agar tidak NaN */}
              <p className="text-slate-500 mb-6">Benar: {result.correct} | Salah: {result.total - result.correct}</p>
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
