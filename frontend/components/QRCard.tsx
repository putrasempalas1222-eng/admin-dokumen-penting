
import React from 'react';
import { PreviewData } from '../types';

interface QRCardProps {
  data: PreviewData | null;
}

export const QRCard: React.FC<QRCardProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="flex flex-col items-center animate-fade-in print-container">
      <div id="qr-card-print" className="bg-white rounded-[40px] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] w-full max-w-[450px] mx-auto text-black border border-slate-100">
        
        <div className="flex items-start text-left mb-8">
          <span className="text-[40px] font-black mr-3 leading-none tracking-tighter">QR</span>
          <div className="mt-1">
            <p className="text-[12px] font-medium leading-tight">QR Standar Perusahaan</p>
            <p className="text-[14px] font-black leading-none mt-1 uppercase">Dokumen Penting</p>
          </div>
        </div>
        
        <div className="mb-10 flex justify-center bg-white">
          <img src={data.qrUrl} alt="QR Code" className="w-[280px] h-[280px] object-contain" />
        </div>
        
        <div className="mb-12 text-center">
          <h2 className="text-[20px] font-medium tracking-tight leading-none uppercase">SCAN UNTUK MEMBUKA</h2>
          <h2 className="text-[14px] font-medium tracking-tight leading-none mt-4">Bisa di lakukan di aplikasi :</h2>
          <h2 className="text-[14px] font-medium tracking-tight leading-none mt-1.5">Dokumen Penting</h2>
        </div>
        
        <div className="text-left pt-8 border-t border-slate-100 space-y-2">
          <p className="text-sm font-medium tracking-tight leading-none">Cetak oleh : <span className="font-medium">{data.ts}</span></p>
          <p className="text-sm font-medium tracking-tight leading-none">Version : 1.0</p>
        </div>
        
      </div>
      
      <button 
        onClick={() => window.print()} 
        className="mt-8 bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black shadow-2xl active:scale-95 transition-all no-print flex items-center tracking-widest text-sm"
      >
        <i className="fas fa-print mr-3"></i> CETAK KARTU
      </button>
    </div>
  );
};
