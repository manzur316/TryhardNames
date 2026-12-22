export const socialSections = ['following','followers','inbox','challenges','blocked'];

export const eventLabels = {
  follow: 'Followed you', accepted: 'Accepted your challenge', invite: 'Invited you to a challenge',
  completed: 'Completed a challenge with you', follower: 'Following you', following: 'Following',
  challenge: 'Team challenge', blocked: 'Blocked',
};

export function challengeChoices(challenge, canInvite) {
  if (!challenge) return canInvite ? [['invite','Invite to play']] : [];
  switch (challenge.state) {
    case 'pending': return challenge.sent
      ? [['close','Cancel invite']] : [['accept','Accept'],['close','Decline']];
    case 'active': return challenge.done
      ? [['close','Cancel challenge']] : [['finish','I played'],['close','Cancel challenge']];
    default: return [];
  }
}

export function socialError(code) {
  if (code === 'PT429') return 'Too many requests. Try again in a minute.';
  if (code === 'PT409') return 'The challenge changed or expired. Refresh to see its status.';
  if (code === '42501') return 'Check your session and both players’ community settings.';
  return 'The community panel is unavailable. Please retry.';
}
