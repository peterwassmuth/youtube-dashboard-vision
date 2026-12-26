import { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import ChannelCard from './ChannelCard';
import AddPlusIcon from './AddPlusIcon';

export default function CategorySection({ category }) {
  const { favs, toggleFav, removeChannel, watch, handleDrop } = useDashboard();
  const [announcement, setAnnouncement] = useState('');

  // Keyboard path for reordering: the same list the mouse drag uses, moved one step.
  const moveChannel = (channel, direction) => {
    const index = category.channels.findIndex(c => c.id === channel.id);
    const neighbor = category.channels[index + direction];
    if (!neighbor) {
      setAnnouncement(`${channel.name} is already ${direction === -1 ? 'first' : 'last'} in ${category.name}`);
      return;
    }
    handleDrop(channel.id, neighbor.id, category.key);
    setAnnouncement(`Moved ${channel.name} to position ${index + direction + 1} of ${category.channels.length}`);
    // The card is moved in the DOM, which drops focus; put it back on the same handle.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document
        .querySelector(`.category[data-key="${CSS.escape(category.key)}"] .channel[data-id="${CSS.escape(channel.id)}"] .drag-handle`)
        ?.focus();
    }));
  };

  const handleDragStart = (e, channel) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', channel.id);
    // The card is a child of the draggable wrapper, and the CSS targets .channel.dragging.
    e.currentTarget.querySelector('.channel')?.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.querySelector('.channel')?.classList.remove('dragging');
    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDropEvent = (e, targetChannel) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId && draggedId !== targetChannel.id) {
      handleDrop(draggedId, targetChannel.id, category.key);
    }
  };

  return (
    <div className="category" data-key={category.key} data-custom={category.custom ? 'true' : undefined}>
      <h2 className="category-title" style={category.color ? { '--category-accent': category.color } : undefined}>{category.name}</h2>
      {/* Announced after a keyboard move; visually hidden. */}
      <p className="sr-only" role="status">{announcement}</p>
      {category.channels.length === 0 ? (
        <div className="empty-category">
          <p>No channels yet — use <strong><AddPlusIcon /> Add Channel</strong> to add one!</p>
        </div>
      ) : (
        <div className="grid">
          {category.channels.map(ch => (
            <div
              key={ch.id}
              draggable
              onDragStart={(e) => handleDragStart(e, ch)}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDropEvent(e, ch)}
            >
              <ChannelCard
                channel={ch}
                isFav={favs.includes(ch.id)}
                onToggleFav={toggleFav}
                onRemove={removeChannel}
                onWatch={watch}
                onMoveUp={() => moveChannel(ch, -1)}
                onMoveDown={() => moveChannel(ch, 1)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
