
function Student() {
  const [student, setStudent] = useState({
    name: "",
    rollNo: "",
    email: "",
    branch: "",
    semester: "",
  });

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ padding: "30px", width: "400px" }}>
      <h2>🎓 Student Details</h2>

      <input
        type="text"
        name="name"
        placeholder="Student Name"
        value={student.name}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <input
        type="text"
        name="rollNo"
        placeholder="Roll Number"
        value={student.rollNo}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={student.email}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <input
        type="text"
        name="branch"
        placeholder="Branch"
        value={student.branch}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "10px" }}
      />

      <input
        type="number"
        name="semester"
        placeholder="Current Semester"
        value={student.semester}
        onChange={handleChange}
        style={{ width: "100%", marginBottom: "20px" }}
      />

      <h3>✅ Entered Data</h3>
      <p><b>Name:</b> {student.name}</p>
      <p><b>Roll No:</b> {student.rollNo}</p>
      <p><b>Email:</b> {student.email}</p>
      <p><b>Branch:</b> {student.branch}</p>
      <p><b>Semester:</b> {student.semester}</p>
    </div>
  );
}

export default Student;
