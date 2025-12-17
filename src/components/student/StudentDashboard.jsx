import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import QueryService from "../../services/QueryService";
import AnswerService from "../../services/AnswerService";

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);

  const [queries, setQueries] = useState([]);
  const [selectedQueryId, setSelectedQueryId] = useState(null);
  const [answers, setAnswers] = useState([]);

  const [newQueryTitle, setNewQueryTitle] = useState("");
  const [newQueryDescription, setNewQueryDescription] = useState("");
  const [newQueryPriority, setNewQueryPriority] = useState("MEDIUM");

  const [newAnswer, setNewAnswer] = useState("");
  const [creatingAnswer, setCreatingAnswer] = useState(false);

  const [loadingQueries, setLoadingQueries] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [creatingQuery, setCreatingQuery] = useState(false);
  const [error, setError] = useState("");

  // load logged‑in student
  useEffect(() => {
    const stored = localStorage.getItem("student");
    if (stored) {
      try {
        const stu = JSON.parse(stored);
        setStudent(stu);
      } catch (e) {
        console.error("Student parse error:", e);
      }
    }
  }, []);

  // load all queries
  useEffect(() => {
    const fetchQueries = async () => {
      try {
        setLoadingQueries(true);
        const res = await QueryService.getAllQueries();
        setQueries(res.data);
      } catch (e) {
        console.error(e);
        setError("Failed to load queries");
      } finally {
        setLoadingQueries(false);
      }
    };
    fetchQueries();
  }, []);

  const studentId = student
    ? student.userId || student.studentId || student.id
    : null;

  // self / other / faculty queries
  const myQueries = queries.filter(
    (q) => q.createdByUserId === studentId && q.createdByRole === "STUDENT"
  );

  const otherUnresolvedQueries = queries.filter(
    (q) =>
      q.createdByRole === "STUDENT" &&
      q.createdByUserId !== studentId &&
      q.status !== "RESOLVED" &&
      q.status !== "CLOSED"
  );

  const facultyQueries = queries.filter((q) => q.createdByRole === "FACULTY");

  const loadAnswers = async (queryId) => {
    try {
      setLoadingAnswers(true);
      const res = await AnswerService.getAnswersByQuery(queryId);
      setAnswers(res.data);
    } catch (e) {
      console.error(e);
      setError("Failed to load answers");
    } finally {
      setLoadingAnswers(false);
    }
  };

  const handleSelectQuery = (id) => {
    setSelectedQueryId(id);
    setNewAnswer("");
    loadAnswers(id);
  };

  const handleCreateQuery = async (e) => {
    e.preventDefault();
    if (!studentId || !newQueryTitle.trim() || !newQueryDescription.trim()) return;

    try {
      setCreatingQuery(true);
      const res = await QueryService.createQuery({
        createdByUserId: studentId,
        createdByRole: "STUDENT",
        title: newQueryTitle,
        description: newQueryDescription,
        priority: newQueryPriority,
      });

      setQueries((prev) => [res.data, ...prev]);
      setNewQueryTitle("");
      setNewQueryDescription("");
      setNewQueryPriority("MEDIUM");
    } catch (e) {
      console.error(e);
      setError("Failed to create query");
    } finally {
      setCreatingQuery(false);
    }
  };

  // student posts answer
  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!studentId || !selectedQueryId || !newAnswer.trim()) return;

    try {
      setCreatingAnswer(true);
      await AnswerService.createAnswer({
        queryId: selectedQueryId,
        answeredByUserId: studentId,
        answeredByRole: "STUDENT",
        content: newAnswer,
      });

      setNewAnswer("");
      await loadAnswers(selectedQueryId);
    } catch (e) {
      console.error(e);
      setError("Failed to submit answer");
    } finally {
      setCreatingAnswer(false);
    }
  };

  const handleGoHome = () => {
    navigate("/student/home");
  };

  if (!student) {
    return (
      <div className="container py-4">
        <h2>Student Dashboard</h2>
        <p>Please log in as student to use the dashboard.</p>
      </div>
    );
  }

  const selectedQuery = queries.find((q) => q.id === selectedQueryId);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Student Dashboard</h2>
        <button className="btn btn-outline-secondary" onClick={handleGoHome}>
          Go to Home
        </button>
      </div>

      <div className="row">
        {/* left: create form, my queries, faculty queries, other students' queries */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm mb-3">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">Welcome</h5>
              <small>
                {student.firstName} {student.lastName}
              </small>
            </div>
            <div className="card-body">
              {loadingQueries && <p>Loading queries...</p>}
              {error && <p className="text-danger">{error}</p>}

              {/* Create new query – TOP */}
              <h6 className="mb-2">Create New Query</h6>
              <form onSubmit={handleCreateQuery}>
                <div className="mb-2">
                  <label className="form-label">Title</label>
                  <input
                    className="form-control"
                    value={newQueryTitle}
                    onChange={(e) => setNewQueryTitle(e.target.value)}
                    placeholder="Enter query title"
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={newQueryDescription}
                    onChange={(e) => setNewQueryDescription(e.target.value)}
                    placeholder="Describe your question"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-select"
                    value={newQueryPriority}
                    onChange={(e) => setNewQueryPriority(e.target.value)}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn-info w-100 mb-3"
                  disabled={creatingQuery}
                >
                  {creatingQuery ? "Creating..." : "Create Query"}
                </button>
              </form>

              <hr />

              {/* My queries */}
              <h6 className="mb-2">My Queries</h6>
              {myQueries.length === 0 ? (
                <p className="small text-muted">
                  You have not created any queries yet.
                </p>
              ) : (
                <ul className="list-group mb-3">
                  {myQueries.map((q) => (
                    <li
                      key={q.id}
                      className={
                        "list-group-item list-group-item-action" +
                        (selectedQueryId === q.id ? " active text-white" : "")
                      }
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSelectQuery(q.id)}
                    >
                      <div className="fw-bold">{q.title}</div>
                      <small>
                        {q.priority} | {q.status}
                      </small>
                    </li>
                  ))}
                </ul>
              )}

              <hr />

              {/* Faculty queries – now above other students' queries */}
              <h6 className="mb-2">Faculty Queries</h6>
              {facultyQueries.length === 0 ? (
                <p className="small text-muted">No faculty queries available.</p>
              ) : (
                <ul className="list-group mb-3">
                  {facultyQueries.map((q) => (
                    <li
                      key={q.id}
                      className={
                        "list-group-item list-group-item-action" +
                        (selectedQueryId === q.id ? " active text-white" : "")
                      }
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSelectQuery(q.id)}
                    >
                      <div className="fw-bold">{q.title}</div>
                      <small>
                        {q.priority} | {q.status}
                      </small>
                      <br />
                      <small>Faculty: {q.createdByUserId}</small>
                    </li>
                  ))}
                </ul>
              )}

              <hr />

              {/* Other students' unresolved queries – last */}
              <h6 className="mb-2">Other Students' Unresolved Queries</h6>
              {otherUnresolvedQueries.length === 0 ? (
                <p className="small text-muted">No unresolved queries from others.</p>
              ) : (
                <ul className="list-group mb-3">
                  {otherUnresolvedQueries.map((q) => (
                    <li
                      key={q.id}
                      className={
                        "list-group-item list-group-item-action" +
                        (selectedQueryId === q.id ? " active text-white" : "")
                      }
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSelectQuery(q.id)}
                    >
                      <div className="fw-bold">{q.title}</div>
                      <small>
                        {q.priority} | {q.status}
                      </small>
                      <br />
                      <small>
                        By: {q.createdByUserId} ({q.createdByRole})
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* right: details + answers + student answer form */}
        <div className="col-md-8">
          {selectedQuery ? (
            <>
              <div className="card shadow-sm mb-3">
                <div className="card-header bg-light">
                  <h5 className="mb-0">Query Details</h5>
                </div>
                <div className="card-body">
                  <h5>{selectedQuery.title}</h5>
                  <p>{selectedQuery.description}</p>
                  <p>
                    <strong>Status:</strong> {selectedQuery.status}
                  </p>
                  {selectedQuery.resolvedAt && (
                    <p>
                      <strong>Resolved at:</strong> {selectedQuery.resolvedAt}
                    </p>
                  )}
                  {selectedQuery.response && (
                    <p>
                      <strong>Response:</strong> {selectedQuery.response}
                    </p>
                  )}
                  <p>
                    <small>
                      Created by: {selectedQuery.createdByUserId} (
                      {selectedQuery.createdByRole})
                    </small>
                  </p>
                </div>
              </div>

              <div className="card shadow-sm mb-3">
                <div className="card-header bg-light">
                  <h5 className="mb-0">Answers</h5>
                </div>
                <div className="card-body">
                  {loadingAnswers ? (
                    <p>Loading answers...</p>
                  ) : answers.length === 0 ? (
                    <p>No answers yet.</p>
                  ) : (
                    <ul className="list-group mb-3">
                      {answers.map((a) => (
                        <li key={a.id} className="list-group-item">
                          <p className="mb-1">{a.content}</p>
                          <small className="d-block mb-1">
                            By: {a.answeredByUserId} ({a.answeredByRole}) | Votes:{" "}
                            {a.voteCount}
                          </small>
                          {a.accepted && (
                            <span className="badge bg-success">Accepted</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  <hr />
                  <h6 className="mb-2">Post Your Answer</h6>
                  <form onSubmit={handleSubmitAnswer}>
                    <div className="mb-2">
                      <textarea
                        className="form-control"
                        rows={3}
                        value={newAnswer}
                        onChange={(e) => setNewAnswer(e.target.value)}
                        placeholder="Write your answer here..."
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={creatingAnswer}
                    >
                      {creatingAnswer ? "Submitting..." : "Submit Answer"}
                    </button>
                  </form>
                </div>
              </div>
            </>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body">
                <p>
                  Select your query, a faculty query, or another student's unresolved
                  query on the left to see details and answers, and to post your own
                  answer.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
