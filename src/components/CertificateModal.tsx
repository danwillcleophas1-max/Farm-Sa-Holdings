import { useState } from 'react';
import { FileCheck2, X } from 'lucide-react';
import defaultCertificateImg from '../assets/images/company_certificate_1797305739609.jpg';
import type { CompanyCertificate } from '../types';

export const DEFAULT_CERTIFICATE_IMAGE = defaultCertificateImg;

interface CertificateModalProps {
  certificate: CompanyCertificate;
  onClose: () => void;
}

export function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const hasCustomUpload =
    typeof certificate.imageDataUrl === 'string' &&
    certificate.imageDataUrl.startsWith('data:image/');

  const imageSrc = hasCustomUpload ? certificate.imageDataUrl : DEFAULT_CERTIFICATE_IMAGE;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Company Certificate
              </h2>
              <p className="text-xs text-slate-500">Official Farm SA Registration Document</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {!imgFailed ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-900 overflow-hidden shadow-sm">
              <img
                src={imageSrc}
                alt={`${certificate.companyName || 'Farm SA'} Official Company Registration Certificate`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-auto max-h-[62vh] object-contain mx-auto block"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-amber-50/40 p-6 text-center space-y-2">
              <FileCheck2 className="w-8 h-8 text-[#047857] mx-auto" />
              <p className="text-base font-bold text-slate-900">
                {certificate.companyName || 'Farm SA Agricultural Holdings (Pty) Ltd'}
              </p>
              <p className="text-xs font-mono text-[#047857]">
                {certificate.registrationNumber || 'Republic of South Africa'}
              </p>
            </div>
          )}

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-600">Entity Name</span>
              <span className="font-bold text-slate-900 text-right">
                {certificate.companyName || 'Farm SA Agricultural Holdings (Pty) Ltd'}
              </span>
            </div>
            {certificate.registrationNumber && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-600">Registration No.</span>
                <span className="font-mono font-bold text-[#047857]">
                  {certificate.registrationNumber}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <span className="text-slate-600">Registered Office</span>
              <span className="font-medium text-slate-800 text-right">
                {certificate.registeredAddress || 'Republic of South Africa'}
              </span>
            </div>
            {certificate.issueDate && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-600">Issue Date</span>
                <span className="font-mono font-semibold text-slate-800">
                  {certificate.issueDate}
                </span>
              </div>
            )}
            {certificate.directorName && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-600">Authorized Director</span>
                <span className="font-medium text-slate-800 text-right">
                  {certificate.directorName}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
