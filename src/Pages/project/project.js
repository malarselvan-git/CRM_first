"use client"

// src/pages/Project.jsx
import { useState, useEffect } from "react"
import {
  Plus,
  Edit2,
  Trash2,
  Loader2,
  FolderOpen,
  Briefcase,
  Users,
  ArrowRight,
  X,
} from "lucide-react"
import {
  createProject,
  updateProject,
  getAllProjects,
  deleteProject,
  getAllTeams,
} from "../../api/apicall"
import { useNavigate } from "react-router-dom"

const Project = () => {
  const [projects, setProjects] = useState([])
  const [teams, setTeams] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetchingTeams, setFetchingTeams] = useState(false)
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    teamIds: [],
    ticketCode: "",
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const data = await getAllProjects()
      setProjects(data.content || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const toggleTeam = (teamId) => {
    setFormData((prev) => ({
      ...prev,
      teamIds: prev.teamIds.includes(teamId)
        ? prev.teamIds.filter((id) => id !== teamId)
        : [...prev.teamIds, teamId],
    }))
  }

  const fetchTeamsList = async () => {
    if (teams.length > 0) return
    try {
      setFetchingTeams(true)
      const data = await getAllTeams()
      setTeams(data.content || [])
    } catch (error) {
      console.error(error)
    } finally {
      setFetchingTeams(false)
    }
  }

  const resetForm = () => {
    setFormData({ name: "", description: "", teamIds: [], ticketCode: "" })
    setErrors({})
    setIsEditMode(false)
    setEditingProject(null)
  }

  const openModal = async (project = null) => {
    await fetchTeamsList()
    if (project) {
      setIsEditMode(true)
      setEditingProject(project)
      setFormData({
        name: project.name,
        description: project.description || "",
        teamIds: project.teams?.map((t) => t.id) || [],
        ticketCode: project.ticketCode || "",
      })
    } else {
      resetForm()
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    resetForm()
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = "Project name is required"
    if (formData.name.length < 3) newErrors.name = "Name must be at least 3 characters"

    if (!formData.ticketCode.trim()) newErrors.ticketCode = "Ticket code is required"
    if (formData.ticketCode.length > 3) newErrors.ticketCode = "Max 3 characters"

    if (formData.teamIds.length === 0) newErrors.teamIds = "Select at least one team"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      setLoading(true)
      if (isEditMode) {
        await updateProject(editingProject.id, formData)
      } else {
        await createProject(formData)
      }
      await fetchProjects()
      closeModal()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return
    try {
      setLoading(true)
      await deleteProject(id)
      await fetchProjects()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <Briefcase className="w-6 h-6 text-cyan-400" />
                </div>
                <h1 className="text-2xl font-bold text-white">Projects</h1>
              </div>
              <p className="text-slate-300 text-sm">Manage and organize your organization projects</p>
            </div>
            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500 text-white text-sm font-semibold rounded-xl hover:bg-cyan-600 transition-all shadow-lg shadow-cyan-500/25"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Ticket Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Teams
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <Loader2 className="w-8 h-8 mx-auto animate-spin text-cyan-500" />
                      <p className="mt-3 text-slate-500 text-sm">Loading projects...</p>
                    </td>
                  </tr>
                ) : projects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                        <FolderOpen className="w-8 h-8 text-slate-400" />
                      </div>
                      <p className="text-slate-600 font-medium">No projects found</p>
                      <p className="text-slate-400 text-sm mt-1">Create your first project to get started</p>
                    </td>
                  </tr>
                ) : (
                  projects.map((project) => (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50/50 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-slate-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md">
                            {project.ticketCode || project.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 group-hover:text-cyan-600 transition-colors">
                              {project.name}
                            </p>
                            {project.description && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                                {project.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {project.ticketCode ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-cyan-50 text-cyan-700 rounded-full text-xs font-medium">
                            <span className="font-mono">{project.ticketCode}</span>
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {project.teams?.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {project.teams.map((team) => (
                              <span
                                key={team.id}
                                className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700"
                              >
                                {team.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-sm">No teams</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openModal(project)}
                            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-cyan-600 transition-colors"
                            title="Edit project"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => navigate(`/board/${project.id}`)}
                            className="p-2 hover:bg-cyan-50 rounded-lg text-cyan-600 hover:text-cyan-700 transition-colors font-medium flex items-center gap-1"
                            title="Go to project board"
                          >
                            <ArrowRight className="w-4 h-4" />
                            Board
                          </button>

                          <button
                            onClick={() => handleDelete(project.id)}
                            className="p-2 hover:bg-red-50 rounded-lg text-slate-500 hover:text-red-600 transition-colors"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 px-6 py-4 flex items-center justify-end text-sm border-t border-slate-200">
            <div className="flex items-center gap-3">
              <span className="text-slate-500">Records per page:</span>
              <select className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none">
                <option>50</option>
                <option>100</option>
                <option>200</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Create/Edit Modal remains the same ── */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-cyan-500/20 rounded-lg">
                      <Briefcase className="w-5 h-5 text-cyan-400" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      {isEditMode ? "Edit Project" : "Create New Project"}
                    </h2>
                  </div>
                  <button onClick={closeModal} className="p-2 hover:bg-white/10 rounded-full transition">
                    <X className="w-5 h-5 text-slate-300" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                {fetchingTeams ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-500 mr-2" />
                    <span className="text-sm text-slate-500">Loading teams...</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Project Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={`w-full px-4 py-3 border-2 rounded-xl text-sm focus:ring-0 focus:border-cyan-500 transition ${
                          errors.name ? "border-red-300 bg-red-50" : "border-slate-200"
                        }`}
                        placeholder="Enter project name"
                      />
                      {errors.name && <p className="text-red-500 text-xs mt-2">{errors.name}</p>}
                    </div>

                    {/* Ticket Code */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Ticket Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.ticketCode}
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase().slice(0, 3)
                          setFormData({ ...formData, ticketCode: value })
                        }}
                        className={`w-full px-4 py-3 border-2 rounded-xl text-sm focus:ring-0 focus:border-cyan-500 transition uppercase ${
                          errors.ticketCode ? "border-red-300 bg-red-50" : "border-slate-200"
                        }`}
                        placeholder="e.g. CRM, ERP, MOB"
                        maxLength={3}
                      />
                      {errors.ticketCode && <p className="text-red-500 text-xs mt-2">{errors.ticketCode}</p>}
                      <p className="text-xs text-slate-400 mt-2">Max 3 characters (e.g., CRM, HRD)</p>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-sm focus:ring-0 focus:border-cyan-500 transition resize-none"
                        placeholder="Brief project description (optional)"
                      />
                    </div>

                    {/* Teams */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Assign Teams <span className="text-red-500">*</span>
                      </label>
                      <div className="border-2 border-slate-200 rounded-xl max-h-48 overflow-y-auto">
                        {teams.map((team) => (
                          <label
                            key={team.id}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={formData.teamIds.includes(team.id)}
                              onChange={() => toggleTeam(team.id)}
                              className="w-4 h-4 text-cyan-500 rounded border-slate-300 focus:ring-cyan-500"
                            />
                            <span className="text-sm text-slate-700">{team.name}</span>
                          </label>
                        ))}
                      </div>
                      {errors.teamIds && <p className="text-red-500 text-xs mt-2">{errors.teamIds}</p>}
                    </div>
                  </form>
                )}
              </div>

              <div className="px-6 py-4 border-t border-slate-200 flex gap-3 bg-slate-50">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 border-2 border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={loading || fetchingTeams}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white text-sm font-semibold rounded-xl hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isEditMode ? "Update Project" : "Create Project"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Project