import type { MessageRole } from "./Message-role.type.ts";

export type AiProviderQuestion =
  | {
      role: MessageRole;
      content: string;
    }
  | FuncitonCallItem
  | {
      type: "function_call_output";
      call_id: string;
      output: string;
    };

export type FuncitonCallItem = {
  type: "function_call";
  call_id: string;
  name: string;
  arguments: string;
  id?: string;
  status?: "in_progress" | "completed" | "incomplete";
};
