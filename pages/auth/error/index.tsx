import { useLocation } from "@gorth-com/primitive/cores/tanstack/router";
import MiscellaneousLayout from "@/layouts/miscellaneous";

export default function AuthErrorPage() {
  const search = useLocation({ select: (location) => location.searchStr });
  const params = new URLSearchParams(search);
  const detail = params.get("error_description")?.trim();
  const code = params.get("error")?.trim();

  return (
    <MiscellaneousLayout
      name={401}
      title="Unable to sign in"
      description={[detail || code || "Please return and try again.", detail ? (code ?? "") : ""]}
    />
  );
}
