import React, { useState, useEffect } from "react";
import { X, Trash2, Save, AlertCircle, Upload, Paperclip, FileText } from "lucide-react";

// MUI Components
import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  TextField,
  Button,
  Alert,
} from "@mui/material";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { deleteTaskAttachment, getTaskAttachments, uploadTaskAttachments } from "../../../../api/apicall";

export const EditTask = ({
  task,
  onClose,
  onUpdate,
  onDelete,
  projectMembers = [],
  onAfterSaveOrClose
}) => {
  const [formData, setFormData] = useState({
    title: task?.title || "",
    shortDescription: task?.shortDescription || "",
    description: task?.description || "",
    priority: task?.priority || "MEDIUM",
    assignedToId: task?.assignedTo?.id || "",
    startDateTime: task?.startDateTime ? dayjs(task.startDateTime) : null,
    endDateTime: task?.endDateTime ? dayjs(task.endDateTime) : null,
  });
  const [attachments, setAttachments] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const loadAttachments = async () => {
      if (!task?.id) return;
      try {
        setLoadingAttachments(true);
        const data = await getTaskAttachments(task.id);
        setAttachments(data || []);
      } catch (err) {
        console.error("Failed to load attachments:", err);
      } finally {
        setLoadingAttachments(false);
      }
    };
    loadAttachments();
  }, [task?.id]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setNewFiles((prev) => [...prev, ...files]);
  };

  const removeNewFile = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingAttachment = async (attachmentId) => {
    if (!window.confirm("Are you sure you want to delete this attachment?")) return;

    try {
      await deleteTaskAttachment(task.id, attachmentId);
      setAttachments((prev) => prev.filter((att) => att.id !== attachmentId));
    } catch (err) {
      alert("Failed to delete attachment");
      console.error(err);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title?.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.shortDescription?.trim()) {
      newErrors.shortDescription = "Short description is required";
    }

    if (formData.startDateTime && formData.endDateTime) {
      if (dayjs(formData.startDateTime).isAfter(dayjs(formData.endDateTime))) {
        newErrors.endDateTime = "End date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const updatedData = {
        title: formData.title.trim(),
        shortDescription: formData.shortDescription.trim(),
        description: formData.description?.trim() || "",
        priority: formData.priority,
        assignedToId: formData.assignedToId ? Number(formData.assignedToId) : null,
        startDateTime: formData.startDateTime
          ? formData.startDateTime.toISOString()
          : null,
        endDateTime: formData.endDateTime
          ? formData.endDateTime.toISOString()
          : null,
      };

      await onUpdate(task.id, updatedData, task);
      if (newFiles.length > 0) {
        await uploadTaskAttachments(task.id, newFiles);
        const updated = await getTaskAttachments(task.id);
        setAttachments(updated || []);
        setNewFiles([]);
      }
      
      if (onAfterSaveOrClose) {
        onAfterSaveOrClose();
      } else {
        onClose();
      }
    } catch (err) {
      console.error("Update failed:", err);
      setErrors({ submit: "Failed to update task. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(task.id);
      onClose();
    } catch (err) {
      console.error("Delete failed:", err);
      setErrors({ submit: "Failed to delete task" });
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3">
      <div className="bg-white rounded-lg shadow-xl w-[90vw] h-[90vh] max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 relative">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-start">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Edit Task</h1>
            <p className="text-sm text-slate-500">Task ID: {task.id}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              title="Delete task"
            >
              <Trash2 className="w-5 h-5" />
            </button>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 text-sm transition"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              onClick={() => {
                if (onAfterSaveOrClose) {
                  onAfterSaveOrClose();
                } else {
                  onClose();
                }
              }}
              className="p-1 hover:bg-slate-100 rounded-lg transition"
              title="Close without saving"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Form - Two Column Layout */}
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="flex-1 overflow-hidden flex">
          {/* Left Column - Form Fields */}
          <div className="flex-1 overflow-y-auto border-r border-slate-200 p-6 space-y-6">
            {/* Title */}
            <TextField
              label="Task Title"
              required
              fullWidth
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              error={!!errors.title}
              helperText={errors.title}
              placeholder="Enter task title"
              variant="outlined"
              size="small"
            />

            {/* Short Description */}
            <TextField
              label="Summary"
              required
              fullWidth
              multiline
              rows={2}
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              error={!!errors.shortDescription}
              helperText={errors.shortDescription}
              placeholder="Brief summary of the task"
              variant="outlined"
              inputProps={{ maxLength: 250 }}
              size="small"
            />

            {/* Full Description */}
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description (optional)"
              variant="outlined"
              size="small"
            />

            {/* Attachments Section */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <label className="block font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                Attachments
              </label>

              {/* Upload new files */}
              <div className="mb-4">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  id="edit-task-files"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />
                <label
                  htmlFor="edit-task-files"
                  className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition-all"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Add Files
                </label>
              </div>

              {/* New files preview */}
              {newFiles.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">New Files to Upload</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {newFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-amber-50 border border-amber-200 p-3 rounded-lg group hover:border-amber-300 transition-all">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <Upload className="w-4 h-4 text-amber-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate" title={file.name}>{file.name}</p>
                            <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeNewFile(idx)} 
                          className="flex-shrink-0 ml-2 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          type="button"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Existing attachments */}
              {loadingAttachments ? (
                <div className="text-center py-8">
                  <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto"></div>
                  <p className="text-slate-500 text-sm mt-2">Loading attachments...</p>
                </div>
              ) : attachments.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wide">Existing Attachments</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {attachments.map((att) => (
                      <div key={att.id} className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-lg group hover:border-blue-300 hover:shadow-sm transition-all">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center flex-shrink-0">
                            <FileText className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate" title={att.name}>{att.name}</p>
                            <p className="text-xs text-slate-500">{(att.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeExistingAttachment(att.id)}
                          className="flex-shrink-0 ml-2 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          type="button"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-slate-300 rounded-lg">
                  <Paperclip className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="text-slate-500 text-sm">No existing attachments</p>
                </div>
              )}
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <Alert severity="error" icon={<AlertCircle size={20} />}>
                {errors.submit}
              </Alert>
            )}
          </div>

          {/* Right Sidebar - Metadata Fields */}
          <div className="w-80 bg-slate-50 border-l border-slate-200 overflow-y-auto p-6 space-y-6">
            {/* Priority */}
            <FormControl fullWidth size="small">
              <InputLabel id="priority-label">Priority</InputLabel>
              <Select
                labelId="priority-label"
                value={formData.priority}
                label="Priority"
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              >
                <MenuItem value="LOW">Low</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HIGH">High</MenuItem>
              </Select>
            </FormControl>

            {/* Assignee */}
            <FormControl fullWidth size="small">
              <InputLabel id="assignee-label">Assign To</InputLabel>
              <Select
                labelId="assignee-label"
                value={formData.assignedToId}
                label="Assign To"
                onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
              >
                {projectMembers.map((member) => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.firstName} {member.lastName || ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Start Date */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Start Date & Time"
                value={formData.startDateTime}
                onChange={(newValue) => setFormData({ ...formData, startDateTime: newValue })}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>

            {/* End Date */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="End Date & Time"
                value={formData.endDateTime}
                onChange={(newValue) => setFormData({ ...formData, endDateTime: newValue })}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    error: !!errors.endDateTime,
                    helperText: errors.endDateTime,
                  },
                }}
              />
            </LocalizationProvider>
          </div>
        </form>

        {/* Delete Confirmation Overlay */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
            <div className="bg-white rounded-xl p-5 w-full max-w-sm mx-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Delete Task?</h3>
              </div>
              <p className="text-slate-600 text-sm mb-5">
                Are you sure you want to delete <strong>"{task?.title}"</strong>?
                <br />
                This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={loading}
                  className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 text-sm font-medium"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                  {loading ? "Deleting..." : "Delete Task"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};