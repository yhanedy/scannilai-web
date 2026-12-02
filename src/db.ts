import { createClient } from '@libsql/client/web';

// GANTI DENGAN URL DAN TOKEN TURSO ANDA
const TURSO_URL = "libsql://scannilai-db-yhanedy3.aws-ap-southeast-2.turso.io"; 
const TURSO_TOKEN = "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTYxNzMwODUsImlkIjoiMDFhMjM0MmMtMDYwMS03MDJhLTk0Y2UtODFkMzdmNjAxMGRiIiwia2lkIjoiX0tGNEFFR05acEFydmVmNUZwM1I4U01mMU5pcVR4OVFnUmh2OVJ0RktwdyIsInJpZCI6IjhlMTg2MTQwLWIxNDItNDQ0NC1iMTVhLWQwYjBiNzE3YmQ3NSJ9.u04FZO7r7hAZ__oIzsklQ_binswd86lTpKXyWm5gfxIBj9Rnig4fOnJPDSOlXsXAyZ3479vr5NGEJz2Fkd_iBw"; 

export const db = createClient({
  url: TURSO_URL,
  authToken: TURSO_TOKEN,
});