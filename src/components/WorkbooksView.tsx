import React from 'react';
import { ArrowRight, Download, ExternalLink, FileText } from 'lucide-react';
import { WORKBOOK_PDFS } from '../data/worlds';
import { WorldId } from '../types/aprendo';

interface WorkbooksViewProps {
  onOpenWorld: (worldId: WorldId) => void;
}

export const WorkbooksView: React.FC<WorkbooksViewProps> = ({ onOpenWorld }) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Cuadernos y bonos originales (PDF)
        </h1>
        <p className="text-slate-600 mt-1">
          Si deseas imprimir hojas de apoyo o revisar el material completo de Aprendo Kids, puedes
          abrir o descargar cualquiera de los seis libros aquí.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {WORKBOOK_PDFS.map((book) => (
          <div
            key={book.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{book.ageLabel}</span>
                <span className="tabular-nums">{book.pagesLabel}</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 leading-snug pt-1">
                  {book.title}
                </h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{book.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onOpenWorld(book.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <span>Abrir mundo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <a
                href={book.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Ver PDF
              </a>

              <a
                href={book.fileUrl}
                download
                className="inline-flex items-center gap-1 py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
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
