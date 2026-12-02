import { Fragment, type ReactNode } from 'react';
import { parseMarkdownBlocks } from '@/shared/utils/markdown';

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#161615]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-[#F2F0EA] px-1.5 py-0.5 font-mono text-[0.86em] text-[#1E40AF]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={idx}>{token.slice(1, -1)}</em>;
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-6 text-[17px] leading-[1.8] text-[#2B2B29]">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h2':
            return (
              <h2
                key={index}
                className="font-editorial pt-4 text-2xl font-semibold tracking-tight text-[#161615] sm:text-[28px]"
              >
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={index}
                className="pt-2 text-lg font-semibold tracking-tight text-[#161615] sm:text-xl"
              >
                {block.text}
              </h3>
            );
          case 'blockquote':
            return (
              <blockquote
                key={index}
                className="font-editorial border-l-2 border-[#1E40AF] pl-5 text-xl italic text-[#3F3E3B]"
              >
                {renderInline(block.text)}
              </blockquote>
            );
          case 'ul':
            return (
              <ul key={index} className="list-disc space-y-2 pl-6 marker:text-[#8E8C84]">
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={index} className="list-decimal space-y-2 pl-6 marker:font-medium marker:text-[#5C5B57]">
                {block.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          case 'code':
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-xl border border-[#2A2A28] bg-[#161615] p-4 font-mono text-xs leading-6 text-neutral-100 sm:text-[13px]"
              >
                <code>{block.code}</code>
              </pre>
            );
          default:
            return <p key={index}>{renderInline(block.text)}</p>;
        }
      })}
    </div>
  );
}
