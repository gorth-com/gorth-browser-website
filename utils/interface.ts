import type { Binding as HonoBinding } from "@gorth-com/principle/utils/interface";
import type { AuthUser } from "@/modules/utils/interface";


export type Binding = HonoBinding<{ user: AuthUser }>;
