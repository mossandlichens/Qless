import { useState } from 'react';
import { Segmented } from 'antd';

// The one way to switch between views on a page: the same pill control used for filters,
// so every page looks alike. Takes Tabs-style items: [{ key, label, icon, children }].
export default function SectionTabs({ items, label, defaultKey }) {
  const [active, setActive] = useState(defaultKey ?? items[0].key);
  const current = items.find((i) => i.key === active) ?? items[0];
  return (
    <>
      <div style={{ overflowX: 'auto', maxWidth: '100%', marginBottom: 16 }}>
        <Segmented
          aria-label={label}
          value={current.key}
          onChange={setActive}
          options={items.map((i) => ({ value: i.key, label: i.label, icon: i.icon }))}
        />
      </div>
      <div>{current.children}</div>
    </>
  );
}
