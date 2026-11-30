const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const setAuthToken = (token: string): void => {
  void token;
  // Token is managed via httpOnly cookies by the backend.
};

export const removeAuthToken = (): void => {
  // Handled via cookie expiry / backend session.
};

export const getUserInfo = (): {
  id: number;
  name: string;
  email: string;
} | null => {
  const userStr = localStorage.getItem("userInfo");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const setUserInfo = (userInfo: {
  id: number;
  name: string;
  email: string;
}): void => {
  localStorage.setItem("userInfo", JSON.stringify(userInfo));
};

export const removeUserInfo = (): void => {
  localStorage.removeItem("userInfo");
};

/**
 * Convert FastAPI JSON / Pydantic error responses into readable messages.
 */
function parseErrorMessage(
  rawText: string,
  fallback = "Request failed"
): string {
  if (!rawText) return fallback;
  try {
    const parsed = JSON.parse(rawText);
    if (typeof parsed?.detail === "string") {
      return parsed.detail;
    }
    if (Array.isArray(parsed?.detail) && parsed.detail.length > 0) {
      return parsed.detail
        .map((err: { loc?: (string | number)[]; msg?: string }) => {
          const field = err.loc ? err.loc[err.loc.length - 1] : null;
          return field ? `${field}: ${err.msg}` : err.msg || "Validation error";
        })
        .join(", ");
    }
    if (typeof parsed?.message === "string") {
      return parsed.message;
    }
  } catch {
    // Plain text response
  }
  return rawText;
}

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401) {
    removeAuthToken();
    removeUserInfo();
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    throw new Error("Authentication required");
  }

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(parseErrorMessage(errorText, `Error ${res.status}`));
  }

  return res.json();
}

export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(parseErrorMessage(error, "Invalid email or password"));
    }

    return response.json();
  },

  register: async (name: string, email: string, password: string) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
      credentials: "include",
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(parseErrorMessage(error, "Registration failed"));
    }

    return response.json();
  },

  getCurrentUser: async () => {
    return await fetchAPI("/api/auth/me");
  },

  updateProfile: async (
    profileData: Partial<{
      name: string;
      email: string;
      timezone: string;
      date_format: string;
      time_format: string;
      theme: string;
      notifications: {
        email: boolean;
        push: boolean;
        reminders: boolean;
        weeklyDigest: boolean;
      };
      privacy: {
        profileVisibility: string;
        showActivity: boolean;
      };
    }>
  ) => {
    return await fetchAPI("/api/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
  },
};

export const isAuthenticated = (): boolean => {
  return !!getUserInfo();
};

export const categoryAPI = {
  getCategories: async () => {
    return await fetchAPI("/api/categories/");
  },

  createCategory: async (categoryData: {
    name: string;
    color?: string;
    description?: string;
  }) => {
    return await fetchAPI("/api/categories/", {
      method: "POST",
      body: JSON.stringify(categoryData),
    });
  },

  updateCategory: async (
    categoryId: number,
    categoryData: Partial<{
      name: string;
      color: string;
      description: string;
    }>
  ) => {
    return await fetchAPI(`/api/categories/${categoryId}`, {
      method: "PUT",
      body: JSON.stringify(categoryData),
    });
  },

  deleteCategory: async (categoryId: number) => {
    return await fetchAPI(`/api/categories/${categoryId}`, {
      method: "DELETE",
    });
  },
};

function sanitizeTodoPayload<T extends Record<string, unknown>>(data: T): T {
  const cleaned: Record<string, unknown> = { ...data };
  if (cleaned.due_date === "") {
    delete cleaned.due_date;
  }
  if (cleaned.estimated_duration === "") {
    delete cleaned.estimated_duration;
  }
  return cleaned as T;
}

export const todoAPI = {
  getTodos: async () => {
    return await fetchAPI("/api/todos/");
  },

  createTodo: async (todoData: {
    title: string;
    description?: string;
    priority?: string;
    estimated_duration?: string;
    due_date?: string;
    category_id?: number;
  }) => {
    return await fetchAPI("/api/todos/", {
      method: "POST",
      body: JSON.stringify(sanitizeTodoPayload(todoData)),
    });
  },

  updateTodo: async (
    todoId: number,
    todoData: Partial<{
      title: string;
      description: string;
      priority: string;
      estimated_duration: string;
      due_date: string;
      category_id: number;
      completed: boolean;
    }>
  ) => {
    return await fetchAPI(`/api/todos/${todoId}`, {
      method: "PUT",
      body: JSON.stringify(sanitizeTodoPayload(todoData)),
    });
  },

  deleteTodo: async (todoId: number) => {
    return await fetchAPI(`/api/todos/${todoId}`, {
      method: "DELETE",
    });
  },
};

export const eventAPI = {
  getEvents: async () => {
    return await fetchAPI("/api/events/");
  },

  createEvent: async (eventData: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    category_id?: number;
    duration?: string;
    is_recurring?: boolean;
    recurrence_rule?: string;
  }) => {
    return await fetchAPI("/api/events/", {
      method: "POST",
      body: JSON.stringify(eventData),
    });
  },

  updateEvent: async (
    eventId: number,
    eventData: Partial<{
      title: string;
      date: string;
      startTime: string;
      endTime: string;
      category_id: number;
      duration: string;
      is_recurring: boolean;
      recurrence_rule: string;
    }>
  ) => {
    return await fetchAPI(`/api/events/${eventId}`, {
      method: "PUT",
      body: JSON.stringify(eventData),
    });
  },

  deleteEvent: async (eventId: number) => {
    return await fetchAPI(`/api/events/${eventId}`, {
      method: "DELETE",
    });
  },
};

export const chatAPI = {
  sendMessage: async (message: string, localTime: string) => {
    return await fetchAPI("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message, local_time: localTime }),
    });
  },
};

export default API_URL;
