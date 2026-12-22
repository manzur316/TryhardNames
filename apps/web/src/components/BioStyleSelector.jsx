import React from 'react';

const styles = {
  Tryhard: 'Ranked and intense',
  Aesthetic: 'Dreamy and playful',
  Dark: 'Mysterious and edgy',
  Funny: 'Light and witty',
  Competitive: 'Esports and team play',
  Minimal: 'Short and simple',
};

export default function BioStyleSelector({ selectedStyle, onSelect }) {
  return <label>Bio style
    <select value={selectedStyle} onChange={e => onSelect(e.target.value)}>
      {Object.entries(styles).map(([id, description]) => <option key={id} value={id}>{id} · {description}</option>)}
    </select>
  </label>;
}
