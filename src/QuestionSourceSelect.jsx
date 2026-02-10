import { useEffect, useRef, useState } from "react";

const JWT_TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiJ9.eyJ0cnVlX3VzZXJfaWQiOm51bGwsInVzZXJfaWQiOiIxM2I2M2ZjZS0zNGRjLTRjZjEtYTFkMC0xOGE4NzdjMmYwNDEiLCJleHAiOjE4MDE1Njk2MTV9.16dYT6AFVYXcplwayaAjEyxl_tjQMVrJ7YJLTnkBMks";

export default function QuestionSourceSelect({ selected, onChange, courseId }) {
  const [topics, setTopics] = useState([]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef();

  useEffect(() => {
    if (!courseId) {
      setTopics([]);
      return;
    }

    const fetchTopics = async () => {
      try {
        const res = await fetch(
          `https://api.devttest.com/api/v1/commons/test_builders/get_course_topics?id=${courseId}`,
          { headers: { Authorization: JWT_TOKEN } }
        );
        const json = await res.json();
       
        const raw = json?.data;
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.topics)
            ? raw.topics
            : [];
        setTopics(
          list.map((t) => ({
            id: t.id ?? t.topic?.id,
            title: t.title ?? t.name ?? t.topic?.title ?? t.topic?.name ?? "Unnamed",
          }))
        );
      } catch (e) {
        console.error("Failed to fetch topics", e);
        setTopics([]);
      }
    };
    fetchTopics();
  }, [courseId]);


  useEffect(() => {
    const outsideClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("click", outsideClick);
    return () => window.removeEventListener("click", outsideClick);
  }, []);


  const filtered = topics.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOption = (topicId) => {
    if (selected.includes("ALL_SELECTED")) {
      const withoutSentinel = selected.filter((s) => s !== "ALL_SELECTED");
      if (withoutSentinel.includes(topicId)) {
        onChange(withoutSentinel.filter((s) => s !== topicId));
      } else {
        onChange([...withoutSentinel, topicId]);
      }
    } else {
      if (selected.includes(topicId)) {
        onChange(selected.filter((s) => s !== topicId));
      } else {
        onChange([...selected, topicId]);
      }
    }
  };

 const selectAll = () => {
  const allIds = topics.map((t) => t.id);
 
  if (selected.length === topics.length) {
    onChange([]);
  } else {
    onChange([...allIds]); 
  }
};


  const removeTag = (id) => {
    onChange(selected.filter((s) => s !== id));
  };

  const getTitleFromId = (id) => topics.find((t) => t.id === id)?.title || id;

  return (
    <div ref={ref} className="position-relative">
      
      <div
        className="form-control d-flex flex-wrap align-items-center"
        style={{ minHeight: "40px", cursor: "pointer" }}
        onClick={() => setOpen((p) => !p)}
      >
        {selected.length === 0
          ? "Question Sources..."
          : selected
              .filter((s) => s !== "ALL_SELECTED")
              .slice(0, 2)
              .map((id) => (
                <div
                  key={id}
                  className="bg-primary text-white px-2 py-1 rounded me-1 mb-1 d-flex align-items-center"
                >
                  {getTitleFromId(id)}
                  <span
                    className="ms-1"
                    style={{ cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(id);
                    }}
                  >
                    ×
                  </span>
                </div>
              ))}

        {selected.length > 2 && (
          <div className="bg-secondary text-white px-2 py-1 rounded mb-1">
            +{selected.length - 2}
          </div>
        )}
      </div>

     
      {open && (
        <div
          className="position-absolute border rounded bg-white shadow p-2"
          style={{ top: "100%", width: "100%", maxHeight: 250, overflowY: "auto", zIndex: 1000 }}
        >
        
          <input
            type="text"
            className="form-control mb-2"
            placeholder="Search topics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          
          <div className="form-check mb-2">
            <input
              type="checkbox"
              className="form-check-input"
              id="selectAllTopics"
              checked={selected.includes("ALL_SELECTED") || selected.length === topics.length}
              onChange={selectAll}
            />
            <label className="form-check-label" htmlFor="selectAllTopics">
              {selected.includes("ALL_SELECTED") || selected.length === topics.length
                ? "Unselect All"
                : "Select All"}
            </label>
          </div>

          
          {filtered.length
            ? filtered.map((t) => (
                <div key={t.id} className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={selected.includes(t.id)}
                    onChange={() => toggleOption(t.id)}
                  />
                  <label className="form-check-label">{t.title}</label>
                </div>
              ))
            : <div className="text-muted small">No topics found</div>}
        </div>
      )}
    </div>
  );
}
