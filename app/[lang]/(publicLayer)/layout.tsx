import { FooterMenu } from "@/components/menu/footer/footer-menu.server"

// THE PUBLIC FACE OF A NATIVE ELEMENT (core step 925; Roma, Telegram 4442, 4443, 2026-12-07: «у них не должен существовать вход в
// аккаунт … пусть все нативные элементы будут идти вообще без шапки и без подвала … это исключить ошибки»). A store opens this page for
// a buyer; a sign-in button here led into the author's accounts, not the buyer's. So: no header, no sign-in, no project footer — only
// the Fractera mark, the last line of every page by law. The protected and guest layers keep the full shell.
export default async function PublicLayerLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  return (
    <>
      {children}
      <FooterMenu lang={lang} bare />
    </>
  )
}
