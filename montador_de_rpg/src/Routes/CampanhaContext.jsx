import { createContext, useContext, useState, useEffect, useMemo } from "react";

const STORAGE_CAMPANHA_KEY = "vtt_campanha_ativa_id";

const CampanhaContext = createContext(null);

export function CampanhaProvider({
  children,
  campanhas = [],
  campanhaSelecionada = null,
  onSelecionarCampanha,
}) {
  const [idLocal, setIdLocal] = useState(() => {
    if (campanhaSelecionada?.id) return campanhaSelecionada.id;
    try {
      return localStorage.getItem(STORAGE_CAMPANHA_KEY) || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    if (campanhaSelecionada?.id) {
      setIdLocal(campanhaSelecionada.id);
    }
  }, [campanhaSelecionada]);

  useEffect(() => {
    if (!idLocal && campanhas.length > 0) {
      setIdLocal(campanhas[0].id);
    }
  }, [campanhas, idLocal]);

  useEffect(() => {
    if (!idLocal) return;
    try {
      localStorage.setItem(STORAGE_CAMPANHA_KEY, idLocal);
    } catch {
      // ignora erro de storage
    }
  }, [idLocal]);

  const campanhaAtiva = useMemo(() => {
    if (campanhaSelecionada) return campanhaSelecionada;
    if (!Array.isArray(campanhas) || campanhas.length === 0) return null;
    return campanhas.find((c) => c.id === idLocal) || campanhas[0] || null;
  }, [campanhaSelecionada, campanhas, idLocal]);

  const selecionarCampanha = (campanhaOrId) => {
    const id = typeof campanhaOrId === "object" ? campanhaOrId?.id : campanhaOrId;
    setIdLocal(id || "");
    if (typeof onSelecionarCampanha === "function") {
      onSelecionarCampanha(campanhaOrId);
    }
  };

  const value = useMemo(
    () => ({
      campanhaId: campanhaAtiva?.id ?? null,
      campanhaAtiva,
      campanhas,
      selecionarCampanha,
    }),
    [campanhaAtiva, campanhas]
  );

  return (
    <CampanhaContext.Provider value={value}>
      {children}
    </CampanhaContext.Provider>
  );
}

export function useCampanha() {
  const ctx = useContext(CampanhaContext);
  if (!ctx) {
    return {
      campanhaId: null,
      campanhaAtiva: null,
      campanhas: [],
      selecionarCampanha: () => {},
    };
  }
  return ctx;
}