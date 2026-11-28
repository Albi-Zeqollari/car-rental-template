import type { ReactNode } from 'react';
import { SITE } from '../config';
import { useLang } from '../lang';

/** Renders only while SITE.demo is true. Wrap sample-only notes in it. */
export function DemoOnly({ children }: { children: ReactNode }) {
  return SITE.demo ? <>{children}</> : null;
}

export function DemoBanner() {
  const { t } = useLang();
  return (
    <DemoOnly>
      <div className="demo-banner" role="note">
        {t('demo.banner')}
      </div>
    </DemoOnly>
  );
}
