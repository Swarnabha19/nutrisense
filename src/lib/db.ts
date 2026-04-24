export const db = {};

const triggerUpdate = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('local-db-update'));
};

export const doc = (dbRef: any, ...path: string[]) => path.join('/');
export const collection = (dbRef: any, ...path: string[]) => path.join('/');

export const getDoc = async (ref: string) => {
  const item = typeof window !== 'undefined' ? localStorage.getItem(ref) : null;
  return {
    exists: () => !!item,
    data: () => (item ? JSON.parse(item) : undefined)
  };
};

export const setDoc = async (ref: string, data: any) => {
  localStorage.setItem(ref, JSON.stringify(data));
  triggerUpdate();
};

export const updateDoc = async (ref: string, data: any) => {
  const item = localStorage.getItem(ref);
  const existing = item ? JSON.parse(item) : {};
  localStorage.setItem(ref, JSON.stringify({ ...existing, ...data }));
  triggerUpdate();
};

export const addDoc = async (ref: string, data: any) => {
  const id = Math.random().toString(36).substring(2, 11);
  const docRef = `${ref}/${id}`;
  localStorage.setItem(docRef, JSON.stringify(data));
  triggerUpdate();
  return { id };
};

export const getDocs = async (ref: string) => {
  const docs: any[] = [];
  if (typeof window === 'undefined') return { size: 0, forEach: () => {} };
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(ref + '/')) {
      const remaining = key.slice(ref.length + 1);
      if (!remaining.includes('/')) {
        docs.push({ id: remaining, data: () => JSON.parse(localStorage.getItem(key) || '{}') });
      }
    }
  }
  return {
    size: docs.length,
    forEach: (cb: any) => docs.forEach(cb)
  };
};

export const onSnapshot = (ref: string, cb: any) => {
  const load = async () => {
     const docs = await getDocs(ref);
     cb(docs);
  };
  load(); // Initial load
  
  if (typeof window !== 'undefined') {
    window.addEventListener('local-db-update', load);
    return () => window.removeEventListener('local-db-update', load);
  }
  return () => {};
};

// Dummy exports for unused things that might be imported
export const query = () => {};
export const where = () => {};
export const getFirestore = () => ({});
