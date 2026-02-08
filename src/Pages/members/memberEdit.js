"use client"

import { useState, useEffect } from "react"
import { X, Loader2, Save, Upload, User, Camera } from "lucide-react"
import { updateUser, uploadProfilePicture } from "../../api/apicall"
import { useToast } from "../../components/globaltoast"
import { DatePicker } from "@mui/x-date-pickers/DatePicker"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import dayjs from "dayjs"
import { Select, Option } from "@mui/joy"

const MemberEditModal = ({ member, isOpen, onClose }) => {
  const { showSuccess, showError } = useToast()
  const [loading, setLoading] = useState(false)
  const [uploadingPic, setUploadingPic] = useState(false)

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "",
    phoneNumber: "",
    designation: "",
    age: null,
    joiningDate: "",
    dateOfBirth: "",
    profilePictureUrl: "",
  })

  const [errors, setErrors] = useState({})
  const [profilePicFile, setProfilePicFile] = useState(null)
  const [profilePicPreview, setProfilePicPreview] = useState(null)

  const roles = ["LEAD", "MEMBER"]

  useEffect(() => {
    if (member && isOpen) {
      setFormData({
        firstName: member.firstName || "",
        lastName: member.lastName || "",
        email: member.email || "",
        role: member.role || "",
        phoneNumber: member.phoneNumber || "",
        designation: member.designation || "",
        age: member.age || null,
        joiningDate: member.joiningDate || "",
        dateOfBirth: member.dateOfBirth || "",
        profilePictureUrl: member.profile || "",
      })
      setProfilePicPreview(member.profile || null)
      setErrors({})
      setProfilePicFile(null)
    }
  }, [member, isOpen])

  const validate = () => {
    const err = {}
    if (!formData.firstName.trim()) err.firstName = "Required"
    if (!formData.lastName.trim()) err.lastName = "Required"
    if (!formData.email.trim()) err.email = "Required"
    if (!formData.role) err.role = "Required"
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const handlePicChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setProfilePicFile(file)
      const reader = new FileReader()
      reader.onload = () => setProfilePicPreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const uploadPic = async () => {
    if (!profilePicFile) return
    setUploadingPic(true)
    try {
      const res = await uploadProfilePicture(profilePicFile)
      setFormData((prev) => ({ ...prev, profilePictureUrl: res.profilePictureUrl }))
      setProfilePicPreview(res.profilePictureUrl)
      showSuccess("Profile picture updated!")
    } catch (err) {
      showError("Upload failed")
    } finally {
      setUploadingPic(false)
      setProfilePicFile(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    try {
      setLoading(true)
      await updateUser(member.id, formData)

      if (profilePicFile) await uploadPic()

      showSuccess("Member updated successfully!")
      onClose(true)
    } catch (err) {
      showError(err?.message || "Update failed")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="px-5 py-4 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-sm font-bold">
                {member?.firstName?.charAt(0)?.toUpperCase()}
                {member?.lastName?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-bold">Edit Member</h2>
                <p className="text-slate-300 text-xs">
                  {member?.firstName} {member?.lastName}
                </p>
              </div>
            </div>
           <div className="flex items-center gap-2">
 <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 px-4 py-2 text-sm bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 shadow-md shadow-cyan-500/20 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? "Saving..." : "Save Changes"}
          </button>

  <button
    onClick={() => onClose(false)}
    className="p-1.5 hover:bg-white/10 rounded-lg transition"
  >
    <X className="w-4 h-4" />
  </button>
</div>

          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-gradient-to-r from-slate-50 to-cyan-50 rounded-xl border border-slate-100">
              <div className="relative group shrink-0">
                {profilePicPreview ? (
                  <img
                    src={profilePicPreview || "/placeholder.svg"}
                    alt="Profile"
                    className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 border-2 border-white shadow-md flex items-center justify-center">
                    <User className="w-7 h-7 text-slate-400" />
                  </div>
                )}
                {uploadingPic && (
                  <div className="absolute inset-0 bg-slate-900/70 rounded-xl flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
                <label className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 rounded-xl flex items-center justify-center cursor-pointer transition-all opacity-0 group-hover:opacity-100">
                  <Camera className="w-5 h-5 text-white" />
                  <input type="file" accept="image/*" onChange={handlePicChange} className="hidden" />
                </label>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-slate-900 text-sm">Profile Photo</h3>
                <div className="flex items-center gap-2 mt-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    Choose
                    <input type="file" accept="image/*" onChange={handlePicChange} className="hidden" />
                  </label>
                  {profilePicFile && (
                    <button
                      type="button"
                      onClick={uploadPic}
                      disabled={uploadingPic}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 disabled:opacity-50 transition"
                    >
                      {uploadingPic ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      {uploadingPic ? "..." : "Upload"}
                    </button>
                  )}
                </div>
                {profilePicFile && <p className="text-xs text-slate-500 mt-1 truncate">{profilePicFile.name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* First Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${errors.firstName ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition`}
                  placeholder="John"
                />
                {errors.firstName && <p className="text-red-500 text-xs mt-1">Required</p>}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${errors.lastName ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition`}
                  placeholder="Doe"
                />
                {errors.lastName && <p className="text-red-500 text-xs mt-1">Required</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${errors.email ? "border-red-300 ring-1 ring-red-100" : "border-slate-200"} bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition`}
                  placeholder="john@company.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">Required</p>}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition"
                  placeholder="+91 9876543210"
                />
              </div>

              {/* Designation */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition"
                  placeholder="Software Engineer"
                />
              </div>

              {/* Role */}
          <div>
  <label className="block text-xs font-medium text-slate-700 mb-1">
    Role <span className="text-red-500">*</span>
  </label>
  <Select
    value={formData.role || ""}
    onChange={(e, value) => setFormData({ ...formData, role: value })}
    size="sm"
    placeholder="Select Role"
    className="w-full h-[38px]"
    slotProps={{
      root: {
        className: `w-full ${errors.role ? "border-red-300 ring-1 ring-red-100" : ""}`,
      },
    }}
  >
    {roles.map((r) => (
      <Option key={r} value={r}>
        {r}
      </Option>
    ))}
  </Select>
  {errors.role && <p className="text-red-500 text-xs mt-1">Required</p>}
</div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.dateOfBirth ? dayjs(formData.dateOfBirth) : null}
                    onChange={(newValue) =>
                      setFormData({ ...formData, dateOfBirth: newValue ? newValue.format("YYYY-MM-DD") : "" })
                    }
                    slotProps={{
                      textField: {
                        size: "small",
                        className: "w-full",
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>


              {/* Joining Date */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Joining Date</label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.joiningDate ? dayjs(formData.joiningDate) : null}
                    onChange={(newValue) =>
                      setFormData({ ...formData, joiningDate: newValue ? newValue.format("YYYY-MM-DD") : "" })
                    }
                    slotProps={{
                      textField: {
                        size: "small",
                        className: "w-full ",
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  value={formData.age || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, age: e.target.value ? Number.parseInt(e.target.value) : null })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-100 focus:border-cyan-500 transition"
                  placeholder="30"
                />
              </div>
            </div>
          </form>
        </div>

  
      </div>
    </div>
  )
}

export default MemberEditModal
