import { useState, useRef, useEffect } from 'react';
import { X, Camera, Loader2, RefreshCw, Zap, ZapOff } from 'lucide-react';

type ScanResult = { score: number; correct: number; wrong: number; total: number };

export default function ScannerModal({ onClose, answerKey }: { onClose: () => void, answerKey: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const API_URL = "https://askew-anytime-unsworn.ngrok-free.dev/api/scan";

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setCameraError("Kamera tidak dapat diakses.");
      }
    };
    startCamera();
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const toggleFlashlight = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    const capabilities = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
    if (!capabilities.torch) return alert("Senter tidak didukung di HP ini.");
    try {
      await track.applyConstraints({ advanced: [{ torch: !isFlashOn } as MediaTrackConstraintSet] });
      setIsFlashOn(!isFlashOn);
    } catch (error) {
      console.error(error);
    }
  };

  const processImage = async (file: File) => {
    setIsLoading(true);
    try {
      let keyAnswers: string[] = [];
      try {
        const parsed = JSON.parse(answerKey);
        if (Array.isArray(parsed)) keyAnswers = parsed.map(String);
      } catch {
        throw new Error("Kunci jawaban tidak valid.");
      }

      if (keyAnswers.length === 0) throw new Error("Jumlah kunci jawaban tidak tersedia.");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("answer_key", answerKey);

      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
        headers: { "ngrok-skip-browser-warning": "true" }
      });

      if (!response.ok) throw new Error(`API scan gagal (${response.status}).`);

      const data = await response.json();
      console.log("Data dari API:", data);

      if (data.status !== "success") throw new Error("Gagal memproses gambar.");

      const rawCorrect = Number(data.correct);
      if (!Number.isFinite(rawCorrect)) throw new Error("Respons jumlah jawaban benar tidak valid.");

      // Hitung ulang semua angka berdasarkan kunci ujian agar tidak ada nilai negatif
      // atau salah jumlah akibat format respons API yang berbeda.
      const total = keyAnswers.length;
      const correct = Math.max(0, Math.min(Math.round(rawCorrect), total));
      const wrong = total - correct;
      const score = Math.round((correct / total) * 100);

      setResult({ score, correct, wrong, total });
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Koneksi ke API terputus.");
    } finally {
      setIsLoading(false);
      if (isFlashOn) toggleFlashlight();
    }
  };

  const handleCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processImage(file);
  };

  const handleTakePhoto = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext("2d");

    if (context) {
      context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(async blob => {
        if (blob) {
          await processImage(new File([blob], "scan.jpg", { type: "image/jpeg" }));
        }
      }, "image/jpeg", 0.8);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-4 border-b flex justify-between items-center bg-white">
          <h3 className="font-bold text-slate-800">Scan Lembar Jawaban</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500"><X size={24} /></button>
        </div>

        <div className="p-6 flex flex-col items-center min-h-[350px] justify-center bg-slate-900 relative">
          {!isLoading && !result && (
            <>
              <div className="w-full h-64 bg-black rounded-xl overflow-hidden relative mb-6 border-2 border-slate-600 flex items-center justify-center">
                {cameraError ? (
                  <p className="text-white text-sm text-center px-4">{cameraError}</p>
                ) : (
                  <>
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-lg pointer-events-none"></div>
                    <button onClick={toggleFlashlight} className={`absolute top-3 right-3 p-2 rounded-full ${isFlashOn ? 'bg-yellow-400 text-black' : 'bg-black/50 text-white'}`}>
                      {isFlashOn ? <Zap size={20} /> : <ZapOff size={20} />}
                    </button>
                  </>
                )}
              </div>

              <div className="flex gap-4 items-center">
                <button onClick={() => fileInputRef.current?.click()} className="bg-slate-700 text-white p-4 rounded-full shadow-lg"><RefreshCw size={24} /></button>
                <button onClick={handleTakePhoto} disabled={!!cameraError} className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold shadow-lg flex items-center gap-2"><Camera size={24} /> Ambil Foto</button>
              </div>
              <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleCapture} />
            </>
          )}

          {isLoading && (
            <div className="flex flex-col items-center text-blue-400">
              <Loader2 size={48} className="animate-spin mb-4" />
              <p className="font-medium text-white animate-pulse">Membaca kertas...</p>
            </div>
          )}

          {result && (
            <div className="text-center w-full bg-white rounded-xl p-6 animate-in fade-in zoom-in">
              <div className="bg-green-100 text-green-700 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl font-extrabold shadow-inner">
                {result.score}
              </div>
              <h4 className="text-xl font-bold mb-2 text-slate-800">Skor Dihitung</h4>
              <p className="text-slate-500 mb-6 font-medium">
                Benar: <span className="text-green-600">{result.correct}</span> dari {result.total} |
                Salah: <span className="text-red-500">{result.wrong}</span>
              </p>
              <button onClick={() => setResult(null)} className="bg-slate-900 text-white w-full py-3 rounded-lg font-medium">Scan Lembar Lain</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
