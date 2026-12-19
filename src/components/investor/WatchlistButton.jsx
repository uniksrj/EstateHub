import { investorService } from "@/services/api";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export function WatchlistButton({ propertyId, isWatched = false, onToggle, watchlistId }) {
  const [busy, setBusy] = useState(false);
  const [watched, setWatched] = useState(isWatched);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      if (watched) {
        let id = watchlistId;
        if (!id) {
          const list = await investorService.watchlist();
          id = list.find(w => w.property_id === propertyId)?.id;
        }
        if (id) await investorService.removeFromWatchlist(id);
        setWatched(false);
        onToggle?.(false);
      } else {
        await investorService.addToWatchlist({ property_id: propertyId });
        setWatched(true);
        onToggle?.(true);
      }
    } catch {
      toast.error('Watchlist update failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
      className={`rounded-full border p-2 transition ${
        watched ? 'border-red-200 bg-red-50 text-red-600'
                : 'border-gray-200 bg-white text-gray-400 hover:text-red-500'
      }`}
    >
      <Heart className={`h-4 w-4 ${watched ? 'fill-current' : ''}`} />
    </button>
  );
}