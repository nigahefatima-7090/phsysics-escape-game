import { LevelDefinition } from '../types/game';

export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    name: 'Gravity Valley',
    subtitle: 'Gravity & Falling Objects',
    conceptTag: 'Gravity',
    mission: 'Remove the wooden gate and guide the ball into the basket to collect the golden star!',
    biomeColor: '#E0F2FE',
    accentColor: '#0284C7',
    intro: {
      conceptTitle: 'Gravity Pulls Things Down!',
      shortPrompt:
        'Try clicking the wooden gate blocking the ball, or switch drop heights to see how gravity pulls objects down to Earth!',
      formulaHint: 'Gravity pulls straight down!',
    },
    hints: [
      'Think about what happens when nothing holds the ball up. Gravity wants to pull it straight down!',
      'Click the wooden gate below the ball to remove the obstacle, then press Play!',
      'You can also test Low, Medium, or High drop heights to see how height changes the fall speed and bounce!',
    ],
    learning: {
      concept: 'Gravity and Falling Objects',
      simpleExplanation:
        'Gravity is a force that pulls objects toward Earth. This is why objects fall when we release them.',
      whatHappened:
        'Once you removed the wooden blocker, nothing pushed upward on the ball anymore—so Earth’s gravity accelerated the ball downward into the basket!',
      realWorldExample:
        'When you drop an apple, jump in the air, or pour water from a cup, gravity pulls everything down toward the ground.',
      interestingFact:
        'On the Moon, gravity is six times weaker than on Earth—so if you dropped the same ball on the Moon, it would fall much more slowly!',
    },
    journalConceptId: 'concept_gravity',
    mapPosition: { xPercent: 14, yPercent: 68 },
  },
  {
    id: 2,
    name: 'Rolling Hills',
    subtitle: 'Inclined Planes & Speed',
    conceptTag: 'Motion & Slope',
    mission: 'Drag and tilt the wooden ramps so the ball rolls down the slope into the goal flag!',
    biomeColor: '#DCFCE7',
    accentColor: '#16A34A',
    intro: {
      conceptTitle: 'Slopes Turn Height Into Speed!',
      shortPrompt:
        'Drag the ramps and use the Rotate buttons to build a smooth downhill path from the top cliff to the basket.',
      formulaHint: 'Steeper slope = faster roll!',
    },
    hints: [
      'A flat ramp will not roll the ball forward—it needs a downward tilt!',
      'Position the top ramp right under the ball, tilted down toward the right, and connect the second ramp toward the basket.',
      'If the ball rolls too slowly, make the ramp slightly steeper; if it flies over the basket, make the ramp gentler!',
    ],
    learning: {
      concept: 'Motion, Inclined Planes, and Speed',
      simpleExplanation:
        'An inclined plane helps objects move between different heights. Changing its slope can affect how quickly an object moves.',
      whatHappened:
        'Tilting the ramp created a smooth downhill slope. Gravity pulled the ball along the ramp, speeding it up smoothly toward the basket!',
      realWorldExample:
        'Playground slides, wheelchair ramps, and winding mountain roads are all inclined planes that make moving up or down easier.',
      interestingFact:
        'Galileo used inclined planes over 400 years ago to slow down falling balls enough to measure how gravity speeds things up!',
    },
    journalConceptId: 'concept_incline',
    mapPosition: { xPercent: 34, yPercent: 42 },
  },
  {
    id: 3,
    name: 'Friction Forest',
    subtitle: 'Friction & Stopping Motion',
    conceptTag: 'Friction',
    mission: 'Place high-friction surfaces on the forest track to stop the ball safely inside the green zone before the brambles!',
    biomeColor: '#FEF3C7',
    accentColor: '#D97706',
    intro: {
      conceptTitle: 'Rough Surfaces Slow Things Down!',
      shortPrompt:
        'Choose Ice, Wood, Grass, or Sand and click the track pads to test which surface stops the rolling ball in the safe zone!',
      formulaHint: 'Rough = More Friction!',
    },
    hints: [
      'Smooth Ice lets the ball keep zooming forward, while rough Sand grabs onto the ball and slows it down quickly.',
      'Try replacing the Ice pads on the track with Sand or Grass pads so the ball loses speed before reaching the thorny brambles.',
      'Use two Sand pads (or Sand + Grass) on the track pads so the ball stops right inside the green Safe Zone!',
    ],
    learning: {
      concept: 'Friction and Motion',
      simpleExplanation:
        'Friction is a force that opposes motion between surfaces. Rough surfaces usually create more friction than smooth surfaces.',
      whatHappened:
        'Smooth ice had tiny friction, letting the ball speed right past the safe zone. Rough sand created strong friction that slowed the ball to a safe stop!',
      realWorldExample:
        'Bicycle brakes press rough pads against wheels to stop you safely, while ice skates glide easily because ice has very little friction.',
      interestingFact:
        'Without friction at all, you wouldn’t even be able to walk—your shoes need friction against the ground to push you forward!',
    },
    journalConceptId: 'concept_friction',
    mapPosition: { xPercent: 54, yPercent: 64 },
  },
  {
    id: 4,
    name: 'Balance Bridge',
    subtitle: 'Force, Balance & Levers',
    conceptTag: 'Balance & Levers',
    mission: 'Move weights onto the right side of the seesaw to balance the heavy boulder so the explorer can cross!',
    biomeColor: '#EDE9FE',
    accentColor: '#7C3AED',
    intro: {
      conceptTitle: 'Balance Depends on Weight AND Distance!',
      shortPrompt:
        'Drag the weight blocks onto the right side of the seesaw. Placing a weight farther from the middle pivot gives it extra turning power!',
      formulaHint: 'Turning Force = Weight × Distance',
    },
    hints: [
      'A 10 kg boulder sits far on the left side. To balance the seesaw, you need equal turning force on the right side!',
      'Drag the 5 kg and 10 kg weights onto the right side of the plank. Moving a weight closer to the right edge makes its pull stronger!',
      'Place the 10 kg weight at the same distance on the right as the boulder is on the left—or put two 5 kg weights near the right end—then press Play!',
    ],
    learning: {
      concept: 'Force, Balance, and Levers',
      simpleExplanation:
        'A lever is a simple machine that helps us move objects. Balance depends on the forces and their distances from the pivot.',
      whatHappened:
        'When both sides of the seesaw had matching weight and distance from the center pivot, the forces balanced out flat—creating a safe bridge!',
      realWorldExample:
        'A playground seesaw, a crowbar lifting a heavy rock, and a pair of scissors all work using levers and pivot points.',
      interestingFact:
        'A lighter kid can balance a much heavier kid on a seesaw just by sitting farther away from the center pivot!',
    },
    journalConceptId: 'concept_lever',
    mapPosition: { xPercent: 72, yPercent: 38 },
  },
  {
    id: 5,
    name: 'Engineering Island',
    subtitle: 'Stability & Structural Design',
    conceptTag: 'Engineering',
    mission: 'Build a sturdy bridge using wooden beams and the center pillar so the explorer walks safely across!',
    biomeColor: '#FFE4E6',
    accentColor: '#E11D48',
    intro: {
      conceptTitle: 'Strong Bridges Need Good Support!',
      shortPrompt:
        'Drag and rotate the wooden beams to span from the left cliff to the center stone pillar, and from the pillar to the right cliff.',
      formulaHint: 'Support both ends of every beam!',
    },
    hints: [
      'A beam floating in mid-air without touching a cliff or pillar will tumble down as soon as gravity runs!',
      'Place one long horizontal beam bridging from the left cliff to the center stone pillar, and a second beam from the pillar to the right cliff.',
      'Use extra beams underneath as angled braces resting against the pillar so the deck cannot wobble when the explorer walks across!',
    ],
    learning: {
      concept: 'Stability, Force, and Structural Design',
      simpleExplanation:
        'Structures need proper support to carry loads. The way we arrange their parts affects their strength and stability.',
      whatHappened:
        'Resting your beams firmly on the cliffs and center pillar carried the explorer’s weight safely down into the solid ground without collapsing!',
      realWorldExample:
        'Real-world bridges use stone piers, steel triangles (trusses), and strong anchors to hold heavy cars and trains without bending.',
      interestingFact:
        'Triangles are the strongest shape in engineering because their sides cannot bend out of shape unless a beam actually breaks!',
    },
    journalConceptId: 'concept_bridge',
    mapPosition: { xPercent: 88, yPercent: 62 },
  },
];
