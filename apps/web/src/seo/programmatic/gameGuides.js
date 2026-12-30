const duoGenerator = { slug: 'duo-name-generator', title: 'Duo Name Generator' };
const clanGenerator = { slug: 'clan-name-generator', title: 'Clan Name Generator' };

// Each collection keeps its existing URL and name pool. Sibling links use game-local keywords.
export const gameGuides = {
  'roblox/rivals': {
    title: 'Tryhard Names for Roblox Rivals - Solo & Duo Ideas',
    h1: 'Tryhard Names for Roblox Rivals',
    description: 'Find a Roblox Rivals name for duels, fast movement or a matching duo. Compare RushLens, QuickParry and SlideTrace, then generate a fresh set.',
    heading: 'Rivals username ideas',
    lead: 'RushLens closes the gap, SlideTrace plays the angle and QuickParry waits for the counter. Which sounds like your opening move?',
    next: ['tryhard', 'cool', 'funny'],
    sections: [
      { title: 'Turn a duel into a two-word name', content: [
        'Fast opener: pair movement with aim. DashScope puts the dash first. Swap Scope for Duel and DashDuel still fits when you change weapons.',
        'Patient player: name the moment you wait for. PeekTempo is about timing a peek, while LastParry sounds like a save at the end of a close round.',
        'Aim practice: FlickRoute combines a shot with a path. Use Flick as the short callout and change the second word to suit your partner.',
      ] },
      { title: 'Matching names for a Rivals duo', content: 'Try AimRelay and DashRelay. Both end with the same word, but a teammate can call Aim or Dash without confusion. For opposite roles, pair RushAngle with LastParry. One starts the fight and the other finishes it.' },
    ],
    faqs: [
      { question: 'What is a short tryhard name for Roblox Rivals?', answer: 'Try SnapDuel or RushLens for eight letters. For something shorter, take the first word of TapOrbit and pair it with a single syllable, like TapRun.' },
      { question: 'Does a Rivals name have to include Roblox or RIVALS?', answer: 'A tag like SlideTrace already suggests a play style. Leaving the game out makes the same nickname easier to reuse with friends in another experience.' },
      { question: 'Are these Roblox usernames available?', answer: 'These are ideas, not live availability checks. Check the exact spelling on Roblox. If RailDash is taken, keep Rail and try RailPeek or RailTrace.' },
    ],
  },
  'general/best': {
    title: '16 Best Gaming Names: Our Gamertag Picks',
    h1: '16 Best Gaming Names and Why We Picked Them',
    description: 'Our pick for voice chat is Alden. For a duo, try NightSail and TideSong. Compare 16 handpicked gamertags by sound, spelling and how they look in a lobby.',
    heading: 'Our 16 gamertag picks',
    lead: 'CopperFox is our all-round pick. It gives you a clear image for a profile, a one-syllable nickname for voice chat and a spelling that still reads well as copperfox.',
    next: ['4-letter', 'pro', 'cool'],
    tools: [duoGenerator, clanGenerator],
    sections: [
      { title: 'Alden, CopperFox or Velori?', content: [
        'For voice chat, we prefer Alden. Say "Alden, cover me" and the whole name fits in two beats. Rushlight is just as short, but "Rush" can sound like an order.',
        'For a profile icon, pick CopperFox. A copper-colored fox gives you both a subject and a palette. OrbitInk is our alternative for a simple black ring around a dot.',
        'For a character you play across games, try Velori. It leaves the class open. Emberfall is our pick for a fire mage, but it loses some of its charm when you switch to a goalkeeper.',
      ] },
      { title: 'How we would name a duo and a clan', content: [
        'NightSail and TideSong share a nautical theme. Call them Night and Tide on voice. Compare that with NightSail and NightSong, where both players might answer to Night.',
        'For a clan, move the theme into the group name. Northstar becomes Northstar Crew, leaving Alden and Marlow free to keep their own tags.',
      ] },
    ],
    faqs: [
      { question: 'Are these the most popular gaming names?', answer: 'This is an editorial shortlist, not a popularity ranking. We looked for names that are easy to call out, read in lowercase or picture as an icon.' },
      { question: 'What if CopperFox is taken?', answer: 'Keep Fox if friends already call you that. Try EmberFox or CoralFox. To keep the color instead, try CopperKite. Check the exact spelling on your platform before switching.' },
    ],
  },
  'general/3-letter': {
    title: '3 Letter Names - Short Username & Gamertag Generator',
    h1: '3 Letter Gaming Names',
    description: 'Generate three-letter usernames and gamertags without numbers or symbols. Compare short names like ZIP, RIO and INK, with matching ideas for duos.',
    heading: 'Three letters, one callout',
    lead: 'ZIP has a sharp ending, RIO has two beats and INK sounds like a word. Each base is exactly three letters.',
    next: ['4-letter', 'cool', 'anime'],
    sections: [
      { title: 'Pick a three-letter name you can say', content: [
        'For a fast call, compare ZIP and JET. Both take one beat, but the P and T give each a distinct finish.',
        'For something softer, compare RIO and HUE. If friends keep spelling HUE out loud, try a familiar word like SUN.',
        'For a team abbreviation, start with a phrase. Last Unit X becomes LUX. You can say it as a word or keep the initials on your profile.',
      ] },
      { title: 'Matching three-letter tags', content: 'Try AIR and JET for a flight theme or TEA and MUD for a messy duo. Matching the theme instead of the first two letters helps teammates spot the right name quickly.' },
    ],
    faqs: [
      { question: 'How do I keep a username three letters if it is taken?', answer: 'Replace one letter instead of adding a digit. Try ZIP, ZAP or ZEN. Availability depends on the service, so check the final spelling there.' },
      { question: 'Does a framed name still count as three letters?', answer: 'The base ZIP has three letters. A star on either side adds two more characters. Keep the plain version for a strict three-character field.' },
    ],
  },
  'general/4-letter': {
    title: '4 Letter Names - Short Username & Gamertag Generator',
    h1: '4 Letter Gaming Names',
    description: 'Generate four-letter names for games, profiles and duos. Browse clean usernames like Flux, Mira and Rook, with every base kept to four letters.',
    heading: 'Four-letter usernames without numbers',
    lead: 'Compare a one-beat word like Flux with a two-beat name like Mira. Both take the same space in a four-letter field.',
    next: ['3-letter', 'pro', 'cool'],
    sections: [
      { title: 'Choose a rhythm before a spelling', content: [
        'One beat: Flux, Rook and Volt end on a consonant. Put each into a short call like "Cover Volt" and listen for the last sound.',
        'Two beats: Zuri, Mira and Nori end on a vowel. Pair Mira with Nori for similar rhythm and different opening sounds.',
        'Four letters, two meanings: pair Echo with Coda for a music theme, or Rook with Pike for a team that likes strategy games.',
      ] },
      { title: 'Expand a three-letter tag by one letter', content: 'Turn AIR into Lair or add an E to the end of COD for Code. A letter at the beginning changes how teammates call you; an ending often keeps the old nickname recognizable.' },
    ],
    faqs: [
      { question: 'What is a clean four-letter gamertag?', answer: 'Try Kite for a familiar word or Kelm for an invented sound. Neither needs digits, a separator or a clan prefix.' },
      { question: 'Can I make a four-letter name from my initials?', answer: 'Take two initials and insert a vowel pair. RK becomes Rook and VN becomes Vain. Check availability before changing an account name.' },
    ],
  },
  'cs2/cool': {
    title: 'Cool CS2 Names for Steam & Counter-Strike 2',
    h1: 'Cool CS2 Names',
    description: 'Find a Counter-Strike 2 nickname inspired by utility, maps and clutch plays. Compare SmokeRing, ChromeFlash and IronSight for your Steam profile.',
    heading: 'CS2 nicknames by play style',
    lead: 'Pick a utility name for a support player, a sightline for an AWPer or a route for a lurker.',
    next: ['one-word', '3-letter', 'pro'],
    sections: [
      { title: 'Try your Steam name in a team call', content: [
        'Utility: SmokeRing has a natural shortcut, Ring. That leaves "smoke" free for an actual grenade call.',
        'Long angles: IronSight feels deliberate while LongPeek suggests a fight. Say "Iron has the angle" and compare that with "Long has the angle".',
        'Lurking: Underpass looks good on a profile, but it can sound like a location. CornerTurn keeps the route theme and shortens to Turn.',
      ] },
      { title: 'A matching pair for a CS2 stack', content: 'Try ChromeFlash and SteelMint for a metal theme. Chrome and Mint sound different in a busy round, and the full names still look related on Steam.' },
    ],
    faqs: [
      { question: 'What is a cool CS2 name for a support player?', answer: 'Try PopFlash, QuickKit or SmokeRing. Pick the one with a short form your team does not already use as a callout.' },
      { question: 'Should I put my CS2 role in my Steam name?', answer: 'A name like WallEcho leaves the role open. If you switch between support and entry, choose a shared detail like a sound or a color instead of naming one weapon.' },
    ],
  },
  'cs2/one-word': {
    title: 'One-Word CS2 Names for Counter-Strike 2',
    h1: 'One-Word CS2 Names',
    description: 'Choose a single-word CS2 nickname for Steam. Compare short calls like Bolt with longer words like Rampart and Vantage, without digits or separators.',
    heading: 'Single words for a clear voice call',
    lead: 'A single word can be quick like Sweep or slower like Caliper. Start with how it sounds in a round.',
    next: ['cool', '3-letter', 'og'],
    sections: [{ title: 'Separate a name from a command', content: [
      'Defuse makes a memorable Steam name, but "Defuse now" could be a command or a call to a player. Try Rattle for a sound that rarely comes up in instructions.',
      'Compare Bolt and Cartridge for a weapon theme. Bolt fits a fast exchange. Cartridge gives friends the option of calling you Cart.',
      'Vantage and Rampart both suggest holding ground. Pair them if two teammates like the same theme without matching prefixes.',
    ] }],
    faqs: [{ question: 'What is a one-word alternative to a long CS2 tag?', answer: 'Trim ChromeFlash to Chrome or turn IronSight into Vantage. Keep the part that describes your play instead of removing random vowels.' }],
  },
  'cs2/3-letter': {
    title: '3 Letter CS2 Names - Short Steam Nicknames',
    h1: '3 Letter CS2 Names',
    description: 'Compare three-letter CS2 names such as KIT, FOG and TAP. Generate short tags for your stack and check which ones sound distinct in voice chat.',
    heading: 'Short CS2 tags for a stack',
    lead: 'KIT looks compact in a scoreboard. FOG keeps the utility theme without sounding like a request for equipment.',
    next: ['one-word', 'cool', 'pro'],
    sections: [{ title: 'Test three letters against common calls', content: [
      'Say "MID is clear". If your name is MID, the sentence can mean two things. Try RIG for a short tag with a similar vowel.',
      'For a duo, try MAG and POP. One names the equipment and the other the sound, so the names fit without sharing a syllable.',
      'For a trio, compare RAM, RED and RIG with TAP, BAY and FOG. The second group has three distinct opening sounds.',
    ] }],
    faqs: [{ question: 'Can I use my three-letter team tag as a nickname?', answer: 'You can use it as inspiration. If everyone uses the same initials, give each player a different spoken nickname so calls stay clear.' }],
  },
  'minecraft/pvp': {
    title: 'Minecraft PvP Names for Duels & Combat',
    h1: 'Minecraft PvP Names for Duels & Combat',
    description: 'Find a Minecraft PvP name for sword duels, axe fights or bow combos. Compare PearlCut, AxeTap and RodCombo, then copy a name or try a variation.',
    heading: 'PvP usernames by fighting style',
    lead: 'AxeTap calls out a weapon. HitReset points to a technique. StrafeCrit puts movement first.',
    next: ['bedwars', 'og', 'smp'],
    sections: [{
      title: 'Turn a duel into a username',
      content: [
        'For close fights, pair an item with a quick action. SwordArc becomes AxeArc when you swap weapons, or SwordTap when you change the hit.',
        'For a bow duel, name the moment between shots. BowSwap suggests a quick switch, while BowStep suggests dodging the return shot.',
        'For a clutch, start with the escape. PearlCut and QuickTotem make a good duo because each player has a different save.',
      ],
    }],
    faqs: [
      { question: 'What is a short Minecraft PvP name for a sword player?', answer: 'AxeTap is six letters but points to an axe. For a sword main, try CutTap or BladeArc. Say the first syllable in a callout to see which one sticks.' },
      { question: 'Can I use the same PvP name for BedWars?', answer: 'Yes. Keep Pearl as the shared part and try PearlCut for duels or PearlRoute for bridge fights. For one account across both modes, PearlCut works without a mode suffix.' },
    ],
  },
  'minecraft/bedwars': {
    title: 'Minecraft BedWars Names for Rushers & Duos',
    h1: 'Minecraft BedWars Names for Rushers & Duos',
    description: 'Pick a BedWars username for rushing, bridging or defending. Compare WoolRush and GenWatch, build a matching duo and copy your favorite.',
    heading: 'BedWars names for each team role',
    lead: 'Try ShearDash for the first push, VoidCatch for a bridge save or TrapPing for the player watching base.',
    next: ['pvp', 'smp', 'cool'],
    sections: [{
      title: 'Match a duo without confusing the callouts',
      content: [
        'One player attacks, one holds base: pair WoolRush with GenWatch. The first words stay distinct when a teammate calls for help.',
        'For two bridge players, share the ending instead. GapRush and WoolRush sound related, but Gap and Wool are easy to tell apart.',
        'For a full squad, name four stops along a rush: ForgeSplit, BridgeGap, MidEmerald and BedBreach.',
      ],
    }],
    faqs: [{ question: 'What is a BedWars name for someone who saves bad jumps?', answer: 'VoidCatch describes the fall and BlockClutch describes the save. For a shorter twist, keep the action and try WoolSave.' }],
  },
  'roblox/rp': {
    title: 'Roblox RP Names for Families, School & Towns',
    h1: 'Roblox RP Names for Families, School and Towns',
    description: 'Pair Piper Vale and Mia Vale as siblings, or play NurseFern at school. Copy 16 Roblox roleplay names and turn one surname into a whole family.',
    heading: '16 Roblox roleplay names to copy',
    lead: 'Playing siblings? Start with PiperVale and change MiaMeadows to MiaVale. Playing classmates? Keep the two surnames and make Piper and Mia neighbors instead.',
    next: ['cute', 'avatar', 'aesthetic'],
    tools: [duoGenerator],
    sections: [
      { title: 'Build the Vale family from three names', content: [
        'Split PiperVale into Piper Vale. Keep Vale as the family name and borrow Rowan from CoachRowan for an older sibling, Rowan Vale.',
        'For a parent who runs the bakery, turn BakerLily into Lily Vale. Use "Lily Vale" at home and "Baker Lily" at the counter. Piper and Rowan can still call her Mom.',
      ] },
      { title: 'Give two friends a scene to play', content: [
        'School: CoachRowan sends a player with a twisted ankle to NurseFern. If the coach is also the older Vale sibling, use Coach Vale at practice and Rowan Vale at home.',
        'Town: MayorJules needs PilotFinn to fly in supplies. For a mystery, swap the pilot for AgentQuill and make the missing cargo the first clue.',
      ] },
    ],
    faqs: [
      { question: 'What is a good Roblox RP name for a town story?', answer: 'BakerLily tells other players where to find your character. For a character who changes jobs often, try MiaMeadows and put the job in the role description.' },
      { question: 'Should my RP name be my Roblox username?', answer: 'A character name can stay inside the story. If the experience offers a roleplay name field, try the character there before changing anything on your account.' },
    ],
  },
  'roblox/tryhard': {
    title: 'Tryhard Roblox Names for Obbies & Speedruns',
    h1: 'Tryhard Roblox Names for Obbies & Speedruns',
    description: 'Find a tryhard Roblox name inspired by jump timing, tower runs and obstacle skips. Copy EdgeWrap or TowerSprint and explore shorter variations.',
    heading: 'Speedrun and obby usernames',
    lead: 'Pick the part of the run you practice most: a wraparound, a shortcut or the last sprint.',
    next: ['rivals', 'cool', 'funny'],
    sections: [{
      title: 'Name the jump or the run',
      content: [
        'For precision, keep the obstacle in front: EdgeWrap, EdgeVault or EdgeHop. Wrap points to a specific move while Hop works for almost any course.',
        'For a time trial, compare TimerCut with StageSkip. One says you chase seconds; the other hints at how you do it.',
      ],
    }],
    faqs: [{ question: 'What if my favorite obby username is taken?', answer: 'Change one game detail first. TowerSprint can become TowerDash for a shorter ending or StageSprint for a different course.' }],
  },
  'roblox/aesthetic': {
    title: 'Lowercase Aesthetic Roblox Usernames',
    h1: 'Lowercase Aesthetic Roblox Usernames',
    description: 'Browse lowercase aesthetic Roblox names in soft floral, vintage photo and journal styles. Compare linenmoon, blushfilm and roseatlas side by side.',
    heading: 'Soft lowercase name ideas',
    lead: 'Choose a texture like linen, a shade like mauve or a keepsake like a journal.',
    next: ['soft', 'cute', 'rp'],
    sections: [{
      title: 'Keep two words readable in lowercase',
      content: [
        'For a floral look, start with a plant and change the object: roseatlas, rosefilm, rosenote. Atlas gives the name a travel theme.',
        'For a photo theme, compare blushfilm with rainprint. The first feels warm and pink, the second fits a grey outfit.',
        'Read the join between words. In mauvefern the f marks a clear break, while fernnote repeats the n. Try petalnote if that slows you down.',
      ],
    }],
    faqs: [{ question: 'How can friends make matching aesthetic names?', answer: 'Use the same second word and separate colors: lilacfilm, blushfilm and bluefilm. Each friend gets a different short name in chat.' }],
  },
  'roblox/cool': {
    title: 'Cool Roblox Names for Builders & Racers',
    h1: 'Cool Roblox Names for Builders & Racers',
    description: 'Pick a Roblox username for a workshop, racing crew or city avatar. Compare CopperGear, RailRocket and SkyWorkshop and make a crew variation.',
    heading: 'Names for builds, vehicles and city maps',
    lead: 'Choose a material for a builder, a route for a racer or a color for an avatar.',
    next: ['tryhard', 'avatar', 'rp'],
    sections: [{
      title: 'Give a build and its driver different names',
      content: [
        'Use SkyWorkshop for the garage and CopperGear for the mechanic. To keep both under one theme, try CopperWorks and CopperGear.',
        'Pair RailRocket with RoofSurfer for a city race. Each player gets a different route and a distinct first word.',
      ],
    }],
    faqs: [{ question: 'What is a cool Roblox name that works across games?', answer: 'PixelShift fits building and racing because it describes both a visual effect and movement. CyanPulse ties the name to a color instead of one map.' }],
  },
  'roblox/funny': {
    title: 'Funny Roblox Display Names for Avatar Jokes',
    h1: 'Funny Roblox Display Names for Avatar Jokes',
    description: 'Match a funny Roblox display name to an outfit, a missed jump or a roleplay gag. Try BaconSocks, ChairExpert or WrongDoor with a friend.',
    heading: 'Short jokes for outfits and obbies',
    lead: 'Decide whether the punchline comes from your avatar, a mistake or the friend standing next to you.',
    next: ['avatar', 'rp', 'cool'],
    sections: [{
      title: 'Set up the joke before you type in chat',
      content: [
        'Outfit joke: use BananaHat with formal clothes. The more serious the rest of the outfit looks, the better the contrast.',
        'Obby joke: OopsIJumped works before a fall. RespawnTax works after the fifth one.',
        'Duo joke: pair WrongDoor with RightHouse. Either player can lead the way and the joke still works.',
      ],
    }],
    faqs: [{ question: 'How do I keep a funny display name readable?', answer: 'Capitalize the start of each word in a tiny sentence like WearsATable. If a friend cannot spot the joke at a glance, drop a word before adding symbols.' }],
  },
  'valorant/sweaty': {
    title: 'Sweaty Valorant Names for Ranked & Entry Fraggers',
    h1: 'Sweaty Valorant Names for Ranked',
    description: 'Compare sweaty Valorant names for fast entries, sharp peeks and instant trades. Copy TapDebt, SiteCrash or SnapTrade and find a short callout.',
    heading: 'Ranked names by opening move',
    lead: 'Pick the first action of the round: FlashCut for setup, WideFlick for the swing or SnapTrade for the follow-up.',
    next: ['tryhard', 'aim', 'clean'],
    sections: [{
      title: 'Test the name in a five-player callout',
      content: [
        'Entry: SiteCrash sounds aggressive, but "Site" alone could be a location. Ask teammates to use Crash as the short form.',
        'Trade: pair EntryFee with TapDebt. Fee and Debt keep the joke together without giving both players the same nickname.',
        'Aim: compare WideFlick and RedSwing. Flick describes the shot, Swing describes how you took the fight.',
      ],
    }],
    faqs: [{ question: 'What is a sweaty Valorant name without numbers?', answer: 'Try DryPeek, EcoFang or DuelTax. If another player in your stack already goes by Peek, switch to Fang or Tax so the calls stay distinct.' }],
  },
  'valorant/tryhard': {
    title: 'Tryhard Valorant Names for Retakes & Clutches',
    h1: 'Tryhard Valorant Names for Retakes & Clutches',
    description: 'Find a tryhard Valorant name for a lurker, anchor or clutch player. Compare FlankCheck, FastRetake and LastBullet and build a matching duo.',
    heading: 'Names for the last seconds of a round',
    lead: 'Choose the part you play after the opening duel: hold an angle, watch the flank or retake the site.',
    next: ['sweaty', 'tactical', 'pro'],
    sections: [{
      title: 'Build a name around a late-round decision',
      content: [
        'Alone on site: LastBullet tells a tiny story. OneDuel is shorter and puts the focus on the opponent.',
        'Playing with a partner: FlankCheck watches the back while FastRetake goes first. Shorten those to Check and Fast for voice.',
        'Holding an angle: AngleTax hints that every peek costs something. Swap the last word for Hold if you prefer a quieter name.',
      ],
    }],
    faqs: [{ question: 'Which tryhard name works if I change agents?', answer: 'Crossfire and AceRoute describe a play rather than an ability. They still fit when you move from duelist to controller.' }],
  },
  'cod/funny': {
    title: '16 Funny COD Names for Warzone Duos & Squads',
    h1: 'Funny COD Names for Warzone and Multiplayer',
    description: 'Pair GulagTourist with BuyMeBack or go solo as UAVegan. Copy 16 funny Call of Duty names, from seven-letter puns to a four-player Warzone joke.',
    heading: '16 funny Call of Duty names to copy',
    lead: 'Give NeedPlates to the teammate who always asks for armor and LootTax to the one who takes the last plate. For a solo queue joke, ProneAlone needs no partner.',
    next: ['cool', 'sweaty', 'tryhard'],
    tools: [duoGenerator, clanGenerator],
    sections: [
      { title: 'One bad Warzone rotation, four squad names', content: [
        'Start with a duo: GulagTourist takes another trip and BuyMeBack sends the bill. If "buy me back" already gets yelled every match, rename the second player GulagSponsor.',
        'Add PingMyKeys as the driver and LostInGas as the passenger. Now the squad has a reason for missing the circle. For a shared clan name, try Last Circle Taxi.',
      ] },
      { title: 'Turn a multiplayer mistake into a solo tag', content: [
        'FlashMyself is the pick for a player who blinds themselves on entry. If the whole team caught it, change one word to make FlashMySquad.',
        'WrongLoadout works for a sniper who spawns with a shotgun. For the teammate who brought the right gun and still missed, go with MissedAgain.',
      ] },
    ],
    faqs: [
      { question: 'What is a short funny COD name?', answer: 'UAVegan packs a UAV joke into seven letters. LootTax is the same length and works even when your squad never calls in a streak.' },
      { question: 'How do we name a trio for Warzone?', answer: 'Try PingMyKeys, LostInGas and BuyMeBack. The names tell a three-part story without requiring a shared prefix.' },
    ],
  },
  'cod/sweaty': {
    title: 'Sweaty COD Names for Warzone & Ranked Play',
    h1: 'Sweaty COD Names for Warzone & Ranked Play',
    description: 'Browse sweaty Call of Duty names for movement, quickscopes and objective pushes. Pick SlideCancel, HillBreak or PlateTax and try a shorter version.',
    heading: 'Movement and objective names',
    lead: 'Start with a slide, a shot or the moment your team breaks into the hill.',
    next: ['tryhard', 'pro', 'cool'],
    sections: [{
      title: 'Narrow the name to one play',
      content: [
        'For movement, TacSprint names the approach. DropShot names the finish. Try SprintShot if you want both ideas in one tag.',
        'For respawn modes, HillBreak points to an objective push while SpawnFlip tells the story of a route behind the other team.',
        'For Warzone, use PlateTax for pressure from range or StimPush for a fast close fight.',
      ],
    }],
    faqs: [{ question: 'How do I shorten a sweaty COD name for voice chat?', answer: 'Keep the part your teammates actually say. RecoilSnap becomes Snap, while StreakFeed becomes Streak. Avoid short forms that sound like your usual commands.' }],
  },
  'cod/cool': {
    title: 'Cool COD Names & Call Signs for Warzone',
    h1: 'Cool COD Names & Call Signs for Warzone',
    description: 'Pick a cool Call of Duty name inspired by radio calls, aircraft and loadouts. Compare ColdBrass, JetFuel and RadarWave and create a squad theme.',
    heading: 'Call signs for your next squad',
    lead: 'Start with a sound, a material or a flight term. Keep a short word for teammates to call out.',
    next: ['funny', 'sweaty', 'edgy'],
    sections: [{
      title: 'Give a squad a theme without repeating a prefix',
      content: [
        'Flight crew: combine RotorRush, JetFuel and Crosswind. Rotor, Jet and Wind all sound different over a busy channel.',
        'Radio crew: pair SignalBlue with BrassEcho. Switch the second words to make SignalEcho and BrassBlue if those suit your colors better.',
      ],
    }],
    faqs: [{ question: 'What is a cool COD name that also fits multiplayer?', answer: 'ColdBrass and DropFlare refer to equipment rather than a particular map. Either can move with you between Warzone and smaller lobbies.' }],
  },
};
