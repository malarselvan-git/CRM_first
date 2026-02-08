import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { registerUser } from "../../api/apicall"
import Input from "@mui/material/Input"
import Button from "@mui/material/Button"
import { HiCheck } from "react-icons/hi"
import { useToast } from "../../components/globaltoast"

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

const staggerChildren = {
  visible: { transition: { staggerChildren: 0.08 } },
}

const Register = () => {
  const navigate = useNavigate()
    const { showSuccess, showError } = useToast()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    designation: "",
  })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    try {
      await registerUser(form)
      showSuccess("Account created successfully!")
      navigate("/login")
    } catch (err) {
      showError({ text: err?.message ?? "Something went wrong" })
    } finally {
      setLoading(false)
    }
  }
  const benefits = [
    "Free 14-day trial, no credit card required",
    "Setup takes less than 5 minutes",
    "Cancel anytime, no questions asked",
    "24/7 dedicated customer support",
  ]


  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerChildren}
        className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)" }}
      >


        {/* Main Content */}
        <motion.div variants={staggerChildren} className="relative z-10 space-y-8">
          <motion.h1 variants={fadeInUp} className="text-4xl xl:text-5xl font-bold text-white leading-tight">
            Start Your Journey
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
              With CRM Pro
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-lg text-slate-400 max-w-md leading-relaxed">
            Join thousands of successful businesses already using our platform to grow and scale.
          </motion.p>

          {/* Benefits */}
          <motion.div variants={staggerChildren} className="space-y-4 pt-4">
            {benefits.map((text, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="flex items-center gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                  <HiCheck className="w-4 h-4 text-cyan-400" />
                </div>
                <span className="text-slate-300">{text}</span>
              </motion.div>
            ))}
          </motion.div>

        </motion.div>


      </motion.div>

      {/* Right Panel - Form */}
      <div className="flex flex-col justify-center items-center w-full lg:w-[55%] px-6 py-12 bg-slate-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-lg"
        >
        

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
              <p className="mt-2 text-slate-500">Get started with your free trial today</p>
            </div>

            {/* Message */}
            {msg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-6 p-4 rounded-xl text-sm font-medium ${msg.type === "error"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
              >
                <div className="flex items-center gap-2">
                  {msg.type === "success" ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  )}
                  {msg.text}
                </div>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">First Name</label>
                  <Input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="John"
                    required
                    className="w-full"
                    sx={{
                      "&:before": { borderBottom: "2px solid #e2e8f0" },
                      "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                      "&:after": { borderBottom: "2px solid #0891b2" },
                      padding: "8px 0",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name</label>
                  <Input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Doe"
                    required
                    className="w-full"
                    sx={{
                      "&:before": { borderBottom: "2px solid #e2e8f0" },
                      "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                      "&:after": { borderBottom: "2px solid #0891b2" },
                      padding: "8px 0",
                    }}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                <Input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  required
                  className="w-full"
                  sx={{
                    "&:before": { borderBottom: "2px solid #e2e8f0" },
                    "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                    "&:after": { borderBottom: "2px solid #0891b2" },
                    padding: "8px 0",
                  }}
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a strong password"
                    required
                    className="w-full"
                    sx={{
                      "&:before": { borderBottom: "2px solid #e2e8f0" },
                      "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                      "&:after": { borderBottom: "2px solid #0891b2" },
                      padding: "8px 0",
                      paddingRight: "40px",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Phone & Designation */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Phone <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <Input
                    type="text"
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    placeholder="+91 85434 56765"
                    className="w-full"
                    sx={{
                      "&:before": { borderBottom: "2px solid #e2e8f0" },
                      "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                      "&:after": { borderBottom: "2px solid #0891b2" },
                      padding: "8px 0",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Designation <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <Input
                    type="text"
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="Developer"
                    className="w-full"
                    sx={{
                      "&:before": { borderBottom: "2px solid #e2e8f0" },
                      "&:hover:not(.Mui-disabled):before": { borderBottom: "2px solid #94a3b8" },
                      "&:after": { borderBottom: "2px solid #0891b2" },
                      padding: "8px 0",
                    }}
                  />
                </div>
              </div>

              {/* Terms */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                  />
                  <span className="text-sm text-slate-600 leading-relaxed">
                    I agree to the{" "}
                    <a href="#" className="font-semibold text-cyan-600 hover:text-cyan-700">
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="#" className="font-semibold text-cyan-600 hover:text-cyan-700">
                      Privacy Policy
                    </a>
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                sx={{
                  background: "linear-gradient(135deg, #0891b2 0%, #0e7490 100%)",
                  color: "white",
                  padding: "12px 24px",
                  borderRadius: "12px",
                  fontWeight: 600,
                  fontSize: "15px",
                  textTransform: "none",
                  boxShadow: "0 4px 14px 0 rgba(8, 145, 178, 0.3)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #0e7490 0%, #155e75 100%)",
                    boxShadow: "0 6px 20px 0 rgba(8, 145, 178, 0.4)",
                  },
                  "&:disabled": {
                    background: "#94a3b8",
                    boxShadow: "none",
                  },
                }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-500">or sign up with</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="flex justify-center">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
               border-2 border-slate-200 bg-white
               hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-sm font-medium text-slate-700">
                  Google
                </span>
              </button>
            </div>

          </div>

          {/* Login Link */}
          <p className="mt-8 text-center text-slate-600">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="font-semibold text-cyan-600 hover:text-cyan-700 transition-colors"
            >
              Sign in here
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default Register;