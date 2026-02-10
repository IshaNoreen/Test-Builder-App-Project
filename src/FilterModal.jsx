
import { useEffect, useRef, useState } from "react";

const JWT_TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiJ9.eyJ0cnVlX3VzZXJfaWQiOm51bGwsInVzZXJfaWQiOiIxM2I2M2ZjZS0zNGRjLTRjZjEtYTFkMC0xOGE4NzdjMmYwNDEiLCJleHAiOjE4MDE1Njk2MTV9.16dYT6AFVYXcplwayaAjEyxl_tjQMVrJ7YJLTnkBMks";

const encodeIds = (ids) => encodeURIComponent(JSON.stringify(ids));

export default function FilterModal({ show, onClose, topicIds = [], onApply, courseId }) {
  const [difficulty, setDifficulty] = useState("");
  const [topics, setTopics] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [authors, setAuthors] = useState([]);

  const [selectedTopics, setSelectedTopics] = useState([]);
  const [selectedSubtopics, setSelectedSubtopics] = useState([]);
  const [selectedAuthor, setSelectedAuthor] = useState("");

  const [topicSearch, setTopicSearch] = useState("");
  const [subtopicSearch, setSubtopicSearch] = useState("");
  const [topicDropdownOpen, setTopicDropdownOpen] = useState(false);
  const [subDropdownOpen, setSubDropdownOpen] = useState(false);

  const topicRef = useRef();
  const subRef = useRef();
  const prevShowRef = useRef(false);

  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (topicRef.current && !topicRef.current.contains(e.target)) setTopicDropdownOpen(false);
      if (subRef.current && !subRef.current.contains(e.target)) setSubDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  
  // useEffect(() => {
  //   if (show && !prevShowRef.current && Array.isArray(topicIds)) {
  //     setSelectedTopics([...topicIds]);
  //   }
  //   prevShowRef.current = show;
  // }, [show, topicIds]);
 useEffect(() => {
  if (show && topicIds?.length) {
    setSelectedTopics(topicIds);
  }
}, [show]);




  useEffect(() => {
    if (!show || !courseId) return;

    const fetchTopics = async () => {
      try {
        const res = await fetch(
          `https://api.devttest.com/api/v1/commons/test_builders/get_course_topics?id=${courseId}`,
          { headers: { Authorization: JWT_TOKEN } }
        );
        const json = await res.json();
        setTopics(Array.isArray(json?.data) ? json.data : []);
      } catch (e) {
        console.error("Topics fetch failed", e);
      }
    };

    fetchTopics();
  }, [show, courseId]);

 
  useEffect(() => {
    if (!show || !topicIds.length) return;

    const fetchSubtopics = async () => {
      try {
        const res = await fetch(
          `https://api.devttest.com/api/v1/commons/test_builders/get_sub_topics_of_topics?ids=${encodeIds(topicIds)}`,
          { headers: { Authorization: JWT_TOKEN } }
        );
        const json = await res.json();
        setSubtopics(Array.isArray(json?.data) ? json.data : []);
      } catch (e) {
        console.error("Subtopics fetch failed", e);
      }
    };

    fetchSubtopics();
  }, [show, topicIds]);


  useEffect(() => {
    if (!show || !topicIds.length) return;

    const fetchAuthors = async () => {
      try {
        const res = await fetch(
          `https://api.devttest.com/api/v1/commons/test_builders/get_all_contributors?ids=${encodeIds(topicIds)}`,
          { headers: { Authorization: JWT_TOKEN } }
        );
        const json = await res.json();
        setAuthors(Array.isArray(json?.data) ? json.data : []);
      } catch (e) {
        console.error("Authors fetch failed", e);
      }
    };

    fetchAuthors();
  }, [show, topicIds]);

  if (!show) return null;

 
  const toggleTopic = (id) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllTopics = () => {
    if (selectedTopics.length === topics.length) setSelectedTopics([]);
    else setSelectedTopics(topics.map((t) => t.id));
  };

  const filteredTopics = topics.filter((t) =>
    t.title.toLowerCase().includes(topicSearch.toLowerCase())
  );

  const removeTopicTag = (id) => {
    setSelectedTopics((prev) => prev.filter((x) => x !== id));
  };

  const toggleSubtopic = (id) => {
    setSelectedSubtopics((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllSubtopics = () => {
    if (selectedSubtopics.length === subtopics.length) setSelectedSubtopics([]);
    else setSelectedSubtopics(subtopics.map((s) => s.id));
  };

  const filteredSubtopics = subtopics.filter((s) =>
    s.title.toLowerCase().includes(subtopicSearch.toLowerCase())
  );

  const removeSubtopicTag = (id) => {
    setSelectedSubtopics((prev) => prev.filter((x) => x !== id));
  };

 

  const resetFilters = () => {
 
  setDifficulty("");
  setSelectedTopics([]);
  setSelectedSubtopics([]);
  setSelectedAuthor("");
  setTopicSearch("");
  setSubtopicSearch("");

  onApply({
    difficulty: "",
    topicIds: [],       
    subtopicIds: [],
    authorId: "",
  });

  onClose(); 
};


  const applyFilters = () => {
    onApply({
      difficulty,
      topicIds: selectedTopics,
      subtopicIds: selectedSubtopics,
      authorId: selectedAuthor,
    });
    onClose();
  };

 
  return (
    <div
      className="position-absolute bg-white border rounded shadow p-3"
      style={{ right: 0, top: "40px", width: 420, zIndex: 1000 }}
    >
     
      <div className="mb-3">
        <select
          className="form-select"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="">Difficulty</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

     
      <div ref={topicRef} className="mb-3 position-relative">
        <div
          className="border rounded p-2 d-flex flex-wrap align-items-center"
          style={{ minHeight: "40px", cursor: "pointer" }}
          onClick={() => setTopicDropdownOpen((prev) => !prev)}
        >
          {selectedTopics.length ? (
            <>
              {selectedTopics.slice(0, 2).map((id) => {
                const t = topics.find((x) => x.id === id);
                if (!t) return null;
                return (
                  <div
                    key={id}
                    className="bg-primary text-white px-2 py-1 rounded me-1 mb-1 d-flex align-items-center"
                  >
                    {t.title}
                    <span
                      className="ms-1"
                      style={{ cursor: "pointer" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTopicTag(id);
                      }}
                    >
                      ×
                    </span>
                  </div>
                );
              })}
              {selectedTopics.length > 2 && (
                <div className="bg-secondary text-white px-2 py-1 rounded mb-1">
                  +{selectedTopics.length - 2}
                </div>
              )}
            </>
          ) : (
            "Select Topics"
          )}
        </div>

        {topicDropdownOpen && (
          <div
            className="position-absolute border rounded bg-white shadow p-2"
            style={{ top: "100%", width: "100%", maxHeight: 200, overflowY: "auto", zIndex: 1000 }}
          >
          
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Search topics..."
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
            />

         
            <div className="form-check mb-2">
              <input
                type="checkbox"
                className="form-check-input"
                checked={selectedTopics.length === topics.length}
                onChange={toggleSelectAllTopics}
              />
              <label className="form-check-label">
                {selectedTopics.length === topics.length ? "Unselect All" : "Select All"}
              </label>
            </div>

         
            {filteredTopics.map((t) => (
              <div key={t.id} className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={selectedTopics.includes(t.id)}
                  onChange={() => toggleTopic(t.id)}
                />
                <label className="form-check-label">{t.title}</label>
              </div>
            ))}
            {filteredTopics.length === 0 && <div className="text-muted small">No topics found</div>}
          </div>
        )}
      </div>

  
      <div ref={subRef} className="mb-3 position-relative">
        <div
          className="border rounded p-2 d-flex flex-wrap align-items-center"
          style={{ minHeight: "40px", cursor: "pointer" }}
          onClick={() => setSubDropdownOpen((prev) => !prev)}
        >
          {selectedSubtopics.length ? (
            <>
              {selectedSubtopics.slice(0, 2).map((id) => {
                const s = subtopics.find((x) => x.id === id);
                if (!s) return null;
                return (
                  <div
                    key={id}
                    className="bg-primary text-white px-2 py-1 rounded me-1 mb-1 d-flex align-items-center"
                  >
                    {s.title}
                    <span
                      className="ms-1"
                      style={{ cursor: "pointer" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSubtopicTag(id);
                      }}
                    >
                      ×
                    </span>
                  </div>
                );
              })}
              {selectedSubtopics.length > 2 && (
                <div className="bg-secondary text-white px-2 py-1 rounded mb-1">
                  +{selectedSubtopics.length - 2}
                </div>
              )}
            </>
          ) : (
            "Select Subtopics"
          )}
        </div>

        {subDropdownOpen && (
          <div
            className="position-absolute border rounded bg-white shadow p-2"
            style={{ top: "100%", width: "100%", maxHeight: 200, overflowY: "auto", zIndex: 1000 }}
          >
            <input
              type="text"
              className="form-control mb-2"
              placeholder="Search subtopics..."
              value={subtopicSearch}
              onChange={(e) => setSubtopicSearch(e.target.value)}
            />
            <div className="form-check mb-2">
              <input
                type="checkbox"
                className="form-check-input"
                checked={selectedSubtopics.length === subtopics.length}
                onChange={toggleSelectAllSubtopics}
              />
              <label className="form-check-label">
                {selectedSubtopics.length === subtopics.length ? "Unselect All" : "Select All"}
              </label>
            </div>

            {filteredSubtopics.map((s) => (
              <div key={s.id} className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={selectedSubtopics.includes(s.id)}
                  onChange={() => toggleSubtopic(s.id)}
                />
                <label className="form-check-label">{s.title}</label>
              </div>
            ))}
            {filteredSubtopics.length === 0 && <div className="text-muted small">No subtopics found</div>}
          </div>
        )}
      </div>

     
      <div className="mb-3">
        <select
          className="form-select"
          value={selectedAuthor}
          onChange={(e) => setSelectedAuthor(e.target.value)}
        >
          <option value="">Author</option>
          {Array.isArray(authors) && authors.length
            ? authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))
            : null}
        </select>
      </div>

      <div className="d-flex justify-content-between">
        <button className="btn btn-sm btn-outline-secondary" onClick={resetFilters}>
          Reset
        </button>
        <button className="btn btn-sm btn-primary" onClick={applyFilters}>
          Apply
        </button>
      </div>
    </div>
  );
}
