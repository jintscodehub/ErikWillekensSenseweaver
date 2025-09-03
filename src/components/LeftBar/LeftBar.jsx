import "./leftBar.css";

const LeftBar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>Recent Nodes</h3>
      </div>
      <ul id="recent-nodes" className="recent-nodes-list">
        {/* Recent nodes will be populated here */}
      </ul>
      <div className="sidebar-header">
        <h3>Favorites</h3>
      </div>
      <ul id="favorite-nodes" className="favorite-nodes-list">
        {/* Favorite nodes will be populated here */}
      </ul>
    </div>
  );
};

export default LeftBar;
