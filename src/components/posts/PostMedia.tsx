import type { JointPostLayout } from "@/types/database";
import type { ContributionView } from "@/types/posts";
import { ContributionTile } from "./ContributionTile";

/** Arranges contributions according to a Joint Post layout. */
export function PostMedia({
  layout,
  items,
}: {
  layout: JointPostLayout;
  items: ContributionView[];
}) {
  if (items.length === 0) return null;

  if (layout === "story_strip") {
    return (
      <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {items.map((item) => (
          <div
            key={item.id}
            className="aspect-[4/5] w-[72%] shrink-0 snap-center overflow-hidden rounded-2xl"
          >
            <ContributionTile item={item} />
          </div>
        ))}
      </div>
    );
  }

  if (layout === "editorial") {
    return (
      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl ${
              index === 0 ? "aspect-[4/3]" : "aspect-[16/9]"
            }`}
          >
            <ContributionTile item={item} />
          </div>
        ))}
      </div>
    );
  }

  // auto_collage
  if (items.length === 1) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-2xl">
        <ContributionTile item={items[0]} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item, index) => {
        const isHero = items.length >= 3 && index === 0;
        const isLastOdd =
          items.length >= 3 &&
          items.length % 2 === 0 &&
          index === items.length - 1;
        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl ${
              isHero || isLastOdd
                ? "col-span-2 aspect-[16/10]"
                : "aspect-square"
            }`}
          >
            <ContributionTile item={item} />
          </div>
        );
      })}
    </div>
  );
}
