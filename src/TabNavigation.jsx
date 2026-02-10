export default function TabNavigation({ 
  sections, 
  activeSectionId, 
  onTabChange, 
  onAddSection, 
  onRemoveSection 
}) {
  return (
    <ul className="nav nav-tabs">
      <li className="nav-item">
        <button
          className={`nav-link ${activeSectionId === null ? "active" : ""}`}
          onClick={() => onTabChange(null)}
        >
          All Sections
        </button>
      </li>

      {sections.map((s) => (
  <li key={s.id} className="nav-item position-relative">
    <button
      className={`nav-link position-relative ${
        activeSectionId === s.id ? "active" : ""
      }`}
      onClick={() => onTabChange(s.id)}
    >
      {s.name}

     
      <span
        className="section-close-btn"
        onClick={(e) => {
          e.stopPropagation();
          onRemoveSection(s.id);
        }}
      >
        × 
      </span>
    </button>
  </li>
))}


      <li className="nav-item ms-auto">
        <button
          className="nav-link bg-primary text-light"
          onClick={onAddSection}
        >
          +
        </button>
      </li>
    </ul>
  );
}
