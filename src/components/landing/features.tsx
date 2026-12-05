import { LANDING_COPY } from "@/lib/marketing-copy";
import Image from "next/image";
import { ITEM_REGISTRY, ITEM_TYPES } from "@/domain/registry";
import commandIcon from "../../../public/3d/command.png";
import snippetIcon from "../../../public/3d/snippet.png";
import noteIcon from "../../../public/3d/note.png";
import linkIcon from "../../../public/3d/link.png";
import skillIcon from "../../../public/3d/skill.png";

const icons = {
  command: commandIcon,
  snippet: snippetIcon,
  note: noteIcon,
  link: linkIcon,
  skill: skillIcon,
};

export function Features() {
  return (
    <section id="use-cases" className="grid scroll-mt-6 gap-4">
      <h2 className="text-section font-semibold">{LANDING_COPY.features}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ITEM_TYPES.map((type) => (
          <section
            key={type}
            className="feature-enter grid min-h-36 min-w-0 content-start gap-2 rounded-lg border border-border bg-surface px-4 py-3"
          >
            <div className="flex items-center justify-between gap-1">
              <h3 className="text-section font-semibold">
                {ITEM_REGISTRY[type].plural}
              </h3>
              <Image
                src={icons[type]}
                alt=""
                sizes="40px"
                className="size-10 shrink-0 object-contain"
              />
            </div>
            <p className="text-small text-secondary">
              {ITEM_REGISTRY[type].example}
            </p>
          </section>
        ))}
      </div>
    </section>
  );
}
