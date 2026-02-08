import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  Loader2,
  X,
  Shield,
  Search,
  Filter,
} from "lucide-react";
import {
  createTeam,
  deleteTeam,
  getAllTeams,
  getAllUsers,
  getTeamById,
  updateTeam,
} from "../../api/apicall";
import { Select, Option } from "@mui/joy";

const Team = () => {
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewTeam, setViewTeam] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    teamLeadId: "",
    memberIds: [],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const data = await getAllTeams();
      setTeams(data.content || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (users.length > 0) return;
    try {
      setFetchingUsers(true);
      const data = await getAllUsers();
      setUsers(data.content || []);
      console.log("Userdataaaaaaaa", data.content || []);
    } catch (error) {
      console.error(error);
    } finally {
      setFetchingUsers(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      teamLeadId: "",
      memberIds: [],
    });
    setErrors({});
    setIsEditMode(false);
    setEditingTeam(null);
  };

  const openModal = async (team = null) => {
    if (!team) {
      await fetchUsers();
    }

    if (team) {
      setIsEditMode(true);
      setEditingTeam(team);
      setFormData({
        name: team.name || "",
        description: team.description || "",
        teamLeadId: team.teamLead?.id || "",
        memberIds: team.members?.map((m) => m.id) || [],
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
    await fetchUsers();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Team name is required";
    else if (formData.name.length < 3)
      newErrors.name = "Name must be at least 3 characters";

    if (!formData.teamLeadId)
      newErrors.teamLeadId = "Please select a team lead";
    if (formData.memberIds.length === 0)
      newErrors.memberIds = "At least one member is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      if (isEditMode) {
        await updateTeam(editingTeam.id, formData);
      } else {
        await createTeam(formData);
      }
      fetchTeams();
      closeModal();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openViewTeam = async (teamId) => {
    try {
      setViewLoading(true);
      const data = await getTeamById(teamId);
      setViewTeam(data);
      setViewModalOpen(true);
    } catch (error) {
      console.error("View Team Error:", error);
    } finally {
      setViewLoading(false);
    }
  };

  const handleDelete = async (teamId) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;

    try {
      setLoading(true);
      await deleteTeam(teamId);
      fetchTeams();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberToggle = (userId) => {
    setFormData((prev) => ({
      ...prev,
      memberIds: prev.memberIds.includes(userId)
        ? prev.memberIds.filter((id) => id !== userId)
        : [...prev.memberIds, userId],
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="fixed left-0 top-0 w-1 h-full bg-gradient-to-b from-cyan-500 via-blue-600 to-indigo-700" />

      <div className="max-w-9xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-slate-900">Teams</h1>
              </div>
              <p className="text-slate-500 ml-13">
                Manage your organization teams and members
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search teams..."
                  className="pl-10 pr-4 py-2.5 w-64 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm"
                />
              </div>

              <button className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition">
                <Filter className="w-4 h-4 text-slate-600" />
              </button>

              <button
                onClick={() => openModal()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/25"
              >
                <Plus className="w-4 h-4" />
                New Team
              </button>
            </div>
          </div>
        </div>

        {loading && !isModalOpen && (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mb-4 animate-pulse">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
            <p className="text-slate-500">Loading teams...</p>
          </div>
        )}

        {!loading && teams.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-2xl border border-slate-100">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <Users className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              No teams yet
            </h3>
            <p className="text-slate-500 mb-6">
              Get started by creating your first team
            </p>
            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              Create First Team
            </button>
          </div>
        )}

        {!loading && teams.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {teams.map((team) => (
              <div
                key={team.id}
                onClick={() => openViewTeam(team.id)}
                className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 cursor-pointer hover:border-cyan-200 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600 transform -translate-y-full group-hover:translate-y-0 transition-transform" />

                <div
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all flex gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openModal(team)}
                    className="p-2 bg-cyan-50 hover:bg-cyan-100 rounded-lg transition"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-cyan-600" />
                  </button>
                  <button
                    onClick={() => setDeleteId(team.id)}
                    className="p-2 bg-red-50 hover:bg-red-100 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-lg font-bold text-white shadow-lg">
                    {team.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {team.name}
                    </h3>
                    <p className="text-sm text-slate-500 truncate">
                      {team.members?.length || 0} members
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-sm">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-600 truncate">
                      {team.teamLead?.firstName} {team.teamLead?.lastName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                      {team.members?.length || 0} Members
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 sm:p-6">
            {/* Increased modal width + better padding on small screens */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Header - unchanged or minor tweaks */}
              <div className="px-5 py-4 bg-gradient-to-r from-slate-800 to-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">
                      {isEditMode ? "Edit Team" : "Create Team"}
                    </h2>
                    <p className="text-sm text-slate-300">
                      Manage team details and members
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSubmit}
                    disabled={loading || fetchingUsers}
                    className="px-5 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-60 flex items-center gap-2 shadow-md"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {isEditMode ? "Update Team" : "Create Team"}
                  </button>

                  <button
                    onClick={closeModal}
                    className="p-2 hover:bg-white/10 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-sm">
                {fetchingUsers && !isEditMode ? (
                  <div className="flex justify-center items-center py-12 text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mr-3" />
                    Loading users...
                  </div>
                ) : (
                  <form className="space-y-5">
                    {/* Team Name */}
                    <div>
                      <label className="block font-medium text-slate-700 mb-1.5">
                        Team Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className={`w-full px-4 py-2.5 rounded-lg border bg-white ${errors.name ? "border-red-400 ring-1 ring-red-100" : "border-slate-200"} focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100/60 transition`}
                        placeholder="e.g. Frontend Squad"
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600 mt-1.5">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block font-medium text-slate-700 mb-1.5">
                        Description
                      </label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100/60 resize-none"
                        placeholder="Team purpose, responsibilities, etc."
                      />
                    </div>

                    {/*Team Lead */}
                    <div className="relative">
                      <label className="block font-medium text-slate-700 mb-2">
                        Team Lead <span className="text-red-500">*</span>
                      </label>

                      {/* Trigger */}
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            leadDropdownOpen: !p.leadDropdownOpen,
                          }))
                        }
                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg border bg-white
      ${errors.teamLeadId ? "border-red-400 ring-1 ring-red-100" : "border-slate-200"}
      focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100/60`}
                      >
                        <span className="text-sm text-slate-700 truncate">
                          {formData.teamLeadId
                            ? users.find((u) => u.id === formData.teamLeadId)
                                ?.firstName +
                              " " +
                              users.find((u) => u.id === formData.teamLeadId)
                                ?.lastName
                            : "Select team lead"}
                        </span>
                        <span className="text-slate-400">▾</span>
                      </button>

                      {/* Dropdown */}
                      {formData.leadDropdownOpen && (
                        <div className="absolute z-20 mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
                          {/* Search */}
                          <div className="p-3 border-b border-slate-100 relative">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                              type="text"
                              value={formData.teamLeadSearch || ""}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  teamLeadSearch: e.target.value,
                                })
                              }
                              placeholder="Search lead..."
                              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100/60"
                            />
                          </div>

                          {/* Lead list */}
                          <div className="max-h-56 overflow-y-auto p-3 space-y-2">
                            {users
                              .filter((u) => u.role === "LEAD")
                              .filter((u) =>
                                `${u.firstName} ${u.lastName}`
                                  .toLowerCase()
                                  .includes(
                                    (
                                      formData.teamLeadSearch || ""
                                    ).toLowerCase(),
                                  ),
                              )
                              .map((lead) => {
                                const selected =
                                  formData.teamLeadId === lead.id;

                                return (
                                  <div
                                    key={lead.id}
                                    onClick={() =>
                                      setFormData({
                                        ...formData,
                                        teamLeadId: lead.id,
                                        leadDropdownOpen: false,
                                      })
                                    }
                                    className={`cursor-pointer p-3 rounded-lg border transition-all
                  ${
                    selected
                      ? "bg-cyan-50 border-cyan-400 ring-1 ring-cyan-200"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-white text-sm font-semibold">
                                        {lead.profile ? (
                                          <img
                                            src={lead.profile}
                                            alt=""
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <span className="text-white text-sm font-semibold">
                                            {lead.firstName?.[0]}
                                            {lead.lastName?.[0]}
                                          </span>
                                        )}
                                      </div>

                                      <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-800 truncate">
                                          {lead.firstName} {lead.lastName}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                          Team Lead
                                        </p>
                                      </div>

                                      {selected && (
                                        <span className="ml-auto text-cyan-600 font-bold">
                                          ✓
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                            {users.filter((u) => u.role === "LEAD").length ===
                              0 && (
                              <p className="text-center text-sm text-slate-400 py-4">
                                No team leads found
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {errors.teamLeadId && (
                        <p className="text-xs text-red-600 mt-2">
                          {errors.teamLeadId}
                        </p>
                      )}
                    </div>

                    {/* ─────────────────────────────────────────────── */}
                    {/* Team Members – with search bar */}
                    {/* ─────────────────────────────────────────────── */}
                    <div>
                      <label className="block font-medium text-slate-700 mb-2">
                        Team Members <span className="text-red-500">*</span>
                      </label>

                      {/* Search input for members */}
                      <div className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          value={formData.memberSearch || ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              memberSearch: e.target.value,
                            }))
                          }
                          placeholder="Search members by name..."
                          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100/60"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-2">
                        {users
                          .filter((u) => u.role !== "LEAD")
                          .filter((u) =>
                            `${u.firstName} ${u.lastName}`
                              .toLowerCase()
                              .includes(
                                (formData.memberSearch || "").toLowerCase(),
                              ),
                          )
                          .map((user) => {
                            const selected = formData.memberIds.includes(
                              user.id,
                            );

                            return (
                              <div
                                key={user.id}
                                onClick={() => handleMemberToggle(user.id)}
                                className={`relative cursor-pointer p-3 rounded-xl border transition-all
                          ${
                            selected
                              ? "bg-cyan-50 border-cyan-400 shadow-sm ring-1 ring-cyan-200"
                              : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                          }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-lg overflow-hidden bg-gradient-to-br from-slate-600 to-slate-800 flex-shrink-0 flex items-center justify-center">
                                    {user.profile ? (
                                      <img
                                        src={user.profile}
                                        alt=""
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-white text-sm font-semibold">
                                        {user.firstName?.[0]}
                                        {user.lastName?.[0]}
                                      </span>
                                    )}
                                  </div>

                                  <div className="min-w-0">
                                    <p className="font-medium text-slate-800 truncate text-sm">
                                      {user.firstName} {user.lastName}
                                    </p>
                                    <p className="text-xs text-slate-500 truncate">
                                      {user.role || "Member"}
                                    </p>
                                  </div>
                                </div>

                                {selected && (
                                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyan-600 text-white flex items-center justify-center text-xs font-bold shadow">
                                    ✓
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>

                      {errors.memberIds && (
                        <p className="text-xs text-red-600 mt-2">
                          {errors.memberIds}
                        </p>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

    {viewModalOpen && (
  <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-3">
    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">

      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Team Details</h2>
              <p className="text-xs text-slate-300">View team information</p>
            </div>
          </div>
          <button
            onClick={() => setViewModalOpen(false)}
            className="p-1.5 hover:bg-white/10 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 text-sm">
        {viewLoading ? (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mb-2" />
            Loading team details...
          </div>
        ) : (
          viewTeam && (
            <div className="space-y-5">

              {/* Team Info */}
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 text-white flex items-center justify-center font-bold text-xl shrink-0">
                  {viewTeam.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {viewTeam.name}
                  </h3>
                  {viewTeam.description && (
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {viewTeam.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">
                    Created:{" "}
                    {new Date(viewTeam.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Team Lead */}
              <div className="pt-3 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Team Lead
                </h4>
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-gradient-to-br from-amber-500 to-orange-600 relative shrink-0">
                    {viewTeam.teamLead?.profile ? (
                      <img
                        src={viewTeam.teamLead.profile}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-white text-sm font-semibold">
                        {viewTeam.teamLead?.firstName?.[0]}
                        {viewTeam.teamLead?.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {viewTeam.teamLead?.firstName}{" "}
                      {viewTeam.teamLead?.lastName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {viewTeam.teamLead?.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Associated Projects */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Associated Projects ({viewTeam.projects?.length || 0})
                </h4>

                {viewTeam.projects?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
                    {viewTeam.projects.map((project) => (
                      <div
                        key={project.id}
                        className="flex items-center gap-3 p-3 bg-indigo-50/60 border border-indigo-100 rounded-lg hover:bg-indigo-100/60 transition"
                      >
                        <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-medium text-sm shrink-0">
                          {project.ticketCode ||
                            project.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 text-sm truncate">
                            {project.name}
                          </p>
                          <p className="text-xs text-slate-600 truncate">
                            {project.description || "No description"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 rounded-lg text-center text-slate-500 text-sm">
                    This team is not assigned to any projects yet
                  </div>
                )}
              </div>

              {/* Members */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Members ({viewTeam.members?.length || 0})
                </h4>

                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {viewTeam.members?.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg hover:bg-slate-100 transition"
                    >
                      <div className="w-8 h-8 rounded-lg overflow-hidden bg-gradient-to-br from-slate-600 to-slate-800 flex items-center justify-center shrink-0">
                        {m.profile ? (
                          <img
                            src={m.profile}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-xs font-semibold">
                            {m.firstName?.[0]}
                            {m.lastName?.[0]}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 text-sm truncate">
                          {m.firstName} {m.lastName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {m.email}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )
        )}
      </div>
    </div>
  </div>
)}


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
      </div>
    </div>
  );
};

export default Team;
