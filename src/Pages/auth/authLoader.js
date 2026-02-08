import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getLoggedUser } from "../../api/apicall";

const AuthLoader = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        const userResponse = await getLoggedUser();

        const userData = {
        id: userResponse.id,
        firstName: userResponse.firstName,
        lastName: userResponse.lastName,
        email: userResponse.email,
        phoneNumber: userResponse.phoneNumber,
        profile: userResponse.profile,
        designation: userResponse.designation,
        role: userResponse.role,
        workspaceId: userResponse.workspaceId,
      }

      localStorage.setItem("userData", JSON.stringify(userData))
      navigate("/dashboard");
      } catch (err) {
        console.error(err);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  if (!loading) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "20px 30px",
          borderRadius: "8px",
          textAlign: "center"
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            border: "4px solid #ddd",
            borderTop: "4px solid #4f46e5",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 10px"
          }}
        />
        <p>Loading...</p>
      </div>

      <style>
        {`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default AuthLoader;
