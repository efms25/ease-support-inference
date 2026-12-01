import type { MessageRole } from "./Message-role.type.ts";

export interface AiProviderQuestion {
    role: MessageRole
    content: string
}