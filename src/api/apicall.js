import axios from "axios";


export const GOOGLE_OAUTH_URL = "https://crm-bk-production.up.railway.app/oauth2/authorization/google";
// export const GOOGLE_OAUTH_URL = "http://localhost:9001/oauth2/authorization/google";

// Base URL
const URL = process.env.REACT_APP_API_URL || "https://crm-bk-production.up.railway.app";
// const URL = process.env.REACT_APP_API_URL || "https://crm-bk-jqmy.onrender.com";
// const URL = process.env.REACT_APP_API_URL || "http://localhost:9001";

const api = axios.create({
  baseURL: `${URL}/api/v1/`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "*/*",
  },
});

const clearLocal = () => {
  localStorage.removeItem("userData");

};

const returnhome = () => {
  window.location.replace("/");
};

export const registerUser = async (formData) => {
  try {
    const response = await api.post("/auth/register", formData);
    return response.data;
  } catch (error) {
    console.error("Register Error:", error);
    throw error.response?.data || error;
  }
};

export const loginUser = async (loginDto) => {
  try {
    const response = await api.post("/auth/login", loginDto);
    return response.data;
  } catch (error) {
    console.error("Login Error:", error);
    throw error.response?.data || error;
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (error) {
    console.error("Fetch Current User Error:", error);
    throw error.response?.data || error;
  }
};

export const getLoggedUser = async () => {
  try {
    const response = await api.get("/users/me");
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Fetch Current User Error:", error);
    throw error.response?.data || error;
  }
};

export const logoutUser = async () => {
  clearLocal();
  returnhome();
  try {
    const response = await api.post("/auth/logout");
    return response.data;
  } catch (error) {
    console.error("Logout Error:", error);
    throw error.response?.data || error;
  }
};

export const sendOtpEmail = async (emailDto) => {
  try {
    const response = await api.post("/auth/send-otp", emailDto);
    return response.data;
  } catch (error) {
    console.error("Send OTP Error:", error);
    throw error.response?.data || error;
  }
};
export const verifyOtpAndResetPassword = async ({ email, otp, newPassword }) => {
  const payload = {
    email,
    otp,
    password: newPassword,   
  };

  const response = await api.post("/auth/verify-otp", payload);
  return response.data;
};


export const createTeam = async (teamData) => {
  try {
    const response = await api.post("/teams", teamData);
    return response.data;
  } catch (error) {
    console.error("Create Team Error:", error);
    throw error.response?.data || error;
  }
};

export const updateTeam = async (teamId, teamData) => {
  try {
    const response = await api.put(`/teams/${teamId}`, teamData);
    return response.data;
  } catch (error) {
    console.error("Update Team Error:", error);
    throw error.response?.data || error;
  }
};

export const getTeamById = async (teamId) => {
  try {
    const response = await api.get(`/teams/${teamId}`);
    return response.data;
  } catch (error) {
    console.error("Get Team By ID Error:", error);
    throw error.response?.data || error;
  }
};
export const getAllTeams = async (filters = {}) => {
  const { searchName = "", searchMember = "", page = 0, size = 10 } = filters;

  const res = await api.get("/teams", {
    params: {
      searchName,
      searchMember,
      page,
      size,
    },
  });

  return res.data; // returns Page<TeamResponse>
};
export const deleteTeam = async (teamId) => {
  try {
    const response = await api.delete(`/teams/${teamId}`);
    return response.data;
  } catch (error) {
    console.error("Delete Team Error:", error);
    throw error.response?.data || error;
  }
};


export const createProject = async (projectData) => {
  try {
    const response = await api.post("/projects", projectData);
    return response.data;
  } catch (error) {
    console.error("Create Project Error:", error);
    throw error.response?.data || error;
  }
};

export const updateProject = async (projectId, projectData) => {
  try {
    const response = await api.put(`/projects/${projectId}`, projectData);
    return response.data;
  } catch (error) {
    console.error("Update Project Error:", error);
    throw error.response?.data || error;
  }
};

export const getProjectById = async (projectId) => {
  try {
    const response = await api.get(`/projects/${projectId}`);
    return response.data;
  } catch (error) {
    console.error("Get Project By ID Error:", error);
    throw error.response?.data || error;
  }
};

export const getAllProjects = async (params = {}) => {
  try {
    const response = await api.get(`/projects`, { params });
    // Spring Page object, main data is in 'content'
    return response.data;
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error.response?.data || error;
  }
};
export const deleteProject = async (projectId) => {
  try {
    const response = await api.delete(`/projects/${projectId}`);
    return response.data;
  } catch (error) {
    console.error("Delete Project Error:", error);
    throw error.response?.data || error;
  }
};


export const createUser = async (data) => {
  try {
    const res = await api.post("/users", data);
    return res.data;
  } catch (err) {
    console.error("Create User Error:", err);
    throw err.response?.data || err;
  }
};

// Update User
export const updateUser = async (id, data) => {
  try {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  } catch (err) {
    console.error("Update User Error:", err);
    throw err.response?.data || err;
  }
};

// Get User by Id
export const getUserById = async (id) => {
  try {
    const res = await api.get(`/users/${id}`);
    return res.data;
  } catch (err) {
    console.error("Get User Error:", err);
    throw err.response?.data || err;
  }
};

// Get All Users (with pagination + filtering)
export const getAllUsers = async (page = 0, size = 1000, searchName, role, isNeedOwnerRole = true) => {
  try {
    const params = {
      page,
      size,
      searchName,
      role,
      isNeedOwnerRole
    };

    const res = await api.get("/users", { params });
    return res.data;
  } catch (err) {
    console.error("Get All Users Error:", err);
    throw err.response?.data || err;
  }
};

// Delete / Deactivate user
export const deleteUser = async (id, status) => {
  try {
    const res = await api.delete(`/users/${id}/${status}`);
    return res.data;
  } catch (err) {
    console.error("Delete User Error:", err);
    throw err.response?.data || err;
  }
};

// Upload Profile Picture
export const uploadProfilePicture = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await api.put("/users/profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    return res.data;
  } catch (err) {
    console.error("Upload Profile Error:", err);
    throw err.response?.data || err;
  }
};

// 1️⃣ Create Plan
export const createPlan = async (planData) => {
  try {
    const response = await api.post("/plans", planData);
    return response.data;
  } catch (error) {
    console.error("Create Plan Error:", error);
    throw error.response?.data || error;
  }
};

// 2️⃣ Update Plan
export const updatePlan = async (planId, planData) => {
  try {
    const response = await api.put(`/plans/${planId}`, planData);
    return response.data;
  } catch (error) {
    console.error("Update Plan Error:", error);
    throw error.response?.data || error;
  }
};

export const purchaseWorkspacePlan = async (planId) => {
  try {
    const response = await api.post("/workspaces/purchase-plan", planId);
    return response.data; 
  } catch (error) {
    console.error("Error purchasing plan:", error);
    throw error.response?.data || error;
  }
};

// 3️⃣ Get Plan By ID
export const getPlanById = async (planId) => {
  try {
    const response = await api.get(`/plans/${planId}`);
    return response.data;
  } catch (error) {
    console.error("Get Plan Error:", error);
    throw error.response?.data || error;
  }
};

// 4️⃣ Get All Plans
export const getAllPlans = async () => {
  try {
    const response = await api.get(`/plans`);
    return response.data;
  } catch (error) {
    console.error("Get All Plans Error:", error);
    throw error.response?.data || error;
  }
};

// 5️⃣ Delete Plan
export const deletePlan = async (planId) => {
  try {
    const response = await api.delete(`/plans/${planId}`);
    return response.data;
  } catch (error) {
    console.error("Delete Plan Error:", error);
    throw error.response?.data || error;
  }
};


export const getBoardByProject = async (projectId) => {
  try {
    const response = await api.get(`/board/project/${projectId}`);
    return response.data; 
  } catch (err) {
    console.error("Error fetching board:", err);
    throw err;
  }
};



export const addStage = async (projectId, stageName, position) => {
  try {
    const response = await api.post(`/stage/project/${projectId}/${stageName}/${position}`);
    return response.data;
  } catch (err) {
    console.error("Add Stage Error:", err);
    throw err;
  }
};


export const updateStageName = async (stageId, name) => {
  try {
    const response = await api.put(`/stage/name/${stageId}/${name}`);
    return response.data;
  } catch (err) {
    console.error("Update Stage Name Error:", err);
    throw err;
  }
};

export const updateStagePosition = async (stageId, newPosition) => {
  try {
    const response = await api.put(`/stage/position/${stageId}/${newPosition}`);
    return response.data;
  } catch (err) {
    console.error("Update Stage Position Error:", err);
    throw err;
  }
};


export const getStagesByBoard = async (boardId) => {
  try {
    const response = await api.get(`/stage/board/${boardId}`);
    return response.data; 
  } catch (err) {
    console.error("Get Stages By Board Error:", err);
    throw err;
  }
};


export const getStagesByProject = async (projectId) => {
  try {
    const response = await api.get(`/project/${projectId}`);
    return response.data;
  } catch (err) {
    console.error("Get Stages By Project Error:", err);
    throw err;
  }
};


export const deleteStage = async (stageId) => {
  try {
    const response = await api.delete(`/stage/${stageId}`);
    return response.data;
  } catch (err) {
    console.error("Delete Stage Error:", err);
    throw err;
  }
};

export const createTask = async (taskData) => {
  try {
    const res = await api.post("/tasks", taskData);
    return res.data;
  } catch (err) {
    console.error("Create Task Error:", err);
    throw err.response?.data || err;
  }
};

export const updateTaskTitle = async (taskId, title) => {
  try {
    const res = await api.put(`/tasks/${taskId}/title?title=${title}`);
    return res.data;
  } catch (err) {
    console.error("Update Title Error:", err);
    throw err.response?.data || err;
  }
};

export const updateShortDesc = async (taskId, shortDesc) => {
  try {
    const res = await api.put(`/tasks/${taskId}/short-description?shortDesc=${shortDesc}`);
    return res.data;
  } catch (err) {
    console.error("Update Short Desc Error:", err);
    throw err.response?.data || err;
  }
};

export const updateDescription = async (taskId, description) => {
  try {
    const res = await api.put(`/tasks/${taskId}/description?description=${description}`);
    return res.data;
  } catch (err) {
    console.error("Update Description Error:", err);
    throw err.response?.data || err;
  }
};

export const updatePriority = async (taskId, priority) => {
  try {
    const res = await api.put(`/tasks/${taskId}/priority?priority=${priority}`);
    return res.data;
  } catch (err) {
    console.error("Update Priority Error:", err);
    throw err.response?.data || err;
  }
};

export const updateTaskDates = async (taskId, startDateTime, endDateTime) => {
  try {
    const res = await api.put(
      `/tasks/${taskId}/dates?startDateTime=${startDateTime}&endDateTime=${endDateTime}`
    );
    return res.data;
  } catch (err) {
    console.error("Update Dates Error:", err);
    throw err.response?.data || err;
  }
};

export const updateAssignedTo = async (taskId, assignedToId) => {
  try {
    const res = await api.put(`/tasks/${taskId}/assigned-to/${assignedToId}`);
    return res.data;
  } catch (err) {
    console.error("Update Assigned To Error:", err);
    throw err.response?.data || err;
  }
};

export const getTaskById = async (taskId) => {
  try {
    const res = await api.get(`/tasks/${taskId}`);
    return res.data;
  } catch (err) {
    console.error("Get Task Error:", err);
    throw err.response?.data || err;
  }
};

export const deleteTask = async (taskId) => {
  try {
    const res = await api.delete(`/tasks/${taskId}`);
    return res.data;
  } catch (err) {
    console.error("Delete Task Error:", err);
    throw err.response?.data || err;
  }
};

export const changeTaskStage = async (taskId, newPosition, bodyData) => {
  try {
    const res = await api.put(`/tasks/${taskId}/stage/${newPosition}`, bodyData);
    return res.data;
  } catch (err) {
    console.error("Change Task Stage Error:", err);
    throw err.response?.data || err;
  }
};

export const getKanbanTasks = async (projectId, filters = {}) => {
  try {
    const params = new URLSearchParams(filters).toString();
    const res = await api.get(`/tasks/kanban/${projectId}?${params}`);
    return res.data;
  } catch (err) {
    console.error("Get Kanban Tasks Error:", err);
    throw err.response?.data || err;
  }
};

export const getStageTasks = async (projectId, stageId, filters = {}) => {
  try {
    const params = new URLSearchParams(filters).toString();
    const res = await api.get(
      `/tasks/projects/${projectId}/stages/${stageId}/tasks?${params}`
    );
    return res.data;
  } catch (err) {
    console.error("Get Stage Tasks Error:", err);
    throw err.response?.data || err;
  }
};

export const getAllTasks = async (
  projectId,
  {
    assignedToIds,
    taskId,
    title,
    priority,
    startDateTime,
    endDateTime,
  } = {}
) => {
  try {
    const params = {};

    if (assignedToIds && assignedToIds.length > 0) {
      params.assignedToIds = assignedToIds;
    }
    if (taskId) params.taskId = taskId;
    if (title) params.title = title;
    if (priority) params.priority = priority;
    if (startDateTime) params.startDateTime = startDateTime;
    if (endDateTime) params.endDateTime = endDateTime;

    const response = await api.get(`/tasks/kanban/${projectId}`, { params });

    return response.data;
  } catch (error) {
    console.error("Get All Tasks Error:", error);
    throw error.response?.data || error;
  }
};

export const uploadTaskAttachments = async (taskId, files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const res = await api.post(
    `/tasks/${taskId}/attachments`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

  return res.data;
};

export const deleteTaskAttachment = async (taskId, attachmentId) => {
  const res = await api.delete(
    `/tasks/${taskId}/attachments/${attachmentId}`
  );
  return res.data;
};

export const getTaskAttachments = async (taskId) => {
  const res = await api.get(`/tasks/${taskId}/attachments`);
  return res.data;
};



export const addComment = async (taskId, message) => {
  try {
    const res = await api.post(`/comments/${taskId}`, null, {
      params: { message },
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

export const deleteComment = async (commentId) => {
  try {
    const res = await api.delete(`/comments/${commentId}`);
    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};

export const getCommentsByTask = async (taskId) => {
  try {
    const res = await api.get(`/comments/task/${taskId}`);
    return res.data;
  } catch (err) {
    throw err.response?.data || err;
  }
};
