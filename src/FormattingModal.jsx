
import { useState } from "react";
export default function AdvancedSectionFormattingModal({ onClose }) {
  const [form, setForm] = useState({
    directions: "",
    singleQuestionLayout: "SingleColumn",
    passageLayout: "SingleColumn",
    calculator: "Default",
    referenceSheet: "noSheet",
    allottedTime: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
    const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", form);
    onClose();
  };

  return (
    <>
     
      <div className="modal-backdrop-custom" onClick={onClose}></div>

    
      <div className="modal show d-block" tabIndex="-1">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
           
            <div className="modal-header">
              <h4 className="modal-title">Advanced Section Formatting</h4>
              <button className="btn-close" onClick={onClose}></button>
            </div>

          
            <div className="modal-body">
              <form onSubmit={handleSubmit}>
              
                <div className="mb-3">
                  <label className="form-label fw-bold">Directions</label>
                  <textarea
                    id="directions"
                    name="directions"
                    className="form-control"
                    rows="4"
                    value={form.directions}
                    onChange={handleChange}
                    placeholder="Enter directions here"
                  />
                </div>

               
                <div className="mb-3">
                  <label className="form-label fw-bold">Single Question Layout</label>
                  <select
                    name="singleQuestionLayout"
                    className="form-control"
                    value={form.singleQuestionLayout}
                    onChange={handleChange}
                  >
                    <option value="oneColumn">Single Column</option>
                    <option value="twoColumns">Dual Column</option>
                  </select>
                </div>

               
                <div className="mb-3">
                  <label className="form-label fw-bold">Passage Layout</label>
                  <select
                    name="passageLayout"
                    className="form-control"
                    value={form.passageLayout}
                    onChange={handleChange}
                  >
                    <option value="standard">Single Column</option>
                    <option value="sideBySide">Dual Column</option>
                  </select>
                </div>

               
                <div className="mb-3">
                  <label className="form-label fw-bold">Calculator</label>
                  <select
                    name="calculator"
                    className="form-control"
                    value={form.calculator}
                    onChange={handleChange}
                  >
                    <option value="default">Default</option>
                    <option value="none">None</option>
                    <option value="basic">Basic</option>
                    <option value="graphing">Graphing</option>
                    <option value="scientific">Scientific</option>
                  </select>
                </div>

              
                <div className="mb-3">
                  <label className="form-label fw-bold">Reference Sheet</label>
                  <select
                    name="referenceSheet"
                    className="form-control"
                    value={form.referenceSheet}
                    onChange={handleChange}
                  >
                    <option value="noSheet">No Reference Sheet</option>
                    <option value="referenceSheet">Reference Sheet</option>
                  </select>
                </div>

               
                <div className="mb-3">
                  <label className="form-label fw-bold">Allotted Time</label>
                  <select
                    type="number"
                    name="allottedTime"
                    className="form-control"
                    value={form.allottedTime}
                    onChange={handleChange}
                  >
                    <option value="default">Default</option>
                     <option value="custom">Custom</option>

                  </select>
                </div>

                <div className="text-end">
                 <button className="btn btn-primary me-2" onClick={handleSubmit}>
                  Form Submitted
                </button>
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
