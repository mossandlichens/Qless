// Page title block: title and a one-line subtitle on the left, actions on the right.
// TaskFlow has one screen, so this follows its type scale: 18/500 title, muted 14px subtitle.
export default function PageHeader({ title, subtitle, extra }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-lg font-medium">{title}</h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {extra && <div className="flex flex-wrap items-center gap-2">{extra}</div>}
    </div>
  );
}
