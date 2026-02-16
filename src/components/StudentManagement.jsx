// src/components/StudentManagement.js
import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Form,
  Container,
  Row,
  Col,
  Card,
  Alert,
  Spinner,
  Badge,
} from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ArrowLeftCircle } from 'react-bootstrap-icons';

const StudentManagement = () => {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    registerNumber: "",
    class: "",
    section: "",
    dateOfBirth: "",
  });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:5000/api/admin/students", {
        withCredentials: true,
      });
      setStudents(res.data || []);
    } catch (err) {
      setError("Failed to fetch students. Please try again.");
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
    setError("");
    setSuccess("");
    setLoading(true);

    // Basic validation
    if (!formData.name.trim() || !formData.registerNumber.trim() || !formData.class.trim()) {
      setError("Name, Register Number, and Class are required.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : undefined,
      };

      if (editId) {
        // Update
        await axios.put(
          `http://localhost:5000/api/admin/students/${editId}`,
          payload,
          { withCredentials: true }
        );
        setSuccess("Student updated successfully!");
      } else {
        // Add new
        await axios.post(
          "http://localhost:5000/api/admin/students",
          payload,
          { withCredentials: true }
        );
        setSuccess("Student added successfully!");
      }

      // Reset form
      setFormData({
        name: "",
        registerNumber: "",
        class: "",
        section: "",
        dateOfBirth: "",
      });
      setEditId(null);
      fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.msg ||
        (editId ? "Failed to update student." : "Failed to add student.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setFormData({
      name: student.name || "",
      registerNumber: student.registerNumber || "",
      class: student.class || "",
      section: student.section || "",
      dateOfBirth: student.dateOfBirth
        ? new Date(student.dateOfBirth).toISOString().split("T")[0]
        : "",
    });
    setEditId(student._id);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;

    setLoading(true);
    setError("");
    try {
      await axios.delete(`http://localhost:5000/api/admin/students/${id}`, {
        withCredentials: true,
      });
      setSuccess("Student deleted successfully!");
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to delete student.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setFormData({
      name: "",
      registerNumber: "",
      class: "",
      section: "",
      dateOfBirth: "",
    });
    setError("");
    setSuccess("");
  };

  return (
    <div style={{ background: "#f8f9fc", minHeight: "100vh", padding: "40px 0" }}>
      <Container>
        {/* Header with Back Button */}
        <div className="d-flex justify-content-between align-items-center mb-5 pb-3 border-bottom">
          <div>
            <h2 className="fw-bold mb-1 text-primary">Student Management</h2>
            <p className="text-muted mb-0">
              Add, edit, and manage student records
            </p>
          </div>

          <Button
            variant="outline-primary"
            className="d-flex align-items-center gap-2 px-4 py-2 shadow-sm"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeftCircle size={20} />
            Back to Dashboard
          </Button>
        </div>

        {/* Messages */}
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")} className="rounded-3 mb-4">
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess("")} className="rounded-3 mb-4">
            {success}
          </Alert>
        )}

        {/* Form Card */}
        <Card className="shadow-lg border-0 mb-5 rounded-4">
          <Card.Body className="p-5">
            <h4 className="fw-bold mb-4 text-center">
              {editId ? "Update Student Details" : "Add New Student"}
            </h4>

            <Form onSubmit={handleSubmit}>
              <Row className="g-4">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium">Full Name</Form.Label>
                    <Form.Control
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter student name"
                      required
                      className="py-3 rounded-3"
                    />
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium">Register Number</Form.Label>
                    <Form.Control
                      name="registerNumber"
                      value={formData.registerNumber}
                      onChange={handleChange}
                      placeholder="e.g. STU2023001"
                      required
                      className="py-3 rounded-3"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium">Class</Form.Label>
                    <Form.Control
                      name="class"
                      value={formData.class}
                      onChange={handleChange}
                      placeholder="e.g. 10A, PUC1"
                      required
                      className="py-3 rounded-3"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium">Section</Form.Label>
                    <Form.Control
                      name="section"
                      value={formData.section}
                      onChange={handleChange}
                      placeholder="e.g. A, B"
                      required
                      className="py-3 rounded-3"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium">Date of Birth</Form.Label>
                    <Form.Control
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      required
                      className="py-3 rounded-3"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="mt-5 d-flex gap-3 justify-content-center">
                <Button
                  type="submit"
                  variant={editId ? "warning" : "success"}
                  size="lg"
                  className="px-5 py-3 fw-bold rounded-3 shadow-sm"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      {editId ? "Updating..." : "Adding..."}
                    </>
                  ) : editId ? (
                    "Update Student"
                  ) : (
                    "Add Student"
                  )}
                </Button>

                {editId && (
                  <Button
                    variant="outline-secondary"
                    size="lg"
                    className="px-5 py-3 rounded-3"
                    onClick={handleCancelEdit}
                  >
                    Cancel Edit
                  </Button>
                )}
              </div>
            </Form>
          </Card.Body>
        </Card>

        {/* Students Table */}
        <Card className="shadow border-0 rounded-4">
          <Card.Body className="p-4">
            <h4 className="fw-bold mb-4 text-center">Student Records</h4>

            {loading && students.length === 0 ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading students...</p>
              </div>
            ) : (
              <Table responsive hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Reg. No</th>
                    <th>Class</th>
                    <th>Section</th>
                    <th>DOB</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length > 0 ? (
                    students.map((student, index) => (
                      <tr key={student._id}>
                        <td className="fw-medium">{index + 1}</td>
                        <td className="fw-semibold">{student.name}</td>
                        <td>
                          <Badge bg="secondary" className="fs-6 px-3 py-2">
                            {student.registerNumber}
                          </Badge>
                        </td>
                        <td>{student.class}</td>
                        <td>{student.section || "—"}</td>
                        <td>
                          {student.dateOfBirth
                            ? new Date(student.dateOfBirth).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="text-center">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2 px-3"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            className="px-3"
                            onClick={() => handleDelete(student._id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center text-muted py-4">
                        No students found in the system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default StudentManagement;