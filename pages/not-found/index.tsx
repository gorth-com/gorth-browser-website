import MiscellaneousLayout from "@/layouts/miscellaneous";

export default function NotFound() {
  return (
    <MiscellaneousLayout
      name={404}
      title="Page Not Found"
      description={[
        "It seems like the page you're looking for",
        "does not exist or might have been removed.",
      ]}
    />
  );
}
