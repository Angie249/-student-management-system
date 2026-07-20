const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// In-memory student database seed data
let students = [
  { id: 1, name: 'Alex Johnson', email: 'alex@university.edu', age: 20, major: 'Computer Science', status: 'Active' },
  { id: 2, name: 'Samantha Reed', email: 'samantha@university.edu', age: 22, major: 'Data Science', status: 'Active' },
  { id: 3, name: 'Michael Chen', email: 'michael@university.edu', age: 21, major: 'Electrical Engineering', status: 'Inactive' }
];

// 1. READ ALL (with optional query filter)
app.get('/api/students', (req, res) => {
  const { search } = req.query;
  if (search) {
    const term = search.toLowerCase();
    const filtered = students.filter(
      s => s.name.toLowerCase().includes(term) || 
           s.email.toLowerCase().includes(term) || 
           s.major.toLowerCase().includes(term)
    );
    return res.json(filtered);
  }
  res.json(students);
});

// 2. READ ONE
app.get('/api/students/:id', (req, res) => {
  const student = students.find(s => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

// 3. CREATE
app.post('/api/students', (req, res) => {
  const { name, email, age, major, status } = req.body;

  if (!name || !email || !major) {
    return res.status(400).json({ error: 'Name, email, and major are required' });
  }

  const newStudent = {
    id: Date.now(),
    name,
    email,
    age: Number(age) || 18,
    major,
    status: status || 'Active'
  };

  students.push(newStudent);
  res.status(201).json(newStudent);
});

// 4. UPDATE
app.put('/api/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = students.findIndex(s => s.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Student not found' });
  }

  const { name, email, age, major, status } = req.body;

  students[index] = {
    ...students[index],
    name: name ?? students[index].name,
    email: email ?? students[index].email,
    age: age ? Number(age) : students[index].age,
    major: major ?? students[index].major,
    status: status ?? students[index].status
  };

  res.json(students[index]);
});

// 5. DELETE
app.delete('/api/students/:id', (req, res) => {
  const id = Number(req.params.id);
  const exists = students.some(s => s.id === id);

  if (!exists) {
    return res.status(404).json({ error: 'Student not found' });
  }

  students = students.filter(s => s.id !== id);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`🎓 Student Management API running on http://localhost:${PORT}`);
});