import { ProjectHeader } from "@/components/shell/project-header"
import { ProjectFooter } from "@/components/shell/project-footer"
import { publicShellData } from "@/lib/shell/public-shell-data"

// THE PUBLIC FACE OF THIS ELEMENT (step 988-fin; Roma, Telegram 3035, 2026-12-19: «сделать правильный подвал и шапку ровно так как сделано
// на проектах»). The header and the footer of projects.fractera.ai, with the data of `publicShellData` — and never a sign-in: core step
// 925 (Roma, Telegram 4442, 4443) took the shell away because a sign-in here led a buyer into the author's accounts; the account stays
// out (`account: null`), so its reason holds. The protected and guest layers keep the full shell with the site's own data.
export default async function PublicLayerLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const shell = publicShellData(lang)
  return (
    <>
      <ProjectHeader data={shell} />
      {children}
      <ProjectFooter data={shell} />
    </>
  )
}
