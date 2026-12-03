import { JournalConcept } from '../types/game';

export const JOURNAL_CONCEPTS: JournalConcept[] = [
  {
    id: 'concept_gravity',
    name: 'Gravity & Falling Objects',
    definition:
      'Gravity is an invisible force that pulls objects toward Earth. Whenever an object is unsupported, gravity pulls it downward and speeds it up as it falls.',
    everydayExample:
      'Dropping a basketball, rain falling from clouds, or jumping up and landing back on the ground.',
    illustrationType: 'gravity',
    levelIds: [1],
  },
  {
    id: 'concept_incline',
    name: 'Inclined Planes & Speed',
    definition:
      'An inclined plane is a tilted flat surface (a ramp) that connects a high place to a low place. Steeper slopes make rolling objects speed up faster.',
    everydayExample:
      'Playground slides, skateboard ramps, and wheelchair access ramps at schools.',
    illustrationType: 'incline',
    levelIds: [2],
  },
  {
    id: 'concept_friction',
    name: 'Friction & Motion',
    definition:
      'Friction is a rubbing force between two surfaces that slows moving objects down. Smooth surfaces like ice have low friction, while rough surfaces like sand have high friction.',
    everydayExample:
      'Sneakers gripping a gym floor, bicycle brakes stopping tires, or sliding across an ice rink.',
    illustrationType: 'friction',
    levelIds: [3],
  },
  {
    id: 'concept_lever',
    name: 'Force, Balance & Levers',
    definition:
      'A lever is a bar that tilts around a fixed pivot point (fulcrum). Balance happens when the weight and distance on both sides of the pivot match!',
    everydayExample:
      'A playground seesaw, a balance scale, or using a spoon lid-opener.',
    illustrationType: 'lever',
    levelIds: [4],
  },
  {
    id: 'concept_bridge',
    name: 'Stability & Structural Design',
    definition:
      'A structure stays standing when its beams rest on solid supports that carry weight safely down to the ground without tipping or breaking.',
    everydayExample:
      'River bridges resting on pillars, treehouses braced on branches, and building scaffolding.',
    illustrationType: 'bridge',
    levelIds: [5],
  },
];
