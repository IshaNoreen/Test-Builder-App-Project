
import { useState, useEffect } from "react";
import {
  DndContext,
  useSensor,
  useSensors,
  PointerSensor,
  closestCorners,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import QuestionSourceSelect from "./QuestionSourceSelect";
import QuestionRow from "./QuestionRow";
import PassageRow from "./PassageRow";
import FilterModal from "./FilterModal";
import FormattingModal from "./FormattingModal";

function DraggableItem({ id, item, type }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id });

  const style = {
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
    marginBottom: "5px",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {type === "question" ? (
        <QuestionRow question={item} />
      ) : (
        <PassageRow passage={item} />
      )}
    </div>
  );
}


function DroppablePanel({ id, children }) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: { panel: id }, 
  });

  const style = {
    minHeight: "150px",
    padding: "10px",
    border: "1px solid #ddd",
    backgroundColor: isOver ? "#e6f7ff" : "#f8f9fa",
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children}
    </div>
  );
}

export default function SectionTabContent({
  section,
  courseId,
  onChange,
  fetchAllQuestions,
  fetchAllPassages,
}) {
  if (!section) return null;

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [originalIndices, setOriginalIndices] = useState({});
  const [showFilter, setShowFilter] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);

  const [filters, setFilters] = useState({ 
  difficulty: "",
  topicIds: [],
  subtopicIds: [],
  authorId: ""
});



  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const setTab = (tab) => {
  setCurrentPage(1);
  setSearch("");

  setFilters({
    difficulty: "",
    topicIds: [],
    subtopicIds: [],
    authorId: ""
  });

  onChange({ activeTab: tab });
};


  const data =
    section.activeTab === "questions"
      ? section.questions || []
      : section.passages || [];

  useEffect(() => {

    if (section.type === "break") {
    onChange({
      questions: [],
      passages: [],
      selectedQuestions: [],
      selectedPassages: [],
    });

    setTotalCount(0);
    setTotalPages(0);
    setCurrentPage(1);
    return; 
  }
    const fetchData = async () => {

        if (!section.sources || section.sources.length === 0) {
      return;
    }

const sourceIds =
  filters.topicIds && filters.topicIds.length > 0
    ? filters.topicIds
    : section.sources.filter((s) => s !== "ALL_SELECTED");

if (!sourceIds.length) return;
     try {
      const payload = {
         sourceIds: sourceIds, 
         page: currentPage,
         perPage: pageSize,
         search: search || undefined,
       
         difficulty: filters.difficulty || undefined,
         subtopicIds: filters.subtopicIds?.length ? filters.subtopicIds : undefined,
         authorId: filters.authorId || undefined,
     };


        if (section.activeTab === "questions") {
          const res = await fetchAllQuestions(payload);

          onChange({
            questions: res.items.map((q) => ({
              id: q.id,
              question: q.name,
              difficulty: q.difficulty,
              evad: q.evad || q.marks || 0,
            })),
          });

          setOriginalIndices(
            res.items.reduce((a, i, idx) => ({ ...a, [i.id]: idx }), {})
          );

          const total = res.total ?? res.total_count ?? 0;
          setTotalCount(total);
          setTotalPages(Math.max(Math.ceil(total / pageSize), 1));
        } else {
          const res = await fetchAllPassages(payload);

          onChange({
            passages: res.items.map((p) => ({
              id: p.id,
              name: p.passage_title || p.title || p.name || "No Name",
              difficulty: p.difficulty || 0,
              evad: p.evad || 0,
              questions: Array.isArray(p.questions)
                ? p.questions.map((q) => ({
                    id: q.id,
                    name: q.name || "No Name",
                    difficulty: q.difficulty || 0,
                    evad: q.evad || 0,
                  }))
                : [],
            })),
          });

          setOriginalIndices(
            res.items.reduce((a, i, idx) => ({ ...a, [i.id]: idx }), {})
          );

          const total = res.total ?? res.total_count ?? 0;
          setTotalCount(total);
          setTotalPages(Math.max(Math.ceil(total / pageSize), 1));
        }
      } finally {

      }
    }

    fetchData();
  }, [section.type, section.sources, currentPage, pageSize, search, section.activeTab, filters]);

  useEffect(() => {
  
  if (!section.sources || section.sources.length === 0) {
    onChange({
      questions: [],
      passages: [],
      selectedQuestions: [],
      selectedPassages: [],
    });

    setTotalCount(0);
    setTotalPages(0);
    setCurrentPage(1);
  }
}, [section.sources]);

  useEffect(() => setCurrentPage(1), [search, pageSize, section.activeTab]);
  const handleDragEnd = ({ active, over }) => {
    if (!over) return;

    const itemId = active.id;
    const toPanel = over.data?.current?.panel ?? over.id;
    if (toPanel === "left-panel") {
      const item = data.find((d) => d.id === itemId);
      if (!item) return;

      if (section.activeTab === "questions") {
        onChange({
          selectedQuestions: [...(section.selectedQuestions || []), item],
          questions: data.filter((d) => d.id !== itemId),
        });
      } else {
        onChange({
          selectedPassages: [...(section.selectedPassages || []), item],
          passages: data.filter((d) => d.id !== itemId),
        });
      }
    }

    if (toPanel === "right-panel") {
      if (section.activeTab === "questions") {
        const item = (section.selectedQuestions || []).find((q) => q.id === itemId);
        if (!item) return;

        const idx = originalIndices[itemId] ?? data.length;
        const newData = [...data];
        newData.splice(idx, 0, item);

        onChange({
          questions: newData,
          selectedQuestions: (section.selectedQuestions || []).filter(
            (q) => q.id !== itemId
          ),
        });
      } else {
        const item = (section.selectedPassages || []).find((p) => p.id === itemId);
        if (!item) return;

        const idx = originalIndices[itemId] ?? data.length;
        const newData = [...data];
        newData.splice(idx, 0, item);

        onChange({
          passages: newData,
          selectedPassages: (section.selectedPassages || []).filter(
            (p) => p.id !== itemId
          ),
        });
      }
    }
  };

 
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={handleDragEnd}
    >
    
       <div className="row">
       
      <div className="col-md-6">
      <div className="card p-3 mb-3">
   
      <input
       className="form-control mb-3"
       value={section.name.replace("Section ", "")}
       onChange={(e) => onChange({ name: e.target.value })}
     />

    <select
      className="form-select mb-3"
      value={section.type || "multiple"}
      onChange={(e) =>
      onChange({
      type: e.target.value,
     
      ...(e.target.value === "break"
        ? {
            sources: [],
            questions: [],
            passages: [],
            selectedQuestions: [],
            selectedPassages: [],
          }
        : {}),
    })
  }
>
  <option value="multiple">Multiple Topics</option>
  <option value="break">Break</option>
</select>

    {section.type !== "break" && (
  <>
    {!courseId ? (
      <div className="text-muted mb-3">
        Select a course in the <strong>All Sections</strong> tab first to load topics here.
      </div>
    ) : (
      <div className="mb-3">
        <label className="form-label small text-muted">Select topics</label>
        <QuestionSourceSelect
          selected={section.sources || []}
          onChange={(sources) => onChange({ sources })}
          courseId={courseId}
        />
      </div>
    )}
  
    {section.type !== "break" && (
  <button
    className="btn btn-success w-100 mt-3"
    onClick={() => setShowAdvanceModal(true)}
  >
    Advance Section Formatting
  </button>
)}

{showAdvanceModal && (
  <FormattingModal
    onClose={() => setShowAdvanceModal(false)}
    section={section} 
    onSave={(updatedSection) => {
      onChange(updatedSection);
      setShowAdvanceModal(false);
    }}
  />
)}

    <div className="text-center text-muted py-4">
      Drag and Drop to re-arrange question/passage below
    </div>
     
    {section.type !== "break" && (
    <DroppablePanel id="left-panel">
      {(section.selectedQuestions || []).map((q) => (
        <DraggableItem key={q.id} id={q.id} item={q} type="question" />
      ))}
      {(section.selectedPassages || []).map((p) => (
        <DraggableItem key={p.id} id={p.id} item={p} type="passage" />
      ))}
      {!(section.selectedQuestions?.length || section.selectedPassages?.length) && (
        <div className="text-center text-muted">Drop items here</div>
      )}
    </DroppablePanel>
    )}

    <div className="border-top pt-3 text-center fw-bold">
      {section.selectedPassages?.length || 0} Passages,{" "}
      {section.selectedQuestions?.length || 0} Questions,{" "}
      {(section.selectedQuestions || []).reduce(
        (sum, q) => sum + (q.difficulty || 0),
        0
      )}{" "}
      Difficulty,{" "}
      {(section.selectedQuestions || []).reduce((sum, q) => sum + (q.evad || 0), 0)}{" "}
      EVAD
    </div>
      </>
  )}
    </div>
  </div>

        <div className="col-md-6">
          <div className="card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
             
              <h5>Questions</h5>
              <button
               className="btn btn-outline-secondary position-relative"
               onClick={() => setShowFilter((p) => !p)}
         >
        <i className="bi bi-funnel"></i>
       </button>

            <FilterModal
              show={showFilter}
              onClose={() => setShowFilter(false)}
              courseId={courseId}
              topicIds={section.sources?.filter((id) => id !== "ALL_SELECTED") || []}
              onApply={(appliedFilters) => {
                setFilters(appliedFilters);
                setCurrentPage(1); 
              }}
            />

            </div>
            {section.type !== "break" && (
            <ul className="nav nav-tabs mb-3">
              {["questions", "passages"].map((t) => (
                <li className="nav-item" key={t}>
                  <button
                    className={`nav-link ${section.activeTab === t ? "active" : ""}`}
                    onClick={() => setTab(t)}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                </li>
              ))}
            </ul>
            )}

            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="d-flex align-items-center gap-2">
                <span>Show</span>
                <select
                  className="form-select form-select-sm w-auto"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <span>entries</span>
              </div>

              <div className="position-relative" style={{ width: "200px" }}>
                <i
                  className="bi bi-search position-absolute text-muted"
                  style={{ top: "50%", left: "10px", transform: "translateY(-50%)" }}
                ></i>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search"
                  style={{ paddingLeft: "35px" }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <DroppablePanel id="right-panel">
               {section.type === "break" ? (
                  <div className="alert alert-info text-center">
                    No Data Found
                  </div>
                ) : data.length ? (
                  data.map((item) => (
                    <DraggableItem
                      key={item.id}
                      id={item.id}
                      item={item}
                      type={section.activeTab === "questions" ? "question" : "passage"}
                    />
                  ))
                ) : (
                  <div className="alert alert-info">No Record Found</div>
                )}
           </DroppablePanel>

              {data.length > 0 && totalCount > 0 && (

              <div className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  {(() => {
                    const from = (currentPage - 1) * pageSize + 1;
                    const to = Math.min(currentPage * pageSize, totalCount);
                    return `Showing ${from} to ${to} of ${totalCount} entries`;
                  })()}
                </small>

                {totalPages > 1 && (
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                      >
                        ‹
                      </button>
                    </li>
                    {(() => {
                      const pages = [];
                      if (totalPages <= 7) {
                        for (let i = 1; i <= totalPages; i++) pages.push(i);
                      } else {
                        if (currentPage <= 4) {
                          pages.push(1, 2, 3, 4, 5, "...", totalPages);
                        } else if (currentPage >= totalPages - 3) {
                          pages.push(
                            1,
                            "...",
                            totalPages - 4,
                            totalPages - 3,
                            totalPages - 2,
                            totalPages - 1,
                            totalPages
                          );
                        } else {
                          pages.push(
                            1,
                            "...",
                            currentPage - 1,
                            currentPage,
                            currentPage + 1,
                            "...",
                            totalPages
                          );
                        }
                      }

                      return pages.map((p, idx) =>
                        p === "..." ? (
                          <li key={`ellipsis-${idx}`} className="page-item disabled">
                            <span className="page-link">…</span>
                          </li>
                        ) : (
                          <li
                            key={p}
                            className={`page-item ${currentPage === p ? "active" : ""}`}
                          >
                            <button className="page-link" onClick={() => setCurrentPage(p)}>
                              {p}
                            </button>
                          </li>
                        )
                      );
                    })()}

                    <li
                      className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}
                    >
                      <button
                        className="page-link"
                        onClick={() =>
                          currentPage < totalPages && setCurrentPage(currentPage + 1)
                        }
                      >
                        ›
                      </button>
                    </li>
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

    </DndContext>
  );
}
