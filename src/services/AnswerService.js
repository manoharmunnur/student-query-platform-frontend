import axios from "axios";

const API_BASE = "http://localhost:8080/sqp/answers";

// const API_BASE = "https://student-query-platform-backend.onrender.com/sqp/answers";

class AnswerService {
  // Create answer
  createAnswer(data) {
    // data: { queryId, answeredByUserId, answeredByRole, content }
    return axios.post(API_BASE, data);
  }

  // Get all answers for a query, sorted by votes
  getAnswersByQuery(queryId) {
    return axios.get(`${API_BASE}/by-query/${queryId}`);
  }

  // Generic vote
  voteAnswer(answerId, facultyId, value) {
    return axios.post(`${API_BASE}/${answerId}/vote`, null, {
      params: { facultyId, value },
    });
  }

  // Convenience: agree = +1
  agree(answerId, facultyId) {
    return this.voteAnswer(answerId, facultyId, 1);
  }

  // Convenience: disagree = -1
  disagree(answerId, facultyId) {
    return this.voteAnswer(answerId, facultyId, -1);
  }

  updateAnswerContent(answerId, content) {
    return axios.patch(`${API_BASE}/${answerId}`, { content });
  }

  // Review answer (accept / reject) – if you still need it
  reviewAnswer(answerId, facultyId, accepted) {
    return axios.post(`${API_BASE}/${answerId}/review`, null, {
      params: { facultyId, accepted },
    });
  }
}

export default new AnswerService();
