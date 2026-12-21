/** Re-mounts on every navigation, giving a subtle opacity-only page transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
