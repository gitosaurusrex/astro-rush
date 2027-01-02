# Changelog

All notable changes to Astro Rush are recorded here. Versions follow [semantic versioning](https://semver.org/): while the game is in 0.x, new features bump the middle number and fixes bump the last.

## [Unreleased]

## [0.55.0] - 2027-01-02

### Added
- **The Skiff has a pilot.** Look through the canopy and someone is flying it, in a white helmet and a pale flight suit, with both hands on the controls. The canopy is clearer and a little taller so you can see in, on every graphics setting. The rest of the Skiff is unchanged. Free look takes you right up to the glass.
- The pilot is also in the cockpit on the VICTORY banner, and on the DEFEAT banner for a force field or an empty tank.
- For testing: `?debug&skiff` opens beside the cockpit. Reset view flies back to the game.

## [0.54.2] - 2027-01-02

### Fixed
- Turning music off while a track loads now stops it. Switching tracks also stops the previous one.
- The Gatekeeper finishes its walk clear of the edge even when you just broke a side crystal.
- Older links to the Gatekeeper's attack and the Overmind's shields open the right sections again.
- The Audio Workbench spaces out simultaneous shots and the turn chime as the game does. Manually timed cues keep their start times.
- Moving from GitHub Pages? Open the [old Workbench](https://gitosaurusrex.github.io/astro-rush/tools/sfx.html) in the browser you used there. Download your backup and use Import in the [new Workbench](https://astro-rush.vercel.app/tools/sfx.html). Full backups include edits, projects, takes, stars and custom scenes. Back up existing work before replacing it.

## [0.54.1] - 2027-01-01

### Changed
- **The codex covers the new Gatekeeper fight.** Its chapter is rewritten for the stomp, the plasma flares, the three crystals and the Pylon that keeps its shield up, with a table of what each altitude is for. The Interface, Bastion, Flight, Combat, Units, Hazards, Overmind and Controls chapters follow the same rules, and every affected picture is re-taken.
- **README.** How to play says what to expect from the Gatekeeper, the screenshots are new, and its links open the game and the codex at [astro-rush.vercel.app](https://astro-rush.vercel.app/).
- **Sound workbench.** Full notes for **Gatekeeper stomp**, two new scenes (the stomp with its walk, and a crystal destroyed) in place of the old volley, and the laser and mirror notes now speak of the Overmind alone.

## [0.54.0] - 2027-01-01

### Changed
- **A new Gatekeeper fight.** You found the lone crystal on its rail out of place, and had the idea of a stomp that locks you in. The crystal, its copied beams and the mirrors are gone from this fight. The Gatekeeper now marks three red lines across the arena. When your turn ends it lifts a foreleg while its crystals charge, their glow building the way the Overmind's spires do. The foot slams down as they peak, and the marked hexes erupt.
- **Every altitude has a job.** ALT 3 flies over the flares, ALT 1 and 2 reach the crystals, and ALT 0 is for the Pylon.
- **Plasma flares.** Every stomped hex sends up one slim amber flare. They go up in a wave from the Gatekeeper outwards, peak high, settle back and flicker softly, burn through your next two turns, then drop into the floor while the glow on their hex closes. The eruption reaches every altitude, and being on a marked hex then costs a shield. Once settled the flares stand just under ALT 3, so you can fly over them up there. Lower down every flare you fly into costs a shield: cross two and stop in a third and you lose three. So does dropping into one. Staying in one costs nothing unless the next stomp hits it. Your shots pass through them.
- **Three crystals to destroy.** Each red crystal can only be hit from ALT 1 or 2, along its own line: straight up its column for the middle one, from the lower left for the left one and from the lower right for the right one. A hit shatters that crystal and cancels its line for the turn. Its legs stay whole, so it goes on stomping all three lines. Destroy all three crystals and it falls.
- **Its shield is its Pylon.** While its Pylon stands, the shield comes back every turn. Destroy the Pylon and the shield drops at once, until the next one rises 2 turns later. If one of its own lines runs into the Pylon, the stomp destroys it for you. It avoids that when it can.
- **Its feet light the deck.** The red ring under each foot shows only while that foot is on the deck, and goes as the leg lifts.
- **A cleaner board.** The amber rail and the amber arrows are gone from its arena. The amber circle still marks the hex it will walk to.
- **Hard from the start.** A gentler setting for level 1 fell in five turns in your playtest, so every level has the full fight.

### Added
- **A stomp you can hear.** A deep boom with a long tail. Hear it as **Gatekeeper stomp** in the Sound check.

## [0.53.11] - 2027-01-01

### Changed
- **Astro Rush has a new home: [astro-rush.vercel.app](https://astro-rush.vercel.app/).** You asked for the game to live on Vercel instead of GitHub Pages. Old github.io links, to the game, a codex chapter or a tool, forward to the same page at the new address, and links you share now preview with it. Your settings (sound, speed, graphics, hints and the rest) are saved per web address, so they start from their defaults once at the new one.

### Fixed
- **The codex's short address.** On Vercel, `/manual` without the final slash opened the codex without its styling or pictures. It now goes to `/manual/`.

## [0.53.10] - 2027-01-01

### Fixed
- **The debrief holds still while its numbers tally.** You noticed the stat boxes and their rows changing height as the numbers counted up. Each number being counted was picking up the padding and top border of the "Latest" line in the sidebar, which made its box 18 pixels taller until the count finished. The boxes, the rows, the score and the buttons now keep their size and place from the first frame to the last, after a win or a loss. The count itself is the same.

## [0.53.9] - 2027-01-01

### Changed
- **The Skiff turns before it flies.** You noticed that in the boss fights its nose stayed frozen where it last fired while it flew sideways. In the Gatekeeper and Overmind fights it now swings its nose toward the way it is about to go, lifts off as the turn finishes, and flies nose first. It curves through bends, and banks toward the side it turned to. When it lands it turns to your next target, or keeps its heading if there is none, or if you have already fired. The turn adds about a quarter of a second to a sideways move and up to 0.4 seconds to one straight back. Fast game speed halves that, and Reduce motion turns at once with no wait. Climbs in place keep the nose on the target, and flight in the sectors is unchanged.

## [0.53.8] - 2027-01-01

### Added
- **Astro Rush installs as an app.** You added it to your Pixel's home screen and got the favicon inside a white circle, and asked whether it was a PWA. It wasn't; now it is. Android's **Install app** gives it an icon whose nebula fills the whole circle, and it opens in its own window without the address bar. The icon is the home screen Skiff drawn a little smaller, so no phone's icon shape cuts off its wing tips. It still needs an internet connection. If you added the old shortcut, remove it and install again.

## [0.53.7] - 2027-01-01

### Changed
- **The music is equally loud from screen to screen.** You asked for even volume across all audio. The level music was the odd one out: about 10 dB quieter than the title, Gatekeeper and Overmind tracks, so it was easy to miss under the effects. It now matches them. The title music is about 1 dB quieter, Defeat almost 5 dB, and Victory, whose opening brass was the loudest music in the game, almost 9 dB. The Gatekeeper's and the Overmind's are as they were. Only playback levels changed, not the music files.
- **Similar sound effects are equally loud.** Every pickup, perk and turn-end chime now sits at one level, where they used to differ by up to 5 dB. The sounds that stood out most come down: Scanner sweep (8 dB), Launch (7), Turn end (6), Shield repair (5), Homing rocket launch (5), Explosion (4) and Low fuel (3.5). The special shots, the Deflector, Fuel and the perk sounds come down 1 to 3 dB. Perk used up, by far the quietest, comes up 7 dB and loses a click at its start, and the mirror sounds and Arena powers down come up 2 to 4 dB. Blasts still build from the Explosion to Boss destroyed, and menu ticks stay the quietest. The three braaams in the Overmind's reveal are unchanged; its spire blast and last boom come down 1 to 2 dB to stay level with the other blasts.
- **iPhones follow the music volume.** Safari on iPhone ignores the volume a page asks a track for, so the music volume slider did nothing there. Music now plays through the same audio path as the effects.

### Fixed
- **Shots and hits no longer clip.** With no die roll between them, in the boss fights and with die rolls Off, a shot and the hit it made started at the same instant and went as much as 4 dB over full scale, which crackles. The hit now sounds 60 ms after the shot. Breaking one of the Overmind's shields played the same sound twice at once; it plays once. Two guns firing at the same moment are heard one after the other.

## [0.53.6] - 2027-01-01

### Fixed
- **Music that gets stuck loading comes back.** If a track's download stalled before any of it arrived, the game waited for it until the track changed or you switched the music off and on. Now your next tap or key press asks for it again once 8 seconds have passed, and a track that breaks while it plays restarts the same way.

## [0.53.5] - 2027-01-01

### Removed
- **The small arrows on the Overmind's hexes.** You asked to get rid of the cyan and amber chevrons that pointed to shielded and open spires, so the arena's hexes now show only where you can fly and what will be hit. Pointing at a hex still puts gold frames round the spires the Overmind would leave open. The Rules sheet, the Overmind's scan card, the codex and the Boss fight playtest no longer mention the arrows.

## [0.53.4] - 2027-01-01

### Changed
- **The box art shows the walking Gatekeeper.** The front of the box on the start and title screens, and the banner, still showed the old spire. The Skiff now races out from between the legs of the three-legged walker, which fires one beam from each of its three crystals. The lettering, the walls and the worn edges are as they were.
- **The Skiff on the box matches the one you fly.** You noticed that one tail fin hugged the fuselage while the other stood clear of it. In the game both stand clear, with a black vent between each fin and the fuselage, so the painted Skiff now follows the model: matching fins that are red all over, a vent beside each, two engines side by side at the tail instead of four, and the silver strips on the wings.

## [0.53.3] - 2027-01-01

### Changed
- **A new favicon: the Skiff.** You asked for an overhead shot of the Skiff, facing up, against a nebula. Browser tabs, bookmarks and phone home screens now show it in the game's own shape and colours, jets lit, over a deep blue, teal and violet nebula. It replaces the Chrome A. The tab version keeps to the big shapes so it stays clear at 16 pixels on light and dark tabs, and the home screen version adds the trim, the engine nozzles and more stars.

## [0.53.2] - 2027-01-01

### Changed
- **The codex covers the new boss fights.** The Gatekeeper's chapter is rewritten for the walking gun, its track and trench, its shield and Pylon, its relay and its mirrors. The Overmind's covers the filmed entrance, the new arena, the shields it places each turn, the arena Pylons and the last spire's wedges. The Interface, Bastion, Flight, Combat, Units, Salvage, Hazards, Missions and Controls chapters follow the same rules: no dice against a boss, 3 thrust a turn, the marks that show how a boss will answer, what Targeting lock and Ghost signal do there, and a Skiff that turns to face its target. Every affected picture is re-taken.
- **README.** How to play says that the dice stay away in the boss fights, and its Gatekeeper pictures show the walker. The credits name the recorded brass's maker.

### Fixed
- **Settings text.** Course plotter warnings no longer mentions a roll for warned fire, since warned fire always hits.

## [0.53.1] - 2027-01-01

### Changed
- **A new braaam for the Overmind's reveal.** You picked a recorded one, "Deep Braaam" by Film Crux, to replace the synthesized low brass on the three camera cuts. It swells for about a second and a half after each cut. The first two shots are longer, about 5 seconds each, so each braaam dies away into at least half a second of silence before the next. The reveal now runs about 27 seconds. On Fast it plays at double speed, as the old one did, and skipping the scene fades it out. **The Overmind's fanfare** in the Sound check plays it too. The Credits name its maker. If the file can't load, the old brass plays instead.

## [0.53.0] - 2027-01-01

### Added
- **The Skiff turns to face its target.** In the Gatekeeper and Overmind fights it now swings its nose round to the target you choose, or the one auto-aim takes, in a quick, smooth turn with a slight lean. Change your mind mid-turn and it carries on from where it is, the shorter way round. A shot fired straight after choosing waits a fraction of a second for the nose to come round. Fast game speed halves the turn, and Reduce motion makes it at once. Your shots, odds and moves are unchanged.

## [0.52.0] - 2026-12-31

### Changed
- **Every enemy gets a drawn DEFEAT screen.** You asked for the units to match the Overmind's illustration instead of showing their rendered models, and to be larger. The Gatekeeper, the ray turret, the ion tower and the Dart are now drawn like the Overmind's fortress: glowing outlines over black, red crystals, slow red light. Each stands as tall as the fortress, with its foot a little below the word DEFEAT. The powerless Skiff, shown after a force field or an empty tank, is drawn to match.

### Fixed
- **The buttons stay on screen when you hold a phone sideways.** On a short screen the Overmind's DEFEAT drawing pushed Retry and Debrief off the bottom. The drawing and the word now shrink to fit.

### Added
- **Straight to any DEFEAT screen.** `?debug&defeat=gatekeeper` opens the game on that banner. It also takes `turret`, `tower`, `dart`, `overmind`, `rocket`, `field` and `fuel`; add `&cp` for the Continue card.

## [0.51.0] - 2026-12-31

### Changed
- **No dice in the boss fights.** You asked for both bosses to go diceless. In the Gatekeeper's arena and the Overmind's you now get 3 thrust every turn, and nothing misses: not your ray, their beams or their rockets. The sectors keep their dice.
- **Shields break.** Your ray breaks a shield instead of being absorbed. The Overmind starts with four of its five spires shielded and moves the shields it has left to the spires you could hit most easily, always leaving one open. Each Pylon you destroy on the way there takes one away. The Gatekeeper starts with a shield of its own.
- **Pylons in both arenas.** A Pylon counts down over its hex and gives the boss a new shield every 3 turns. One hit destroys it and gives you 2 fuel, and another rises two turns later on a hex marked in advance.
- **The Gatekeeper walks without a die.** Its roll, 1 to 6 hexes, now happens out of sight before your turn. Gold frames show the two hexes it can reach, and it picks the one that leaves you the worse shot. A crystal on its track, the relay, goes to the column you stop in and fires a second fan of beams from there. Once it is down to 2 hits, its beams turn back off the arena's sides.
- **You can see the reply coming.** Point at a hex, or stay put, and the board shows what the boss will do if you stop there: where the Gatekeeper and its relay will go, or which spires the Overmind will leave open. Arrows mark hexes that line up with two spires.
- **Two perks work differently against a boss.** You asked what Targeting lock and Ghost signal are for once nothing misses. With Targeting lock, your next shot at a shielded boss goes through the shield and hits what is behind it. The shield stays up, and the lock is used up. With Ghost signal, the boss aims at the hex you started the turn on instead of the one you stop on, for up to three turns; a violet mark shows where. Homing rockets still find you. In the sectors both work as before.
- **ALT 3 is worth the climb.** It used to make the enemy's rolls miss more, which means nothing without dice, and you picked a new job for it. At ALT 3 the beams from the Gatekeeper's relay, and any beam that has turned back, pass beneath you. Plan ALT 3 and those hexes stop being red, with a faint outline left where the beam runs. Direct beams still hit you up there, and your ray can't reach either boss.

### Added
- **Straight into either fight.** `?debug&fight=gatekeeper` and `?debug&fight=overmind` open the game in the fight. Add `&perk=lock` or `&perk=ghost` to start with a perk. **Boss fight playtest** in the debug menu has the settings.

## [0.50.0] - 2026-12-31

### Changed
- **The Gatekeeper is a walking gun.** You asked for a Gatekeeper that isn't a spire, something mobile built by whoever built the Overmind, and picked the walker. A small black hull hangs between three blade legs, with nothing but red light joining them. The hull and the two front legs each carry a red crystal, one for each of its three laser beams. It takes a step for every hex it walks. When it falls, it breaks into blades, hull plates and crystals, and the DEFEAT banner shows the new body too.
- **It stands square on its hex.** You found it hard to tell which hexes it covers and asked for its track to move a row forward. It now stands upright in the middle of its hex, with its front legs along its two diagonal beams and the third straight behind it. A dark trench, closed like the wall, separates its track from the wall. Sector A is one row longer to make room, so the arena you fly in is as deep as before, and every row past the Gatekeeper is numbered one higher: the Overmind's spires now stand on row 64. Three hits still open the wall, and the trench with it.

## [0.49.0] - 2026-12-31

### Changed
- **The Gatekeeper covers ground.** You asked whether it could roll to move more than one hex, like your thrust. It now rolls a die each turn and walks that many hexes along its rail, turning back when it reaches an end, instead of sliding one hex or holding. Three gold arrows on the rail show which way it is heading before you move, so you can wait for it ahead of the arrows: only the distance is up to the die. If its walk would end on your Skiff, it steps over you to the next hex. The die roll says how far it moves, the scan card says which way it is heading, and the rules sheet explains it.

### Added
- **Straight to the Gatekeeper.** With `?debug&fight=gatekeeper` in the address, the game opens in the Gatekeeper's arena. Add `stride=3` to try a shorter walk (1 to 3 hexes).

## [0.48.1] - 2026-12-31

### Added
- **Three sounds**, all in the Sound check: **The Overmind draws power**, a deep boom also played higher and lighter, **Spires fire up**, and **The Overmind's fanfare**, a blast of low brass.

### Changed
- **The Overmind reveals itself like a film scene.** You asked not to see the whole complex in a black void for a split second at the start, and then for the reveal to be shot with the camera. The title fades back to black, and the scene opens on the Overmind's red eye, head-on and filling the screen, as the camera slowly pulls out. Cut to its tower, alone in the dark: a low boom, and its edges flicker on, then light starts to fall down its walls. Cut to a wide view that sinks to a stop at floor level, in the middle of the battlefield, looking up: the outlines of the other towers flicker on from the centre outwards, each ring with a smaller, higher boom, and falling light follows the same way. The five spires fire tall blasts of red light that sink to their usual height, and the cavern walls fade in on one last deep boom. A blast of low brass marks each cut. All the while the Overmind stands on a dark, polished floor of hexes that reflects it, a little roughly. Then the camera rises over your Skiff to the game's view, and there the solid hexes blip in from under you as the dark floor round them drops away into the pit. The scene takes about 22 seconds at Normal speed. A click, a tap or Space still skips it, Fast halves it, and Reduce Motion still goes straight to the fight.

### Fixed
- **The Overmind's eye.** A corner of its tower no longer cuts a notch out of the glow round the eye. In Free Look the glow stays centred on the eye from every angle, and zoomed far out, the arena's outlines no longer show through what is in front of them.

## [0.48.0] - 2026-12-22

### Added
- **The Overmind's crescent.** Staggered hex towers carry the Overmind's front round both sides of the arena, six columns further out each way. They rise straight out of the abyss, and light falls down their whole height until the dark takes it. They are scenery: no ray, rocket or beam reaches them.
- **The pit.** The arena stands alone on tall hex columns that fall away into an abyss. Broken columns sink into the dark around it.
- **The shattered mirror.** Large glass shards crack outwards behind the Overmind and show the arena live, turned, flipped and split into colours. With Lite graphics the picture refreshes once a turn. With Standard it refreshes while something moves.
- **Damage you can see.** The outlines of the Overmind, its machinery and the pit start the fight pale blue. With every spire that falls they turn a step redder and burn brighter, to full red on the last one. Each hit also sends a shockwave of light through the arena, starting at the spire you destroyed. Reduce Motion skips the shockwave.

### Changed
- **The fight starts in one place.** Wherever you cross into the approach zone, the Skiff starts the Overmind fight in the middle of the back row, the row furthest from the Overmind. It keeps its altitude, fuel and shields. The course plotter says so before you fly in.
- **A wider view of the arena.** On landscape screens the camera stands further back during the Overmind fight, so the whole crescent fits. Portrait screens keep the closer view.

### Fixed
- **The last spire's camera and wedges.** With one spire left, the view on portrait screens now eases back instead of jumping. The four wedges that send the altitude pulse rise out of the abyss and unfold as it does, with outlines that glow like the rest of the arena. They used to appear only on turns with a pulse locked and vanish in between. Now they stay up for the rest of the fight and light up when a pulse locks. Reduce Motion still cuts straight to both.
- **Tower tops.** The Overmind's black tower tops no longer turn pink from some Free Look angles.

## [0.47.7] - 2026-12-21

### Changed
- **The codex covers the new Overmind fight.** The Overmind chapter is rewritten around its open arena: the entrance, the crossfire that grows as spires fall, the edge mirrors, the rocket's slow first flight and the last spire's altitude pulse, with new pictures of each. The Bastion, Flight, Combat, Units, Hazards, Gatekeeper, Interface, Missions and Controls chapters follow the rules and screens as they are now: two Pylons, aim lines, the full and small red borders, the phone View menu, the graphics prompt and the new defeat screens. Every affected picture is re-taken.
- **README.** How to play mentions how the Overmind fights back, where View is on a phone and what the graphics prompt does.

### Fixed
- **The altitude pulse no longer clips.** The last spire's pulse borrowed the long rumble of the sinking wall, which ran on under the crossfire's beams and the next lock and pushed the sound up to 2 dB over full scale (4 with Reduce motion). It now has its own short sweep, **Altitude pulse** in the Sound check, that ends before the beams fire, and the lock sounds a tenth of a second later, clear of them. With Reduce motion, rising mirrors now hold the same beat as with motion, so their sounds don't land on your turn's chime.
- **Nor does the Overmind's entrance.** On Fast, its rumble now speeds up with the scene, and skipping the scene fades the rumble out. The Gatekeeper's kill scene does the same. The rumble itself, **Wall sinks** in the Sound check, is also a little quieter (2 dB).
- **The Overmind's coordinates.** Hovering or tapping the Overmind gave its place as A34–I36, where it stood before the fortress was lengthened. It now reads A63–I65.
- **The codex on a phone.** The bar at the top was a few pixels too wide, which cut off **Play the game** and let the page slide sideways. It now fits screens down to 320 px.

## [0.47.6] - 2026-12-21

### Fixed
- **Choosing a spire.** Clicking any part of a spire now turns your ray onto that spire. Before, a click on a spire's side could offer Fire at the Overmind along whichever line you already faced, and in the new arena view it could hide a click on a short aim line.

## [0.47.5] - 2026-12-21

### Changed
- **Opening screen.** The box keeps turning above a softly lit floor as the start prompt gives way to the title menu. Reduce Motion skips the transition.

## [0.47.4] - 2026-12-21

### Changed
- **Title screen.** The illustrated box front fills the portrait menu and the wide scene appears in landscape. The floating box has a matching spine. The Gatekeeper’s three visible crystal faces fire separate straight beams.

## [0.47.3] - 2026-12-21

### Changed
- **Gatekeeper Run.** The start screen opens on a worn arcade box. The new cover and wide banner show the Skiff dodging the Gatekeeper’s lasers. The live title scene still uses the game’s 3D models.

## [0.47.2] - 2026-12-21

### Fixed
- **Sound check.** The Overmind theme now says “During the Overmind fight,” matching the Gatekeeper theme.

### Changed
- **README.** The gallery shows the Gatekeeper’s laser warnings and a close-up from Free Look.

## [0.47.1] - 2026-12-21

### Fixed
- **Phone view controls.** Open View from the menu. The controls slide out on the board, and hints sit below them until you close the tray.
- **Settings.** Enabled switches stay pink after a tap. Changing graphics now asks before saving and reloading. Cancel or press Escape to keep the active quality and return to Settings.

## [0.47.0] - 2026-12-21

### Changed
- **Last spire.** After the last rocket clears, the Overmind targets your current altitude. Watch the four lights and the striped altimeter level. Change altitude or destroy the last spire to dodge the pulse. Staying on that level costs one shield without a die roll, even where a beam crosses it. The Deflector can absorb the hit.
- **Artwork.** The title, cover, banner and README gallery keep the Overmind out of sight. The drifting gas and distant glint remain on the playable board until the entry cinematic.
- **Defeat.** See the unit that delivered the final blow. The Overmind takes credit for its rockets. Running dry or hitting a force field shows the powerless Skiff.

### Playtest
- Compare the altitude pulse with either rocket speed in the Overmind playtest menu. Debug snapshots now show the locked altitude.

## [0.46.1] - 2026-12-20

### Changed
- **The Approach.** Drifting gas hides the last six rows and the Overmind until the opening cinematic. Look for the red glint, even in Free Look and on the title screen. Your movement highlights remain visible. Reduce motion stills the clouds.

### Playtest
- The Overmind lab can try a three-hex first flight on the last spire. It only accelerates a new rocket if the pilot has an affordable one-thrust escape from both the fan and rocket. This option defaults to off.

## [0.46.0] - 2026-12-20

### Added
- **The Overmind’s domain.** The board fades to black on entry. A hex grid spreads out beneath your Skiff, and the brighter six rows mark the arena. Tap the board or press Space to skip the transition. Reduce motion takes you straight to the fight.
- Machinery beyond the arena lights up as each spire falls. Destroying the last spire sends a wave of darkness across the grid.

### Changed
- The camera turns toward the Overmind to keep the Skiff, spires and mirrors in view. On narrow screens it faces the spires more directly. Movement, warnings, dice and attacks follow the same rules as 0.45.0.

## [0.45.0] - 2026-12-20

### Added
- **The Overmind fires as a group.** One open spire fires at first. Once you destroy a spire, every surviving spire can fire, even through its own shield. Knock one out to cancel its beams. Other warnings stay active, including shared hexes.
- **One crossfire roll per turn.** However many beams cross your hex, the whole volley rolls once and costs at most one shield. A homing rocket can still hit separately.
- **Edge mirrors** rise from the rim. At three spires, one diagonal per fan can bounce back. At two or fewer, both can reflect. Red hexes show every threatened destination. The Overmind holds back reflections or entire fans to leave a way out of crossfire with one thrust. Check the rocket and your fuel before committing.
- Four new effects in Settings → Audio → Sound check announce the signal, deployment, reflection and retraction. Reduce motion skips the crystal travel.
- The [Overmind playtest](design/overmind-playtest/README.md) in debug mode lets you repeat a seeded encounter with a choice of phase, resources, mirrors and number of firing spires. Debug view and its replay viewer mark the turn at the rim.

### Changed
- **All Range Mode uses the usual movement colors.** The Gatekeeper and Overmind arenas have plain hexes. A full red border means you can fly there, but the hex is under fire. A smaller red border marks danger beyond your move.
- **Aim lines lead to valid targets.** The selected line shines brighter. Tap a target, tap a line during Attack, or use Q / E to switch targets. Fire still requires confirmation.
- **The Overmind has a six-row approach.** All 54 hexes are open. The two approach turrets and the third Pylon are gone. Destroying a Pylon in Sector A or B still removes a shield. The rear field blocks guns from shooting into the arena.
- **The first warning comes on entry.** The eye tracks the approaching Skiff. Once you enter, the music changes and All Range Mode begins. The Overmind marks its fan and launches a stationary rocket on its first response. You have a turn to react before the fan fires and the rocket moves. The beams reach the edge. Your ray still reaches four hexes, or six with Overcharge.
- **You can preview a rocket’s course.** The dots follow the move you preview and turn pink if the rocket can roll to hit you. It moves up to two hexes on its first flight and three on later flights. The scanner, autopilot, simulator and replay viewer use the same timing. Replay format 3 records the first flight and the viewer still opens formats 1 and 2.
- The camera eases out to show the arena on entry. The [configuration C report](design/overmind-arena-c/README.md) includes phone and desktop captures and results from 2,000 seeded missions.

## [0.44.4] - 2026-12-17

### Fixed
- **A spire you knock out no longer fires the fan it warned of.** At the end of each Overmind turn one open spire warns of its fan of three crossfire lines. If you knocked that spire out on your next turn, its warning stayed and the dead spire fired the whole fan anyway. Now its red hexes fade out as soon as it falls, the log says "Spire E's warned crossfire powers down: it won't fire", and the Overmind fires no crossfire that turn. It warns of a new spire's fan at the end of its turn as usual. The Rules sheet, the Crossfire board key and the Overmind's tip say so. This makes the fight easier: the spire whose fan is warned is the one nearest you, which is often the one you're lined up on. The simulator's greedy bot wins 33.0% of 2,000 missions, up from 21.9%.
- **Homing rockets steer around ground pieces.** A rocket used to fly straight through a ray turret, ion tower, scanner dish, pickup or Pylon, and could end its move inside one. It clipped into the model, and your ray hit the piece instead of the rocket, so you couldn't shoot it down there. Now a rocket never enters a hex a ground piece holds. It takes the free hex that brings it closest to you; if none is closer, it sidesteps to a free hex no further away, or holds. It still reaches a Skiff flying over a ground piece, staying above the piece. The homing rocket's scan card says so. In the simulator this changes almost nothing: the greedy bot wins 33.1% of 2,000 missions with both fixes, and rockets still cause about a third of its losses.
- The autopilot bot and the simulator (`tools/hex-sim/sim.js`) drop a knocked-out spire's warned lines too, so they no longer plan around a fan that can't fire, and fly rockets around ground pieces the same way the game does (the rules hook `rocketStep`). `tools/tests/spirefan.js` jumps straight to your attack step under a warned spire and checks both a hit (the fan never fires) and a miss (it still does). `tools/tests/rocketsteer.js` jumps straight to a rocket with a turret, Pylon or ion tower in its way, a rocket walled in by turrets and one diving at a Skiff over an ion tower.

## [0.44.3] - 2026-12-16

### Fixed
- **The loudest sounds no longer clip.** Some sounds went over full scale even with nothing else playing, so the speakers cut their tops off and they crackled. The game has no limiter to catch them. Wall sinks (the sealed wall sinking after the Gatekeeper falls) went over by up to 7.7 dB, Boss destroyed by up to 4 dB, and Explosion by up to 0.1 dB on some plays. Each one is now turned down until it peaks at about −1.5 dBFS at worst. Because the old versions were clipping, they sound quieter now: Wall sinks by about 7 dB, Boss destroyed by about 5 dB and Explosion by about 2 dB. The Gatekeeper's whole kill scene, which used to peak about 7 dB over full scale, now peaks at −0.4 dBFS.
- **The Skiff's last explosion no longer clips.** When the Skiff blew up, the game played the Explosion twice, 90 ms apart, and the pair still went over full scale. It is now one sound, **Skiff destroyed**: the same double blast, with each half turned down so the pair peaks under −1.5 dBFS. It is listed in Settings › Audio › Sound check, and Explosion's description there no longer mentions the Skiff.
- `tools/tests/sfxstudio.js` now checks that "The Gatekeeper falls" stays under full scale. It checks the workbench's clip warning and Trim peaks on sounds pushed up in B, since the game's own sounds no longer clip.

## [0.44.2] - 2026-12-16

### Fixed
- **No more clipping as you fly into the Gatekeeper's arena or the approach zone.** Two sounds started at the same instant: the ALL RANGE MODE banner's chime and the force field rising behind you (the Deflector sound). Together they peaked about 3.4 dB over full scale, and the game has no limiter, so you heard a brief crackle. The field's sound now waits 220 ms, until the chime has ended, so each is heard on its own and the mix stays at the field's own peak (about 1 dB under full scale). Both moments use the same fix. `tools/tests/entrymix.js` makes the move into each zone, records the sounds that start and adds them up as the game's sound bus does at full volume.

## [0.44.1] - 2026-12-16

### Changed
- **The codex and README catch up with v0.42.1 to v0.44.0.** The Overmind and Hazards chapters say a crossfire line stops just before the first ground piece in its way (that piece's hex and the hexes behind it are safe until it's destroyed), and the Gatekeeper's beams follow the same rule. Interface explains that in All Range Mode you aim with the thin beam from the Skiff's nose, and Settings that the fire warning lines show only during the enemy's turn. Units mentions the red health pips. The Overmind chapter says there is no shield roll once its shields are gone. Missions and scoring has a new section, with a picture, on continuing from the Gatekeeper's arena after a later defeat, and the Gatekeeper chapter points to it. The README has a License section. The codex's in-game pictures and the README screenshots are re-taken, so they show the health pips, the single aim line and no warning lines on your turn.

## [0.44.0] - 2026-12-16

### Added
- **A checkpoint after the Gatekeeper.** Once the Gatekeeper falls, its old arena is a checkpoint. If you go down later (shot down or out of fuel), the DEFEAT banner leads with **Continue from the Gatekeeper's arena**. It lists what you start with: shields, fuel, the banked perk and your score. Beneath it are **Retry Level N** (the launch pad, as before), **New game** (a fresh Level 1 fortress, leaving this board behind) and **Debrief**. The debrief offers Continue from the arena too. Continue puts you on E31 at ALT 2, a fresh turn in a stretch no gun reaches. Everything ahead is as it was when the Gatekeeper fell: the wall stays sunk, the arena stays powered down, and anything you destroyed after that is back. You start with the shields you began the level with (or more, if you had more at the kill). Your fuel is what you had at the kill, the wreck's +3 included, but never less than 15. The Gatekeeper's perk is in your bank, and your score goes back to what it was at the kill, so the same enemies don't pay twice. Continues are unlimited, turns keep counting and the debrief counts your continues. Two-pilot games have no checkpoint, since both pilots fly the same mission. Before the Gatekeeper falls, defeat works as before. The Rules sheet mentions the checkpoint.
- The debug view's header shows when the checkpoint is set and how many continues you've used, and the Skiff's path starts a new ringed stretch (C1, C2…) at each continue. Replay files keep only a flag for the checkpoint, not the copy of the game state the game holds.
- `tools/tests/checkpoint.js` checks all of the above, jumping straight to each state. `CONTINUES=n node tools/tests/autopilot.js` lets the autopilot bot take Continue up to n times in a mission.

## [0.43.0] - 2026-12-15

### Changed
- **The VICTORY banner shows your Skiff.** You asked for the victory screen to be reworked around the Skiff, pointed upward, keeping the gold outline and pairing with the DEFEAT banner. The winged crest is gone: the Skiff, seen from above with its nose up, now climbs into place behind **VICTORY** in gold outline, its wingtips and twin fins in pink-orange, speed lines streaking past and its engines burning. Its wing lights up once and settles, and its canopy opens with a cyan glow, the way the Overmind's eye opens on DEFEAT. It has the DEFEAT emblem's size, line width and overlap with the word, and the board behind it is dimmed the same way, so the two banners read as a pair. The engine flames pulse slowly; with Reduce motion they hold still.

### Fixed
- **The VICTORY ring burst is round.** The ring of light that bursts outward as the banner finishes building was drawn as a square, because a game-wide style squares off every corner. It is a circle again.

## [0.42.3] - 2026-12-15

### Fixed
- **No shield die once the Overmind's shields are gone.** With two Pylons destroyed (or spires knocked out until its last shield had nothing to guard), the Overmind has no shields, but its turn still rolled the shield die: the void opened, the log said its shields moved or held, and on 1–2 or 5–6 the Deflector sound (the force-field sound shields make as they move) played with nothing moving. Now the die is rolled only while it has a shield, so its turn goes straight from the crossfire to its homing rocket. The rocket's own whoosh, which follows, is unchanged. The autopilot bot and `tools/hex-sim` skip the roll the same way, and `tools/tests/shieldroll.js` checks it.

## [0.42.2] - 2026-12-15

### Changed
- **One aim line in All Range Mode.** The aim ring drew its own thick, dotted line flat on the deck along the line you aim, from your hex's centre, so it never met the Skiff's nose and doubled the thin beam the nose already shows. That flat line is gone: you aim with the thin beam from the nose, as everywhere else. The ring still draws the other lines (a lined-up target, and every line in the attack step).
- **Fire warning lines only on the enemy's turn.** The thin red lines along the Overmind's warned crossfire and the Gatekeeper's warned laser beams now show only during the enemy's turn, as the crystals charge and fire. On your turn the red hexes alone show where the fire will land, so the only line on the board is your own aim. The Settings switch still turns the lines off altogether.

### Fixed
- **The Overmind's crossfire no longer fires through pieces.** A crossfire line used to hit every hex it crossed, so a spire could hit you through a ray turret standing in its way (spire I's straight line runs through the approach zone's turret on I58 onto I57, spire A's does the same through the turret on A58, and diagonals from spires C, E and G cross those turrets or the zone's Pylon). Now a line stops just before the first ground piece in its path: a ray turret, ion tower, scanner dish, fuel pod, repair cell or Pylon. Its beam ends at the edge of the last red hex, short of the piece, in the same hexagonal ripple as a beam hitting the approach zone's edge field, so it never looks aimed at the Overmind's own piece; the piece's own hex and the hexes behind it are not red and are safe at every altitude until the piece is destroyed, then the warned line runs on to its end. Darts and rockets don't stop it. The red hexes show only where a line reaches, the move readout says when a hex is sheltered, and the crossfire's tip, the Rules sheet and the debug view say so. Each turn the Overmind still aims the fan of the spire whose line passes nearest you, counting only where its lines reach. The Gatekeeper's laser beams follow the same rule and end the same way, though no ground piece stands in its arena in today's levels.
- **No more clusters of three guns.** The level generator could stand three ray turrets (or ion towers) all within 2 hexes of each other, so they all reached the same hexes; it happened in about 1 level in 8. It never left a hex with no safe altitude, but it wasn't fair. A gun that would make such a cluster now goes somewhere else, and a sector that still has one is rebuilt. `tools/tests/validate.js` reports layouts with a cluster (0 in 500).

## [0.42.1] - 2026-12-14

### Fixed
- **Clicks on the hexes around the Gatekeeper and the Overmind.** A click on a lit move hex in front of the Gatekeeper, or anywhere on the row in front of the Overmind's spires, scanned the piece instead of flying there, right where the piece's reflection shows in the deck. The culprit was the pieces' glowing outlines: three.js counts a click as touching a line anywhere within about a hex of it. Now only a piece's solid, visible body takes a click: never its outline, its light shaft, a glow or a hidden part, so the hex under them gets the click. A click on the piece itself still scans it.
- **Health pips show on every enemy with more than 1 HP.** The red pips over ion towers, Pylons, the Gatekeeper and the Overmind (one per hit left) came and went: the deck behind them often painted over them, so some pieces showed them and others didn't, and a Pylon could show its pips only in its reflection. They now always draw over the piece, and never in the deck's reflection. The same fix lets the Pylon's orb and a few other solid glows draw reliably.
- **The target outline no longer rings the pips.** When the ray is lined up on an ion tower, a Pylon or the Gatekeeper, the bright pink outline goes round the piece only, not round its health pips floating above it.

## [0.42.0] - 2026-12-14

### Added
- **An autopilot bot, `autopilot.js`.** It plays a mission one decision at a time (aim and fire, fly, press Use on the banked perk, answer Keep or Activate now) by the game's own rules, and is the engine for the planned Autopilot toggle. It isn't in the game's UI yet: the game loads it only with `?debug`, and `__astroRush.rules` hands it the game's rules. It knows only what a player can see and never reads the dice: when it looks ahead, every future roll comes from its own random number generator. Each turn it scores every plan with a one-turn expectimax (the exact chance of each hit the response could land, the Gatekeeper's warned laser beams and the Overmind's crossfire fan included, over a learned estimate of the chance to win from where the Skiff ends up), then plays the best few out in its model of the rules with the same imagined dice for each. Four strength levels set its budget (0 reflex, 1 steady, 2 sharp, 3 ace). Over 2,000 simulated missions on today's rules it wins 47.0% at level 0, 65.2% at level 1 and 75.3% at level 2 (74.8% at level 3, over 500), against 23.3% for the simulator's greedy bot; the Overmind's rockets and crossfire are still its main causes of defeat. At 4x CPU throttling, about a mid-range phone, it thinks a median 212 ms a turn at level 1 and 721 ms at level 2. See [docs/autopilot.md](docs/autopilot.md).
- `tools/tests/autopilot.js` flies whole missions in the real game with the bot, fails on any move or shot the game refuses, and checks the bot's predicted Dart and rocket flight against the game's. It answers the Keep or Activate now perk question as the bot would, then sets that question up directly to check the answer reaches the game. `tools/hex-sim/bench.js` benchmarks the bot (or the greedy bot) in the simulator, with salvage and perks as in the game, on a pool of worker processes, saving finished chunks with `PARTS=` so a long run survives a restart; `tools/hex-sim/fit.js` refits its win-chance estimate.

### Changed
- **Docs sweep after PRs 76 and 77** (done in this release's pull request). The codex's Die rolls section says that on a computer the void is a little larger, with a soft edge, and the die spins in its middle; its die-roll picture is re-rendered. The developer docs link the autopilot page, say where the codex's perk badges come from (`design/perk-badges/`), and describe the void's size on a desktop in the debug hooks.

### Fixed
- **The simulator's arena after the Gatekeeper falls** (`tools/hex-sim/sim.js`, developer only). It kept treating the arena's rows as All Range Mode after the kill, so a ray fired there stopped at the arena's edge; since v0.31.0 the game turns those rows back to plain hexes. It now asks whether the Gatekeeper still stands, as the game does. The greedy bot's `node sim.js 1000 p2` moves from 21.9% to 21.7% wins.

## [0.41.7] - 2026-12-14

### Changed
- **A bigger, softer die-roll void on a computer.** On a desktop the void still opens in the empty space at the top left, under the board key, and keeps one size and place in a window whichever column the Skiff is in. It now sits farther from the stage's left edge, its black disk is wider and its edge fades out softly instead of in a narrow band, so it reads larger: at 1920x1080 the solid black alone is about 270 px across. The die spins on the spot in the middle of the void, with no hop, and keeps clear of the fade on every face; the outcome word and the caption grow with it, and a long caption moves above the die rather than pushing it aside. Phones, tablets, free look and the Gatekeeper's cinematic keep the centred void as before.

## [0.41.6] - 2026-12-14

### Changed
- **Perk badges in the codex.** Each of the five perks now has its own badge, a raised emblem on a steel hexagon in the perk's colour: a lightning bolt through a ring for Overcharge, a diamond in corner brackets for Targeting lock, a shield with a shot glancing off for Deflector, chevrons over a jet flame for Cold burn and a ghost trailing speed lines for Ghost signal. Salvage and perks drops its perk table for one card per perk, with the badge at the top and centre, the perk's name in its colour, what it does and how many uses it lasts. The cards sit three to a row on a computer, two on a tablet and one on a phone. The badges come from the 3D models in `assets/perk-badges.js`, seen from the front.

## [0.41.5] - 2026-12-14

### Changed
- **Docs sweep after v0.37.4 to v0.41.4.** The README, the codex, the sound workbench's notes and the developer docs catch up with everything since the last sweep, and every README and codex picture is re-taken on the glass deck.
  - The codex calls the second step of a turn the **Attack** step (turn summary, step tracker, the aim ring), keeping "shoot" as a plain verb.
  - The reticle is gone from the codex and README: the target outline that strobes red to pink is described in Interface, Combat and the Overmind, and the aim section is now "The target outline and the aim ring".
  - The death recap's paragraph in Missions and scoring describes the one stacked damage bar, and the Colour-blind board row mentions its stripes and hatches.
  - Salvage and perks and the Gatekeeper's banked perk describe the Keep or Activate now choice.
  - Where the die-roll void opens on a computer and on a phone, the Free look photo button, and Lite, Standard and Full graphics (codex and README).
  - The debug view's header shows the fire phase as `fire (Attack step)`.

## [0.41.4] - 2026-12-14

### Fixed
- **Your hit, then your thrust roll.** The same wait as for a hit on your Skiff (v0.41.2) now follows your own hits. When your shot ends your turn with a hit, your next thrust roll waits until the explosion on the target has played out and its sound has finished, then half a beat more. As before, the half beat follows the Die rolls setting, and with Die rolls Off your turn starts at once.

## [0.41.3] - 2026-12-14

### Fixed
- **The DEFEAT banner's keep holds still.** The Overmind's tall middle tower on the DEFEAT banner, the one with the red eye, no longer strobes. Its face used to flash bright and dim and the eye's glow swelled every 1.6 seconds for as long as the banner stayed up. Now the keep lights once as the Overmind rises, like the blocks around it, and stays steady. With Reduce motion on, the same pulse ran as a very fast flicker for the first three seconds; that is gone too. The five spires' red light shafts still strobe slowly, as they do in the game, and hold still with Reduce motion.

## [0.41.2] - 2026-12-13

### Fixed
- **A hit, then your thrust roll.** When the enemy's last shot of its turn hits your Skiff, your thrust roll no longer opens on top of the explosion. It now waits until the explosion on the Skiff has played out and the hit sound has finished, then half a beat more, before the turn-end chime and the thrust die. The half beat follows Settings > General > Die rolls: shorter at Fast, longer at Slow. With Die rolls Off your turn starts at once, as before.

## [0.41.1] - 2026-12-13

### Changed
- **Attack step.** The second step of your turn is now called Attack instead of Shoot: in the top bar's tracker (Move, Attack, Overmind), its tooltip, the navicomputer readout while you aim, the Rules sheet and the All Range Mode aim tip.

## [0.41.0] - 2026-12-13

### Changed
- **Targeting outline.** You asked for something cleaner than the spinning, throbbing reticle. The piece your ray is lined up on now gets a flat outline around its shape, like an outline drawn on a sprite. It stays the same width and follows the piece's outline from any camera angle, and it still shows when a wall is in front of the piece. The outline strobes between red and bright pink, so it stands out on red pieces and in the red-lit arena. With Reduce motion on it stays bright pink. For the Overmind, only the spire your ray hits is outlined.

## [0.40.3] - 2026-12-13

### Changed
- **Starfield.** A faint violet nebula and stars replace the planet in the upper left of the board view and Free Look.

## [0.40.2] - 2026-12-13

### Fixed
- **Overmind's turn in the top bar.** The phase tracker's Overmind step now lights for the whole enemy turn, while Darts, turrets, ion towers, crossfire and the shields act. Before, the pill stayed on Shoot after you fired, and slid back to Move when you pressed End turn or moved after firing, until a hit on your Skiff moved it.

## [0.40.1] - 2026-12-13

### Fixed
- **Skiff engines.** Two pale cones no longer stick up behind the Skiff's engines in flight. They are the hot cores of its jet flames, and they now sit inside the flames, pointing back along them, with a soft orange glow around the burn.

### Changed
- **Die rolls on a computer.** The void now opens in the empty space at the top left of the screen, under the board key, so the board and your Skiff stay in sight while the die rolls. It is as large as that space allows, with a little clear space around it, and keeps the same size and place for every roll. Phones and tablets still open it in the middle of the board.

## [0.40.0] - 2026-12-13

### Changed
- **Graphics settings.** Choose Lite, Standard or Full on any device. Standard is the previous phone preset and remains the phone default. Full now brings shadows, deck reflections and higher detail to phones too.
- **Active graphics.** Settings shows which profile is running while a change waits for reload. A browser graphics reset still selects Lite for the next load. Players can switch back after recovery.

## [0.39.0] - 2026-12-13

### Added
- **Free Look photos.** Zoom closer to the Skiff and use the camera button to download a PNG of the board without the controls.
- **Glass deck.** A crescent planet and layers of stars and dust sit behind the board. Inlaid hex edges, etched tracks and an illuminated perimeter distinguish the sectors. Full graphics on a fine pointer add reflections, close-up fittings, engine trails and a Deflector pulse.

### Changed
- **Mobile rendering.** Phones and Lite use smaller deck textures. The renderer batches repeated wall sections and rail dashes, and draws ordinary movement tiles with one shared stamp. Touch devices retain their lighter graphics path, and losing the WebGL context still selects Lite for the next load.
- **Outer wall.** Its finish now follows the current mission layout as well as the cadet course.

## [0.38.1] - 2026-12-13

### Fixed
- **The Pylon's beam fades out as it rises.** The thin beam from a Pylon's orb used to stop in mid-air with a visible end. It now runs higher and fades away as it goes up, so it has no end you can see.
- **No black showing through the turrets' white domes.** The hatch on top of each turret's dome was half sunk into it, so a dark crescent showed through the white. It now sits on the dome, tilted to its curve.
- **No black post inside the scanner dish.** The mast under each scanner dish poked through its middle and showed as a black upright inside it. The dish now sits in front of the mast on a small hub, so the mast stays behind it as the dish turns.

## [0.38.0] - 2026-12-13

### Added
- **Choose between perks.** You spotted that flying into a perk canister while another perk was running quietly replaced it. Now the move pauses on the canister's hex and the ACTION pop-up over the Skiff asks: **Keep Overcharge** (2 shots left · leave the canister) or **Activate Targeting lock now** (3 shots · Overcharge ends). You picked the "Activate … now" wording so it can't be mistaken for banking. Keep leaves the canister where it is, to run out as usual (in All Range Mode you can fly back to it). Escape keeps, and a stray click or key doesn't answer for you.
- **The same perk tops up.** Flying into a canister of the perk you already have asks nothing: it refills to its full uses.
- **The banked perk asks too.** Pressing Use (or P) on the Gatekeeper's banked perk while another perk is running shows the same choice; Keep leaves it in the bank.
## [0.37.5] - 2026-12-13

### Changed
- **The scanner cursor is a hexagon.** When you point at a piece you can scan, the cursor used to be a diamond: a square tile from the days of the square grid. It's now one board hex, drawn at the same slant as the hexes under it, with the same cyan-to-pink edge and sweeping scan bar.

## [0.37.4] - 2026-12-13

### Changed
- **The death recap's damage is one bar.** You asked to reclaim space in WHAT BROUGHT YOU DOWN, which gave every enemy that hit you a row and a bar of its own. It is now one bar split into coloured pieces by each source's share of the hits, biggest first, with a key under it ("Dart 50%") and the total hits beside the heading. A white marker sits over the piece that dealt the final blow, and the final-blow line folds into the roll line under the key. Past six sources the smallest share a grey Other piece (hover it to see which). The colours are checked for colour-vision deficiency on the card, and with the Colour-blind board setting on each piece also gets its own stripe or hatch. On a phone the card is about 15% shorter with three sources and more with each source after that.

## [0.37.3] - 2026-12-13

### Changed
- **Climbing in place is your move.** You asked whether a climb or dive at the start of a turn should stop you from flying on. That's the rule: you get one move a turn, and climbing or diving in place uses it up, with any thrust left over lost. To climb and fly in the same turn, pick the altitude first and then click a lit hex, which does both in one move. The in-game move hint, the Rules sheet and the codex's Flight and altitude chapter now say so.

## [0.37.2] - 2026-12-13

### Fixed
- **Codex: the chapter list scrolls on phones.** The Chapters panel slid up under the top bar and stopped at the screen's edge, so the last chapters couldn't be reached. It now sits right under the top bar, scrolls on its own (the page behind it stays put), keeps clear of the notch and the home bar, and opens with the current chapter in view. Checked on phone sizes in portrait and landscape.
- **Codex: on a phone, tapping a chapter opens its sections.** In the Chapters panel a chapter used to be a link, so a tap left the page before you could see what was in it. Now a tap opens the chapter's sections in place (one chapter at a time, with ▸ / ▾), and the first link inside, **Start of chapter**, goes to the chapter itself. The panel lists every chapter's sections, not just the open page's, and its rows are thumb-sized. The desktop sidebar is unchanged: chapters are links and only the open page's sections show.
- **Codex: chapter numbers in the list.** The open page's section links counted as chapters, so the chapters after it were numbered too high (on Contents, Interface showed 05). Each chapter keeps its own number now.
- **Codex: the Contents heading.** It read "Pilot's codex" over "Astro Rush codex"; it now reads "Astro Rush" over "The pilot's codex".

## [0.37.1] - 2026-12-13

### Changed
- **Debug view: every piece added since v0.28.0.** You asked to bring the debug tool up to date with everything that has changed since it was last reworked. The board, the piece table, Copy state and replay files now show:
  - **The Gatekeeper's arena:** its rail (gold dashes on row 35), the sealed inner wall (`SEAL W4` in violet, gone once it sinks), the warned fan of laser beams named `GL SW 5+`, `GL S 5+`, `GL SE 5+`, and whether the Gatekeeper is awake or asleep until row 29. The arena's purple All Range Mode floor goes back to plain hexes when the Gatekeeper falls, and the header says the arena powered down.
  - **The edge force fields:** a cyan bar behind row 31 in the arena and behind row 57 in the approach zone, where no move goes back.
  - **The Overmind's crossfire fan:** lines are named by spire and direction with their roll (`XF E-S 4+`) instead of `XF1`–`XF3`; the header lists the rows where crossfire and rockets start.
  - **On a warned line:** the header says `ON WARNED LINE GL S (hits 5+)`, and the Gatekeeper's or Overmind's row turns red.
  - **Salvage:** each gun, scanner dish and Dart shows the d20 a kill needs to drop a canister (`salvage 17+`), and a canister says when its perk goes to the bank.
  - **Die rolls:** the header shows the Die rolls setting and, while a roll is on screen, the roll's name, die and result. Shields still building or dismantling show in Copy state.
  - **OVERMIND** is written in large letters down the Overmind's blank armour hexes at the end of the board.
  - The header has a line of its own for the Gatekeeper and the Overmind, and "lance" is now "laser beam" everywhere in the view.
- **Replay files are format 2.** They carry the new rules and each turn's salvage needs and Die rolls setting. `tools/replay.html` still opens format 1 files.

## [0.37.0] - 2026-12-13

### Changed
- **Perks last for uses, not turns.** A perk used to run 3 turns, counting the turn you collected it, so an Overcharge often ran out before anything was in range. Now it counts down only when it does something, and it waits for you while you hunt for a target:
  - **Overcharge** and **Targeting lock**: 3 shots. Each shot you fire uses one, hit or miss.
  - **Cold burn**: 3 thrust rolls, starting with your next.
  - **Ghost signal**: 3 volleys. Each enemy turn in which turrets or ion towers fire at you uses one, however many fire.
  - **Deflector**: until it absorbs a hit.
  A perk still ends when another replaces it or when the mission ends. The Gatekeeper's banked perk works the same way once you press Use (or P).
- **The Perk row counts uses.** One pip per use left, and the text says what's left: "2 shots left", "1 roll left", "until hit". The Skiff's card, the perk's tip, the canister's card and the action log say the same, and the log says "Overcharge used up" when the last use goes. The **Perk wears off** sound is now **Perk used up** and plays right after the last use.
- **Cold burn's +1 thrust pip** now shows only on turns the perk added it (not on the turn you pick it up, when your roll came before it).
- **Debug view:** the header shows a perk's uses left ("perk overcharge (2 shots left)", "until hit" for a Deflector) and a banked perk; Copy state and replays say the same.
- **Codex:** Salvage and perks has a **Lasts** column and explains uses; Combat, Flight, Interface and the Gatekeeper's banked perk say how long each perk lasts; the Perk row picture and the salvage canister's card are re-rendered. The README has no perk durations, so it is unchanged.

### Added
- **`tools/hex-sim/perks.js`**: salvage and perks in the hex sim (drops, canisters, the five perks), comparing perk timing rules. 10,000 bot missions each: with 3 turns, 35% of perks did nothing (Deflector 65%, Ghost signal 78%); with uses, 10%. The bot's win rate goes from 23.9% to 25.7% (`node perks.js 10000`, results in `tools/hex-sim/out-perks.json`). `sim.js` runs without it exactly as before.

## [0.36.2] - 2026-12-13

### Fixed
- **Codex and README sweep after v0.32.1.** You asked for a full check that the codex, the README and the Rules sheet still match the game after PRs 48 to 54. Most chapters had been updated as each change landed; what had slipped:
  - **Threat rings are an assist, off by default in a mission.** Flight, Combat ("Judge it yourself") and Hazards still said a red ring always warns you of a gun. They now say the rings show only with the Threat rings assist on, and that scanning the guns is how you read their reach otherwise.
  - **All Range Mode's edge force field in Hazards.** The Force fields section listed only the wall caps and the gate. It now covers the field that rises behind you in the Gatekeeper's arena and the approach zone: it costs nothing because you can't cross it, it stops your ray, and warned laser beams end on it.
  - **The Overmind's turn, in order.** Combat now lists it as the game plays it: the rocket steers, the crossfire fires, the shields move, a new rocket launches if none is in flight, then the next fan is warned.
  - **Reduce motion** in Controls and settings now also lists the edge force fields and the Overmind's shields appearing and vanishing at once, and the debrief's numbers showing without counting up.
  - The Interface chapter called the Gatekeeper's weapon "lances" in one place; it is laser beams. It also says the board key's Clear swatch turns cyan in All Range Mode.
  - **Rules sheet:** All Range Mode's line said to aim "with the ring around your Skiff"; since v0.33.1 the arrows sit on the edges of your Skiff's hex, and it says so. The aim ring's hover help says the same, and that pink arrows have a target down their line.
- **Pictures re-taken** where the game has moved on: the README's approach zone and reticle screenshots (both still showed green move hexes, the old floating aim ring and no force field; the approach zone one also showed a single crossfire diagonal), and in the codex the aim ring, the crossfire fan, the homing rocket and the Gatekeeper's arena (now with the zone's force field behind the Skiff), the Gatekeeper's fall, and the foot of the Rules sheet. Their descriptions say what they show now. The rocket picture is its own shot (`node codex.js rocket`), at 1x: at 2x the force field made the headless screenshot time out.
- `tools/tests/README.md` no longer says the approach zone has no force field, and calls the Gatekeeper's weapon laser beams.

## [0.36.1] - 2026-12-13

### Fixed
- **A hit that doesn't destroy now makes a sound.** Your ray's zap played when you fired, but if the die roll hit a piece that takes more than one hit and it survived, nothing followed: only a kill played a sound (the Explosion). So the first hit on an ion tower, the first hit on a Pylon and the first two hits on the Gatekeeper were silent. They now play a new **Armour hit** sound: a short crack and a metallic clang that drops an octave. Knocking out one of the Overmind's spires (other than the last, which plays Boss destroyed) was silent too and now plays the Explosion. The new sound is in Settings > Audio > Sound check and in the sound workbench (`tools/sfx.html`) with its notes and a "Wing an ion tower" scene, so you can tune it there.
- **The sound workbench follows the die-roll void.** Its notes and Play in context scenes still timed every die roll at v0.35's 0.85 s; since v0.36.0 a roll's void takes about 2 s at Normal. Scenes now count rolls separately (`SFX_NOTES.roll`, checked against the game's `VT` by `tools/tests/sfxbench.js`), and Play in context has a **Die rolls** choice (Off, Fast, Normal, Slow) beside Speed, which, as in the game, no longer changes rolls.

## [0.36.0] - 2026-12-13

### Changed
- **Die rolls open a void.** Every roll now opens a round black void in the middle of the board, about half the play area, with a soft edge. A 3D die tumbles in it and lands on the rolled face, the outcome flashes across it, then the void swallows the die and closes and the game carries on. A white line under the die says whose roll it is (YOUR RAY · RAY TURRET, DART FIRES, THRUST, OVERMIND SHIELDS, GATEKEEPER). It replaces the little roll cards that popped up over the board, and it explains why the game pauses on a roll. At Normal a roll takes about 2 seconds.
- **One die look for every roll:** a rounded six-sided die with nebula faces, muted stars and bright white pips or numbers.
- **The outcome word says whether the roll went your way.** Green when it did (your HIT, an enemy's MISS), red when it didn't (your MISS, an enemy's HIT). Rolls with no pass or fail use their own colour: THRUST n in cyan, the Overmind's shield moves and the Gatekeeper's slides (◀ SLIDE LEFT, HOLD, SLIDE RIGHT ▶) in violet. The streaks beside the word take the roll's colour: pink for your ray, red for enemy fire. The Gatekeeper's slide reads HOLD when the slide is blocked.
- **Salvage drops roll a d20,** at once and without a void, so a kill doesn't make you sit through a second roll (the action log shows it; the void for it is still in the code, behind `SALVAGE_VOID`). Each 5% of drop chance is one face, so the odds are exactly the same as before: a Dart or ray turret needs 17+, a scanner dish 15+, an ion tower 14+; each dry kill takes 2 off the roll it needs and running low takes 3 off. At 100% it drops without a roll. A miss now logs "No salvage from the Dart".
- **Game speed** no longer changes die rolls; the new Die rolls setting does.

### Added
- **Settings › General › Die rolls:** a slider with Off · Fast · Normal · Slow. Fast halves the void, Slow makes it 1.5 times as long, and Off skips it altogether: no pause, and the action log still shows every roll. It is remembered on this device.
- **Skip a roll** with a click, Space or Enter: the word slides out and the void closes at once; a second press ends it. The key press doesn't reach the game.
- **Reduce motion:** the void fades in and out instead of growing, and the die is shown already landed, without tumbling, streaks or a slam.

## [0.35.2] - 2026-12-13

### Fixed
- **No holes in the move highlight on the way into All Range Mode.** Flying up to the Gatekeeper's arena (or the approach zone), the hexes you could reach past the zone's first row showed All Range Mode's lit six-way marks instead of the cyan highlight, so the reachable region looked like it had holes in it. The lit marks now take over only once the Skiff is inside All Range Mode; until then every hex you can reach gets the normal highlight. `tools/tests/gatekeeper.js` checks both sides of the arena's edge; codex Interface chapter updated.
- **The legend's Clear swatch no longer goes blank** after you leave All Range Mode's move step: it went back to no colour at all instead of green.

## [0.35.1] - 2026-12-13

### Changed
- **A force field seals the approach zone behind you.** You asked to reverse v0.33.1's call: flying into the approach zone now raises the same banded force field the Gatekeeper's arena has, band by band over a glowing seam, along the zone's first row. It behaves the same way. You can't fly back out of the zone (from its first row the moves back to the row behind are gone), your ray already stopped at the zone's edge, and the Overmind's crossfire laser beams that run out of the back of the zone (such as a spire's straight line) end on it in a hex ripple instead of in midair. The field also comes back up if you reload mid-fight. `tools/tests/armedge.js` checks the field, the lost back moves and the ripple; codex Flight, Bastion and Overmind chapters and the Rules sheet updated.

## [0.35.0] - 2026-12-12

### Changed
- **One spire fires a fan of three.** Each turn the Overmind warns of one spire's whole fan of crossfire, like the Gatekeeper's: both diagonals and, new, straight down the spire's own column. It's the spire whose line passes nearest you. The three crystals charge together and all three laser beams strike at once; you roll once if you're on a line. Before, it was a single diagonal. The straight line runs up the column you shoot a spire from, so every shot at a spire is now "fire, then get off the red hexes". It's harder: in 2,000 bot runs (`node tools/hex-sim/sim.js 2000 cf`) the win rate goes from about 30% to about 19%, and crossfire's share of losses goes from 11% to 26% (your pick of four options, over every open spire firing). `TUNE.crossfireFan` (0 puts the single diagonal back). Codex Overmind, Hazards and Combat chapters, the Rules sheet and the Overmind's tip updated.

## [0.34.1] - 2026-12-12

### Changed
- **The Overmind's spires fire laser beams, like the Gatekeeper.** Its crossfire now charges and strikes exactly as the Gatekeeper's beams do: the data crystal facing the warned line glows up toward an intense red for about a second, in the same flickering red bloom and soft red halo, then the line fires as a thick laser beam with a white-hot core that thins out and fades, and the crystal settles back. The warning line and the beam start from the centre of the crystal, and the spent red hexes fade out instead of snapping off. It uses the Gatekeeper's code (`chargeGem`, `gemGlow`, `gemCharge`, `fadeLines`), not a copy. The rules are unchanged: the same lines, the same warning, the same roll for each line you're on.
- **The same sounds.** The rising charge-up whine and the crackling volley zap now play for the Overmind's crossfire too, and it no longer uses the generic enemy fire sound. Settings > Sound check calls them **Laser charge-up** and **Laser beams**; the sound workbench's notes and "The Overmind's turn" scene follow.
- **Shields power down and up instead of flying across.** When the shield die moves the Overmind's shields, a shield leaving a spire dismantles from the top down, then the spire it moves to builds a new one from the deck upward, with a bright band riding the build line. A spire that keeps a shield keeps it standing. A shield that goes dark for good (its Pylon destroyed, or no spire left to guard) dismantles the same way. Fast plays it twice as quickly; with Reduce motion on, the shields simply switch. The die's pop-up and the log now say the shields *move*. New check `tools/tests/overmindfx.js`; codex Overmind and Combat chapters updated.

## [0.34.0] - 2026-12-12

### Added
- **Sound effects can carry effects.** A sound in the `SFX` object can now have an `fx` object from the new `sfx-fx.js`: reverb, echo (which can climb or fall in pitch with each repeat), drive, bitcrush, tremolo, reverse and fade out are applied once, when the game first builds the sound, so they cost nothing per play; pitch variety (each play a little higher or lower) and pan are applied as it plays. No sound uses one yet, so the game sounds the same until one is added. The reverb is Freeverb's public-domain design (eight comb filters into four allpasses), in mono.
- **The sound workbench, `tools/sfx.html`**, a developer page for auditing and editing every sound effect. It reads the `SFX` object live from `index.html` and says exactly when each sound plays, checked against every `sfx()` call (which it also lists live). Every jsfxr parameter has a slider, with A/B against the game's version, waveforms, loudness, layers, mutate and randomize with locks, pitch, length and volume steps, and undo. **Add effect** puts any of them on a sound in one click, starting from a preset and opening its own sliders; **Quick shapes** set a few jsfxr sliders at once (warble, wobble, stutter, chime, octave drop, pitch drop or rise, punch, swell, muffle, radio, jet, lo-fi rate). There is also a 57-sound starter library plus jsfxr's generators, 21 "play in context" scenes at the game's timing, a loudness table, and exports to paste back into the game. See `docs/sound-effects.md`. New check `tools/tests/sfxbench.js`.

## [0.33.1] - 2026-12-12

### Changed
- **The aim arrows lie on the deck.** In All Range Mode the six aim arrows are chevrons on the edges of your Skiff's hex instead of a floating ring: the aim glows hot red, a line with a target in it is pink, other open lines are violet, and an edge whose line would leave the zone stays a plain dim edge. The arrows' tap targets and the Q / E key caps stay; the dashed corner outline and the edge highlight are gone. (Your pick, prototyped in the Gatekeeper fan thread.) New check in `tools/tests/armedge.js`; codex Interface, Flight and Controls updated, `ui-ring.jpg` re-rendered.
- **The Gatekeeper fires laser beams.** What the game, the codex and the README called its "lance" is now its laser beams, everywhere you read it: the tip, the course plotter, the unit card's range, the log, the roll pop-up, the death recap and the codex (the codex section is now `gatekeeper.html#laser`). The code's `TUNE.lance*` names stay as they are.
- **Its data crystals charge up before they fire.** For about a second the crystals facing the three warned beams glow up toward an intense red, in a flickering red bloom ringed by a red halo, then fire. The beams, and the faint red lines that warn of them, start from the centre of the crystals. All three fire at once in one volley (your call: more dramatic, and a shorter fight), and you roll once if you're on a line. Each beam strikes thicker, a red beam round a thin white-hot core, then at once thins out and fades, and its crystal settles back. Clip `design/arm-edge/laser-beams.gif`.
- **The charge and the volley have their own sounds.** A rising whine plays while the crystals charge (about 1 s, the length of the charge, sped up to match on Fast), and one crackling zap for the whole volley dies away with the beams (about 0.7 s). New sound slots `laserCharge` and `laserFire` (in Settings > Sound check under Weapons); the Gatekeeper's beams no longer use the generic enemy fire sound. `sfx()` takes an optional playback rate.

### Added
- **A force field seals the Gatekeeper's arena behind you.** As you fly into the arena, a force field rises along its first row, band by band, the same banded curtain that caps the walls, over a glowing seam on the deck. It marks the border, explains why you can't fly or shoot back out, and the Gatekeeper's straight laser beam now ends on it in a hex ripple instead of stopping in midair. It sinks after the arena powers down. The approach zone and the board's sides get none (your call). Clip in `design/arm-edge/`.

### Fixed
- **All Range Mode keeps your ray inside the zone.** From the Gatekeeper's arena or the approach zone your ray used to reach back past the zone's first row, so a fuel pod a few rows behind the arena could be lined up and blasted by firing backwards. The ray now stops at the zone's edge: nothing outside the zone can be aimed at, fired at or offered in the ACTION menu while you're inside it. The level generator's pickup check follows the same rule (0 rerolls over 500 levels), and so does the hex sim.
- **The aim ring no longer gets in the way of short moves.** In the move step the ring goes quiet: its arrows fade, the key caps go, and a click passes straight through to the hex beneath, so a 1- or 2-hex move never lands on the big aim arrow. You can still aim before you move by clicking a target in line or with Q / E. In the shoot step the ring comes alive as before (your pick of four options).
- **The aim ring drops arrows that point nowhere.** On the zone's first row the arrows pointing back out of it are gone (S, SW and SE on columns A, C, E, G and I; S on the others), and so are the arrows off the board's sides. Q and E skip the missing arrows, and the aim falls back to straight ahead if your line is no longer there after a move. New check `tools/tests/armedge.js`.

## [0.33.0] - 2026-12-12

### Changed
- **The Gatekeeper fans its lances.** Each turn it now warns of three lances at once, down-left, straight down its column and down-right, instead of the one diagonal nearest you. Those are the only lines you can hit it along from inside the arena, so sitting straight in front of it and chasing it column by column is no longer safe: shoot first, then fly off the red hexes before your turn ends. To keep the fight fair the lance now hits on **5+** (6+ at ALT 3), down from 4+. The tip, the course plotter, its unit card, the log and the codex say so. The knobs are `TUNE.lanceFan`, `TUNE.lanceNeed` and `TUNE.lanceReach`.
- **All Range Mode's move step is quieter.** Instead of green fills with heavy frames, every six-way mark in the zone dims and the marks on the hexes you can reach light up: cyan for a clear path, amber for a hazard, red where warned fire (crossfire or the Gatekeeper's lances) will land; the one under the pointer glows brighter. The lit marks are kept soft, about half as bright as a full glow, so they don't drown the board. A hex outside the zone you can step back to gets a thin cyan frame, and the board key's Clear swatch turns cyan. Outside All Range Mode nothing changes.
- **Settings has an Assists tab.** It holds **Hints** (moved from General) and a new **Fire warning lines** switch: off, warned crossfire and the Gatekeeper's lances show only their red hexes, without the thin red line along them. It also has **Auto-aim**, **Course plotter warnings** and **Threat notes** switches (on by default) and **Threat rings** (off by default): the red rings on hexes a gun covers, until now only in the cadet run, can now be shown in missions too, with the guns listed in the course plotter. The codex's Settings section lists them all.
- The hex sim's new `keeper` report compares the Gatekeeper's attacks (`node tools/hex-sim/sim.js 2000 keeper`): bot win rate 35.3% with the old lance, 30.1% with the fan at 5+ (0.08 shields lost to the lance per mission, now 0.46).

## [0.32.1] - 2026-12-11

### Changed
- **The README is thinner.** It keeps what the game is, a short how-to-play, four screenshots and the credits, and points to the codex, with a table of its chapters, for everything else, so the rules are written down in one place. Its credits list every inspiration, matching the About sheet.
- **The codex catches up with v0.30.0 to v0.32.0.** The top bar's readout is just LEVEL; the ☰ menu has About; All Range Mode is shown by six-way hex marks, with no cyan seam; the Gatekeeper's arena powers down when it falls; the Skiff banks and pitches in flight (Flight and altitude), and Reduce motion keeps it level; two-pilot games show whose turn it is in the score label. Its pictures of the top bar, the whole screen, the approach zone, the board, the Gatekeeper's arena, the Rules and Settings are re-rendered, the screenshots in `assets/` that showed the old top bar or the seam are re-taken (approach, reticle, victory, defeat, debrief, death recap, ACTION menu, log, Pylon, scanner), and the Inspirations add the Metroid nod. The codex's top-bar picture now always shows a roll of 4.
- **Every list of inspirations now matches.** The Credits panel and CREDITS.md name the Somersault alongside All Range Mode as Star Fox 64 nods; the README, codex, About sheet, Credits panel and CREDITS.md all list StarCraft, Quake II, Star Fox 64, Tron and the Vex Network, and Metroid.
- The Settings sheet's Reduce motion line says the Skiff flies level.

## [0.32.0] - 2026-12-11

### Added
- **The Skiff flies like it runs on thrust.** It banks into every column change, right wing down to go right, and the more columns a move crosses in a row the steeper the bank (about 27° for one, 40° for two, 52° for three, up to 63°), with a touch of yaw into the turn. It pitches its nose up to climb and down to dive, steeper for a climb or dive of more levels. It rolls back level once the move is over, or on a straight hex between column changes. The Somersault keeps its loop. Darts still hover and turn to face where they go.
- The attitude runs on game time: it holds still in free look, keeps pace on Fast, and **Reduce motion** keeps the Skiff level, as before.
- New check `tools/tests/attitude.js`.

## [0.31.1] - 2026-12-11

### Changed
- **The codex's unit pictures are portraits now.** Each piece (the Skiff, a Dart, the ray turret, ion tower, scanner dish, fuel pod, repair cell, Pylon, homing rocket and the Gatekeeper) stands alone on the box art's backdrop, its dusk sky and mountains (without the sun) over the neon hex deck, in a three-quarter view, instead of an in-game close-up crowded with other pieces, the scanner ring and the Skiff. Air pieces ride their holo tether as in play. The game renders them itself (`__astroRush.unitArt`, the `portraits` shot of `node tools/tests/codex.js`), and the alt text describes the new pictures.

## [0.31.0] - 2026-12-11

### Changed
- **The Gatekeeper's arena powers down when it falls.** At the end of the kill scene, once the camera has swung back but before you get control, the arena's All Range Mode marks flicker out row by row, from the Gatekeeper's rail back toward you, to a short buzzing sound, and **ALL RANGE MODE OFF** flashes if you're inside. From then on the arena is plain hexes like the rest of Sector A: you fly forward and fire straight up your column, with no Hold position. Until now you could stay inside the arena and hover there, picking off the guns beyond the sunken wall. Skipping the scene ends it at once, Fast game speed halves it, and with Reduce motion on the marks simply switch off. The new sound is listed in the Sound check as **Arena powers down**.
- **No camera jump at the end of the Gatekeeper's kill scene.** The scene's camera used to cut from its perspective view to the flatter game view, so the picture visibly jumped. Now, once it has swung back, its lens narrows as it backs off until the view matches the game camera exactly, the letterbox bars slide away, and the arena powers down in the normal game view.

## [0.30.1] - 2026-12-11

### Added
- **A favicon: the Chrome A.** The title's Zen Dots "A", in the logo's chrome-over-sunset colours with its magenta rim and lean, on a dark violet tile, so it reads the same on light and dark browser tabs. It ships as `icon.svg` for modern browsers, a 16 and 32 px `favicon.ico` for older ones, and a 180 px `apple-touch-icon.png` for phone home screens. The game and every codex page link all three. How it was made and how to rebuild it: `design/favicon/`.

## [0.30.0] - 2026-12-11

### Added
- **About, in the ☰ menu.** Three parts: **THE STORY SO FAR**, a short and not very serious account of why you are flying into the Bastion alone; **INSPO AND VIBES**, the games and films Astro Rush draws on (moved here from the bottom of the Rules); and the version with its release date in the bottom-right corner, in the same small italic type the Rules footer used.
- **A new nod:** the music direction for the Gatekeeper and Overmind fights takes its cue from Nintendo's NES classic Metroid. It is in About, the Credits panel and CREDITS.md.

### Changed
- **The top bar's level readout just says LEVEL.** The game type beside it (SOLO MISSION, PILOT 1 OF 2, CADET RUN) is gone; in a 2-pilot game the Score label still names the pilot at the controls.
- **No cyan seam across the deck** where the Gatekeeper's arena and the approach zone start. Their six-way hex marks set All Range Mode apart on their own.
- **The Rules sheet ends with Full codex ↗.** The inspiration line and version under it moved to About.

## [0.29.1] - 2026-12-11

### Added
- **The Gatekeeper has its own music.** "Dark Fallout" by remaxim (CC-BY-SA 3.0, from OpenGameArt.org) plays from the moment the Gatekeeper wakes until it falls, then the level music returns. Its volume is set to sit level with the Overmind's theme. The Sound check lists it as **The Gatekeeper**, and the Credits panel, CREDITS.md and the README credit it in the same pattern as the other tracks.

## [0.29.0] - 2026-12-11

### Added
- **The Astro Rush codex**, the full pilot's manual, at `manual/` on the same site as the game: eleven chapters on the interface, the Bastion region by region, flight and altitude, combat (with every enemy's hit table), every unit, salvage and perks, hazards, the Gatekeeper, the Overmind, missions and scoring, and controls and settings. Every picture in it is rendered by the game, and its rule numbers are read from the game, so a balance change updates the codex in the same pull request (`node tools/tests/codex.js`, see [docs/codex.md](docs/codex.md)). Plain HTML styled like the game; it works on phones.
- **Codex ↗** in the title screen's footer, beside Settings and Credits, and **Full codex ↗** at the bottom of the in-game Rules. Both open the codex in a new tab.
- **A new nod in Credits, CREDITS.md, the README, the Rules footer and the codex:** the environment and unit designs mix the classic Tron film aesthetic with the Vex Network from Destiny.

### Changed
- **The Rules sheet keeps only the must-know rules:** the turn, the four altitudes, shields and fuel, All Range Mode, warned fire, the Gatekeeper and the Overmind. Every detail it used to carry (each enemy's numbers, salvage, scoring, levels) is in the codex.
- **The README is slimmer:** what the game is, how to play, four screenshots and a link to the codex, instead of repeating the rules, the feature list and the controls table. It now recommends a laptop or desktop.

## [0.28.1] - 2026-12-11

### Changed
- **No tagline on the art.** The box cover, the README banner (and the link preview image), the splash screen's box and the title screen no longer carry the "BREACH THE BASTION · SHUT DOWN THE OVERMIND" line or the dark pill behind it, so the chrome logo stands on its own over the scene. `assets/cover.png`, `assets/banner.png` and the title screenshot are re-rendered from the game. The same line is also gone as text: from under the README banner, from the link preview's description (now "An outrun space game in neon 3D that plays in your browser.") and from the title screen's screen-reader heading (now just "Astro Rush").

## [0.28.0] - 2026-12-11

### Added
- **The Gatekeeper, a miniboss halfway in.** The last five rows of Sector A (rows 31–35) are now the Gatekeeper's arena, an All Range Mode area in front of the inner wall, which is sealed from edge to edge. It's a lower-stakes place to learn All Range Mode before the Overmind: no guns reach the arena, and there are no rockets or crossfire.
  - Inside the arena you fly and fire along all six hex lines and can hold your hex, but you can't fly back below its first row. A cyan seam, an ARENA label and a gold rail along the wall's foot mark it on the board.
  - The Gatekeeper is a void-black spire with red gems, 3 HP, hit from ALT 0–2. Each of its turns it fires the lance it warned of, rolls a die to slide along its rail (1–2 left, 3–4 hold, 5–6 right; it never slides onto your hex), then aims the next lance down the diagonal (SW or SE) nearest you. A lance hits on 4+ (5+ at ALT 3), like crossfire. The red hexes of a spent lance fade out instead of vanishing.
  - **Its fall is a short cinematic.** On the final hit its gold rail and any warned lance fade off the deck. Then the music cuts, the camera swings down to the deck facing the Gatekeeper, it bursts apart in a fireball and debris, and the sealed wall sinks into the deck under a low rumble until it's gone, then the camera swings back and you have control again. Click or press Space, Enter or Esc to skip it. Fast game speed shortens it, and Reduce motion replaces the camera swings with cuts and the shake with stillness.
  - **Its wreck pays out:** +3 fuel, 800 points and a perk canister that always drops. Collect it and the perk is **banked**: the Perk row in the sidebar shows it with a dashed border and a Use tag. Tap it, or press **P**, on any of your turns to start its 3 turns. It replaces a perk that's running at the time. A banked perk you never use is lost when the mission ends.
- A music slot for the Gatekeeper's own theme. Once a track is added it plays from the moment the Gatekeeper wakes, and the Sound check lists it as **The Gatekeeper**. Until then the level music carries on.
- Two sounds in the Sound check: **Wall sinks** (the rumble) and **Boss destroyed** (the Overmind's explosion, now also the Gatekeeper's).
- Debug view: the arena gets its own band, the Gatekeeper is listed as GK with its HP and lance, and its lance shows on the board as GL.

### Changed
- The inner wall no longer has gaps: it opens only when the Gatekeeper falls, so the fight can't be skipped. Pilots no longer spend fuel crossing the arena to reach a gap.
- Sector A's own pieces now end three rows before the arena.
- The rules and the unit card cover the arena and the Gatekeeper. ALT 2 no longer lists "the inner wall" as something it clears.
- Saves from before v0.28.0 start a new mission, because their fortress has no arena.

### Balance
- Simulated over 2,000 missions (`node tools/hex-sim/sim.js 2000 p2`, which now plays the arena and uses its banked perk in the approach zone, or a Deflector when down to one shield): wins 27.9% → 35.3%. The bot brings the Gatekeeper down in 94% of missions, and its lance costs 0.08 shields a mission. Fuel losses are 3.6%, and no simulated mission ran dry inside the arena.

### Tests
- New `tools/tests/gatekeeper.js` covers the sealed wall, the arena floor, the lance, the slide, the cinematic and its skip, the wall clearing, the fuel, the banked perk (Perk row and P) and Reduce motion. `stuck.js` now pins the Skiff against the outer wall, and `debugview.js` expects the arena band. `validate.js` treats the sealed wall as open, since the Gatekeeper can always be shot down from the arena.

## [0.27.0] - 2026-12-11

### Added
- **Settings tabs: General and Audio.** Settings (☰ menu, or the Settings link on the title screen) now has two tabs. **Audio** holds the sound effects and music switches and volumes (they used to be all of Settings) and a new **Sound check**: a **Music** picker with each track named for where it plays (Title screen, Level, The Overmind, Victory, Defeat), with Play / Stop and a running time, and a **Sound effects** picker with all 22 sounds named for what they mean in play (Skiff ray, Hull hit, Threat warning, Low fuel and so on) in six groups, with the moment each one plays shown under it. Picking a sound plays it; picking another track while one plays switches to it.
- Previews play at the Audio tab's volumes even when a switch is off, so you can check the mix before turning sound on. The game's own music fades out while a track previews and comes back when you stop it or close Settings. Arrow keys move between the tabs.
- **Five new settings** on the General tab, under Gameplay and Display, all remembered between visits:
  - **Game speed: Normal / Fast.** Fast halves every wait on flights, dice rolls and the Overmind's turn.
  - **Hints.** Off drops the Navicomputer's numbered how-to steps, the coaching pop-ups (the mission-start prompt and "Still lined up... fire again"), the pulsing Fire ray and the first-time free-look help card. Facts about your move, such as costs and warnings, stay.
  - **Graphics: Full / Lite.** A switch for the existing lite graphics (fewer shadows and less shine, for phones and older computers), which used to need `?lite` in the address. It takes over on the next reload, and Settings offers a Reload now button.
  - **Reduce motion.** No screen shake, sweeping wall scans, moving chevrons, count-up tallies or sliding panels and menus. It starts out matching your device's reduce-motion setting and overrides it once changed.
  - **Colour-blind board.** Clear hexes turn blue and hazard hexes amber with stripes, and the Overmind's crossfire hexes get a cross-hatch, so no hex depends on telling red from green. The board key and its tooltips match.

## [0.26.7] - 2026-12-11

### Fixed
- **Darts can't shoot through each other.** When two Darts line up in your column to attack, only the front one can fire: the one behind it holds its fire, and the action log says so ("holds fire: another Dart at E23 is in its line"). A Dart's shot now stops at the first thing in its line, like your ray does: another Dart or a homing rocket at your altitude, a ground piece tall enough, a wall or a force field. A Dart at a different altitude doesn't block.
- **Darts no longer fly through each other.** A hunting Dart used to pass straight through another Dart's hex on its way to its spot (about 160 times in 2,000 simulated missions), so two Darts briefly sat in one hex. Now it takes another hex that brings it closer, or stops short. It still never ends its flight in a held hex. Their hit-and-run attack is unchanged: they still launch one a turn, line up in front of you for 2 turns and break off.

### Balance
- Simulated over 2,000 missions (`node tools/hex-sim/sim.js 2000 p2`): wins 27.1% → 27.9%, about the same; Dart damage 1.26 → 1.19 shields a mission. About 1 lined-up Dart shot in 17 is now blocked by another Dart.

## [0.26.6] - 2026-12-11

### Fixed
- **Debrief buttons on phones.** At the end of a mission the three buttons under the score (New fortress, Retry level, Look at the board after a defeat; Fly next level, Look at the board, Start over after a win) wrapped into an uneven two-and-one pile on a phone. On screens up to 520 px wide they now stack as full-width buttons, the main choice on top, each a comfortable 48 px tall. Desktop is unchanged.
- **No orange seam on the orange-to-pink buttons.** A 1 px orange line ran down the right edge of every main-choice button (the gradient repeated under its transparent border). It showed most on the full-width phone buttons; it's gone everywhere now.

## [0.26.4] - 2026-12-11

### Fixed
- **The homing rocket tip no longer tells you to dodge by altitude.** It said to "change altitude so it overshoots", but a rocket climbs or dives a step with every hex it flies, so once it is within 3 hexes it reaches you at any altitude. The tip, the rocket's scan card and the rules now give the real counters: shoot it down at its altitude, or slip past it so it ends a move behind you and overshoots, and don't ram it (a ram always costs a shield; a strike hits on 3+). The rules also say a rocket has no fuel limit: it stays in flight until one of those things happens. The cadet course's rocket hints match. Text only: no rule changes.

## [0.26.1] - 2026-12-11

### Fixed
- **Darts no longer vanish mid-fight.** When a hunting Dart's 2 turns were up it was taken out of play before its exit animation ran, so it blinked out where it stood, often right in front of you. Now it visibly climbs away off the side of the board, and only then leaves play. A waiting Dart you have flown past sinks to the deck before it powers down, instead of disappearing.
- **Darts bank and climb when they break off,** turning toward the side of the board they leave by instead of sliding off still facing you. A hunting Dart also turns to face the way it flies, then turns back to face you once it is in place.
- **Two Darts no longer end up in the same hex.** A Dart never ends its flight in a hex another Dart or rocket holds: when its spot 3 ahead of you is taken it heads for the nearest free hex in your column, and it stops short rather than share a hex.
- **A Dart lined up on you holds its spot.** One already in your column 1 or 2 hexes ahead stays there and fires, instead of backing off a hex to get exactly 3 ahead.
- The action log warns when a Dart is on its last pass ("breaks off next turn"), and the break-off and power-down lines name the Dart's hex.

### Balance
- Simulated over 2,000 missions (`node tools/hex-sim/sim.js 2000 p2`): wins 27.9% → 27.1%, about the same; Dart damage 1.20 → 1.26 shields a mission.

## [0.26.0] - 2026-12-11

### Changed
- **The side panel no longer moves or scrolls.** It has three fixed zones: **Skiff** (a big score, shields, fuel), **Command** (the altimeter, the move's cost, Fire ray, End turn) and an **info box** that flips between the **Navicomputer** and the **Action log**. Only the info box scrolls, so a long navicomputer note or a busy log can't push the controls out of view, and the panel's scrollbar no longer flickers in and out. Ideas taken from XCOM 2, Into the Breach and StarCraft II (fixed command card, information where you look, nothing important hidden behind a scroll).
- **Action log without losing the controls.** The Navicomputer / Action log pill now swaps only the info box (it used to swap the whole panel), and a **LATEST** line under the navicomputer always shows the newest log entry.
- **Aim on the board.** In All Range Mode a ring of six arrows around your Skiff replaces the aim pad in the side panel: click an arrow to aim (or press Q / E, whose key caps sit on the arrows they turn to), or click a target in line as before. The current aim is red, a line with a target in it is pink. In the fire step, and while the pointer is on the ring, the rest of the board dims so only your Skiff, its six firing lines and (in the move step) the hexes you can fly to stand out.
- **Key caps on the buttons:** Fire ray shows F, End turn shows SPACE, and W / S · 0–3 sit under the altimeter.
- **The board key** (Clear, Hazard, Crossfire) moved from the side panel onto the board, top left.
- **Top bar alignment:** Level, Turn and Thrust labels share one line and their values another, and the ? and ☰ buttons are as tall as the readout.
- **Phones:** the page no longer scrolls. The board keeps the screen and a two-row dock sits below it: score, shields and fuel as big coloured numbers (4/4, 27/30), then the altitude block, Fire ray (with the roll needed to hit), End turn and a Guide / Log button that opens the navicomputer and log in a pull-up drawer. The altitude block shows your planned altitude with chevrons; tap it and the full altimeter flies out above it.

## [0.24.2] - 2026-12-10

### Changed
- **The debug view fits the longer board.** With 63 rows the whole board no longer fits across the window, so the board is now a strip that scrolls sideways on its own, while the header, the history bar and the panels under it (every piece in play, the key, the events by turn) stay put. Each panel scrolls up and down by itself. Hexes are sized from the window's height, so every hex name stays legible (at least 9 px) instead of shrinking to fit the width.
- The strip **follows the Skiff**: it scrolls to it when the view opens, when a new turn starts and when a replay step moves it off screen. **⌖ Skiff** scrolls back to it any time.
- The column letters A–I stay pinned to both edges of the strip, and a zone band above the row numbers names each stretch (Space, Sector A, Sector B, approach zone, Overmind) with its rows; the names slide along so they stay in sight.
- A new **overview** under the bar shows the whole board at a glance, one cell per hex (walls, guns' reach, pieces, the Skiff), with a white frame around the part the strip shows. Click or drag it to scroll there. The mouse wheel scrolls the strip sideways, and you can drag it with the mouse.
- `tools/replay.html` gets the same layout.

### Fixed
- The debug view's zone caption still gave the v0.23 rows (Space 1–9 … Approach zone 30–33). The zone band reads them from the game, or from the replay file.

### Checks
- `tools/tests/debugview.js` checks the layout: the strip scrolls while the view and the panels stay put, the column letters stay in sight, every hex is named in at least 9 px, the zone band's rows come from `__astroRush.DBG`, the mouse wheel and ⌖ Skiff scroll the strip, opening the view and replaying turn 1 bring the Skiff into sight, and the replay viewer does the same.

## [0.24.0] - 2026-12-10

### Changed
- **Darts fire straight down their own column**, like your ray gun: from up to 3 hexes ahead in your column, at your altitude, on 4+. They used to fire from either neighbouring column too, so a Dart that had drifted beside you could hit you at an angle you couldn't answer.
- **Darts launch one a turn, nearest first.** Every deep-space Dart starts the mission waiting in its hex; each time the Overmind responds, the waiting Dart nearest you launches. A waiting Dart holds its hex and altitude and doesn't fire, though you can still shoot it or ram it. One you fly past powers down. Before, all four Darts struck at once on the first turns and often cost two or more shields before Sector A.
- **Darts hunt from in front.** A launched Dart hunts you for 2 turns: each turn it flies up to 3 hexes to get 3 hexes ahead of you in your column, climbing or diving up to 2 steps toward your altitude, then breaks off and streaks away. It no longer dives past and vanishes, so flying past a Dart doesn't shake it; but where it attacks from is always in your ray's lane, and your ray outranges it by one hex. Tuned by `TUNE.dartSpeed`, `dartLead` and `dartHunt`.
- The action log names each launch and break-off, and scanning a Dart says whether it is waiting, hunting (and for how many more turns) or breaking off.
- **Twice the room.** Every stretch of the board is twice as long: deep space 16 rows, Sector A 18, Sector B 20, so the board runs 63 rows instead of 36. The outer wall is on board row 17, the inner wall on 36, the approach zone starts at row 57 and the spires stand on row 61. Each sector keeps the same number of guns, so pieces stand about twice as far apart, with room to line up a shot or a pickup.
- **A 30-fuel tank and 4 fuel pods per sector** (20 and 3 before), to cover the longer flight. You launch, and start each new level, with a full 30. The fuel gauge has 6 groups of 5.
- The board is drawn in tiles no taller than 4,096 pixels, the most many phone GPUs can show in one texture.
- The cadet run keeps its own short course.

### Balance
- Simulated over 2,000 missions with the greedy bot (`node tools/hex-sim/sim.js 2000 p2`): wins 20.1% (v0.23.0) → 23.6% with the new Darts → **27.9%** with the longer board, 30-fuel tank and extra pods. Fuel causes 5.7% of losses (14.9% before), and a winning mission takes a median 26 turns (17 before). Keeping the 20-fuel tank on the longer board would drop wins to 11.8%. Opening turns with two or more Dart shots fall from 45% of missions to about 15%.

### Checks
- Checks and the sim read row numbers from the game (`__astroRush.DBG`: `OUTER_Y`, `INNER_Y`, `ZONE_Y`, `MAXROW`, `L`) instead of hard-coding them. `stuck.js` waits for the camera to settle after moving the Skiff a long way.
- New `tools/tests/darts.js`: every Dart starts waiting, exactly one launches a turn (the nearest), waiting Darts hold still, a hunting Dart that reaches its spot in your column fires while one a column off holds its fire, a Dart you've passed turns back, and one whose hunt is over breaks off.

## [0.23.0] - 2026-12-10

### Added
- **The Somersault.** Outside the approach zone the Skiff flies forward only, so until now every move left its hex. A Somersault loops it up and over (down and under from ALT 3) and back onto the same hex and altitude, still lined up on whatever it was aiming at. It costs 2 thrust (a roll of 1 can't do it) and the usual 1 fuel for the turn. It lives in the same button slot as Hold position, which only exists inside the zone, so you never see both: press **Somersault** or `Space`, or click your Skiff and pick **Somersault · 2 thrusts** in the ACTION menu. A force field or Dart at the loop's top altitude zaps or rams you, as on any flight path. A nod to Star Fox 64's somersault, like All Range Mode.
- **Fire before you move.** The one free shot per turn could always come before the move, but nothing showed it. Now the **Fire ray** button pulses during the move step whenever something is lined up, and when last turn's shot missed and the target is still in line, a toast says: "Still lined up on the fuel pod: fire again before you move." The move card and the Step 1 tip say so too.

### Checks
- New `tools/tests/somersault.js`: the button, Space, the ACTION menu entry, the loop back to the same hex for 1 fuel, a roll of 1, a loop from ALT 3 through a force field, Hold position in the zone, and the missed-shot pulse, toast and retry. `stuck.js` now expects the Skiff's ACTION menu to offer the Somersault when no climb is planned.
- `tools/hex-sim/sim.js 4000 loop` compares the greedy bot with and without the Somersault: win rate 19.8% without, 20.3% with it at 1 fuel (19.7% at 2 fuel), about 0.2 loops a mission. A pilot who loops every time something is lined up wins only 7.4% (3.0% at 2 fuel), mostly by running out of fuel, so camping doesn't pay.

## [0.22.1] - 2026-12-10

### Fixed
- **No more pickups stacked in one firing lane.** Two fuel pods (or a fuel pod and a repair cell or Pylon) could stand one directly behind the other in the same column, where the front one shields the one behind and leaves only the hex right in front of it to fire from. About 9 in 10 generated levels had at least one such pair within ray range (4 rows), and more than 4 in 10 had a touching pair. The generator now never puts a fuel pod, repair cell or Pylon within 4 rows of another one in the same column, and a sector that still ends up with a stacked pair is rebuilt on its own, like a sector with a trap hex. Layouts for a given seed change with this release.

### Checks
- New `tools/tests/stacked.js` checks the rule on hand-made pairs and that 500 generated levels have no stacked pickups. `validate.js` also reports stacked pickups and, for every pickup and Pylon, how many hexes in its lane it can be shot from (`secondShot`).

### Release process
- **Merging into `main` no longer changes the live game.** GitHub Pages now publishes only when the new `production` branch moves, through a release PR from `main` (workflow `deploy-pages.yml`). See [docs/releasing.md](docs/releasing.md).
- **Vercel previews for playtesting.** `vercel.json` and `.vercelignore` set the game up as a static Vercel project: every pull request, pushed branch and `main` gets a preview, and Vercel's production copy follows `production`.
- **Release check.** `release-check.yml` fails a release PR unless `VERSION` is higher than the live version and the changelog has an entry for it.

## [0.22.0] - 2026-12-10

### Added
- **Free look is now a photo mode.** Turning it on hides the top bar, the side panel and every board overlay (move highlights, the aim line, the reticle, crossfire warnings, the unit card, pop-ups), so the board fills the window. The short FREE LOOK bar across the top of the board is gone: a **FREE LOOK** label sits above the view controls instead, which stay open and read **+ − ? Reset view**. **Center** is hidden, since it only ever left free look.
- **A free look help card.** The first time free look opens in a session, a card explains the mode and lists the controls for mouse and keys and for touch (touch first on phones). The new **?** in the view controls brings it back.
- **SKIFF HUD | ACTION LOG.** A pill slider above the score card, styled like the Move / Shoot / Overmind tracker, swaps the side panel between the Skiff's HUD (score, shields, fuel, controls and the Navicomputer) and the action log. The log, formerly the collapsible ship's log under the HUD, now fills the panel and keeps the whole mission (up to 80 entries).
- README screenshots of free look and the action log.

### Changed
- **A red orb glows on each spire's floor**, the source of its light shaft and data beams. Looking into a spire used to show the All Range Mode mark on the hex below; that mark is gone from the five spire hexes. The orb pulses with the shaft and goes dark when the spire is knocked out.
- **Debug view moved into the ☰ menu** (with `?debug`), above Restart level, instead of a button of its own in the top bar.
- Every in-game README screenshot re-taken for the new side panel.

### Checks
- New `tools/tests/freelook.js` covers the photo mode, the help card and Reset view, plus the sidebar toggle. `topbar.js` expects Debug view in the menu, and `debugview.js` opens the view from the menu.

## [0.21.2] - 2026-12-10

### Changed
- **The Overmind's keep has plain black tops.** The three tallest towers at the back (the keep that holds the red eye and its two shoulders) had the cyan and white data streaks running across their top faces as well as their walls. Their tops are now plain black, like the armour towers in front; the walls keep their streaks.

## [0.21.1] - 2026-12-10

### Fixed
- **The deep-space nebula now ends on the hex edges.** v0.20.0 clipped the starfield to the hexes, but the pink and cyan nebula glow was still painted as a rectangle that stopped in a straight line level with the row 9 label. In columns B, D, F and H, where the row 8 hexes stand half a row higher, that line cut them in half and left their upper halves dark. The glow (and the stars) now fill every deep-space hex right to its edges, including the outer tips of columns A and I.

## [0.21.0] - 2026-12-10

### Changed
- **The Overmind is rebuilt on the hex grid.** Its five rectangular blocks, which didn't line up with the board's columns, are now five hollow crystal spires standing free on row 34 in columns A, C, E, G and I, in front of merged hex armour towers on rows 35–36 (A–C, D–F and G–I on row 35; A–B, C–D, E, F–G and H–I on row 36) and the keep with its red eye. Each spire has paper-thin walls, a red data crystal on every face you can shoot (straight up its column, or along a diagonal into an angled face), and a shaft of red light rising out of its top that strobes slowly and fades about one spire-height up.
- **New rules for the fight.** The Overmind has 5 health pips, one per spire. One hit on a crystal of a live, unshielded spire knocks that spire out: its crystals go dark, its light fades away, and it never fires crossfire or launches a rocket again. Knock out all five to shut the Overmind down. Each spire scores 400 (2,000 in all, as before). A ray up an armour column, or into a knocked-out spire, is absorbed.
- **Shields are honeycomb sleeves** that drop over a spire. The shield roll hops them one live spire left or right, skipping knocked-out spires and wrapping at the ends. At least one live spire always stays open: a shield with no spire left to guard powers down.
- **Crossfire leaves from each open spire's two angled faces** (SW and SE). **Homing rockets rise out of the open spire nearest you** and drop beside it.
- **Tuned for five spires.** With five targets instead of three hits, the fight got much harder (the greedy test bot's win rate fell from 44% to 8%), so: the Overmind now warns of and fires **1 crossfire line** a turn (was 2), the one passing nearest you; it has **2 shields** (was 3), so any two of its three Pylons strip them and the third is worth its 500 points; and you start every level with **20 fuel** (was 16), a full tank. The bot now wins about 19% of missions.
- **The DEFEAT banner's Overmind is redrawn** to match: the keep and its red eye over the merged armour, and five crystal spires in front with red light shafts strobing out of their tops. It shows the fight as you left it: spires you knocked out stand dark and the shields sit where they were.
- **The Tutorial button is hidden** on the title screen while the cadet run gets a major overhaul. Its code stays in place, and the README no longer mentions it.
- The rules, tips, scan cards, ray notes and ship's log talk about spires instead of sections. The debug view draws the spires on row 34 (SHIELD, OPEN or DOWN) and the armour in grey, and its header counts spires down; old replay files still open.
- `tools/hex-sim/sim.js` plays the new rules (`node sim.js 2000 p2`; `node sim.js 1000 tune` tries some tuning). `accept.js` checks the spires' lanes, shields skipping knocked-out spires, the last shield powering down and a five-spire win.
- Every README screenshot, the box cover and the banner re-rendered with the new Overmind and the v0.20.0 top bar; README and docs/ checked against the game.

### Fixed
- The debrief after a solo mission read "...out of the sky. turn 21."; it now says "Turn 21."
- The death recap's "How far you got" no longer reads "the approach zone: inside the Overmind's approach zone" when you fall inside it; it counts the rows left to the spires instead.

## [0.20.0] - 2026-12-10

### Added
- **A new top bar.** Left: the level and the kind of game (Solo mission, Pilot 1 of 2, Cadet run), the turn, and your thrust as a row of pips with what's left (4/5). The pips a previewed move would spend turn white, and spent ones dim. Middle: a three-step tracker, Move, Shoot and Overmind, in a pill-shaped bar where a gold pill slides under the current step and finished steps are ticked. Right: **?** opens the rules, and **☰** opens a menu with Settings, Rules, **Restart level** and New game. On phones the tracker drops to a second row.
- **A View button** at the board's corner holds the zoom, Center and Free look buttons. Press it and they slide out of it to the left, and it turns into a U-turn back button that tucks them away again.
- **Restart level.** From the menu, fly the same fortress again from the launch pad, with the shields, fuel and score you started the level with. It asks first.
- `tools/tests/topbar.js` checks the top bar, the menu and Restart level. `shots.js` gains an `action` shot of the ACTION menu and hides the debug view's header button in README shots.

### Changed
- **The flight path is a trail of chevrons** that creep slowly toward the destination hex, instead of small dots that were hard to see.
- **Every wall's scanning bands are red.** The inner walls' bands were magenta and orange.
- **The deep-space starfield follows the hex grid.** Its far edge against the outer wall now runs along the hex edges instead of stopping in a straight line through the hexes.
- **The All Range Mode seam follows the hex edges right out to both sides of the board.** Its ends used to bend down to the board's edge.
- **The ship's log says "Thrust die gave you 4 thrusts"** instead of "Thrust die: 4 = 4 thrusts".
- **"The Overmind"** in the game's text, the rules, the README and the box art's tagline ("Shut down the Overmind"). Capitalised labels such as the step tracker and the board's zone name still read OVERMIND.
- **Missions, not voyages**, everywhere in the game's text (Solo mission, Mission over).
- **Shield and fuel pips are parallelograms**, like the thrust pips.
- The side panel loses the turn counter, the thrust die and meter, the step tabs and the Overmind's hit and shield counts: the turn and thrust moved to the top bar, and the Overmind's hits are on its scan card.
- The rules explain climbing in place, rams (1 shield point, and the Dart or rocket is destroyed) and the ACTION menu. The shields tip no longer mentions crashes, which went with the hex board, and the move and shoot cards mention the ACTION menu.
- README screenshots re-taken for the new top bar, with a new one of the ACTION menu; the box cover and banner re-rendered for the new tagline.

### Removed
- "ASTRO RUSH" painted on the board's near edge, and the Astro Rush title in the top-left corner.

## [0.19.1] - 2026-12-10

### Fixed
- **The Skiff could get stuck against the inner wall.** Low (ALT 0-1) and right up against a wall with a small roll, the only way on is to climb without leaving your hex, but that move's lit hex sits under your Skiff, so clicking it scanned the Skiff instead of climbing. Now, with another altitude picked on the altimeter, clicking your Skiff offers **Climb to ALT n** (or Dive), the End turn button becomes **Climb to ALT n** / **Dive to ALT n**, and Space does the same.
- The move card now warns when a wall within two hexes straight ahead blocks your altitude, and says which altitude clears it.

### Added
- **A choice pop-up for clicks that could mean two things.** Clicking a piece, a salvage canister or your Skiff when it could be fired at, flown to, or climbed from as well as scanned opens a small **ACTION** menu above it: **Fire at Ray turret · 4+ to hit**, **Fly to E14 · ALT 1**, **Climb to ALT 2 · 2 thrusts**, and **Scan Ray turret**. The menu names what each action works on: a shot or a scan names the piece, a move names the hex. A shot (a dice roll you can't take back) never goes off from a stray click any more. A click with only one meaning still acts at once, turning the ray in All Range Mode stays one click, Escape or a click elsewhere closes the menu, and the cadet run keeps its own clicks.
- `tools/tests/choice.js`: the pop-up's checks (Fire/Scan in the shoot step, Fire/Fly here/Scan in the move step, Escape, and a plain scan with no menu).
- `tools/tests/stuck.js`: the regression check for the stuck Skiff (click, button and Space all climb in place; clicking the Skiff with no altitude change planned still scans it).
- `tools/tests/validate.js` now also checks that every hex and altitude the Skiff can reach still has a way on to the approach zone (no dead ends), and reports states whose only way on crosses a force field.

## [0.19.0] - 2026-12-10

### Added
- **Top-down debug view.** With `?debug` in the address, the backquote key (or the new Debug view button in the header) swaps the 3D view for a flat map of the whole board, built to be easy to read in a screenshot: forward runs left to right, every hex prints its name, pieces are labelled chips with IDs, walls and force fields show their heights and altitudes, and the hexes a gun can hit you in, this turn's legal moves, the ray and OVERMIND's crossfire lines are marked. Below it every piece in play is listed, nearest first, with its hex, altitude, hit points and whether it can hit the Skiff, next to a key and the ship's log grouped by turn.
- **Level history in the debug view.** The view records the state at the start of every turn of the level: the Skiff's path is drawn on the map with turn numbers (red where it was hit), and ←/→ or the slider step back through earlier turns. **Copy state** copies the whole state and the level's history as plain text for bug reports. It lives in its own file, `debug-view.js`, which only loads with `?debug`.
- **Replay files.** Export replay in the debug view saves the level's history as a small `.json` file (about 10 KB a turn). `tools/replay.html` opens one on its own, without loading the game, and shows its turns in the same view: drop the file on the page, step with ←/→. Each file carries the rules the drawing needs, so it still opens after the game changes.
- `tools/tests/debugview.js` checks the view, the export and the standalone viewer.

### Changed
- **The README is for players now.** Running and deploying the game, the repo layout, the cover-art renders and the new debug tools moved to developer docs in `docs/` (debugging and bug reports, development, cover art). The README keeps the story, features, screenshots, how to play and credits, with a short pointer to the docs.

## [0.18.1] - 2026-12-09

### Changed
- **New box art for the hex look.** The box cover, the README banner and the live title screen now show the Bastion as it looks in play: a neon hex deck instead of the old square grid, the outer wall as a row of hex columns with its red scanning bands (caught mid-scan, trails and all) and the force-field gate as the game's stacked hex rings, with a Pylon standing guard on the deck. The start splash's box floats over a scrolling hex grid too.
- **The cover is rendered by the game itself.** `tools/tests/cover.js` (and `tools/cover.html`) now ask the game for its title scene with the box lettering (`__astroRush.boxArt`), so the art can no longer drift from the pieces. The cover generator's own copies of the piece models are gone.
- **README screenshots re-taken** for the scanning walls, the red outer wall and the OVERMIND naming (the step tab and enemy turn no longer read "Bastion" and "Fortress turn").

- **Credits name the Quake II nod.** The story, one pilot sent in alone to shut down the supercomputer coordinating an offensive against Earth, is credited as a deliberate nod to id Software's Quake II in the Credits panel, the rules footer, CREDITS.md and the README, alongside the StarCraft and Star Fox 64 nods.

### Fixed
- The third step tab read "3OVERMIND": the number was squeezed against the word. The tabs keep their numbers at full width now.

## [0.18.0] - 2026-12-09

### Added
- **Free look.** Hold `Ctrl` and drag the board (or right-drag, or press **Free look** by the zoom buttons) to swing a perspective camera round the board: any heading, any tilt from straight down to deck level looking up the level, and never under the board. In free look, `Ctrl`+drag or the arrow keys rotate and tilt, a plain drag pans, and the wheel or `+` / `−` zoom. On touch, one finger rotates and two fingers pan and pinch-zoom.
- **The game pauses in free look.** A FREE LOOK · GAME PAUSED badge shows at the top of the board, the turn controls dim, and moves, shots, altitude, aim and End turn are all ignored. An enemy turn already under way freezes where it is: its tweens, effects and the timers between steps hold still and pick up where they left off. Ambient animation (wall scan lines, flicker, idle motion) keeps running. **Reset view** (the badge's button, `R`, `Esc` or `C`) flies back to the isometric camera, and play resumes once it lands.

## [0.17.2] - 2026-12-09

### Changed
- **The outer wall's bands are red** instead of cyan, both the scanning lines and the cap band on top. The inner wall stays magenta.

### Removed
- The sunset stripes at the foot of each wall. The wall columns now rise straight out of the hex floor.

## [0.17.1] - 2026-12-09

### Changed
- **The wall bands scan.** The neon lines round the outer (cyan) and inner (magenta) wall columns now climb the wall continuously, one per altitude level, each leaving a short fading trail below it. Every column of a wall shares the same height and clock, so each line still reads as one band right across the wall. The cap band on top stays put. With reduced motion on, the lines hold still at mid-block, as before. A clip is in `design/wall-scan/`.

## [0.17.0] - 2026-12-09

Phase 2 of the hex overhaul: the thrust die, All Range Mode and OVERMIND. The story is new too: a lone Skiff flies into the Bastion to shut down OVERMIND, the supercomputer coordinating an offensive against Earth.

### Added
- **The thrust die.** Every turn starts with a roll of one die: that much thrust to spend. Each hex step costs 1 and each altitude level costs 1, in any order and as many levels as you like, so a roll of 1 can always climb or dive a level if it can't step. Unspent thrust is lost. The HUD shows the die and a six-segment thrust bar. The cadet run always gives 6.
- **One free shot every turn, before or after you move.** Fire first and then fly, or fly and then fire; End turn when you're done.
- **All Range Mode.** From row 30 (the cyan seam and the six-way hex marks Phase 1 laid down) you can step in all six directions or hold your hex, and your ray fires along any of the six hex lines. An ALL RANGE MODE banner marks the switch both ways, and a six-arrow aim pad (or `Q` / `E`) picks the line; clicking a target in line aims and fires at it.
- **OVERMIND**, a stationary supercomputer wall across the back of the fortress (rows 35–36) that replaces the Warden. Five equal void-black blocks with racing cyan and white streaks, a red data crystal in each block's niche and a red rhombus eye on the centre pillar. The board runs on under it and its hex outlines fade onto a plain dark deck.
  - **Shields:** three translucent cyan hex-grid shields cover three of its five sections (A–B, C–D, E, F–G, H–I) and absorb your ray. Every turn a die slides them all one section, 1–2 left, 3–4 hold, 5–6 right, wrapping round the ends. No rails: they float, fold away at one end and unfold at the other.
  - **3 hits on open sections, from ALT 0–2,** shut it down. At ALT 3 the ray passes over the wall.
  - **Crossfire:** each open section fires along the two diagonals that cross in front of it. Each turn OVERMIND warns of the 2 lines passing nearest you with red hexes, then fires them on its next turn: anything on them, at any altitude, is hit on 4+ (5+ at ALT 3).
  - **One homing rocket** in flight at a time once you reach row 28, launched from the open section nearest you.
- **Pylons**, OVERMIND's shield generators: one in Sector A, one in Sector B and one guarded in the approach zone (B32 or H32). 2 hits from ALT 0, 500 points, and each one takes the shield nearest you away for good.
- `TUNE` in `index.html` holds the playtest constants: crossfire lines (2), live rockets (1), starting fuel (16), Pylon hits and bounty, shields (3), OVERMIND hits (3) and the crossfire roll (4+).
- A "Nods" section in Credits and a line in the rules: OVERMIND is a nod to StarCraft's Overmind, and All Range Mode to Star Fox 64.
- `tools/hex-sim/`: a Phase 2 variant that plays the shipped rules with the game's own generator, crossfire picker and steps (`node tools/hex-sim/sim.js 2000 p2`), and its results in `out-phase2.json`.
- **Hold position.** In All Range Mode the End turn button becomes Hold position during the move step (Space works too): stay on your hex at the cost of the turn's fuel, then shoot or end the turn. Before, the only way to hold was clicking the rim of your own hex.
- `tools/tests/`: the acceptance checks, play-through bots for 1 and 2 pilots, the cadet-run driver, the 500-level validator and the screenshot and cover scripts (see its README).
- The debug hook gains the thrust search, crossfire helpers, `TUNE` and an `overmind` getter. The helpers that change the game (`forceRolls`, `kill`, `slideShields`) only load with `?debug` in the address.

### Changed
- **Fuel:** 1 per turn plus 1 for each altitude level you climb (the 3-hex burn surcharge is gone). Fuel pods refill 4, up to 20.
- **Cold burn** is now +1 thrust for 3 turns.
- **Moves can't crash any more:** walls and ground pieces simply block your path at the altitudes they fill, so only reachable hexes light up.
- The Skiff flies no further than row 33; the vault, its core gate and the Warden's core-altitude roll are gone.
- **The Warden is now OVERMIND everywhere:** the rules (rewritten for the new turn), the Navicomputer, the scanner card, the tactics notes, the ship's log, the victory and defeat lines, the death recap, the debrief and the two-pilot results.
- **The DEFEAT emblem** is OVERMIND: its five blocks with crystals, hex-grid shields, streaked rear pillars and the red eye, drawn with the same stroke as the victory crest.
- **The title screen, box cover and README banner** show OVERMIND behind the Bastion's gate, shields up, with the tagline BREACH THE BASTION · SHUT DOWN OVERMIND.
- The step tabs read Move · Shoot · OVERMIND, and "The Bastion responds" is now "OVERMIND responds" (rules, Navicomputer, cadet run): the Bastion is the fortress, OVERMIND is who fights back. The legend shows Crossfire instead of Crash.

## [0.16.0] - 2026-12-09

Phase 1 of the hex overhaul: the same game on a hex board, with level generation that can't build a no-win layout. Thrust dice, All Range Mode and OVERMIND come in Phase 2.

### Changed
- **The board is made of hexes.** Flat-topped hexes in 9 columns and 36 rows, with odd columns set half a row forward, so a column still runs straight up the board. Walls are hex columns with a neon band at every level, force fields are glowing hex rings, and move previews, gun reach and the ray's path are drawn as hexes.
- **Moves are 1–3 hex steps**, each straight ahead or diagonally forward (the hex version of advancing 1–3 rows and drifting a column per row). A 3-step move is still a burn and costs 1 extra fuel. In the Warden's vault you can still hover in place, or sidestep to either back-diagonal hex.
- **Ranges count hexes.** Ray turrets and ion towers reach 2 hexes in every direction. Darts dive 2 hexes a turn toward your column and fire from up to 3 hexes ahead within one column of yours. Homing rockets take the hex that closes on you fastest. Your ray still fires straight up your column for 4 rows with the same rolls.
- **The vault is open.** The core gate at row 29 and the vault's rings are gone. A cyan seam marks where the Warden's approach starts, and every hex past it carries a faint six-way mark (All Range Mode arrives there in Phase 2). The death recap's track now ends at the vault and the Warden.
- The cadet run's last lessons moved to match the hex board (the fuel pod, the repair cell and the second turret sit a little earlier), so every lesson still takes the moves its card describes.
- Games saved by an earlier version start fresh, because their board was square.

### Added
- **No-trap level generation.** Every sector (deep space with the outer wall, Sector A, Sector B with the inner wall) now has its own seed, made from the level seed, the sector and the attempt. Sectors are built in flight order and checked against the ones already locked, seams included: every hex you can stop on has at least one safe altitude (one you can fly at where no ray turret or ion tower can shoot you), every wall gap and the vault can be reached, and every fuel pod and repair cell can be shot. A sector that fails is rerolled on its own. Turrets and ion towers are kept more than 4 hexes apart so their reach never overlaps. Hexes with a piece on them and the wall rows (which one move always carries you through) are not counted.
- `tools/hex-sim/`: the playability simulator, updated with a Phase 1 variant that loads the game's own generator and hex helpers from `index.html`.
- The debug hook (`window.__astroRush`) gains `hexTests()`, the hex helpers, `makeLayout`, `trapHexes` and `genStats` (layouts built and rerolls per sector).

### Fixed
- Restored the 0.14.0 and 0.12.0 headings in this changelog.
- **No more unreachable fuel pods or repair cells.** A pod or cell could land just behind a wall, off to the side of its gate, where the forward-only ray gun could never line up on it. The level generator now traces every square and altitude the Skiff can reach by legal moves (without crashing or crossing a force field) and places pickups only where they can be shot from ALT 0. They are still scattered: near a wall they sit close to the gate, deeper in a sector they spread across the full width.

## [0.15.0] - 2026-12-09

### Added
- **The Skiff explodes when its shields hit zero.** Three quick hull pops with sparks and hits of the camera, then a fireball, a white-hot core, two shockwave rings (one across the deck) and around thirty pieces of white, red and gunmetal hull plus embers that arc out, bounce on the deck, settle and fade. The Skiff and its altitude stand vanish at the blast.
- **Out of fuel, the Skiff falls.** Its engine sputters, it noses over and drifts down onto the deck, landing with a puff and a dust ring, then sits dark and tilted.
- The DEFEAT banner now fades in only after either animation has finished, instead of on a fixed timer.
- **A start splash.** A new visit opens on the game box floating over a scrolling neon grid with PRESS ANY KEY (TAP TO START on phones). Browsers keep audio silent until a click or key press, so the press that dismisses the splash also starts the title music as the title screen appears. That press never reaches a title-screen button.

## [0.14.0] - 2026-12-09

### Added
- **Sound effects.** The 22 effects picked on the Astro Rush soundboard, synthesized in the browser with [jsfxr](https://github.com/chr15m/jsfxr) 1.4.1 (public domain), so there are no audio files to load:
  - Weapons: your ray, an overcharged ray while the Overcharge perk is active, enemy fire from Darts, turrets, ion towers and the Warden's shock pulse, and homing rocket launches.
  - Impacts: an explosion for every kill, a hull hit when you lose shields, a Deflector absorb, and a layered Warden explosion when it falls.
  - Pickups and perks: fuel and shield canisters (and destroyed fuel pods and repair cells), perk canisters, a chime when salvage drops, and a fade when a perk wears off.
  - Scanner and alerts: a sweep and readout when you scan a piece, a threat warning when that piece can hit you this turn, and a low-fuel alarm.
  - Interface: title-screen option ticks and launch, altitude changes, menu buttons, and a turn-end chime.
- **Music** from OpenGameArt.org, one track per mood, crossfading as the game moves between them: "Hella Bumps" on the title screen, "Exploration Theme" in the levels, "Rising Tension" once the Warden opens fire (row 24 on), "Victory Tune" with the victory banner and "Space" with the defeat banner. Browsers only start audio after the first click or key press.
- **Settings panel** from the gear button in the top bar or the Settings link on the title screen: turn sound effects and music on or off and set their volumes. Choices are remembered. M toggles music in game.
- **Credits panel** from the title screen (and the settings panel), with the full attribution and license for each track. `CREDITS.md` has the same text.

### Changed
- The victory and defeat music hooks (`FANFARE`, `DIRGE`) are replaced by `MUSIC.victory` and `MUSIC.defeat`. The `astro:victory` and `astro:defeat` events still fire.

## [0.13.0] - 2026-12-09

### Added
- **Defeat banner**, the counterpart to the victory banner. When you lose your last shield or run out of fuel, the board greys out, the Warden's pyramid rises behind DEFEAT, its tiers light up, its eye slit opens and its beacon ignites while magenta vault rings ripple out. The subtitle says what happened and where ("The Warden holds · Skiff down in Sector B"). Retry Level N starts the level again right away; Debrief opens the stats. Two-pilot games show Continue instead.
- **Death recap** at the top of the debrief after a loss: hits taken by source with bars, the final blow with its roll and the nearby altitude that would have been safer, or how your fuel ran out, plus a track of how far through the fortress you got and your best row on this level across retries.
- **Defeat music hook.** `DIRGE.src` plays a file as the banner starts, and the game fires an `astro:defeat` window event (level, score, pilot, cause).

### Changed
- The loss debrief is titled "Skiff down" or "Out of fuel" instead of "Lost in space".

## [0.12.0] - 2026-12-08

### Added
- **Victory banner.** When the Warden falls, the board dims, light rays fan out, a winged crest assembles from flying shards, VICTORY materialises letter by letter with a gold shine, and a Continue button leads on. Click, Enter or Space skips the build-up. Honours reduced-motion settings.
- **Post-mission debrief** after every Level 1+ voyage, win or lose: shots fired, hits, misses, accuracy, best hit streak, enemy shots taken and dodged, shields lost, closest call, deflected hits, fuel burned and recovered, salvage and perks, turns, enemies destroyed, favourite altitude and dice luck. The numbers count up one tile after another; the score breakdown folds away under the total. An "Open debrief" button in the side panel brings it back after "Look at the board".
- **Levels.** After a solo win, "Fly Level N" starts a fresh fortress one level up: one more Dart per level (up to 7), an extra turret in Sector B from Level 2 and in Sector A from Level 3. Score carries over, fuel is topped up to 16 and the Skiff gets one shield point back. Losing offers "Retry Level N" from that level's starting score.
- **Fanfare hook.** `FANFARE.src` plays a music file when the banner starts, and the game fires an `astro:victory` window event (level, score, pilot) for any audio code to hook into.

## [0.11.0] - 2026-12-08

### Added
- **A title screen** styled after the box art: the chrome ASTRO RUSH lettering, the striped synthwave sun, the neon grid, the Skiff firing on a Dart in front of the Bastion's force-field gate, the sunset corner stripes and the box's bottom band. The 3D scene is rendered with the game's own piece models and laid out for laptops, tablets and phones.
- Tutorial, Start 1 Player Game and Start 2 Player Game now live on the title screen. **New game** in the header returns to it, with a Back to the board button (or `Esc`) if you change your mind.

### Removed
- The welcome and New game pop-ups with the three game choices, and the "Skip this and go straight to Level 1 next time" checkbox: the title screen now opens every visit.

## [0.10.0] - 2026-12-02

### Added
- **Salvage.** A destroyed Dart, ray turret, ion tower or scanner dish sometimes leaves a salvage canister: a 3D capsule bobbing at mid-height over its square, banded cyan (+1 shield), orange (+3 fuel) or magenta (a perk). Fly through its square at any altitude within 2 moves to collect it. The odds rise after each kill without a drop and when you're low on shields or fuel; homing rockets and the Warden never drop. The full model lives in `design/salvage/SALVAGE.md`.
- **Perks**, 3 turns each, one at a time: Overcharge (ray range 6), Targeting lock (+1 to your rolls), Deflector (absorbs the next enemy hit), Cold burn (3-row burns cost no extra fuel) and Ghost signal (turrets and ion towers need 1 more).
- Canisters can be scanned: the unit card shows a SALVAGE tag in the canister's colour, what dropped it, the turns left and exactly what's inside.
- A Perk row in the status card while a perk is active, a matching note on the Skiff's card, a course-plotter line when a flight picks up a canister, and log lines for every drop, pickup, expiry and perk ending.
- A Salvage section in the rules.

### Changed
- Cadet run: hovering in place to retry a missed shot no longer costs fuel.

### Fixed
- The "Cadet run complete" screen showed stray backslashes (`You\'ve earned your wings`).

## [0.9.0] - 2026-12-02

The first numbered release: a complete, playable game, still open to balance tuning before 1.0.

### The game
- A turn-based 3D board game in the browser: fly the Skiff through the Bastion's three walls and shut down the Warden.
- Four altitudes decide what you can fly over, what your ray gun can reach and how easily you're hit.
- Each turn: move (change altitude by one, advance 1–3 rows), fire straight down your column, then the Bastion responds.
- Every shot is one six-sided die roll, shown as a badge on the board where it lands; HIT or MISS drifts up as it fades, and the ship's log keeps every roll.
- Enemies and pieces: Darts, ray turrets, ion towers, scanner dishes, homing rockets and the Warden, whose core shifts altitude every turn.
- Supplies: fuel pods (+4 fuel) and repair cells (+1 shield), zapped from ALT 0.
- A fresh fortress layout every voyage; two pilots can share one console and fly the same fortress.

### Level 0: the cadet run
- A 20-step guided course that puts you in every situation: a dogfight, burning fuel and winning it back, a force-field gate, an ambush, repairs and outranging a turret.
- Each lesson marks one square with a pulsing ring; the cadet run also rings squares a gun can reach. Level 1 drops those threat hints.

### Interface
- Click any piece to scan it: a sweeping scanner effect on its model and a unit card with a 3D portrait, bounty, HP bar, altitude, range, a hit table by altitude, and notes for bonuses, effects, threats and warnings.
- Navicomputer tips for every control, a course plotter for moves, a lock-on reticle for shots, and a ship's log.
- Segmented shield and fuel gauges.
- Custom cursors: a delta-wing pointer, a move cross skewed to the board while panning, and an animated tile scan while scanning.

### Look
- Outrun with a hint of vaporwave: a flat neon glass deck floating in a synthwave void, chrome pieces on holo tethers, and magenta and cyan light.
- Box art and banner rendered with three.js from the game's own models.

### Phones
- Touch play throughout; on narrow screens the cadet coach card and unit card dock below the board.
- A lighter graphics profile on phones, shaders compiled up front, and an automatic "lite graphics" fallback if the browser resets the 3D view.

[0.10.0]: https://github.com/gitosaurusrex/astro-rush/releases/tag/v0.10.0
[0.9.0]: https://github.com/gitosaurusrex/astro-rush/releases/tag/v0.9.0
