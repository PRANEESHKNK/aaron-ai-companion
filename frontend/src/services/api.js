
const API_BASE_URL = import.meta.env.PROD
    ? "/api"
    : (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000");

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || `API Error: ${response.status}`);
  }

  return data;
}

// AUTHENTICATION

export async function login(password) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
}

export async function logout() {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
}

export async function getCurrentUser() {
  return apiRequest("/auth/me");
}

// MOVIE FEATURES

export async function searchMovies(query, page = 1) {
  return apiRequest(
    `/movies/search?query=${encodeURIComponent(query)}&page=${page}`
  );
}

export async function discoverMovies(page = 1) {
  return apiRequest(`/movies/discover?page=${page}`);
}

export async function getMovieDetails(movieId) {
  return apiRequest(`/movies/${movieId}`);
}

export async function getWatchProviders(movieId) {
  return apiRequest(`/movies/${movieId}/watch-providers`);
}

export async function addToWatchlist(movieId) {
  return apiRequest(`/watchlist/${movieId}`, {
    method: "POST",
  });
}

export async function removeFromWatchlist(movieId) {
  return apiRequest(`/watchlist/${movieId}`, {
    method: "DELETE",
  });
}

export async function getWatchlist() {
  return apiRequest("/watchlist");
}

export async function markAsWatched(movieId, rating, review) {
  const params = new URLSearchParams();

  if (rating !== undefined && rating !== null) {
    params.append("rating", rating);
  }

  if (review) {
    params.append("review", review);
  }

  const query = params.toString();

  return apiRequest(
    `/watched/${movieId}${query ? `?${query}` : ""}`,
    { method: "POST" }
  );
}

export async function getWatchedMovies() {
  return apiRequest("/watched");
}

// BOOK CORNER

export async function searchBooks(query, page = 1) {
  return apiRequest(
    `/books/search?query=${encodeURIComponent(query)}&page=${page}`
  );
}
export async function getBookDetails(openLibraryKey) {
  return apiRequest(
    `/books/details?key=${encodeURIComponent(openLibraryKey)}`
  );
}
export async function getReadingList() {
  return apiRequest("/books/reading-list");
}

export async function addBookToReadingList(book) {
  return apiRequest("/books/reading-list", {
    method: "POST",
    body: JSON.stringify(book),
  });
}

export async function updateReadingStatus(bookId, status) {
  return apiRequest(`/books/reading-list/${bookId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function updateBookReview(bookId, rating, review) {
  return apiRequest(`/books/reading-list/${bookId}/review`, {
    method: "PATCH",
    body: JSON.stringify({ rating, review }),
  });
}

export async function removeBookFromReadingList(bookId) {
  return apiRequest(`/books/reading-list/${bookId}`, {
    method: "DELETE",
  });
}

// ACADEMICS ΓÇö PDF STUDY ASSISTANT

export async function uploadAcademicPDF(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/academics/upload`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "PDF upload failed.");
  }

  return data;
}

export async function getAcademicDocuments() {
  return apiRequest("/academics/documents");
}

export async function getAcademicDocument(documentId) {
  return apiRequest(
    `/academics/documents/${encodeURIComponent(documentId)}`
  );
}

export async function deleteAcademicDocument(documentId) {
  return apiRequest(
    `/academics/documents/${encodeURIComponent(documentId)}`,
    { method: "DELETE" }
  );
}

export async function askAcademicQuestion(
  documentId,
  question,
  mode = "document"
) {
  return apiRequest("/academics/ask", {
    method: "POST",
    body: JSON.stringify({
      document_id: documentId,
      question,
      mode,
    }),
  });
}


// ===============================
// AI PLANNER API
// ===============================

export const getPlannerTasks = () => {
  return apiRequest("/planner/tasks");
};

export const createPlannerTask = (taskData) => {
  return apiRequest("/planner/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
};

export const updatePlannerTask = (taskId, taskData) => {
  return apiRequest(`/planner/tasks/${encodeURIComponent(taskId)}`, {
    method: "PUT",
    body: JSON.stringify(taskData),
  });
};

export const updatePlannerTaskCompletion = (taskId, completed) => {
  return apiRequest(`/planner/tasks/${encodeURIComponent(taskId)}/complete`, {
    method: "PATCH",
    body: JSON.stringify({ completed }),
  });
};

export const deletePlannerTask = (taskId) => {
  return apiRequest(`/planner/tasks/${encodeURIComponent(taskId)}`, {
    method: "DELETE",
  });
};
export const suggestPlannerTask = (request) =>
  apiRequest("/planner/suggest", {
    method: "POST",
    body: JSON.stringify({ request }),
  });
export const getChatHistory = () =>
  apiRequest("/chat/history");

export const sendChatMessage = (message) =>
  apiRequest("/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
export const clearChatHistory = () =>
  apiRequest("/chat/history", {
    method: "DELETE",
  });
