import { useCallback, useMemo } from 'react';
import useLocalStorage from './useLocalStorage';
import { DEFAULT_CHANNELS } from '../data/channels';
import { showToast } from '../components/Toast';

export function useChannels() {
  const [favs, setFavs] = useLocalStorage('yt-favs', []);
  const [recent, setRecent] = useLocalStorage('yt-recent', []);
  const [customChannels, setCustomChannels] = useLocalStorage('yt-customChannels', []);
  const [removedChannels, setRemovedChannels] = useLocalStorage('yt-removedChannels', []);
  const [channelOrder, setChannelOrder] = useLocalStorage('yt-channelOrder', {});

  // Build channels list (default minus removed + custom)
  const allChannels = useMemo(() => [
    ...DEFAULT_CHANNELS.filter(c => !removedChannels.includes(c.id)),
    ...customChannels,
  ], [removedChannels, customChannels]);

  // Toggle favorite
  const toggleFav = useCallback((id) => {
    let wasFav;
    setFavs(prev => {
      wasFav = prev.includes(id);
      return wasFav ? prev.filter(f => f !== id) : [...prev, id];
    });
    showToast(wasFav ? 'Removed from favorites' : 'Added to favorites', wasFav ? '☆' : '⭐');
  }, [setFavs]);

  // Watch (add to recent)
  // The history has no cap, to match the app having no limit on channels. Duplicates are still
  // collapsed and the newest click stays first. Where the list is shown, names that no longer
  // exist as a channel are filtered out (see recentVisible in DashboardContext).
  const watch = useCallback((name) => {
    setRecent(prev => [name, ...prev.filter(r => r !== name)]);
  }, [setRecent]);

  // Remove channel
  const removeChannel = useCallback((id) => {
    showToast('Channel removed', '🗑️');
    if (id.startsWith('custom-')) {
      setCustomChannels(prev => prev.filter(c => c.id !== id));
    } else {
      setRemovedChannels(prev => [...prev, id]);
    }
    setFavs(prev => prev.filter(f => f !== id));
  }, [setCustomChannels, setRemovedChannels, setFavs]);

  // Add channel
  const addChannel = useCallback((channel) => {
    showToast(`"${channel.name}" added!`, '✅');
    setCustomChannels(prev => {
      if (prev.some(c => c.id === channel.id)) return prev;
      return [...prev, channel];
    });
  }, [setCustomChannels]);

  return {
    favs, setFavs, recent, setRecent,
    customChannels, setCustomChannels,
    removedChannels, setRemovedChannels,
    channelOrder, setChannelOrder,
    allChannels, toggleFav, watch, removeChannel, addChannel,
  };
}
