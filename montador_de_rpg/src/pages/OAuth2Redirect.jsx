import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Routes/AuthContext";

export default function OAuth2Redirect() {
  const navigate = useNavigate();
  const { handleOAuthRedirect } = useAuth();

  useEffect(() => {
    const token = handleOAuthRedirect();

    if (token) {
      navigate("/menu", { replace: true });
    } else {
      navigate("/login?error=oauth2_failed", { replace: true });
    }
  }, [navigate, handleOAuthRedirect]);

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <h2>Carregando sua sessão na mesa de RPG...</h2>
    </div>
  );
}