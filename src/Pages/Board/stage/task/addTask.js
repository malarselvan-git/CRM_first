import React, { useState, useEffect } from "react";
import { X, Upload, Trash2, AlertCircle, Save, ClipboardList, Plus } from "lucide-react";
import { getAllUsers } from "../../../../api/apicall"; // Assuming this gets project members/users

// MUI Components
import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  TextField,
} from "@mui/material";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

export const AddTask = ({ onClose, onAdd, stageId ,projectId,projectMembers = [],}) => {
  const [formData, setFormData] = useState({
    title: "",
    shortDescription: "",
    description: "",
    priority: "MEDIUM",
    stageId: stageId,
    assignedToId: "",
    startDateTime: null,
    endDateTime: null,
    files: [], // ← Array of File objects
  });

  const [members, setMembers] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const sortedMembers = [...projectMembers].sort((a, b) =>
    a.firstName.localeCompare(b.firstName)
  );

  // Fetch project members/users
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const data = await getAllUsers(); // ← Adjust if you have project-specific members endpoint
        setMembers(data.content || data || []);
      } catch (err) {
        console.error("Failed to load members:", err);
      }
    };
    fetchMembers();
  }, []);

  // File handling
  const handleFiles = (newFiles) => {
    const validFiles = Array.from(newFiles).filter((file) => {
      const isValidType = [
        "image/",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument",
        "text/plain",
      ].some((type) => file.type.startsWith(type) || file.type === type);

      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB

      return isValidType && isValidSize;
    });

    setFormData((prev) => ({
      ...prev,
      files: [...prev.files, ...validFiles],
    }));

    if (validFiles.length < newFiles.length) {
      alert("Some files were skipped (invalid type or >10MB)");
    }
  };

  const removeFile = (index) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
    }));
  };

  // Drag & Drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.shortDescription.trim())
      newErrors.shortDescription = "Short description is required";
    if (!formData.assignedToId) newErrors.assignedToId = "Please assign someone";

    if (formData.startDateTime && formData.endDateTime) {
      if (dayjs(formData.startDateTime).isAfter(formData.endDateTime)) {
        newErrors.endDateTime = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const taskPayload = {
        title: formData.title.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description?.trim() || "",
        priority: formData.priority,
        stageId: Number(stageId),
        projectId: Number(projectId),
        assignedToId: formData.assignedToId ? Number(formData.assignedToId) : null,
        startDateTime: formData.startDateTime?.toISOString() || null,
        endDateTime: formData.endDateTime?.toISOString() || null,
      };

      await onAdd(taskPayload);
      onClose();
    } catch (error) {
      console.error("Task creation failed:", error);
      setErrors({ submit: "Failed to create task" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
     <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl max-h-[80vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Create New Task</h2>
              <p className="text-slate-300 text-xs">Fill in the task details below</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 flex items-center gap-1 shadow text-sm"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {isSubmitting ? "Creating..." : "Create Task"}
            </button>

            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
          {/* Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition ${
                errors.title ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"
              } focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              placeholder="Enter task title"
            />
            {errors.title && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <X className="w-3 h-3" /> {errors.title}
              </p>
            )}
          </div>

          {/* Short Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Short Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              rows={2}
              className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition resize-none ${
                errors.shortDescription ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"
              } focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              placeholder="Brief summary of the task"
            />
            {errors.shortDescription && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <X className="w-3 h-3" /> {errors.shortDescription}
              </p>
            )}
          </div>

          {/* Full Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition resize-none"
              placeholder="Detailed description (optional)"
            />
          </div>

       {/* Priority & Assignee */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assign To <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.assignedToId}
                onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg bg-slate-50 focus:bg-white transition ${
                  errors.assignedToId ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"
                } focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100`}
              >
                <option value="">Select Member</option>
                {sortedMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.firstName} {member.lastName || ""}
                    {member.role === "LEAD" && " (Lead)"}
                    {member.role === "OWNER" && " (Owner)"}
                  </option>
                ))}
              </select>
              {errors.assignedToId && (
                <p className="text-red-500 text-xs mt-1">{errors.assignedToId}</p>
              )}
            </div>
          </div>
          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Date & Time</label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  value={formData.startDateTime}
                  onChange={(newValue) => setFormData({ ...formData, startDateTime: newValue })}
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      className: "bg-slate-50 rounded-lg",
                    },
                  }}
                />
              </LocalizationProvider>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Date & Time</label>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  value={formData.endDateTime}
                  onChange={(newValue) => setFormData({ ...formData, endDateTime: newValue })}
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      className: "bg-slate-50 rounded-lg",
                      error: !!errors.endDateTime,
                      helperText: errors.endDateTime,
                    },
                  }}
                />
              </LocalizationProvider>
            </div>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg flex items-center gap-2 text-red-700 text-sm">
              <AlertCircle size={16} />
              <span>{errors.submit}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};