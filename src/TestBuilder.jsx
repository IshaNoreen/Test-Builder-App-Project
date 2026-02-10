
import { useState } from "react";
import SectionTabContent from "./SectionTabContent";
import TabNavigation from "./TabNavigation";
import AllSectionsForm from "./AllSectionsForm";
import { arrayMove } from "@dnd-kit/sortable";

export default function TestBuilder({ courses , 
  fetchAllQuestions,
  fetchAllPassages, }) {
  const [sections, setSections] = useState([]);
  const [activeSectionId, setActiveSectionId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    courseId: "",
    visibility: "private",
    isLocked: true,
    isFLT: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  // const addSection = () => {
  //   setSections((prev) => [
  //     ...prev,
  //     {
  //       id: Date.now(),
  //       order: prev.length + 1,
  //       name: `Section ${prev.length + 1}`,
  //       topicType: "",
  //       courseId: "",
  //       sources: [],
  //       activeTab: "questions",
  //       questions: [],
  //       passages: [],
  //       selectedQuestions: [],
  //       selectedPassages: [],
  //     },
  //   ]);
  // };

  const addSection = () => {
  setSections((prev) => {
    const maxOrder =
      prev.length > 0
        ? Math.max(...prev.map((s) => s.order))
        : 0;

    return [
      ...prev,
      {
        id: Date.now(),
        order: maxOrder + 1,
        name: `Section ${maxOrder + 1}`,
        topicType: "",
        courseId: "",
        sources: [],
        activeTab: "questions",
        questions: [],
        passages: [],
        selectedQuestions: [],
        selectedPassages: [],
      },
    ];
  });
};


  const removeSection = (id) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    setActiveSectionId((prev) => (prev === id ? null : prev));
  };

  const handleSave = () => {
    console.log("Test Data:", form, sections);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);

    setSections((items) => arrayMove(items, oldIndex, newIndex));
  };

  return (
    <div className="container-fluid mt-3">
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h3 className="card-title mb-0">Test Builder</h3>
          <button className="btn btn-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>

      <div className="row mt-3">
        <div className="col-md-6">
          <TabNavigation
            sections={sections}
            activeSectionId={activeSectionId}
            onTabChange={setActiveSectionId}
            onAddSection={addSection}
            onRemoveSection={removeSection}
          />
        </div>
      </div>

      {activeSectionId === null && (
        <AllSectionsForm
          form={form}
          courses={courses}
          sections={sections}
          onFormChange={handleChange}
          onDragEnd={handleDragEnd}
        />
      )}

    
          {activeSectionId !== null && (

        <SectionTabContent
          section={sections.find((s) => s.id === activeSectionId)}
          courseId={form.courseId}
          fetchAllQuestions={fetchAllQuestions}
          fetchAllPassages={fetchAllPassages}
          onChange={(changes) =>
            setSections((prev) =>
              prev.map((s) =>
                s.id === activeSectionId ? { ...s, ...changes } : s
              )
            )
          }
        />

      )}

     

    </div>
  );
}
