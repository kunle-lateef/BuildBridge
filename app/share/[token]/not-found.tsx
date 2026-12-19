import Link from 'next/link';

import { SystemPage } from '@/components/ui/SystemPage';

/**
 * What notFound() renders under /share (Figma `11 — System` → "Share link —
 * not working"). The person here is usually a developer without an account,
 * so it offers no account actions. Revoked, expired and unknown tokens get the
 * same words on purpose: the page never says which handoff the link was for,
 * who shared it, or whether it ever worked (security.md, share links). Its
 * tab title comes from page.tsx's generateMetadata.
 */
export default function ShareLinkNotFound() {
  return (
    <SystemPage
      eyebrow="Shared handoff"
      title="This link isn’t working"
      body={[
        'The designer may have turned it off, or it has expired. If you copied it by hand, check that you got all of it.',
        'Ask the designer who sent it for a new link.',
      ]}
      actions={
        <Link href="/" className="text-[14px] font-medium leading-5 text-[--color-primary] underline-offset-2 hover:underline">
          What is BuildBridge?
        </Link>
      }
    />
  );
}
