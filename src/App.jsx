
import { useState, useEffect } from "react";
import TestBuilder from "./TestBuilder";

const JWT_TOKEN =
  "Bearer eyJhbGciOiJIUzI1NiJ9.eyJ0cnVlX3VzZXJfaWQiOm51bGwsInVzZXJfaWQiOiIxM2I2M2ZjZS0zNGRjLTRjZjEtYTFkMC0xOGE4NzdjMmYwNDEiLCJleHAiOjE4MDE1Njk2MTV9.16dYT6AFVYXcplwayaAjEyxl_tjQMVrJ7YJLTnkBMks";

function App() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetch("https://api.devttest.com/api/v1/commons/generics/get_course", {
      headers: { authorization: JWT_TOKEN },
    })
      .then((res) => res.json())
      .then((res) => {
        if (!Array.isArray(res?.data)) {
          setCourses([]);
          return;
        }

        const list = res.data
          .map((c) => c.course ?? c)
          .filter(Boolean)
          .map((c) => ({
            id: c.id,
            name: c.name ?? c.title ?? "Unnamed",
            title: c.title ?? c.name ?? "Unnamed",
          }));
        setCourses(list);
      })
      .catch((err) => console.error("Courses API Error:", err));
  }, []);

  const fetchQuestions = async ({ sourceIds, page = 1, perPage = 10, search = "" }) => {
    try {
      const payload = {
        ids: sourceIds,      
        author: "",
        difficulty: "",
        start: (page - 1) * perPage,
        length: perPage,
        search: search || undefined,
      };

      const res = await fetch(
        "https://api.devttest.com/api/v1/commons/test_builders/get_all_questions",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", authorization: JWT_TOKEN },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      const items = Array.isArray(data?.data?.data) ? data.data.data : [];
      const total = data?.data?.total_count ?? items.length;

      return { items, total };
    } catch (err) {
      console.error("Questions API Error:", err);
      return { items: [], total: 0 };
    }
  };

  const fetchPassages = async ({ sourceIds, page = 1, perPage = 10, search = "" }) => {
    try {
      const payload = {
        ids: sourceIds,
        author: "",
        difficulty: "",
        start: (page - 1) * perPage,
        length: perPage,
        search: search || undefined,
      };

      const res = await fetch(
        "https://api.devttest.com/api/v1/commons/test_builders/get_all_passages",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", authorization: JWT_TOKEN },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      const items = Array.isArray(data?.data?.data) ? data.data.data : [];
      const total = data?.data?.total_count ?? items.length;

      return { items, total };
    } catch (err) {
      console.error("Passages API Error:", err);
      return { items: [], total: 0 };
    }
  };

  return (
    <div className="container-fluid mt-3">
      <TestBuilder
        courses={courses}
        fetchAllQuestions={fetchQuestions}   
        fetchAllPassages={fetchPassages}     
      />
    </div>
  );
}

export default App;

