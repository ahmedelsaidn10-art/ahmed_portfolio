import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { NotFoundContent } from "@/features/portfolio/components/not-found-content";

export default function NotFound() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <NotFoundContent />
      <PublicFooter />
    </div>
  );
}
