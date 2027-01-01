// Other names, common phrases, misspellings and fault codes for the search. Shared by all cars: ids that a car lacks are ignored.
// Codes are only listed where the generic OBD-II meaning points at the part.
const raw = `
block: engine block, motor block, short block, bottom end, long block, engine number
liners: cylinder sleeves, bores, cylinder walls, bore scoring, boost sleeves, low compression
crank: crank shaft, bottom end, stroke, stroker, end play
mainbearings: crank bearings, mains, engine bearings, low oil pressure, bottom end knock
caps: main caps, bearing ladder, main studs, bedplate
rods: conrods, con rods, connecting rod, bent rod, thrown rod, forged rods
rodbearings: big end bearings, conrod bearings, spun bearing, rod knock, engine knock, bearing shells
pistons: forged pistons, compression, piston slap, cracked piston
rings: oil rings, blow by, burning oil, blue smoke, oil consumption, compression test
pins: wrist pins, gudgeon pins
flywheel: fly wheel, dual mass, dmf, lightweight flywheel, single mass, starter ring gear, chatter
driveplate: flexplate, flex plate, automatic flywheel
signalplate: reluctor, tone wheel, trigger wheel, crank sensor ring
headgasket: head gasket, blown head gasket, milky oil, white smoke, coolant in oil, losing coolant
heads: cylinder head, ported heads, head bolts, combustion chamber
invalves: inlet valves, bent valve, valve job, carbon build up
exvalves: exhaust valve, burnt valve, bent valve
valvesprings: springs, valve float, high rpm, retainers
lifters: tappets, buckets, valve clearance, valve lash, shims, ticking, valve tick
incams: inlet cams, intake cam, cam shaft, camshafts, performance cams
excams: exhaust cam, cam shaft, camshafts
camcovers: rocker cover, rocker covers, cam cover, valve cover, spark plug tube seals, oil leak top of engine
camgaskets: rocker cover gasket, valve cover gasket, cam cover seal, oil leak, burning oil smell, spark plug well oil
primarychain: timing chain, cam chain, chain, timing belt, cambelt, belt or chain, rattle on startup, P0011, P0021
secondarychains: small timing chain, cam chain, chain whine, whining noise, timing chain
cranksprocket: crank gear, timing gear, lower sprocket
vtc: cam gear, cam gears, vvt, variable valve timing, phaser, cam phaser, vct, cvtcs, vtec, P0011, P0021
exsprockets: exhaust cam gear, vvt, exhaust phaser, evtc, magnetic retarder, P0014, P0024
tensioner: timing chain tensioner, chain slack, cold start rattle, rattle on startup
guides: chain guide, tensioner guide, chain rail, plastic guide
sectensioners: secondary tensioner, tensioner shoes, vq whine, chain whine, whine noise, ticking
rearcase: rear timing cover, oil gallery gasket, gallery gasket, paper gasket, low oil pressure, front timing case
frontcover: timing cover, front timing case, timing chain cover, front cover leak
vtcsolenoids: cam solenoid, vvt solenoid, oil control valve, ocv, ivt solenoid, P0011, P0021, P0075, P0081
crankseal: front main seal, crank oil seal, oil leak at pulley
oilpump: low oil pressure, oil pressure loss
pickup: oil strainer, sump pickup, oil screen, oil starvation
upperpan: oil sump, aluminium sump, oil pan
lowerpan: sump, oil pan, oil drain plug, drain bolt, sump plug, oil change, drain oil
oilfilter: oil change, oil service, engine oil, change oil, oil filter housing, canister filter, spin on filter
oilcooler: engine oil cooler, oil temperature, overheating oil, track, sandwich plate
oilpressure: oil pressure switch, oil sender, sending unit, oil gauge, oil light, low oil pressure
dipstick: oil level, check oil, oil stick, how much oil
waterpump: coolant pump, overheating, coolant leak, weep hole, coolant change
thermostat: stat, overheating, engine runs cold, no heat, takes long to warm up, P0128
wateroutlet: coolant pipe, coolant crossover, water pipe, water neck, coolant leak at the back of the engine
coolanttemp: ect sensor, water temperature sensor, temp sensor, temp sender, P0117, P0118, P0125
radiator: rad, cooling, coolant, overheating, antifreeze, engine coolant, coolant flush, rad leak
fanshroud: fan cowl, fan housing, fan cover
fans: radiator fan, electric fan, thermo fan, cooling fan, overheating in traffic, fan not working
fanmotors: radiator fan motor, thermo fan, fan noise, fan stuck on, P1217
upperhose: top radiator hose, coolant hose, rad hose, coolant leak
lowerhose: bottom radiator hose, coolant hose, rad hose, coolant leak
radcap: rad cap, pressure cap, coolant cap, fill coolant, coolant filler, bleed coolant, burp cooling system
reservoir: coolant tank, overflow tank, expansion tank, overflow bottle, header tank, coolant level, antifreeze, top up coolant
radpanel: radiator cover, cooling panel, radiator shroud cover, slam panel, bonnet latch, hood latch
lowermanifold: intake manifold, inlet manifold, runners, lower plenum
plenum: intake manifold, inlet manifold, upper plenum, plenum spacer, upper collector, surge tank, isolator
plenumgasket: intake gasket, manifold gasket, vacuum leak, lean code, P0171, P0174
throttle: tb, throttle plate, butterfly, dirty throttle, idle relearn, electronic throttle, drive by wire, etc, high idle, P0507, P2135, P0121
intakepipe: intake tube, air duct, intake hose, inlet pipe, cold air intake, cai, bellows
airbox: air box, air filter housing, air cleaner, airbox lid, intake box, cold air intake, cai, snorkel
airfilter: engine air filter, air cleaner, panel filter, k&n, pod filter, cone filter, intake filter
maf: mass airflow, air flow meter, afm, air mass sensor, iat, intake air temperature, dirty maf, P0101, P0102, P0103, P0113, P0171, P0174
pcv: positive crankcase ventilation, breather, catch can, oil catch can, blow by, crankcase breather
oilcap: oil fill, oil filler, add oil, top up oil, oil cap, where to put oil
enginecover: plastic cover, engine shroud, beauty cover, strut bar cover, cosmetic cover
fuelrail: injector rail, fuel log, fuel pressure
injectors: fuel injector, petrol injector, dirty injectors, injector cleaning, bigger injectors, P0201, P0202, P0203, P0204, P0205, P0206
fueldamper: pulsation damper, fuel pressure regulator, fpr, ticking fuel rail
coils: coil pack, coil packs, coilpack, ignition coil, cop, misfire, spark, P0300, P0301, P0302, P0303, P0304, P0305, P0306
plugs: sparkplugs, spark plug, iridium plugs, tune up, misfire, plug gap, P0300
knock: ping sensor, detonation, pinging, P0325, P0327, P0328, P0330, P0332
cranksensor: crankshaft position sensor, ckp, crank angle sensor, cas, no start, stalls when hot, P0335
camsensors: camshaft position sensor, cmp, cam angle sensor, phase sensor, stalling, P0340, P0345
exmanifold: headers, extractors, exhaust header, manifold, exhaust leak, ticking when cold
manshields: header heat shield, exhaust heat shield, rattle
exgaskets: header gasket, exhaust leak, blowing exhaust, ticking when cold
afsensors: o2 sensor, oxygen sensor, lambda sensor, wideband, upstream o2, front o2, bank 1 sensor 1, a/f sensor, P0031, P0051, P0171, P0174
damper: harmonic balancer, crank pulley, underdrive pulley, vibration damper
belt1: serpentine belt, fan belt, drive belt, aux belt, accessory belt, alternator belt, power steering belt, squealing belt, squeal
belt2: aircon belt, air conditioning belt, ac belt, compressor belt, drive belt, squeal
tensionpulley: belt tensioner, idler, tensioner pulley, tighten belt, belt adjustment, bearing squeal
alternator: generator, dynamo, charging, not charging, battery light, voltage, alt
pspump: steering pump, hydraulic pump, power steering, whining when turning, heavy steering, ps pump
starter: starter motor, solenoid, clicking, wont crank, won't start, no crank, starter relay
mounts: motor mounts, engine mount, torn mount, vibration at idle, clunk
clutchdisc: clutch, clutch plate, friction disc, clutch slipping, clutch kit, burnt clutch, twin plate
clutchcover: pressure plate, clutch kit, clutch cover
release: throwout bearing, throw out bearing, release bearing, csc, clutch fork, clutch noise, concentric slave
slave: clutch slave, slave cylinder, clutch hydraulic, clutch pedal soft, bleed clutch, clutch bleeder
inputshaft: gearbox input, primary shaft
countershaft: layshaft, lay shaft, secondary shaft
mainshaft: output shaft, third motion shaft
gearr: reverse, reverse gear, wont go in reverse, backwards
gear1: first gear, 1st gear, gear ratio, gear teeth, gear set
gear2: second gear, 2nd gear, gear ratio, gear teeth, gear set
gear3: third gear, 3rd gear, gear ratio, gear teeth, gear set
gear4: fourth gear, 4th gear, gear ratio, gear teeth, gear set
gear5: fifth gear, 5th gear, gear ratio, gear teeth, gear set
gear6: sixth gear, 6th gear, gear ratio, gear teeth, gear set
planet0: planetary gear, planetary gearset, sun gear, epicyclic gears, automatic gears
planet1: planetary gear, planetary gearset, sun gear, epicyclic gears, automatic gears
planet2: planetary gear, planetary gearset, sun gear, epicyclic gears, automatic gears
planet3: planetary gear, planetary gearset, sun gear, epicyclic gears, automatic gears
sleeves: synchro hub, slider, dog teeth, coupling sleeve
synchro: synchromesh, synchros, synchroniser, baulk ring, blocker ring, grinding gears, crunch, third gear grind, 3rd gear grind
forks: selector fork, shift fork, pops out of gear
rails: selector rod, shift rod, striking rod
shifter: gear stick, gearstick, gear lever, gear knob, shift knob, short shifter, stick shift, gear change
shiftarm: shift linkage, shifter bush, shift bushing, sloppy shifter
reverseswitch: reversing light switch, reverse lights not working, backup light switch
neutralswitch: neutral switch, park neutral position switch, pnp switch, P0850
case: gearbox, transmission, manual gearbox, manual transmission, bell housing, bellhousing, cd009, cd00a, 6 speed, trans
tail: tail housing, extension housing, tailshaft housing
bearings: gearbox bearing, transmission bearing, gearbox whine, gearbox noise
outputflange: slip yoke, tailshaft seal, output seal, gearbox oil leak
drainfill: gearbox oil, transmission fluid, gear oil, gearbox drain plug, change gearbox oil, 75w-90, mt-85
gearboxmount: transmission mount, trans mount, gearbox crossmember
impeller: torque converter, converter
turbine: torque converter, converter
stator: torque converter, converter
lockup: torque converter clutch, tcc, lockup shudder, converter shudder, P0744
atpump: transmission pump, front pump
atinput: turbine shaft
packs: transmission clutches, planetary gears, automatic gears, slipping gears
valvebody: valve body, solenoids, mechatronic, harsh shift, shift flare
tcm: transmission control module, tcu, gearbox computer
atfilter: transmission filter, gearbox filter, auto filter
atpan: transmission pan, auto sump, transmission fluid, atf, change atf, matic s, matic j
atfiller: transmission dipstick, atf level, fill transmission, atf fill
atcase: automatic gearbox, auto gearbox, automatic transmission, auto trans, auto box, tiptronic, re5r05a, re7r01a
attail: extension housing, tail housing
atoutput: gearbox output
pawl: park, parking lock, rolls in park, park gear
atcooler: transmission cooler, atf cooler, trans cooler lines
atshift: gear selector, shifter, auto shifter, gear stick, stuck in park, shift lock
propshaft: driveshaft, drive shaft, propeller shaft, tail shaft, tailshaft, carbon driveshaft, carbon fibre shaft, drive line
ujoints: u joint, uni joint, universal joint, propshaft vibration
diffcase: diff, differential, pumpkin, rear diff, diff oil, diff housing
diffcover: finned diff cover, diff cover, diff oil, diff fluid
pinion: drive pinion, crown wheel and pinion, final drive, pinion seal
ringgear: crown wheel, final drive ratio, gear ratio, diff gears
lsd: limited slip, viscous lsd, vlsd, 2 way diff, welded diff, one wheel peel, posi, drift diff
sidebearings: carrier bearings, diff bearing, diff whine
driveshafts: half shafts, halfshaft, axles, axle, rear axle, drive shaft, cv axle
cvjoints: cv joint, constant velocity joint, clicking when turning
cvboots: cv boot, split boot, grease leak, torn boot, axle boot
rearhub: rear wheel bearing, wheel bearing, hub, humming noise, wheel studs
diffmounts: diff bushing, diff bush, differential bushing, clunk, leaking diff bush, oil from diff
fcross: front subframe, k member, k frame, engine cradle, front cradle
transverse: lower control arm, front lower arm, lca, wishbone, control arm, a arm, ball joint
lowerbrace: chassis brace, front brace
comprod: compression rod, tension rod, caster arm, castor rod, radius arm, radius rod, comp rod bush, compression rod bushing, judder when braking, front lower control arm
fupper: upper control arm, uca, camber arm, front camber, a arm, wishbone, ball joint
fknuckle: steering knuckle, spindle, upright, hub carrier, stub axle
fhub: front wheel bearing, wheel bearing, hub, humming noise, wheel studs, lug nuts
fshock: front shocks, damper, dampers, strut, struts, coilovers, shock absorber, bouncy ride
fspring: front coil spring, lowering springs, coils, coilovers, ride height
ftop: strut top, top hat, upper mount, strut mount, creaking
fbar: front sway bar, anti roll bar, antiroll bar, arb, swaybar, stabilizer bar, roll bar
flinks: front sway bar link, drop link, end link, endlink, anti roll bar link, stabilizer link, knocking over bumps
rsub: rear cradle, subframe, rear crossmember
rlower: rear lower control arm, spring bucket, spring seat, spring perch, camber bolt
rradius: trailing arm, rear trailing link, rear arm
rfrontlower: toe arm, toe link, traction rod, rear toe
rupper: rear camber arm, rear upper control arm, rear camber
rknuckle: rear upright, hub carrier, rear spindle
rspring: rear coil spring, lowering springs, ride height, true coilover
rshock: rear shocks, rear damper, dampers, coilovers, shock absorber
rbar: rear sway bar, anti roll bar, antiroll bar, arb, swaybar, stabilizer bar
rlinks: rear sway bar link, drop link, end link, endlink, anti roll bar link, stabilizer link
fwheels: front rims, rims, alloys, alloy wheels, mags, wheel offset, bolt pattern, stud pattern, pcd, 5x114.3, rays
rwheels: rear rims, rims, alloys, alloy wheels, mags, wheel offset, bolt pattern, stud pattern, 5x114.3
ftyres: front tires, tires, tyre size, tire size, tyre wear, tread, wheel alignment, tramlining
rtyres: rear tires, tires, tyre size, tire size, tyre wear, tread, burnout
fbrace: strut bar, strut brace, tower bar, tower brace, engine bay bar
rbrace: rear strut bar, boot brace, trunk brace, rear tower bar, cargo bar
undertray: splash guard, splash shield, under cover, engine undercover, belly pan, bash plate, sump guard
floorbrace: chassis brace, underbody brace, tunnel brace
tunnelstrap: tunnel stay, chassis brace
floorpanels: under covers, underbody panels, flat floor, undertray, aero panels
swheel: steering wheel, wheel buttons, cruise control buttons, helm
clockspring: clock spring, slip ring, spiral cable, horn not working, airbag light, steering wheel buttons dead
column: steering shaft, steering column
stiltlever: steering adjustment, tilt wheel, adjust steering wheel
keylock: ignition switch, ignition barrel, key barrel, key stuck, steering lock, start button, push button start
ishaft: steering intermediate shaft, steering u joint, steering coupler, clunk in steering
rackcase: steering rack, rack and pinion, steering box, steering gear, power steering leak
rackbar: steering rack, rack and pinion
pinionshaft: steering pinion, steering valve, rack input
tierods: tie rod, track rod, inner tie rod, rack end
tieends: outer tie rod, tie rod end, track rod end, toe adjustment, wheel alignment, play in steering
rackboots: steering boot, rack gaiter, steering gaiter, bellows
psreservoir: power steering fluid, ps fluid, steering fluid, power steering tank, power steering bottle
pshoses: power steering hose, power steering leak, high pressure hose, steering leak
pscooler: power steering cooler, steering fluid boiling
steeringsensor: steering angle sensor, sas, vdc light, slip light, steering angle reset
fdisc: front rotors, brake rotors, rotor, discs, disks, brake disk, warped rotor, big brake kit
rdisc: rear rotors, brake rotors, rotor, discs, disks, brake disk, warped rotor, handbrake drum
fcaliper: front brake caliper, calipers, brembo, akebono, big brake kit, bbk, sticking caliper
rcaliper: rear brake caliper, calipers, brembo, akebono, sticking caliper, seized caliper
fpads: brake pads, front pads, brake squeal, squeaking brakes, brake change, brake job
rpads: brake pads, rear pads, brake squeal, squeaking brakes, brake change, brake job
shields: backing plate, dust shield, splash shield, scraping noise from wheel
hbshoes: parking brake shoes, ebrake shoes, hand brake shoes, emergency brake, drum brake
hblever: handbrake, hand brake, parking brake, park brake, e brake, ebrake, emergency brake, drift handbrake
hbcables: handbrake cable, parking brake cable, ebrake cable, emergency brake cable
booster: brake servo, vacuum booster, power brakes, hard brake pedal, hissing pedal
master: brake master, bmc, brake cylinder, sinking pedal, soft pedal
brakereservoir: brake fluid, dot 4, dot 3, brake fluid level, bleed brakes, brake warning light
clutchreservoir: clutch fluid, clutch master fluid, bleed clutch, clutch bottle
brakelid: brake fluid cover, cowl cover, engine bay panel, plastic lid
abs: anti lock brakes, antilock, abs pump, abs module, abs light, vdc, esp, esc, stability control, traction control, tcs, hydraulic unit
brakelines: brake pipes, hard lines, brake line, brake fluid leak
brakehoses: brake hose, braided lines, stainless brake lines, rubber hose, flex lines
wheelsensors: abs sensor, wheel speed sensor, speed sensor, abs light, vdc light, slip light, speedometer not working, P0500
pedal: brake pedal, foot brake, brake light switch, stop lamp switch, brake lights stay on
clutchpedal: clutch master cylinder, clutch pedal, clutch master, cmc, clutch pedal stuck, pedal to the floor, squeaky clutch, clutch switch
gaspedal: gas pedal, throttle pedal, go pedal, accelerator, app sensor, pedal position sensor, P2122, P2138
tank: gas tank, petrol tank, fuel cell, fuel capacity, how many litres, how many gallons
fuelpump: gas pump, petrol pump, fuel filter, fuel pressure, walbro, no fuel, cranks but wont start, fuel starvation
fuelsender: fuel gauge, gas gauge, fuel level sensor, fuel gauge stuck, P0461, P0462, P0463
filler: gas cap, petrol cap, fuel cap, fuel door, fuel flap, fuel lid, refuel, which side is the fuel, P0455
fuellines: gas line, petrol pipe, fuel hose, fuel smell, fuel leak
canister: charcoal canister, carbon canister, evap, vent valve, purge valve, petrol smell, check engine light, P0440, P0441, P0442, P0446, P0455, P0456
cats: cat, catalytic converter, cat converter, catalyst, high flow cats, hfc, test pipes, decat, cat delete, rotten egg smell, P0420, P0430
catstay: cat bracket, exhaust bracket, rattle
o2sensors: o2 sensor, oxygen sensor, lambda sensor, downstream o2, bank 1 sensor 2, P0037, P0057, P0137, P0138, P0157, P0158
ypipe: y pipe, downpipe, front pipe, x pipe, h pipe
midpipe: mid pipe, resonator, cat back, catback, b pipe, drone, exhaust pipe
muffler: silencer, back box, exhaust, axle back, axleback, cat back, catback, loud exhaust, tailpipe
tips: exhaust tips, tailpipe, exhaust outlets, exhaust pipes
hangers: exhaust hanger, exhaust rubber, exhaust mount, exhaust bracket, exhaust knocking
heatshields: heat shield, exhaust shield, rattle under car, buzzing noise
battery: car battery, 12v battery, dead battery, flat battery, jump start, jumpstart, boost, group 35, replace battery, battery size
batterylid: battery lid, battery cover, cowl cover, engine bay panel
batterycables: battery terminal, earth strap, ground strap, positive cable, battery lead, earth cable, corroded terminal, jump start
ipdm: engine bay fuse box, engine fuse box, fuses, relays, fuse, relay, intelligent power distribution module, blown fuse, fusible link
relaybox: fuses, relays, fuse, relay, engine fuse box, fusible link, blown fuse
fusebox: fuse box, interior fuse box, fuse panel, fuses, fuse, cigarette lighter fuse, radio fuse, blown fuse
harness: wiring loom, loom, wires, wiring, electrical, connectors
ecm: ecu, engine control unit, engine control module, dme, computer, tune, tuning, remap, uprev, ecutek, flash, reset ecu, P0605
bcm: body control module, body control unit, comfort module, remote locking, interior lights
yaw: yaw sensor, g sensor, accelerometer, vdc sensor, traction
cluster: speedometer, speedo, tacho, tachometer, rev counter, instrument cluster, dash gauges, odometer, combination meter, warning lights, gauges
gaugepods: triple gauges, 3 pod, three gauges, voltmeter, volt gauge, oil pressure gauge, trip computer, center gauges
headunit: radio, stereo, cd player, car stereo, bluetooth, android auto, apple carplay, navigation, sat nav, gps, double din, head unit, aux
dashbox: cubby, dash cubby, lid, navigation screen, storage, center console
amp: amplifier, bose amp, no sound, sound system, stereo
subwoofer: sub, bass speaker, woofer, bose sub, sound system
storagebox: glovebox, glove box, glove compartment, storage, cubby, behind seat box
speakers: door speaker, tweeter, bose speakers, crackling sound, sound system
antenna: antenna, aerial mast, radio reception, shark fin, stubby antenna, bad reception
headlights: head lamp, headlamp, xenon, hid, bi-xenon, low beam, high beam, bulb, led headlights, projector, daytime running lights, foggy headlights
ballasts: hid ballast, xenon igniter, flickering headlight, headlight out
taillights: tail lamp, rear lights, brake lights, stop lights, led tail lights, back lights
rearlamps: turn signal, blinker, reverse light, reversing light, backup light, rear indicator
foglight: fog lamp, rear fog, foglight
highstop: third brake light, 3rd brake light, chmsl, high mount stop lamp, centre brake light
sidemarkers: side marker, turn signal, blinker, indicator, side repeater, fender light, wing light
horns: horn, beep, hooter, horn not working
windowmotors: window motor, electric window, power window, window regulator, window stuck, window wont go up, window switch
locks: door lock actuator, central locking, door latch, door wont open, power locks
doorhandles: door handle, exterior handle, outside handle, broken door handle, peeling handle
mirrors: side mirror, wing mirror, door mirror, mirror motor, folding mirrors
hatchlatch: boot latch, trunk latch, boot release, trunk release, hatch wont open, tailgate, boot lock
seatmotors: electric seat, power seat, seat adjustment, heated seats, seat wont move
wipermotor: windscreen wiper, windshield wiper, wipers, wiper blade, wiper arm, wiper linkage
washer: windscreen washer, windshield washer fluid, washer fluid, screen wash, washer bottle, washer pump, wiper fluid, blue cap
airbagd: steering wheel airbag, srs, air bag, airbag light, takata
airbagp: dash airbag, srs, air bag, airbag light, takata, passenger airbag light
airbagcu: srs module, airbag module, srs unit, airbag computer, airbag light flashing, crash data
belttension: seat belt, seatbelt, pretensioner, seat belt pretensioner, buckle
alarm: immobilizer, nats, key fob, remote key, smart key, intelligent key, key battery, key not recognised, security light, transponder
tpms: tire pressure monitoring, tyre pressure light, tire pressure sensor, low tire light, low tyre
compressor: ac compressor, aircon compressor, air conditioning compressor, air con pump, ac clutch, clicking ac, not cold
condenser: ac condenser, aircon radiator, ac radiator, ac leak
drier: receiver, dryer, receiver dryer, ac filter, desiccant
expansion: txv, thermal expansion valve, ac not cold
acpipes: ac lines, aircon hose, regas, recharge ac, ac service port, low side port, r134a, freon, refrigerant, gas
evaporator: evap core, ac evaporator, musty smell, mouldy smell
heatercore: heater matrix, heater radiator, no heat, sweet smell, foggy windscreen, heater not working
hvacbox: heater unit, hvac, climate box, air box in cabin, ac unit
blower: heater fan, cabin fan, ac fan, blower fan, interior fan, no air from vents, squeaking fan
blowerres: blower resistor, fan resistor, fan speed, fan only works on high, blower amplifier
cabinfilter: pollen filter, cabin air filter, interior filter, ac filter, dust filter, micro filter
actuators: blend door, blend door actuator, mode door, clicking behind dash, door motor, hot one side
ducts: vents, air vents, dash vents, demister, defroster, defogger
heaterhoses: heater hose, coolant leak at firewall, heater pipe
acpanel: ac controls, climate controls, hvac controls, heater controls, temperature knob, fan knob, climate control
ambient: outside temp sensor, ambient temperature sensor, wrong outside temperature
sunload: sun sensor, solar sensor, light sensor, auto headlight sensor
pressuresw: ac pressure switch, refrigerant sensor, high pressure switch, compressor wont engage
vvel: valve lift, variable valve lift, variable valve event and lift, valvetronic, vvel actuator, P1090, P1093
elock: electronic steering lock, steering lock, eslc, elock, steering lock failure, wont start, key light, yellow key light, push button start
startbutton: push button start, start stop button, ignition switch, start button, keyless start
srm: synchrorev match, rev match, rev matching, s mode, auto blip, heel and toe
hoodlatch: bonnet latch, hood release, bonnet release, bonnet lock, open bonnet, open hood
turbos: turbo, turbocharger, twin turbo, turbo noise, turbo whistle, blown turbo, turbo upgrade, boost, blue smoke, hot side
compressors: turbo inlet, compressor side, cold side, snail, turbo housing, compressor surge, flutter
turbowheels: impeller, turbine wheel, compressor wheel, shaft play, turbo shaft, turbo blades
wastegate: waste gate, wastegate actuator, boost control, overboost, underboost, boost creep, wastegate rattle, P0234, P0299
turbospeed: turbo speed sensor, turbine speed, turbo rpm, turbo speed gauge
turbolines: turbo oil feed, oil return, turbo coolant line, oil leak turbo, turbo oil line
chargepipes: boost pipe, charge pipe, intercooler pipe, boost hose, popped off pipe, boost leak, hissing, hot pipe, blow off valve, P0299
intercoolers: inter cooler, charge air cooler, air to water, water to air, heat soak, intake air temperature, hot intake, fmic, cac
boostsensor: map sensor, boost pressure sensor, manifold pressure, iat, charge air temperature, tmap, boost gauge
ltradiator: heat exchanger, heat exchanger upgrade, low temperature radiator, front radiator, second radiator, intercooler radiator
icpump: heat exchanger pump, intercooler pump, electric water pump, coolant pump intercooler, second water pump
ichoses: intercooler hose, heat exchanger hose, water lines, coolant hose
icreservoir: second coolant tank, two coolant tanks, intercooler coolant, heat exchanger fluid, other coolant reservoir, top up
epsmotor: electric power steering, eps, steering motor, power steering, heavy steering, steering assist, steering warning light
pedsensors: pedestrian sensor, bumper sensor, recall, pop up hood sensor
hoodpopup: pop up hood, pop up bonnet, active bonnet, hood lifter, pedestrian protection, bonnet airbag, recall
frontradar: radar, adaptive cruise, acc, emergency braking, aeb, front radar blocked, cruise control, distance sensor
frontcamera: lane departure, lane camera, windshield camera, mirror camera, propilot, lane warning, camera calibration
siderradar: blind spot, blind spot monitor, bsm, bsw, cross traffic, rear radar
parksensors: parking sensor, beeper, sonar, park assist, reversing sensors, ultrasonic
rearcamera: reverse camera, backup camera, reversing camera, back up cam, rear view
vvelcams: vvel, variable valve lift, output cam, rocker cam, swing cam
vvelcontrol: vvel, control shaft, eccentric shaft, valve lift
vvelladder: vvel, vvel ladder, ladder frame, valve lift, vvel assembly
vvelactuator: vvel motor, vvel actuator, valve lift motor, P1090, P1093
vvelsensor: vvel sensor, control shaft sensor, lift sensor, P1089, P1092
vvelmodule: vvel module, vvel control module, valve lift computer
vtccovers: cam cover front, vtc cover, cam sprocket cover, timing cover
oiltemp: oil temperature sensor, oil temp gauge, hot oil, oil overheating
covertrim: engine cover, silver panel, badge, dress up
evapport: green cap, evap port, smoke test port, leak test, service port
fsubstay: subframe brace, cradle brace, front stay
rpinstay: rear subframe brace, pin stay, subframe bar
rdiag: diagonal brace, rear underbody brace, stiffener
fdamper: body damper, performance damper, yamaha damper, nismo damper
rdamper: body damper, performance damper, yamaha damper, nismo damper
rackstay: steering rack brace, rack mount, steering clunk
boostersensor: brake vacuum sensor, booster pressure sensor, hard pedal
tankprotector: tank shield, tank heat shield, fuel tank cover
resonators: resonator, mid muffler, exhaust drone, resonator delete, straight pipe, cat back
gearpossensor: synchrorev match, rev match, s mode, gear position sensor, auto blip
inputspeedsensor: synchrorev match, rev match, s mode, input speed sensor
atoverflow: automatic fluid level, transmission fluid check, overflow plug, matic s, atf fill
hoodprop: hood prop, bonnet stay, hood support rod, bonnet strut
glovebox: glove compartment, glovebox latch, glove box
parcelbox: storage bin, cubby, behind seat, rear storage
drl: daytime running lights, led strips, bumper lights
acamp: climate control module, ac computer, hvac control unit
`;
export const KEYWORDS = Object.fromEntries(raw.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim()]; }));

/** Extra words for symptoms, matched on the symptom's title. */
export const SYMPTOM_WORDS = {
  'Cranks but will not start': 'wont start, won\'t start, will not start, doesn\'t start, no start, turns over but no fire, dies when hot, stalls, cuts out, P0335, P0340',
  'One click, no crank': 'wont start, won\'t start, will not start, clicking, dead, flat battery, no crank, nothing happens when i turn the key, jump start',
  'Rough or wandering idle': 'idle, rough idle, high idle, hunting idle, idle goes up and down, stalls at idle, bouncing rpm, P0507, P0505',
  'Misfire': 'misfiring, engine shaking, engine shakes, check engine light flashing, cel, running on 5 cylinders, jerking, P0300, P0301, P0302, P0303, P0304, P0305, P0306',
  'Hesitates or feels flat': 'no power, loss of power, lack of power, sluggish, slow, bogging, jerky, limp mode, running lean, P0171, P0174, P0101',
  'Fuel use has gone up': 'bad mpg, poor fuel economy, high consumption, running rich, black smoke, drinks fuel, uses too much petrol, gas mileage',
  'Uses oil between changes': 'burning oil, burns oil, blue smoke, losing oil, low oil, oil consumption, smoke from exhaust',
  'Low oil pressure when hot': 'oil pressure drops, oil gauge low, oil light, gallery gasket, oil pressure at idle',
  'Runs hot in traffic': 'overheating, overheats, running hot, temperature gauge high, boiling, coolant leak, losing coolant, steam',
  'Oil smell after driving': 'burning smell, oil leak, leaking oil, smoke from engine bay, smoke from bonnet, oil on driveway',
  'Rattle after a cold start': 'startup rattle, rattling noise in the morning, timing chain noise, cold start noise',
  'Whine that follows the revs': 'whining noise, whistling, chain whine, supercharger noise, engine whine',
  'Deep knock under load': 'rod knock, engine knock, knocking noise, spun bearing, big end',
  'Clutch pedal stays on the floor': 'clutch pedal stuck, no clutch, cant change gear, clutch failure, clutch pedal soft, csc failure',
  'Grinds going into a gear': 'gearbox grinding, crunching gears, notchy, hard to shift, gear grind, wont go into gear',
  'Clutch slips': 'slipping clutch, burning clutch smell, revs go up but no speed',
  'Harsh or slipping shifts': 'automatic gearbox jerks, hard shifting, transmission slipping, shudder, stuck in gear',
  'Clunk when going on and off the throttle': 'clunking from the rear, bang from the back, driveline slack, diff noise',
  'Steering wheel shakes when braking': 'brake judder, brake shudder, wobble when braking, vibration when braking, warped rotors, warped discs',
  'Knock at the front over bumps': 'clunk over bumps, knocking front suspension, rattle over bumps, suspension noise, creaking',
  'Tyres wear on the inside and get loud': 'tire wear, uneven tyre wear, inner tire wear, feathering, tyre noise, road noise, alignment, camber',
  'Hum that rises with speed': 'humming noise, wheel bearing noise, droning, whirring, roaring noise, growling',
  'Heavy or groaning steering': 'hard to turn, stiff steering, power steering whine, steering noise, power steering failure',
  'Soft or sinking pedal': 'spongy brakes, brake pedal goes to the floor, no brakes, bleed brakes, soft brakes',
  'One wheel gets hot': 'brake dragging, seized caliper, car pulls to one side, burning brake smell, smoking brake',
  'ABS, VDC and SLIP lights on': 'warning lights, dash lights, dashboard lights, traction light, stability control, abs light, christmas tree',
  'Window is slow or stops': 'electric window not working, power window, window stuck, window wont go up, window wont close',
  'Battery light on or battery goes flat': 'battery keeps dying, dead battery, battery drain, parasitic draw, not charging, low voltage, dim lights',
  'Air conditioning is not cold': 'ac not working, aircon not cold, ac warm air, blowing hot air, regas, no cold air, a/c not working',
  'Wet floor on the passenger side': 'water leak, water in footwell, damp carpet, leaking inside, rain gets in, mouldy smell',
  'Fuel gauge is wrong or car cuts out in corners': 'fuel starvation, gas gauge wrong, stuck fuel gauge, fuel light, runs out of fuel',
  'Rattle from under the car': 'exhaust rattle, metallic rattle, buzzing noise, heat shield rattle, tinny noise',
  'Low boost or no power': 'no boost, loss of power, limp mode, underboost, turbo not working, slow, sluggish, no power, check engine light, P0299, P0234',
  'Full power once, then weaker each time': 'heat soak, hot intercooler, loses power when hot, loses power on track, intake temps high, power drops in traffic',
  'Low oil pressure or oil light': 'oil light, oil lamp, red oil light, low oil pressure, oil pressure solenoid, oil pump solenoid',
  'Whine or whistle that follows the revs': 'turbo whine, turbo whistle, whistling, whining noise, siren, supercharger noise, engine whine',
  'Notchy or grinding shifts': 'gearbox grinding, crunching gears, notchy, hard to shift, stiff shifter, wont go into gear, cold gearbox',
  'Car rolls in P': 'rolls in park, roll away, parking pawl, wont hold in park, recall',
  'Chatter from the rear in tight turns': 'lsd chatter, diff noise, grinding in car park, binding when turning, diff clunk, rear shudder',
  'Steering is suddenly heavy': 'hard to turn, stiff steering, power steering failure, steering warning light, eps light, no power steering',
  'Driver assistance is switched off': 'front radar blocked, cruise control not working, adaptive cruise off, emergency braking off, blind spot off, warning lights',
  'Bonnet warning or raised bonnet': 'hood popped up, bonnet popped up, pop up hood warning, hood raised, bonnet warning light',
  'Start button does nothing': 'push button dead, press start nothing happens, steering lock failure, esclock, yellow key light, car locked won’t start, no crank no click',
  'Low oil pressure or limp mode': 'oil gallery gasket, oil light, low oil pressure, reduced power, P0011, P0021, engine rattle hot',
  'Oil gets too hot': 'oil temp high, overheating on track, oil cooler, engine cuts power, 280 degrees, limp mode track',
  'Click from the rear when pulling away': 'rear axle click, clicking noise, axle nut, ticking when moving off, drive shaft click',
  'Rev matching does not work': 'synchrorev match, s mode, auto blip, rev match fault, s light flashing',
};
