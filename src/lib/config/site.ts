export const siteConfig = {
  name: "mufidmb48",
  author: "Mufid Muhammad Baihaqi",
  headline: "Building thoughtful web interfaces and writing along the way.",
  description:
    "A personal digital space for essays, technical tutorials, and selected software projects built with clarity and craft.",
  location: "Remote",
  availability: "Open to interesting collaborations",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: "hello@example.com",
  social: [
    { label: "GitHub", href: "https://github.com" },
    { label: "X", href: "https://x.com" },
    { label: "LinkedIn", href: "https://linkedin.com" },
  ],
  navigation: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Projects", href: "/projects" },
  ],
} as const;
