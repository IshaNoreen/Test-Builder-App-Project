
export default function QuestionRow({ question }) {
  const fullText = question.question;

 
  const truncateHTML = (html, limit = 120) => {
    const temp = document.createElement("div");
    temp.innerHTML = html;
    const text = temp.innerText || temp.textContent || "";
    if (text.length <= limit) return html;
    return text.slice(0, limit) + " .....";
  };

  const shortText = truncateHTML(fullText, 120);

  return (
    <div className="border rounded p-2 mb-2 d-flex align-items-start justify-content-between">
      
    
      <div
        className="question-text  flex-grow-1 me-3"
        dangerouslySetInnerHTML={{ __html: shortText }}
        title={fullText.replace(/<[^>]+>/g, "")}
      />

      <span className="text-muted flex-shrink-0">
        {question.difficulty} ⚖ {question.evad}❓
      </span>
    </div>
  );
}

