import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// The one way to switch between views on a page: shadcn Tabs.
// Takes items: [{ key, label, icon, children }].
export default function SectionTabs({ items, label, defaultKey }) {
  return (
    <Tabs defaultValue={defaultKey ?? items[0].key} className="gap-4">
      <div className="max-w-full overflow-x-auto">
        <TabsList aria-label={label}>
          {items.map((i) => (
            <TabsTrigger key={i.key} value={i.key}>
              {i.icon}
              {i.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {items.map((i) => (
        <TabsContent key={i.key} value={i.key}>
          {i.children}
        </TabsContent>
      ))}
    </Tabs>
  );
}
