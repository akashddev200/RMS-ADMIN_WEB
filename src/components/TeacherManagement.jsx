// src/components/TeacherManagement.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Table,
  Button,
  Form,
  Row,
  Col,
  Alert,
  Spinner,
  Card,
} from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from "react-router-dom";



const TeacherManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();



  // Fetch all teachers on component mount
  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('http://localhost:5000/api/admin/teachers', {
        withCredentials: true,
      });
      setTeachers(res.data);
    } catch (err) {
      console.error('Error fetching teachers:', err);
      setError(
        err.response?.data?.msg ||
          'Failed to load teachers. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Basic client-side validation
    if (!formData.name.trim() || !formData.email.trim()) {
      setError('Name and Email are required.');
      setLoading(false);
      return;
    }

    try {
      if (editId) {
        // Update existing teacher
        await axios.put(
          `http://localhost:5000/api/admin/teachers/${editId}`,
          {
            name: formData.name.trim(),
            email: formData.email.trim(),
            // Only send password if user entered a new one
            ...(formData.password.trim() && { password: formData.password }),
          },
          { withCredentials: true }
        );
        setSuccess('Teacher updated successfully!');
      } else {
        // Create new teacher
        if (!formData.password.trim()) {
          setError('Password is required when adding a new teacher.');
          setLoading(false);
          return;
        }
        await axios.post(
          'http://localhost:5000/api/admin/teachers',
          {
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password.trim(),
            role: 'teacher', // fixed role
          },
          { withCredentials: true }
        );
        setSuccess('Teacher added successfully!');
      }

      // Reset form
      setFormData({ name: '', email: '', password: '' });
      setEditId(null);
      fetchTeachers(); // refresh list
    } catch (err) {
      console.error('Error saving teacher:', err);
      setError(
        err.response?.data?.msg ||
          (editId ? 'Failed to update teacher.' : 'Failed to add teacher.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (teacher) => {
    setFormData({
      name: teacher.name,
      email: teacher.email,
      password: '', // do NOT pre-fill password for security
    });
    setEditId(teacher._id);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this teacher?')) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.delete(`http://localhost:5000/api/admin/teachers/${id}`, {
        withCredentials: true,
      });
      setSuccess('Teacher deleted successfully!');
      fetchTeachers();
    } catch (err) {
      console.error('Error deleting teacher:', err);
      setError(err.response?.data?.msg || 'Failed to delete teacher.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({ name: '', email: '', password: '' });
    setEditId(null);
    setError('');
    setSuccess('');
  };

  return (
  <div style={{ background: "#f4f6fb", minHeight: "100vh" }}>
    
    {/* Gradient Header */}
    <div
      style={{
        background: "linear-gradient(90deg, #198754, #20c997)",
        padding: "30px 40px",
        color: "white",
      }}
      className="d-flex justify-content-between align-items-center"
    >
      <div>
        <h2 className="fw-bold mb-1">Teacher Management</h2>
        <p className="mb-0 opacity-75">
          Add, update and manage teachers
        </p>
      </div>

      <Button
    variant="outline-dark"
    onClick={() => navigate("/dashboard")}
    className="px-4"
  >
    ← Back to Dashboard
  </Button>
    </div>

    <Container className="py-5">

      {(error || success) && (
        <Alert
          variant={error ? "danger" : "success"}
          dismissible
          onClose={() => {
            setError("");
            setSuccess("");
          }}
          className="mb-4 shadow-sm"
        >
          {error || success}
        </Alert>
      )}

      {/* Form Card */}
      <Card
        className="mb-5 border-0 shadow-lg"
        style={{ borderRadius: "16px" }}
      >
        <Card.Body className="p-4">
          <h5 className="fw-bold mb-4">
            {editId ? "Update Teacher" : "Add New Teacher"}
          </h5>

          <Form onSubmit={handleSubmit}>
            <Row className="g-4">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full name"
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="teacher@example.com"
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={4}>
                <Form.Group>
                  <Form.Label>
                    {editId
                      ? "New Password (optional)"
                      : "Password (required)"}
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={
                      editId ? "Leave blank to keep current" : ""
                    }
                    required={!editId}
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="mt-4 d-flex gap-3">
              <Button
                type="submit"
                variant={editId ? "warning" : "success"}
                className="px-4"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" /> Saving...
                  </>
                ) : editId ? (
                  "Update Teacher"
                ) : (
                  "Add Teacher"
                )}
              </Button>

              {editId && (
                <Button
                  variant="secondary"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
              )}
            </div>
          </Form>
        </Card.Body>
      </Card>

      {/* Teachers Table */}
      <Card
        className="border-0 shadow-sm"
        style={{ borderRadius: "16px" }}
      >
        <Card.Header className="bg-white border-0">
          <h5 className="fw-semibold mb-0">
            All Teachers ({teachers.length})
          </h5>
        </Card.Header>

        <Card.Body className="p-0">
          {teachers.length === 0 ? (
            <Alert variant="info" className="m-3 text-center">
              No teachers found.
            </Alert>
          ) : (
            <Table
              hover
              responsive
              className="align-middle mb-0"
            >
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Created</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher, index) => (
                  <tr key={teacher._id}>
                    <td>{index + 1}</td>
                    <td className="fw-medium">
                      {teacher.name}
                    </td>
                    <td>{teacher.email}</td>
                    <td>
                      {new Date(
                        teacher.createdAt
                      ).toLocaleDateString()}
                    </td>
                    <td className="text-center">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEdit(teacher)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() =>
                          handleDelete(teacher._id)
                        }
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  </div>
);
}

export default TeacherManagement;