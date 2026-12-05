import {
  BookOpen,
  CodeXml,
  FileText,
  Link2,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export const ITEM_TYPES = [
  "command",
  "snippet",
  "note",
  "link",
  "skill",
] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const SKILL_STATUSES = ["to-learn", "learning", "done"] as const;
export const STATUS_LABELS = {
  "to-learn": "To learn",
  learning: "Learning",
  done: "Done",
} as const;

export type ItemField = {
  name: "title" | "content" | "description" | "language" | "url" | "status";
  label: string;
  placeholder?: string;
  control?: "textarea" | "code" | "url" | "status";
};

const title = (placeholder: string): ItemField => ({
  name: "title",
  label: "Title",
  placeholder,
});
const description = (placeholder: string): ItemField => ({
  name: "description",
  label: "Description",
  placeholder,
});

type ItemDefinition = {
  label: string;
  plural: string;
  icon: LucideIcon;
  introduction: string;
  example: string;
  layout: "code" | "note" | "link" | "skill";
  fields: readonly ItemField[];
};

export const ITEM_REGISTRY: Record<ItemType, ItemDefinition> = {
  command: {
    label: "Command",
    plural: "Commands",
    icon: Terminal,
    introduction: "Save a command you want to run again.",
    example: "Run the right thing again.",
    layout: "code",
    fields: [
      title("e.g. Restart the API container"),
      {
        name: "content",
        label: "Command",
        placeholder: "docker restart staging-api",
        control: "code",
      },
      description("When do you use this command?"),
    ],
  },
  snippet: {
    label: "Snippet",
    plural: "Snippets",
    icon: CodeXml,
    introduction: "Keep a reusable piece of code handy.",
    example: "Reuse code without hunting.",
    layout: "code",
    fields: [
      title("e.g. Fetch JSON safely"),
      { name: "language", label: "Language", placeholder: "e.g. JavaScript" },
      {
        name: "content",
        label: "Snippet",
        placeholder: "const data = await fetch(url);",
        control: "code",
      },
      description("What does this snippet do?"),
    ],
  },
  note: {
    label: "Note",
    plural: "Notes",
    icon: FileText,
    introduction: "Capture a note, idea, or checklist.",
    example: "Keep the why with the what.",
    layout: "note",
    fields: [
      title("e.g. Release checklist"),
      {
        name: "content",
        label: "Note",
        placeholder: "Write your note here...",
        control: "textarea",
      },
    ],
  },
  link: {
    label: "Link",
    plural: "Links",
    icon: Link2,
    introduction: "Save a page or repository you want to revisit.",
    example: "Return to the right source.",
    layout: "link",
    fields: [
      {
        name: "url",
        label: "URL",
        placeholder: "https://github.com/vercel/next.js",
        control: "url",
      },
      title("e.g. Next.js repository"),
      description("Why is this link useful?"),
    ],
  },
  skill: {
    label: "Skill",
    plural: "Skills",
    icon: BookOpen,
    introduction: "Track a skill you want to learn or practice.",
    example: "Track what you are learning.",
    layout: "skill",
    fields: [
      title("e.g. Kubernetes networking"),
      description("What are you learning?"),
      { name: "status", label: "Status", control: "status" },
    ],
  },
};
