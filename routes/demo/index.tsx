import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/demo";

export const Route = createFileRoute("/demo/")({ component: Page });
