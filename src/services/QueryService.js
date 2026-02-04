import axios from "axios";

const API_BASE = "http://localhost:8080/sqp/queries";

// const API_BASE = "https://student-query-platform-backend.onrender.com/sqp/queries";

class QueryService {
  // Create a new query
  createQuery(data) {
    // data: { createdByUserId, createdByRole, title, description, priority }
    return axios.post(API_BASE, data);
  }

  // Get single query by id (returns QueryDto)
  getQueryById(id) {
    return axios.get(`${API_BASE}/${id}`);
  }

  // Get all queries (List<QueryDto>)
  getAllQueries() {
    return axios.get(API_BASE);
  }
}

export default new QueryService();
