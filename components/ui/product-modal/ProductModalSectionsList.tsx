import type { ProductModalSection } from "./types";

type ProductModalSectionsListProps = {
  sections: ProductModalSection[];
  sectionTitleClass: string;
  listClassName: string;
};

function CheckMarkIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function ProductModalSectionsList({
  sections,
  sectionTitleClass,
  listClassName
}: ProductModalSectionsListProps) {
  if (!sections.length) {
    return null;
  }

  return (
    <div className={listClassName}>
      {sections.map((section) => (
        <div key={section.title} className="space-y-2">
          <p className={sectionTitleClass}>{section.title}</p>
          <ul className="space-y-3 text-sm leading-relaxed text-white/82">
            {section.items.map((item) => (
              <li key={item} className="flex gap-3">
                <CheckMarkIcon className="mt-[2px] h-4 w-4 shrink-0 text-[#38A9A1]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
