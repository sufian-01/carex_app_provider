import { useState } from 'react';
import { fileToAvatar } from './lib/image';

export function Avatar({ name, photo, size = 48 }: { name: string; photo?: string; size?: number }) {
  const ini = name.split(' ').filter(Boolean).map((x) => x[0]).slice(0, 2).join('').toUpperCase() || '?';
  if (photo) return <img src={photo} alt="" width={size} height={size} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flex: 'none' }} />;
  return <div className="av" aria-hidden="true" style={{ width: size, height: size, fontSize: size / 3 }}>{ini}</div>;
}

export function PhotoPicker({ name, photo, onChange, label = 'Add photo' }: { name: string; photo?: string; onChange: (dataUrl: string) => void; label?: string }) {
  const [err, setErr] = useState('');
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <Avatar name={name} photo={photo} size={72} />
      <div>
        <label className="btn sm" style={{ cursor: 'pointer', margin: 0, color: 'var(--tx)' }}>
          {photo ? 'Change photo' : label}
          <input type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try { setErr(''); onChange(await fileToAvatar(f)); } catch (x) { setErr((x as Error).message); }
          }} />
        </label>
        {err && <div role="alert" className="err" style={{ marginTop: 6 }}>{err}</div>}
      </div>
    </div>
  );
}
