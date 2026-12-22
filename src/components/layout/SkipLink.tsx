export function SkipLink({ target }: { readonly target: string }) {
  return (
    <a
      className="absolute top-[-60px] left-4 z-100 rounded-xl bg-ink px-[18px] py-3 text-white focus:top-4"
      href={`#${target}`}
    >
      Skip to content
    </a>
  );
}
