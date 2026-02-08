import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Loader2, LayoutGrid, Clock } from "lucide-react";
import {
  getBoardByProject,
  getProjectById,
  addStage,
  updateStageName,
  updateStagePosition,
  createTask,
  getAllTasks,
  getTaskById,
  changeTaskStage,
} from "../../api/apicall";
import StageColumn from "../Board/stage/stagecolum";
import AddStageModal from "./stage/addstage";
import EditStageModal from "./stage/editstage";
import { AddTask } from "./stage/task/addTask";
import { DragDropContext } from "react-beautiful-dnd";
import { TaskDetails } from "./stage/task/viewTask";

const BoardPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [board, setBoard] = useState(null);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const [editingStage, setEditingStage] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null); // single state for viewing/editing task
  const [projectMembers, setProjectMembers] = useState([]);

  useEffect(() => {
    if (projectId) {
      fetchBoardData();
    }
  }, [projectId]);

  const fetchBoardData = async () => {
    try {
      setLoading(true);

      const [projectData, boardData, taskResponse] = await Promise.all([
        getProjectById(projectId),
        getBoardByProject(projectId),
        getAllTasks(projectId),
      ]);

      // Collect unique members
      const allMembers = [];
      if (projectData?.teams && Array.isArray(projectData.teams)) {
        projectData.teams.forEach((team) => {
          if (team.members && Array.isArray(team.members)) {
            team.members.forEach((member) => {
              allMembers.push({
                id: member.id,
                firstName: member.firstName || "",
                lastName: member.lastName || "",
                email: member.email || "",
                role: member.role || "MEMBER",
                profile: member.profile || null,
              });
            });
          }
        });
      }

      const uniqueMembers = Array.from(
        new Map(allMembers.map((m) => [m.id, m])).values()
      );

      setProjectMembers(uniqueMembers);
      setProject(projectData);
      setBoard(boardData);
      setStages(boardData.stages || []);

      const groupedTasks = taskResponse.tasks || {};
      const flatTasks = Object.values(groupedTasks).flat();
      setTasks(flatTasks);
    } catch (error) {
      console.error("Error fetching board data:", error);
      alert("Failed to load board. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const refreshTask = async (taskId) => {
    try {
      const freshTask = await getTaskById(taskId);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, ...freshTask } : t))
      );
      setSelectedTask(freshTask);
    } catch (err) {
      console.error("Failed to refresh task:", err);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const taskId = draggableId;
    const newStageId = destination.droppableId;

    // Optimistic update
    setTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === taskId ? { ...t, stageId: newStageId } : t
      )
    );

    try {
      await changeTaskStage(taskId, newStageId, { stageId: newStageId });
      // Optional: refresh full board if you want to be extra safe
      // await fetchBoardData();
    } catch (error) {
      console.error("Error moving task:", error);
      alert("Failed to move task. Reverting changes.");
      await fetchBoardData(); // rollback on error
    }
  };

  const handleAddStage = async (stageName, position) => {
    try {
      await addStage(projectId, stageName, position);
      await fetchBoardData();
      setIsAddStageOpen(false);
    } catch (error) {
      console.error("Error adding stage:", error);
      alert("Failed to add stage");
    }
  };

  const handleUpdateStage = async (stageId, newName) => {
    try {
      await updateStageName(stageId, newName);
      await fetchBoardData();
      setEditingStage(null);
    } catch (error) {
      console.error("Error updating stage:", error);
      alert("Failed to update stage name");
    }
  };

  const handleUpdatePosition = async (stageId, newPosition) => {
    try {
      await updateStagePosition(stageId, newPosition);
      await fetchBoardData();
    } catch (error) {
      console.error("Error updating stage position:", error);
      alert("Failed to update stage position");
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      await createTask(taskData);
      await fetchBoardData();
      setIsAddTaskOpen(false);
      setSelectedStageId(null);
    } catch (error) {
      console.error("Error creating task:", error);
      throw error;
    }
  };

  const handleOpenTaskDetails = async (task) => {
    try {
      const fullTask = await getTaskById(task.id);
      setSelectedTask(fullTask);
    } catch (err) {
      console.error("Failed to load full task:", err);
      setSelectedTask(task); // fallback
    }
  };

  const handleTaskUpdate = async (taskId, updatedData, originalTask) => {
    // This function is now called from TaskDetails inline edits
    try {
      await refreshTask(taskId); // refresh after any inline change
    } catch (err) {
      console.error("Task refresh after update failed:", err);
    }
  };

  const handleTaskDelete = async (taskId) => {
    try {
      // Assume you have deleteTask API
      // await deleteTask(taskId);
      setSelectedTask(null);
      await fetchBoardData();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete task");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-600 mx-auto" />
          <p className="mt-3 text-slate-600">Loading project board...</p>
        </div>
      </div>
    );
  }

  const totalTasks = tasks.length;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white sticky top-0 z-20 shadow-md">
          <div className="px-4 py-3 max-w-screen-2xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/project")}
                  className="p-2 hover:bg-white/10 rounded-lg transition"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center shadow-sm">
                    <LayoutGrid className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-base font-semibold">{project?.name}</h1>
                    {project?.description && (
                      <p className="text-xs text-slate-300 truncate max-w-md">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-5 text-sm">
                  <div className="flex items-center gap-1.5">
                    <LayoutGrid className="w-4 h-4 text-cyan-400" />
                    <span className="text-slate-200">{stages.length} Stages</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="text-slate-200">{totalTasks} Tasks</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsAddStageOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg shadow transition"
                >
                  <Plus className="w-4 h-4" />
                  Add Stage
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Board Content */}
        <div className="flex-1 overflow-x-auto p-4">
          <div className="inline-flex gap-4 min-h-[calc(100vh-140px)]">
            {stages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center bg-white rounded-xl p-8 shadow border border-slate-200 max-w-md">
                  <LayoutGrid className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-700 mb-2">
                    No stages yet
                  </h3>
                  <p className="text-slate-500 mb-6">
                    Create your first stage to start organizing tasks
                  </p>
                  <button
                    onClick={() => setIsAddStageOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium"
                  >
                    <Plus className="w-5 h-5" />
                    Create First Stage
                  </button>
                </div>
              </div>
            ) : (
              stages.map((stage) => (
                <StageColumn
                  key={stage.id}
                  stage={stage}
                  allTasks={tasks}
                  onEdit={setEditingStage}
                  onRefresh={fetchBoardData}
                  projectId={projectId}
                  onAddTask={() => {
                    setSelectedStageId(stage.id);
                    setIsAddTaskOpen(true);
                  }}
                  onViewTask={handleOpenTaskDetails}
                  // onEditTask not needed anymore → handled inside TaskDetails
                />
              ))
            )}
          </div>
        </div>

        {/* Modals */}
        {isAddStageOpen && (
          <AddStageModal
            onClose={() => setIsAddStageOpen(false)}
            onAdd={handleAddStage}
            currentStagesCount={stages.length}
          />
        )}

        {editingStage && (
          <EditStageModal
            stage={editingStage}
            onClose={() => setEditingStage(null)}
            onUpdate={handleUpdateStage}
            onUpdatePosition={handleUpdatePosition}
            maxPosition={stages.length}
            onRefresh={fetchBoardData}
          />
        )}

        {isAddTaskOpen && (
          <AddTask
            onClose={() => {
              setIsAddTaskOpen(false);
              setSelectedStageId(null);
            }}
            onAdd={handleCreateTask}
            stageId={selectedStageId}
            projectMembers={projectMembers}
          />
        )}

        {selectedTask && (
          <TaskDetails
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
            onUpdate={handleTaskUpdate}
            onDelete={handleTaskDelete}
            projectMembers={projectMembers}
          />
        )}
      </div>
    </DragDropContext>
  );
};

export default BoardPage;