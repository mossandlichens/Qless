import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChevronRightIcon, CirclePlusIcon, ClockIcon } from '../../design-system/icons';
import { EmptyState, Loading, PageHeader, SectionTabs, StatusTag, TokenCode, formatMinutes, termsFor } from '../../design-system';
import { useMyTokens } from './customerApi';

const ACTIVE = ['WAITING', 'CALLED', 'SERVING'];
const PAGE_SIZE = 10;

function ActiveTokenCard({ token }) {
  const terms = termsFor(token.service.organization.industry);
  return (
    <Card className="h-full">
      <CardHeader>
        <CardDescription className="text-xs">{token.service.organization.name}</CardDescription>
        <CardTitle>
          <h2 className="text-base font-medium">{token.service.name}</h2>
        </CardTitle>
        <CardAction>
          <StatusTag status={token.status} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <TokenCode code={token.displayCode} size="lg" />
        {token.status === 'WAITING' ? (
          <>
            <div className="flex gap-6">
              <div>
                <div className="text-xs text-muted-foreground">Position</div>
                <div className="text-lg font-medium">#{token.position}</div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <ClockIcon aria-hidden /> Est. wait
                </div>
                <div className="text-lg font-medium">{formatMinutes(token.estimatedWaitMinutes)}</div>
              </div>
            </div>
            <Progress value={Math.round(100 / token.position)} aria-label={`${token.displayCode}: position ${token.position} in line`} />
          </>
        ) : (
          <p className="font-medium">
            {token.status === 'CALLED'
              ? `Please proceed${token.provider?.room ? ` to ${token.provider.room}` : ''}`
              : `Your ${terms.visit.toLowerCase()} is in progress`}
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-end">
        <Link to={`/app/my-tokens/${token.id}`} className={buttonVariants({ variant: 'ghost' })}>
          Track live
          <ChevronRightIcon aria-hidden data-icon="inline-end" />
        </Link>
      </CardFooter>
    </Card>
  );
}

function History({ tokens }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  if (!tokens.length) return <EmptyState title="No past visits yet" description="Finished, cancelled and missed tokens appear here." />;
  const pages = Math.ceil(tokens.length / PAGE_SIZE);
  const rows = tokens.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Token</TableHead>
            <TableHead>Place</TableHead>
            <TableHead>Service</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="pr-4">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((t) => (
            <TableRow key={t.id} className="cursor-pointer" onClick={() => navigate(`/app/my-tokens/${t.id}`)}>
              <TableCell className="pl-4">
                {/* The code is the row's link, so keyboard users can open it too. */}
                <Link to={`/app/my-tokens/${t.id}`} onClick={(e) => e.stopPropagation()} className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  <TokenCode code={t.displayCode} size="sm" />
                </Link>
              </TableCell>
              <TableCell>{t.service.organization.name}</TableCell>
              <TableCell>{t.service.name}</TableCell>
              <TableCell>{dayjs(t.createdAt).format('MMM D, YYYY · h:mm A')}</TableCell>
              <TableCell className="pr-4">
                <StatusTag status={t.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {pages > 1 && (
        <div className="flex items-center justify-end gap-2 border-t px-4 py-3">
          <span className="mr-auto text-muted-foreground">
            Page {page + 1} of {pages}
          </span>
          <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button variant="outline" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </Card>
  );
}

export default function MyTokensPage() {
  const navigate = useNavigate();
  const { data = [], isLoading } = useMyTokens();
  const active = data.filter((t) => ACTIVE.includes(t.status));
  const past = data.filter((t) => !ACTIVE.includes(t.status));

  if (isLoading) return <Loading />;

  const bookButton = (
    <Button onClick={() => navigate('/app/book')}>
      <CirclePlusIcon aria-hidden data-icon="inline-start" />
      Book a token
    </Button>
  );

  return (
    <>
      <PageHeader title="My tokens" subtitle="Track active tokens live and review your visit history." extra={bookButton} />
      <SectionTabs
        label="Which tokens"
        items={[
          {
            key: 'active',
            label: `Active (${active.length})`,
            children: active.length ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {active.map((t) => (
                  <ActiveTokenCard key={t.id} token={t} />
                ))}
              </div>
            ) : (
              <EmptyState title="No active tokens" description="Book a token and track your place in line from anywhere." action={bookButton} />
            ),
          },
          { key: 'history', label: `History (${past.length})`, children: <History tokens={past} /> },
        ]}
      />
    </>
  );
}
