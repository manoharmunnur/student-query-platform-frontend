// src/components/faculty/FacultyDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import QueryService from "../../services/QueryService";
import AnswerService from "../../services/AnswerService";

const FacultyDashboard = () => {
  const navigate = useNavigate();

  const [faculty, setFaculty] = useState(null);

  const [queries, setQueries] = useState([]);
  const [selectedQueryId, setSelectedQueryId] = useState(null);
  const [answers, setAnswers] = useState([]);

  const [newQueryTitle, setNewQueryTitle] = useState("");
  const [newQueryDescription, setNewQueryDescription] = useState("");
  const [newQueryPriority, setNewQueryPriority] = useState("MEDIUM");

  const [newAnswer, setNewAnswer] = useState("");
  const [editingAnswerId, setEditingAnswerId] = useState(null);
  const [editingContent, setEditingContent] = useState("");

  const [loadingQueries, setLoadingQueries] = useState(false);
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [votingAnswerId, setVotingAnswerId] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [creatingQuery, setCreatingQuery] = useState(false);
  const [error, setError] = useState("");

  // load logged-in faculty
  useEffect(() => {
    const stored = localStorage.getItem("faculty");
    if (stored) {
      try {
        const fac = JSON.parse(stored);
        setFaculty(fac);
      } catch (e) {
        console.error("Faculty parse error:", e);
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
    setEditingAnswerId(null);
    setEditingContent("");
    loadAnswers(id);
  };

  // create query as faculty
  const facultyId = faculty
    ? faculty.userId || faculty.facultyId || faculty.id
    : null;

  const handleCreateQuery = async (e) => {
    e.preventDefault();
    if (!facultyId || !newQueryTitle.trim() || !newQueryDescription.trim()) return;

    try {
      setCreatingQuery(true);
      const res = await QueryService.createQuery({
        createdByUserId: facultyId,
        createdByRole: "FACULTY",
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

  // faculty posts answer
  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!faculty || !selectedQueryId || !newAnswer.trim()) return;

    try {
      setSubmittingAnswer(true);
      const res = await AnswerService.createAnswer({
        queryId: selectedQueryId,
        answeredByUserId: facultyId,
        answeredByRole: "FACULTY",
        content: newAnswer,
      });

      setAnswers((prev) => [res.data, ...prev]);
      setNewAnswer("");

      const qRes = await QueryService.getAllQueries();
      setQueries(qRes.data);
    } catch (e) {
      console.error(e);
      setError("Failed to submit answer");
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // vote: agree / disagree
  const handleVote = async (answerId, value) => {
    if (!faculty) return;

    try {
      setVotingAnswerId(answerId);
      await AnswerService.voteAnswer(answerId, facultyId, value);
      if (selectedQueryId) await loadAnswers(selectedQueryId);
    } catch (e) {
      console.error(e);
      setError("Failed to submit vote");
    } finally {
      setVotingAnswerId(null);
    }
  };

  // edit answer (only own answers)
  const startEdit = (answer) => {
    setEditingAnswerId(answer.id);
    setEditingContent(answer.content);
  };

  const cancelEdit = () => {
    setEditingAnswerId(null);
    setEditingContent("");
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editingAnswerId || !editingContent.trim()) return;

    try {
      setSavingEdit(true);
      await AnswerService.updateAnswerContent(editingAnswerId, editingContent);
      if (selectedQueryId) await loadAnswers(selectedQueryId);
      setEditingAnswerId(null);
      setEditingContent("");
    } catch (e) {
      console.error(e);
      setError("Failed to update answer");
    } finally {
      setSavingEdit(false);
    }
  };

  // accept / reject student answer
  const handleReview = async (answerId, accepted) => {
    try {
      await AnswerService.reviewAnswer(answerId, facultyId, accepted);

      if (selectedQueryId) {
        await loadAnswers(selectedQueryId);
      }

      // reload queries so status / resolvedAt are updated in UI
      const qRes = await QueryService.getAllQueries();
      setQueries(qRes.data);
    } catch (e) {
      console.error("Review error:", e.response?.data || e.message);
      setError("Failed to review answer");
    }
  };

  const handleGoHome = () => {
    navigate("/faculty/home");
  };

  // only faculty queries for left side
  const facultyQueries = queries.filter(
    (q) => q.createdByRole === "FACULTY"
  );

  // only student queries for left side
  const studentQueries = queries.filter((q) => q.createdByRole === "STUDENT");
  const notResolvedQueries = studentQueries.filter(
    (q) => q.status !== "RESOLVED" && q.status !== "CLOSED"
  );
  const resolvedQueries = studentQueries.filter(
    (q) => q.status === "RESOLVED" || q.status === "CLOSED"
  );

  const selectedQuery = queries.find((q) => q.id === selectedQueryId);

  if (!faculty) {
    return (
      <div className="container py-4">
        <h2>Faculty Dashboard</h2>
        <p>Please log in as faculty to use the dashboard.</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Faculty Dashboard</h2>
        <button className="btn btn-outline-secondary" onClick={handleGoHome}>
          Go to Home
        </button>
      </div>

      <div className="row">
        {/* left column */}
        <div className="col-md-4 mb-3">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Welcome</h5>
              <small>
                {faculty.firstName} {faculty.lastName}
              </small>
            </div>
            <div className="card-body">
              {loadingQueries && <p>Loading queries...</p>}
              {error && <p className="text-danger">{error}</p>}

              {/* create query form */}
              <h6 className="mb-2">Create New Query (as Faculty)</h6>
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
                    placeholder="Describe your problem"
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
                  className="btn btn-light w-100 mb-3"
                  disabled={creatingQuery}
                >
                  {creatingQuery ? "Creating..." : "Create Query"}
                </button>
              </form>

              <hr />

              {/* not resolved student queries */}
              <h6 className="mb-2">Student Queries - Not Resolved</h6>
              {notResolvedQueries.length === 0 ? (
                <p className="small text-muted">No pending student queries.</p>
              ) : (
                <ul className="list-group mb-3">
                  {notResolvedQueries.map((q) => (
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
                      <small>By: {q.createdByUserId}</small>
                    </li>
                  ))}
                </ul>
              )}

              <hr />

              {/* resolved student queries */}
              <h6 className="mb-2">Student Queries - Resolved</h6>
              {resolvedQueries.length === 0 ? (
                <p className="small text-muted">No resolved student queries.</p>
              ) : (
                <ul className="list-group mb-3">
                  {resolvedQueries.map((q) => (
                    <li
                      key={q.id}
                      className={
                        "list-group-item list-group-item-action" +
                        (selectedQueryId === q.id
                          ? " active text-white"
                          : " list-group-item-success")
                      }
                      style={{ cursor: "pointer" }}
                      onClick={() => handleSelectQuery(q.id)}
                    >
                      <div className="fw-bold">{q.title}</div>
                      <small>
                        {q.priority} | {q.status}
                      </small>
                      <br />
                      <small>By: {q.createdByUserId}</small>
                    </li>
                  ))}
                </ul>
              )}
              <hr />

              <h6 className="mb-2">Faculty Queries</h6>
              
              {facultyQueries.length === 0 ? (
                <p className="small text-muted">No faculty queries.</p>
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
                      <small>By Faculty: {q.createdByUserId}</small>
                    </li>
                  ))}
                </ul>
              )}

            </div>
          </div>
        </div>

        {/* right column */}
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
                    <ul className="list-group">
                      {answers.map((a) => (
                        <li key={a.id} className="list-group-item">
                          {editingAnswerId === a.id ? (
                            <form onSubmit={saveEdit}>
                              <textarea
                                className="form-control mb-2"
                                rows={3}
                                value={editingContent}
                                onChange={(e) =>
                                  setEditingContent(e.target.value)
                                }
                              />
                              <button
                                type="submit"
                                className="btn btn-sm btn-success me-2"
                                disabled={savingEdit}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={cancelEdit}
                              >
                                Cancel
                              </button>
                            </form>
                          ) : (
                            <>
                              <p className="mb-1">{a.content}</p>
                              <small className="d-block mb-1">
                                By: {a.answeredByUserId} ({a.answeredByRole}) |
                                Votes: {a.voteCount}
                              </small>

                              {/* Review info / wrong answer message */}
                              {a.accepted !== null && (
                                <small className="d-block mb-1">
                                  Reviewed by: {a.reviewedByFacultyId} at{" "}
                                  {a.reviewedAt || "N/A"} —{" "}
                                  {a.accepted ? (
                                    <span className="text-success">ACCEPTED ANSWER</span>
                                  ) : (
                                    <span className="text-danger">WRONG ANSWER</span>
                                  )}
                                </small>
                              )}


                              <div className="d-flex gap-2 flex-wrap">
                                {/* voting */}
                                <button
                                  className="btn btn-sm btn-outline-success"
                                  disabled={votingAnswerId === a.id}
                                  onClick={() => handleVote(a.id, 1)}
                                >
                                  👍 Agree
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  disabled={votingAnswerId === a.id}
                                  onClick={() => handleVote(a.id, -1)}
                                >
                                  👎 Disagree
                                </button>

                                {/* Accept / Reject:
                                    - only for student answers
                                    - only when not yet reviewed */}
                                {a.answeredByRole === "STUDENT" &&
                                  (a.accepted === null ||
                                    a.accepted === undefined) && (
                                    <>
                                      <button
                                        className="btn btn-sm btn-success"
                                        onClick={() =>
                                          handleReview(a.id, true)
                                        }
                                      >
                                        Accept
                                      </button>
                                      <button
                                        className="btn btn-sm btn-warning"
                                        onClick={() =>
                                          handleReview(a.id, false)
                                        }
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}

                                {/* edit only for this faculty's own answers */}
                                {a.answeredByUserId === facultyId && (
                                  <button
                                    className="btn btn-sm btn-outline-primary ms-auto"
                                    onClick={() => startEdit(a)}
                                  >
                                    Edit
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="card shadow-sm">
                <div className="card-header bg-light">
                  <h5 className="mb-0">Post Answer (as Faculty)</h5>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmitAnswer}>
                    <div className="mb-3">
                      <textarea
                        className="form-control"
                        rows={3}
                        value={newAnswer}
                        onChange={(e) => setNewAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submittingAnswer}
                    >
                      {submittingAnswer
                        ? "Submitting..."
                        : "Submit Answer & Resolve"}
                    </button>
                  </form>
                </div>
              </div>
            </>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body">
                <p>
                  Select a student query on the left to view details, answer,
                  vote, and review student answers.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
