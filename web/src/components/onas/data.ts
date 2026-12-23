/** Zespół (sekcja „O nas”). `cutoutPhoto` – to samo zdjęcie bez tła (PNG), żeby pod osobą było widać kolor kafelka. */
export type TeamMember = {
  id: string;
  fullName: string;
  role: string;
  linkedin: string;
  photo: string;
  cutoutPhoto?: string;
  alt: string;
};

// TODO: przed publikacją podmień docelowe adresy profili LinkedIn.
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "kacper-ui",
    fullName: "Kacper Stasiak",
    role: "Web Developer / Digital Marketing Specialist",
    linkedin: "https://www.linkedin.com",
    photo: "/o-nas/kacper-1.jpg",
    cutoutPhoto: "/o-nas/kacper-1.png",
    alt: "Kacper Stasiak — Web Developer / Digital Marketing Specialist w K3Flow",
  },
  {
    id: "kacper-sklepy",
    fullName: "Kacper Przybylski",
    role: "Pomocnik Świętego Mikołaja",
    linkedin: "https://www.linkedin.com",
    photo: "/o-nas/ceo-2.jpg",
    cutoutPhoto: "/o-nas/ceo-2.png",
    alt: "Kacper Przybylski — Pomocnik Świętego Mikołaja w K3Flow",
  },
  {
    id: "kacper-ai",
    fullName: "Jakub Cendalski",
    role: "FullStack AI Engineer",
    linkedin: "https://www.linkedin.com",
    photo: "/o-nas/kacper-3.jpg",
    cutoutPhoto: "/o-nas/kacper-3.png",
    alt: "Jakub Cendalski — FullStack AI Engineer w K3Flow",
  },
  {
    id: "kuba-auto",
    fullName: "Kacper Witek",
    role: "Luźny Ziomek",
    linkedin: "https://www.linkedin.com",
    photo: "/o-nas/ceo-4.jpg",
    cutoutPhoto: "/o-nas/ceo-4.png",
    alt: "Kacper Witek — Luźny Ziomek w K3Flow",
  },
];
