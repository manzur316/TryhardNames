import React from 'react';
import { NameLane } from '@/features/nameGenerators/components/NameLane.jsx';

export function RobloxNamesLayout(props) {
  return (
    <div className="th-feature-generator-shell">
      <NameLane {...props} type="roblox" />
    </div>
  );
}
