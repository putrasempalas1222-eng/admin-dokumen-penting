
import React, { useState, useEffect, useRef } from 'react';
import { onValue, push, set } from 'firebase/database';
import { ref as sRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { dbRef, storage, deleteDocument } from './services/firebase';
import { QRDocument, PreviewData } from './types';
import { Login } from './components/Login';
import { DeleteModal, RejectModal } from './components/Modals';
import { QRCard } from './components/QRCard';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [documents, setDocuments] = useState<QRDocument[]>([]);
  
  // Upload State
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Preview State
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Modal States
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState<{key: string, path: string} | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Data
  useEffect(() => {
    if (!isLoggedIn) return;
    
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const items: QRDocument[] = [];
      snapshot.forEach((child) => {
        items.push(child.val());
      });
      setDocuments(items.reverse());
    });

    return () => unsubscribe();
  }, [isLoggedIn]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const allowedExtensions = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    
    if (!allowedExtensions.includes(selectedFile.type)) {
      setShowRejectModal(true);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFile(null);
      return;
    }

    setFile(selectedFile);
    // Auto-fill title if empty
    if (!title) {
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
      setTitle(nameWithoutExt);
    }
  };

  const handleUpload = async () => {
    if (!file || !title) {
      alert("Mohon lengkapi file dan nama dokumen!");
      return;
    }

    setIsUploading(true);
    
    try {
      const path = `${Date.now()}_${file.name}`;
      const storageRef = sRef(storage, path);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed', 
        null, 
        (err) => {
          alert(`Upload error: ${err.message}`);
          setIsUploading(false);
        }, 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          const qrUrl = `https://quickchart.io/qr?text=${encodeURIComponent(downloadURL)}&size=350&margin=1`;
          const ts = `${new Date().getFullYear()}${Math.floor(10000000 + Math.random() * 90000000)}`;
          
          const newRef = push(dbRef);
          await set(newRef, {
            key: newRef.key,
            nama_file: title,
            link: downloadURL,
            'link-qr': qrUrl,
            tanggal_publish: ts,
            storage_path: path
          });
          
          setPreviewData({ title, ts, qrUrl });
          setIsUploading(false);
          
          // Reset form
          setFile(null);
          setTitle('');
          if (fileInputRef.current) fileInputRef.current.value = '';
          
          // Scroll to preview
          setTimeout(() => {
            previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
        }
      );
    } catch (e: any) {
      alert(`Error: ${e.message}`);
      setIsUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setIsDeleting(true);
    await deleteDocument(deleteItem.key, deleteItem.path);
    setIsDeleting(false);
    setDeleteItem(null);
    
    // Clear preview if the deleted item is currently being previewed
    if (previewData && documents.find(d => d.key === deleteItem.key)?.['link-qr'] === previewData.qrUrl) {
      setPreviewData(null);
    }
  };

  const handleViewCard = (doc: QRDocument) => {
    setPreviewData({
      title: doc.nama_file,
      ts: doc.tanggal_publish,
      qrUrl: doc['link-qr']
    });
    setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 no-print shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="bg-brand-600 p-2.5 rounded-xl shadow-lg shadow-brand-200">
              <i className="fas fa-qrcode text-white text-xl"></i>
            </div>
            <div>
              <h1 className="font-black text-xl text-slate-800 tracking-tight leading-none">QR Manager Pro</h1>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Document Control</p>
            </div>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="text-slate-500 hover:text-red-600 font-bold text-sm hover:bg-red-50 px-5 py-2.5 rounded-xl transition-all flex items-center"
          >
            <i className="fas fa-power-off mr-2"></i> LOG OUT
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-[1600px] w-full mx-auto p-6 md:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Upload & Preview */}
          <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28 upload-section">
            
            {/* Upload Card */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm no-print relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-400 to-brand-600"></div>
              <h3 className="font-black text-slate-800 mb-6 text-lg flex items-center">
                <div className="bg-brand-50 text-brand-600 w-8 h-8 rounded-lg flex items-center justify-center mr-3">
                  <i className="fas fa-plus"></i>
                </div>
                BUAT QR BARU
              </h3>
              
              <div className="space-y-5">
                <div 
                  className={`relative border-2 border-dashed rounded-[1.5rem] p-10 text-center transition-all cursor-pointer group
                    ${file ? 'border-brand-400 bg-brand-50/50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'}`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".pdf, .png, .jpg, .jpeg" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  
                  {file ? (
                    <div className="animate-fade-in">
                      <i className="fas fa-file-circle-check text-brand-500 text-5xl mb-3"></i>
                      <p className="text-sm font-bold text-brand-700 truncate px-4">{file.name}</p>
                      <p className="text-xs text-brand-500/70 mt-1 font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div>
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:bg-brand-100">
                        <i className="fas fa-cloud-arrow-up text-2xl text-slate-400 group-hover:text-brand-500 transition-colors"></i>
                      </div>
                      <p className="text-sm font-bold text-slate-600 mb-1">Pilih atau tarik file kesini</p>
                      <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">PDF, PNG, JPG</p>
                    </div>
                  )}
                </div>
                
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="fas fa-heading text-slate-400"></i>
                  </div>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Nama Dokumen" 
                    className="w-full pl-11 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white font-bold text-slate-700 transition-all"
                  />
                </div>
                
                <button 
                  onClick={handleUpload}
                  disabled={isUploading || !file || !title}
                  className="w-full bg-slate-900 hover:bg-black disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all uppercase tracking-[0.15em] text-sm flex justify-center items-center"
                >
                  {isUploading ? (
                    <><i className="fas fa-circle-notch fa-spin mr-3 text-lg"></i> MEMPROSES...</>
                  ) : (
                    <><i className="fas fa-wand-magic-sparkles mr-3 text-lg"></i> GENERATE QR CARD</>
                  )}
                </button>
              </div>
            </div>

            {/* Preview Section */}
            <div ref={previewRef}>
              {previewData && <QRCard data={previewData} />}
            </div>
            
          </div>

          {/* Right Column: History Table */}
          <div className="lg:col-span-7 history-section no-print">
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
              <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                <div className="flex items-center">
                  <div className="bg-slate-100 w-10 h-10 rounded-xl flex items-center justify-center mr-4">
                    <i className="fas fa-clock-rotate-left text-slate-500"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 tracking-tight">Riwayat Dokumen</h3>
                    <p className="text-xs font-medium text-slate-400 mt-0.5">Daftar QR yang telah dibuat</p>
                  </div>
                </div>
                <span className="bg-brand-50 text-brand-600 text-xs font-black px-4 py-2 rounded-xl border border-brand-100 uppercase tracking-widest">
                  {documents.length} Item
                </span>
              </div>
              
              <div className="overflow-x-auto hide-scroll flex-grow">
                {documents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
                    <i className="fas fa-folder-open text-6xl mb-4 text-slate-200"></i>
                    <p className="font-medium">Belum ada dokumen yang diupload.</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/80 text-[10px] text-slate-500 font-bold uppercase tracking-widest sticky top-0">
                      <tr>
                        <th className="px-6 py-4 text-center w-24">QR</th>
                        <th className="px-6 py-4">Detail Dokumen</th>
                        <th className="px-6 py-4 text-right w-24">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {documents.map((doc) => (
                        <tr key={doc.key} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4 text-center">
                            <div 
                              onClick={() => handleViewCard(doc)}
                              className="w-14 h-14 mx-auto rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:scale-110 hover:shadow-md hover:border-brand-300 transition-all bg-white p-1 relative overflow-hidden"
                            >
                              <img src={doc['link-qr']} alt="QR" className="w-full h-full object-contain" />
                              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <i className="fas fa-eye text-white text-sm"></i>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800 text-base mb-1 truncate max-w-[200px] md:max-w-[300px]" title={doc.nama_file}>
                              {doc.nama_file}
                            </div>
                            <div className="flex items-center text-[11px] text-slate-400 font-mono">
                              <i className="fas fa-hashtag mr-1.5 opacity-50"></i>
                              {doc.tanggal_publish}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => setDeleteItem({ key: doc.key, path: doc.storage_path })}
                              className="text-slate-400 hover:text-red-500 hover:bg-red-50 w-10 h-10 rounded-xl transition-all flex items-center justify-center ml-auto"
                              title="Hapus Dokumen"
                            >
                              <i className="fas fa-trash-can"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
          
        </div>
      </main>

      {/* Modals */}
      <DeleteModal 
        isOpen={!!deleteItem} 
        isDeleting={isDeleting}
        onClose={() => setDeleteItem(null)} 
        onConfirm={confirmDelete} 
      />
      <RejectModal 
        isOpen={showRejectModal} 
        onClose={() => setShowRejectModal(false)} 
      />
    </div>
  );
};

export default App;
