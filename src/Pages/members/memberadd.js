"use client"

import { useState, useEffect } from "react"
import {
  Loader2,
  UserPlus,
  X,
  Mail,
  Phone,
  Shield,
  Users,
  Edit2,
  Trash2,
  Briefcase,
  Cake,
  Calendar,
  Building2,
  Search,
  Filter,
} from "lucide-react"
import { createUser, getAllUsers, updateUser, deleteUser } from "../../api/apicall"
import { useToast } from "../../components/globaltoast"
import MemberEditModal from "./memberEdit"
import { DatePicker } from "@mui/x-date-pickers/DatePicker"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import dayjs from "dayjs"
import { Select, Option } from "@mui/joy"

const MemberAdd = () => {
  const { showSuccess, showError } = useToast()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState(null)
  const [fetching, setFetching] = useState(true)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    phoneNumber: "",
    designation: "",
    workspaceId: 1,
    age: null,
    joiningDate: "",
    dateOfBirth: "",
  })
  const [errors, setErrors] = useState({})

  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    phoneNumber: "",
    designation: "",
  })
  const [editErrors, setEditErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const roles = ["LEAD", "MEMBER"]

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      setFetching(true)
      const data = await getAllUsers()
      setMembers(data.content || [])
    } catch (err) {
      showError("Failed to load members")
    } finally {
      setFetching(false)
    }
  }

  const validate = (data, setError) => {
    const err = {}
    if (!data.firstName?.trim()) err.firstName = "Required"
    if (!data.lastName?.trim()) err.lastName = "Required"
    if (!data.email?.trim()) err.email = "Required"
    if (!data.role?.trim()) err.role = "Required"
    setError(err)
    return Object.keys(err).length === 0
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!validate(formData, setErrors)) return

    try {
      setLoading(true)
      await createUser(formData)
      showSuccess("Member added successfully")
      setIsAddModalOpen(false)
      resetAddForm()
      fetchMembers()
    } catch (err) {
      showError(err?.message || "Failed to add member")
    } finally {
      setLoading(false)
    }
  }

  const resetAddForm = () => {
    setFormData({ firstName: "", lastName: "", email: "", role: "", phoneNumber: "", designation: "", workspaceId: 1 })
    setErrors({})
  }

  const openEditPanel = (member) => {
    setSelectedMember(member)
    setEditForm({
      firstName: member.firstName || "",
      lastName: member.lastName || "",
      email: member.email || "",
      role: member.role || "",
      phoneNumber: member.phoneNumber || "",
      designation: member.designation || "",
      age: member.age || null,
      joiningDate: member.joiningDate || "",
      dateOfBirth: member.dateOfBirth || "",
    })
    setEditErrors({})
    setIsEditPanelOpen(true)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!validate(editForm, setEditErrors)) return

    try {
      setSaving(true)
      await updateUser(selectedMember.id, editForm)
      showSuccess("Member updated successfully")
      setIsEditPanelOpen(false)
      fetchMembers()
    } catch (err) {
      showError(err?.message || "Failed to update member")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await deleteUser(deleteId, "TERMINATED")
      showSuccess("Member deleted successfully")
      fetchMembers()
    } catch (err) {
      showError("Failed to delete member")
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Sidebar accent */}
      <div className="fixed left-0 top-0 w-1 h-full bg-gradient-to-b from-cyan-500 via-blue-600 to-indigo-700" />

      <div className="max-w-9xl mx-auto px-6 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-slate-900">Team Members</h1>
              </div>
              <p className="text-slate-500 ml-13">Manage and organize your organization's team members</p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search members..."
                  className="pl-10 pr-4 py-2.5 w-64 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm"
                />
              </div>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/25"
              >
                <UserPlus className="w-4 h-4" />
                Add Member
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-6 flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-sm text-slate-600">
                Total: <span className="font-semibold text-slate-900">{members.length}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-sm text-slate-600">
                Leads:{" "}
                <span className="font-semibold text-slate-900">{members.filter((m) => m.role === "LEAD").length}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-sm text-slate-600">
                Members:{" "}
                <span className="font-semibold text-slate-900">
                  {members.filter((m) => m.role === "MEMBER").length}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Loading & Empty State */}
        {fetching ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mb-4 animate-pulse">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <p className="text-slate-500">Loading team members...</p>
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl border border-slate-100">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <Users className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No team members yet</h3>
            <p className="text-slate-500 mb-6">Get started by adding your first team member</p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all"
            >
              <UserPlus className="w-4 h-4" />
              Add First Member
            </button>
          </div>
        ) : (
          /* Members Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {members.map((member) => (
              <div
                key={member.id}
                onClick={() => {
                  setSelectedMember(member)
                  setIsDetailsModalOpen(true)
                }}
                className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 cursor-pointer hover:border-cyan-200 relative overflow-hidden"
              >
                {/* Hover gradient accent */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600 transform -translate-y-full group-hover:translate-y-0 transition-transform" />

                {/* Action buttons */}
                <div
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all flex gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => {
                      setSelectedMember(member)
                      setEditModalOpen(true)
                    }}
                    className="p-2 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-cyan-600" />
                  </button>
                  <button
                    onClick={() => setDeleteId(member.id)}
                    className="p-2 bg-red-50 hover:bg-red-100 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>

                {/* Avatar & Name */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-lg font-bold text-white shadow-lg">
                    {member.profile ? (
                      <img
                        src={member.profile || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        {member.firstName?.charAt(0).toUpperCase()}
                        {member.lastName?.charAt(0).toUpperCase()}
                      </>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {member.firstName} {member.lastName}
                    </h3>
                    <p className="text-sm text-slate-500 truncate">{member.designation || "No designation"}</p>
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-sm">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600 truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        member.role === "LEAD" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {member.role}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Member Modal */}
   {isAddModalOpen && (
  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3">
    <div className="bg-white rounded-lg shadow-xl w-full max-w-xl max-h-[80vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
      
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Add New Member</h2>
            <p className="text-slate-300 text-xs">Fill in the details below</p>
          </div>
        </div>

        {/* X + Add Member */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddSubmit}
            disabled={loading}
            className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 flex items-center gap-1 shadow"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {loading ? "Adding..." : "Add Member"}
          </button>

          <button
            onClick={() => { setIsAddModalOpen(false); resetAddForm(); }}
            className="p-1 hover:bg-white/10 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleAddSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        <div className="grid grid-cols-2 gap-3">
          {/* First Name */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">First Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition ${errors.firstName ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              placeholder="John"
            />
            {errors.firstName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><X className="w-3 h-3"/> Required</p>}
          </div>

          {/* Last Name */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Last Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition ${errors.lastName ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              placeholder="Doe"
            />
            {errors.lastName && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><X className="w-3 h-3"/> Required</p>}
          </div>

          {/* Email */}
          <div className="col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Email <span className="text-red-500">*</span></label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition ${errors.email ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              placeholder="john@company.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><X className="w-3 h-3"/> Required</p>}
          </div>

          {/* Role */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Role <span className="text-red-500">*</span></label>
            <Select
              value={formData.role || ""}
              onChange={(e, value) => setFormData({ ...formData, role: value })}
              size="sm"
              placeholder="Select Role"
              className="w-full h-[34px]"
              slotProps={{ root: { className: `w-full ${errors.role ? "border-red-300 ring-1 ring-red-100" : ""}` } }}
            >
              {roles.map((r) => <Option key={r} value={r}>{r}</Option>)}
            </Select>
            {errors.role && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>

             {/* Phone Number */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition"
              placeholder="+91 9876543210"
            />
          </div>

          {/* Designation */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Designation</label>
            <input
              type="text"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition"
              placeholder="Software Engineer"
            />
          </div>

          {/* Date of Birth */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={formData.dateOfBirth ? dayjs(formData.dateOfBirth) : null}
                onChange={(newVal) =>
                  setFormData({ ...formData, dateOfBirth: newVal ? newVal.format("YYYY-MM-DD") : null })
                }
                slotProps={{ textField: { size: "small", className: "w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition" } }}
              />
            </LocalizationProvider>
          </div>

          {/* Joining Date */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Joining Date</label>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={formData.joiningDate ? dayjs(formData.joiningDate) : null}
                onChange={(newVal) =>
                  setFormData({ ...formData, joiningDate: newVal ? newVal.format("YYYY-MM-DD") : null })
                }
                slotProps={{ textField: { size: "small", className: "w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition" } }}
              />
            </LocalizationProvider>
          </div>

          {/* Age */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Age</label>
            <input
              type="number"
              value={formData.age || ""}
              onChange={(e) => setFormData({ ...formData, age: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition"
              placeholder="30"
            />
          </div>
        </div>
      </form>
    </div>
  </div>
)}



        {/* Delete Confirmation Modal */}
     {deleteId && (
  <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3">
    <div className="bg-white rounded-xl shadow-xl p-4 w-full max-w-xs animate-in fade-in zoom-in-95 duration-200">

      {/* Icon */}
      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
        <Trash2 className="w-5 h-5 text-red-600" />
      </div>

      {/* Text */}
      <h3 className="text-base font-semibold text-slate-900 text-center mb-1">
        Delete Team?
      </h3>
      <p className="text-xs text-slate-500 text-center mb-4 leading-relaxed">
        This action cannot be undone.
      </p>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => setDeleteId(null)}
          className="flex-1 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition"
        >
          Delete
        </button>
      </div>

    </div>
  </div>
)}


        {/* Member Details Modal */}
        {isDetailsModalOpen && selectedMember && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header with gradient */}
              <div className="relative px-8 py-8 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
                <button
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-xl transition"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-3xl font-bold shadow-xl">
                    {selectedMember?.profile ? (
                      <img
                        src={selectedMember.profile || "/placeholder.svg"}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        {selectedMember?.firstName?.charAt(0)?.toUpperCase()}
                        {selectedMember?.lastName?.charAt(0)?.toUpperCase()}
                      </>
                    )}
                  </div>
                  <div className="text-center sm:text-left">
                    <h1 className="text-2xl font-bold">
                      {selectedMember?.firstName} {selectedMember?.lastName}
                    </h1>
                    <p className="text-slate-300 mt-1">{selectedMember?.designation || "No designation"}</p>
                    <span
                      className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full text-sm font-semibold ${
                        selectedMember?.role === "LEAD"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" />
                      {selectedMember?.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-cyan-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Email</p>
                      <p className="font-semibold text-slate-900">{selectedMember.email}</p>
                    </div>
                  </div>

                  {selectedMember.phoneNumber && (
                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <Phone className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">Phone</p>
                        <p className="font-semibold text-slate-900">{selectedMember.phoneNumber}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-violet-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Member ID</p>
                      <p className="font-mono text-sm font-semibold text-slate-900">{selectedMember.id}</p>
                    </div>
                  </div>

                  {selectedMember.dateOfBirth && (
                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                        <Cake className="w-5 h-5 text-pink-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">Date of Birth</p>
                        <p className="font-semibold text-slate-900">
                          {new Date(selectedMember.dateOfBirth).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedMember.joiningDate && (
                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wide">Joining Date</p>
                        <p className="font-semibold text-slate-900">
                          {new Date(selectedMember.joiningDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide">Workspace</p>
                      <p className="font-semibold text-slate-900">Main Workspace</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              {/* <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="px-6 py-2.5 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-xl font-semibold hover:from-slate-700 hover:to-slate-800 transition"
                >
                  Close
                </button>
              </div> */}
            </div>
          </div>
        )}
      </div>

      <MemberEditModal
        member={selectedMember}
        isOpen={editModalOpen}
        onClose={(shouldRefresh) => {
          setEditModalOpen(false)
          setSelectedMember(null)
          if (shouldRefresh) fetchMembers()
        }}
      />
    </div>
  )
}

export default MemberAdd
