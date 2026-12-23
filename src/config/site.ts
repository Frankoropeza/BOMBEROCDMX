export const SITE = {
  name: "BOMBERO CDMX",
  nombreSocial: "Bombero CDMX",
  tarjetaPredeterminada: "/og/predeterminada.jpg",
  url: "https://bomberocdmx.com",
  conceptoLogo: "c2-final",
  themeColor: "#ffffff",
  ciudad: "Ciudad de México",
} as const;
export const CONTACT = {
  telefono: "",
  whatsapp: "",
  email: "",
  direccion: "",
  horario: "",
  razonSocial: "",
  logo: `/marca/${SITE.conceptoLogo}/isotipo-claro.svg`,
} as const;
