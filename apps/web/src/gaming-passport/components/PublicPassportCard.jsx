import React from 'react';
import PassportIdentityScene from './PassportIdentityScene.jsx';

export default function PublicPassportCard({ passport, countVisit = false }) {
  return <PassportIdentityScene
    countVisit={countVisit}
    alias={passport.alias}
    avatarUrl={passport.avatarUrl}
    scene={passport.scene}
    slug={passport.slug}
    updatedAt={passport.updatedAt}
  />;
}
