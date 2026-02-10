import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function AllSectionsForm({ 
  form, 
  courses, 
  sections, 
  onFormChange, 
  onDragEnd 
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  return (
    <div className="row">
      <div className="col-md-6">
        <div className="tab-content bg-white p-3 rounded-bottom">
          <form>
            <div className="mb-3">
              <input
                type="text"
                name="title"
                placeholder="Title"
                className="form-control"
                value={form.title}
                onChange={onFormChange}
              />
            </div>

            <div className="mb-3">
             
            <select
               className="form-select mb-3"
               value={form.courseId || ""}
              onChange={(e) =>
                  onFormChange({
                    target: {
                     name: "courseId",
                     value: e.target.value,
                   },
                 })
                }
            >
            <option value="">Select Course</option>
            {courses.map((c, index) => (
            <option key={c.id ?? index} value={c.id}>
           {c.name || c.title}
           </option>
           ))}

           </select>

            </div>

            <div className="row mb-3">
              <div className="col-md-6">
                <select
                  name="visibility"
                  className="form-select"
                  value={form.visibility}
                  onChange={onFormChange}
                >
                  <option value="private">Private</option>
                  <option value="public">Public</option>
                </select>
              </div>

              <div className="col-md-6">
                <select
                  className="form-select"
                  value={form.isLocked}
                  onChange={(e) =>
                    onFormChange({
                      target: {
                        name: "isLocked",
                        type: "checkbox",
                        checked: e.target.value === "true"
                      }
                    })
                  }
                >
                  <option value="true">Locked</option>
                  <option value="false">Unlocked</option>
                </select>
              </div>
            </div>

            <div className="d-flex align-items-center mb-4">
              <p className="me-3 mb-0 fw-bold">Full Length Test</p>
              <div className="form-check form-switch">
                <input
                  type="checkbox"
                  name="isFLT"
                  className="form-check-input"
                  checked={form.isFLT}
                  onChange={onFormChange}
                />
              </div>
            </div>

            <hr />

            <p className="fst-italic text-center fw-bold">
               Drag and Drop to re-arrange sections below
            </p>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {sections.length === 0 ? (
                  <div className="alert alert-light text-center">
                    
                  </div>
                ) : (
                  sections.map((s) => (
                    <SortableItem key={s.id} section={s} />
                  ))
                )}
              </SortableContext>
            </DndContext>
          </form>
        </div>
      </div>
    </div>
  );
}

function SortableItem({ section }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="border rounded p-2 mb-2 d-flex justify-content-between align-items-center"
    >
      <strong>{section.order}</strong>

      <div className="text-muted">
        { 0}⚖{" "}
        { 0}❓
      </div>
    </div>
  );
}

