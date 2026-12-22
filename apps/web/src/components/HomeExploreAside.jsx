import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Type, Shapes, Gamepad2, Heart } from 'lucide-react';

const shortcuts = [
  ['/stylish-text-generator', 'Stylish text', Type],
  ['/nickname-symbols', 'Nickname symbols', Shapes],
  ['/roblox-names', 'Roblox names', Gamepad2],
  ['/favorites', 'Saved picks', Heart],
];

export default function HomeExploreAside() {
  return <nav className="tn-generator-shortcuts" aria-label="Explore tools">
    {shortcuts.map(([to, label, Icon]) => (
      <Link key={to} to={to}>
        <Icon aria-hidden="true" strokeWidth={1.65}/>
        <span>{label}</span>
        <ArrowRight aria-hidden="true"/>
      </Link>
    ))}
  </nav>;
}
