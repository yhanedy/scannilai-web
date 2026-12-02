import { createClient } from '@libsql/client/web';

const TURSO_URL = "libsql://scannilai-db-yhanedy3.aws-ap-southeast-2.turso.io"; // Pastikan ini URL Anda
const TURSO_TOKEN = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTYxNzMwODUsImlkIjoiMDFhMjM0MmMtMDYwMS03MDJhLTk0Y2UtODFkMzdmNjAxMGRiIiwia2lkIjoiX0tGNEFFR05acEFydmVmNUZwM1I4U01mMU5pcVR4OVFnUmh2OVJ0RktwdyIsInJpZCI6IjhlMTg2MTQwLWIxNDItNDQ0NC1iMTVhLWQwYjBiNzE3YmQ3NSJ9.u04FZO7r7hAZ__oIzsklQ_binswd86lTpKXyWm5gfxIBj9Rnig4fOnJPDSOlXsXAyZ3479vr5NGEJz2Fkd_iBw"; // PASTE TOKEN LENGKAP ANDA

export const db = createClient({
  url: TURSO_URL,
  authToken: TURSO_TOKEN,
});

export const getExams = async () => {
  const rs = await db.execute("SELECT * FROM exams ORDER BY created_at DESC");
  return rs.rows;
};

// Tambahkan answerKey di parameter
export const saveExam = async (id: string, title: string, answerKey: string) => {
  await db.execute({
    sql: "INSERT INTO exams (id, title, answer_key) VALUES (?, ?, ?)",
    args: [id, title, answerKey]
  });
};
// Tambahkan di paling bawah file api.ts
export const deleteExam = async (id: string) => {
  await db.execute({
    sql: "DELETE FROM exams WHERE id = ?",
    args: [id]
  });
};
