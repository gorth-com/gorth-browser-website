import { createFileRoute } from "@tanstack/react-router";
import Page from "@/pages/user/index";

export const Route = createFileRoute("/user/")({ component: Page });
