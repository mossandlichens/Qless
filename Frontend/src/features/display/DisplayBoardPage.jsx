import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Col, ConfigProvider, Flex, Result, Row, Spin, Typography } from 'antd';
import { MegaphoneIcon } from '../../design-system/icons';
import dayjs from 'dayjs';
import { BrandMark, TokenCode, brand, formatMinutes, getTheme, termsFor } from '../../design-system';
import { usePublicBoard } from '../customer/customerApi';

const BG = '#F4F6FB';
const PANEL = '#FFFFFF';
const BORDER = '#E5E8EF';
// Called tickets: gold dark enough for 4.5:1 on white (brand.warning is for borders only).
const CALLED = '#874D00';

const useClock = () => {
  const [now, setNow] = useState(dayjs());
  useEffect(() => {
    const id = setInterval(() => setNow(dayjs()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};

// Public TV screen for waiting rooms. No sign-in; shows ticket codes and rooms only.
export default function DisplayBoardPage() {
  const { organizationId } = useParams();
  const qc = useQueryClient();
  const now = useClock();
  const { data, isLoading, isError } = usePublicBoard(organizationId);
  const [flash, setFlash] = useState(new Set());
  const seen = useRef(null);

  // EventSource works here because the stream is public (no auth header needed).
  useEffect(() => {
    const es = new EventSource(`/api/public/display/${organizationId}/stream`);
    es.addEventListener('queue', () => qc.invalidateQueries({ queryKey: ['queue', 'public', organizationId] }));
    return () => es.close();
  }, [organizationId, qc]);

  // Highlight tickets that were just called.
  useEffect(() => {
    if (!data) return;
    const current = new Set(data.services.flatMap((s) => s.nowServing.filter((t) => t.status === 'CALLED').map((t) => t.id)));
    if (seen.current) {
      const fresh = [...current].filter((id) => !seen.current.has(id));
      if (fresh.length) {
        setFlash(new Set(fresh));
        setTimeout(() => setFlash(new Set()), 8000);
      }
    }
    seen.current = current;
  }, [data]);

  if (isError) return <Result status="404" title="Display not found" subTitle="Check the link from your organization settings." />;
  if (isLoading) return <Flex justify="center" align="center" style={{ minHeight: '100vh', background: BG }}><Spin size="large" /></Flex>;

  const terms = termsFor(data.organization.industry);
  const calling = data.services.flatMap((s) => s.nowServing.filter((t) => t.status === 'CALLED').map((t) => ({ ...t, service: s.name })));

  return (
    <ConfigProvider theme={getTheme('light')}>
      <main id="main" style={{ minHeight: '100vh', background: BG, color: '#1F2937', padding: '24px max(16px, 2vw)', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <Flex justify="space-between" align="center" wrap gap={16}>
          <Flex align="center" gap={16}>
            <BrandMark size={40} showName={false} />
            <div>
              <Typography.Title level={2} style={{ margin: 0, color: '#111827' }}>
                {data.organization.name}
              </Typography.Title>
              <Typography.Text style={{ color: '#5B6472', fontSize: 16 }}>Please wait for your number to be called</Typography.Text>
            </div>
          </Flex>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 44, fontWeight: 600, color: '#111827', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{now.format('h:mm')}<span style={{ fontSize: 20, color: '#5B6472', marginInlineStart: 6 }}>{now.format('A')}</span></div>
            <Typography.Text style={{ color: '#5B6472' }}>{now.format('dddd, MMMM D')}</Typography.Text>
          </div>
        </Flex>

        {calling.length > 0 && (
          <Flex gap={16} wrap style={{ background: `linear-gradient(90deg, ${brand.warning}22, transparent)`, border: `1px solid ${brand.warning}55`, borderRadius: 16, padding: '16px 24px' }}>
            <Flex align="center" gap={8} style={{ color: CALLED, fontSize: 18, fontWeight: 500 }}>
              <MegaphoneIcon /> Now calling
            </Flex>
            {calling.map((t) => (
              <Flex key={t.id} align="center" gap={8} className={flash.has(t.id) ? 'qless-flash' : undefined} style={{ background: PANEL, borderRadius: 12, padding: '8px 16px' }}>
                <TokenCode code={t.displayCode} size="lg" color={CALLED} />
                <span style={{ fontSize: 18, color: '#374151' }}>→ {t.room ?? t.service}</span>
              </Flex>
            ))}
          </Flex>
        )}

        <Row gutter={[20, 20]} align="stretch">
          {data.services.map((s) => (
            <Col key={s.id} xs={24} md={12} xl={data.services.length > 4 ? 8 : 12} xxl={data.services.length > 3 ? 6 : 8}>
              <div style={{ background: PANEL, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 24, height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Flex justify="space-between" align="baseline">
                  <Typography.Title level={3} style={{ margin: 0, color: '#111827' }}>
                    {s.name}
                  </Typography.Title>
                  <Typography.Text style={{ color: '#5B6472', fontFamily: 'var(--ant-font-family-code)', fontSize: 16 }}>{s.prefix}</Typography.Text>
                </Flex>
                <div>
                  <Typography.Text style={{ color: '#5B6472', fontSize: 12, letterSpacing: '0.08em' }}>NOW SERVING</Typography.Text>
                  <Flex vertical gap={8} style={{ marginTop: 8 }}>
                    {s.nowServing.length ? (
                      s.nowServing.map((t) => (
                        <Flex key={t.id} justify="space-between" align="center" className={flash.has(t.id) ? 'qless-flash' : undefined} style={{ background: '#F4F6FB', borderRadius: 12, padding: '10px 16px' }}>
                          <TokenCode code={t.displayCode} size="lg" color={t.status === 'CALLED' ? CALLED : brand.primary} />
                          <span style={{ color: '#374151', fontSize: 18 }}>{t.room ?? '—'}</span>
                        </Flex>
                      ))
                    ) : (
                      <Typography.Text style={{ color: '#5B6472', fontSize: 18 }}>—</Typography.Text>
                    )}
                  </Flex>
                </div>
                <div style={{ marginTop: 'auto' }}>
                  <Typography.Text style={{ color: '#5B6472', fontSize: 12, letterSpacing: '0.08em' }}>NEXT</Typography.Text>
                  <Flex gap={8} wrap style={{ marginTop: 8 }}>
                    {s.upNext.slice(0, 4).map((t) => (
                      <span key={t.id} style={{ fontFamily: 'var(--ant-font-family-code)', fontWeight: 600, fontSize: 18, color: '#1F2937', background: '#EEF2FF', borderRadius: 8, padding: '4px 10px' }}>
                        {t.displayCode}
                      </span>
                    ))}
                    {!s.upNext.length && <Typography.Text style={{ color: '#5B6472' }}>No one waiting</Typography.Text>}
                  </Flex>
                  <Typography.Text style={{ color: '#5B6472', display: 'block', marginTop: 12 }}>
                    {s.waitingCount} waiting · approx. {formatMinutes(s.estimatedWaitMinutes)}
                  </Typography.Text>
                </div>
              </div>
            </Col>
          ))}
        </Row>
        <Typography.Text style={{ color: '#5B6472', textAlign: 'center' }}>
          Book online and track your place at qless · Ask the front desk if you need help, {terms.customers.toLowerCase()} with priority needs are served first.
        </Typography.Text>
      </main>
    </ConfigProvider>
  );
}
