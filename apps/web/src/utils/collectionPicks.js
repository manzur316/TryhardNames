// Editorial order is stable on collection pages. The generator can sample the
// same undecorated names without tying the catalogue to a rendering framework.
function picks(first, second) {
  return [...first.split(' '), ...second.split(' ')];
}

export const collectionPicks = {
  'valorant/sweaty': picks(
    'SplitRush TapDebt RedSwing EcoFang SiteCrash HardClear SnapTrade SpikeHeat',
    'WideFlick DuelTax DryPeek MidSwipe FlashCut EntryFee FragHaste AimSpike'
  ),
  'valorant/funny': picks(
    'SpikeAtHome SaveMyShoes BuyMeSoup IFlashUs BotOnBreak ForgotSmoke KnifeBudget LostInSpawn',
    'PlantParent AimOnLoan WallTester PleasePeek MicOnToast JustOneOrb BlindDate TapWater'
  ),
  'valorant/pro': picks(
    'Rivok Keld Suren Tavio Zinta Orvek Virel Laxo',
    'Trelis Brek Osven Nirok Cadrin Selvo Istril Fenra'
  ),
  'valorant/aesthetic': picks(
    'irisline pearlshade bluedust dawntrace silkwing dewhalo sunhaze opalsky',
    'lucent lilacarc glassrain cirrus faintrose velaria cielwave mintflare'
  ),
  'valorant/cool': picks(
    'ArcRelay Flashpoint SlateWire Jetstream ColdFocus RidgeLine KeenSight SilverRush',
    'VectorSky Switchout SideDoor SunShard BoltLane Offbeat FrostGlass SignalCut'
  ),
  'valorant/tryhard': picks(
    'DashPunish TapQuota FastRetake AimLockout FlankCheck AceRoute RushProof SwingFirst',
    'Crossfire OneDuel AngleTax FrameBreak SiteClaim LastBullet ForceBuy NoReset'
  ),
  'valorant/edgy': picks(
    'BlackIris GraveSignal HexSight RustMoon NightSplint Wane RiftMoth PitchWire',
    'StaticRot SootMask DeepScar DuskVow BriarEye GrimLatch InkFang HollowStep'
  ),
  'valorant/clean': picks(
    'Lune Aero Cairn Lucen Valeo Rian Sorel Elva',
    'Melo Kest Fenn Neral Ovia Rusk Liso Sena'
  ),
  'valorant/tactical': picks(
    'CrossHold LurkPath AnchorPoint SiteRead DeepSmoke BreachLine LatePivot AngleGuard',
    'FlankWatch MapSense SlowTake SplitCall ExitPlan TightStack QuietTrade MidControl'
  ),
  'valorant/jett': picks(
    'Slipwind CloudKnife SkyDart Crossgust Updraft GaleStep Tailspin SwiftEdge',
    'DashPast WindShear Feathertip LightSlice AirDrift Stormlift BladeRush KiteTurn'
  ),
  'valorant/reyna': picks(
    'SoulBloom Dismissed VioletFang Leerless CrownGaze EmpressOrb PlumHex DuelThirst',
    'LastReign AuraDrain NightFeast RoyalShade Vespera OrbHunt ShadeQueen SoulTithe'
  ),
  'valorant/chamber': picks(
    'GoldDial FinePrint GiltScope SuedeAim DressWatch VelvetBolt Cufflink Monocle',
    'ParisMark RareCaliber SuaveShot HauteSight SilkTrigger SwissGlass SatinTap ValetAce'
  ),
  'valorant/radiant': picks(
    'Crest ZenithArc NobleFlare Gilded SummitRay Risebound Halion Luzar',
    'Auric FirstLight ShinePeak Sunlit PrismRank Gleam HighCrown Alteri'
  ),
  'valorant/aim': picks(
    'Pinpoint DotChase WristSnap TapTempo PixelLine FirstBurst StillHand TrackStar',
    'FlickMeter FineAim TrueCenter DeadLevel ResetArc SightMark TapTheory CalmClick'
  ),
  'valorant/vct': picks(
    'Merix Ardin Vanto Cleon Roxel Daven Silek Timro',
    'Uvin Rivet Kelso Brin Oriel Caldo Zarek Faro'
  ),

  'fortnite/3-letter': picks(
    'Zuv Koa Vey Rux Tyo Fyn Avo Zek',
    'Yor Oxi Lue Nym Jat Cev Bax Piq'
  ),
  'fortnite/4-letter': picks(
    'Ryvo Tavi Kenz Zilo Oryx Nexo Vail Juno',
    'Lusk Eiko Vonn Ralo Tevi Nuro Haze Zyvu'
  ),
  'fortnite/duo': picks(
    'StormScout RiftRise HighAnchor LootLeft SkySpark ZoneNorth RushFirst EchoDay',
    'PalmPush RampPeak DustRed BoxBolt TiltDash VaultGold ChugChill CloudSun'
  ),
  'fortnite/clan': picks(
    'StormRelay RiftPatrol LastLanding VaultUnion RampDistrict PeakCircuit ZoneRovers DropFleet',
    'HighCouncil CrownCorps SkyAssembly IslandUnit DustDivision BoxBrigade RailRunners ConeLeague'
  ),
  'fortnite/symbols': picks(
    'RiftRay SkyLoop MistEdit StormVeil OpalDrop ZoneDash FrostTilt NightGlide',
    'BluePulse LakeRush NeonDust PalmAir CrownMint HushRamp AeroBox GlideRune'
  ),
  'fortnite/sweaty': picks(
    'EditRush PieceThief ConeCheck FastTarp BoxTax PumpTiming RampFlip ZonePressure',
    'MatDrain TripleEdit FloorSnatch PeakBuild WallClaim CrankRate HeightBite TileSnap'
  ),
  'fortnite/funny': picks(
    'BushManager MissedMyBus FloorPizza LostMyCrown BoxOfSocks AllOutOfMats RampCamp FellAgain',
    'RentDue NoBuildBill BarrelHugger StormPicnic LootGoblet FishForHire WrongEmote WaitForMe'
  ),
  'fortnite/pro': picks(
    'Tesso Kevar Malvo Etrin Zevi Ridon Avik Soren',
    'Delro Kovae Setri Nivan Prilo Cavor Rello Wenik'
  ),
  'fortnite/og': picks(
    'DustyHill RustBucket SaltySky Lodge Tilt Ridge Haystack Grease',
    'Moisty Pines Factory Outpost Meadow OldQuarry Storefront Campfire'
  ),
  'fortnite/cool': picks(
    'StormSail NeonRamp ChromeCoast BlueGlider Riftside IceCrown SkyCanvas LakeLoot',
    'GoldTide AirPocket DropLine CometRide Driftboard RainPilot SunVault TurboPalm'
  ),
  'fortnite/tryhard': picks(
    'LowGround QuadBuild AnglePiece QuickCone LayerSwap WallReplace StackMats EndZone',
    'FullBox HeightHold StormChaser EditChain PumpCharge TileOwner RampRetake LastCircle'
  ),

  'roblox/cute': picks(
    'PeachPaws BerryBun BobaBug KittenCake MiniMuffin HoneyPuff Pipkin PandaPear',
    'PuffinPie WaffleCub ButtonBee MelonDuck CocoaChip TinyTaro MochiMouse JellyOtter'
  ),
  'roblox/soft': picks(
    'oatmilk mallowmist cozyfern hushpetal peachmilk cloudlet woollymint frothie',
    'pillowplum babybirch milkydew figmousse cottonbay creamytea napclub softsprig'
  ),
  'roblox/aesthetic': picks(
    'linenmoon mauvefern honeyglass blushfilm ivyribbon bluemeadow roseatlas paleorchid',
    'rainprint pearlroom petalnote starjournal hazelpoem lunarveil ivoryhour mistypages'
  ),
  'roblox/anime': picks(
    'BentoHero MikanFox HanaRibbon SailorKoi KumoCafe YukiPlush NoriCharm MochiMage',
    'TanukiTea UmeMask SakuraInk ShrineCat SoraBells PetalRonin DangoClub KitsuneCap'
  ),
  'roblox/tiktok': picks(
    'ObbyLoop ClipClover CutByRue MintMontage LilacLens PixieFrame PlumReplay StyledByRin',
    'VibeTakes CherryCut SunnyClips OutfitLoop TeaOnTape ZoomBerry StudioFawn TrendToast'
  ),
  'roblox/avatar': picks(
    'DenimDoll PastelBoots RibbonElf CheckeredCap PearlHood PinkVisor SilverFit VelvetAntler',
    'PaperCrown BerryBeret GreenBeanie SkySneaks GothicLace PocketCape SatinSprite CopperCurls'
  ),
  'roblox/rp': picks(
    'BakerLily RangerOren NurseFern WillowScribe MayorJules PilotFinn CaptainRue PiperVale',
    'TutorHazel KeeperIvy AstraKnight AgentQuill CoachRowan PrinceEli GroveScout MiaMeadows'
  ),
  'roblox/cool': picks(
    'CopperGear ObbyOrbit PixelShift RailRocket VoltSkater InkRocket CircuitCat RoofSurfer',
    'BrickRunner CyanPulse SkyWorkshop UrbanSpark TurboCuboid ArcadeMoth RuneRacer KitePark'
  ),
  'roblox/rivals': picks(
    'RushLens SlideTrace QuickParry PeekTempo DashScope RailDash FlickRoute AimRelay',
    'JumpRead BlockBurst SnapDuel RushAngle LastParry TapOrbit VolleyRush StrafeLine'
  ),
  'roblox/tryhard': picks(
    'StageSkip TowerSprint EdgeWrap LavaDodger ObbyDash FirstSpawn VaultClear SpeedPad',
    'ParkourFox Checkpoint HardJump TowerClimb QuickReset TimerCut TightTurn StudLeap'
  ),
  'roblox/funny': picks(
    'BaconSocks LostMyLegs OopsIJumped BananaHat ChairExpert RespawnTax ToasterPet MyPetRock',
    'AFKPotato WrongDoor WearsATable FlatTaco JumpForSoup SorryIClick ToastWizard OofAgain'
  ),

  'minecraft/smp': picks(
    'MossMayor BirchBard OakHamlet BeeKeeper RedRoof PondScout TurnipTrader SpawnScribe',
    'RailMason TownBell MapMaker WillowPost CloverMill ChimneyFox VineBridge SpruceGuild'
  ),
  'minecraft/survival': picks(
    'FernForager CoalLamp FoxDen WheatTrail FlintScout HearthOak StonePantry MossCottage',
    'BirchBaker LogRaft RiverFisher CopperCamp CiderGrove WoolTrader CandleCave PineShelter'
  ),
  'minecraft/pvp': picks(
    'PearlCut AxeTap RodCombo LavaCast SwordArc HitReset StrafeCrit QuickTotem',
    'IronRush BowSwap Knockback ShieldDrop PotSplash GemStrike TickEdge FlintFlick'
  ),
  'minecraft/bedwars': picks(
    'WoolRush BedBreach BridgeGap GenWatch ShearDash VoidCatch FireJump TrapPing',
    'MidEmerald ClayShield ForgeSplit BlockClutch BedTrade GapRush PearlRoute SharpBuy'
  ),
  'minecraft/medieval': picks(
    'AlderKnight SirBram ValeWarden ThornKeep FlintSquire BriarCrest RowanForge ElmArcher',
    'BannerSmith LadyWren MossAbbey StoneBaron GaleScribe WyvernHill OathTower IronBard'
  ),
  'minecraft/og': picks(
    'Gravel Spruce Torch Flint Slab Shovel Cobble Spawner',
    'Sapling Tundra Ore GravelPit Redstone Farlands Saddle Bedrock'
  ),
  'minecraft/cool': picks(
    'EnderTrail DeepSlate AmethystBay Glowvine BasaltRun FrostCavern MineOrbit BlazeGlass',
    'CrystalCart IceTunnel SkyIsle BeaconRise PrismBrick ObsidianKey SandTemple LapisWing'
  ),
  'minecraft/brandable': picks(
    'Oakora Cavelo Redvale Flintic Mycelin Terren Mosswick Lumite',
    'Weldin Cobblin Axorin Peblo Voxelby Bramblet Quarzi Timberly'
  ),

  'cs2/one-word': picks(
    'Rampart Cartridge Shutter Breach Shrapnel Trigger Vantage Sweep',
    'Cobblestone Caliper Alley Flare Pavement Bolt Rattle Defuse'
  ),
  'cs2/og': picks(
    'Dust Vent Scope Bombsite Tunnel Inferno Mirage Ramp',
    'Cache Catwalk Aztec Depot Mill Bunker Office LongHall'
  ),
  'cs2/pro': picks(
    'Vesk Tavin Bolen Ralk Sivar Drex Olven Remek',
    'Korso Ivren Pavo Drenna Varko Teln Odrik Havik'
  ),
  'cs2/cool': picks(
    'SmokeRing ChromeFlash Underpass IronSight BackPlat CornerTurn TrainYard SteelMint',
    'PopFlash StoneArch LongPeek BlueBarrel DesertRain QuickKit WallEcho HeatMap'
  ),
  'cs2/edgy': picks(
    'DreadSmoke Charred TinMask BlackFuse LowLight AshTunnel StaticFang DireScope',
    'NightKit DeadAir BitterDust CrowFlash PaleRound RustBelt ShroudPit FogDealer'
  ),
  'cs2/3-letter': picks(
    'KIT RAM CAT PIT FOG MAG POP MID',
    'BAY RIG HUT TAP BOX RED BAN ARC'
  ),
  'cs2/brandable': picks(
    'Calibro Brevik Dustral Recoilux Korvin Nadel Gravo Tacren',
    'Ignel Torsen Apertis Velrik Ashko Flintor Ventis Cindro'
  ),

  'apex/movement': picks(
    'WallBounce NeoSlide ZipKick AirStrafe SuperGlide RailHop LedgeDash BunnyStep',
    'MantleJump GlideArc PadLaunch Lurch Rollout QuickClimb RopeSwing SurfTurn'
  ),
  'apex/predator': picks(
    'RedTalon HuntCrest HighProwl EmberClaw LeadPack TopFang RankStalk SaberPeak',
    'WolfBanner EagleSense AlphaTrail CrimsonEye CrownHawk Pincer GoldRaptor PeakHowl'
  ),
  'apex/sweaty': picks(
    'ArmorSwap BeamTax ShieldCrack FastBat ZipPush RingChoke TapStrafe SwingStack',
    'LootDeny FullBeam DoorKick ThirdParty OneClip KnockChain CellRush EndRing'
  ),
  'apex/pro': picks(
    'Revos Larek Tersin Belka Cyral Axen Veldan Oskel',
    'Kerix Ivalo Faron Sevik Navro Mivon Delkin Zolin'
  ),
  'apex/cool': picks(
    'Skyhook CanyonGlide RiftRunner PulseWing HaloDrop JetTrail ArcSpark OrbitShift',
    'RingDrift LavaSurge CloudKick SteelBanner EchoRidge IceBeacon GoldWing MoonSlide'
  ),
  'apex/tryhard': picks(
    'DropContest BoxSwap DeepRotate Gatekeep ZoneSnare ArmorBreak PushCall SquadChase',
    'CrateRush RingHold SlideBeam BannerGrab BatCancel HighGround CrossBeam LastSquad'
  ),
  'apex/edgy': picks(
    'RiftScar SmokeClaw HollowRing VileCurrent DarkBeacon AshOrbit WornBanner StormFang',
    'HexDrop NightVault DuskArmor GrimScan ColdSignal BoneRidge VenomTrail CinderVeil'
  ),

  'gta-rp/realistic': picks(
    'NinaHolt DeanMercer VeraPike TobyBennett MayaKeene RuthHayes CalBrooks EliWatts',
    'LukeDawes IrisVega TessBarker LeonWard AdamFinch AdaCastro NoelPierce MaraEllis'
  ),
  'gta-rp/mafia': picks(
    'DarioSarti NinaRizzo EnzoCarli BrunoSerra AldoVieri LiaRomano MarcoGallo ElenaConti',
    'GinoFerri RinaCosta ToniSala SilvioAtti LeoMarini AdaGreco NicoValli RosaLeoni'
  ),
  'gta-rp/cartel': picks(
    'AlmaReyes DiegoSolis NicoNieves MateoCruz LidiaRubio JulioLara SaraRios IvanPrado',
    'RafaLuna TomasGil LeoSalas VeraRojas MilaOrtega BetoCano HugoTovar ElsaPaz'
  ),
  'gta-rp/luxury': picks(
    'IslaSterling LeonRoyce CoraSinclair FinnMonroe AdeleVale LouisHart EliaLaurent MilesYork',
    'SilasRowe RosaBlaire ArloWest EvaBeaumont LucaBell FloraKerr BeauMorel ClaraWynn'
  ),
  'gta-rp/gang': picks(
    'HarborCrew SouthRail MesaHeights EastRiders AlleyUnion NorthBlocks BayKings ParkCircle',
    'HillClan CurbClub DockRow BrickYard GroveHeads MarketBoys CanalCrew RidgeMob'
  ),
  'gta-rp/street': picks(
    'TyMarsh BlueKenny RedMiles JazzLane KeysMarlow AcePorter NikkiStone VicTurner',
    'RayBanks LexHill JunePark RicoFord JoRyder LouSharp DustyDale KaiPrice'
  ),
  'gta-rp/brandable': picks(
    'VeraLux KitRoy ElioVoss NoraFlint RemyLane MilesAsh AriaBlake ChaseDane',
    'JunoReed LeoFox OttoVance TheaKnox TateWells NashGrey NicoPryce RubyCade'
  ),

  'cod/sweaty': picks(
    'SlideCancel PlateTax RushRoute DropShot SpawnFlip RecoilSnap StreakFeed HillBreak',
    'TacSprint StimPush QuickScope ReloadSkip SnapBurst DoorBash ChainCap FlinchTest'
  ),
  'cod/funny': picks(
    'DadOnComms NeedPlates PingMyKeys MissedAgain LootTax ProneAlone WrongLoadout UAVegan',
    'NoAmmoNana BuyMeBack GulagTourist FlashMyself FragPasta LostInGas CampCounsel RanOutOfTac'
  ),
  'cod/pro': picks(
    'Raldo Krev Talek Brask Salven Vennor Corsen Tyren',
    'Falken Kaven Elrik Viran Drevan Roken Ospen Mael'
  ),
  'cod/cool': picks(
    'RotorRush ColdBrass HighCaliber EmberRadio SandPilot FlightDeck DeltaRain RapidShift',
    'SignalBlue JetFuel Crosswind RadarWave BrassEcho DropFlare ChromeWing CallSign'
  ),
  'cod/tryhard': picks(
    'StreakRush Hardpoint WallBang BreakSpawn FastPlate Gunfight HitMarker RushMid',
    'CloseRange FlankSweep QuarryDrop SprintLine DropLeader CleanBurst HoldHill DoubleTime'
  ),
  'cod/edgy': picks(
    'DeadChannel NightRadio AshTracer DustHowl IronSpecter RustScope BlackRotor ShadeUnit',
    'CinderOps DreadSignal WraithComms HollowShell DarkFlare RavenWatch HazeSquad LastStatic'
  ),

  'league-of-legends/pro': picks(
    'Elrin Sevra Mero Kivon Ruil Isen Tovan Caelo',
    'Vorel Lenik Soven Arven Kirin Dorel Ansel Ziven'
  ),
  'league-of-legends/sweaty': picks(
    'LaneFreeze WaveCrash DiveAngle SmiteRace BuffSteal RoamTax FirstTower WardHop',
    'FlashTrade ManaCheck BaronBait FastRecall RiverClaim LastHit CannonRace KiteRange'
  ),
  'league-of-legends/tryhard': picks(
    'SidePressure DrakeStack FarmLead MidPrio LaneGap FullClear BuffTimer DiveCall',
    'VisionLock NexusPush WaveDenial SplitThreat EarlyGank TopDiff GoldLead PerfectKite'
  ),
  'league-of-legends/one-word': picks(
    'Herald Current Fable Haven Grotto Petal Chime Ripple',
    'Morrow Quill Bracken Rune Wisp Crestfall Thicket Bloom'
  ),
  'league-of-legends/3-letter': picks(
    'TOP BOT JUG FAE FOX OWL RYE DEW',
    'ORB SKY WAX OAK RIM GEM PIP RAY'
  ),
  'league-of-legends/clean': picks(
    'Elan Liro Neri Sylvo Oren Amiel Leto Eris',
    'Vela Oryn Mirel Clio Aster Ruva Sair Lira'
  ),
  'league-of-legends/aesthetic': picks(
    'lilypad riverlily fogbell dawnpetal wispwood goldleaf silverbay poolside',
    'moonward bluebloom lotuslane mossrune softcurrent irispond rainchime peachgrove'
  ),
  'league-of-legends/anime': picks(
    'RoninWard HanaRune KoiRiver KitsuneLane StarMiko OniDash BlossomFox LotusRonin',
    'BladeShrine HoshiCharm YumeBloom NekoRoam SakuraWard WindDojo SumiBlade KageTrail'
  ),
  'league-of-legends/funny': picks(
    'WardFrog OopsAllMid BlameMyCat ZeroMana CannonMissed RiverIntern DrakeSnack JustAFarmer',
    'TopIsland FreeRecall LostMyWave TowerHugger BushRent NoSmite DaveTheWard BaronBrunch'
  ),
  'league-of-legends/edgy': picks(
    'ThornRift CrowRune SableVein RuinWard BitterRoot MourningBell NightThrone GrimRiver',
    'DarkHarvest ForsakenFog WaneBlade CursedLane PaleHerald ShadeBloom DreadLotus AbyssCrown'
  ),
  'league-of-legends/brandable': picks(
    'Runella Briavyn Floren Lanori Kaelis Veyra Lorivo Sylune',
    'Mireva Thalen Talora Alvyn Auralis Coriel Nyvelle Ryven'
  ),
  'league-of-legends/cool': picks(
    'FrostRune RiverGhost ArcBlade DawnRidge StormWard SilverRoot RainCaller LunarBow',
    'BrassHerald EmberWing WildFable RiftTide CrystalPath Sunspire BlueBriar OathLight'
  ),

  'general/best': picks(
    'Velori CopperFox Rushlight Emberfall Alden NightSail KiteString Solven',
    'OrbitInk Larkspur CoralEdge Kairove BrightVale Marlow TideSong Northstar'
  ),
  'general/cool': picks(
    'CobaltSky KiteVolt FutureHaze IcePilot HaloMint Soundwave ArcticInk Driftwood',
    'Northbound NightTaxi VinylRush ClearSignal CometDust RailGlider ElectricBay PrismFox'
  ),
  'general/funny': picks(
    'MildPanic SoupOnMute ToastPilot DuckWithWiFi NapChampion LagLasagna SmallYeti PocketOnion',
    'BananaDrama CheeseAlarm LoadingDad CerealSpy WrongLobby KeyboardCow OtterChaos FrogAtWork'
  ),
  'general/pro': picks(
    'Taren Evolet Daxon Quent Milanor Sylem Renlo Zavor',
    'Kestri Brano Koriel Zylo Fiven Ollo Temrik Delva'
  ),
  'general/anime': picks(
    'HaruCloud MapleOni InkRonin KoiLantern ShrineMoon YoruRain PlumBlade KumoTide',
    'MikoWisp RiceNinja NatsuBell CedarMask SkyTanuki HoshiArrow YukiCrane TsukiHaze'
  ),
  'general/4-letter': picks(
    'Kelm Venn Brio Zuri Onyx Glim Lark Flux',
    'Mira Rook Echo Volt Runa Kite Coda Nori'
  ),
  'general/3-letter': picks(
    'ZIP RIO LUX ZEN ACE ELF MUD JOY',
    'SUN TEA AIR WIT HUE JET INK ROD'
  ),
  'general/edgy': picks(
    'Dusklore ShadeHound CinderMoth Hexveil WraithBloom GravenInk GloomWing MidnightElm',
    'BlackThorn BitterStar RustOracle ThornMuse PaleWarden SableHaze VoidRose RavenBell'
  ),
};

// Secondary cards keep their own picks so the initial collection stays stable.
export const extraPicks = {
  'valorant/sweaty': 'HardSwing BonusRound TradeCut DashTax FlickRush SharpEntry'.split(' '),
  'valorant/funny': 'WhiffWizard FlashSale SneakInBoots SaveMyCat Peekaboom NoMicMike'.split(' '),
  'valorant/pro': 'Kyren Talvo Relik Oden Zarin Lyven'.split(' '),
  'valorant/aesthetic': 'violetsky glassecho illume rosebeam pastelmist quietnova'.split(' '),
  'valorant/cool': 'Afterglow WingSwitch HeatRay InkStrike SilverDot MetroFlash'.split(' '),
  'valorant/tryhard': 'WideClear FirstContact PopSwing EcoRaid TapStreak PostPlant'.split(' '),
  'valorant/edgy': 'IronVeil ColdStare WispFang SableSmoke RavenHex DarkPrism'.split(' '),
  'valorant/clean': 'Cira Rael Tivon Reva Silen Olis'.split(' '),
  'valorant/tactical': 'LaneCover QuickRotate SafePlant TradePath BlindCorner LateFlank'.split(' '),
  'valorant/jett': 'CloudStep SharpGust AeroKnife SkySlice BladeLift BreezeDash'.split(' '),
  'valorant/reyna': 'OrbQueen LastGaze RegalDusk SoulVelvet VividLeer VioletReign'.split(' '),
  'valorant/chamber': 'LapelPin Watchmaker FineBarrel VelvetScope GoldLens SuiteKey'.split(' '),
  'valorant/radiant': 'Lustre SolarEdge SunCrest Ascend GleamRush HaloPoint'.split(' '),
  'valorant/aim': 'FlickLab Crosshair ExactTap NearPixel GripShift SteadyScope'.split(' '),
  'valorant/vct': 'Estro Belin Varok Nevio Calir Sovan'.split(' '),

  'fortnite/3-letter': 'Qiv Azu Ryl Efo Tux Zoa'.split(' '),
  'fortnite/4-letter': 'Kozi Veyo Firo Tazu Zori Revo'.split(' '),
  'fortnite/duo': 'PulseLead DriftEast GaleDawn FlipFast NeonFire WaveUp'.split(' '),
  'fortnite/clan': 'GlideOrder CloudWatch TurboPact CoastLegion FlareCrew NightShift'.split(' '),
  'fortnite/symbols': 'StarTarp RiftWave RubyCrank EmberEdit EchoFlip DuskPeak'.split(' '),
  'fortnite/sweaty': 'PanicEdit ConeSlide StormBox PumpRush BuildRace FloorFlip'.split(' '),
  'fortnite/funny': 'LlamaDrama CrownRental BusFare TentTourist StairToAir FlopperFan'.split(' '),
  'fortnite/pro': 'Arvik Kelti Eroni Dasso Evrel Rinvo'.split(' '),
  'fortnite/og': 'SnobbyHill Motel LazyPier Acres Woodlands RiskyRoad'.split(' '),
  'fortnite/cool': 'SurgeBoard SkyRider PalmGlide ChromeStorm WindWheel OrbitBus'.split(' '),
  'fortnite/tryhard': 'CrankChain BoxControl BuildTrap EditFeint ZoneClaim ConeLock'.split(' '),

  'roblox/cute': 'DoodleCub AppleMochi CozyKoala MiniMaple CookieKit PinkPudding'.split(' '),
  'roblox/soft': 'milkyfig mellowmoth sleepyclover puffypetal cloudcream quietpear'.split(' '),
  'roblox/aesthetic': 'ivorynote rosewater lilacglow filmgarden halohoney rainribbon'.split(' '),
  'roblox/anime': 'OnigiriPaws NekoHood SenchaStar YumePetal KoiDoll HoshiPatch'.split(' '),
  'roblox/tiktok': 'EditsByLuz FitFlip LumaLoop VioletClips PopCut HazelFrame'.split(' '),
  'roblox/avatar': 'IndigoScarf StarShades VelvetWings CheckeredFox LaceHalo NeonHoodie'.split(' '),
  'roblox/rp': 'ScoutEden PiperWoods DoctorReed DaisyBrook SheriffGrey SageKeeper'.split(' '),
  'roblox/cool': 'RoofDash StudOrbit DriftGear StudioWave SkyVolt ArcadeBrick'.split(' '),
  'roblox/rivals': 'DuelTempo PeekTrail ScopeDash ArcParry HitPulse AimVault'.split(' '),
  'roblox/tryhard': 'ClockSkip StageRush CleanLanding FastWrap WallHop TimerChase'.split(' '),
  'roblox/funny': 'ToastLegs JumpedTooLow RentAPet TallHatTax BeanOnWheels OopsMyFace'.split(' '),

  'minecraft/smp': 'VineKeeper HarborSmith SageMill MossMarket MineMayor FarmGuild'.split(' '),
  'minecraft/survival': 'PineForager ClayOven CabinCreek MushroomMap DuneRanger OakLantern'.split(' '),
  'minecraft/pvp': 'Hotbar RushRod BowCrit GapHeal PearlSwap ShieldBait'.split(' '),
  'minecraft/bedwars': 'VoidJump GemRunner TrapCheck BedGuard WoolWall SpeedBridge'.split(' '),
  'minecraft/medieval': 'EmberSquire BaronOak IvyFort BattleHorn ThornAbbey SirAlden'.split(' '),
  'minecraft/og': 'Clay Riverbed Anvil Cactus Plank Lantern'.split(' '),
  'minecraft/cool': 'NetherWind JadeCanyon EmberGate DeepQuartz CaveGlider RedRail'.split(' '),
  'minecraft/brandable': 'Glowden Orekin Mistvale Copperly Coblen Timberic'.split(' '),

  'cs2/one-word': 'Barrage Bronze Balcony Atrium Recoil Crate'.split(' '),
  'cs2/og': 'Overpass Nuke Ladder Rampage Bazaar Yard'.split(' '),
  'cs2/pro': 'Nasko Verin Rolik Keldor Bresk Tivik'.split(' '),
  'cs2/cool': 'SmokeAtlas AlloyTap NorthVent ScopeLine FlashFrame QuickPlant'.split(' '),
  'cs2/edgy': 'NightFuse GhostRamp DeadSmoke EmberDust PaleSight SootLine'.split(' '),
  'cs2/3-letter': 'ECO RUG VAN APT LAB HEY'.split(' '),
  'cs2/brandable': 'Dunaro Alloyra Tacton Breven Ventor Cadrex'.split(' '),

  'apex/movement': 'StrafeHop SwingZip PadSlide RailLeap WallGlide AirCarry'.split(' '),
  'apex/predator': 'ClawMark RankHunter RedSnare WildFang CrestHawk PackLead'.split(' '),
  'apex/sweaty': 'SwapSpeed ZipBeam RingCatch CrackRush QuickShield BoxRaid'.split(' '),
  'apex/pro': 'Rovan Vestal Jorik Selan Envar Kyras'.split(' '),
  'apex/cool': 'GlidePulse CloudTrail NeonWing RailRider OrbitFlare SkylineFox'.split(' '),
  'apex/tryhard': 'ArmorLead DoorHold FastFinish RingControl PushAngle BatBait'.split(' '),
  'apex/edgy': 'AshDive VoidBanner ShadeRing CrackedHalo BleakWing HollowTrail'.split(' '),

  'gta-rp/realistic': 'EvaHughes AlexCarver LuisRivera HelenPrice RosaNewton FinnBaker'.split(' '),
  'gta-rp/mafia': 'LucaSanna NinoRusso DoraGatti DanteNeri BiancaVilla AldoRomani'.split(' '),
  'gta-rp/cartel': 'PabloSerra InesGarza ElsaMora BrunoRios AlmaVidal RaulLara'.split(' '),
  'gta-rp/luxury': 'JulianBlair IrisDalton HugoBanks RemyStone ElenaWest CleoArden'.split(' '),
  'gta-rp/gang': 'WestBlock RiverUnion SideKings PortRiders CinderPark BayRow'.split(' '),
  'gta-rp/street': 'MoRiley BexKnox ZekeFox MannyParks ColeWade JayNorth'.split(' '),
  'gta-rp/brandable': 'IvyRhodes BenAtlas ReyHale CleoVoss LanaCove KnoxReed'.split(' '),

  'cod/sweaty': 'StimChain QuickCap PlateSwap StreakFarm RecoilCheck FastFlank'.split(' '),
  'cod/funny': 'GulagChef DadLoadout PlateWaiter FlashCooking WhereIsB GasMaskTan'.split(' '),
  'cod/pro': 'Darsen Vektor Renik Brylo Kasten Tolvar'.split(' '),
  'cod/cool': 'StormPilot EchoUnit SteelRadio AmberOps IronWings Daybreak'.split(' '),
  'cod/tryhard': 'HillAnchor ClosePush SpawnHold StreakHunt FastReload LongShot'.split(' '),
  'cod/edgy': 'PhantomNet BlackStatic GhostScope ColdAsh RavenComms NightSignal'.split(' '),

  'league-of-legends/pro': 'Enol Liora Velan Dorin Kiyel Renar'.split(' '),
  'league-of-legends/sweaty': 'TowerDive ProxyRush SmiteCheck FlashBait WaveSkip GoldRush'.split(' '),
  'league-of-legends/tryhard': 'JunglePath ResetTimer DragonCall BaronRush RoamFirst LaneThreat'.split(' '),
  'league-of-legends/one-word': 'Cinder Brook Thistle Warden Chalice Gild'.split(' '),
  'league-of-legends/3-letter': 'FEN RUE SEA IVY WOE DUE'.split(' '),
  'league-of-legends/clean': 'Sira Ovel Runo Liven Calen Daro'.split(' '),
  'league-of-legends/aesthetic': 'duskpetal moonlily ferncharm silkpond bluewillow snowriver'.split(' '),
  'league-of-legends/anime': 'HaruBlade KoiRonin MoonMiko ShrineWard PetalMage YoruStar'.split(' '),
  'league-of-legends/funny': 'MidOnLunch WardReceipt BadAtMath GankLater RiverTaxi DrakeDate'.split(' '),
  'league-of-legends/edgy': 'WaneCrown SableRune RiftWhisper FadedBlade GriefThorn NightHerald'.split(' '),
  'league-of-legends/brandable': 'Ambrin Elvora Rivelle Solaro Thornis Avelyn'.split(' '),
  'league-of-legends/cool': 'SteelLotus StormLane RuneRider SilverBow Dawnbreak RiverLight'.split(' '),

  'general/best': 'Kesten InkWing CopperSky Elorin ValeSong BrightFrost'.split(' '),
  'general/cool': 'Airwave CobaltRun PolarMint StoneSignal LightSpiral HighOrbit'.split(' '),
  'general/funny': 'FrogOnCall ToastGhost ClumsyMango UnpaidNPC DuckAlarm BreadMode'.split(' '),
  'general/pro': 'Sevyn Arlo Nivok Toren Oskar Kelvo'.split(' '),
  'general/anime': 'AkiSword RainShrine MoonKitsune KoiCloud HanaBlade RedTanuki'.split(' '),
  'general/4-letter': 'Vale Auri Cove Pike Orin Zelo'.split(' '),
  'general/3-letter': 'FUN ZIG LEO MAP HOP ODD'.split(' '),
  'general/edgy': 'BlackLark CinderMask RiftShade ThornCrown SableMoon GrimHollow'.split(' '),
};
