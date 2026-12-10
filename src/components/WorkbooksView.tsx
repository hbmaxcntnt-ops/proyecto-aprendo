import React from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { WORKBOOK_PDFS } from '../data/worlds';
import { WorldId } from '../types/aprendo';

interface WorkbooksViewProps {
  onOpenWorld: (worldId: WorldId) => void;
}

export const WorkbooksView: React.FC<WorkbooksViewProps> = ({ onOpenWorld }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cuadernos y Bonos Originales (PDF)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Si deseas imprimir hojas de apoyo o revisar el material completo de Aprendo Kids, puedes
          descargar cualquiera de los seis libros aquí.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {WORKBOOK_PDFS.map((book) => (
          <div
            key={book.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{book.ageLabel}</span>
                <span>{book.pagesLabel}</span>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
                <h2 className="text-lg font-bold text-slate-900">{book.title}</h2>
              </div>
              <p className="text-sm text-slate-600">{book.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onOpenWorld(book.id)}
                className="flex-1 py-2 px-3 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 whitespace-nowrap cursor-pointer"
              >
                Abrir mundo jugable
              </button>

              <a
                href={book.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Ver PDF
              </a>

              <a
                href={book.fileUrl}
                download
                className="inline-flex items-center gap-1 py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                aria-label={`Descargar ${book.title}`}
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
