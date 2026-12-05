import MiscellaneousLayout from "@/layouts/miscellaneous";

export default function InternalServerErrorPage() {
  return (
    <MiscellaneousLayout
      name={500}
      title="Oops! Something went wrong :)"
      description={["We apologize for the inconvenience.", "Please try again later."]}
    />
  );
}
