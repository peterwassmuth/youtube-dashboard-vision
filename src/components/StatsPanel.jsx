import { useDashboard } from '../context/DashboardContext';

export default function StatsPanel() {
  const { totalChannels, favs, recentVisible, totalCategories } = useDashboard();
  return (
    // A named section so the four numbers are reachable as one landmark (WCAG 1.3.1).
    <section id="statsPanel" aria-label="Dashboard statistics">
      <div className="stat-box"><span>{totalChannels}</span><small>Channels</small></div>
      <div className="stat-box"><span>{favs.length}</span><small>Favorites</small></div>
      <div className="stat-box"><span>{recentVisible.length}</span><small>Recent</small></div>
      <div className="stat-box"><span>{totalCategories}</span><small>Categories</small></div>
    </section>
  );
}
