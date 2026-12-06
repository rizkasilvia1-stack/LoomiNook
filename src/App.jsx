import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  isCloudConfigured,
  subscribeLibraryState,
  saveLibraryState,
} from './firebase';

/* ---------------- DEFAULT DATA ---------------- */
const DEFAULT_SHELVES = [
  { id: 's-self', name: 'Self Development', desc: 'Habits, mindset, and personal growth', icon: '🌿', color: '#E6ECE2', category: 'Self Development' },
  { id: 's-parent', name: 'Parenting', desc: 'Family warmth, gentle parenting & childhood', icon: '🧸', color: '#F3E5DE', category: 'Parenting' },
  { id: 's-fiction', name: 'Fiction & Novels', desc: 'Timeless stories and imaginative worlds', icon: '📖', color: '#EFE7D6', category: 'Fiction & Novels' },
  { id: 's-religion', name: 'Religion & Spirituality', desc: 'Peaceful reflections and faith', icon: '✨', color: '#E8E3EF', category: 'Religion & Spirituality' },
  { id: 's-edu', name: 'Education & Learning', desc: 'Study notes, knowledge & curiosity', icon: '🎓', color: '#DFECEC', category: 'Education & Learning' },
  { id: 's-biz', name: 'Business & Finance', desc: 'Money wisdom, strategy & entrepreneurship', icon: '🪙', color: '#F2EBD9', category: 'Business & Finance' },
  { id: 's-career', name: 'Career & Professional Development', desc: 'Leadership, skills & work craft', icon: '💼', color: '#E6E9EE', category: 'Career & Professional Development' },
  { id: 's-fav', name: 'Personal Favorites', desc: 'Treasured books kept close to heart', icon: '♡', color: '#F3E1E0', category: 'Personal Favorites' },
];

const DEMO_BOOKS = [
  {
    id: 'demo-1',
    title: 'Little Women',
    author: 'Louisa May Alcott',
    publisher: 'Roberts Brothers',
    year: '1868',
    description: 'Kisah hangat empat saudari keluarga March yang tumbuh bersama melewati suka dan duka.',
    category: 'Fiction & Novels',
    tags: ['classic', 'family', 'cozy'],
    format: 'PDF',
    color: '#B47D65',
    status: 'Reading',
    progress: 21,
    page: 42,
    totalPages: 200,
    favorite: true,
    shelves: ['s-fiction', 's-fav'],
    addedAt: Date.now() - 86400000 * 6,
    lastOpened: Date.now() - 3600000 * 2,
    sample: true,
  },
  {
    id: 'demo-2',
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    publisher: 'Frederick A. Stokes',
    year: '1911',
    description: 'Sebuah taman rahasia yang perlahan menghidupkan kembali harapan dan persahabatan.',
    category: 'Fiction & Novels',
    tags: ['nature', 'classic'],
    format: 'EPUB',
    color: '#6C8468',
    status: 'Reading',
    progress: 35,
    page: 70,
    totalPages: 200,
    favorite: false,
    shelves: ['s-fiction'],
    addedAt: Date.now() - 86400000 * 5,
    lastOpened: Date.now() - 86400000,
    sample: true,
  },
  {
    id: 'demo-3',
    title: 'Atomic Habits',
    author: 'James Clear',
    publisher: 'Avery',
    year: '2018',
    description: 'Perubahan kecil yang konsisten dapat menghasilkan dampak luar biasa dalam hidup.',
    category: 'Self Development',
    tags: ['habits', 'productivity'],
    format: 'PDF',
    color: '#3A6669',
    status: 'Completed',
    progress: 100,
    page: 320,
    totalPages: 320,
    favorite: true,
    shelves: ['s-self', 's-career', 's-fav'],
    addedAt: Date.now() - 86400000 * 12,
    lastOpened: Date.now() - 86400000 * 3,
    sample: true,
  },
  {
    id: 'demo-4',
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    publisher: 'Harriman House',
    year: '2020',
    description: 'Pelajaran abadi tentang kekayaan, ketenangan finansial, dan pengambilan keputusan.',
    category: 'Business & Finance',
    tags: ['finance', 'mindset'],
    format: 'EPUB',
    color: '#B59656',
    status: 'Reading',
    progress: 62,
    page: 124,
    totalPages: 200,
    favorite: true,
    shelves: ['s-biz', 's-fav'],
    addedAt: Date.now() - 86400000 * 4,
    lastOpened: Date.now() - 86400000 * 2,
    sample: true,
  },
  {
    id: 'demo-5',
    title: 'The Whole-Brain Child',
    author: 'Daniel J. Siegel',
    publisher: 'Delacorte Press',
    year: '2011',
    description: 'Strategi pengasuhan penuh empati untuk membantu perkembangan emosi anak.',
    category: 'Parenting',
    tags: ['parenting', 'psychology'],
    format: 'PDF',
    color: '#C77D58',
    status: 'To Read',
    progress: 0,
    page: 1,
    totalPages: 180,
    favorite: false,
    shelves: ['s-parent', 's-edu'],
    addedAt: Date.now() - 86400000 * 2,
    lastOpened: Date.now() - 86400000 * 4,
    sample: true,
  },
];

const SAMPLE_CHAPTERS = [
  {
    title: 'A New Beginning',
    text: 'The sisters had learned to find happiness in the ordinary moments of their days. Their home was modest, yet every shelf and warm corner was filled with laughter, stories, and quiet affection.',
  },
  {
    title: 'The Cozy Corner',
    text: 'Rain tapped gently against the windowpane while a warm cup of tea rested beside the open book. Each turned page felt like stepping into a calm garden where time moved slowly.',
  },
  {
    title: 'Letters & Reflections',
    text: 'A letter arrived with news that brought both hope and curiosity. They gathered around the table to read it aloud, discovering how a single sentence can stay in memory for years.',
  },
  {
    title: 'Seeds of Curiosity',
    text: 'Small daily habits shape our inner world more than grand promises. Reading just ten quiet pages each evening slowly builds an entire library inside the mind.',
  },
  {
    title: 'Lanterns in the Dusk',
    text: 'As dusk settled over the hills, the reading lamp cast a soft golden glow across the wooden bookshelves. Every spine held a promise waiting to be revisited.',
  },
];

const COVER_COLORS = ['#214F51', '#71573F', '#6C8468', '#B47D65', '#B59656', '#8E7394', '#4F6D7A', '#C77D58'];

/* ---------------- INDEXEDDB LOCAL CACHE ---------------- */
function openIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('LoomiNookDB', 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('files')) {
        d.createObjectStore('files', { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(record) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(record);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGet(id) {
  const db = await openIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readonly');
    const req = tx.objectStore('files').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(id) {
  const db = await openIDB();
  return new Promise((resolve) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

async function idbClear() {
  const db = await openIDB();
  return new Promise((resolve) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

/* ---------------- GOOGLE DRIVE HELPERS ---------------- */
function extractDriveId(input = '') {
  const s = input.trim();
  if (!s) return '';
  const m1 = s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  if (m1) return m1[1];
  const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (m2) return m2[1];
  if (/^[a-zA-Z0-9_-]{15,}$/.test(s)) return s;
  return '';
}

async function ensureDriveFolder(token) {
  const q = encodeURIComponent(
    "name='LoomiNook Library' and mimeType='application/vnd.google-apps.folder' and trashed=false"
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();
  if (data.files && data.files.length > 0) return data.files[0].id;

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: 'LoomiNook Library',
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  const created = await createRes.json();
  return created.id;
}

async function uploadFileToDrive(token, file, folderId) {
  const metadata = {
    name: file.name,
    parents: folderId ? [folderId] : undefined,
  };
  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    }
  );
  if (!res.ok) throw new Error('Upload ke Google Drive gagal');
  return res.json();
}

async function downloadFileFromDrive(token, fileId) {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error('Gagal mengunduh file dari Google Drive');
  return res.blob();
}

/* ---------------- SVG ILLUSTRATIONS ---------------- */
function LoomiNookLogo() {
  return (
    <svg viewBox="0 0 100 100" width="44" height="44" aria-label="LoomiNook Logo">
      <rect width="100" height="100" rx="20" fill="#F5F0E8" />
      <polygon points="50,88 12,68 50,48 88,68" fill="#E8D1B5" stroke="#71573F" strokeWidth="2" />
      <polygon points="50,82 22,67 50,53 78,67" fill="#D9A875" opacity="0.7" />
      {/* Left wooden bookshelf */}
      <polygon points="18,62 18,22 48,10 48,50" fill="#6F4E37" stroke="#4B3423" strokeWidth="1.8" />
      <line x1="18" y1="34" x2="48" y2="22" stroke="#4B3423" strokeWidth="2" />
      <line x1="18" y1="47" x2="48" y2="35" stroke="#4B3423" strokeWidth="2" />
      <rect x="22" y="24" width="4" height="8" fill="#C77D58" transform="skewY(-22)" />
      <rect x="27" y="24" width="4" height="8" fill="#8D9B83" transform="skewY(-22)" />
      <rect x="33" y="24" width="4" height="8" fill="#214F51" transform="skewY(-22)" />
      <rect x="39" y="24" width="4" height="8" fill="#C5A66A" transform="skewY(-22)" />
      {/* Right wooden bookshelf */}
      <polygon points="50,50 50,10 82,24 82,64" fill="#855E42" stroke="#4B3423" strokeWidth="1.8" />
      <line x1="50" y1="22" x2="82" y2="36" stroke="#4B3423" strokeWidth="2" />
      <line x1="50" y1="36" x2="82" y2="50" stroke="#4B3423" strokeWidth="2" />
      {/* Cozy cream armchair */}
      <path d="M37,54 Q50,44 63,54 L66,68 Q50,75 34,68 Z" fill="#FBF5E6" stroke="#71573F" strokeWidth="1.8" />
      <path d="M41,58 Q50,54 59,58 L57,66 Q50,69 43,66 Z" fill="#A65336" />
      {/* Warm floor lamp */}
      <line x1="14" y1="68" x2="14" y2="38" stroke="#3B2B1E" strokeWidth="2" />
      <circle cx="17" cy="40" r="5" fill="#F8DE82" opacity="0.9" />
      {/* Plants */}
      <circle cx="28" cy="14" r="5" fill="#5D8759" />
      <circle cx="74" cy="18" r="5" fill="#4E7A56" />
      <circle cx="80" cy="68" r="5" fill="#5D8759" />
    </svg>
  );
}

function PaperCutLibraryHero() {
  return (
    <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" aria-label="3D Paper-Cut Library Illustration">
      <defs>
        <linearGradient id="tealBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0D3B40" />
          <stop offset="100%" stopColor="#082427" />
        </linearGradient>
        <filter id="pShadow" x="-15%" y="-15%" width="135%" height="135%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#041517" floodOpacity="0.55" />
        </filter>
      </defs>
      <rect width="640" height="400" fill="url(#tealBg)" />

      {/* Center Shelf Structure */}
      <g filter="url(#pShadow)">
        <rect x="210" y="38" width="220" height="320" fill="#114A4F" />
        {[102, 166, 232, 298].map((y) => (
          <rect key={y} x="210" y={y} width="220" height="11" fill="#1D6B71" />
        ))}
      </g>

      {/* Left Angled Bookshelf */}
      <g filter="url(#pShadow)">
        <polygon points="0,12 162,48 162,368 0,392" fill="#0E3E43" />
        <polygon points="0,95 162,118 162,128 0,108" fill="#1D6D73" />
        <polygon points="0,190 162,202 162,212 0,203" fill="#1D6D73" />
        <polygon points="0,285 162,286 162,296 0,298" fill="#1D6D73" />
        {/* Books on left shelves */}
        <rect x="18" y="38" width="12" height="58" rx="2" fill="#C76A4B" />
        <rect x="33" y="46" width="11" height="51" rx="2" fill="#E6C98F" />
        <rect x="47" y="42" width="14" height="56" rx="2" fill="#A63F38" />
        <rect x="92" y="60" width="15" height="52" rx="2" fill="#D57A46" />
        <rect x="110" y="66" width="12" height="48" rx="2" fill="#EFE7D6" />
        <rect x="26" y="135" width="13" height="56" rx="2" fill="#D99B4E" />
        <rect x="42" y="142" width="12" height="50" rx="2" fill="#B84B3E" />
        <rect x="95" y="150" width="14" height="50" rx="2" fill="#C77D58" />
        <rect x="113" y="156" width="11" height="45" rx="2" fill="#8D9B83" />
      </g>

      {/* Right Angled Bookshelf */}
      <g filter="url(#pShadow)">
        <polygon points="640,12 478,48 478,368 640,392" fill="#0E3E43" />
        <polygon points="640,95 478,118 478,128 640,108" fill="#1D6D73" />
        <polygon points="640,190 478,202 478,212 640,203" fill="#1D6D73" />
        <polygon points="640,285 478,286 478,296 640,298" fill="#1D6D73" />
        {/* Books on right shelves */}
        <rect x="498" y="58" width="16" height="57" rx="2" fill="#9E9B47" />
        <rect x="572" y="54" width="13" height="56" rx="2" fill="#A9473A" />
        <rect x="589" y="46" width="13" height="62" rx="2" fill="#DFB85C" />
        <rect x="494" y="220" width="12" height="64" rx="2" fill="#B3473C" />
        <rect x="510" y="226" width="13" height="58" rx="2" fill="#EFE4CE" />
        <rect x="527" y="224" width="14" height="60" rx="2" fill="#D2784B" />
        <rect x="546" y="228" width="12" height="56" rx="2" fill="#C75842" />
      </g>

      {/* Center Books & Two Open 3D Paper Books */}
      <g filter="url(#pShadow)">
        {/* Stacked horizontal books */}
        <rect x="330" y="88" width="84" height="14" rx="2" fill="#F4EFE4" />
        <rect x="295" y="138" width="120" height="14" rx="2" fill="#C64E3D" />
        <rect x="300" y="152" width="114" height="14" rx="2" fill="#F2ECE0" />
        {/* Upper Open Book */}
        <path d="M250,224 Q288,205 320,224 Q352,205 390,224 L382,232 Q350,218 320,234 Q290,218 258,232 Z" fill="#C65140" />
        <path d="M254,220 Q288,194 320,218 Q352,194 386,220 L378,225 Q350,208 320,224 Q290,208 262,225 Z" fill="#FCF6E8" />
        <path d="M262,206 Q292,188 320,214 Q348,188 378,206 L374,216 Q348,200 320,220 Q292,200 266,216 Z" fill="#EFE4CC" />
        {/* Lower Open Book */}
        <path d="M248,290 Q288,270 320,290 Q352,270 392,290 L384,298 Q350,284 320,300 Q290,284 256,298 Z" fill="#B5493A" />
        <path d="M252,286 Q288,260 320,284 Q352,260 388,286 L380,291 Q350,274 320,290 Q290,274 260,291 Z" fill="#FCF6E8" />
      </g>

      {/* Paper-Quilled Tree on Left-Center */}
      <g filter="url(#pShadow)">
        <path
          d="M210,360 C192,292 188,230 228,176 C265,126 300,82 325,22"
          fill="none"
          stroke="#5C3B28"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M225,180 C195,148 182,114 218,74 C248,40 278,34 295,12"
          fill="none"
          stroke="#724A33"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M245,152 C280,122 332,102 365,64"
          fill="none"
          stroke="#6A4530"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Quilled paper spirals along trunk */}
        {[
          [198, 250, 9, '#E6D6B8'],
          [206, 274, 11, '#D26E55'],
          [194, 298, 8, '#95C4B6'],
          [214, 318, 10, '#E8C478'],
          [202, 224, 8, '#D9A5A0'],
          [218, 198, 7, '#A7D0C5'],
        ].map(([cx, cy, r, col], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={col} strokeWidth="2.5" />
            <circle cx={cx} cy={cy} r={r * 0.45} fill={col} opacity="0.8" />
          </g>
        ))}
      </g>

      {/* Paper Birds */}
      <g filter="url(#pShadow)">
        {/* Blue bird on center shelf */}
        <path d="M352,85 Q362,64 378,72 Q374,88 358,88 Z" fill="#A9C8CC" />
        <circle cx="372" cy="73" r="2" fill="#183B3D" />
        {/* Red bird beside it */}
        <path d="M402,86 Q390,62 380,72 Q386,88 400,88 Z" fill="#C94B3A" />
        <circle cx="386" cy="73" r="2" fill="#183B3D" />
        {/* Larger grey-blue bird on right shelf */}
        <path d="M482,124 Q504,90 528,104 Q524,126 496,126 Z" fill="#9BB5B8" />
        <polygon points="528,104 536,108 526,112" fill="#E6B667" />
        <circle cx="520" cy="105" r="2.2" fill="#10292B" />
        {/* Red bird far right */}
        <path d="M585,96 Q604,76 616,86 Q612,102 594,102 Z" fill="#C9523C" />
      </g>

      {/* Top Paper-Cut Foliage Canopy */}
      <g filter="url(#pShadow)">
        {[
          [145, 20, '#62A89C'], [195, 16, '#87C1B2'], [265, 14, '#4B8E85'],
          [340, 18, '#7AB8A8'], [415, 22, '#539A8F'], [475, 18, '#8DC6B5'],
          [535, 22, '#4A897F'], [585, 24, '#79B3A2'],
        ].map(([cx, cy, fill], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx="38" ry="22" fill={fill} transform={`rotate(${i % 2 ? 18 : -16} ${cx} ${cy})`} />
        ))}
        {/* Top paper flower */}
        <circle cx="445" cy="34" r="14" fill="#D98A7C" />
        <circle cx="445" cy="34" r="6" fill="#F5DF9A" />
      </g>

      {/* Bottom Layered Paper-Cut Foliage & Flowers */}
      <g filter="url(#pShadow)">
        <path d="M0,400 L0,335 Q70,305 145,342 Q220,318 300,368 Q390,320 485,340 Q565,305 640,340 L640,400 Z" fill="#216B65" />
        <path d="M0,400 L0,360 Q95,332 185,375 Q275,345 365,382 Q465,338 565,368 L640,356 L640,400 Z" fill="#3C8D82" />
        <path d="M0,400 L0,378 Q120,358 240,390 Q375,356 510,388 L640,375 L640,400 Z" fill="#59A89B" />
        {/* Bottom Red/Coral & Yellow Paper Flowers */}
        <circle cx="52" cy="332" r="18" fill="#CF5B4A" />
        <circle cx="52" cy="332" r="6" fill="#F3D078" />
        <circle cx="458" cy="302" r="22" fill="#D96B5C" />
        <circle cx="458" cy="302" r="7" fill="#4A241E" />
        <circle cx="82" cy="368" r="13" fill="#E8C66B" />
        <circle cx="82" cy="368" r="4" fill="#71573F" />
        <circle cx="515" cy="335" r="12" fill="#E8C66B" />
        <circle cx="515" cy="335" r="4" fill="#71573F" />
      </g>
    </svg>
  );
}

/* ---------------- HELPERS ---------------- */
function HighlightedText({ text, query }) {
  if (!query || !query.trim()) return <>{text}</>;
  const q = query.trim();
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = String(text).split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i}>{part}</mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/* ---------------- MAIN APP ---------------- */
export default function App() {
  const [page, setPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Library State
  const [books, setBooks] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_books');
      return saved ? JSON.parse(saved) : DEMO_BOOKS;
    } catch {
      return DEMO_BOOKS;
    }
  });
  const [shelves, setShelves] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_shelves');
      return saved ? JSON.parse(saved) : DEFAULT_SHELVES;
    } catch {
      return DEFAULT_SHELVES;
    }
  });
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_notes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_bookmarks');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'bm-init-1',
              bookId: 'demo-1',
              bookTitle: 'Little Women',
              page: 42,
              label: 'A New Beginning — halaman favorit',
              date: Date.now() - 7200000,
            },
          ];
    } catch {
      return [];
    }
  });
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_history');
      return saved
        ? JSON.parse(saved)
        : [
            { id: 'h-1', bookId: 'demo-1', bookTitle: 'Little Women', page: 42, openedAt: Date.now() - 3600000 * 2 },
            { id: 'h-2', bookId: 'demo-4', bookTitle: 'The Psychology of Money', page: 124, openedAt: Date.now() - 86400000 },
          ];
    } catch {
      return [];
    }
  });
  const [readingGoal, setReadingGoal] = useState(() => {
    return Number(localStorage.getItem('loominook_goal') || 20);
  });

  // Catalog Filters
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [authorFilter, setAuthorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [shelfFilterId, setShelfFilterId] = useState('');
  const [sortBy, setSortBy] = useState('addedAt');
  const [openMenuBookId, setOpenMenuBookId] = useState(null);

  // Bookmark Page Filter
  const [bmSearch, setBmSearch] = useState('');
  const [bmShelfFilter, setBmShelfFilter] = useState('All');

  // Reader State
  const [activeBookId, setActiveBookId] = useState(() => localStorage.getItem('loominook_active') || 'demo-1');
  const [currentPage, setCurrentPage] = useState(42);
  const [singlePage, setSinglePage] = useState(false);
  const [paperTheme, setPaperTheme] = useState('sepia');
  const [zoom, setZoom] = useState(100);
  const [flipTick, setFlipTick] = useState(0);
  const [insideQuery, setInsideQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState([]);
  const [readerNotice, setReaderNotice] = useState('');
  const [pageNoteInput, setPageNoteInput] = useState('');
  const [readerEngine, setReaderEngine] = useState('sample'); // sample | pdf | epub
  const [isFullscreen, setIsFullscreen] = useState(false);

  const readerStageRef = useRef(null);
  const touchStartXRef = useRef(null);
  const pdfDocRef = useRef(null);
  const pdfContainerRef = useRef(null);
  const epubBookRef = useRef(null);
  const epubRenditionRef = useRef(null);
  const epubContainerRef = useRef(null);

  // Modals
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [moveModalBook, setMoveModalBook] = useState(null);
  const [shelfModalOpen, setShelfModalOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState(null);
  const [pickBookOpen, setPickBookOpen] = useState(false);

  // Book Form State (NO ISBN!)
  const [formFile, setFormFile] = useState(null);
  const [formCoverFile, setFormCoverFile] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formPublisher, setFormPublisher] = useState('');
  const [formYear, setFormYear] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState('Fiction & Novels');
  const [formTags, setFormTags] = useState('');
  const [formStatus, setFormStatus] = useState('To Read');
  const [formFormat, setFormFormat] = useState('PDF');
  const [formShelves, setFormShelves] = useState(['s-fiction']);
  const [formDriveLink, setFormDriveLink] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Shelf Form State
  const [shelfName, setShelfName] = useState('');
  const [shelfDesc, setShelfDesc] = useState('');
  const [shelfIcon, setShelfIcon] = useState('🌿');
  const [shelfColor, setShelfColor] = useState('#E6ECE2');

  // Cloud & Google Drive State
  const [cloudStatus, setCloudStatus] = useState(isCloudConfigured ? 'synced' : 'local');
  const [workspaceId, setWorkspaceId] = useState(() => localStorage.getItem('loominook_workspace') || 'my-personal-library');
  const [googleClientId, setGoogleClientId] = useState(
    () => localStorage.getItem('loominook_google_client_id') || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );
  const [driveToken, setDriveToken] = useState(() => {
    try {
      const savedToken = localStorage.getItem('loominook_drive_token') || '';
      const expiresAt = Number(localStorage.getItem('loominook_drive_token_exp') || 0);
      if (savedToken && expiresAt > Date.now() + 60000) {
        return savedToken;
      }
      localStorage.removeItem('loominook_drive_token');
      localStorage.removeItem('loominook_drive_token_exp');
      return '';
    } catch {
      return '';
    }
  });
  const [driveTokenExp, setDriveTokenExp] = useState(() => {
    try {
      const exp = Number(localStorage.getItem('loominook_drive_token_exp') || 0);
      return exp > Date.now() + 60000 ? exp : 0;
    } catch {
      return 0;
    }
  });
  const [driveFolderId, setDriveFolderId] = useState(() => localStorage.getItem('loominook_drive_folder') || '');

  // Toast
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const skipCloudWrite = useRef(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3000);
  };

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) || books[0],
    [books, activeBookId]
  );

  /* ---------------- PERSISTENCE & CLOUD SYNC ---------------- */
  useEffect(() => {
    try {
      localStorage.setItem('loominook_books', JSON.stringify(books));
      localStorage.setItem('loominook_shelves', JSON.stringify(shelves));
      localStorage.setItem('loominook_notes', JSON.stringify(notes));
      localStorage.setItem('loominook_bookmarks', JSON.stringify(bookmarks));
      localStorage.setItem('loominook_history', JSON.stringify(history));
      localStorage.setItem('loominook_goal', String(readingGoal));
      localStorage.setItem('loominook_active', activeBookId);
    } catch (e) {
      console.warn('LocalStorage save warning:', e);
    }

    if (isCloudConfigured && !skipCloudWrite.current) {
      saveLibraryState(workspaceId, {
        books,
        shelves,
        notes,
        bookmarks,
        history,
        readingGoal,
      })
        .then(() => setCloudStatus('synced'))
        .catch(() => setCloudStatus('local'));
    }
    skipCloudWrite.current = false;
  }, [books, shelves, notes, bookmarks, history, readingGoal, activeBookId, workspaceId]);

  useEffect(() => {
    if (!isCloudConfigured) return;
    const unsub = subscribeLibraryState(workspaceId, (remote) => {
      skipCloudWrite.current = true;
      if (Array.isArray(remote.books)) setBooks(remote.books);
      if (Array.isArray(remote.shelves)) setShelves(remote.shelves);
      if (Array.isArray(remote.notes)) setNotes(remote.notes);
      if (Array.isArray(remote.bookmarks)) setBookmarks(remote.bookmarks);
      if (Array.isArray(remote.history)) setHistory(remote.history);
      if (typeof remote.readingGoal === 'number') setReadingGoal(remote.readingGoal);
      setCloudStatus('synced');
    });
    return () => unsub();
  }, [workspaceId]);

  // Close kebab menu on outside click
  useEffect(() => {
    const close = () => setOpenMenuBookId(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  /* ---------------- FULL SCREEN & AUTO-ROTATE (PORTRAIT / LANDSCAPE) ---------------- */
  const isMobileViewport = () =>
    window.matchMedia('(pointer: coarse)').matches ||
    Math.min(window.innerWidth, window.innerHeight) <= 900;

  const lockOrientationForMode = async (isSingle) => {
    const orientation = window.screen?.orientation;
    if (!orientation || typeof orientation.lock !== 'function') {
      if (isMobileViewport() && !isSingle && window.innerHeight > window.innerWidth) {
        showToast('Putar HP ke posisi Landscape untuk tampilan Double Page optimal.');
      }
      return false;
    }
    const targets = isSingle
      ? ['portrait-primary', 'portrait']
      : ['landscape-primary', 'landscape'];
    for (const target of targets) {
      try {
        await orientation.lock(target);
        return true;
      } catch {
        // try next fallback orientation string
      }
    }
    if (isMobileViewport() && !isSingle && window.innerHeight > window.innerWidth) {
      showToast('Auto-rotate dibatasi browser ini. Putar HP ke Landscape untuk Double Page.');
    }
    return false;
  };

  const unlockOrientation = () => {
    try {
      window.screen?.orientation?.unlock?.();
    } catch {}
  };

  const enterFullscreen = async (targetSingle = singlePage) => {
    setIsFullscreen(true);
    const el = readerStageRef.current;
    if (el) {
      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } catch {
        // Fallback to CSS full-viewport overlay on browsers without Fullscreen API (e.g. iOS Safari)
      }
    }
    if (isMobileViewport()) {
      await lockOrientationForMode(targetSingle);
    }
    setTimeout(() => {
      if (readerEngine === 'pdf' && pdfDocRef.current) {
        renderPdfPages(pdfDocRef.current, currentPage, targetSingle, zoom);
      } else if (readerEngine === 'epub' && epubRenditionRef.current) {
        epubRenditionRef.current.resize?.();
      }
    }, 180);
  };

  const exitFullscreen = async () => {
    unlockOrientation();
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        await document.webkitExitFullscreen();
      }
    } catch {}
    setIsFullscreen(false);
    setTimeout(() => {
      if (readerEngine === 'pdf' && pdfDocRef.current) {
        renderPdfPages(pdfDocRef.current, currentPage, singlePage, zoom);
      } else if (readerEngine === 'epub' && epubRenditionRef.current) {
        epubRenditionRef.current.resize?.();
      }
    }, 180);
  };

  const toggleFullscreen = () => {
    if (isFullscreen) exitFullscreen();
    else enterFullscreen(singlePage);
  };

  const handleSelectPageMode = async (nextSingle) => {
    setSinglePage(nextSingle);
    if (readerEngine === 'epub' && epubRenditionRef.current) {
      try {
        epubRenditionRef.current.spread(nextSingle ? 'none' : 'auto');
      } catch {}
    }

    if (isMobileViewport()) {
      if (!nextSingle) {
        // Double Page on mobile -> auto enter full screen & rotate to Landscape
        if (!isFullscreen) {
          await enterFullscreen(false);
        } else {
          await lockOrientationForMode(false);
        }
        showToast('Mode Double Page: Tampilan otomatis Landscape.');
      } else {
        // Single Page on mobile -> rotate to Portrait
        if (isFullscreen) {
          await lockOrientationForMode(true);
        } else {
          unlockOrientation();
        }
        showToast('Mode Single Page: Tampilan Portrait.');
      }
    }
  };

  // Lock body scroll while in fullscreen mode
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  // Sync state when user exits native fullscreen via Escape / Back gesture
  useEffect(() => {
    const onFsChange = () => {
      const nativeFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      if (!nativeFs) {
        setIsFullscreen(false);
        unlockOrientation();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  // Re-fit PDF & EPUB automatically when screen rotates or resizes
  useEffect(() => {
    if (page !== 'reader') return;
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (readerEngine === 'pdf' && pdfDocRef.current) {
          renderPdfPages(pdfDocRef.current, currentPage, singlePage, zoom);
        } else if (readerEngine === 'epub' && epubRenditionRef.current) {
          epubRenditionRef.current.resize?.();
        }
      }, 160);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [page, readerEngine, currentPage, singlePage, zoom, isFullscreen]);

  // Default to Single Page (Portrait) when opening Reader on a mobile phone
  const openInReaderWithMobileDefault = (bookId, targetPage = null) => {
    if (isMobileViewport() && window.innerHeight > window.innerWidth) {
      setSinglePage(true);
    }
    openInReader(bookId, targetPage);
  };

  /* ---------------- GOOGLE DRIVE CONNECT ---------------- */
  const connectGoogleDrive = () => {
    const cid = googleClientId.trim();
    if (!cid) {
      showToast('Masukkan Google OAuth 2.0 Client ID terlebih dahulu.');
      return;
    }
    localStorage.setItem('loominook_google_client_id', cid);
    if (!window.google?.accounts?.oauth2) {
      showToast('Google Identity Services belum termuat. Periksa koneksi internet Anda.');
      return;
    }
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: cid,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: async (resp) => {
          if (resp.error) {
            showToast('Otorisasi Google Drive dibatalkan atau gagal.');
            return;
          }
          const expiresInSec = Number(resp.expires_in || 3500);
          const expTimestamp = Date.now() + expiresInSec * 1000;
          setDriveToken(resp.access_token);
          setDriveTokenExp(expTimestamp);
          try {
            localStorage.setItem('loominook_drive_token', resp.access_token);
            localStorage.setItem('loominook_drive_token_exp', String(expTimestamp));
          } catch {}
          try {
            const fid = await ensureDriveFolder(resp.access_token);
            setDriveFolderId(fid);
            localStorage.setItem('loominook_drive_folder', fid);
            showToast('Google Drive terhubung! Folder "LoomiNook Library" siap digunakan.');
          } catch {
            showToast('Google Drive terhubung.');
          }
        },
      });
      tokenClient.requestAccessToken({ prompt: driveToken ? '' : 'consent' });
    } catch (e) {
      console.error(e);
      showToast('Gagal memulai login Google Drive.');
    }
  };

  const disconnectGoogleDrive = () => {
    setDriveToken('');
    setDriveTokenExp(0);
    try {
      localStorage.removeItem('loominook_drive_token');
      localStorage.removeItem('loominook_drive_token_exp');
    } catch {}
    showToast('Sesi Google Drive diputus.');
  };

  // Auto-check Google Drive token expiry every minute
  useEffect(() => {
    if (!driveToken || !driveTokenExp) return;
    const remaining = driveTokenExp - Date.now();
    if (remaining <= 0) {
      disconnectGoogleDrive();
      return;
    }
    const timer = setTimeout(() => {
      setDriveToken('');
      setDriveTokenExp(0);
      try {
        localStorage.removeItem('loominook_drive_token');
        localStorage.removeItem('loominook_drive_token_exp');
      } catch {}
      showToast('Sesi Google Drive berakhir (1 jam). Klik Connect untuk menyambungkan kembali.');
    }, remaining);
    return () => clearTimeout(timer);
  }, [driveToken, driveTokenExp]);

  /* ---------------- OPEN BOOK IN READING ROOM ---------------- */
  const openInReader = (bookId, targetPage = null) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const p = targetPage || target.page || 1;
    setActiveBookId(bookId);
    setCurrentPage(p);
    setInsideQuery('');
    setPage('reader');
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, lastOpened: Date.now(), page: p } : b))
    );
    setHistory((prev) => [
      { id: 'h-' + Date.now(), bookId: target.id, bookTitle: target.title, page: p, openedAt: Date.now() },
      ...prev.filter((h) => h.bookId !== target.id).slice(0, 29),
    ]);
  };

  /* ---------------- READER ENGINE LOADING ---------------- */
  const renderPdfPages = async (docObj, pageNum, isSingle, zoomPct) => {
    if (!docObj || !pdfContainerRef.current) return;
    const container = pdfContainerRef.current;
    container.innerHTML = '';
    const count = isSingle ? 1 : 2;
    const scaleFactor = (zoomPct || 100) / 100;

    for (let i = 0; i < count; i++) {
      const n = pageNum + i;
      if (n > docObj.numPages) break;
      const pdfPage = await docObj.getPage(n);
      const baseViewport = pdfPage.getViewport({ scale: 1 });
      const availW = Math.max(260, (container.clientWidth / count) - 18);
      const fitScale = Math.min(2.2, (availW / baseViewport.width) * scaleFactor);
      const viewport = pdfPage.getViewport({ scale: fitScale });

      const wrap = document.createElement('div');
      wrap.style.cssText = 'background:#fff;display:flex;justify-content:center;align-items:flex-start;overflow:auto;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,0.12);';
      const canvas = document.createElement('canvas');
      const dpr = window.devicePixelRatio || 1;
      canvas.width = viewport.width * dpr;
      canvas.height = viewport.height * dpr;
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wrap.appendChild(canvas);
      container.appendChild(wrap);
      await pdfPage.render({ canvasContext: ctx, viewport }).promise;
    }
  };

  useEffect(() => {
    if (page !== 'reader' || !activeBook) return;
    let cancelled = false;

    const loadBookFile = async () => {
      pdfDocRef.current = null;
      if (epubRenditionRef.current) {
        try { epubRenditionRef.current.destroy(); } catch {}
        epubRenditionRef.current = null;
      }
      epubBookRef.current = null;
      setReaderNotice('');
      setSearchIndex([]);

      let fileBlob = null;
      try {
        const cached = await idbGet(activeBook.id);
        if (cached?.fileBlob) fileBlob = cached.fileBlob;
      } catch {}

      if (!fileBlob && activeBook.driveFileId && driveToken) {
        try {
          setReaderNotice('Mengunduh file dari Google Drive...');
          fileBlob = await downloadFileFromDrive(driveToken, activeBook.driveFileId);
          await idbPut({ id: activeBook.id, fileBlob });
          setReaderNotice('');
        } catch {
          setReaderNotice('Gagal mengunduh dari Google Drive. Pastikan Anda sudah login di Settings.');
        }
      }

      if (cancelled) return;

      if (fileBlob && activeBook.format === 'PDF' && window.pdfjsLib) {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          const buf = await fileBlob.arrayBuffer();
          const docObj = await window.pdfjsLib.getDocument({ data: buf }).promise;
          if (cancelled) return;
          pdfDocRef.current = docObj;
          setReaderEngine('pdf');
          setBooks((prev) =>
            prev.map((b) => (b.id === activeBook.id ? { ...b, totalPages: docObj.numPages } : b))
          );
          const safePage = Math.min(currentPage || 1, docObj.numPages);
          setCurrentPage(safePage);
          setTimeout(() => renderPdfPages(docObj, safePage, singlePage, zoom), 40);

          // Index PDF text for in-document search
          const idx = [];
          for (let n = 1; n <= docObj.numPages; n++) {
            const p = await docObj.getPage(n);
            const tc = await p.getTextContent();
            idx.push({ page: n, text: tc.items.map((x) => x.str).join(' ') });
          }
          if (!cancelled) setSearchIndex(idx);
          return;
        } catch (err) {
          console.error(err);
          setReaderNotice('File PDF tidak dapat dibuka. Menampilkan pratinjau sampel.');
        }
      }

      if (fileBlob && activeBook.format === 'EPUB' && window.ePub) {
        try {
          setReaderEngine('epub');
          setTimeout(async () => {
            if (!epubContainerRef.current || cancelled) return;
            epubContainerRef.current.innerHTML = '';
            const epub = window.ePub(fileBlob);
            epubBookRef.current = epub;
            const rend = epub.renderTo(epubContainerRef.current, {
              width: '100%',
              height: 520,
              spread: singlePage ? 'none' : 'auto',
              flow: 'paginated',
            });
            epubRenditionRef.current = rend;
            await rend.display();

            const items = epub.spine?.spineItems || [];
            const idx = [];
            let pNum = 1;
            for (const sec of items) {
              try {
                await sec.load(epub.load.bind(epub));
                const txt = sec.document?.body?.textContent || '';
                idx.push({ page: pNum++, text: txt, href: sec.href });
                sec.unload();
              } catch {}
            }
            if (!cancelled) setSearchIndex(idx);
          }, 60);
          return;
        } catch (err) {
          console.error(err);
          setReaderNotice('File EPUB tidak dapat dibuka. Menampilkan pratinjau sampel.');
        }
      }

      // Fallback Sample Flipbook
      setReaderEngine('sample');
      setSearchIndex(
        SAMPLE_CHAPTERS.map((ch, i) => ({
          page: i * 10 + 1,
          title: ch.title,
          text: `${ch.title}. ${ch.text}`,
        }))
      );
    };

    loadBookFile();
    return () => {
      cancelled = true;
    };
  }, [page, activeBookId, driveToken]);

  // Re-render PDF on page / layout / zoom / fullscreen change
  useEffect(() => {
    if (readerEngine === 'pdf' && pdfDocRef.current) {
      const t = setTimeout(() => {
        renderPdfPages(pdfDocRef.current, currentPage, singlePage, zoom);
      }, 60);
      return () => clearTimeout(t);
    }
  }, [readerEngine, currentPage, singlePage, zoom, isFullscreen]);

  // Sync current page note input
  useEffect(() => {
    if (!activeBook) return;
    const found = notes.find((n) => n.bookId === activeBook.id && n.page === currentPage);
    setPageNoteInput(found ? found.text : '');
  }, [activeBook, currentPage, notes]);

  const updateReadingProgress = (newPage) => {
    if (!activeBook) return;
    const total = activeBook.totalPages || 200;
    const clamped = Math.max(1, Math.min(total, newPage));
    setCurrentPage(clamped);
    setFlipTick((t) => t + 1);
    const pct = Math.min(100, Math.round((clamped / total) * 100));
    setBooks((prev) =>
      prev.map((b) =>
        b.id === activeBook.id
          ? {
              ...b,
              page: clamped,
              progress: pct,
              status: pct >= 100 ? 'Completed' : 'Reading',
              lastOpened: Date.now(),
            }
          : b
      )
    );
  };

  const turnPage = (dir) => {
    if (readerEngine === 'epub' && epubRenditionRef.current) {
      if (dir > 0) epubRenditionRef.current.next();
      else epubRenditionRef.current.prev();
      updateReadingProgress(currentPage + dir);
      return;
    }
    const step = singlePage ? 1 : 2;
    updateReadingProgress(currentPage + dir * step);
  };

  const addBookmarkHere = () => {
    if (!activeBook) return;
    const exists = bookmarks.some(
      (bm) => bm.bookId === activeBook.id && bm.page === currentPage
    );
    if (exists) {
      showToast(`Halaman ${currentPage} sudah ada di My Bookmark.`);
      return;
    }
    const label =
      readerEngine === 'sample'
        ? SAMPLE_CHAPTERS[(currentPage - 1) % SAMPLE_CHAPTERS.length].title
        : `Ditandai pada halaman ${currentPage}`;
    setBookmarks((prev) => [
      {
        id: 'bm-' + Date.now(),
        bookId: activeBook.id,
        bookTitle: activeBook.title,
        page: currentPage,
        label,
        date: Date.now(),
      },
      ...prev,
    ]);
    showToast(`Halaman ${currentPage} disimpan ke My Bookmark.`);
  };

  const savePageNote = () => {
    if (!activeBook) return;
    const txt = pageNoteInput.trim();
    if (!txt) {
      showToast('Tulis catatan terlebih dahulu sebelum menyimpan.');
      return;
    }
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.bookId === activeBook.id && n.page === currentPage);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], text: txt, date: Date.now() };
        return copy;
      }
      return [
        {
          id: 'note-' + Date.now(),
          bookId: activeBook.id,
          bookTitle: activeBook.title,
          page: currentPage,
          text: txt,
          date: Date.now(),
        },
        ...prev,
      ];
    });
    showToast('Catatan bacaan berhasil disimpan.');
  };

  const toggleFavorite = (bookId) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, favorite: !b.favorite } : b))
    );
  };

  /* ---------------- SEARCH INSIDE BOOK ---------------- */
  const insideHits = useMemo(() => {
    const q = insideQuery.trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    for (const item of searchIndex) {
      const txt = item.text || '';
      const pos = txt.toLowerCase().indexOf(q);
      if (pos >= 0) {
        const start = Math.max(0, pos - 55);
        const end = Math.min(txt.length, pos + q.length + 85);
        hits.push({
          ...item,
          snippet: (start > 0 ? '…' : '') + txt.slice(start, end).replace(/\s+/g, ' '),
        });
      }
    }
    return hits.slice(0, 30);
  }, [insideQuery, searchIndex]);

  /* ---------------- BOOK ADD / EDIT / MOVE / REMOVE ---------------- */
  const openAddBookModal = () => {
    setEditingBook(null);
    setFormFile(null);
    setFormCoverFile(null);
    setFormTitle('');
    setFormAuthor('');
    setFormPublisher('');
    setFormYear('');
    setFormDescription('');
    setFormCategory('Fiction & Novels');
    setFormTags('');
    setFormStatus('To Read');
    setFormFormat('PDF');
    setFormShelves(['s-fiction']);
    setFormDriveLink('');
    setBookModalOpen(true);
  };

  const openEditBookModal = (book) => {
    setEditingBook(book);
    setFormFile(null);
    setFormCoverFile(null);
    setFormTitle(book.title || '');
    setFormAuthor(book.author || '');
    setFormPublisher(book.publisher || '');
    setFormYear(book.year || '');
    setFormDescription(book.description || '');
    setFormCategory(book.category || 'Fiction & Novels');
    setFormTags((book.tags || []).join(', '));
    setFormStatus(book.status || 'To Read');
    setFormFormat(book.format || 'PDF');
    setFormShelves(book.shelves || []);
    setFormDriveLink(book.driveFileId || '');
    setBookModalOpen(true);
  };

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormFile(file);
    const isEpub = file.name.toLowerCase().endsWith('.epub');
    setFormFormat(isEpub ? 'EPUB' : 'PDF');
    if (!formTitle) {
      setFormTitle(file.name.replace(/\.[^.]+$/, ''));
    }

    // Automatic PDF metadata extraction
    if (!isEpub && window.pdfjsLib) {
      try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const buf = await file.arrayBuffer();
        const docObj = await window.pdfjsLib.getDocument({ data: buf }).promise;
        const meta = await docObj.getMetadata().catch(() => null);
        if (meta?.info?.Title) setFormTitle(meta.info.Title);
        if (meta?.info?.Author) setFormAuthor(meta.info.Author);
      } catch {}
    }
  };

  const handleBookFormSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setIsUploading(true);

    try {
      const id = editingBook ? editingBook.id : 'book-' + Date.now();
      let driveFileId = extractDriveId(formDriveLink) || editingBook?.driveFileId || '';
      let coverDataUrl = editingBook?.coverUrl || '';

      if (formCoverFile) {
        coverDataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(formCoverFile);
        });
      }

      if (formFile) {
        await idbPut({ id, fileBlob: formFile });
        if (driveToken) {
          try {
            const uploaded = await uploadFileToDrive(driveToken, formFile, driveFolderId);
            driveFileId = uploaded.id;
          } catch (err) {
            console.warn('Drive upload fallback to local:', err);
            showToast('Tersimpan lokal (upload Google Drive gagal, cek koneksi).');
          }
        }
      }

      const tagsArr = formTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      if (editingBook) {
        setBooks((prev) =>
          prev.map((b) =>
            b.id === editingBook.id
              ? {
                  ...b,
                  title: formTitle.trim(),
                  author: formAuthor.trim() || 'Unknown Author',
                  publisher: formPublisher.trim(),
                  year: formYear.trim(),
                  description: formDescription.trim(),
                  category: formCategory,
                  tags: tagsArr,
                  status: formStatus,
                  format: formFormat,
                  shelves: formShelves,
                  coverUrl: coverDataUrl,
                  driveFileId,
                }
              : b
          )
        );
        showToast('Informasi buku berhasil diperbarui.');
      } else {
        const newBook = {
          id,
          title: formTitle.trim(),
          author: formAuthor.trim() || 'Unknown Author',
          publisher: formPublisher.trim(),
          year: formYear.trim(),
          description: formDescription.trim(),
          category: formCategory,
          tags: tagsArr,
          format: formFormat,
          color: COVER_COLORS[books.length % COVER_COLORS.length],
          status: formStatus,
          progress: formStatus === 'Completed' ? 100 : 0,
          page: 1,
          totalPages: 100,
          favorite: false,
          shelves: formShelves.length ? formShelves : ['s-fiction'],
          coverUrl: coverDataUrl,
          driveFileId,
          addedAt: Date.now(),
          lastOpened: Date.now(),
          sample: !formFile && !driveFileId,
        };
        setBooks((prev) => [newBook, ...prev]);
        showToast(
          driveFileId
            ? 'Buku ditambahkan & disimpan ke Google Drive!'
            : 'Buku baru ditambahkan ke LoomiNook.'
        );
      }
      setBookModalOpen(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveBook = async (book) => {
    if (!window.confirm(`Hapus "${book.title}" secara permanen dari LoomiNook?`)) return;
    await idbDelete(book.id);
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    setBookmarks((prev) => prev.filter((bm) => bm.bookId !== book.id));
    setNotes((prev) => prev.filter((n) => n.bookId !== book.id));
    setHistory((prev) => prev.filter((h) => h.bookId !== book.id));
    showToast(`"${book.title}" telah dihapus.`);
  };

  const toggleBookShelf = (bookId, shelfId) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const curr = b.shelves || [];
        const next = curr.includes(shelfId)
          ? curr.filter((x) => x !== shelfId)
          : [...curr, shelfId];
        return { ...b, shelves: next };
      })
    );
  };

  /* ---------------- SHELF CRUD ---------------- */
  const openCreateShelfModal = () => {
    setEditingShelf(null);
    setShelfName('');
    setShelfDesc('');
    setShelfIcon('🌿');
    setShelfColor('#E6ECE2');
    setShelfModalOpen(true);
  };

  const openEditShelfModal = (shelf) => {
    setEditingShelf(shelf);
    setShelfName(shelf.name);
    setShelfDesc(shelf.desc || '');
    setShelfIcon(shelf.icon || '🌿');
    setShelfColor(shelf.color || '#E6ECE2');
    setShelfModalOpen(true);
  };

  const handleShelfSubmit = (e) => {
    e.preventDefault();
    if (!shelfName.trim()) return;
    if (editingShelf) {
      setShelves((prev) =>
        prev.map((s) =>
          s.id === editingShelf.id
            ? { ...s, name: shelfName.trim(), desc: shelfDesc.trim(), icon: shelfIcon, color: shelfColor }
            : s
        )
      );
      showToast('Rak buku diperbarui.');
    } else {
      setShelves((prev) => [
        ...prev,
        {
          id: 'shelf-' + Date.now(),
          name: shelfName.trim(),
          desc: shelfDesc.trim() || 'Koleksi buku pilihan',
          icon: shelfIcon,
          color: shelfColor,
          category: shelfName.trim(),
        },
      ]);
      showToast('Rak baru berhasil dibuat.');
    }
    setShelfModalOpen(false);
  };

  const deleteShelf = (shelf) => {
    if (!window.confirm(`Hapus rak "${shelf.name}"? Buku di dalamnya tetap aman di My Books.`)) return;
    setShelves((prev) => prev.filter((s) => s.id !== shelf.id));
    setBooks((prev) =>
      prev.map((b) => ({ ...b, shelves: (b.shelves || []).filter((id) => id !== shelf.id) }))
    );
    showToast(`Rak "${shelf.name}" dihapus.`);
  };

  /* ---------------- FILTERED CATALOG ---------------- */
  const uniqueAuthors = useMemo(() => {
    return ['All', ...Array.from(new Set(books.map((b) => b.author).filter(Boolean)))];
  }, [books]);

  const uniqueCategories = useMemo(() => {
    return ['All', ...Array.from(new Set([...shelves.map((s) => s.name), ...books.map((b) => b.category)].filter(Boolean)))];
  }, [books, shelves]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books
      .filter((b) => {
        if (shelfFilterId && !(b.shelves || []).includes(shelfFilterId)) return false;
        if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
        if (authorFilter !== 'All' && b.author !== authorFilter) return false;
        if (statusFilter !== 'All' && b.status !== statusFilter) return false;
        if (q) {
          const hay = `${b.title} ${b.author} ${b.category} ${(b.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'lastOpened') return (b.lastOpened || 0) - (a.lastOpened || 0);
        return (b.addedAt || 0) - (a.addedAt || 0);
      });
  }, [books, shelfFilterId, categoryFilter, authorFilter, statusFilter, searchQuery, sortBy]);

  /* ---------------- STATS & BOOKMARK SUMMARY ---------------- */
  const stats = useMemo(() => {
    const completed = books.filter((b) => b.status === 'Completed').length;
    const reading = books.filter((b) => b.status === 'Reading').length;
    const favs = books.filter((b) => b.favorite).length;
    const pagesRead = books.reduce((sum, b) => sum + (b.page || 0), 0);
    return { total: books.length, reading, completed, favs, pagesRead };
  }, [books]);

  const filteredBookmarks = useMemo(() => {
    const q = bmSearch.trim().toLowerCase();
    return bookmarks.filter((bm) => {
      const book = books.find((b) => b.id === bm.bookId);
      if (bmShelfFilter !== 'All' && !(book?.shelves || []).includes(bmShelfFilter)) return false;
      if (q) {
        const hay = `${bm.bookTitle} ${bm.label} ${book?.author || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookmarks, books, bmSearch, bmShelfFilter]);

  /* ---------------- EXPORT / IMPORT / RESET ---------------- */
  const exportBackup = () => {
    const payload = {
      app: 'LoomiNook',
      exportedAt: new Date().toISOString(),
      books,
      shelves,
      notes,
      bookmarks,
      history,
      readingGoal,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'loominook-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Backup metadata loominook-backup.json berhasil diunduh.');
  };

  const resetDemo = async () => {
    if (!window.confirm('Reset seluruh data ke konten demo awal?')) return;
    await idbClear();
    setBooks(DEMO_BOOKS);
    setShelves(DEFAULT_SHELVES);
    setNotes([]);
    setBookmarks([]);
    setHistory([]);
    setActiveBookId('demo-1');
    setPage('home');
    showToast('Data demo berhasil dipulihkan.');
  };

  /* ---------------- BOOK CARD RENDERER ---------------- */
  const renderBookCard = (book, listMode = false) => {
    const isMenuOpen = openMenuBookId === book.id;
    return (
      <div key={book.id} className={`book-card ${listMode ? 'list-mode' : ''}`}>
        <div
          className="book-cover-3d"
          style={
            book.coverUrl
              ? { backgroundImage: `url(${book.coverUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
              : { background: book.color || '#214F51' }
          }
          onClick={() => openInReaderWithMobileDefault(book.id)}
        >
          <span className="cover-format-pill">{book.format || 'PDF'}</span>
          {book.driveFileId && <span className="cover-drive-pill">☁ Drive</span>}
          {!book.coverUrl && (
            <>
              <div className="cover-title-text">{book.title}</div>
              <div className="cover-author-text">{book.author}</div>
            </>
          )}
        </div>

        <div className="book-info-body">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <h3 className="book-info-title" title={book.title}>{book.title}</h3>
            <button
              className="text-link"
              style={{ padding: 2, fontSize: 16, color: book.favorite ? '#C75842' : '#B5A898' }}
              onClick={() => toggleFavorite(book.id)}
              title="Favorite"
            >
              {book.favorite ? '♥' : '♡'}
            </button>
          </div>
          <p className="book-info-author">{book.author}</p>

          <div className="book-tags-row">
            <span className="mini-pill">{book.category}</span>
            <span className="mini-pill">{book.status}</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${book.progress || 0}%` }} />
          </div>

          <div className="book-actions-row">
            <button
              className="btn btn-read btn-sm"
              onClick={() => openInReaderWithMobileDefault(book.id)}
            >
              📖 Read
            </button>

            <div className="kebab-wrap" onClick={(e) => e.stopPropagation()}>
              <button
                className="kebab-btn"
                aria-label="Opsi buku"
                onClick={() => setOpenMenuBookId(isMenuOpen ? null : book.id)}
              >
                ⋮
              </button>
              {isMenuOpen && (
                <div className="kebab-menu">
                  <button
                    onClick={() => {
                      setOpenMenuBookId(null);
                      setMoveModalBook(book);
                    }}
                  >
                    ⇄ Move
                  </button>
                  <button
                    onClick={() => {
                      setOpenMenuBookId(null);
                      openEditBookModal(book);
                    }}
                  >
                    ✎ Edit
                  </button>
                  <button
                    className="danger"
                    onClick={() => {
                      setOpenMenuBookId(null);
                      handleRemoveBook(book);
                    }}
                  >
                    🗑 Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ---------------- PAGE HEADINGS ---------------- */
  const PAGE_META = {
    home: ['Welcome to LoomiNook', 'A Little Space for All Your Books.'],
    books: ['My Books', 'Your complete personal e-book catalog.'],
    shelves: ['My Shelves', 'Explore and organize your illustrated wooden bookshelves.'],
    reader: ['Reading Room', 'A cozy flip-book sanctuary for quiet reading.'],
    bookmarks: ['My Bookmark', 'Daftar bacaan terakhir beserta halaman yang Anda tandai.'],
    favorites: ['Favorites', 'Treasured stories you keep close to heart.'],
    notes: ['Reading Notes', 'Personal reflections, quotes, and highlights.'],
    history: ['Reading History', 'Timeline of recently opened books.'],
    insights: ['Reading Insights', 'Track your reading rhythm and annual goal.'],
    settings: ['Settings & Cloud Hosting', 'Manage Google Drive storage, Cloud Sync, and backups.'],
  };

  const activeShelfObj = shelves.find((s) => s.id === shelfFilterId);

  return (
    <div className={`app-shell ${isFullscreen ? 'fullscreen-active' : ''}`}>
      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="brand-box">
          <div className="brand-logo-wrap">
            <LoomiNookLogo />
          </div>
          <div>
            <div className="brand-title">LoomiNook</div>
            <div className="brand-tagline">A Little Space for All Your Books.</div>
          </div>
        </div>

        <div>
          <div className="nav-section-label">My Library</div>
          <nav className="nav-list">
            {[
              ['home', '⌂', 'Home'],
              ['books', '📚', 'My Books', books.length],
              ['shelves', '🪵', 'My Shelves', shelves.length],
              ['reader', '📖', 'Reading Room'],
            ].map(([id, icon, label, badge]) => (
              <button
                key={id}
                className={`nav-item ${page === id ? 'active' : ''}`}
                onClick={() => {
                  setPage(id);
                  setMobileMenuOpen(false);
                }}
              >
                <span>{icon}</span>
                <span>{label}</span>
                {badge !== undefined && <span className="nav-badge">{badge}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div>
          <div className="nav-section-label">My Activity</div>
          <nav className="nav-list">
            {[
              ['bookmarks', '🔖', 'My Bookmark', bookmarks.length],
              ['favorites', '♡', 'Favorites', stats.favs],
              ['notes', '✎', 'Reading Notes', notes.length],
              ['history', '🕒', 'Reading History'],
              ['insights', '📊', 'Reading Insights'],
            ].map(([id, icon, label, badge]) => (
              <button
                key={id}
                className={`nav-item ${page === id ? 'active' : ''}`}
                onClick={() => {
                  setPage(id);
                  setMobileMenuOpen(false);
                }}
              >
                <span>{icon}</span>
                <span>{label}</span>
                {badge !== undefined && <span className="nav-badge">{badge}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            className={`nav-item ${page === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setPage('settings');
              setMobileMenuOpen(false);
            }}
          >
            <span>⚙</span>
            <span>Settings</span>
          </button>
          <div className="cozy-card-side">
            <strong>☕ Cozy Reading Nook</strong>
            <span>
              {driveToken
                ? 'Google Drive terhubung. PDF & EPUB aman di cloud.'
                : 'Hubungkan Google Drive di Settings untuk simpan PDF di cloud.'}
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              ☰
            </button>
            <div className="topbar-title">
              <h1>{PAGE_META[page][0]}</h1>
              <p>{PAGE_META[page][1]}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="cloud-pill" title="Status Sinkronisasi">
              <span className={`cloud-dot ${cloudStatus}`} />
              <span>{cloudStatus === 'synced' ? 'Cloud Synced' : 'Local Ready'}</span>
            </div>
            <div className="avatar-badge">R</div>
          </div>
        </header>

        {/* ---------------- PAGE: HOME ---------------- */}
        {page === 'home' && (
          <div>
            <section className="hero-banner">
              <div className="hero-copy">
                <span className="hero-eyebrow">✦ LoomiNook Personal Library</span>
                <h2>Welcome to Your Little Library.</h2>
                <p>
                  Every book opens a new world. Collect stories, discover ideas, and enjoy your
                  reading journey in a cozy paper-cut sanctuary.
                </p>
                <div className="hero-search">
                  <span>🔍</span>
                  <input
                    placeholder="Search your books, authors, or tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setPage('books');
                    }}
                  />
                  <button className="btn btn-primary btn-sm" onClick={() => setPage('books')}>
                    Search
                  </button>
                </div>
              </div>
              <div className="hero-art-frame">
                <PaperCutLibraryHero />
              </div>
            </section>

            <div className="stats-grid">
              {[
                ['📚', stats.total, 'Total Books', '#EFE7D6', () => setPage('books')],
                ['📖', stats.reading, 'Currently Reading', '#E6ECE2', () => { setStatusFilter('Reading'); setPage('books'); }],
                ['✓', stats.completed, 'Completed Books', '#DFECEC', () => { setStatusFilter('Completed'); setPage('books'); }],
                ['♡', stats.favs, 'Favorite Books', '#F3E1E0', () => setPage('favorites')],
              ].map(([icon, val, label, bg, onClick]) => (
                <div key={label} className="stat-card" style={{ background: bg }} onClick={onClick}>
                  <div className="stat-icon-3d">{icon}</div>
                  <div>
                    <strong>{val}</strong>
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="section-head">
              <div>
                <h2>Continue Reading</h2>
                <p>Pick up right where you left off.</p>
              </div>
              <button className="text-link" onClick={() => setPage('reader')}>
                Open Reading Room →
              </button>
            </div>
            <div className="continue-grid">
              {books
                .filter((b) => b.status === 'Reading')
                .slice(0, 3)
                .map((b) => (
                  <div key={b.id} className="continue-card">
                    <div
                      className="book-cover-3d"
                      style={{
                        width: 78,
                        height: 108,
                        padding: 8,
                        background: b.coverUrl ? `url(${b.coverUrl}) center/cover` : b.color,
                      }}
                      onClick={() => openInReaderWithMobileDefault(b.id)}
                    >
                      {!b.coverUrl && (
                        <span className="cover-title-text" style={{ fontSize: 11 }}>
                          {b.title}
                        </span>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 className="book-info-title">{b.title}</h3>
                      <p className="book-info-author">{b.author}</p>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 11,
                          color: 'var(--muted)',
                          marginTop: 6,
                        }}
                      >
                        <span>
                          Page {b.page || 1} of {b.totalPages || 200}
                        </span>
                        <strong style={{ color: 'var(--teal)' }}>{b.progress || 0}%</strong>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${b.progress || 0}%` }} />
                      </div>
                      <button
                        className="btn btn-read btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={() => openInReaderWithMobileDefault(b.id)}
                      >
                        Continue Reading →
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            <div className="section-head">
              <div>
                <h2>My Shelves</h2>
                <p>Your illustrated wooden bookshelf collections.</p>
              </div>
              <button className="text-link" onClick={() => setPage('shelves')}>
                Explore all shelves →
              </button>
            </div>
            <div className="shelves-3d-grid">
              {shelves.slice(0, 4).map((shelf) => {
                const shelfBooks = books.filter((b) => (b.shelves || []).includes(shelf.id));
                return (
                  <div key={shelf.id} className="shelf-3d-cabinet">
                    <div
                      className="shelf-wood-stage"
                      style={{ background: shelf.color }}
                      onClick={() => {
                        setShelfFilterId(shelf.id);
                        setPage('books');
                      }}
                    >
                      <div className="shelf-spines-row">
                        {shelfBooks.slice(0, 7).map((sb, idx) => (
                          <div
                            key={sb.id}
                            className="book-spine-3d"
                            title={sb.title}
                            style={{
                              height: `${62 + ((idx * 13) % 24)}px`,
                              background: sb.color || COVER_COLORS[idx % COVER_COLORS.length],
                            }}
                          />
                        ))}
                        <span className="shelf-plant-decor">{shelf.icon}</span>
                      </div>
                      <div className="shelf-wood-plank" />
                    </div>
                    <div className="shelf-meta-row">
                      <div>
                        <h3>{shelf.name}</h3>
                        <p>{shelfBooks.length} books</p>
                      </div>
                      <button
                        className="text-link"
                        onClick={() => {
                          setShelfFilterId(shelf.id);
                          setPage('books');
                        }}
                      >
                        Open →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="section-head">
              <div>
                <h2>Recently Added</h2>
                <p>Newest treasures in your personal collection.</p>
              </div>
              <button className="text-link" onClick={() => setPage('books')}>
                See All →
              </button>
            </div>
            <div className="book-grid">
              {books.slice(0, 5).map((b) => renderBookCard(b, false))}
            </div>
          </div>
        )}

        {/* ---------------- PAGE: MY BOOKS ---------------- */}
        {page === 'books' && (
          <div>
            <div className="section-head" style={{ marginTop: 0 }}>
              <div>
                <h2>
                  {activeShelfObj ? `Shelf: ${activeShelfObj.icon} ${activeShelfObj.name}` : 'All Digital Books'}
                </h2>
                <p>
                  {activeShelfObj
                    ? activeShelfObj.desc
                    : 'Browse, filter, organize, and read your personal e-books.'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {activeShelfObj && (
                  <button className="btn btn-outline" onClick={() => setShelfFilterId('')}>
                    ✕ Show All Shelves
                  </button>
                )}
                <button
                  className="btn btn-outline"
                  onClick={() => setViewMode((v) => (v === 'grid' ? 'list' : 'grid'))}
                >
                  {viewMode === 'grid' ? '☰ List View' : '▦ Grid View'}
                </button>
                <button className="btn btn-primary" onClick={openAddBookModal}>
                  ＋ Add New Book
                </button>
              </div>
            </div>

            <div className="toolbar-bar">
              <div className="filter-group" style={{ flex: 1 }}>
                <input
                  className="input-control"
                  style={{ minWidth: 220, flex: 1 }}
                  placeholder="Search title, author, category, or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="select-control"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {uniqueCategories.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'All Categories' : c}
                    </option>
                  ))}
                </select>
                <select
                  className="select-control"
                  value={authorFilter}
                  onChange={(e) => setAuthorFilter(e.target.value)}
                >
                  {uniqueAuthors.map((a) => (
                    <option key={a} value={a}>
                      {a === 'All' ? 'All Authors' : a}
                    </option>
                  ))}
                </select>
                <select
                  className="select-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="addedAt">Sort: Date Added</option>
                  <option value="lastOpened">Sort: Last Opened</option>
                  <option value="title">Sort: Title (A–Z)</option>
                </select>
              </div>
              <div className="filter-group">
                {['All', 'Reading', 'To Read', 'Completed'].map((st) => (
                  <button
                    key={st}
                    className={`chip ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="panel-card" style={{ textAlign: 'center', padding: 42 }}>
                <div style={{ fontSize: 34 }}>📚</div>
                <h3>No books match your filter</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>
                  Try clearing your filters or upload a new PDF/EPUB to LoomiNook.
                </p>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'book-grid' : 'book-list'}>
                {filteredBooks.map((b) => renderBookCard(b, viewMode === 'list'))}
              </div>
            )}
          </div>
        )}

        {/* ---------------- PAGE: MY SHELVES ---------------- */}
        {page === 'shelves' && (
          <div>
            <div className="section-head" style={{ marginTop: 0 }}>
              <div>
                <h2>Your 3D Wooden Bookshelves</h2>
                <p>Click any shelf to open its books, or create custom collections.</p>
              </div>
              <button className="btn btn-primary" onClick={openCreateShelfModal}>
                ＋ Create New Shelf
              </button>
            </div>

            <div className="shelves-3d-grid">
              {shelves.map((shelf) => {
                const shelfBooks = books.filter((b) => (b.shelves || []).includes(shelf.id));
                return (
                  <div key={shelf.id} className="shelf-3d-cabinet">
                    <div
                      className="shelf-wood-stage"
                      style={{ background: shelf.color }}
                      onClick={() => {
                        setShelfFilterId(shelf.id);
                        setPage('books');
                      }}
                    >
                      <div className="shelf-spines-row">
                        {shelfBooks.slice(0, 8).map((sb, idx) => (
                          <div
                            key={sb.id}
                            className="book-spine-3d"
                            title={sb.title}
                            style={{
                              height: `${60 + ((idx * 15) % 28)}px`,
                              background: sb.color || COVER_COLORS[idx % COVER_COLORS.length],
                            }}
                          />
                        ))}
                        {shelfBooks.length === 0 && (
                          <span style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>
                            Rak masih kosong
                          </span>
                        )}
                        <span className="shelf-plant-decor">{shelf.icon}</span>
                      </div>
                      <div className="shelf-wood-plank" />
                    </div>
                    <div className="shelf-meta-row">
                      <div>
                        <h3>{shelf.name}</h3>
                        <p>{shelf.desc}</p>
                        <small style={{ color: 'var(--teal)', fontWeight: 700 }}>
                          {shelfBooks.length} books
                        </small>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                      <button
                        className="btn btn-soft btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          setShelfFilterId(shelf.id);
                          setPage('books');
                        }}
                      >
                        Open Shelf
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openEditShelfModal(shelf)}
                      >
                        ✎
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ color: '#B94A48' }}
                        onClick={() => deleteShelf(shelf)}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- PAGE: READING ROOM ---------------- */}
        {page === 'reader' && activeBook && (
          <div className={`reader-layout ${isFullscreen ? 'is-fullscreen-layout' : ''}`}>
            <div
              ref={readerStageRef}
              className={`reader-stage-card ${isFullscreen ? `is-fullscreen theme-${paperTheme}` : ''}`}
            >
              <div
                className="reader-header-bar"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 14,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--line)',
                }}
              >
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: isFullscreen ? 17 : 20,
                      color: isFullscreen && paperTheme === 'dark' ? '#F5F0E8' : 'var(--teal-dark)',
                    }}
                  >
                    {activeBook.title}
                  </h2>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                    {activeBook.author} · {activeBook.format}
                    {activeBook.driveFileId ? ' · ☁ Google Drive' : ''}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  {!isFullscreen && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => setMoveModalBook(activeBook)}>
                        ⇄ Move Shelf
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => setPickBookOpen(true)}>
                        Change Book ▾
                      </button>
                    </>
                  )}
                  <button
                    className={`btn btn-sm ${isFullscreen ? 'btn-danger' : 'btn-fullscreen'}`}
                    onClick={toggleFullscreen}
                    title={isFullscreen ? 'Keluar dari Full Screen' : 'Buka Mode Full Screen'}
                  >
                    {isFullscreen ? '✕ Exit Full Screen' : '⛶ Full Screen'}
                  </button>
                </div>
              </div>

              <div className="reader-toolbar">
                <button
                  className={`chip ${!singlePage ? 'active' : ''}`}
                  onClick={() => handleSelectPageMode(false)}
                  title="Double Page (otomatis Landscape di HP)"
                >
                  📖 Double Page
                </button>
                <button
                  className={`chip ${singlePage ? 'active' : ''}`}
                  onClick={() => handleSelectPageMode(true)}
                  title="Single Page (Portrait di HP)"
                >
                  📄 Single Page
                </button>
                <span className="orientation-badge">
                  {singlePage ? '📱 Portrait' : '📱 Landscape'}
                </span>
                <span style={{ flex: 1 }} />
                {['light', 'sepia', 'dark'].map((th) => (
                  <button
                    key={th}
                    className={`chip ${paperTheme === th ? 'active' : ''}`}
                    onClick={() => setPaperTheme(th)}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {th}
                  </button>
                ))}
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setZoom((z) => Math.max(70, z - 10))}
                >
                  −
                </button>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{zoom}%</span>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setZoom((z) => Math.min(160, z + 10))}
                >
                  ＋
                </button>
                {isFullscreen && (
                  <>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={addBookmarkHere}
                      title="Tandai halaman ini"
                    >
                      🔖
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={exitFullscreen}
                      title="Keluar Full Screen"
                    >
                      ✕
                    </button>
                  </>
                )}
              </div>

              {readerNotice && (
                <div
                  style={{
                    background: '#E6ECE2',
                    color: '#2F5233',
                    padding: '10px 14px',
                    borderRadius: 12,
                    fontSize: 12.5,
                    marginBottom: 12,
                  }}
                >
                  {readerNotice}
                </div>
              )}

              <div
                className={`viewer-frame theme-${paperTheme}`}
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartXRef.current === null) return;
                  const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
                  const diff = endX - touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (Math.abs(diff) > 55) {
                    if (diff < 0) turnPage(1);
                    else turnPage(-1);
                  }
                }}
              >
                <div className="viewer-scroll-area">
                  {readerEngine === 'pdf' && (
                    <div
                      ref={pdfContainerRef}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: singlePage ? '1fr' : '1fr 1fr',
                        gap: 8,
                        minHeight: isFullscreen ? '100%' : 420,
                      }}
                    />
                  )}

                  {readerEngine === 'epub' && (
                    <div
                      ref={epubContainerRef}
                      style={{
                        height: isFullscreen ? '100%' : 520,
                        minHeight: isFullscreen ? 320 : 520,
                        background: paperTheme === 'dark' ? '#2C3130' : '#F4E8D2',
                        borderRadius: 8,
                        overflow: 'hidden',
                      }}
                    />
                  )}

                  {readerEngine === 'sample' && (
                    <div
                      key={flipTick}
                      className={`flip-spread ${singlePage ? 'single' : 'double'} flip-page-anim`}
                      style={{ fontSize: `${zoom}%` }}
                    >
                      {[0, ...(singlePage ? [] : [1])].map((offset) => {
                        const pNum = currentPage + offset;
                        const ch = SAMPLE_CHAPTERS[(Math.max(1, pNum) - 1) % SAMPLE_CHAPTERS.length];
                        return (
                          <article key={offset} className="flip-page">
                            <div
                              style={{
                                fontSize: 10,
                                letterSpacing: 1.5,
                                textTransform: 'uppercase',
                                opacity: 0.65,
                                marginBottom: 18,
                              }}
                            >
                              {activeBook.title}
                            </div>
                            <h3 style={{ fontSize: 22, margin: '0 0 16px' }}>
                              <HighlightedText text={ch.title} query={insideQuery} />
                            </h3>
                            <div className="paper-text">
                              <HighlightedText text={ch.text} query={insideQuery} />
                            </div>
                            <div
                              style={{
                                marginTop: 'auto',
                                paddingTop: 20,
                                textAlign: 'center',
                                fontSize: 12,
                                opacity: 0.65,
                              }}
                            >
                              {pNum}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div
                  className="reader-pagination-bar"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    marginTop: 14,
                  }}
                >
                  <button className="btn btn-outline btn-sm" onClick={() => turnPage(-1)}>
                    ← Previous
                  </button>
                  <span
                    style={{
                      background: 'var(--white)',
                      padding: '7px 14px',
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--teal-dark)',
                    }}
                  >
                    {singlePage
                      ? `Page ${currentPage} / ${activeBook.totalPages || 200}`
                      : `Pages ${currentPage}–${Math.min(activeBook.totalPages || 200, currentPage + 1)} / ${activeBook.totalPages || 200}`}
                  </span>
                  <button className="btn btn-outline btn-sm" onClick={() => turnPage(1)}>
                    Next →
                  </button>
                </div>
              </div>

              <div
                className="reader-progress-bar-wrap"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginTop: 14,
                  fontSize: 12,
                  color: 'var(--muted)',
                }}
              >
                <span>Reading Progress</span>
                <div className="progress-track" style={{ flex: 1, margin: 0 }}>
                  <div className="progress-fill" style={{ width: `${activeBook.progress || 0}%` }} />
                </div>
                <strong style={{ color: 'var(--teal-dark)' }}>{activeBook.progress || 0}%</strong>
              </div>
            </div>

            {/* READER SIDEBAR (disembunyikan saat Full Screen) */}
            {!isFullscreen && (
            <aside className="reader-sidebar">
              <div className="panel-card">
                <h3>🔍 Search Inside Book</h3>
                <input
                  className="input-control"
                  style={{ width: '100%' }}
                  placeholder="Cari kata di PDF / EPUB ini..."
                  value={insideQuery}
                  onChange={(e) => setInsideQuery(e.target.value)}
                />
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                  {insideQuery.trim()
                    ? `${insideHits.length} kecocokan ditemukan`
                    : `${searchIndex.length} halaman/bagian siap dicari.`}
                </div>
                <div style={{ maxHeight: 220, overflowY: 'auto', marginTop: 6 }}>
                  {insideHits.map((hit, i) => (
                    <button
                      key={i}
                      className="search-hit"
                      onClick={() => {
                        if (hit.href && epubRenditionRef.current) {
                          epubRenditionRef.current.display(hit.href);
                        }
                        updateReadingProgress(hit.page);
                      }}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--teal)' }}>
                        Halaman {hit.page} →
                      </div>
                      <div style={{ marginTop: 3, lineHeight: 1.45 }}>
                        <HighlightedText text={hit.snippet} query={insideQuery} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="panel-card">
                <h3>🔖 Bookmark Page</h3>
                <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 10px' }}>
                  Tandai halaman terakhir agar muncul di tab <strong>My Bookmark</strong>.
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                  onClick={addBookmarkHere}
                >
                  🔖 Tandai Halaman {currentPage}
                </button>
              </div>

              <div className="panel-card">
                <h3>✎ Note for Page {currentPage}</h3>
                <textarea
                  className="textarea-control"
                  style={{ width: '100%', minHeight: 84 }}
                  placeholder="Tulis kutipan atau refleksi untuk halaman ini..."
                  value={pageNoteInput}
                  onChange={(e) => setPageNoteInput(e.target.value)}
                />
                <button
                  className="btn btn-read btn-sm"
                  style={{ width: '100%', marginTop: 8 }}
                  onClick={savePageNote}
                >
                  Save Note
                </button>
              </div>
            </aside>
            )}
          </div>
        )}

        {/* ---------------- PAGE: MY BOOKMARK ---------------- */}
        {page === 'bookmarks' && (
          <div>
            <div className="toolbar-bar">
              <input
                className="input-control"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Cari judul buku atau catatan bookmark..."
                value={bmSearch}
                onChange={(e) => setBmSearch(e.target.value)}
              />
              <select
                className="select-control"
                value={bmShelfFilter}
                onChange={(e) => setBmShelfFilter(e.target.value)}
              >
                <option value="All">Semua Rak</option>
                {shelves.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.icon} {s.name}
                  </option>
                ))}
              </select>
            </div>

            {filteredBookmarks.length === 0 ? (
              <div className="panel-card" style={{ textAlign: 'center', padding: 42 }}>
                <div style={{ fontSize: 34 }}>🔖</div>
                <h3>Belum ada bookmark tersimpan</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Buka buku di Reading Room lalu klik tombol <strong>Tandai Halaman</strong>.
                </p>
              </div>
            ) : (
              <div className="book-list">
                {filteredBookmarks.map((bm) => {
                  const book = books.find((b) => b.id === bm.bookId);
                  return (
                    <div key={bm.id} className="continue-card">
                      <div
                        className="book-cover-3d"
                        style={{
                          width: 68,
                          height: 94,
                          padding: 6,
                          background: book?.coverUrl
                            ? `url(${book.coverUrl}) center/cover`
                            : book?.color || '#214F51',
                        }}
                      >
                        {!book?.coverUrl && (
                          <span className="cover-title-text" style={{ fontSize: 10 }}>
                            {bm.bookTitle}
                          </span>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 className="book-info-title">{bm.bookTitle}</h3>
                        <p className="book-info-author">
                          {book?.author || 'Personal Library'} · Ditandai pada{' '}
                          <strong style={{ color: 'var(--teal)' }}>Halaman {bm.page}</strong>
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--muted)', margin: '5px 0' }}>
                          {bm.label} · {new Date(bm.date).toLocaleString('id-ID')}
                        </p>
                        {book && (
                          <div className="progress-track" style={{ maxWidth: 280 }}>
                            <div className="progress-fill" style={{ width: `${book.progress || 0}%` }} />
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-read btn-sm"
                          onClick={() => openInReaderWithMobileDefault(bm.bookId, bm.page)}
                        >
                          Lanjut Baca Hal. {bm.page} →
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          style={{ color: '#B94A48' }}
                          onClick={() =>
                            setBookmarks((prev) => prev.filter((x) => x.id !== bm.id))
                          }
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ---------------- PAGE: FAVORITES ---------------- */}
        {page === 'favorites' && (
          <div className="book-grid">
            {books.filter((b) => b.favorite).length === 0 ? (
              <div className="panel-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40 }}>
                <h3>No favorites yet</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>
                  Click the heart icon (♡) on any book to keep it here.
                </p>
              </div>
            ) : (
              books.filter((b) => b.favorite).map((b) => renderBookCard(b, false))
            )}
          </div>
        )}

        {/* ---------------- PAGE: READING NOTES ---------------- */}
        {page === 'notes' && (
          <div className="book-list">
            {notes.length === 0 ? (
              <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
                <h3>Your Reading Journal Starts Here</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>
                  Save reflections from the Reading Room sidebar to see them collected here.
                </p>
              </div>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>
                      {n.bookTitle} · Page {n.page}
                    </strong>
                    <button
                      className="text-link"
                      onClick={() => openInReader(n.bookId, n.page)}
                    >
                      Open Page →
                    </button>
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.65, margin: '8px 0' }}>{n.text}</p>
                  <small style={{ color: 'var(--muted)' }}>
                    {new Date(n.date).toLocaleString('id-ID')}
                  </small>
                </div>
              ))
            )}
          </div>
        )}

        {/* ---------------- PAGE: READING HISTORY ---------------- */}
        {page === 'history' && (
          <div className="book-list">
            {history.length === 0 ? (
              <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
                <h3>No reading history yet</h3>
              </div>
            ) : (
              history.map((h) => (
                <div
                  key={h.id}
                  className="panel-card"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div>
                    <strong>{h.bookTitle}</strong>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                      Last page: {h.page} · Opened {new Date(h.openedAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <button
                    className="btn btn-read btn-sm"
                    onClick={() => openInReader(h.bookId, h.page)}
                  >
                    Open →
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ---------------- PAGE: READING INSIGHTS ---------------- */}
        {page === 'insights' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="stats-grid" style={{ marginTop: 0 }}>
              <div className="stat-card" style={{ background: '#DFECEC' }}>
                <div className="stat-icon-3d">🏆</div>
                <div>
                  <strong>{stats.completed}</strong>
                  <span>Books Completed</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: '#EFE7D6' }}>
                <div className="stat-icon-3d">📄</div>
                <div>
                  <strong>{stats.pagesRead}</strong>
                  <span>Pages Tracked</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: '#E6ECE2' }}>
                <div className="stat-icon-3d">🔖</div>
                <div>
                  <strong>{bookmarks.length}</strong>
                  <span>Bookmarks Saved</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: '#F3E5DE' }}>
                <div className="stat-icon-3d">✎</div>
                <div>
                  <strong>{notes.length}</strong>
                  <span>Journal Notes</span>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h3>Annual Reading Goal</h3>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
                    {stats.completed} of {readingGoal} books completed ({Math.min(100, Math.round((stats.completed / Math.max(1, readingGoal)) * 100))}%)
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Target:</label>
                  <input
                    type="number"
                    min="1"
                    max="200"
                    className="input-control"
                    style={{ width: 80 }}
                    value={readingGoal}
                    onChange={(e) => setReadingGoal(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
              </div>
              <div className="progress-track" style={{ height: 11, marginTop: 14 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, Math.round((stats.completed / Math.max(1, readingGoal)) * 100))}%` }}
                />
              </div>
            </div>

            <div className="panel-card">
              <h3>Monthly Reading Rhythm</h3>
              <div className="bar-chart">
                {[
                  ['Jul', 45],
                  ['Aug', 62],
                  ['Sep', 54],
                  ['Oct', 80],
                  ['Nov', 72],
                  ['Dec', Math.min(100, 35 + books.length * 8)],
                ].map(([m, h]) => (
                  <div key={m} className="bar-col">
                    <div className="bar-fill" style={{ height: `${h}%` }} />
                    <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{m}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- PAGE: SETTINGS ---------------- */}
        {page === 'settings' && (
          <div style={{ display: 'grid', gap: 16, maxWidth: 760 }}>
            <div className="panel-card">
              <h3>☁ Google Drive PDF & EPUB Storage</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
                Hubungkan Google Drive agar setiap file PDF/EPUB yang Anda tambahkan otomatis
                tersimpan di folder <strong>LoomiNook Library</strong> di Google Drive Anda dan
                dapat dibuka kembali dari perangkat mana saja.
              </p>
              <div className="form-field" style={{ marginTop: 12 }}>
                <label>Google OAuth 2.0 Client ID</label>
                <input
                  className="input-control"
                  placeholder="xxxxxxxxxxxx-xxxxxxxxxxxxxxxx.apps.googleusercontent.com"
                  value={googleClientId}
                  onChange={(e) => {
                    setGoogleClientId(e.target.value);
                    try {
                      localStorage.setItem('loominook_google_client_id', e.target.value.trim());
                    } catch {}
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                <button className="btn btn-primary" onClick={connectGoogleDrive}>
                  ☁ {driveToken ? 'Refresh Sesi Google Drive' : 'Connect Google Drive'}
                </button>
                {driveToken && (
                  <button className="btn btn-outline btn-sm" onClick={disconnectGoogleDrive}>
                    Disconnect
                  </button>
                )}
                <span style={{ fontSize: 12.5, fontWeight: 600, color: driveToken ? 'var(--read-green)' : 'var(--muted)' }}>
                  {driveToken
                    ? `✓ Terhubung ke Google Drive${driveTokenExp ? ` (aktif s.d. ${new Date(driveTokenExp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })})` : ''}`
                    : 'Belum terhubung'}
                </span>
              </div>
            </div>

            <div className="panel-card">
              <h3>🔄 Real-Time Cloud Sync (Firebase Firestore)</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
                Status saat ini:{' '}
                <strong>
                  {isCloudConfigured
                    ? 'Aktif — seluruh perubahan buku, rak, catatan & bookmark otomatis sinkron ke Cloud.'
                    : 'Mode Lokal — isi variabel VITE_FIREBASE_* di file .env (lihat README.md) untuk sinkronisasi lintas perangkat.'}
                </strong>
              </p>
              <div className="form-field" style={{ marginTop: 10 }}>
                <label>Library Workspace ID</label>
                <input
                  className="input-control"
                  value={workspaceId}
                  onChange={(e) => {
                    setWorkspaceId(e.target.value);
                    localStorage.setItem('loominook_workspace', e.target.value);
                  }}
                />
              </div>
            </div>

            <div className="panel-card">
              <h3>📦 Backup & Data Management</h3>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                <button className="btn btn-primary" onClick={openAddBookModal}>
                  ＋ Add New Book
                </button>
                <button className="btn btn-outline" onClick={exportBackup}>
                  ↓ Export Backup JSON
                </button>
                <button className="btn btn-outline" style={{ color: '#B94A48' }} onClick={resetDemo}>
                  ↺ Reset Demo Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAV */}
      {!isFullscreen && (
      <nav className="mobile-bottom-nav">
        {[
          ['home', '⌂', 'Home'],
          ['books', '📚', 'Books'],
          ['shelves', '🪵', 'Shelves'],
          ['reader', '📖', 'Read'],
          ['bookmarks', '🔖', 'Bookmark'],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            className={page === id ? 'active' : ''}
            onClick={() => setPage(id)}
          >
            <span style={{ fontSize: 17 }}>{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      )}

      {/* MODAL: ADD / EDIT BOOK (NO ISBN) */}
      {bookModalOpen && (
        <div className="modal-backdrop" onClick={() => setBookModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>{editingBook ? 'Edit Book Info' : 'Add New Book'}</h2>
              <button className="icon-btn" onClick={() => setBookModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleBookFormSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Upload PDF / EPUB {editingBook ? '(opsional jika ganti file)' : ''}</label>
                  <input
                    type="file"
                    accept=".pdf,.epub,application/pdf,application/epub+zip"
                    className="input-control"
                    onChange={handleFilePicked}
                  />
                </div>
                <div className="form-field full">
                  <label>Atau Link / File ID Google Drive (opsional)</label>
                  <input
                    className="input-control"
                    placeholder="https://drive.google.com/file/d/..."
                    value={formDriveLink}
                    onChange={(e) => setFormDriveLink(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label>Book Title *</label>
                  <input
                    required
                    className="input-control"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. The Secret Garden"
                  />
                </div>
                <div className="form-field">
                  <label>Author</label>
                  <input
                    className="input-control"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    placeholder="Author name"
                  />
                </div>
                <div className="form-field">
                  <label>Publisher</label>
                  <input
                    className="input-control"
                    value={formPublisher}
                    onChange={(e) => setFormPublisher(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label>Publication Year</label>
                  <input
                    className="input-control"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    placeholder="2024"
                  />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <select
                    className="select-control"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    {uniqueCategories
                      .filter((c) => c !== 'All')
                      .map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Reading Status</label>
                  <select
                    className="select-control"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                  >
                    <option value="To Read">To Read</option>
                    <option value="Reading">Reading</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>File Format</label>
                  <select
                    className="select-control"
                    value={formFormat}
                    onChange={(e) => setFormFormat(e.target.value)}
                  >
                    <option value="PDF">PDF</option>
                    <option value="EPUB">EPUB</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Tags (pisahkan koma)</label>
                  <input
                    className="input-control"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="cozy, classic, habits"
                  />
                </div>
                <div className="form-field full">
                  <label>Cover Image (opsional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="input-control"
                    onChange={(e) => setFormCoverFile(e.target.files?.[0] || null)}
                  />
                </div>
                <div className="form-field full">
                  <label>Description</label>
                  <textarea
                    className="textarea-control"
                    rows="2"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Ringkasan singkat buku..."
                  />
                </div>
                <div className="form-field full">
                  <label>Assign to Shelves (bisa pilih lebih dari satu)</label>
                  <div className="shelf-check-grid">
                    {shelves.map((s) => (
                      <label key={s.id} className="shelf-check-item">
                        <input
                          type="checkbox"
                          checked={formShelves.includes(s.id)}
                          onChange={(e) => {
                            if (e.target.checked) setFormShelves((prev) => [...prev, s.id]);
                            else setFormShelves((prev) => prev.filter((id) => id !== s.id));
                          }}
                        />
                        <span>{s.icon} {s.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="btn btn-outline" onClick={() => setBookModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isUploading}>
                  {isUploading ? 'Menyimpan...' : editingBook ? 'Save Changes' : 'Add to LoomiNook'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MOVE BOOK TO SHELVES */}
      {moveModalBook && (
        <div className="modal-backdrop" onClick={() => setMoveModalBook(null)}>
          <div className="modal-box" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>Move to Shelf</h2>
              <button className="icon-btn" onClick={() => setMoveModalBook(null)}>✕</button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0 }}>
              Pilih rak untuk <strong>{moveModalBook.title}</strong> (bisa lebih dari satu rak tanpa duplikasi file):
            </p>
            <div className="shelf-check-grid" style={{ gridTemplateColumns: '1fr' }}>
              {shelves.map((s) => {
                const liveBook = books.find((b) => b.id === moveModalBook.id) || moveModalBook;
                const checked = (liveBook.shelves || []).includes(s.id);
                return (
                  <label key={s.id} className="shelf-check-item">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBookShelf(moveModalBook.id, s.id)}
                    />
                    <span style={{ fontWeight: 600 }}>{s.icon} {s.name}</span>
                  </label>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
              <button
                className="btn btn-primary"
                onClick={() => {
                  setMoveModalBook(null);
                  showToast('Rak buku berhasil diperbarui.');
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE / EDIT SHELF */}
      {shelfModalOpen && (
        <div className="modal-backdrop" onClick={() => setShelfModalOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>{editingShelf ? 'Edit Shelf' : 'Create New Shelf'}</h2>
              <button className="icon-btn" onClick={() => setShelfModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleShelfSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Shelf Name *</label>
                  <input
                    required
                    className="input-control"
                    value={shelfName}
                    onChange={(e) => setShelfName(e.target.value)}
                    placeholder="e.g. Persiapan LPDP"
                  />
                </div>
                <div className="form-field full">
                  <label>Description</label>
                  <input
                    className="input-control"
                    value={shelfDesc}
                    onChange={(e) => setShelfDesc(e.target.value)}
                    placeholder="A cozy shelf for..."
                  />
                </div>
                <div className="form-field">
                  <label>Icon</label>
                  <select className="select-control" value={shelfIcon} onChange={(e) => setShelfIcon(e.target.value)}>
                    {['🌿', '🧸', '📖', '✨', '🎓', '🪙', '💼', '♡', '☕', '🪴'].map((ic) => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Backdrop Color</label>
                  <select className="select-control" value={shelfColor} onChange={(e) => setShelfColor(e.target.value)}>
                    <option value="#E6ECE2">Sage Mist</option>
                    <option value="#F3E5DE">Warm Terracotta</option>
                    <option value="#EFE7D6">Soft Sand</option>
                    <option value="#DFECEC">Teal Whisper</option>
                    <option value="#F3E1E0">Dusty Pink</option>
                    <option value="#E8E3EF">Soft Lavender</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShelfModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingShelf ? 'Save Shelf' : 'Create Shelf'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PICK BOOK FOR READER */}
      {pickBookOpen && (
        <div className="modal-backdrop" onClick={() => setPickBookOpen(false)}>
          <div className="modal-box" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0 }}>Choose a Book to Read</h2>
              <button className="icon-btn" onClick={() => setPickBookOpen(false)}>✕</button>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {books.map((b) => (
                <button
                  key={b.id}
                  className="search-hit"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 0 }}
                  onClick={() => {
                    setPickBookOpen(false);
                    openInReader(b.id);
                  }}
                >
                  <div>
                    <strong>{b.title}</strong>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      {b.author} · {b.format}
                    </div>
                  </div>
                  <span style={{ color: 'var(--teal)', fontWeight: 700 }}>Read →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className="toast-pill">{toastMsg}</div>}
    </div>
  );
}
