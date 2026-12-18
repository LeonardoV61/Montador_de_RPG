// FormLogin.jsx
import styles from "./styles.forms.module.css";
import eye from "../../assets/eye-fill.svg";
import closedEye from "../../assets/eye-slash-fill.svg";
import { useRef, useState } from "react";

export default function Form({ children, ...props }) {
  const inputPass = useRef(null);
  const [mostrarSenhaVisivel, setMostrarSenhaVisivel] = useState(false);

  function mostrarSenha() {
    setMostrarSenhaVisivel((prev) => !prev);
  }

  function handleEnter(e, tipo) {
    if (e.key === "Enter") {
      if (tipo === "email") {
        inputPass.current?.focus();
      } else if (tipo === "senha") {
        props.click?.();
      }
    }
  }

  return (
    <form className={styles.formCont} onSubmit={(e) => e.preventDefault()}>
      <h1 className={styles.formTitle}>{props.title}</h1>

      <input
        value={props.values?.email ?? ""}
        onChange={props.onInputChange}
        onKeyDown={(e) => handleEnter(e, "email")}
        className={styles.inputs}
        placeholder="Email"
        name="email"
        type="email"
      />

      <div className={styles.passwordCont}>
        <input
          value={props.values?.senha ?? ""}
          onChange={props.onInputChange}
          onKeyDown={(e) => handleEnter(e, "senha")}
          className={styles.inputs}
          placeholder="Senha"
          name="senha"
          type={mostrarSenhaVisivel ? "text" : "password"}
          ref={inputPass}
        />

        <img
          className={styles.bi}
          src={mostrarSenhaVisivel ? closedEye : eye}
          onClick={mostrarSenha}
          alt="ver senha"
        />
      </div>

      <button
        className={styles.formBtn}
        onKeyDown={(e) => handleEnter(e, "btn")}
        type="button"
        onClick={props.click}
      >
        {props.btn}
      </button>

      <h5 className={styles.error}>{props.aContent}</h5>

      {children}
    </form>
  );
}