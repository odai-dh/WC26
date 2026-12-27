export function StageHeader({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header>
      <h1 className="headline text-5xl md:text-6xl">{title}</h1>
      {children && (
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed">{children}</p>
      )}
    </header>
  );
}
