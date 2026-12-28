export const origin = "https://hauzral-technologies.southafricanorth.cloudapp.azure.com";
export const pages = {
  "/": ["Hauzral Technologies | Founded by Kevin Kipkoech Kimutai", "Hauzral Technologies builds custom software, web platforms and AI automation for businesses in Kenya. Founded by Kevin Kipkoech Kimutai."],
  "/about": ["Kevin Kipkoech Kimutai | Founder of Hauzral Technologies", "Meet Kevin Kipkoech Kimutai, software engineering student at the University of Eastern Africa, Baraton, and founder and lead engineer of Hauzral Technologies."],
  "/services": ["Software Engineering Services | Hauzral Technologies", "Explore custom software, web platforms, business systems and AI automation from Hauzral Technologies."],
  "/work": ["Projects | Hauzral Technologies", "Explore software engineering projects and digital products from Hauzral Technologies."],
  "/contact": ["Contact | Hauzral Technologies", "Contact Hauzral Technologies about software development, web platforms and AI automation."]
};
export function pageSeo(path, hostname = new URL(origin).hostname) {
  const normalized = path.replace(/\/$/, "") || "/";
  const page = pages[normalized];
  return { title: page?.[0] || "Hauzral Technologies", description: page?.[1] || "", canonical: page ? origin + normalized : null, robots: page && hostname === new URL(origin).hostname ? "index, follow" : "noindex, nofollow" };
}
