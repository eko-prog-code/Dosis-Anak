export function DoctorAvatar() {
  return (
    <svg
      viewBox="0 0 96 96"
      className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0"
      aria-label="Ilustrasi Dokter Eko Setiaji"
      role="img"
    >
      {/* White coat shoulders */}
      <path
        d="M16 94 C16 74 28 66 48 66 C68 66 80 74 80 94 Z"
        fill="#f8fafc"
        stroke="#102a4c"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Shirt collar & tie */}
      <path d="M39 67 L48 87 L57 67 Z" fill="#dbeafe" stroke="#102a4c" strokeWidth="2" strokeLinejoin="round" />
      <path d="M45.5 72 L50.5 72 L52 88 L48 92 L44 88 Z" fill="#1d74d8" stroke="#102a4c" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Coat lapels */}
      <path d="M37 67 L32 82 L41 85 L43 94" fill="none" stroke="#102a4c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M59 67 L64 82 L55 85 L53 94" fill="none" stroke="#102a4c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Neck */}
      <path d="M41 56 L41 68 C44 71 52 71 55 68 L55 56 Z" fill="#f7cbb0" stroke="#102a4c" strokeWidth="2.2" />

      {/* Ears */}
      <ellipse cx="28" cy="39" rx="3.5" ry="5.5" fill="#f7cbb0" stroke="#102a4c" strokeWidth="2.2" />
      <ellipse cx="68" cy="39" rx="3.5" ry="5.5" fill="#f7cbb0" stroke="#102a4c" strokeWidth="2.2" />

      {/* Head */}
      <path
        d="M29 36 C29 21 37 15 48 15 C59 15 67 21 67 36 C67 51 59 60 48 60 C37 60 29 51 29 36 Z"
        fill="#fde2ce"
        stroke="#102a4c"
        strokeWidth="2.4"
      />

      {/* Hair */}
      <path
        d="M28 35 C27 21 35 12 49 12 C62 12 69 20 68 35 C66 26 60 22 52 23 C45 24 38 22 33 25 C30 27 29 31 28 35 Z"
        fill="#13294b"
        stroke="#102a4c"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Eyebrows */}
      <path d="M35 32 Q39 30 43 32" fill="none" stroke="#13294b" strokeWidth="2" strokeLinecap="round" />
      <path d="M53 32 Q57 30 61 32" fill="none" stroke="#13294b" strokeWidth="2" strokeLinecap="round" />

      {/* Glasses */}
      <rect x="33.5" y="34" width="11.5" height="8.5" rx="3" fill="#ffffff" fillOpacity="0.45" stroke="#13294b" strokeWidth="2.1" />
      <rect x="51" y="34" width="11.5" height="8.5" rx="3" fill="#ffffff" fillOpacity="0.45" stroke="#13294b" strokeWidth="2.1" />
      <line x1="45" y1="38" x2="51" y2="38" stroke="#13294b" strokeWidth="2.1" />
      <line x1="29.5" y1="37" x2="33.5" y2="38" stroke="#13294b" strokeWidth="2" />
      <line x1="62.5" y1="38" x2="66.5" y2="37" stroke="#13294b" strokeWidth="2" />

      {/* Eyes */}
      <circle cx="39.2" cy="38.5" r="1.7" fill="#13294b" />
      <circle cx="56.8" cy="38.5" r="1.7" fill="#13294b" />

      {/* Nose & Smile */}
      <path d="M48 39 L47 44 L49.5 44.5" fill="none" stroke="#c98f70" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M42.5 49.5 Q48 53.5 53.5 49.5" fill="none" stroke="#13294b" strokeWidth="2" strokeLinecap="round" />

      {/* Stethoscope */}
      <path
        d="M32 68 C29 77 32 88 41 90"
        fill="none"
        stroke="#1e5bb8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M64 68 C67 77 64 88 55 90"
        fill="none"
        stroke="#1e5bb8"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="33.5" cy="83" r="4.5" fill="#cbd5e1" stroke="#102a4c" strokeWidth="2" />
      <circle cx="33.5" cy="83" r="1.8" fill="#1e5bb8" />
      <circle cx="64.5" cy="79" r="2.2" fill="#102a4c" />
    </svg>
  );
}
