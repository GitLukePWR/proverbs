import { Bookmark } from 'lucide-react';
import { useState } from 'react';
import { services } from '../app/services';
import { useBookmarks } from '../hooks/useStores';
import { useNavigate } from 'react-router';
import { useToast } from './Toast';

export function BookmarkButton({ proverbId, reference }: { proverbId: string; reference: string }) {
  const { ids } = useBookmarks();
  const toast = useToast();
  const navigate = useNavigate();
  const saved = ids.has(proverbId);
  // Only a save made here pops, never one that was there when the screen opened.
  const [popped, setPopped] = useState<string | null>(null);
  // The same button can go on to show another proverb, and come back to this one.
  if (popped !== null && popped !== proverbId) setPopped(null);

  const toggle = () => {
    try {
      const nowSaved = services.bookmarks.toggle(proverbId);
      setPopped(nowSaved ? proverbId : null);
      if (nowSaved) toast(`${reference} saved`, { label: 'View saved', onClick: () => navigate('/explore?tab=saved') });
      else toast(`${reference} removed from saved`, { label: 'Undo', onClick: () => services.bookmarks.toggle(proverbId) });
    } catch {
      toast('Could not save — browser storage is unavailable');
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${reference} from saved` : `Save ${reference}`}
      className="icon-btn"
    >
      <Bookmark
        size={20}
        strokeWidth={1.75}
        className={`fill-current transition-[fill-opacity] duration-[var(--motion-quick)] ease-calm ${saved ? '[fill-opacity:1]' : '[fill-opacity:0]'} ${saved && popped === proverbId ? 'animate-pop' : ''}`}
        aria-hidden
      />
    </button>
  );
}
