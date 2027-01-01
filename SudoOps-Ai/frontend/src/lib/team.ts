/* ═════════════════════════════════════════════
   TEAM — one list for the About page cards and
   the /team/:slug profile pages.
   ═════════════════════════════════════════════ */

export type Member = {
  slug: string
  name: string
  role: string
  org: string
  avatar: string
  responsible: string
  email?: string; phone?: string   // direct contact; teams without one use the contact form
}

export const TEAM: Member[] = [
  { slug: 'sudishta-yadav', name: 'Sudishta Yadav', role: 'Founder & CEO', org: 'SudoOps AI', avatar: 'S',
    responsible: 'Product vision, strategy, customers and partnerships',
    email: 'sudishtakumar777@gmail.com', phone: '+91 91422 97516' },
  { slug: 'platform-team', name: 'Platform Team', role: 'Engineering', org: 'SudoOps AI', avatar: 'P',
    responsible: 'Agent runtime, CI/CD pipelines and the developer platform' },
  { slug: 'ai-research', name: 'AI Research', role: 'ML & Agents', org: 'SudoOps AI', avatar: 'A',
    responsible: 'AI agents, model quality and safety' },
  { slug: 'devops-guild', name: 'DevOps Guild', role: 'SRE & Infra', org: 'SudoOps AI', avatar: 'D',
    responsible: 'Cloud infrastructure, monitoring and incident response' },
]

export const findMember = (slug?: string) => TEAM.find((m) => m.slug === slug)
