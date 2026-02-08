"use client"

import { useState } from "react"
import { X, Loader2, Layers } from "lucide-react"

const AddStage = ({ onClose, onAdd, currentStagesCount }) => {
  const [stageName, setStageName] = useState("")
  const [position, setPosition] = useState(currentStagesCount)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!stageName.trim()) {
      setError("Stage name is required")
      return
    }

    if (stageName.length < 2) {
      setError("Stage name must be at least 2 characters")
      return
    }

    try {
      setLoading(true)
      setError("")
      await onAdd(stageName.trim(), position)
    } catch (err) {
      setError("Failed to create stage")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-4 py-3 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-cyan-500 rounded-lg flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold text-white">Add New Stage</h2>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition">
              <X className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Stage Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={stageName}
              onChange={(e) => {
                setStageName(e.target.value)
                setError("")
              }}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition ${
                error ? "border-red-300 bg-red-50" : "border-slate-300"
              }`}
              placeholder="e.g., To Do, In Progress, Done"
              autoFocus
            />
            {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Position</label>
            <select
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
            >
              {[...Array(currentStagesCount + 1)].map((_, idx) => (
                <option key={idx} value={idx}>
                  Position {idx + 1} {idx === currentStagesCount && "(Last)"}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">Choose where this stage should appear</p>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-3 py-2 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-3 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white text-xs font-medium rounded-lg hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-1.5"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Add Stage
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddStage
