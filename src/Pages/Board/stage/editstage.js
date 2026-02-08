"use client"

import { useEffect, useState } from "react"
import { X, Loader2, Trash2, GripHorizontal } from "lucide-react"

const EditStage = ({
  stage,              // the stage being edited
  onClose,
  onUpdate,           // rename stage
  onUpdatePosition,   // update order
  onRefresh,
  allStages = [],     // ← full list of stages in current order (most important!)
}) => {
  const [stageName, setStageName] = useState(stage.name || "")
  const [positions, setPositions] = useState([...allStages]) // copy!
  const [draggedItem, setDraggedItem] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [nameError, setNameError] = useState("")

  // Optional: log for debugging
  useEffect(() => {
    console.log("Current stages in order:", allStages.map(s => s.name))
    console.log("Editing stage:", stage.name)
  }, [allStages, stage])

  const handleUpdateName = async (e) => {
    e.preventDefault()

    const trimmed = stageName.trim()
    if (!trimmed) {
      setNameError("Stage name is required")
      return
    }
    if (trimmed.length < 2) {
      setNameError("Stage name must be at least 2 characters")
      return
    }
    if (trimmed === stage.name) {
      onClose() // no change → just close
      return
    }

    try {
      setLoading(true)
      setNameError("")
      await onUpdate(stage.id, trimmed)
      onRefresh?.()
      onClose()
    } catch (err) {
      setNameError("Failed to update stage name")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSavePositions = async () => {
    // Build array of stage IDs in new order
    const newOrder = positions.map(s => s.id)

    try {
      setLoading(true)
      setError("")
      // You can either:
      // 1. Send the whole new order array to backend (recommended)
      await onUpdatePosition(stage.id, newOrder)
      // OR 2. Send only position number for THIS stage (less flexible)
      // await onUpdatePosition(stage.id, newPositionNumber)

      onRefresh?.()
      onClose()
    } catch (err) {
      setError("Failed to save stage order")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (e, index) => {
    setDraggedItem(index)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e, targetIndex) => {
    e.preventDefault()
    if (draggedItem === null || draggedItem === targetIndex) return

    const newPositions = [...positions]
    const [draggedStage] = newPositions.splice(draggedItem, 1)
    newPositions.splice(targetIndex, 0, draggedStage)

    setPositions(newPositions)
    setDraggedItem(null)
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
  }

  const handleDelete = async () => {
    if (!window.confirm(`Delete stage "${stage.name}" and all its tasks?`)) {
      return
    }

    try {
      setLoading(true)
      // TODO: implement real delete API
      // await deleteStage(stage.id)
      alert("Delete API not yet implemented")
      onRefresh?.()
      onClose()
    } catch (err) {
      setError("Failed to delete stage")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 rounded-t-xl border-b border-slate-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Edit Stage</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/10 rounded-full transition"
            >
              <X className="w-5 h-5 text-slate-300" />
            </button>
          </div>
        </div>

        <div className="px-6 py-6 space-y-8">
          {/* 1. Stage Name */}
          <div className="space-y-3">
            <h3 className="text-base font-medium text-slate-900 flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-600">1.</span> Stage Name
            </h3>
            <div>
              <input
                type="text"
                value={stageName}
                onChange={(e) => {
                  setStageName(e.target.value)
                  setNameError("")
                }}
                placeholder="Enter stage name"
                className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition ${
                  nameError ? "border-red-400 bg-red-50" : "border-gray-300"
                }`}
                autoFocus
              />
              {nameError && (
                <p className="text-red-600 text-xs mt-1.5 ml-1">{nameError}</p>
              )}
            </div>
          </div>

          {/* 2. Reorder Stages */}
          <div className="space-y-3">
            <h3 className="text-base font-medium text-slate-900 flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-600">2.</span> Reorder Stages
            </h3>

            <div className="border-2 border-slate-200 rounded-xl p-5 bg-slate-50/70 min-h-[160px]">
              {positions.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {positions.map((pos, index) => (
                    <div
                      key={pos.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      onDragEnd={handleDragEnd}
                      className={`flex items-center gap-3 px-4 py-2.5 border-2 rounded-lg cursor-grab active:cursor-grabbing transition-all shadow-sm ${
                        draggedItem === index
                          ? "bg-cyan-100 border-cyan-500 shadow-lg scale-[1.03] opacity-90"
                          : "bg-white border-slate-300 hover:border-slate-400 hover:shadow"
                      }`}
                    >
                      <GripHorizontal className="w-5 h-5 text-slate-400" />
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-slate-500">
                          {index + 1}
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {pos.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-slate-400">
                  No stages available
                </div>
              )}

              {error && (
                <p className="text-red-600 text-sm mt-4 text-center">{error}</p>
              )}
            </div>
          </div>

          {/* Delete */}
          <div className="pt-4 border-t border-slate-200">
            <button
              onClick={handleDelete}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-red-50 hover:bg-red-100 text-red-700 font-medium rounded-lg transition disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete Stage
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 px-6 py-4 border-t border-slate-200 bg-white flex gap-3 rounded-b-xl">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleUpdateName}
            disabled={loading}
            className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-medium rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Name
          </button>

          <button
            onClick={handleSavePositions}
            disabled={loading}
            className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-medium rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Order
          </button>
        </div>
      </div>
    </div>
  )
}

export default EditStage