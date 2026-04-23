
export interface QRDocument {
  key: string;
  nama_file: string;
  link: string;
  'link-qr': string;
  tanggal_publish: string;
  storage_path: string;
}

export interface PreviewData {
  title: string;
  ts: string;
  qrUrl: string;
}
