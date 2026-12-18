
import { useState } from "react";

function AddStudent({ onAdd }) {
  const [student, setStudent] = useState({
    name: "",
    age: "",
    course: ""
  });

  const handleChange = (e) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!student.name || !student.age || !student.course) {
      alert("Please fill all fields");
      return;
    }

    await onAdd({
      ...student,
      age: Number(student.age)
    });

    setStudent({ name: "", age: "", course: "" });
  };

  return (
    <div className="form-container" id="add">
      <h2>Add New Student</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={student.name}
          onChange={handleChange}
        />

        <input
          type="number"
          name="age"
          placeholder="Student Age"
          value={student.age}
          onChange={handleChange}
        />

        <input
          type="text"
          name="course"
          placeholder="Course"
          value={student.course}
          onChange={handleChange}
        />

        <button type="submit">Add Student</button>
      </form>
    </div>
  );
}

export default AddStudent;
