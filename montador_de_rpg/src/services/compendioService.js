import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1",
});

function headersUsuario(usuarioId) {
  return {
    "X-Usuario-Id": usuarioId,
  };
}

export const compendioService = {
  async obterCatalogo(usuarioId) {
    const { data } = await api.get("/compendio/catalogo", {
      headers: headersUsuario(usuarioId),
    });
    return data;
  },

  async instalarSistema(usuarioId, sistemaId) {
    const { data } = await api.post(
      `/compendio/catalogo/${sistemaId}/instalar`,
      null,
      { headers: headersUsuario(usuarioId) }
    );
    return data;
  },

  async desinstalarSistema(usuarioId, sistemaId) {
    await api.delete(`/compendio/instalados/${sistemaId}`, {
      headers: headersUsuario(usuarioId),
    });
  },

  async obterLivroPdfBlobUrl(usuarioId, sistemaId) {
    const response = await api.get(
      `/compendio/sistemas/${sistemaId}/livro-pdf`,
      {
        headers: headersUsuario(usuarioId),
        responseType: "blob",
      }
    );
    const blob = new Blob([response.data], { type: "application/pdf" });
    return URL.createObjectURL(blob);
  },
};
