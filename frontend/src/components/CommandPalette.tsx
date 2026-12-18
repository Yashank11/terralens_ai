import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, Zap, Bookmark } from 'lucide-react';

export interface Cmd { id: string; label: string; hint?: string; group: 'Places' | 'Watchlist' | 'Actions'; run: () => void }

const ICON = { Places: MapPin, Watchlist: Bookmark, Actions: Zap };

export const CommandPalette: React.FC<{ open: boolean; onClose: () => void; commands: Cmd[]; onSearch: (q: string) => void }> = ({ open, onClose, commands, onSearch }) => {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => input.current?.focus(), 10); } }, [open]);

  const list = useMemo(() => {
    const f = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
    if (q.trim()) f.push({ id: 'search', label: `Survey “${q.trim()}”`, hint: 'geocode', group: 'Places', run: () => onSearch(q.trim()) });
    return f;
  }, [commands, q, onSearch]);

  if (!open) return null;
  const go = (c?: Cmd) => { if (!c) return; c.run(); onClose(); };

  return (
    <div className="fixed inset-0 z-[3000] bg-ink/70 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4" onClick={onClose}>
      <div className="plate !bg-ink-2 w-full max-w-lg rise" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-4 border-b border-line">
          <Search className="w-4 h-4 text-signal" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === 'Enter') go(list[sel]);
            }}
            placeholder="Jump to a place, or type an action…"
            className="flex-1 bg-transparent py-3.5 text-sm outline-none placeholder:text-mute"
          />
          <kbd className="font-mono text-[10px] text-mute border border-line px-1">esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-1">
          {list.length === 0 && <li className="px-4 py-3 text-xs text-mute">Nothing matches.</li>}
          {list.map((c, i) => {
            const I = ICON[c.group];
            return (
              <li key={c.id}>
                <button onMouseEnter={() => setSel(i)} onClick={() => go(c)} className={`w-full flex items-center gap-3 px-4 py-2 text-left text-sm cursor-pointer ${i === sel ? 'bg-signal text-ink' : ''}`}>
                  <I className="w-3.5 h-3.5 shrink-0" />
                  <span className="flex-1 truncate">{c.label}</span>
                  <span className={`font-mono text-[10px] ${i === sel ? 'text-ink/70' : 'text-mute'}`}>{c.hint ?? c.group}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
