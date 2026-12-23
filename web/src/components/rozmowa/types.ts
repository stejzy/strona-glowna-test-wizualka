export type View = {
  step: "choose" | "details" | "callback" | "success" | "manage" | "cancelled";
  loading: boolean;
  busy: boolean;
  error: string;
  slots: string[]; // ISO UTC, sorted
  slot: string | null;
  editing: boolean;
  close: () => void;
  choose: (iso: string) => void; // goes straight to details with slot
  callback: () => void; // goes to callback form
  back: () => void; // details/callback -> choose
  retry: () => void;
  content: React.ReactNode; // Wspólne pola formularza i zarządzanie zgłoszeniem.
  title: string; // shared recommended title, choose "Wybierz termin", details "Twoje dane", callback "Oddzwonimy do Ciebie", success "Rozmowa umówiona" etc
};
