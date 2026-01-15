import React, { createContext, useState, useEffect, useContext } from 'react';

const HistoryContext = createContext();

export const HistoryProvider = ({ children }) => {
  // 1. Ambil data dari localStorage (Menggunakan key 'doc_history' agar konsisten)
  const [history, setHistory] = useState(() => {
    try {
      const localData = localStorage.getItem('doc_history');
      return localData ? JSON.parse(localData) : [];
    } catch (error) {
      console.error("Gagal mengambil data riwayat:", error);
      return [];
    }
  });

  // 2. Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    try {
      localStorage.setItem('doc_history', JSON.stringify(history));
    } catch (error) {
      console.error("Gagal menyimpan data riwayat:", error);
    }
  }, [history]);

  // 3. Fungsi Tambah (Add) - Disesuaikan agar struktur datanya rapi
  const addToHistory = (summaryData, chatData = []) => {
    const newSession = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now(), // Gunakan UUID jika ada, fallback ke Date
      date: new Date().toISOString(),
      // Pastikan fileName mudah diakses di level atas objek
      fileName: summaryData.fileName || "Dokumen Tanpa Judul", 
      // Simpan seluruh data ringkasan
      summary: summaryData.summary || summaryData, 
      chatHistory: chatData,
    };
    
    // Tambahkan ke paling atas (terbaru)
    setHistory(prev => [newSession, ...prev]);
  };

  // 4. Fungsi Hapus Satu Item (Delete) - PENTING untuk UI baru
  const deleteItem = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  // 5. Fungsi Hapus Semua (Clear All) - PENTING untuk Settings
  const clearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('doc_history');
  };

  return (
    <HistoryContext.Provider value={{ 
      history,          // Data utama (Array)
      addToHistory,     // Fungsi tambah (alias dari archiveSession)
      deleteItem,       // Fungsi hapus per item
      clearAllHistory   // Fungsi hapus semua
    }}>
      {children}
    </HistoryContext.Provider>
  );
};

// Custom Hook
export const useHistory = () => {
  return useContext(HistoryContext);
};