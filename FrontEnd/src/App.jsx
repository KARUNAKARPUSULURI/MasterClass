import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css"

const API_URL = "http://localhost:5000/users";

function App() {
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    axios.get(API_URL).then((res) => setUsers(res.data));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddUser = () => {
    axios.post(API_URL, formData).then((res) => {
      setUsers([...users, res.data]);
      setFormData({ name: "", email: "" });
    });
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email });
  };

  const handleUpdate = () => {
    axios.put(`${API_URL}/${editingUser.id}`, formData).then((res) => {
      setUsers(users.map((user) => (user.id === editingUser.id ? res.data : user)));
      setEditingUser(null);
      setFormData({ name: "", email: "" });
    });
  };

  const handleDelete = (id) => {
    axios.delete(`${API_URL}/${id}`).then(() => {
      setUsers(users.filter((user) => user.id !== id));
    });
  };

  return (
    <div className="container">
      <h2>User Management</h2>

      <div>
        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Name" />
        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" />
        {editingUser ? (
          <button onClick={handleUpdate}>Update</button>
        ) : (
          <button onClick={handleAddUser}>Add User</button>
        )}
      </div>

      <table border="1">
        <thead>
          <tr>
            <th>ID</th> <th>Name</th> <th>Email</th> <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                <button onClick={() => handleEdit(user)}>Edit</button>
                <button onClick={() => handleDelete(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
