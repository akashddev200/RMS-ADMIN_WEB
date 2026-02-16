// src/components/Dashboard.js
import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  PeopleFill,
  PersonBadgeFill,
  ClipboardCheck,
  ArrowRightCircleFill,
} from "react-bootstrap-icons";
import axios from "axios";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalResults: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/admin/dashboard",
          { withCredentials: true }
        );

        setStats({
          totalStudents: Number(res.data?.totalStudents) || 0,
          totalTeachers: Number(res.data?.totalTeachers) || 0,
          totalResults: Number(res.data?.totalResults) || 0,
        });
      } catch (err) {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Students",
      value: stats.totalStudents,
      icon: <PeopleFill size={38} />,
      color: "#4e73df",
      link: "/students",
    },
    {
      title: "Teachers",
      value: stats.totalTeachers,
      icon: <PersonBadgeFill size={38} />,
      color: "#1cc88a",
      link: "/teachers",
    },
    {
      title: "Results",
      value: stats.totalResults,
      icon: <ClipboardCheck size={38} />,
      color: "#36b9cc",
      link: "/results",
    },
  ];

  return (
    <div style={{ background: "#f8f9fc", minHeight: "100vh" }}>
      {/* Header Section */}
      <div
        style={{
          background: "linear-gradient(90deg, #4e73df, #1cc88a)",
          padding: "30px 40px",
          color: "white",
        }}
      >
        <h2 className="fw-bold mb-1">Admin Dashboard</h2>
        <p className="mb-0 opacity-75">Welcome back! Here's your system overview.</p>
      </div>

      <Container fluid className="py-5 px-md-5">
        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <Row className="g-4 mb-5">
              {statCards.map((card, index) => (
                <Col md={4} key={index}>
                  <Card
                    className="border-0 shadow-lg h-100"
                    style={{
                      borderRadius: "16px",
                      transition: "0.3s",
                      cursor: "pointer",
                    }}
                  >
                    <Card.Body className="d-flex justify-content-between align-items-center p-4">
                      <div>
                        <Badge
                          style={{
                            backgroundColor: card.color,
                            fontSize: "0.75rem",
                          }}
                          className="mb-2"
                        >
                          Total
                        </Badge>
                        <h3 className="fw-bold mb-0">
                          {card.value.toLocaleString()}
                        </h3>
                        <p className="text-muted mb-0">{card.title}</p>
                      </div>

                      <div
                        style={{
                          backgroundColor: card.color + "20",
                          padding: "20px",
                          borderRadius: "50%",
                          color: card.color,
                        }}
                      >
                        {card.icon}
                      </div>
                    </Card.Body>

                    <Card.Footer className="bg-transparent border-0 text-end pb-3 pe-4">
                      <Link
                        to={card.link}
                        className="text-decoration-none fw-semibold"
                        style={{ color: card.color }}
                      >
                        View Details <ArrowRightCircleFill />
                      </Link>
                    </Card.Footer>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Quick Action Section */}
            <Card
              className="border-0 shadow-sm"
              style={{ borderRadius: "16px" }}
            >
              <Card.Body>
                <h5 className="fw-bold mb-4">Quick Actions</h5>
                <Row className="g-4">
                  {statCards.map((card, index) => (
                    <Col md={4} key={index}>
                      <Link
                        to={card.link}
                        className="text-decoration-none"
                      >
                        <div
                          style={{
                            background: "#ffffff",
                            borderRadius: "12px",
                            padding: "30px",
                            textAlign: "center",
                            boxShadow: "0 5px 15px rgba(0,0,0,0.05)",
                            transition: "0.3s",
                          }}
                          className="hover-card"
                        >
                          <div
                            style={{
                              fontSize: "30px",
                              color: card.color,
                              marginBottom: "10px",
                            }}
                          >
                            {card.icon}
                          </div>
                          <h6 className="fw-semibold">
                            Manage {card.title}
                          </h6>
                          <small className="text-muted">
                            Click to open {card.title.toLowerCase()} section
                          </small>
                        </div>
                      </Link>
                    </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
          </>
        )}
      </Container>
    </div>
  );
};

export default Dashboard;
