// Public portfolio content is loaded from the backend. Keep only empty defaults here.
export const portfolioProfile = {
  name: "",
  role: "",
  headline: "",
  introduction: "",
  about: "",
  email: "",
  location: "",
  github: "",
  linkedin: "",
};

export const portfolioSkills: { name: string; group: string }[] = [];
export const portfolioServices: { title: string; description: string }[] = [];
export const portfolioExperience: { title: string; organization: string; description: string; type: string }[] = [];
export const portfolioProjects: {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  category: string;
  featured: boolean;
  cover: string;
  technologies: string[];
  overview: string;
  feature: { title: string; description: string };
  role: string;
  roleDescription: string;
  screenshots: { src: string; alt: string }[];
  demoUrl: string;
  repositoryUrl: string;
}[] = [];
