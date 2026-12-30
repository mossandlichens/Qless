import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LightbulbIcon, XIcon } from '../icons';

const isDismissed = (key) => {
  try {
    return localStorage.getItem(`qless.howto.${key}`) === '1';
  } catch {
    return false;
  }
};

// A short numbered guide shown at the top of a page for first-time users.
// Dismissal is remembered per page on this device.
export default function HowItWorks({ id, title = 'How it works', steps }) {
  const [hidden, setHidden] = useState(() => isDismissed(id));
  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(`qless.howto.${id}`, '1');
    } catch {
      /* ignore */
    }
  };

  return (
    <Card size="sm" className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          <LightbulbIcon aria-hidden className="size-4 text-muted-foreground" />
          {title}
        </CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" onClick={dismiss}>
            <XIcon aria-hidden data-icon="inline-start" />
            Got it
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol className="grid gap-3 md:grid-flow-col md:auto-cols-fr">
          {steps.map((s, i) => (
            <li key={s.title} className="flex items-start gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <div className="font-medium">{s.title}</div>
                <div className="text-xs text-muted-foreground">{s.text}</div>
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
