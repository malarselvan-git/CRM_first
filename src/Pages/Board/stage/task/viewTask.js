import React, { useState, useEffect } from 'react';
import {
  X, Calendar, User, Trash2, Loader2,
  MessageSquare, Send, Paperclip, FileText, Download, History,
  CheckCircle2, Flag, Clock, Upload
} from 'lucide-react';
import {
  addComment,
  deleteComment,
  getCommentsByTask,
  getTaskAttachments,
  deleteTaskAttachment,
  uploadTaskAttachments,
  deleteTask,
  updateTaskTitle,
  updateShortDesc,
  updateDescription,
  updatePriority,
  updateTaskDates,
  updateAssignedTo,
} from "../../../../api/apicall";

import { Select, MenuItem, FormControl, TextField } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

export const TaskDetails = ({ task, onClose, onUpdate, projectMembers = [] }) => {
  const [currentTask, setCurrentTask] = useState({
    ...task,
    startDateTime: task?.startDateTime ? dayjs(task.startDateTime) : null,
    endDateTime: task?.endDateTime ? dayjs(task.endDateTime) : null,
  });

  const [editingField, setEditingField] = useState(null);
  const [tempValue, setTempValue] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [activeTab, setActiveTab] = useState('activity');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [errors, setErrors] = useState({});

  const activities = currentTask?.activities || [];
  const sortedActivities = [...activities].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  useEffect(() => {
    const fetchComments = async () => {
      if (!currentTask?.id) return;
      try {
        setLoading(true);
        const data = await getCommentsByTask(currentTask.id);
        setComments(data || []);
      } catch (err) {
        console.error("Failed to load comments:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchComments();
  }, [currentTask?.id]);

  useEffect(() => {
    const loadAttachments = async () => {
      if (!currentTask?.id) return;
      try {
        setLoadingAttachments(true);
        const data = await getTaskAttachments(currentTask.id);
        setAttachments(data || []);
      } catch (err) {
        console.error("Failed to load attachments:", err);
      } finally {
        setLoadingAttachments(false);
      }
    };
    loadAttachments();
  }, [currentTask?.id]);

  const startEdit = (field, initialValue) => {
    setEditingField(field);
    setTempValue(initialValue);
  };

  const cancelEdit = () => {
    setEditingField(null);
    setTempValue(null);
    setErrors({});
  };

  const saveEdit = async () => {
    if (!editingField) return;

    let apiPromise;
    let newValueForState = tempValue;

    try {
      switch (editingField) {
        case 'title':
          apiPromise = updateTaskTitle(currentTask.id, tempValue?.trim() || '');
          break;
        case 'shortDescription':
          apiPromise = updateShortDesc(currentTask.id, tempValue?.trim() || '');
          break;
        case 'description':
          apiPromise = updateDescription(currentTask.id, tempValue?.trim() || '');
          break;
        case 'priority':
          apiPromise = updatePriority(currentTask.id, tempValue);
          break;
        case 'startDateTime':
        case 'endDateTime': {
          const start = editingField === 'startDateTime' ? tempValue : currentTask.startDateTime;
          const end = editingField === 'endDateTime' ? tempValue : currentTask.endDateTime;
          const startIso = start ? dayjs(start).toISOString() : null;
          const endIso = end ? dayjs(end).toISOString() : null;
          apiPromise = updateTaskDates(currentTask.id, startIso, endIso);
          break;
        }
        case 'assignedToId': {
          const assigneeId = tempValue ? Number(tempValue) : null;
          apiPromise = updateAssignedTo(currentTask.id, assigneeId);
          break;
        }
        default:
          return;
      }

      setLoading(true);
      await apiPromise;

      setCurrentTask(prev => {
        const updated = { ...prev };
        if (editingField === 'startDateTime' || editingField === 'endDateTime') {
          updated.startDateTime = editingField === 'startDateTime' ? tempValue : prev.startDateTime;
          updated.endDateTime = editingField === 'endDateTime' ? tempValue : prev.endDateTime;
        } else if (editingField === 'assignedToId') {
          const member = projectMembers.find(m => m.id === Number(tempValue));
          updated.assignedTo = member ? { id: member.id, firstName: member.firstName, lastName: member.lastName || '' } : null;
          updated.assignedToId = tempValue ? Number(tempValue) : null;
        } else {
          updated[editingField] = newValueForState;
        }
        return updated;
      });

      cancelEdit();

      onUpdate?.(currentTask.id);

    } catch (err) {
      console.error(`Failed to update ${editingField}:`, err);
      setErrors({ submit: `Failed to update ${editingField}` });
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      setLoading(true);
      const createdComment = await addComment(currentTask.id, newComment.trim());
      setComments(prev => [createdComment, ...prev]);
      setNewComment('');
      setShowCommentModal(false);
    } catch (err) {
      console.error("Failed to add comment:", err);
      alert(err.message || "Failed to add comment");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert(err.message || "Failed to delete comment");
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    try {
      setLoadingAttachments(true);
      await uploadTaskAttachments(currentTask.id, files);
      const updated = await getTaskAttachments(currentTask.id);
      setAttachments(updated || []);
    } catch (err) {
      console.error("Failed to upload attachments:", err);
      alert("Failed to upload attachments");
    } finally {
      setLoadingAttachments(false);
    }
  };

  const removeExistingAttachment = async (attachmentId) => {
    if (!window.confirm("Are you sure you want to delete this attachment?")) return;
    try {
      setLoadingAttachments(true);
      await deleteTaskAttachment(currentTask.id, attachmentId);
      const updated = await getTaskAttachments(currentTask.id);
      setAttachments(updated || []);
    } catch (err) {
      console.error("Failed to delete attachment:", err);
      alert("Failed to delete attachment");
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this task permanently?")) return;
    
    setLoading(true);
    try {
      await deleteTask(currentTask.id);
      onClose();
    } catch (err) {
      console.error("Delete failed:", err);
      setErrors({ submit: "Failed to delete task" });
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Not set';
    const d = dayjs.isDayjs(date) ? date.toDate() : new Date(date);
    return d.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  const formatActivityTime = (date) => {
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const getPriorityStyles = (priority) => {
    switch (priority?.toUpperCase()) {
      case "HIGH": return "bg-red-100 text-red-700 border-red-200";
      case "MEDIUM": return "bg-amber-100 text-amber-700 border-amber-200";
      case "LOW": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'status_change': return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
      case 'assignment': return <User className="w-4 h-4 text-purple-500" />;
      case 'priority_change': return <Flag className="w-4 h-4 text-red-500" />;
      case 'comment': return <MessageSquare className="w-4 h-4 text-green-500" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-3">
        <div className="bg-white rounded-lg shadow-xl w-[90vw] h-[90vh] max-h-[90vh] overflow-hidden flex flex-col relative">

          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-start">
            <div className="flex-1">
              {editingField === 'title' ? (
                <div className="flex items-center gap-2">
                  <TextField
                    value={tempValue || ''}
                    onChange={(e) => setTempValue(e.target.value)}
                    autoFocus
                    size="small"
                    variant="outlined"
                    className="flex-1"
                  />
                  <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <h1
                  className="text-2xl font-bold text-slate-900 mb-1 cursor-pointer hover:bg-slate-100 p-1 rounded"
                  onClick={() => startEdit('title', currentTask.title)}
                >
                  {currentTask.title || 'Untitled Task'}
                </h1>
              )}
              <p className="text-sm text-slate-500">Task ID: {currentTask.id}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Delete task"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-hidden flex">

            {/* Left Column - Main Content */}
            <div className="flex-1 overflow-y-auto border-r border-slate-200 p-6 space-y-6">

              {/* Description + Summary */}
              <div className="flex flex-col md:flex-row gap-6">
                {/* Description */}
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wide">Description</h3>
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 min-h-[140px]">
                    {editingField === 'description' ? (
                      <TextField
                        multiline
                        rows={5}
                        value={tempValue || ''}
                        onChange={(e) => setTempValue(e.target.value)}
                        fullWidth
                        variant="outlined"
                        size="small"
                        autoFocus
                      />
                    ) : (
                      <p
                        className="text-slate-800 whitespace-pre-wrap text-sm leading-relaxed cursor-pointer hover:bg-slate-200 p-2 rounded min-h-[100px]"
                        onClick={() => startEdit('description', currentTask.description || '')}
                      >
                        {currentTask.description || "No detailed description provided."}
                      </p>
                    )}
                  </div>
                  {editingField === 'description' && (
                    <div className="flex justify-end gap-2 mt-2">
                      <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Short Description / Summary */}
                <div className="md:w-80 lg:w-96 flex-shrink-0">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wide">Summary</h3>
                  <div className="bg-indigo-50/40 rounded-lg p-4 border border-indigo-100">
                    {editingField === 'shortDescription' ? (
                      <TextField
                        multiline
                        rows={3}
                        value={tempValue || ''}
                        onChange={(e) => setTempValue(e.target.value)}
                        fullWidth
                        size="small"
                        autoFocus
                      />
                    ) : (
                      <p
                        className="text-sm text-slate-700 leading-relaxed cursor-pointer hover:bg-indigo-100 p-2 rounded"
                        onClick={() => startEdit('shortDescription', currentTask.shortDescription || '')}
                      >
                        {currentTask.shortDescription || "No summary provided."}
                      </p>
                    )}
                  </div>
                  {editingField === 'shortDescription' && (
                    <div className="flex justify-end gap-2 mt-2">
                      <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div>
                <div className="flex gap-4 border-b border-slate-200 mb-4">
                  <button
                    onClick={() => setActiveTab('activity')}
                    className={`px-1 py-2 text-sm font-medium border-b-2 transition ${activeTab === 'activity' ? 'text-blue-600 border-blue-600' : 'text-slate-600 border-transparent hover:text-slate-900'}`}
                  >
                    <History className="w-4 h-4 inline mr-1.5" />
                    Activity
                  </button>
                  <button
                    onClick={() => setActiveTab('comments')}
                    className={`px-1 py-2 text-sm font-medium border-b-2 transition ${activeTab === 'comments' ? 'text-blue-600 border-blue-600' : 'text-slate-600 border-transparent hover:text-slate-900'}`}
                  >
                    <MessageSquare className="w-4 h-4 inline mr-1.5" />
                    Comments ({comments.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('attachments')}
                    className={`px-1 py-2 text-sm font-medium border-b-2 transition ${activeTab === 'attachments' ? 'text-blue-600 border-blue-600' : 'text-slate-600 border-transparent hover:text-slate-900'}`}
                  >
                    <Paperclip className="w-4 h-4 inline mr-1.5" />
                    Attachments ({attachments.length})
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === 'activity' && (
                  <div className="space-y-5">
                    <div className="mt-2 pt-4 border-t border-slate-200">
                      <h4 className="text-sm font-semibold text-slate-700 mb-4">All Activity</h4>
                      {sortedActivities.length === 0 ? (
                        <div className="text-center py-10 bg-slate-50 rounded-lg border border-slate-200">
                          <History className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                          <p className="text-slate-500 text-sm">No activity yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {sortedActivities.map((activity) => (
                            <div key={activity.id} className="flex gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {getActivityIcon(activity.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-slate-900">
                                  <span className="font-medium">
                                    {activity.createdBy?.firstName || "Someone"}
                                  </span>{" "}
                                  {activity.content}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {formatActivityTime(activity.createdAt)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div className="space-y-4">
                    <button
                      onClick={() => setShowCommentModal(true)}
                      className="w-full px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition"
                    >
                      <MessageSquare className="w-4 h-4 inline mr-2" />
                      Add Comment
                    </button>

                    {loading && activeTab === 'comments' ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                      </div>
                    ) : comments.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-lg border border-slate-200">
                        <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-slate-500 text-sm">No comments yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {comments.map((comment) => (
                          <div
                            key={comment.id || comment._id}
                            className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 group hover:border-slate-300 transition"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-r from-slate-500 to-slate-600 flex items-center justify-center text-xs text-white font-medium">
                                  {(comment.createdBy?.firstName || 'U')[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-slate-900">
                                    {comment.createdBy?.firstName || 'User'}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {formatActivityTime(comment.commentedAt || comment.createdAt)}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDeleteComment(comment.id || comment._id)}
                                className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-slate-800 text-sm whitespace-pre-wrap leading-relaxed">
                              {comment.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'attachments' && (
                  <div>
                    <label
                      htmlFor="attach-files"
                      className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition mb-4"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Add Files
                    </label>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      id="attach-files"
                      accept="image/*,.pdf,.doc,.docx,.txt"
                    />

                    {loadingAttachments ? (
                      <div className="flex items-center justify-center py-10">
                        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                      </div>
                    ) : attachments.length === 0 ? (
                      <div className="text-center py-10 border-2 border-dashed border-slate-300 rounded-lg">
                        <Paperclip className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-slate-500 text-sm">No attachments yet</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {attachments.map((att) => (
                          <div
                            key={att.id}
                            className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all group"
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="w-9 h-9 rounded-md bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center flex-shrink-0">
                                <FileText className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-800 truncate" title={att.name}>
                                  {att.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {(att.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <a
                              href={att.url}
                              download={att.name}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 ml-2 p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </a>
                            <button
                              onClick={() => removeExistingAttachment(att.id)}
                              className="flex-shrink-0 ml-2 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="w-72 bg-slate-50 border-l border-slate-200 overflow-y-auto p-5 space-y-5 text-sm">
              {/* Priority */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">Priority</label>
                {editingField === 'priority' ? (
                  <FormControl fullWidth size="small">
                    <Select
                      value={tempValue || ''}
                      onChange={(e) => setTempValue(e.target.value)}
                      autoFocus
                    >
                      <MenuItem value="LOW">Low</MenuItem>
                      <MenuItem value="MEDIUM">Medium</MenuItem>
                      <MenuItem value="HIGH">High</MenuItem>
                    </Select>
                  </FormControl>
                ) : (
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer hover:opacity-80 ${getPriorityStyles(currentTask.priority)}`}
                    onClick={() => startEdit('priority', currentTask.priority || 'MEDIUM')}
                  >
                    {currentTask.priority || "Not set"}
                  </span>
                )}
                {editingField === 'priority' && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Assignee */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">Assigned To</label>
                {editingField === 'assignedToId' ? (
                  <FormControl fullWidth size="small">
                    <Select
                      value={tempValue || ''}
                      onChange={(e) => setTempValue(e.target.value)}
                      autoFocus
                    >
                      <MenuItem value="">Unassigned</MenuItem>
                      {projectMembers.map((member) => (
                        <MenuItem key={member.id} value={member.id}>
                          {member.firstName} {member.lastName || ""}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                ) : (
                  <div
                    className="flex items-center gap-2.5 bg-white rounded-lg p-2.5 border border-slate-200 cursor-pointer hover:bg-slate-100"
                    onClick={() => startEdit('assignedToId', currentTask.assignedToId || '')}
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-r from-slate-400 to-slate-500 flex items-center justify-center text-white text-xs font-medium">
                      {currentTask.assignedTo?.firstName?.[0] || "?"}
                    </div>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {currentTask.assignedTo
                        ? `${currentTask.assignedTo.firstName} ${currentTask.assignedTo.lastName || ""}`
                        : "Unassigned"}
                    </p>
                  </div>
                )}
                {editingField === 'assignedToId' && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Start Date */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">Start Date</label>
                {editingField === 'startDateTime' ? (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateTimePicker
                      value={tempValue}
                      onChange={setTempValue}
                      slotProps={{
                        textField: { size: "small", fullWidth: true },
                      }}
                    />
                  </LocalizationProvider>
                ) : (
                  <div
                    className="bg-white rounded-lg p-2.5 border border-slate-200 flex items-center gap-2 cursor-pointer hover:bg-slate-100"
                    onClick={() => startEdit('startDateTime', currentTask.startDateTime)}
                  >
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-700">{formatDate(currentTask.startDateTime)}</span>
                  </div>
                )}
                {editingField === 'startDateTime' && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* End Date */}
              <div>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide block mb-1.5">End Date</label>
                {editingField === 'endDateTime' ? (
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateTimePicker
                      value={tempValue}
                      onChange={setTempValue}
                      slotProps={{
                        textField: { size: "small", fullWidth: true },
                      }}
                    />
                  </LocalizationProvider>
                ) : (
                  <div
                    className="bg-white rounded-lg p-2.5 border border-slate-200 flex items-center gap-2 cursor-pointer hover:bg-slate-100"
                    onClick={() => startEdit('endDateTime', currentTask.endDateTime)}
                  >
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-sm text-slate-700">{formatDate(currentTask.endDateTime)}</span>
                  </div>
                )}
                {editingField === 'endDateTime' && (
                  <div className="flex justify-end gap-2 mt-2">
                    <button onClick={saveEdit} disabled={loading} className="text-green-600 hover:text-green-800">
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {errors.submit && (
                <div className="text-red-600 text-xs mt-2">
                  {errors.submit}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Comment Modal */}
      {showCommentModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                Add Comment
              </h3>
              <button onClick={() => setShowCommentModal(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write your comment here..."
                className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                autoFocus
              />
              <div className="mt-4 flex justify-end gap-3">
                <button
                  onClick={() => setShowCommentModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || loading}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Delete Task?</h3>
                <p className="text-slate-600 mt-1">
                  Are you sure you want to delete <strong>"{currentTask?.title}"</strong>?
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-500 mb-6">
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={loading}
                className="px-5 py-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 font-medium transition shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Delete Task
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};