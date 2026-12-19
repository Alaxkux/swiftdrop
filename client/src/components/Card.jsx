// File: client/src/components/Card.jsx
// THE white rounded card. Everything on a page sits in one.
// title and action (optional) make a header row; as="fieldset" is for groups of form fields.

export default function Card({ as: Tag = "section", title, action, children, className = "" }) {
  return (
    <Tag className={`rounded-2xl border border-line bg-white p-5 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-semibold text-ink">{title}</h2>}
          {action && <div className="ml-auto">{action}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}