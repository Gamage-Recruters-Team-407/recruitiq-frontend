import React from 'react';
import { PipelineProvider } from '@/modules/pipeline/PipelineContext';
import { PortalShell } from '@/components/layout/PortalShell';

export default function PipelineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PipelineProvider>
      <PortalShell>{children}</PortalShell>
    </PipelineProvider>
  );
}
