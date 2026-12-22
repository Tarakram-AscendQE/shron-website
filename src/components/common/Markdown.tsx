import type { ReactNode } from "react";
import type { Block, Inline } from "@/types/content";
import { SmartLink } from "./SmartLink";

function renderInline(nodes: readonly Inline[]): ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.type) {
      case "text":
        return node.value;
      case "strong":
        return <strong key={index}>{renderInline(node.children)}</strong>;
      case "em":
        return <em key={index}>{renderInline(node.children)}</em>;
      case "link":
        return (
          <SmartLink key={index} href={node.href}>
            {renderInline(node.children)}
          </SmartLink>
        );
    }
  });
}

/** Renders an essay body. Styling comes from the surrounding EssayBody. */
export function Markdown({ blocks }: { readonly blocks: readonly Block[] }) {
  return blocks.map((block, index) => {
    switch (block.type) {
      case "heading":
        return <h2 key={index}>{renderInline(block.children)}</h2>;
      case "paragraph":
        return <p key={index}>{renderInline(block.children)}</p>;
      case "quote":
        return (
          <blockquote key={index}>
            <p>{renderInline(block.children)}</p>
          </blockquote>
        );
      case "list":
        return (
          <ul key={index}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item)}</li>
            ))}
          </ul>
        );
    }
  });
}
