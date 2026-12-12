import { ProjectDetailsContent } from "@/features/projects/components/project-details-content";

export default async function ProjectDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProjectDetailsContent key={slug} slug={slug} />;
}
