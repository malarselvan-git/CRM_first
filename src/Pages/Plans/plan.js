// src/pages/Plan.jsx
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAllPlans, getLoggedUser, purchaseWorkspacePlan } from "../../api/apicall";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/globaltoast";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.15 } }
};

export default function PlanPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showSuccess, showError } = useToast()

  const userData = JSON.parse(localStorage.getItem("userData") || "{}");
  const userPlanId = userData?.planId;
  const navigate = useNavigate();

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await getAllPlans();
        setPlans(data);
      } catch (err) {
        console.error("Plan fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };
    loadPlans();
  }, []);

  const handleSubscribe = async (planId) => {
    try {
      const response = await purchaseWorkspacePlan({ planId });


     const userResponse = await  getLoggedUser();

     if(userResponse){


      showSuccess("Plan subscribed successfully! Creating your workspace...");

      let newWorkspaceId = response?.workspaceId || response?.data?.workspaceId || response?.workspace?.id || response?.id;

      if (!newWorkspaceId) {
        alert("Plan activated! Refreshing your account...");
        window.location.reload();
        return;
      }

      const updatedUserData = {
        ...userData,
        id: userResponse.id,
        firstName: userResponse.firstName,
        lastName: userResponse.lastName,
        email: userResponse.email,
        phoneNumber: userResponse.phoneNumber,
        profile: userResponse.profile,
        designation: userResponse.designation,
        role: userResponse.role,
        planId,
        workspaceId: newWorkspaceId,
        status: "active"
      };

      localStorage.setItem("userData", JSON.stringify(updatedUserData));
      navigate("/dashboard", { replace: true });

      
     }else{
            navigate("/login", { replace: true });
     }


    } catch (err) {
      const msg = err?.response?.data?.message || "Subscription failed. Try again.";
      alert(msg);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl text-gray-600">Loading plans...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 py-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-center mb-20"
        >
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Choose the perfect plan for your team
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Flexible pricing designed to scale with your business. Start free and upgrade as you grow.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="grid md:grid-cols-3 gap-8 lg:gap-12"
        >
          {plans.map((plan) => {
            const isCurrent = plan.id === userPlanId;
            const isPopular = plan.popular;

            return (
              <motion.div
                key={plan.id}
                variants={fadeInUp}
                whileHover={{ y: -12, transition: { duration: 0.3 } }}
                className={`relative bg-white rounded-3xl shadow-lg border-2 overflow-hidden
                  ${isPopular ? "border-indigo-600 shadow-2xl shadow-indigo-600/20" : "border-gray-200"}
                  ${isCurrent ? "ring-4 ring-indigo-200" : ""}
                `}
              >
                {isPopular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                {isCurrent && (
                  <div className="absolute top-4 right-4">
                    <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-4 py-2 rounded-full">
                      Current Plan
                    </span>
                  </div>
                )}

                <div className="pt-12 pb-10 px-10 text-center">
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">{plan.name}</h3>
                  <p className="text-gray-600 mb-8">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-10">
                    {plan.price === 0 ? (
                      <div className="text-6xl font-bold text-gray-900">Free</div>
                    ) : (
                      <div className="flex items-baseline justify-center gap-2">
                        <span className="text-6xl font-bold text-gray-900">₹{plan.price}</span>
                        <span className="text-xl text-gray-600">/month</span>
                      </div>
                    )}
                    <p className="text-sm text-gray-500 mt-3">
                      Up to {plan.maxUsers} users
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-4 mb-12 text-left">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-4">
                        <svg className="w-6 h-6 text-indigo-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    disabled={isCurrent}
                    onClick={() => handleSubscribe(plan.id)}
                    className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all
                      ${isCurrent
                        ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                        : isPopular
                        ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg"
                        : "bg-gray-900 text-white hover:bg-gray-800"
                      }
                    `}
                  >
                    {isCurrent ? "Current Plan" : "Get Started"}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Footer Note */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-center mt-20"
        >
          <p className="text-gray-600">
            All plans include a 30-day trial • Cancel or downgrade anytime • No hidden fees
          </p>
        </motion.div>
      </div>
    </div>
  );
}