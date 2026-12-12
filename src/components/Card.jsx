/* Card — the white rounded container with a soft outline (Figma "body"). */
export default function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag
      className={`flex w-full flex-col gap-4 rounded-card border border-border bg-bg p-6 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  )
}
