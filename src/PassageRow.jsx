import { useState } from "react";

export default function PassageRow({ passage }) {
  const [open, setOpen] = useState(false);

  const questions = Array.isArray(passage.questions) ? passage.questions : [];
  const hasRecords = questions.length > 0;

 
  const truncateHTML = (html, limit = 120) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    const text = temp.innerText || temp.textContent || "";
    if (text.length <= limit) return html;
    return text.slice(0, limit) + " .....";
  };

  return (
    <div className="border rounded mb-2">
   
      <div
        className="d-flex justify-content-between align-items-center px-3 py-2"
        style={{ cursor: "pointer" }}
        onClick={() => setOpen(!open)}
      >
        <span className="flex-grow-1 me-3 ">{passage.name}</span>
        <i className={`bi bi-chevron-${open ? "up" : "down"}`} />
      </div>

     
      {open && (
        <div className="px-3 pb-3">
          <div className="fw-semibold small mb-2">Questions</div>

          {!hasRecords && (
            <div className="alert alert-info py-2 mb-0">No Record Found</div>
          )}

          {questions.map((q) => {
            const fullText = q.name || "No Name";
            const shortText = truncateHTML(fullText, 120);
            return (
              <div
                key={q.id}
                className="border rounded p-2 mb-2 d-flex align-items-start justify-content-between"
              >
                <div
                  className="question-text flex-grow-1 me-3"
                  dangerouslySetInnerHTML={{ __html: shortText }}
                  title={fullText.replace(/<[^>]+>/g, "")}
                />
                <span className="text-muted flex-shrink-0">
                  {q.difficulty} ⚖ {q.evad}❓
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
