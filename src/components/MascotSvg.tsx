import React from 'react';
import { MascotId } from '../types/aprendo';

export const MASCOT_LABELS: Record<MascotId, string> = {
  buho: 'Búho Sabio',
  abeja: 'Abeja Maya',
  tortuga: 'Tortuga Matilde',
  leon: 'León Leo',
  ballena: 'Ballena Azul',
  oso: 'Oso Beto',
};

interface MascotSvgProps {
  mascot: MascotId;
  className?: string;
}

export const MascotSvg: React.FC<MascotSvgProps> = ({ mascot, className = 'w-12 h-12' }) => {
  switch (mascot) {
    case 'buho':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="34" r="22" fill="#8B5CF6" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="15,17 22,12 24,22" fill="#7C3AED" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="49,17 42,12 40,22" fill="#7C3AED" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="43" rx="12" ry="11" fill="#EDE9FE" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="29" r="7.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="40" cy="29" r="7.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="25" cy="29" r="3" fill="#0F172A" />
          <circle cx="39" cy="29" r="3" fill="#0F172A" />
          <polygon points="29,34 35,34 32,40" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'abeja':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="22" cy="20" rx="8" ry="12" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.5" transform="rotate(-20 22 20)" />
          <ellipse cx="42" cy="20" rx="8" ry="12" fill="#E0F2FE" stroke="#0F172A" strokeWidth="2.5" transform="rotate(20 42 20)" />
          <ellipse cx="32" cy="37" rx="18" ry="15" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M18 33 H46 M17 41 H47" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="25" cy="30" r="2.5" fill="#0F172A" />
          <circle cx="39" cy="30" r="2.5" fill="#0F172A" />
          <path d="M28 36 Q32 40 36 36" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'tortuga':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="15" cy="44" r="5" fill="#86EFAC" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="45" cy="44" r="5" fill="#86EFAC" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="51" cy="31" r="8" fill="#4ADE80" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="53" cy="29" r="2" fill="#0F172A" />
          <path d="M12 40 C12 20 46 20 46 40 Z" fill="#16A34A" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="29" cy="31" r="6" fill="#86EFAC" stroke="#0F172A" strokeWidth="2" />
          <line x1="12" y1="40" x2="46" y2="40" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );
    case 'leon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="23" fill="#EA580C" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="20" cy="18" r="5" fill="#FDBA74" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="44" cy="18" r="5" fill="#FDBA74" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="33" r="15" fill="#FDBA74" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="26" cy="30" r="2.5" fill="#0F172A" />
          <circle cx="38" cy="30" r="2.5" fill="#0F172A" />
          <polygon points="29,35 35,35 32,39" fill="#0F172A" />
          <path d="M27 42 Q32 46 37 42" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'ballena':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M28 16 Q24 9 19 12 M34 16 Q38 9 43 12" fill="none" stroke="#0284C7" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M10 38 C10 22 46 20 48 36 C53 33 57 28 57 34 C57 40 50 42 46 42 C42 47 16 48 10 38 Z" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 40 Q28 45 41 42" fill="none" stroke="#E0F2FE" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="21" cy="33" r="2.5" fill="#0F172A" />
        </svg>
      );
    case 'oso':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="17" cy="18" r="7" fill="#B45309" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="47" cy="18" r="7" fill="#B45309" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="35" r="20" fill="#D97706" stroke="#0F172A" strokeWidth="2.5" />
          <ellipse cx="32" cy="40" rx="9" ry="7" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="30" r="2.5" fill="#0F172A" />
          <circle cx="40" cy="30" r="2.5" fill="#0F172A" />
          <ellipse cx="32" cy="37" rx="3.5" ry="2.5" fill="#0F172A" />
        </svg>
      );
  }
};

export type PictureKey =
  | 'arepa'
  | 'manzana'
  | 'fresa'
  | 'banano'
  | 'uvas'
  | 'sol'
  | 'luna'
  | 'estrella'
  | 'flor'
  | 'casa'
  | 'pelota'
  | 'lapiz'
  | 'carro'
  | 'helado'
  | 'queso'
  | 'zapato'
  | 'gato'
  | 'perro'
  | 'pato'
  | 'pez'
  | 'oso'
  | 'abeja'
  | 'tortuga'
  | 'ballena'
  | 'leon'
  | 'buho'
  | 'nube'
  | 'dado'
  | 'globo'
  | 'xilofono'
  | 'wafle';

export const CurriculumPicture: React.FC<{
  picture: PictureKey;
  className?: string;
  outlineOnly?: boolean;
}> = ({ picture, className = 'w-16 h-16', outlineOnly = false }) => {
  const fill = (hex: string) => (outlineOnly ? '#FFFFFF' : hex);

  switch (picture) {
    case 'buho':
    case 'abeja':
    case 'tortuga':
    case 'leon':
    case 'ballena':
    case 'oso':
      return <MascotSvg mascot={picture} className={className} />;
    case 'arepa':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="34" rx="22" ry="18" fill={fill('#FDE047')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="24" cy="29" r="2.5" fill={fill('#B45309')} stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="38" cy="38" r="3" fill={fill('#B45309')} stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="35" cy="26" r="2" fill={fill('#B45309')} stroke="#0F172A" strokeWidth="1.2" />
        </svg>
      );
    case 'manzana':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16 Q38 10 42 15 Q38 21 32 18 Z" fill={fill('#22C55E')} stroke="#0F172A" strokeWidth="2" />
          <path d="M32 19 C22 15 12 23 14 37 C16 49 25 53 32 50 C39 53 48 49 50 37 C52 23 42 15 32 19 Z" fill={fill('#EF4444')} stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );
    case 'fresa':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 18 L32 12 L42 18 L36 22 L28 22 Z" fill={fill('#22C55E')} stroke="#0F172A" strokeWidth="2" />
          <path d="M18 22 C16 34 25 50 32 53 C39 50 48 34 46 22 Z" fill={fill('#F43F5E')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="27" cy="31" r="1.5" fill="#0F172A" />
          <circle cx="37" cy="31" r="1.5" fill="#0F172A" />
          <circle cx="32" cy="40" r="1.5" fill="#0F172A" />
        </svg>
      );
    case 'banano':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 42 C24 48 46 38 48 16 C42 25 27 33 14 34 Z" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'uvas':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="32" y1="10" x2="32" y2="20" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          {[
            [24, 24], [32, 24], [40, 24],
            [27, 34], [36, 34],
            [32, 44],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="6.5" fill={fill('#9333EA')} stroke="#0F172A" strokeWidth="2.2" />
          ))}
        </svg>
      );
    case 'sol':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="13" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="9"
              x2="32"
              y2="15"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </svg>
      );
    case 'luna':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M40 14 C25 16 17 29 21 41 C25 51 37 54 46 49 C34 48 29 36 33 25 C35 20 38 16 40 14 Z" fill={fill('#FDE047')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'estrella':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon
            points="32,9 38,23 53,24 41,34 45,49 32,41 19,49 23,34 11,24 26,23"
            fill={fill('#FACC15')}
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'flor':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="32" y1="36" x2="32" y2="56" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx="32"
              cy="17"
              r="7"
              fill={fill('#FB7185')}
              stroke="#0F172A"
              strokeWidth="2"
              transform={`rotate(${deg} 32 27)`}
            />
          ))}
          <circle cx="32" cy="27" r="7" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.2" />
        </svg>
      );
    case 'casa':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="10,30 32,12 54,30" fill={fill('#EF4444')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="16" y="30" width="32" height="22" fill={fill('#FEF3C7')} stroke="#0F172A" strokeWidth="2.5" />
          <rect x="27" y="38" width="10" height="14" fill={fill('#92400E')} stroke="#0F172A" strokeWidth="2" />
        </svg>
      );
    case 'pelota':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill={fill('#FFFFFF')} stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="32,22 40,28 37,38 27,38 24,28" fill={fill('#0F172A')} stroke="#0F172A" strokeWidth="2" />
          <path d="M32 12 V22 M50 26 L40 28 M44 48 L37 38 M20 48 L27 38 M14 26 L24 28" stroke="#0F172A" strokeWidth="2.2" />
        </svg>
      );
    case 'lapiz':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g transform="rotate(-35 32 32)">
            <rect x="24" y="12" width="16" height="32" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" />
            <rect x="24" y="8" width="16" height="6" fill={fill('#FDA4AF')} stroke="#0F172A" strokeWidth="2.2" />
            <polygon points="24,44 40,44 32,56" fill={fill('#FDE68A')} stroke="#0F172A" strokeWidth="2.5" />
            <polygon points="29,51 35,51 32,56" fill="#0F172A" />
          </g>
        </svg>
      );
    case 'carro':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 38 L17 24 H43 L50 38 H54 V46 H10 V38 Z" fill={fill('#3B82F6')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="20" y="27" width="10" height="8" fill={fill('#E0F2FE')} stroke="#0F172A" strokeWidth="2" />
          <rect x="33" y="27" width="9" height="8" fill={fill('#E0F2FE')} stroke="#0F172A" strokeWidth="2" />
          <circle cx="20" cy="47" r="6" fill={fill('#334155')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="44" cy="47" r="6" fill={fill('#334155')} stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );
    case 'helado':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="22,30 42,30 32,56" fill={fill('#F59E0B')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="26" cy="24" r="9" fill={fill('#F472B6')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="38" cy="24" r="9" fill={fill('#93C5FD')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="17" r="9" fill={fill('#FEF08A')} stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );
    case 'queso':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="10,44 54,44 48,20" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="31" cy="36" r="4" fill={fill('#FEF08A')} stroke="#0F172A" strokeWidth="2" />
          <circle cx="43" cy="38" r="3" fill={fill('#FEF08A')} stroke="#0F172A" strokeWidth="2" />
        </svg>
      );
    case 'zapato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 44 H52 C54 38 46 34 38 33 L32 20 H16 V44 Z" fill={fill('#0EA5E9')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="12" y1="44" x2="52" y2="44" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'gato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="16,24 18,10 28,18" fill={fill('#FB923C')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="48,24 46,10 36,18" fill={fill('#FB923C')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="34" r="17" fill={fill('#FDBA74')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="26" cy="31" r="2.5" fill="#0F172A" />
          <circle cx="38" cy="31" r="2.5" fill="#0F172A" />
          <polygon points="30,36 34,36 32,39" fill="#EC4899" />
          <path d="M12 34 H21 M12 38 H21 M43 34 H52 M43 38 H52" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'perro':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="14" cy="32" rx="6" ry="12" fill={fill('#92400E')} stroke="#0F172A" strokeWidth="2.5" />
          <ellipse cx="50" cy="32" rx="6" ry="12" fill={fill('#92400E')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="16" fill={fill('#FDE68A')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="26" cy="30" r="2.5" fill="#0F172A" />
          <circle cx="38" cy="30" r="2.5" fill="#0F172A" />
          <ellipse cx="32" cy="37" rx="4" ry="3" fill="#0F172A" />
        </svg>
      );
    case 'pato':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="30" cy="40" rx="16" ry="11" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="40" cy="24" r="10" fill={fill('#FACC15')} stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="48,22 57,25 48,28" fill={fill('#F97316')} stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="42" cy="22" r="2" fill="#0F172A" />
        </svg>
      );
    case 'pez':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="44,32 56,22 56,42" fill={fill('#F97316')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="29" cy="32" rx="18" ry="12" fill={fill('#FB923C')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="20" cy="30" r="2.5" fill="#0F172A" />
        </svg>
      );
    case 'nube':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 44 H47 C52 44 55 40 55 35 C55 30 51 27 46 27 C45 20 38 16 31 18 C25 19 21 24 20 29 C14 30 11 34 11 38 C11 42 14 44 18 44 Z" fill={fill('#E0F2FE')} stroke="#0F172A" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'dado':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="14" width="36" height="36" rx="7" fill={fill('#FFFFFF')} stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="3" fill="#0F172A" />
          <circle cx="40" cy="24" r="3" fill="#0F172A" />
          <circle cx="32" cy="32" r="3" fill="#0F172A" />
          <circle cx="24" cy="40" r="3" fill="#0F172A" />
          <circle cx="40" cy="40" r="3" fill="#0F172A" />
        </svg>
      );
    case 'globo':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 42 Q29 50 34 56" fill="none" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="26" rx="15" ry="18" fill={fill('#EF4444')} stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      );
    case 'xilofono':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="18" width="8" height="28" rx="3" fill={fill('#EF4444')} stroke="#0F172A" strokeWidth="2.2" />
          <rect x="22" y="20" width="8" height="24" rx="3" fill={fill('#F59E0B')} stroke="#0F172A" strokeWidth="2.2" />
          <rect x="32" y="22" width="8" height="20" rx="3" fill={fill('#22C55E')} stroke="#0F172A" strokeWidth="2.2" />
          <rect x="42" y="24" width="8" height="16" rx="3" fill={fill('#3B82F6')} stroke="#0F172A" strokeWidth="2.2" />
        </svg>
      );
    case 'wafle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill={fill('#FBBF24')} stroke="#0F172A" strokeWidth="2.5" />
          <path d="M22 18 V46 M32 14 V50 M42 18 V46 M18 22 H46 M14 32 H50 M18 42 H46" stroke="#0F172A" strokeWidth="2" />
        </svg>
      );
  }
};
