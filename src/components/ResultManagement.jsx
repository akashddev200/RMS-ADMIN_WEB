// src/components/ResultManagement.js
import React, { useState, useEffect } from 'react';
import {
  Container,
  Table,
  Button,
  Badge,
  Spinner,
  Alert,
  Modal,
  Form,
  Row,
  Col,
  Card,
  Pagination,
  OverlayTrigger,
  Tooltip,
} from 'react-bootstrap';
import { PencilSquare, CheckCircleFill, XCircleFill, ArrowLeftCircle } from 'react-bootstrap-icons';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ResultManagement = () => {
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editResult, setEditResult] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 10;

  const defaultSubjects = [
    'Mathematics',
    'Science',
    'English',
    'Social Science',
    'Kannada',
  ];

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await axios.get('http://localhost:5000/api/admin/results', {
        withCredentials: true,
      });
      setResults(Array.isArray(res.data) ? res.data : []);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.msg ||
        'Failed to load results. Please login as admin.'
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublish = async (resultId, isPublished) => {
    try {
      await axios.put(
        `http://localhost:5000/api/admin/results/${resultId}/publish`,
        {},
        { withCredentials: true }
      );
      setSuccess(`Result ${isPublished ? 'unpublished' : 'published'} successfully!`);
      fetchResults();
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to update publish status.');
    }
  };

  const handleEditClick = (result) => {
    const currentSubjects = result.subjects?.map(sub => ({
      subjectName: sub.subjectName,
      marks: sub.marks,
    })) || [];

    defaultSubjects.forEach(name => {
      if (!currentSubjects.some(s => s.subjectName === name)) {
        currentSubjects.push({ subjectName: name, marks: '' });
      }
    });

    setEditResult({ ...result, subjects: currentSubjects });
  };

  const handleMarksChange = (index, value) => {
    if (!editResult) return;
    const updated = { ...editResult };
    if (updated.subjects?.[index]) {
      updated.subjects[index].marks = value === '' ? '' : Number(value);
      setEditResult(updated);
    }
  };

  const handleUpdateMarks = async (e) => {
    e.preventDefault();
    if (!editResult) return;

    if (editResult.subjects?.some(s => s.marks === '' || s.marks < 0 || s.marks > 100)) {
      setError('All subjects must have valid marks (0–100)');
      return;
    }

    try {
      await axios.put(
        `http://localhost:5000/api/admin/results/${editResult._id}/marks`,
        {
          subjects: editResult.subjects.map(s => ({
            subjectName: s.subjectName,
            marks: Number(s.marks),
          })),
        },
        { withCredentials: true }
      );

      setSuccess('Marks updated successfully');
      setEditResult(null);
      fetchResults();
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save marks');
    }
  };

  const handleCloseModal = () => {
    setEditResult(null);
    setError('');
    setSuccess('');
  };

  // Pagination
  const safeResults = Array.isArray(results) ? results : [];
  const totalPages = Math.ceil(safeResults.length / resultsPerPage);
  const indexOfLast = currentPage * resultsPerPage;
  const indexOfFirst = indexOfLast - resultsPerPage;
  const currentPageResults = safeResults.slice(indexOfFirst, indexOfLast);

  let pageNumbers = [];
  const maxPages = 5;
  let start = Math.max(1, currentPage - Math.floor(maxPages / 2));
  let end = Math.min(totalPages, start + maxPages - 1);

  if (end - start + 1 < maxPages) {
    start = Math.max(1, end - maxPages + 1);
  }

  for (let i = start; i <= end; i++) {
    pageNumbers.push(
      <Pagination.Item key={i} active={i === currentPage} onClick={() => setCurrentPage(i)}>
        {i}
      </Pagination.Item>
    );
  }

  return (
    <Container fluid className="py-5" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e0e7ff 100%)', minHeight: '100vh' }}>
      {/* Header with Back Button */}
      <div className="d-flex justify-content-between align-items-center mb-5 pb-4 border-bottom">
        <div>
          <h1 className="fw-bold display-5 mb-1 text-primary">Result Management</h1>
          <p className="lead text-muted mb-0">
            View, Edit & Publish Student Examination Results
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

      {/* Alerts */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')} className="rounded-4 shadow mb-4">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')} className="rounded-4 shadow mb-4">
          {success}
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5 my-5">
          <Spinner animation="grow" variant="primary" style={{ width: '4rem', height: '4rem' }} />
          <h4 className="mt-4 fw-bold text-primary">Loading Student Results...</h4>
          <p className="text-muted mt-2">Please wait while we fetch the latest data</p>
        </div>
      ) : safeResults.length === 0 ? (
        <Card className="text-center p-5 shadow border-0 rounded-4 bg-white">
          <h3 className="text-muted mb-4">No Results Available Yet</h3>
          <p className="text-secondary fs-5">
            Teachers have not uploaded any marks.<br />
            Once marks are entered, results will appear here for review and publishing.
          </p>
          <small className="text-muted mt-3 d-block">
            Use the Teacher Dashboard to input subject-wise marks.
          </small>
        </Card>
      ) : (
        <Card className="border-0 shadow-lg rounded-4 overflow-hidden">
          <Card.Header className="bg-gradient text-white py-4" style={{
            background: 'linear-gradient(90deg, #0d6efd 0%, #0a58ca 100%)'
          }}>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold fs-4">
                All Student Results ({safeResults.length})
              </h5>
              <small className="opacity-75">
                Showing page {currentPage} of {totalPages} • Updated {new Date().toLocaleTimeString()}
              </small>
            </div>
          </Card.Header>

          <div className="table-responsive" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            <Table hover className="mb-0 table-striped">
              <thead className="bg-light sticky-top shadow-sm">
                <tr>
                  <th className="ps-4 text-center">#</th>
                  <th>Student Name</th>
                  <th>Reg. No</th>
                  <th>Class</th>
                  <th className="text-center">Total</th>
                  <th className="text-center">%</th>
                  <th className="text-center">Status</th>
                  <th className="text-center">Published</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPageResults.map((result, idx) => (
                  <tr key={result._id}>
                    <td className="ps-4 text-center fw-medium">{indexOfFirst + idx + 1}</td>
                    <td className="fw-medium">{result.studentId?.name || '—'}</td>
                    <td>
                      <Badge bg="dark" className="fs-6 px-3 py-2">
                        {result.studentId?.registerNumber || '—'}
                      </Badge>
                    </td>
                    <td>{result.studentId?.class || '—'}</td>
                    <td className="text-center fw-bold fs-5">{result.total || 0}</td>
                    <td className="text-center">
                      <Badge
                        bg={
                          result.percentage >= 75 ? 'success' :
                          result.percentage >= 60 ? 'primary' :
                          result.percentage >= 40 ? 'warning' : 'danger'
                        }
                        className="fs-6 px-3 py-2"
                      >
                        {result.percentage ? result.percentage.toFixed(2) : '—'}%
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Badge
                        bg={result.status === 'Pass' ? 'success' : 'danger'}
                        className="fs-6 px-4 py-2"
                      >
                        {result.status || 'N/A'}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Badge
                        bg={result.published ? 'success' : 'warning'}
                        className="fs-6 px-4 py-2"
                      >
                        {result.published ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <OverlayTrigger placement="top" overlay={<Tooltip>Edit Marks</Tooltip>}>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2 rounded-circle p-2"
                          style={{ width: '42px', height: '42px' }}
                          onClick={() => handleEditClick(result)}
                        >
                          <PencilSquare size={20} />
                        </Button>
                      </OverlayTrigger>

                      <OverlayTrigger placement="top" overlay={<Tooltip>{result.published ? 'Unpublish' : 'Publish'}</Tooltip>}>
                        <Button
                          variant={result.published ? 'outline-warning' : 'outline-success'}
                          size="sm"
                          className="rounded-circle p-2"
                          style={{ width: '42px', height: '42px' }}
                          onClick={() => handleTogglePublish(result._id, result.published)}
                        >
                          {result.published ? <XCircleFill size={20} /> : <CheckCircleFill size={20} />}
                        </Button>
                      </OverlayTrigger>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center py-4 bg-white border-top">
              <Pagination size="lg">
                <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
                <Pagination.Prev
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                />
                {pageNumbers}
                <Pagination.Next
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                />
                <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
              </Pagination>
            </div>
          )}
        </Card>
      )}

      {/* Edit Marks Modal */}
      <Modal show={!!editResult} size="lg" onHide={handleCloseModal} centered backdrop="static">
        <Modal.Header closeButton className="bg-light border-0">
          <Modal.Title className="fw-bold text-primary fs-3">
            Edit Student Marks
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-5 py-4">
          <div className="mb-4">
            <h5 className="fw-semibold mb-1">
              {editResult?.studentId?.name || 'Student'}
            </h5>
            <small className="text-muted">
              Register No: {editResult?.studentId?.registerNumber || '—'} • Class: {editResult?.studentId?.class || '—'}
            </small>
          </div>

          {error && <Alert variant="danger" className="rounded-3 mb-4">{error}</Alert>}

          <Form onSubmit={handleUpdateMarks}>
            <Row className="g-4">
              {editResult?.subjects?.map((sub, idx) => (
                <Col md={6} key={idx}>
                  <Form.Group>
                    <Form.Label className="fw-medium fs-5">{sub.subjectName}</Form.Label>
                    <Form.Control
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={sub.marks}
                      onChange={(e) => handleMarksChange(idx, e.target.value)}
                      className="py-3 fs-4 rounded-3 shadow-sm border-primary-subtle"
                      required
                    />
                  </Form.Group>
                </Col>
              ))}
            </Row>

            <div className="d-grid gap-3 mt-5 pt-4 border-top">
              <Button type="submit" variant="success" size="lg" className="py-3 fw-bold rounded-3">
                Save Changes
              </Button>
              <Button variant="outline-secondary" size="lg" className="py-3 rounded-3" onClick={handleCloseModal}>
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default ResultManagement;