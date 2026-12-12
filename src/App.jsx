import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  isCloudConfigured,
  normalizeWorkspaceId,
  subscribeLibraryState,
  saveLibraryState,
} from './firebase';

/* ---------------- DEFAULT DATA ---------------- */
const DEFAULT_SHELVES = [
  { id: 's-self', name: 'Self Development', desc: 'Habits, mindset, and personal growth', icon: '🌿', color: '#E6ECE2' },
  { id: 's-parent', name: 'Parenting', desc: 'Family warmth, gentle parenting & childhood', icon: '🧸', color: '#F3E5DE' },
  { id: 's-fiction', name: 'Fiction & Novels', desc: 'Timeless stories and imaginative worlds', icon: '📖', color: '#EFE7D6' },
  { id: 's-religion', name: 'Religion & Spirituality', desc: 'Peaceful reflections and faith', icon: '✨', color: '#E8E3EF' },
  { id: 's-edu', name: 'Education & Learning', desc: 'Study notes, knowledge & curiosity', icon: '🎓', color: '#DFECEC' },
  { id: 's-biz', name: 'Business & Finance', desc: 'Money wisdom, strategy & entrepreneurship', icon: '🪙', color: '#F2EBD9' },
  { id: 's-career', name: 'Career & Professional Development', desc: 'Leadership, skills & work craft', icon: '💼', color: '#E6E9EE' },
  { id: 's-fav', name: 'Personal Favorites', desc: 'Treasured books kept close to heart', icon: '♡', color: '#F3E1E0' },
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
    rating: 5,
    review: '',
    shelves: ['s-fiction', 's-fav'],
    addedAt: Date.now() - 86400000 * 6,
    lastOpened: Date.now() - 3600000 * 2,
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
    rating: 4,
    review: '',
    shelves: ['s-fiction'],
    addedAt: Date.now() - 86400000 * 5,
    lastOpened: Date.now() - 86400000,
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
    rating: 5,
    review: 'Panduan praktis membangun kebiasaan baik lewat perubahan 1% setiap hari.',
    shelves: ['s-self', 's-career', 's-fav'],
    addedAt: Date.now() - 86400000 * 12,
    lastOpened: Date.now() - 86400000 * 3,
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
    rating: 5,
    review: '',
    shelves: ['s-biz', 's-fav'],
    addedAt: Date.now() - 86400000 * 4,
    lastOpened: Date.now() - 86400000 * 2,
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
    rating: 0,
    review: '',
    shelves: ['s-parent', 's-edu'],
    addedAt: Date.now() - 86400000 * 2,
    lastOpened: Date.now() - 86400000 * 4,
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

const DEMO_COVER_MAP = {
  'demo-1': './images/covers/little-women.jpg',
  'demo-2': './images/covers/secret-garden.jpg',
  'demo-3': './images/covers/atomic-habits.jpg',
  'demo-4': './images/covers/psychology-of-money.jpg',
  'demo-5': './images/covers/whole-brain-child.jpg',
};

function getBookCoverVisual(book) {
  if (!book) return { src: '', isArtTemplate: false };
  if (book.coverUrl) return { src: book.coverUrl, isArtTemplate: false };
  const mapped = DEMO_COVER_MAP[book.id] || '';
  return { src: mapped, isArtTemplate: Boolean(mapped) };
}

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

async function idbCount() {
  try {
    const db = await openIDB();
    return await new Promise((resolve) => {
      const tx = db.transaction('files', 'readonly');
      const req = tx.objectStore('files').count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}

/* ---------------- MEDIA & FORMAT HELPERS ---------------- */
function compressImageToDataUrl(file, maxWidth = 380, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#F6F1E7';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function renderPdfCoverDataUrl(docObj, maxWidth = 360) {
  try {
    const firstPage = await docObj.getPage(1);
    const baseVp = firstPage.getViewport({ scale: 1 });
    const scale = Math.min(1.5, maxWidth / Math.max(1, baseVp.width));
    const vp = firstPage.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await firstPage.render({ canvasContext: ctx, viewport: vp }).promise;
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return '';
  }
}

function formatTimerClock(totalSeconds = 0) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function formatTotalMinutes(totalSeconds = 0) {
  const mins = Math.round((totalSeconds || 0) / 60);
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function computeReadingStreak(sessions = [], history = []) {
  const dayKeys = new Set();
  const addDay = (ts) => {
    if (!ts) return;
    const d = new Date(ts);
    dayKeys.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  };
  sessions.forEach((s) => addDay(s.date));
  history.forEach((h) => addDay(h.openedAt));
  if (dayKeys.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  const keyOf = (dt) => `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
  // Allow streak to start from today or yesterday
  if (!dayKeys.has(keyOf(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dayKeys.has(keyOf(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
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
  if (!res.ok) throw new Error('Gagal memeriksa folder Google Drive');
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
  if (!createRes.ok) throw new Error('Gagal membuat folder LoomiNook Library');
  const created = await createRes.json();
  return created.id || '';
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

/* ---------------- STORYBOOK SVG ICONS & ILLUSTRATIONS ---------------- */
function SvgIcon({ children, size = 17, strokeWidth = 1.8 }) {
  return (
    <span className="svg-icon" aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  );
}

const Icons = {
  Home: (p) => (
    <SvgIcon {...p}>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
      <path d="M10 21v-6h4v6" />
    </SvgIcon>
  ),
  Books: (p) => (
    <SvgIcon {...p}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M9 7h7" />
      <path d="M9 11h5" />
    </SvgIcon>
  ),
  Shelves: (p) => (
    <SvgIcon {...p}>
      <path d="M3 19h18" />
      <path d="M3 11h18" />
      <rect x="5" y="4" width="3" height="7" rx="0.8" />
      <rect x="10" y="5" width="3" height="6" rx="0.8" />
      <path d="M15.5 4.5l2.5 6.5" />
      <rect x="6" y="13" width="3.5" height="6" rx="0.8" />
      <rect x="12" y="12.5" width="3" height="6.5" rx="0.8" />
    </SvgIcon>
  ),
  BookOpen: (p) => (
    <SvgIcon {...p}>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a3 3 0 0 1 2 1 3 3 0 0 1 2-1h5.5A2.5 2.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3.5A1.5 1.5 0 0 1 2 18.5z" />
      <path d="M12 4v17" />
    </SvgIcon>
  ),
  Bookmark: (p) => (
    <SvgIcon {...p}>
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z" />
    </SvgIcon>
  ),
  Heart: ({ filled, ...p }) => (
    <span className="svg-icon" aria-hidden="true">
      <svg
        width={p.size || 17}
        height={p.size || 17}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </span>
  ),
  Feather: (p) => (
    <SvgIcon {...p}>
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </SvgIcon>
  ),
  Clock: (p) => (
    <SvgIcon {...p}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </SvgIcon>
  ),
  Chart: (p) => (
    <SvgIcon {...p}>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="3" y1="20" x2="21" y2="20" />
    </SvgIcon>
  ),
  Settings: (p) => (
    <SvgIcon {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </SvgIcon>
  ),
  Search: (p) => (
    <SvgIcon {...p}>
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </SvgIcon>
  ),
  Plus: (p) => (
    <SvgIcon {...p}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </SvgIcon>
  ),
  Check: (p) => (
    <SvgIcon {...p}>
      <polyline points="20 6 9 17 4 12" />
    </SvgIcon>
  ),
  Sparkles: (p) => (
    <SvgIcon {...p}>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
      <path d="M19 3l.6 1.8L21.4 5.4l-1.8.6L19 7.8l-.6-1.8-1.8-.6 1.8-.6z" />
    </SvgIcon>
  ),
  Cloud: (p) => (
    <SvgIcon {...p}>
      <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    </SvgIcon>
  ),
  Move: (p) => (
    <SvgIcon {...p}>
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </SvgIcon>
  ),
  Edit: (p) => (
    <SvgIcon {...p}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </SvgIcon>
  ),
  Trash: (p) => (
    <SvgIcon {...p}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </SvgIcon>
  ),
  Award: (p) => (
    <SvgIcon {...p}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </SvgIcon>
  ),
  FileText: (p) => (
    <SvgIcon {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </SvgIcon>
  ),
  Maximize: (p) => (
    <SvgIcon {...p}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </SvgIcon>
  ),
  Minimize: (p) => (
    <SvgIcon {...p}>
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" y1="10" x2="21" y2="3" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </SvgIcon>
  ),
  Grid: (p) => (
    <SvgIcon {...p}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </SvgIcon>
  ),
  List: (p) => (
    <SvgIcon {...p}>
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </SvgIcon>
  ),
  Menu: (p) => (
    <SvgIcon {...p}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </SvgIcon>
  ),
  Close: (p) => (
    <SvgIcon {...p}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </SvgIcon>
  ),
  Star: ({ filled, ...p }) => (
    <span className="svg-icon" aria-hidden="true">
      <svg
        width={p.size || 15}
        height={p.size || 15}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    </span>
  ),
  Play: (p) => (
    <SvgIcon {...p}>
      <polygon points="5 3 19 12 5 21 5 3" />
    </SvgIcon>
  ),
  Pause: (p) => (
    <SvgIcon {...p}>
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </SvgIcon>
  ),
  Download: (p) => (
    <SvgIcon {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </SvgIcon>
  ),
  Upload: (p) => (
    <SvgIcon {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </SvgIcon>
  ),
  RotateCcw: (p) => (
    <SvgIcon {...p}>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </SvgIcon>
  ),
  Info: (p) => (
    <SvgIcon {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </SvgIcon>
  ),
  Flame: (p) => (
    <SvgIcon {...p}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </SvgIcon>
  ),
  Timer: (p) => (
    <SvgIcon {...p}>
      <line x1="10" y1="2" x2="14" y2="2" />
      <line x1="12" y1="14" x2="15" y2="11" />
      <circle cx="12" cy="14" r="8" />
    </SvgIcon>
  ),
  User: (p) => (
    <SvgIcon {...p}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </SvgIcon>
  ),
  Refresh: (p) => (
    <SvgIcon {...p}>
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </SvgIcon>
  ),
  ExternalLink: (p) => (
    <SvgIcon {...p}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </SvgIcon>
  ),
};

function LoomiNookLogo() {
  return (
    <img
      src="./images/logo-nook.png"
      alt="LoomiNook Logo"
      className="brand-logo-img"
      width="50"
      height="50"
    />
  );
}

function PaperCutLibraryHero() {
  return (
    <>
      <img
        src="./images/hero-library.jpg"
        alt="Whimsical 3D Paper-Cut Storybook Library Diorama"
        className="hero-art-img"
      />
      <div className="hero-art-glow" />
      <span className="hero-mote m1" />
      <span className="hero-mote m2" />
      <span className="hero-mote m3" />
      <div className="hero-art-caption">
        <Icons.Sparkles size={12} />
        <span>Paper-Cut Sanctuary</span>
      </div>
    </>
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
  const [readingSessions, setReadingSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('loominook_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [readerName, setReaderName] = useState(() => {
    return localStorage.getItem('loominook_reader_name') || 'Reader';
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

  // Bookmark & Notes Filters
  const [bmSearch, setBmSearch] = useState('');
  const [bmShelfFilter, setBmShelfFilter] = useState('All');
  const [notesBookFilter, setNotesBookFilter] = useState('All');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  // Reader State
  const [activeBookId, setActiveBookId] = useState(() => localStorage.getItem('loominook_active') || 'demo-1');
  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const savedBooks = JSON.parse(localStorage.getItem('loominook_books') || 'null') || DEMO_BOOKS;
      const savedId = localStorage.getItem('loominook_active') || 'demo-1';
      const match = savedBooks.find((b) => b.id === savedId) || savedBooks[0];
      return match?.page || 1;
    } catch {
      return 1;
    }
  });
  const [singlePage, setSinglePage] = useState(() => localStorage.getItem('loominook_single_page') === 'true');
  const [paperTheme, setPaperTheme] = useState(() => localStorage.getItem('loominook_theme') || 'sepia');
  const [zoom, setZoom] = useState(() => Number(localStorage.getItem('loominook_zoom') || 100));
  const [flipTick, setFlipTick] = useState(0);
  const [insideQuery, setInsideQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState([]);
  const [readerNotice, setReaderNotice] = useState('');
  const [pageNoteInput, setPageNoteInput] = useState('');
  const [bookmarkLabelInput, setBookmarkLabelInput] = useState('');
  const [readerEngine, setReaderEngine] = useState('sample'); // sample | pdf | epub | iframe
  const [iframeUrl, setIframeUrl] = useState('');
  const [jumpPageInput, setJumpPageInput] = useState('');
  const [notesSearch, setNotesSearch] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reading Session Focus Timer
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const readerStageRef = useRef(null);
  const touchStartXRef = useRef(null);
  const pdfDocRef = useRef(null);
  const pdfContainerRef = useRef(null);
  const pdfRenderSeqRef = useRef(0);
  const pdfRenderTasksRef = useRef([]);
  const epubBookRef = useRef(null);
  const epubRenditionRef = useRef(null);
  const epubContainerRef = useRef(null);

  // Modals
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [detailBookId, setDetailBookId] = useState(null);
  const [moveModalBook, setMoveModalBook] = useState(null);
  const [shelfModalOpen, setShelfModalOpen] = useState(false);
  const [editingShelf, setEditingShelf] = useState(null);
  const [pickBookOpen, setPickBookOpen] = useState(false);

  // Book Form State (NO ISBN!)
  const [formFile, setFormFile] = useState(null);
  const [formCoverFile, setFormCoverFile] = useState(null);
  const [formCoverPreview, setFormCoverPreview] = useState('');
  const [formTotalPages, setFormTotalPages] = useState(0);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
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
  const [workspaceId, setWorkspaceId] = useState(() =>
    normalizeWorkspaceId(localStorage.getItem('loominook_workspace') || 'my-personal-library')
  );
  const [workspaceDraft, setWorkspaceDraft] = useState(() =>
    normalizeWorkspaceId(localStorage.getItem('loominook_workspace') || 'my-personal-library')
  );
  const [cachedFileCount, setCachedFileCount] = useState(0);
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

  // Toast & Sync Refs
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);
  const skipCloudWrite = useRef(false);
  const cloudHydratedRef = useRef(!isCloudConfigured);
  const cloudWriteTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3000);
  }, []);

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) || books[0] || null,
    [books, activeBookId]
  );

  const detailBook = useMemo(
    () => (detailBookId ? books.find((b) => b.id === detailBookId) || null : null),
    [books, detailBookId]
  );

  const readerInitial = useMemo(() => {
    const clean = (readerName || 'Reader').trim();
    return clean ? clean[0].toUpperCase() : 'R';
  }, [readerName]);

  const refreshCachedFileCount = useCallback(async () => {
    const count = await idbCount();
    setCachedFileCount(count);
  }, []);

  useEffect(() => {
    refreshCachedFileCount();
  }, [refreshCachedFileCount]);

  /* ---------------- PERSISTENCE & SAFE CLOUD SYNC ---------------- */
  useEffect(() => {
    try {
      localStorage.setItem('loominook_books', JSON.stringify(books));
      localStorage.setItem('loominook_shelves', JSON.stringify(shelves));
      localStorage.setItem('loominook_notes', JSON.stringify(notes));
      localStorage.setItem('loominook_bookmarks', JSON.stringify(bookmarks));
      localStorage.setItem('loominook_history', JSON.stringify(history));
      localStorage.setItem('loominook_sessions', JSON.stringify(readingSessions));
      localStorage.setItem('loominook_goal', String(readingGoal));
      localStorage.setItem('loominook_reader_name', readerName);
      localStorage.setItem('loominook_active', activeBookId);
      localStorage.setItem('loominook_theme', paperTheme);
      localStorage.setItem('loominook_zoom', String(zoom));
      localStorage.setItem('loominook_single_page', String(singlePage));
    } catch (e) {
      console.warn('LocalStorage save warning:', e);
    }

    // Never overwrite Firestore before the initial remote snapshot hydrates!
    if (!isCloudConfigured || !cloudHydratedRef.current) return;
    if (skipCloudWrite.current) {
      skipCloudWrite.current = false;
      return;
    }

    clearTimeout(cloudWriteTimerRef.current);
    cloudWriteTimerRef.current = setTimeout(() => {
      saveLibraryState(workspaceId, {
        books,
        shelves,
        notes,
        bookmarks,
        history,
        readingSessions,
        readingGoal,
        readerName,
        readerPrefs: { paperTheme, zoom, singlePage },
      })
        .then(() => setCloudStatus('synced'))
        .catch(() => setCloudStatus('local'));
    }, 600);

    return () => clearTimeout(cloudWriteTimerRef.current);
  }, [books, shelves, notes, bookmarks, history, readingSessions, readingGoal, readerName, activeBookId, workspaceId, paperTheme, zoom, singlePage]);

  useEffect(() => {
    if (!isCloudConfigured) return;
    cloudHydratedRef.current = false;
    const unsub = subscribeLibraryState(
      workspaceId,
      ({ exists, data }) => {
        if (exists && data) {
          skipCloudWrite.current = true;
          if (Array.isArray(data.books)) setBooks(data.books);
          if (Array.isArray(data.shelves)) setShelves(data.shelves);
          if (Array.isArray(data.notes)) setNotes(data.notes);
          if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
          if (Array.isArray(data.history)) setHistory(data.history);
          if (Array.isArray(data.readingSessions)) setReadingSessions(data.readingSessions);
          if (typeof data.readingGoal === 'number') setReadingGoal(data.readingGoal);
          if (typeof data.readerName === 'string' && data.readerName.trim()) setReaderName(data.readerName);
          if (data.readerPrefs) {
            if (data.readerPrefs.paperTheme) setPaperTheme(data.readerPrefs.paperTheme);
            if (typeof data.readerPrefs.zoom === 'number') setZoom(data.readerPrefs.zoom);
            if (typeof data.readerPrefs.singlePage === 'boolean') setSinglePage(data.readerPrefs.singlePage);
          }
        }
        cloudHydratedRef.current = true;
        setCloudStatus('synced');
      },
      () => {
        cloudHydratedRef.current = true;
        setCloudStatus('local');
      }
    );
    return () => unsub();
  }, [workspaceId]);

  // Keep currentPage aligned whenever activeBookId switches to a valid book
  useEffect(() => {
    if (activeBook && activeBook.id === activeBookId && typeof activeBook.page === 'number') {
      setCurrentPage((prev) => (prev >= 1 && prev <= (activeBook.totalPages || 9999) ? prev : activeBook.page || 1));
    }
  }, [activeBookId]);

  // Reading Focus Timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const iv = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [timerRunning]);

  // Close kebab menu on outside click & close modals on Escape key
  useEffect(() => {
    const close = () => setOpenMenuBookId(null);
    const onEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (bookModalOpen) setBookModalOpen(false);
      else if (detailBookId) setDetailBookId(null);
      else if (moveModalBook) setMoveModalBook(null);
      else if (shelfModalOpen) setShelfModalOpen(false);
      else if (pickBookOpen) setPickBookOpen(false);
    };
    window.addEventListener('click', close);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('keydown', onEsc);
    };
  }, [bookModalOpen, detailBookId, moveModalBook, shelfModalOpen, pickBookOpen]);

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
      if (readerEngine === 'epub' && epubRenditionRef.current) {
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
      if (readerEngine === 'epub' && epubRenditionRef.current) {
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
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly',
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

  /* ---------------- READER ENGINE LOADING (PDF, EPUB, IFRAME, SAMPLE) ---------------- */
  const applyEpubThemeAndZoom = useCallback((rend, theme, zoomPct) => {
    if (!rend?.themes) return;
    const palette =
      theme === 'dark'
        ? { bg: '#2B3130', fg: '#E8E0D4', link: '#E8D2A4' }
        : theme === 'light'
          ? { bg: '#FFFEFA', fg: '#342B24', link: '#1F4E50' }
          : { bg: '#F5E9D3', fg: '#42362B', link: '#1F4E50' };
    try {
      rend.themes.default({
        body: {
          background: `${palette.bg} !important`,
          color: `${palette.fg} !important`,
          'line-height': '1.8 !important',
          padding: '12px 18px !important',
        },
        'p, div, span, h1, h2, h3, h4, li': {
          color: `${palette.fg} !important`,
        },
        a: {
          color: `${palette.link} !important`,
        },
      });
      rend.themes.fontSize(`${zoomPct || 100}%`);
    } catch {}
  }, []);

  const renderPdfPages = async (docObj, pageNum, isSingle, zoomPct) => {
    if (!docObj || !pdfContainerRef.current) return;
    const seq = ++pdfRenderSeqRef.current;

    // Cancel any in-flight PDF.js render tasks before starting fresh canvases
    for (const task of pdfRenderTasksRef.current) {
      try { task.cancel(); } catch {}
    }
    pdfRenderTasksRef.current = [];

    const container = pdfContainerRef.current;
    container.innerHTML = '';
    const count = isSingle ? 1 : 2;
    const scaleFactor = (zoomPct || 100) / 100;

    for (let i = 0; i < count; i++) {
      if (seq !== pdfRenderSeqRef.current) return;
      const n = pageNum + i;
      if (n > docObj.numPages) break;
      const pdfPage = await docObj.getPage(n);
      if (seq !== pdfRenderSeqRef.current) return;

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

      const renderTask = pdfPage.render({ canvasContext: ctx, viewport });
      pdfRenderTasksRef.current.push(renderTask);
      try {
        await renderTask.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          console.warn('PDF page render warning:', err);
        }
        return;
      }
    }
  };

  useEffect(() => {
    if (page !== 'reader' || !activeBook) {
      // Clean up active EPUB/PDF instances when leaving Reading Room
      if (epubRenditionRef.current) {
        try { epubRenditionRef.current.destroy(); } catch {}
        epubRenditionRef.current = null;
      }
      epubBookRef.current = null;
      return;
    }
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
          refreshCachedFileCount();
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
          if (cancelled) {
            try { docObj.destroy(); } catch {}
            return;
          }
          pdfDocRef.current = docObj;
          setReaderEngine('pdf');
          setBooks((prev) =>
            prev.map((b) => (b.id === activeBook.id ? { ...b, totalPages: docObj.numPages } : b))
          );
          const safePage = Math.max(1, Math.min(activeBook.page || 1, docObj.numPages));
          setCurrentPage(safePage);

          // Index PDF text for in-document search
          const idx = [];
          for (let n = 1; n <= docObj.numPages; n++) {
            if (cancelled) return;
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
              height: '100%',
              spread: singlePage ? 'none' : 'auto',
              flow: 'paginated',
            });
            epubRenditionRef.current = rend;
            applyEpubThemeAndZoom(rend, paperTheme, zoom);

            await epub.ready;
            if (cancelled) return;
            const spineItems = epub.spine?.spineItems || [];
            const totalSpine = Math.max(1, spineItems.length);
            setBooks((prev) =>
              prev.map((b) => (b.id === activeBook.id ? { ...b, totalPages: totalSpine } : b))
            );

            rend.on('relocated', (location) => {
              if (cancelled || !location?.start) return;
              const secIdx = typeof location.start.index === 'number' ? location.start.index + 1 : 1;
              const clamped = Math.max(1, Math.min(totalSpine, secIdx));
              const pct = Math.min(100, Math.round((clamped / totalSpine) * 100));
              setCurrentPage(clamped);
              setBooks((prev) =>
                prev.map((b) =>
                  b.id === activeBook.id
                    ? {
                        ...b,
                        page: clamped,
                        totalPages: totalSpine,
                        progress: pct,
                        status: pct >= 100 ? 'Completed' : 'Reading',
                        lastOpened: Date.now(),
                      }
                    : b
                )
              );
            });

            const startIdx = Math.max(0, Math.min(totalSpine - 1, (activeBook.page || 1) - 1));
            await rend.display(spineItems[startIdx]?.href || undefined);

            const idx = [];
            let pNum = 1;
            for (const sec of spineItems) {
              if (cancelled) return;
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

      // Fallback 1: Google Drive embedded preview iframe (works even before OAuth or for shared links)
      if (activeBook.driveFileId) {
        setIframeUrl(`https://drive.google.com/file/d/${activeBook.driveFileId}/preview`);
        setReaderEngine('iframe');
        if (!driveToken) {
          setReaderNotice('Menampilkan pratinjau Google Drive. Hubungkan Google Drive di Settings untuk mode Flipbook PDF.js & pencarian kata.');
        }
        return;
      }

      // Fallback 2: External URL (direct PDF / web e-book link)
      if (activeBook.externalUrl) {
        setIframeUrl(activeBook.externalUrl);
        setReaderEngine('iframe');
        return;
      }

      // Fallback 3: Sample Flipbook
      setIframeUrl('');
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
      for (const task of pdfRenderTasksRef.current) {
        try { task.cancel(); } catch {}
      }
      pdfRenderTasksRef.current = [];
    };
  }, [page, activeBookId, driveToken]);

  // Re-render PDF cleanly on page / layout / zoom / fullscreen change
  useEffect(() => {
    if (readerEngine === 'pdf' && pdfDocRef.current) {
      const t = setTimeout(() => {
        renderPdfPages(pdfDocRef.current, currentPage, singlePage, zoom);
      }, 50);
      return () => clearTimeout(t);
    }
  }, [readerEngine, currentPage, singlePage, zoom, isFullscreen]);

  // Apply live theme & zoom changes inside EPUB iframe
  useEffect(() => {
    if (readerEngine === 'epub' && epubRenditionRef.current) {
      applyEpubThemeAndZoom(epubRenditionRef.current, paperTheme, zoom);
    }
  }, [readerEngine, paperTheme, zoom, applyEpubThemeAndZoom]);

  // Keyboard shortcuts in Reading Room (←/→ turn page, F fullscreen, B bookmark)
  useEffect(() => {
    if (page !== 'reader' || !activeBook) return;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') turnPage(1);
      else if (e.key === 'ArrowLeft') turnPage(-1);
      else if (e.key.toLowerCase() === 'f') toggleFullscreen();
      else if (e.key.toLowerCase() === 'b') addBookmarkHere();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, currentPage, singlePage, activeBook, readerEngine, isFullscreen, bookmarks]);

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

    // Jump EPUB spine section when user jumps to a page number
    if (readerEngine === 'epub' && epubBookRef.current && epubRenditionRef.current) {
      const targetSec = epubBookRef.current.spine?.spineItems?.[clamped - 1];
      if (targetSec?.href) {
        try { epubRenditionRef.current.display(targetSec.href); } catch {}
      }
    }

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
      return;
    }
    const step = singlePage ? 1 : 2;
    updateReadingProgress(currentPage + dir * step);
  };

  const logReadingSession = () => {
    if (timerSeconds < 10) {
      showToast('Baca minimal 10 detik untuk mencatat sesi baca.');
      return;
    }
    const entry = {
      id: 'sess-' + Date.now(),
      bookId: activeBook?.id || '',
      bookTitle: activeBook?.title || 'LoomiNook Reading',
      seconds: timerSeconds,
      date: Date.now(),
    };
    setReadingSessions((prev) => [entry, ...prev].slice(0, 200));
    setTimerRunning(false);
    setTimerSeconds(0);
    showToast(`Sesi baca (${formatTimerClock(entry.seconds)}) tercatat di Reading Insights!`);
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
    const customLabel = bookmarkLabelInput.trim();
    const label =
      customLabel ||
      (readerEngine === 'sample'
        ? SAMPLE_CHAPTERS[(currentPage - 1) % SAMPLE_CHAPTERS.length].title
        : `Ditandai pada halaman ${currentPage}`);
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
    setBookmarkLabelInput('');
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

  const exportNotesMarkdown = () => {
    if (notes.length === 0) {
      showToast('Belum ada catatan bacaan untuk diekspor.');
      return;
    }
    const lines = [
      `# LoomiNook Reading Notes (${readerName})`,
      `Exported: ${new Date().toLocaleString('id-ID')}`,
      '',
      ...notes.map(
        (n) =>
          `## ${n.bookTitle} — Page ${n.page}\n*${new Date(n.date).toLocaleString('id-ID')}*\n\n${n.text}\n`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'loominook-reading-notes.md';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Reading Notes berhasil diekspor ke Markdown (.md).');
  };

  const toggleFavorite = (bookId) => {
    const hasFavShelf = shelves.some((s) => s.id === 's-fav');
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const nextFav = !b.favorite;
        let nextShelves = b.shelves || [];
        if (hasFavShelf) {
          nextShelves = nextFav
            ? Array.from(new Set([...nextShelves, 's-fav']))
            : nextShelves.filter((id) => id !== 's-fav');
        }
        return { ...b, favorite: nextFav, shelves: nextShelves };
      })
    );
  };

  const updateBookFields = (bookId, patch) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const merged = { ...b, ...patch };
        const total = Math.max(1, Number(merged.totalPages) || 200);
        merged.totalPages = total;
        if (patch.status === 'Completed' && patch.progress === undefined) {
          merged.page = total;
          merged.progress = 100;
        } else if (patch.status === 'To Read' && patch.progress === undefined) {
          merged.page = 1;
          merged.progress = 0;
        } else if (patch.page !== undefined || patch.totalPages !== undefined) {
          const clampedPage = Math.max(1, Math.min(total, Number(merged.page) || 1));
          merged.page = clampedPage;
          merged.progress = Math.min(100, Math.round((clampedPage / total) * 100));
          if (merged.progress >= 100) merged.status = 'Completed';
          else if (merged.progress > 0 && merged.status === 'To Read') merged.status = 'Reading';
        }
        return merged;
      })
    );
  };

  const resetCatalogFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setAuthorFilter('All');
    setStatusFilter('All');
    setShelfFilterId('');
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
    setFormCoverPreview('');
    setFormTotalPages(0);
    setIsDraggingFile(false);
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
    setFormCoverPreview(book.coverUrl || '');
    setFormTotalPages(book.totalPages || 0);
    setIsDraggingFile(false);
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
    setFormDriveLink(book.externalUrl || (book.driveFileId ? `https://drive.google.com/file/d/${book.driveFileId}/view` : ''));
    setBookModalOpen(true);
  };

  const processSelectedBookFile = async (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.epub')) {
      showToast('Format tidak didukung. Pilih file .pdf atau .epub.');
      return;
    }
    setFormFile(file);
    const isEpub = lower.endsWith('.epub');
    setFormFormat(isEpub ? 'EPUB' : 'PDF');
    if (!formTitle) {
      setFormTitle(file.name.replace(/\.[^.]+$/, ''));
    }

    // Automatic PDF metadata, page count, and Page-1 thumbnail cover extraction
    if (!isEpub && window.pdfjsLib) {
      let docObj = null;
      try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const buf = await file.arrayBuffer();
        docObj = await window.pdfjsLib.getDocument({ data: buf }).promise;
        setFormTotalPages(docObj.numPages || 0);
        const meta = await docObj.getMetadata().catch(() => null);
        if (meta?.info?.Title) setFormTitle(meta.info.Title);
        if (meta?.info?.Author) setFormAuthor(meta.info.Author);
        if (!formCoverFile && !formCoverPreview) {
          const thumb = await renderPdfCoverDataUrl(docObj, 360);
          if (thumb) setFormCoverPreview(thumb);
        }
      } catch {
        // ignore extraction errors cleanly
      } finally {
        if (docObj) {
          try { docObj.destroy(); } catch {}
        }
      }
    }
  };

  const handleFilePicked = async (e) => {
    const file = e.target.files?.[0];
    await processSelectedBookFile(file);
  };

  const handleCoverFilePicked = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormCoverFile(file);
    try {
      const compressed = await compressImageToDataUrl(file, 380, 0.82);
      setFormCoverPreview(compressed);
    } catch {
      showToast('Gagal memproses gambar cover.');
    }
  };

  const handleBookFormSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setIsUploading(true);

    try {
      const id = editingBook ? editingBook.id : 'book-' + Date.now();
      const rawLink = formDriveLink.trim();
      let driveFileId = extractDriveId(rawLink);
      // Keep Google Drive links exclusively in driveFileId; store non-Drive links in externalUrl
      let externalUrl = !driveFileId && rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : '';
      let coverDataUrl = formCoverPreview || '';

      if (formCoverFile && !coverDataUrl) {
        try {
          coverDataUrl = await compressImageToDataUrl(formCoverFile, 380, 0.82);
        } catch {}
      }

      if (formFile) {
        await idbPut({ id, fileBlob: formFile });
        refreshCachedFileCount();
        if (driveToken) {
          try {
            const uploaded = await uploadFileToDrive(driveToken, formFile, driveFolderId);
            driveFileId = uploaded.id;
            externalUrl = '';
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
      const nextTitle = formTitle.trim();
      const nextFavorite = formShelves.includes('s-fav') || Boolean(editingBook?.favorite);

      if (editingBook) {
        const totalP = formTotalPages || editingBook.totalPages || 200;
        let nextPage = editingBook.page || 1;
        let nextProgress = editingBook.progress || 0;
        if (formStatus === 'Completed') {
          nextPage = totalP;
          nextProgress = 100;
        } else if (formStatus === 'To Read') {
          nextPage = 1;
          nextProgress = 0;
        }

        setBooks((prev) =>
          prev.map((b) =>
            b.id === editingBook.id
              ? {
                  ...b,
                  title: nextTitle,
                  author: formAuthor.trim() || 'Unknown Author',
                  publisher: formPublisher.trim(),
                  year: formYear.trim(),
                  description: formDescription.trim(),
                  category: formCategory,
                  tags: tagsArr,
                  status: formStatus,
                  page: nextPage,
                  totalPages: totalP,
                  progress: nextProgress,
                  format: formFormat,
                  favorite: nextFavorite,
                  shelves: formShelves,
                  coverUrl: coverDataUrl,
                  driveFileId,
                  externalUrl,
                }
              : b
          )
        );
        // Propagate renamed title to bookmarks, notes, and history
        if (nextTitle !== editingBook.title) {
          setBookmarks((prev) => prev.map((bm) => (bm.bookId === editingBook.id ? { ...bm, bookTitle: nextTitle } : bm)));
          setNotes((prev) => prev.map((n) => (n.bookId === editingBook.id ? { ...n, bookTitle: nextTitle } : n)));
          setHistory((prev) => prev.map((h) => (h.bookId === editingBook.id ? { ...h, bookTitle: nextTitle } : h)));
        }
        showToast('Informasi buku berhasil diperbarui.');
      } else {
        const totalP = formTotalPages || 100;
        const newBook = {
          id,
          title: nextTitle,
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
          page: formStatus === 'Completed' ? totalP : 1,
          totalPages: totalP,
          favorite: formShelves.includes('s-fav'),
          rating: 0,
          review: '',
          shelves: formShelves.length ? formShelves : ['s-fiction'],
          coverUrl: coverDataUrl,
          driveFileId,
          externalUrl,
          addedAt: Date.now(),
          lastOpened: Date.now(),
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
    refreshCachedFileCount();
    const remaining = books.filter((b) => b.id !== book.id);
    setBooks(remaining);
    setBookmarks((prev) => prev.filter((bm) => bm.bookId !== book.id));
    setNotes((prev) => prev.filter((n) => n.bookId !== book.id));
    setHistory((prev) => prev.filter((h) => h.bookId !== book.id));
    if (detailBookId === book.id) setDetailBookId(null);
    if (activeBookId === book.id) {
      const next = remaining[0];
      setActiveBookId(next ? next.id : '');
      setCurrentPage(next?.page || 1);
    }
    showToast(`"${book.title}" telah dihapus.`);
  };

  const toggleBookShelf = (bookId, shelfId) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const curr = b.shelves || [];
        const adding = !curr.includes(shelfId);
        const next = adding ? [...curr, shelfId] : curr.filter((x) => x !== shelfId);
        return {
          ...b,
          shelves: next,
          favorite: shelfId === 's-fav' ? adding : b.favorite,
        };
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
    const pagesRead = books.reduce(
      (sum, b) => sum + (b.status === 'To Read' && !b.progress ? 0 : b.page || 0),
      0
    );
    const totalSeconds = readingSessions.reduce((sum, s) => sum + (s.seconds || 0), 0);
    const streak = computeReadingStreak(readingSessions, history);

    const catMap = {};
    books.forEach((b) => {
      const cat = b.category || 'Uncategorized';
      catMap[cat] = (catMap[cat] || 0) + 1;
    });
    const categoryDistribution = Object.entries(catMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return { total: books.length, reading, completed, favs, pagesRead, totalSeconds, streak, categoryDistribution };
  }, [books, readingSessions, history]);

  const hasActiveCatalogFilters = Boolean(
    searchQuery.trim() || categoryFilter !== 'All' || authorFilter !== 'All' || statusFilter !== 'All' || shelfFilterId
  );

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
  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed.books)) setBooks(parsed.books);
        if (Array.isArray(parsed.shelves)) setShelves(parsed.shelves);
        if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
        if (Array.isArray(parsed.bookmarks)) setBookmarks(parsed.bookmarks);
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
        if (Array.isArray(parsed.readingSessions)) setReadingSessions(parsed.readingSessions);
        if (typeof parsed.readingGoal === 'number') setReadingGoal(parsed.readingGoal);
        if (typeof parsed.readerName === 'string' && parsed.readerName.trim()) setReaderName(parsed.readerName);
        showToast('Backup JSON berhasil dipulihkan!');
      } catch {
        showToast('File backup tidak valid. Pastikan formatnya JSON dari LoomiNook.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportBackup = () => {
    const payload = {
      app: 'LoomiNook',
      version: '6.1',
      exportedAt: new Date().toISOString(),
      readerName,
      books,
      shelves,
      notes,
      bookmarks,
      history,
      readingSessions,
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
    refreshCachedFileCount();
    setBooks(DEMO_BOOKS);
    setShelves(DEFAULT_SHELVES);
    setNotes([]);
    setBookmarks([]);
    setHistory([]);
    setReadingSessions([]);
    setReadingGoal(20);
    setActiveBookId('demo-1');
    setCurrentPage(42);
    resetCatalogFilters();
    setPage('home');
    showToast('Data demo berhasil dipulihkan.');
  };

  const clearLocalFileCache = async () => {
    if (!window.confirm('Bersihkan cache file PDF/EPUB lokal di browser? Metadata buku & file di Google Drive tetap aman.')) return;
    await idbClear();
    refreshCachedFileCount();
    showToast('Cache file lokal berhasil dibersihkan.');
  };

  /* ---------------- BOOK CARD RENDERER ---------------- */
  const renderBookCard = (book, listMode = false) => {
    const isMenuOpen = openMenuBookId === book.id;
    const coverVisual = getBookCoverVisual(book);
    const statusCls =
      book.status === 'Reading'
        ? 'status-reading'
        : book.status === 'Completed'
          ? 'status-completed'
          : '';
    return (
      <div key={book.id} className={`book-card ${listMode ? 'list-mode' : ''}`}>
        <div
          className="book-cover-3d"
          style={{ background: book.color || '#214F51' }}
          onClick={() => openInReaderWithMobileDefault(book.id)}
        >
          {coverVisual.src && (
            <img
              src={coverVisual.src}
              alt={book.title}
              className="book-cover-img"
              loading="lazy"
            />
          )}
          {coverVisual.isArtTemplate && <div className="cover-art-scrim" />}
          <span className="cover-format-pill">{book.format || 'PDF'}</span>
          {book.driveFileId && (
            <span className="cover-drive-pill">
              <Icons.Cloud size={10} /> Drive
            </span>
          )}
          {coverVisual.isArtTemplate ? (
            <div className="cover-art-plate">
              <div className="cover-title-text">{book.title}</div>
              <div className="cover-author-text">{book.author}</div>
            </div>
          ) : (
            !coverVisual.src && (
              <>
                <div className="cover-title-text">{book.title}</div>
                <div className="cover-author-text">{book.author}</div>
              </>
            )
          )}
        </div>

        <div className="book-info-body">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <button
              type="button"
              className="book-title-btn"
              onClick={() => setDetailBookId(book.id)}
              title="Lihat detail, rating & ulasan buku"
            >
              <h3 className="book-info-title">{book.title}</h3>
            </button>
            <button
              className={`fav-heart-btn ${book.favorite ? 'active' : ''}`}
              onClick={() => toggleFavorite(book.id)}
              title="Favorite"
              aria-label="Toggle Favorite"
            >
              <Icons.Heart filled={book.favorite} size={16} />
            </button>
          </div>
          <p className="book-info-author">{book.author}</p>
          {book.rating > 0 && (
            <div className="card-rating-row" aria-label={`Rating ${book.rating} dari 5`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Icons.Star key={star} filled={star <= book.rating} size={12} />
              ))}
            </div>
          )}

          <div className="book-tags-row">
            <span className="mini-pill">{book.category}</span>
            <span className={`mini-pill ${statusCls}`}>{book.status}</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${book.progress || 0}%` }} />
          </div>

          <div className="book-actions-row">
            <button
              className="btn btn-read btn-sm"
              onClick={() => openInReaderWithMobileDefault(book.id)}
            >
              <Icons.BookOpen size={14} /> Read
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
                      setDetailBookId(book.id);
                    }}
                  >
                    <Icons.Info size={14} /> Details
                  </button>
                  <button
                    onClick={() => {
                      setOpenMenuBookId(null);
                      setMoveModalBook(book);
                    }}
                  >
                    <Icons.Move size={14} /> Move
                  </button>
                  <button
                    onClick={() => {
                      setOpenMenuBookId(null);
                      openEditBookModal(book);
                    }}
                  >
                    <Icons.Edit size={14} /> Edit
                  </button>
                  <button
                    className="danger"
                    onClick={() => {
                      setOpenMenuBookId(null);
                      handleRemoveBook(book);
                    }}
                  >
                    <Icons.Trash size={14} /> Remove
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
      {/* MOBILE SIDEBAR BACKDROP */}
      <div
        className={`sidebar-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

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
              ['home', <Icons.Home key="i" />, 'Home'],
              ['books', <Icons.Books key="i" />, 'My Books', books.length],
              ['shelves', <Icons.Shelves key="i" />, 'My Shelves', shelves.length],
              ['reader', <Icons.BookOpen key="i" />, 'Reading Room'],
            ].map(([id, icon, label, badge]) => (
              <button
                key={id}
                className={`nav-item ${page === id ? 'active' : ''}`}
                onClick={() => {
                  if (id === 'books') {
                    setShelfFilterId('');
                    setStatusFilter('All');
                  }
                  setPage(id);
                  setMobileMenuOpen(false);
                }}
              >
                {icon}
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
              ['bookmarks', <Icons.Bookmark key="i" />, 'My Bookmark', bookmarks.length],
              ['favorites', <Icons.Heart key="i" />, 'Favorites', stats.favs],
              ['notes', <Icons.Feather key="i" />, 'Reading Notes', notes.length],
              ['history', <Icons.Clock key="i" />, 'Reading History'],
              ['insights', <Icons.Chart key="i" />, 'Reading Insights'],
            ].map(([id, icon, label, badge]) => (
              <button
                key={id}
                className={`nav-item ${page === id ? 'active' : ''}`}
                onClick={() => {
                  if (id === 'books') {
                    setShelfFilterId('');
                    setStatusFilter('All');
                  }
                  setPage(id);
                  setMobileMenuOpen(false);
                }}
              >
                {icon}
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
            <Icons.Settings />
            <span>Settings</span>
          </button>
          <div
            className="cozy-card-side"
            onClick={() => {
              setPage('settings');
              setMobileMenuOpen(false);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setPage('settings');
                setMobileMenuOpen(false);
              }
            }}
          >
            <div className="cozy-card-art">
              <img src="./images/cozy-nook.jpg" alt="Cozy Reading Nook" />
            </div>
            <div className="cozy-card-body">
              <strong>
                <span className="cozy-lamp-dot" />
                Cozy Reading Nook
              </strong>
              <span>
                {driveToken
                  ? 'Google Drive terhubung. PDF & EPUB aman di cloud.'
                  : 'Hubungkan Google Drive di Settings untuk simpan PDF di cloud.'}
              </span>
            </div>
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
              <Icons.Menu size={18} />
            </button>
            <div className="topbar-title">
              <h1>{PAGE_META[page][0]}</h1>
              <p>{PAGE_META[page][1]}</p>
            </div>
          </div>

          <div className="topbar-right">
            <button className="btn btn-primary btn-sm desktop-only-btn" onClick={openAddBookModal}>
              <Icons.Plus size={15} /> Add Book
            </button>
            <div className="cloud-pill" title="Status Sinkronisasi">
              <span className={`cloud-dot ${cloudStatus}`} />
              <span>{cloudStatus === 'synced' ? 'Cloud Synced' : 'Local Ready'}</span>
            </div>
            <button
              type="button"
              className="avatar-badge"
              style={{ border: '2px solid var(--white)' }}
              title={`Profil: ${readerName} (klik untuk pengaturan)`}
              onClick={() => setPage('settings')}
            >
              {readerInitial}
            </button>
          </div>
        </header>

        {/* ---------------- PAGE: HOME ---------------- */}
        {page === 'home' && (
          <div>
            <section className="hero-banner">
              <div className="hero-copy">
                <span className="hero-eyebrow">
                  <Icons.Sparkles size={12} /> LoomiNook Personal Library
                </span>
                <h2>
                  {readerName && readerName !== 'Reader' ? (
                    <>Welcome back, <em>{readerName}</em>.</>
                  ) : (
                    <>Welcome to Your <em>Little Library</em>.</>
                  )}
                </h2>
                <p>
                  Every book opens a new world. Collect stories, discover ideas, and enjoy your
                  reading journey in a cozy paper-cut sanctuary.
                </p>
                <div className="hero-search">
                  <span style={{ color: 'var(--muted)', display: 'inline-flex' }}>
                    <Icons.Search size={16} />
                  </span>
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
                <div className="hero-quick-actions">
                  <button className="hero-ghost-btn" onClick={openAddBookModal}>
                    <Icons.Plus size={14} /> Add New Book
                  </button>
                  <button className="hero-ghost-btn" onClick={() => setPage('reader')}>
                    <Icons.BookOpen size={14} /> Open Reading Room
                  </button>
                </div>
              </div>
              <div className="hero-art-frame">
                <PaperCutLibraryHero />
              </div>
            </section>

            <div className="stats-grid">
              {[
                [<Icons.Books key="i" size={22} />, stats.total, 'Total Books', 'linear-gradient(145deg, #F4ECDD 0%, #EAE0CD 100%)', '#214F51', () => { resetCatalogFilters(); setPage('books'); }],
                [<Icons.BookOpen key="i" size={22} />, stats.reading, 'Currently Reading', 'linear-gradient(145deg, #ECF2E8 0%, #DFE8DA 100%)', '#477450', () => { resetCatalogFilters(); setStatusFilter('Reading'); setPage('books'); }],
                [<Icons.Check key="i" size={22} />, stats.completed, 'Completed Books', 'linear-gradient(145deg, #E4F0F0 0%, #D6E7E7 100%)', '#1F4E50', () => { resetCatalogFilters(); setStatusFilter('Completed'); setPage('books'); }],
                [<Icons.Heart key="i" filled size={21} />, stats.favs, 'Favorite Books', 'linear-gradient(145deg, #F7E8E7 0%, #EED9D7 100%)', '#C75842', () => setPage('favorites')],
              ].map(([icon, val, label, bg, iconColor, onClick]) => (
                <div key={label} className="stat-card" style={{ background: bg }} onClick={onClick}>
                  <div className="stat-icon-3d" style={{ color: iconColor }}>{icon}</div>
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
                .map((b) => {
                  const coverVisual = getBookCoverVisual(b);
                  return (
                    <div key={b.id} className="continue-card">
                      <div
                        className="book-cover-3d is-compact"
                        style={{
                          width: 82,
                          height: 114,
                          padding: 8,
                          background: b.color || '#214F51',
                        }}
                        onClick={() => openInReaderWithMobileDefault(b.id)}
                      >
                        {coverVisual.src && (
                          <img
                            src={coverVisual.src}
                            alt={b.title}
                            className="book-cover-img"
                            loading="lazy"
                          />
                        )}
                        {coverVisual.isArtTemplate && <div className="cover-art-scrim" />}
                        {coverVisual.isArtTemplate ? (
                          <div className="cover-art-plate">
                            <span className="cover-title-text">{b.title}</span>
                          </div>
                        ) : (
                          !coverVisual.src && (
                            <span className="cover-title-text" style={{ fontSize: 11 }}>
                              {b.title}
                            </span>
                          )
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
                  );
                })}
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
                const previewBooks = shelfBooks.slice(0, 7);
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
                        {previewBooks.map((sb, idx) => (
                          <div
                            key={sb.id}
                            className={`book-spine-3d ${previewBooks.length >= 2 && idx === previewBooks.length - 1 ? 'is-leaning' : ''}`}
                            title={sb.title}
                            style={{
                              width: `${20 + ((idx * 3) % 7)}px`,
                              height: `${64 + ((idx * 13) % 24)}px`,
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
                        <p>{shelfBooks.length} {shelfBooks.length === 1 ? 'book' : 'books'}</p>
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
                  {viewMode === 'grid' ? <><Icons.List size={15} /> List View</> : <><Icons.Grid size={15} /> Grid View</>}
                </button>
                <button className="btn btn-primary" onClick={openAddBookModal}>
                  <Icons.Plus size={15} /> Add New Book
                </button>
              </div>
            </div>

            <div className="toolbar-bar">
              <div className="filter-group" style={{ flex: 1 }}>
                <input
                  className="input-control"
                  style={{ minWidth: 220, flex: 1 }}
                  placeholder="Search title, author, or tags..."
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

            {hasActiveCatalogFilters && (
              <div className="filter-status-bar">
                <span>
                  Menampilkan <strong>{filteredBooks.length}</strong> dari <strong>{books.length}</strong> buku
                </span>
                <button className="text-link" onClick={resetCatalogFilters}>
                  <Icons.RotateCcw size={13} /> Reset Filters
                </button>
              </div>
            )}

            {filteredBooks.length === 0 ? (
              <div className="panel-card empty-state-card">
                <div className="empty-state-medallion">
                  <img src="./images/cozy-nook.jpg" alt="Cozy Nook" />
                </div>
                <h3>No books match your filter</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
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
                <Icons.Plus size={15} /> Create New Shelf
              </button>
            </div>

            <div className="shelves-3d-grid">
              {shelves.map((shelf) => {
                const shelfBooks = books.filter((b) => (b.shelves || []).includes(shelf.id));
                const previewBooks = shelfBooks.slice(0, 8);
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
                        {previewBooks.map((sb, idx) => (
                          <div
                            key={sb.id}
                            className={`book-spine-3d ${previewBooks.length >= 2 && idx === previewBooks.length - 1 ? 'is-leaning' : ''}`}
                            title={sb.title}
                            style={{
                              width: `${20 + ((idx * 3) % 7)}px`,
                              height: `${62 + ((idx * 15) % 26)}px`,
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
                          {shelfBooks.length} {shelfBooks.length === 1 ? 'book' : 'books'}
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
                        title="Edit Shelf"
                        aria-label="Edit Shelf"
                      >
                        <Icons.Edit size={14} />
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ color: '#B94A48' }}
                        onClick={() => deleteShelf(shelf)}
                        title="Delete Shelf"
                        aria-label="Delete Shelf"
                      >
                        <Icons.Trash size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- PAGE: READING ROOM ---------------- */}
        {page === 'reader' && !activeBook && (
          <div className="panel-card empty-state-card">
            <div className="empty-state-medallion">
              <img src="./images/cozy-nook.jpg" alt="Cozy Nook" />
            </div>
            <h3>Belum ada buku di perpustakaan</h3>
            <p style={{ color: 'var(--muted)', fontSize: 13, margin: '0 0 12px' }}>
              Tambahkan buku PDF, EPUB, atau tautan e-book terlebih dahulu untuk mulai membaca di Reading Room.
            </p>
            <button className="btn btn-primary" onClick={openAddBookModal}>
              <Icons.Plus size={15} /> Add New Book
            </button>
          </div>
        )}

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
                  {(activeBook.driveFileId || activeBook.externalUrl) && (
                    <a
                      href={activeBook.externalUrl || `https://drive.google.com/file/d/${activeBook.driveFileId}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      <Icons.ExternalLink size={13} /> Buka Tautan
                    </a>
                  )}
                  {!isFullscreen && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => setDetailBookId(activeBook.id)}>
                        <Icons.Info size={14} /> Info
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => setMoveModalBook(activeBook)}>
                        <Icons.Move size={14} /> Move Shelf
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
                    {isFullscreen ? <><Icons.Minimize size={14} /> Exit Full Screen</> : <><Icons.Maximize size={14} /> Full Screen</>}
                  </button>
                </div>
              </div>

              <div className="reader-toolbar">
                <button
                  className={`chip ${!singlePage ? 'active' : ''}`}
                  onClick={() => handleSelectPageMode(false)}
                  title="Double Page (otomatis Landscape di HP)"
                >
                  <Icons.BookOpen size={13} /> Double Page
                </button>
                <button
                  className={`chip ${singlePage ? 'active' : ''}`}
                  onClick={() => handleSelectPageMode(true)}
                  title="Single Page (Portrait di HP)"
                >
                  <Icons.FileText size={13} /> Single Page
                </button>
                <span className="orientation-badge">
                  {singlePage ? 'Portrait' : 'Landscape'}
                </span>
                <span style={{ flex: 1 }} />
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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
                </div>
                {isFullscreen && (
                  <>
                    <button
                      className="btn btn-soft btn-sm"
                      onClick={addBookmarkHere}
                      title="Tandai halaman ini"
                      aria-label="Bookmark page"
                    >
                      <Icons.Bookmark size={14} />
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={exitFullscreen}
                      title="Keluar Full Screen"
                      aria-label="Exit Full Screen"
                    >
                      <Icons.Close size={14} />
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
                  {readerEngine === 'iframe' && iframeUrl && (
                    <iframe
                      src={iframeUrl}
                      title={activeBook.title}
                      allow="autoplay"
                      style={{
                        width: '100%',
                        height: isFullscreen ? '100%' : 560,
                        minHeight: isFullscreen ? 360 : 560,
                        border: 0,
                        borderRadius: 10,
                        background: '#fff',
                      }}
                    />
                  )}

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
                        const maxP = activeBook.totalPages || 200;
                        const pNum = currentPage + offset;
                        if (offset > 0 && pNum > maxP) {
                          return (
                            <article key={offset} className="flip-page" style={{ justifyContent: 'center', alignItems: 'center', opacity: 0.55 }}>
                              <div style={{ fontSize: 13, fontStyle: 'italic' }}>— Akhir Buku —</div>
                            </article>
                          );
                        }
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
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const p = parseInt(jumpPageInput, 10);
                      if (!isNaN(p) && p >= 1) {
                        updateReadingProgress(p);
                        setJumpPageInput('');
                      }
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <input
                      type="number"
                      min="1"
                      max={activeBook.totalPages || 9999}
                      placeholder="Hal."
                      value={jumpPageInput}
                      onChange={(e) => setJumpPageInput(e.target.value)}
                      className="input-control"
                      style={{ width: 64, padding: '5px 8px', fontSize: 12 }}
                    />
                    <button type="submit" className="btn btn-soft btn-sm">Go</button>
                  </form>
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
              {!isFullscreen && (
                <div className="kbd-hint">
                  <span>Shortcuts:</span>
                  <kbd>←</kbd><kbd>→</kbd><span>Pindah halaman</span>
                  <span>·</span>
                  <kbd>F</kbd><span>Full Screen</span>
                  <span>·</span>
                  <kbd>B</kbd><span>Bookmark</span>
                </div>
              )}
            </div>

            {/* READER SIDEBAR (disembunyikan saat Full Screen) */}
            {!isFullscreen && (
            <aside className="reader-sidebar">
              <div className="panel-card timer-card">
                <h3><Icons.Timer size={16} /> Reading Focus Timer</h3>
                <div className="timer-readout">{formatTimerClock(timerSeconds)}</div>
                <div className="timer-actions">
                  <button
                    className="btn btn-sm timer-btn-light"
                    onClick={() => setTimerRunning((r) => !r)}
                  >
                    {timerRunning ? <><Icons.Pause size={13} /> Pause</> : <><Icons.Play size={13} /> {timerSeconds > 0 ? 'Resume' : 'Start'}</>}
                  </button>
                  {timerSeconds > 0 && (
                    <>
                      <button className="btn btn-sm timer-btn-ghost" onClick={logReadingSession}>
                        <Icons.Check size={13} /> Simpan Sesi
                      </button>
                      <button
                        className="btn btn-sm timer-btn-ghost"
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerSeconds(0);
                        }}
                        title="Reset timer"
                        aria-label="Reset timer"
                      >
                        <Icons.RotateCcw size={13} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="panel-card">
                <h3><Icons.Search size={16} /> Search Inside Book</h3>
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
                <h3><Icons.Bookmark size={16} /> Bookmark Page</h3>
                <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>
                  Tandai halaman terakhir agar muncul di tab <strong>My Bookmark</strong>.
                </p>
                <input
                  className="input-control"
                  style={{ width: '100%', marginBottom: 8 }}
                  placeholder="Label opsional (mis. Kutipan favorit)"
                  value={bookmarkLabelInput}
                  onChange={(e) => setBookmarkLabelInput(e.target.value)}
                />
                <button
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                  onClick={addBookmarkHere}
                >
                  <Icons.Bookmark size={14} /> Tandai Halaman {currentPage}
                </button>
              </div>

              <div className="panel-card">
                <h3><Icons.Feather size={16} /> Note for Page {currentPage}</h3>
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
              <div className="panel-card empty-state-card">
                <div className="empty-state-medallion">
                  <Icons.Bookmark size={28} />
                </div>
                <h3>Belum ada bookmark tersimpan</h3>
                <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                  Buka buku di Reading Room lalu klik tombol <strong>Tandai Halaman</strong>.
                </p>
              </div>
            ) : (
              <div className="book-list">
                {filteredBookmarks.map((bm) => {
                  const book = books.find((b) => b.id === bm.bookId);
                  const coverVisual = getBookCoverVisual(book);
                  return (
                    <div key={bm.id} className="continue-card">
                      <div
                        className="book-cover-3d is-compact"
                        style={{
                          width: 70,
                          height: 98,
                          padding: 6,
                          background: book?.color || '#214F51',
                        }}
                        onClick={() => openInReaderWithMobileDefault(bm.bookId, bm.page)}
                      >
                        {coverVisual.src && (
                          <img
                            src={coverVisual.src}
                            alt={bm.bookTitle}
                            className="book-cover-img"
                            loading="lazy"
                          />
                        )}
                        {coverVisual.isArtTemplate && <div className="cover-art-scrim" />}
                        {coverVisual.isArtTemplate ? (
                          <div className="cover-art-plate">
                            <span className="cover-title-text">{bm.bookTitle}</span>
                          </div>
                        ) : (
                          !coverVisual.src && (
                            <span className="cover-title-text" style={{ fontSize: 10 }}>
                              {bm.bookTitle}
                            </span>
                          )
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
              <div className="panel-card empty-state-card" style={{ gridColumn: '1 / -1' }}>
                <div className="empty-state-medallion" style={{ color: '#C75842' }}>
                  <Icons.Heart size={26} />
                </div>
                <h3>No favorites yet</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
                  Click the heart icon on any book to keep it here.
                </p>
              </div>
            ) : (
              books.filter((b) => b.favorite).map((b) => renderBookCard(b, false))
            )}
          </div>
        )}

        {/* ---------------- PAGE: READING NOTES ---------------- */}
        {page === 'notes' && (
          <div>
            <div className="toolbar-bar">
              <div className="filter-group" style={{ flex: 1 }}>
                <input
                  className="input-control"
                  style={{ flex: 1, minWidth: 220 }}
                  placeholder="Cari catatan berdasarkan judul buku atau isi refleksi..."
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                />
                <select
                  className="select-control"
                  value={notesBookFilter}
                  onChange={(e) => setNotesBookFilter(e.target.value)}
                >
                  <option value="All">Semua Buku</option>
                  {Array.from(new Set(notes.map((n) => n.bookTitle))).map((title) => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>
              <button className="btn btn-outline btn-sm" onClick={exportNotesMarkdown}>
                <Icons.Download size={14} /> Export Notes (.md)
              </button>
            </div>
            <div className="book-list">
              {(() => {
                const visibleNotes = notes.filter((n) => {
                  if (notesBookFilter !== 'All' && n.bookTitle !== notesBookFilter) return false;
                  const q = notesSearch.trim().toLowerCase();
                  if (!q) return true;
                  return `${n.bookTitle} ${n.text}`.toLowerCase().includes(q);
                });
                if (visibleNotes.length === 0) {
                  return (
                    <div className="panel-card empty-state-card">
                      <div className="empty-state-medallion">
                        <Icons.Feather size={26} />
                      </div>
                      <h3>Your Reading Journal Starts Here</h3>
                      <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
                        Save reflections from the Reading Room sidebar to see them collected here.
                      </p>
                    </div>
                  );
                }
                return visibleNotes.map((n) => {
                  const isEditing = editingNoteId === n.id;
                  return (
                    <div key={n.id} className="panel-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>
                          {n.bookTitle} · Page {n.page}
                        </strong>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <button
                            className="text-link"
                            onClick={() => openInReaderWithMobileDefault(n.bookId, n.page)}
                          >
                            Open Page →
                          </button>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              if (isEditing) {
                                setEditingNoteId(null);
                              } else {
                                setEditingNoteId(n.id);
                                setEditingNoteText(n.text);
                              }
                            }}
                            title="Edit catatan"
                            aria-label="Edit catatan"
                          >
                            <Icons.Edit size={14} />
                          </button>
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ color: '#B94A48' }}
                            onClick={() => {
                              setNotes((prev) => prev.filter((x) => x.id !== n.id));
                              showToast('Catatan dihapus.');
                            }}
                            title="Hapus catatan"
                            aria-label="Hapus catatan"
                          >
                            <Icons.Trash size={14} />
                          </button>
                        </div>
                      </div>
                      {isEditing ? (
                        <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                          <textarea
                            className="textarea-control"
                            rows="3"
                            value={editingNoteText}
                            onChange={(e) => setEditingNoteText(e.target.value)}
                          />
                          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                            <button className="btn btn-outline btn-sm" onClick={() => setEditingNoteId(null)}>
                              Cancel
                            </button>
                            <button
                              className="btn btn-read btn-sm"
                              onClick={() => {
                                const trimmed = editingNoteText.trim();
                                if (!trimmed) return;
                                setNotes((prev) =>
                                  prev.map((x) => (x.id === n.id ? { ...x, text: trimmed, date: Date.now() } : x))
                                );
                                setEditingNoteId(null);
                                showToast('Catatan diperbarui.');
                              }}
                            >
                              Save Changes
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p style={{ fontSize: 13.5, lineHeight: 1.65, margin: '8px 0', whiteSpace: 'pre-line' }}>{n.text}</p>
                      )}
                      <small style={{ color: 'var(--muted)' }}>
                        {new Date(n.date).toLocaleString('id-ID')}
                      </small>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}

        {/* ---------------- PAGE: READING HISTORY ---------------- */}
        {page === 'history' && (
          <div>
            {history.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                <button
                  className="btn btn-outline btn-sm"
                  style={{ color: '#B94A48' }}
                  onClick={() => {
                    if (window.confirm('Bersihkan seluruh riwayat baca?')) {
                      setHistory([]);
                      showToast('Riwayat baca dibersihkan.');
                    }
                  }}
                >
                  <Icons.Trash size={14} /> Clear History
                </button>
              </div>
            )}
          <div className="book-list">
            {history.length === 0 ? (
              <div className="panel-card empty-state-card">
                <div className="empty-state-medallion">
                  <Icons.Clock size={26} />
                </div>
                <h3>No reading history yet</h3>
                <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
                  Buku yang Anda buka di Reading Room akan tercatat otomatis di sini.
                </p>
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
                    onClick={() => openInReaderWithMobileDefault(h.bookId, h.page)}
                  >
                    Open →
                  </button>
                </div>
              ))
            )}
          </div>
          </div>
        )}

        {/* ---------------- PAGE: READING INSIGHTS ---------------- */}
        {page === 'insights' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="stats-grid" style={{ marginTop: 0 }}>
              <div className="stat-card" style={{ background: 'linear-gradient(145deg, #E4F0F0 0%, #D6E7E7 100%)' }}>
                <div className="stat-icon-3d" style={{ color: '#1F4E50' }}><Icons.Award size={22} /></div>
                <div>
                  <strong>{stats.completed}</strong>
                  <span>Books Completed</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(145deg, #F4ECDD 0%, #EAE0CD 100%)' }}>
                <div className="stat-icon-3d" style={{ color: '#71573F' }}><Icons.FileText size={22} /></div>
                <div>
                  <strong>{stats.pagesRead}</strong>
                  <span>Pages Read</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(145deg, #F7E8E7 0%, #EED9D7 100%)' }}>
                <div className="stat-icon-3d" style={{ color: '#C67B55' }}><Icons.Flame size={22} /></div>
                <div>
                  <strong>{stats.streak}d</strong>
                  <span>Reading Streak</span>
                </div>
              </div>
              <div className="stat-card" style={{ background: 'linear-gradient(145deg, #ECF2E8 0%, #DFE8DA 100%)' }}>
                <div className="stat-icon-3d" style={{ color: '#477450' }}><Icons.Timer size={22} /></div>
                <div>
                  <strong>{formatTotalMinutes(stats.totalSeconds)}</strong>
                  <span>Focused Time ({readingSessions.length})</span>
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
              <h3>Monthly Reading Rhythm (6 Bulan Terakhir)</h3>
              <div className="bar-chart">
                {(() => {
                  const now = new Date();
                  const months = [];
                  for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const key = `${d.getFullYear()}-${d.getMonth()}`;
                    const label = d.toLocaleString('id-ID', { month: 'short' });
                    months.push({ key, label, count: 0 });
                  }
                  const addEvent = (ts) => {
                    if (!ts) return;
                    const d = new Date(ts);
                    const key = `${d.getFullYear()}-${d.getMonth()}`;
                    const m = months.find((x) => x.key === key);
                    if (m) m.count += 1;
                  };
                  books.forEach((b) => addEvent(b.addedAt));
                  history.forEach((h) => addEvent(h.openedAt));
                  notes.forEach((n) => addEvent(n.date));
                  bookmarks.forEach((bm) => addEvent(bm.date));
                  readingSessions.forEach((s) => addEvent(s.date));
                  const maxVal = Math.max(1, ...months.map((m) => m.count));
                  return months.map((m) => (
                    <div key={m.key} className="bar-col" title={`${m.count} aktivitas`}>
                      <small style={{ fontSize: 10, color: 'var(--teal)', fontWeight: 700 }}>{m.count}</small>
                      <div className="bar-fill" style={{ height: `${Math.max(8, Math.round((m.count / maxVal) * 88))}%` }} />
                      <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{m.label}</small>
                    </div>
                  ));
                })()}
              </div>
            </div>

            {stats.categoryDistribution.length > 0 && (
              <div className="panel-card">
                <h3><Icons.Books size={16} /> Collection by Category</h3>
                <div className="dist-list">
                  {stats.categoryDistribution.map((cat) => {
                    const pct = Math.round((cat.count / Math.max(1, stats.total)) * 100);
                    return (
                      <div key={cat.name} className="dist-row">
                        <div className="dist-head">
                          <strong>{cat.name}</strong>
                          <span style={{ color: 'var(--muted)' }}>{cat.count} {cat.count === 1 ? 'book' : 'books'} ({pct}%)</span>
                        </div>
                        <div className="dist-bar-track">
                          <div className="dist-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------------- PAGE: SETTINGS ---------------- */}
        {page === 'settings' && (
          <div style={{ display: 'grid', gap: 16, maxWidth: 760 }}>
            <div className="panel-card">
              <h3><Icons.User size={16} /> Reader Profile</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, marginTop: 0 }}>
                Sesuaikan nama profil Anda untuk sapaan di halaman utama dan inisial avatar.
              </p>
              <div className="form-field" style={{ marginTop: 10 }}>
                <label>Display Name</label>
                <input
                  className="input-control"
                  placeholder="e.g. Rizka"
                  value={readerName}
                  onChange={(e) => setReaderName(e.target.value)}
                />
              </div>
            </div>

            <div className="panel-card">
              <h3><Icons.Cloud size={16} /> Google Drive PDF & EPUB Storage</h3>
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
                  <Icons.Cloud size={15} /> {driveToken ? 'Refresh Sesi Google Drive' : 'Connect Google Drive'}
                </button>
                {driveToken && (
                  <button className="btn btn-outline btn-sm" onClick={disconnectGoogleDrive}>
                    Disconnect
                  </button>
                )}
                <span style={{ fontSize: 12.5, fontWeight: 600, color: driveToken ? 'var(--read-green)' : 'var(--muted)' }}>
                  {driveToken
                    ? `Terhubung ke Google Drive${driveTokenExp ? ` (aktif s.d. ${new Date(driveTokenExp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })})` : ''}`
                    : 'Belum terhubung'}
                </span>
              </div>
            </div>

            <div className="panel-card">
              <h3><Icons.Refresh size={16} /> Real-Time Cloud Sync (Firebase Firestore)</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
                Status saat ini:{' '}
                <strong>
                  {isCloudConfigured
                    ? 'Aktif — seluruh perubahan buku, rak, catatan, sesi baca & bookmark otomatis sinkron ke Cloud.'
                    : 'Mode Lokal — isi variabel VITE_FIREBASE_* di file .env (lihat README.md) untuk sinkronisasi lintas perangkat.'}
                </strong>
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const nextId = normalizeWorkspaceId(workspaceDraft);
                  setWorkspaceDraft(nextId);
                  setWorkspaceId(nextId);
                  localStorage.setItem('loominook_workspace', nextId);
                  showToast(`Workspace aktif diubah ke "${nextId}".`);
                }}
                style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}
              >
                <div className="form-field" style={{ flex: 1, minWidth: 220 }}>
                  <label>Library Workspace ID</label>
                  <input
                    className="input-control"
                    value={workspaceDraft}
                    onChange={(e) => setWorkspaceDraft(e.target.value)}
                    placeholder="my-personal-library"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ height: 39 }}>
                  <Icons.Refresh size={14} /> Apply & Sync
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h3><Icons.Download size={16} /> Backup & Storage Management</h3>
              <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 12px' }}>
                File PDF/EPUB tersimpan di cache lokal browser: <strong>{cachedFileCount} file</strong>.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-outline" onClick={exportBackup}>
                  <Icons.Download size={15} /> Export Backup JSON
                </button>
                <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
                  <Icons.Upload size={15} /> Import Backup JSON
                  <input type="file" accept="application/json,.json" onChange={importBackup} style={{ display: 'none' }} />
                </label>
                {cachedFileCount > 0 && (
                  <button className="btn btn-outline" onClick={clearLocalFileCache}>
                    <Icons.Trash size={15} /> Clear File Cache ({cachedFileCount})
                  </button>
                )}
                <button className="btn btn-outline" style={{ color: '#B94A48' }} onClick={resetDemo}>
                  <Icons.RotateCcw size={15} /> Reset Demo Data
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
          ['home', <Icons.Home key="m" size={18} />, 'Home'],
          ['books', <Icons.Books key="m" size={18} />, 'Books'],
          ['shelves', <Icons.Shelves key="m" size={18} />, 'Shelves'],
          ['reader', <Icons.BookOpen key="m" size={18} />, 'Read'],
          ['bookmarks', <Icons.Bookmark key="m" size={18} />, 'Bookmark'],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            className={page === id ? 'active' : ''}
            onClick={() => setPage(id)}
          >
            {icon}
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
              <button className="icon-btn" onClick={() => setBookModalOpen(false)} aria-label="Close"><Icons.Close size={16} /></button>
            </div>
            <form onSubmit={handleBookFormSubmit}>
              <div className="form-grid">
                <div className="form-field full">
                  <label>Upload PDF / EPUB {editingBook ? '(opsional jika ganti file)' : ''}</label>
                  <label
                    className={`dropzone-box ${isDraggingFile ? 'dragging' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={() => setIsDraggingFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(false);
                      const f = e.dataTransfer?.files?.[0];
                      if (f) processSelectedBookFile(f);
                    }}
                  >
                    <Icons.Upload size={20} />
                    <strong style={{ fontSize: 13, color: 'var(--teal-dark)' }}>
                      {formFile ? formFile.name : 'Klik atau tarik file PDF / EPUB ke sini'}
                    </strong>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                      {formFile
                        ? `${(formFile.size / (1024 * 1024)).toFixed(2)} MB${formTotalPages ? ` · ${formTotalPages} halaman terdeteksi` : ''}`
                        : 'Judul, penulis, jumlah halaman & sampul halaman 1 PDF otomatis diekstrak'}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.epub,application/pdf,application/epub+zip"
                      style={{ display: 'none' }}
                      onChange={handleFilePicked}
                    />
                  </label>
                </div>
                <div className="form-field full">
                  <label>Atau Link Google Drive / Tautan E-Book (opsional)</label>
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
                  <label>Cover Image (opsional — otomatis dikompresi agar ringan)</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="input-control"
                    onChange={handleCoverFilePicked}
                  />
                  {formCoverPreview && (
                    <div className="cover-preview-row">
                      <img src={formCoverPreview} alt="Cover preview" className="cover-preview-thumb" />
                      <div style={{ flex: 1, fontSize: 12, color: 'var(--muted)' }}>
                        Pratinjau sampul siap disimpan.
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ color: '#B94A48' }}
                        onClick={() => {
                          setFormCoverFile(null);
                          setFormCoverPreview('');
                        }}
                      >
                        Hapus Cover
                      </button>
                    </div>
                  )}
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
              <button className="icon-btn" onClick={() => setMoveModalBook(null)} aria-label="Close"><Icons.Close size={16} /></button>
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
              <button className="icon-btn" onClick={() => setShelfModalOpen(false)} aria-label="Close"><Icons.Close size={16} /></button>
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
              <button className="icon-btn" onClick={() => setPickBookOpen(false)} aria-label="Close"><Icons.Close size={16} /></button>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {books.map((b) => (
                <button
                  key={b.id}
                  className="search-hit"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 0 }}
                  onClick={() => {
                    setPickBookOpen(false);
                    openInReaderWithMobileDefault(b.id);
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

      {/* MODAL: BOOK DETAILS, RATING & REVIEW */}
      {detailBook && (
        <div className="modal-backdrop" onClick={() => setDetailBookId(null)}>
          <div className="modal-box detail-modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Book Details</h2>
              <button className="icon-btn" onClick={() => setDetailBookId(null)} aria-label="Close">
                <Icons.Close size={16} />
              </button>
            </div>
            {(() => {
              const cv = getBookCoverVisual(detailBook);
              const bookShelves = shelves.filter((s) => (detailBook.shelves || []).includes(s.id));
              const bookNotes = notes.filter((n) => n.bookId === detailBook.id);
              const bookBms = bookmarks.filter((bm) => bm.bookId === detailBook.id);
              return (
                <>
                  <div className="detail-hero">
                    <div
                      className="book-cover-3d"
                      style={{ height: 220, background: detailBook.color || '#214F51' }}
                      onClick={() => {
                        setDetailBookId(null);
                        openInReaderWithMobileDefault(detailBook.id);
                      }}
                    >
                      {cv.src && <img src={cv.src} alt={detailBook.title} className="book-cover-img" />}
                      {cv.isArtTemplate && <div className="cover-art-scrim" />}
                      <span className="cover-format-pill">{detailBook.format || 'PDF'}</span>
                      {cv.isArtTemplate ? (
                        <div className="cover-art-plate">
                          <div className="cover-title-text">{detailBook.title}</div>
                          <div className="cover-author-text">{detailBook.author}</div>
                        </div>
                      ) : (
                        !cv.src && (
                          <>
                            <div className="cover-title-text">{detailBook.title}</div>
                            <div className="cover-author-text">{detailBook.author}</div>
                          </>
                        )
                      )}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <h2 style={{ margin: '0 0 4px', fontSize: 23, color: 'var(--teal-dark)' }}>
                        {detailBook.title}
                      </h2>
                      <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--muted)' }}>
                        oleh <strong>{detailBook.author}</strong>
                      </p>

                      {/* Interactive 5-Star Rating */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                        <div className="star-rating" aria-label="Rating buku">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              className={`star-btn ${star <= (detailBook.rating || 0) ? 'filled' : ''}`}
                              onClick={() => updateBookFields(detailBook.id, { rating: detailBook.rating === star ? 0 : star })}
                              title={`Beri ${star} bintang`}
                            >
                              <Icons.Star filled={star <= (detailBook.rating || 0)} size={19} />
                            </button>
                          ))}
                        </div>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {detailBook.rating ? `${detailBook.rating}/5 bintang` : 'Belum dirating'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-read btn-sm"
                          onClick={() => {
                            setDetailBookId(null);
                            openInReaderWithMobileDefault(detailBook.id);
                          }}
                        >
                          <Icons.BookOpen size={14} /> Read Now
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleFavorite(detailBook.id)}
                        >
                          <Icons.Heart filled={detailBook.favorite} size={14} />
                          {detailBook.favorite ? 'Favorited' : 'Favorite'}
                        </button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setDetailBookId(null);
                            openEditBookModal(detailBook);
                          }}
                        >
                          <Icons.Edit size={14} /> Edit Info
                        </button>
                      </div>

                      <div className="detail-meta-grid">
                        <div className="detail-meta-item">
                          <small>Category</small>
                          <strong>{detailBook.category || '—'}</strong>
                        </div>
                        <div className="detail-meta-item">
                          <small>Publisher</small>
                          <strong>{detailBook.publisher || '—'}</strong>
                        </div>
                        <div className="detail-meta-item">
                          <small>Year</small>
                          <strong>{detailBook.year || '—'}</strong>
                        </div>
                        <div className="detail-meta-item">
                          <small>Progress</small>
                          <strong>{detailBook.progress || 0}% ({detailBook.page || 1}/{detailBook.totalPages || 200})</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {detailBook.description && (
                    <div className="detail-section">
                      <h4>Sinopsis</h4>
                      <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: 'var(--ink)' }}>
                        {detailBook.description}
                      </p>
                    </div>
                  )}

                  {((detailBook.tags && detailBook.tags.length > 0) || bookShelves.length > 0) && (
                    <div className="detail-section" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      {bookShelves.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          className="mini-pill"
                          style={{ border: '1px solid var(--line)' }}
                          onClick={() => {
                            setDetailBookId(null);
                            setShelfFilterId(s.id);
                            setPage('books');
                          }}
                        >
                          {s.icon} {s.name}
                        </button>
                      ))}
                      {(detailBook.tags || []).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          className="tag-chip"
                          onClick={() => {
                            setDetailBookId(null);
                            resetCatalogFilters();
                            setSearchQuery(tag);
                            setPage('books');
                          }}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Quick Reading Progress & Status Tracker */}
                  <div className="detail-section">
                    <h4>Status & Progres Baca</h4>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                      <select
                        className="select-control"
                        value={detailBook.status || 'To Read'}
                        onChange={(e) => updateBookFields(detailBook.id, { status: e.target.value })}
                      >
                        <option value="To Read">To Read</option>
                        <option value="Reading">Reading</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <label style={{ fontSize: 12, color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        Halaman:
                        <input
                          type="number"
                          min="1"
                          max={detailBook.totalPages || 9999}
                          className="input-control"
                          style={{ width: 76, padding: '6px 8px' }}
                          value={detailBook.page || 1}
                          onChange={(e) => updateBookFields(detailBook.id, { page: Number(e.target.value) || 1 })}
                        />
                        /
                        <input
                          type="number"
                          min="1"
                          max="9999"
                          className="input-control"
                          style={{ width: 76, padding: '6px 8px' }}
                          value={detailBook.totalPages || 200}
                          onChange={(e) => updateBookFields(detailBook.id, { totalPages: Number(e.target.value) || 1 })}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Personal Review / Reflections */}
                  <div className="detail-section">
                    <h4><Icons.Feather size={15} /> Ulasan & Kesan Pribadi</h4>
                    <textarea
                      className="textarea-control"
                      rows="3"
                      style={{ width: '100%' }}
                      placeholder="Tulis kesan, pelajaran utama, atau ringkasan pribadi Anda tentang buku ini..."
                      value={detailBook.review || ''}
                      onChange={(e) => updateBookFields(detailBook.id, { review: e.target.value })}
                    />
                  </div>

                  {(bookBms.length > 0 || bookNotes.length > 0) && (
                    <div className="detail-section">
                      <h4>Bookmark & Catatan ({bookBms.length} bookmark · {bookNotes.length} catatan)</h4>
                      <div style={{ display: 'grid', gap: 6 }}>
                        {bookBms.slice(0, 3).map((bm) => (
                          <button
                            key={bm.id}
                            type="button"
                            className="search-hit"
                            style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                            onClick={() => {
                              setDetailBookId(null);
                              openInReaderWithMobileDefault(detailBook.id, bm.page);
                            }}
                          >
                            <span><strong>Hal. {bm.page}</strong> — {bm.label}</span>
                            <span style={{ color: 'var(--teal)', fontWeight: 700 }}>Buka →</span>
                          </button>
                        ))}
                        {bookNotes.slice(0, 2).map((n) => (
                          <div key={n.id} style={{ fontSize: 12, padding: '8px 10px', background: 'var(--white)', borderRadius: 10, border: '1px solid var(--line)' }}>
                            <strong style={{ color: 'var(--teal)' }}>Catatan Hal. {n.page}:</strong> {n.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {toastMsg && <div className="toast-pill">{toastMsg}</div>}
    </div>
  );
}
