import { useState, useRef } from 'react';

export default function ChannelCard({ channel, isFav, onToggleFav, onRemove, onWatch, onMoveUp, onMoveDown }) {
  const [removing, setRemoving] = useState(false);
  const [starPop, setStarPop] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const starRef = useRef(null);

  const handleRemove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm(`Remove "${channel.name}" from dashboard?`)) {
      setRemoving(true);
      setTimeout(() => onRemove(channel.id), 200);
    }
  };

  const handleClick = (e) => {
    onWatch(channel.name);
  };

  const handleDragHandleClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
  };

  // The handle is a button so the order can be changed without a mouse; the arrows move the
  // card one step and the drag-and-drop path stays exactly as it was.
  const handleDragHandleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      onMoveUp();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      onMoveDown();
    }
  };

  const handleStarClick = (e) => {
    e.stopPropagation();
    onToggleFav(channel.id);
    setStarPop(true);
  };

  const favLabel = `${isFav ? 'Remove' : 'Add'} ${channel.name} ${isFav ? 'from' : 'to'} favorites`;

  // A channel can end up without a usable avatar: a user-added channel with a dead image URL,
  // or imported data with no image at all. Then a drawn person symbol is shown instead, so the
  // card keeps its shape and no empty hole appears.
  const showAvatarImage = Boolean(channel.img) && !avatarFailed;

  return (
    <div className={`channel ${removing ? 'removing' : ''}`} data-name={channel.name.toLowerCase()} data-id={channel.id} data-category={channel.category}>
      <button
        type="button"
        className="drag-handle"
        onClick={handleDragHandleClick}
        onKeyDown={handleDragHandleKeyDown}
        aria-label={`Reorder ${channel.name}`}
        title="Drag to reorder, or press the up/down arrow keys"
      >⠿</button>
      <button
        className="remove-btn"
        title="Remove channel"
        aria-label={`Remove ${channel.name}`}
        onClick={handleRemove}
      >×</button>
      {/* A button (not a div) so it can be reached and toggled with the keyboard. */}
      <button
        ref={starRef}
        type="button"
        className={`star ${starPop ? 'pop' : ''}`}
        onClick={handleStarClick}
        onAnimationEnd={() => setStarPop(false)}
        aria-pressed={isFav}
        aria-label={favLabel}
        title={isFav ? 'Remove from favorites' : 'Add to favorites'}
      >
        {isFav ? '⭐' : '☆'}
      </button>
      <a href={channel.url} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
        {/* Decorative: the channel name is already rendered as text below. The fixed
            width/height keep the card from jumping while the avatar loads, and lazy
            loading keeps a long dashboard from fetching every avatar at once. */}
        {showAvatarImage ? (
          <img
            src={channel.img}
            alt=""
            width="100"
            height="100"
            loading="lazy"
            decoding="async"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          /* Decorative: drawn here in the theme's text colour, so it needs no image file and
             looks the same in the browser and in Electron. */
          <span className="channel-avatar-fallback" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" focusable="false" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0v1H4z" />
            </svg>
          </span>
        )}
        <div className="channel-name">{channel.name}</div>
      </a>
    </div>
  );
}
