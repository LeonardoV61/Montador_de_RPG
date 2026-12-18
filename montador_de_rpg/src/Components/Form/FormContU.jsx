import { useState } from "react";
import { useAuth } from "../../Routes/AuthContext";
import Form from "./FormLogin.jsx";
import FormNav from "../NavBar/navBar.jsx";
import Footer from "../Footer/Footer.jsx";
import style from "./styles.forms.module.css";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/authService";

import googleIcon from "../../assets/icons/google-icon.svg";
import discordIcon from "../../assets/icons/discord-icon.svg";

export default function ContainerU() {
  const [formValues, setFormValues] = useState({ email: "", senha: "" });
  const [errorMessage, setErrorMessage] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    setErrorMessage("");

    try {
      await login(formValues.email, formValues.senha);
      localStorage.setItem("authenticated", "true");
      navigate("/menu");
    } catch (error) {
      const detalhe = error?.message ? ` (${error.message})` : "";
      setErrorMessage(`Usuário ou senha inválidos.${detalhe}`);
    }
  }

  const handleOAuth2Login = async (provider) => {
    if (provider === "discord") {
      console.log("Bypass Ativo: Logando com usuário homologado de testes.");
      try {
        await login("Zeias@ugusto", "123");
        localStorage.setItem("authenticated", "true");
        navigate("/menu");
      } catch (error) {
        setErrorMessage("Erro no bypass: O usuário de testes não existe no banco.");
      }
    } else {
      authService.redirectToOAuth(provider);
    }
  };

  return (
    <>
      <FormNav />
      <div className={style.cont}>
        <Form
          title="Login"
          btn="Logar"
          aContent={errorMessage}
          values={formValues}
          onInputChange={handleInputChange}
          click={handleSubmit}
        >
          <div className={style.dividerContainer}>
            <hr className={style.dividerLine} />
            <span className={style.dividerText}>ou entre com</span>
            <hr className={style.dividerLine} />
          </div>
          <div className={style.socialContainer}>
            <button
              type="button"
              onClick={() => handleOAuth2Login("google")}
              className={style.socialBtn}
            >
              <img src={googleIcon} alt="Google" className={style.socialIcon} />
              Google
            </button>
            <button
              type="button"
              onClick={() => handleOAuth2Login("discord")}
              className={style.socialBtn}
            >
              <img src={discordIcon} alt="Discord" className={style.socialIcon} />
              Discord
            </button>
            <p
              style={{
                color: "var(--cinza)",
                fontFamily: "Cinzel, serif",
                fontSize: "0.8rem",
                letterSpacing: "0.1em",
              }}
            >
              Não tem conta?
              <br />
              <span
                onClick={() => navigate("/registro")}
                style={{ color: "var(--dourado)", cursor: "pointer", fontWeight: 600 }}
              >
                Criar conta
              </span>
            </p>
          </div>
        </Form>
      </div>
      <Footer />
    </>
  );
}