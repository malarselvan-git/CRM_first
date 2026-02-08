"use client"

import { useEffect, useState } from "react"
import { Plus, MoreVertical, Edit2, Trash2 } from "lucide-react"
import { Droppable, Draggable } from "react-beautiful-dnd"
import { deleteStage } from "../../../api/apicall"
import { Chip } from "@mui/joy"


const StageColumn = ({ stage, allTasks = [], onEdit, onRefresh, projectId, onAddTask, onViewTask, onEditTask }) => {
  const [showMenu, setShowMenu] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const tasks = allTasks.filter((task) => {
    const taskStageId = task.stageId || task.stage?.id
    return taskStageId === stage.id
  })


  const handleDelete = async () => {
    if (tasks.length > 0) {
      setShowMenu(false)
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete the stage "${stage.name}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    setDeleting(true)
    try {
      await deleteStage(stage.id)
      onRefresh?.()
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete stage"
    } finally {
      setDeleting(false)
      setShowMenu(false)
    }
  }

  const getPriorityStyles = (priority) => {
    switch (priority) {
      case "HIGH":
        return { border: "border-l-2 border-l-red-500", bg: "bg-red-50", text: "text-red-600" }
      case "MEDIUM":
        return { border: "border-l-2 border-l-amber-500", bg: "bg-amber-50", text: "text-amber-600" }
      case "LOW":
        return { border: "border-l-2 border-l-emerald-500", bg: "bg-emerald-50", text: "text-emerald-600" }
      default:
        return { border: "border-l-2 border-l-slate-300", bg: "bg-slate-50", text: "text-slate-600" }
    }
  }

  const truncateWords = (text, limit = 20) => {
  if (!text) return "";
  const words = text.split(" ");
  return words.length > limit
    ? words.slice(0, limit).join(" ") + "..."
    : text;
};

  return (
    <div className="bg-slate-100 rounded-lg w-64 flex-shrink-0 flex flex-col max-h-[calc(100vh-140px)] border border-slate-200">
      {/* Stage Header */}
      <div className="px-3 py-2 border-b border-slate-200 bg-white rounded-t-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-slate-800 text-sm">{stage.name}</h3>
            <span className="bg-cyan-100 text-cyan-700 text-xs font-medium px-1.5 py-0.5 rounded-full">
              {tasks.length}
            </span>
          </div>
          <div className="relative">
            <button onClick={() => setShowMenu(!showMenu)} className="p-1 hover:bg-slate-100 rounded transition">
              <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20">
                  <button
                    onClick={() => {
                      onEdit(stage)
                      setShowMenu(false)
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Edit2 className="w-3 h-3" />
                    Edit Stage
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting || tasks.length > 0}
                    className={`w-full px-3 py-1.5 text-left text-xs flex items-center gap-2 ${deleting || tasks.length > 0
                      ? "text-slate-400 cursor-not-allowed"
                      : "text-red-600 hover:bg-red-50"
                      }`}
                  >
                    <Trash2 className="w-3 h-3" />
                    {deleting ? "Deleting..." : "Delete Stage"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <Droppable droppableId={stage.id}>
        {(provided, snapshot) => (
          <div
            className={`flex-1 overflow-y-auto p-2 space-y-2 ${snapshot.isDraggingOver ? "bg-cyan-50" : ""}`}
            {...provided.droppableProps}
            ref={provided.innerRef}
          >
            {tasks.length === 0 ? (
              <p className="text-center text-slate-400 text-xs py-6">No tasks yet</p>
            ) : (
              tasks.map((task, index) => {
                const priorityStyles = getPriorityStyles(task.priority)
                return (
                  <Draggable key={task.id} draggableId={task.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        onClick={() => onViewTask(task)}
                        className={`bg-white p-2.5 rounded-lg shadow-sm border border-slate-200 hover:shadow-md hover:border-cyan-300 transition cursor-pointer 
    ${priorityStyles.border} 
    ${snapshot.isDragging ? "shadow-lg ring-2 ring-cyan-400" : ""}
  `}
                      >
                        {/* 🔹 ID Chip + Title */}
                        <div className="flex items-start gap-2 mb-1">
                          <Chip
                            size="sm"
                            variant="outlined"
                            color="neutral"
                            sx={{
                              fontSize: "11px",
                              fontWeight: 600,
                              color: "#0f766e",            // teal-700
                              borderColor: "#5eead4",      // teal-300
                              bgcolor: "#f0fdfa",          // teal-50
                              mt: "2px",
                            }}
                          >
                            {task.id}
                          </Chip>

                          <h4 className="text-sm font-medium text-slate-800  line-clamp-2 leading-snug">
                            {task.title}
                          </h4>
                        </div>

                        {/* 🔹 Short description */}
                        {task.shortDescription && (
                          <p className="text-xs text-slate-500 mb-2 line-clamp-1">
                            {task.shortDescription}
                          </p>
                        )}

                        {/* 🔹 Footer */}
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded capitalize ${priorityStyles.bg} ${priorityStyles.text}`}
                          >
                            {task.priority?.toLowerCase() || "medium"}
                          </span>

                          {task.assignedTo && (
                            <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded truncate max-w-[80px]">
                              {task.assignedTo.firstName}
                            </span>
                          )}
                        </div>
                      </div>

                    )}
                  </Draggable>
                )
              })
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Add Task Button */}
      <div className="p-2 border-t border-slate-200 bg-white rounded-b-lg">
        <button
          onClick={() => onAddTask(stage.id)}
          className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 text-xs text-cyan-600 hover:bg-cyan-50 rounded-lg transition font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Task
        </button>
      </div>
    </div>
  )
}

export default StageColumn
