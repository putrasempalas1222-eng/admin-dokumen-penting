
import React from 'react';

interface DeleteModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({ isOpen, isDeleting, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={!isDeleting ? onClose : undefined}></div>
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 relative z-10 animate-slide-up">
        <div className="text-center">
          <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-trash-can text-red-500 text-3xl"></i>
          </div>
          <h3 className="text-2xl font-black text-slate-800 mb-2">Hapus Data?</h3>
          <p className="text-slate-500 font-medium mb-8">Tindakan ini akan menghapus file secara permanen dari sistem.</p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={onConfirm} 
              disabled={isDeleting}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-red-400 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-red-500/30 flex justify-center items-center"
            >
              {isDeleting ? (
                <><i className="fas fa-circle-notch fa-spin mr-2"></i> Menghapus...</>
              ) : (
                'Ya, Hapus Sekarang'
              )}
            </button>
            <button 
              onClick={onClose} 
              disabled={isDeleting}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-2xl transition-all"
            >
              Batalkan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RejectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RejectModal: React.FC<RejectModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 animate-fade-in">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 relative z-10 animate-slide-up border-4 border-orange-100">
        <div className="text-center">
          <div className="bg-orange-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-file-circle-xmark text-orange-500 text-3xl"></i>
          </div>
          <h3 className="text-2xl font-black text-slate-800 mb-2">Format Ditolak!</h3>
          <p className="text-slate-500 font-medium mb-8 uppercase text-xs tracking-widest leading-relaxed">
            Hanya diperbolehkan:<br/>
            <b className="text-slate-800 text-sm bg-slate-100 px-3 py-1 rounded-lg inline-block mt-2">PDF, PNG, atau JPG</b>
          </p>
          <button 
            onClick={onClose} 
            className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-all uppercase tracking-widest text-sm"
          >
            Saya Mengerti
          </button>
        </div>
      </div>
    </div>
  );
};
