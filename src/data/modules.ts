import type { ModuleContent } from "@/types/module";

export const PASS_MARK = 8;
export const QUESTIONS_PER_MODULE = 10;

export const MODULES: ModuleContent[] = [
  /* ─────────────── 01 ─────────────── */
  {
    id: 1,
    title: "Speed and Velocity",
    summary: "How fast things move, and why direction changes the story.",
    icon: "gauge",
    minutes: 25,
    intro: [
      "An object is in motion when its position changes relative to a reference point. Describing that motion precisely is the first job of physics, and it starts with two closely related ideas: speed and velocity.",
      "Speed tells you how fast. Velocity tells you how fast and in which direction. The difference looks small, but it decides whether a pilot lands in the right city and whether a car going around a bend is, in physics terms, changing its motion.",
    ],
    objectives: [
      "Understand the meaning of motion.",
      "Differentiate speed from velocity.",
      "Calculate average speed.",
      "Calculate average velocity.",
      "Understand scalar and vector quantities.",
    ],
    concepts: [
      {
        heading: "Motion and reference points",
        paragraphs: [
          "Motion is a change in position over time, always measured relative to something else: a reference point. A passenger sitting on a moving train is at rest relative to the train but moving quickly relative to the station platform.",
        ],
      },
      {
        heading: "Scalars and vectors",
        paragraphs: [
          "A scalar quantity is described by magnitude (size) alone: 12 seconds, 40 metres, 8 m/s. A vector quantity needs magnitude and direction: 8 m/s east, 40 m north.",
          "Distance, speed and time are scalars. Displacement and velocity are vectors. Keeping track of which type you are dealing with prevents most errors in introductory mechanics.",
        ],
        keyIdea: "Scalar = how much. Vector = how much and which way.",
      },
      {
        heading: "Speed",
        paragraphs: [
          "Average speed is the total distance travelled divided by the total time taken. Speed is never negative, and it does not care about direction changes: a car that drives out and back still accumulates distance the whole way.",
          "Instantaneous speed is the speed at a particular moment, which is what a car's speedometer displays.",
        ],
      },
      {
        heading: "Velocity",
        paragraphs: [
          "Average velocity is displacement divided by time. Displacement is the straight-line change in position, with direction. Because displacement can be zero or negative, velocity can be too.",
          "An object moving at constant speed around a circle has a continuously changing velocity, because the direction of travel keeps changing.",
        ],
        keyIdea: "Same speed does not mean same velocity. Two cars at 20 m/s heading in different directions have different velocities.",
      },
    ],
    definitions: [
      { term: "Speed", meaning: "How fast an object moves; distance covered per unit time. A scalar." },
      { term: "Velocity", meaning: "Speed in a given direction; displacement per unit time. A vector." },
      { term: "Scalar quantity", meaning: "A quantity with magnitude only (e.g. distance, speed, time)." },
      { term: "Vector quantity", meaning: "A quantity with both magnitude and direction (e.g. displacement, velocity)." },
      { term: "Average speed", meaning: "Total distance travelled ÷ total time taken." },
      { term: "Average velocity", meaning: "Total displacement ÷ total time taken." },
    ],
    formulas: [
      { name: "Speed", expression: "Speed = Distance / Time", variables: ["Speed in m/s", "Distance in m", "Time in s"] },
      { name: "Velocity", expression: "Velocity = Displacement / Time", variables: ["Velocity in m/s, with direction", "Displacement in m, with direction", "Time in s"] },
    ],
    practical: [
      { label: "Vehicles", text: "A car's speedometer shows instantaneous speed. A satnav estimates arrival time from your average speed." },
      { label: "Pedestrians", text: "A person walking comfortably covers roughly 1.4 m/s, about 5 km/h." },
      { label: "Moving objects", text: "A baseball pitch travels near 40 m/s; sound in air moves at about 343 m/s." },
    ],
    examples: [
      {
        title: "Average speed of a sprinter",
        context: "Pedestrians & athletes",
        problem: "A sprinter runs 100 m in 12.5 s. What is the average speed?",
        steps: ["Speed = distance ÷ time", "Speed = 100 m ÷ 12.5 s"],
        answer: "8 m/s",
      },
      {
        title: "Velocity of a delivery van",
        context: "Vehicles",
        problem: "A van's displacement is 90 km north after 1.5 hours. What is its average velocity?",
        steps: ["Velocity = displacement ÷ time", "Velocity = 90 km ÷ 1.5 h = 60 km/h", "Attach the direction of the displacement"],
        answer: "60 km/h north",
      },
      {
        title: "Out-and-back walk",
        context: "Pedestrians",
        problem: "Maya walks 600 m to a shop and 600 m back home in 20 minutes (1200 s). Find her average speed and average velocity.",
        steps: ["Distance = 600 + 600 = 1200 m, so speed = 1200 ÷ 1200 = 1 m/s", "She ends where she started, so displacement = 0 m", "Velocity = 0 ÷ 1200 = 0 m/s"],
        answer: "Average speed 1 m/s; average velocity 0 m/s",
      },
    ],
    demo: {
      kind: "velocity",
      title: "Out-and-back track",
      description: "Set the total distance travelled, the final displacement and the elapsed time. The object moves out and then back (if needed) so that both values are satisfied. Compare speed with velocity.",
    },
    checks: [
      {
        prompt: "Which pair of quantities are both scalars?",
        options: ["Speed and distance", "Velocity and distance", "Speed and displacement", "Velocity and displacement"],
        correct: 0,
        explanation: "Speed and distance have magnitude only. Velocity and displacement are vectors.",
      },
      {
        prompt: "A cyclist rides 30 km in 2 hours. Average speed?",
        options: ["60 km/h", "15 km/h", "32 km/h", "0.07 km/h"],
        correct: 1,
        explanation: "30 km ÷ 2 h = 15 km/h.",
      },
    ],
  },

  /* ─────────────── 02 ─────────────── */
  {
    id: 2,
    title: "Acceleration",
    summary: "Measuring how quickly velocity changes, up or down.",
    icon: "trending-up",
    minutes: 30,
    intro: [
      "Real motion is rarely steady. Cars pull away from traffic lights, brake for corners, and dropped objects pick up speed. Acceleration is the quantity that captures this change.",
      "In this module you will learn to calculate average acceleration, to read its sign, and to recognise uniform (constant) acceleration.",
    ],
    objectives: [
      "Define acceleration.",
      "Understand changes in velocity over time.",
      "Differentiate positive and negative acceleration.",
      "Calculate average acceleration.",
      "Understand constant acceleration.",
    ],
    concepts: [
      {
        heading: "What acceleration is",
        paragraphs: [
          "Acceleration is the rate at which velocity changes. Because velocity includes direction, an object accelerates when it speeds up, slows down, or changes direction.",
          "Its SI unit is metres per second squared (m/s²): the change in velocity (m/s) per second.",
        ],
        keyIdea: "A change in speed or a change in direction both count as acceleration.",
      },
      {
        heading: "Positive and negative acceleration",
        paragraphs: [
          "Choose a positive direction. If velocity increases in that direction, the acceleration is positive. If the velocity decreases, the acceleration is negative, often called deceleration when the object slows down.",
          "The sign depends on direction, not on whether you are speeding up. An object moving in the negative direction that speeds up has negative acceleration.",
        ],
        keyIdea: "Slowing down means the acceleration points opposite to the velocity.",
      },
      {
        heading: "Uniform acceleration",
        paragraphs: [
          "Uniform (constant) acceleration means velocity changes by the same amount every second. On a velocity–time graph it appears as a straight sloped line; the slope equals the acceleration. A horizontal line means zero acceleration.",
          "Near Earth's surface, a falling object (ignoring air resistance) accelerates uniformly at about 9.8 m/s².",
        ],
      },
    ],
    definitions: [
      { term: "Acceleration", meaning: "The rate of change of velocity with time." },
      { term: "Initial velocity (vi)", meaning: "The velocity at the start of the time interval." },
      { term: "Final velocity (vf)", meaning: "The velocity at the end of the time interval." },
      { term: "Time interval (t)", meaning: "How long the velocity change takes." },
      { term: "Positive acceleration", meaning: "Velocity changes in the chosen positive direction." },
      { term: "Negative acceleration", meaning: "Velocity changes in the negative direction; slows an object moving in the positive direction." },
      { term: "Uniform acceleration", meaning: "Acceleration that stays constant over time." },
    ],
    formulas: [
      { name: "Average acceleration", expression: "a = (vf − vi) / t", variables: ["a in m/s²", "vf final velocity in m/s", "vi initial velocity in m/s", "t time in s"] },
      { name: "Final velocity (rearranged)", expression: "vf = vi + a × t", variables: ["Use when a and t are known"] },
    ],
    practical: [
      { label: "Accelerating cars", text: "A family car might go from 0 to 27 m/s (about 100 km/h) in 9 s: a ≈ 3 m/s²." },
      { label: "Braking vehicles", text: "A car braking from 20 m/s to rest in 4 s has a = −5 m/s², pointing opposite to its motion." },
      { label: "Falling objects", text: "A dropped stone gains about 9.8 m/s of speed every second until air resistance becomes important." },
    ],
    examples: [
      {
        title: "Pulling away from a junction",
        context: "Accelerating car",
        problem: "A car accelerates from 0 to 20 m/s in 5 s. Find its acceleration.",
        steps: ["a = (vf − vi) / t", "a = (20 − 0) / 5"],
        answer: "+4 m/s²",
      },
      {
        title: "Emergency braking",
        context: "Braking vehicle",
        problem: "A car travelling at 25 m/s brakes to a stop in 5 s. Find its acceleration.",
        steps: ["a = (0 − 25) / 5", "a = −5 m/s²", "The negative sign shows the velocity is decreasing"],
        answer: "−5 m/s²",
      },
      {
        title: "A dropped stone",
        context: "Falling object",
        problem: "A stone is dropped from rest and accelerates at 9.8 m/s². What is its velocity after 2 s?",
        steps: ["vf = vi + at", "vf = 0 + (9.8)(2)"],
        answer: "19.6 m/s downward",
      },
    ],
    demo: {
      kind: "acceleration",
      title: "Velocity–time explorer",
      description: "Adjust initial velocity, final velocity and time. The graph shows how the velocity changes; the slope of the line is the acceleration. Press play to watch a car follow the motion.",
    },
    checks: [
      {
        prompt: "A scooter speeds up from 2 m/s to 12 m/s in 5 s. Acceleration?",
        options: ["2 m/s²", "10 m/s²", "−2 m/s²", "50 m/s²"],
        correct: 0,
        explanation: "a = (12 − 2) / 5 = 2 m/s².",
      },
      {
        prompt: "A negative acceleration on an object moving in the positive direction means it is…",
        options: ["Speeding up", "At rest", "Slowing down", "Moving in a circle"],
        correct: 2,
        explanation: "Acceleration opposite to velocity reduces the speed.",
      },
    ],
  },

  /* ─────────────── 03 ─────────────── */
  {
    id: 3,
    title: "Distance and Displacement",
    summary: "The path you travel versus where you end up.",
    icon: "route",
    minutes: 25,
    intro: [
      "Imagine walking around the block and arriving back at your front door. You have walked a long way, yet you are exactly where you started. Physics separates these two ideas: distance (how much ground you covered) and displacement (how far out of place you ended up).",
      "This module builds the vocabulary of position, direction and reference points that all later mechanics relies on.",
    ],
    objectives: [
      "Understand distance and displacement.",
      "Differentiate scalar and vector measurements.",
      "Identify the total path travelled.",
      "Determine an object's change in position.",
      "Solve basic distance and displacement problems.",
    ],
    concepts: [
      {
        heading: "Position and reference points",
        paragraphs: [
          "Position states where an object is relative to a chosen reference point (the origin). On a straight line we use a number line: positive to one side, negative to the other.",
        ],
      },
      {
        heading: "Distance: the whole path",
        paragraphs: [
          "Distance, or path length, is the total length of the route travelled. It is a scalar: it only ever grows as the object moves and carries no direction.",
        ],
      },
      {
        heading: "Displacement: the change in position",
        paragraphs: [
          "Displacement is the straight-line change in position from start to finish, including direction. It ignores the route taken. It is a vector and can be positive, negative or zero.",
          "In two dimensions, perpendicular displacements combine using the Pythagorean theorem: a walk of 3 m east and 4 m north has a displacement of 5 m.",
        ],
        keyIdea: "The magnitude of displacement is never larger than the distance travelled. They are equal only for straight-line motion without turning back.",
      },
    ],
    definitions: [
      { term: "Distance", meaning: "The total length of the path travelled. A scalar." },
      { term: "Displacement", meaning: "The straight-line change in position, with direction. A vector." },
      { term: "Position", meaning: "The location of an object relative to a reference point." },
      { term: "Direction", meaning: "The way an object is heading, such as north, east, or positive x." },
      { term: "Reference point", meaning: "The origin from which positions are measured." },
      { term: "Path length", meaning: "Another name for distance: the length along the route actually followed." },
    ],
    formulas: [
      { name: "Displacement", expression: "Displacement = Final Position − Initial Position", variables: ["Δx = xf − xi", "Measured in metres (m)", "Sign shows direction"] },
      { name: "Distance (several legs)", expression: "Distance = |leg 1| + |leg 2| + |leg 3| …", variables: ["Add the length of every leg, ignoring direction"] },
    ],
    practical: [
      { label: "Walking", text: "Walking 300 m to the shop and 300 m back is 600 m of distance but zero displacement." },
      { label: "Running", text: "A 400 m track lap ends where it began: distance 400 m, displacement 0 m." },
      { label: "Round trips", text: "A flight from Manila to Singapore and back covers a large distance, yet the net displacement is zero." },
    ],
    examples: [
      {
        title: "Straight-line displacement",
        context: "Walking",
        problem: "A student walks from x = 2 m to x = 9 m. What are the distance and displacement?",
        steps: ["Displacement = 9 − 2 = +7 m", "Distance = 7 m (one straight leg)"],
        answer: "Distance 7 m, displacement +7 m",
      },
      {
        title: "Out and partly back",
        context: "Running",
        problem: "A runner runs 100 m east, turns, and runs 40 m west. Find distance and displacement.",
        steps: ["Distance = 100 + 40 = 140 m", "Displacement = +100 + (−40) = +60 m"],
        answer: "Distance 140 m; displacement 60 m east",
      },
      {
        title: "Round trip",
        context: "Round-trip journey",
        problem: "A bus drives 12 km to a town and 12 km back to the depot. Find distance and displacement.",
        steps: ["Distance = 12 + 12 = 24 km", "The depot is both start and end, so Δx = 0"],
        answer: "Distance 24 km; displacement 0 km",
      },
    ],
    demo: {
      kind: "path",
      title: "Path explorer",
      description: "Choose a route and walk the object along it. The solid path is the distance; the dashed straight arrow is the displacement from the start to the current position.",
    },
    checks: [
      {
        prompt: "You walk 5 m east and then 5 m west. Your displacement is…",
        options: ["10 m east", "0 m", "5 m west", "10 m west"],
        correct: 1,
        explanation: "You end where you started: Δx = 0. The distance was 10 m.",
      },
      {
        prompt: "Which is a vector?",
        options: ["Distance", "Time", "Displacement", "Path length"],
        correct: 2,
        explanation: "Displacement has magnitude and direction.",
      },
    ],
  },

  /* ─────────────── 04 ─────────────── */
  {
    id: 4,
    title: "Newton's Laws of Motion",
    summary: "Three laws that explain why things start, stop and change course.",
    icon: "scale",
    minutes: 35,
    intro: [
      "Why does a passenger lurch forward when a bus brakes? Why is a loaded shopping trolley harder to start than an empty one? Why does a rocket work in the vacuum of space? Sir Isaac Newton answered all three with a set of three laws published in 1687.",
      "Together they relate forces to motion and form the foundation of classical mechanics.",
    ],
    objectives: [
      "Understand Newton's First Law.",
      "Understand Newton's Second Law.",
      "Understand Newton's Third Law.",
      "Identify inertia.",
      "Understand the relationship between force, mass, and acceleration.",
    ],
    concepts: [
      {
        heading: "First Law: the Law of Inertia",
        paragraphs: [
          "An object remains at rest or continues moving at constant velocity unless acted upon by an unbalanced external force.",
          "Inertia is an object's resistance to changes in its motion, and mass is its measure: a heavier object has more inertia. Inertia is a property, not a force.",
        ],
        keyIdea: "Zero net force means zero acceleration: at rest, or constant velocity in a straight line.",
      },
      {
        heading: "Second Law: the Law of Acceleration",
        paragraphs: [
          "The acceleration of an object depends on the net force applied and on its mass: F = ma. Acceleration is proportional to the net force and inversely proportional to the mass, and it points in the direction of the net force.",
          "Force is measured in newtons: one newton accelerates a 1 kg mass at 1 m/s².",
        ],
        keyIdea: "Double the force and the acceleration doubles. Double the mass and the acceleration halves.",
      },
      {
        heading: "Third Law: Action and Reaction",
        paragraphs: [
          "For every action force there is an equal and opposite reaction force. The two forces act on different objects, so they never cancel each other.",
          "When you walk, your foot pushes backward on the ground and the ground pushes forward on you. When you jump, you push down on the Earth and the Earth pushes you up. A rocket pushes exhaust gas down and the gas pushes the rocket up.",
        ],
      },
    ],
    definitions: [
      { term: "Force", meaning: "A push or pull on an object, measured in newtons (N)." },
      { term: "Net force", meaning: "The vector sum of all forces acting on an object." },
      { term: "Inertia", meaning: "The tendency of an object to resist changes in its state of motion." },
      { term: "Mass", meaning: "The amount of matter in an object; a measure of its inertia (kg)." },
      { term: "Balanced forces", meaning: "Forces that add to zero net force, producing no change in motion." },
      { term: "Action–reaction pair", meaning: "Two equal and opposite forces acting on two different objects." },
    ],
    formulas: [
      { name: "Newton's Second Law", expression: "F = ma", variables: ["F net force in newtons (N)", "m mass in kilograms (kg)", "a acceleration in m/s²"] },
      { name: "Acceleration from force", expression: "a = F / m", variables: ["Use when force and mass are known"] },
    ],
    practical: [
      { label: "Passengers in a vehicle", text: "When a car brakes, passengers continue forward (inertia) until the seat belt applies a force." },
      { label: "Pushing different masses", text: "The same push accelerates an empty cart far more than a full one." },
      { label: "Walking", text: "Your foot pushes backwards on the ground; the ground's reaction pushes you forwards." },
      { label: "Jumping", text: "You push down on the ground; the ground pushes you up with an equal force." },
      { label: "Rocket propulsion", text: "A rocket expels gas downwards; the gas exerts an equal, upward force on the rocket." },
    ],
    examples: [
      {
        title: "Force on a car",
        context: "Vehicles",
        problem: "A 1200 kg car accelerates at 3 m/s². What net force acts on it?",
        steps: ["F = ma", "F = 1200 × 3"],
        answer: "3600 N",
      },
      {
        title: "Pushing a crate",
        context: "Pushing different masses",
        problem: "A 40 N net force pushes a 8 kg crate. What is the acceleration?",
        steps: ["a = F / m", "a = 40 / 8"],
        answer: "5 m/s²",
      },
      {
        title: "Same push, different mass",
        context: "Comparison",
        problem: "The same 60 N force acts on a 2 kg and on a 6 kg trolley. Compare their accelerations.",
        steps: ["2 kg: a = 60/2 = 30 m/s²", "6 kg: a = 60/6 = 10 m/s²"],
        answer: "The lighter trolley accelerates three times as much.",
      },
    ],
    demo: {
      kind: "force",
      title: "Force and mass simulator",
      description: "Change the mass of the block and the applied force on a frictionless surface. Acceleration is calculated using F = ma, and the block's velocity builds up over time.",
    },
    checks: [
      {
        prompt: "Which law explains why you feel pushed back in your seat when a car accelerates?",
        options: ["First Law (inertia)", "Third Law only", "Law of gravitation", "None of these"],
        correct: 0,
        explanation: "Your body resists the change in motion: inertia, the First Law.",
      },
      {
        prompt: "A 5 kg object accelerates at 4 m/s². Net force?",
        options: ["1.25 N", "9 N", "20 N", "0.8 N"],
        correct: 2,
        explanation: "F = ma = 5 × 4 = 20 N.",
      },
    ],
  },

  /* ─────────────── 05 ─────────────── */
  {
    id: 5,
    title: "Force and Gravity",
    summary: "Forces, weight, and how objects fall.",
    icon: "orbit",
    minutes: 35,
    intro: [
      "Forces are interactions: a push, a pull, a hold. Gravity is the one you feel constantly. It keeps your feet on the ground and holds the Moon in orbit around the Earth.",
      "This final module brings together force, mass and acceleration to explain weight and free fall, and to settle a classic question: do heavy objects really fall faster?",
    ],
    objectives: [
      "Understand what force is.",
      "Identify different types of forces.",
      "Understand gravitational force.",
      "Calculate weight.",
      "Differentiate mass and weight.",
      "Understand free fall.",
    ],
    concepts: [
      {
        heading: "Forces and their types",
        paragraphs: [
          "A force is a push or pull that can change an object's motion or shape. Contact forces include friction (resisting sliding between surfaces), the normal force (the push of a surface perpendicular to itself), tension and applied pushes. Gravity acts at a distance.",
          "For a book resting on a table, gravity pulls it down and the normal force pushes it up with equal size. The net force is zero, so it stays at rest.",
        ],
      },
      {
        heading: "Mass versus weight",
        paragraphs: [
          "Mass is the amount of matter in an object, measured in kilograms; it is the same everywhere. Weight is the gravitational force on that mass, measured in newtons: W = mg.",
          "A 60 kg astronaut has a mass of 60 kg on Earth, on the Moon and in orbit. Her weight is about 588 N on Earth, but only about 97 N on the Moon where g ≈ 1.62 m/s².",
        ],
        keyIdea: "Mass is what you are made of. Weight is how hard gravity pulls on it.",
      },
      {
        heading: "Free fall",
        paragraphs: [
          "An object is in free fall when gravity is the only force acting on it. Near Earth's surface the gravitational acceleration is approximately g = 9.8 m/s² downward, no matter how heavy the object is.",
          "Heavier objects have a greater weight, but also more mass to accelerate. The two effects cancel, so all objects fall together in the absence of air resistance. A feather falls slowly on Earth only because of air resistance.",
        ],
        keyIdea: "From rest: v = gt and d = ½gt².",
      },
    ],
    definitions: [
      { term: "Force", meaning: "A push or pull; a vector measured in newtons." },
      { term: "Gravity", meaning: "The attractive force between masses; on Earth it pulls objects toward its centre." },
      { term: "Mass", meaning: "The amount of matter in an object (kg). Does not change with location." },
      { term: "Weight", meaning: "The gravitational force on an object, W = mg (N)." },
      { term: "Normal force", meaning: "The perpendicular force a surface exerts on an object resting on it." },
      { term: "Friction", meaning: "A force resisting relative motion or attempted motion between surfaces." },
      { term: "Free fall", meaning: "Motion under the influence of gravity alone." },
      { term: "Gravitational acceleration (g)", meaning: "About 9.8 m/s² downward near Earth's surface." },
    ],
    formulas: [
      { name: "Weight", expression: "Weight = Mass × Gravitational Acceleration", variables: ["Weight in newtons (N)", "Mass in kilograms (kg)", "g ≈ 9.8 m/s² on Earth"] },
      { name: "Weight (symbols)", expression: "W = mg", variables: ["W weight", "m mass", "g gravitational acceleration"] },
      { name: "Free fall from rest", expression: "v = gt     d = ½gt²", variables: ["v speed after time t", "d distance fallen"] },
    ],
    practical: [
      { label: "Falling objects", text: "A skydiver speeds up until air resistance balances weight; in a vacuum there would be no such limit." },
      { label: "Dropped balls", text: "A ball dropped from 20 m takes about 2 s to reach the ground (t = √(2h/g))." },
      { label: "Weight versus mass", text: "A bathroom scale actually measures the normal force, and is then labelled in kilograms." },
    ],
    examples: [
      {
        title: "Weight on Earth",
        context: "Weight and mass",
        problem: "What is the weight of a 15 kg backpack on Earth? (g = 9.8 m/s²)",
        steps: ["W = mg", "W = 15 × 9.8"],
        answer: "147 N",
      },
      {
        title: "The same mass on the Moon",
        context: "Differences between weight and mass",
        problem: "The Moon's g is 1.6 m/s². What do a 10 kg rock's mass and weight become there?",
        steps: ["Mass stays 10 kg", "W = 10 × 1.6 = 16 N (versus 98 N on Earth)"],
        answer: "Mass 10 kg; weight 16 N",
      },
      {
        title: "A dropped ball",
        context: "Falling object",
        problem: "A ball is dropped from rest. How fast is it moving after 1.5 s, and how far has it fallen?",
        steps: ["v = gt = 9.8 × 1.5 = 14.7 m/s", "d = ½gt² = 0.5 × 9.8 × 2.25 = 11.0 m"],
        answer: "14.7 m/s downward; about 11 m fallen",
      },
    ],
    demo: {
      kind: "gravity",
      title: "Free-fall lab",
      description: "Choose a world, an object mass and a drop height. Watch the object fall, then compare weight with mass and see that fall time depends on g and height, not on mass.",
    },
    checks: [
      {
        prompt: "Which quantity does NOT change when you travel to the Moon?",
        options: ["Weight", "Mass", "Gravitational force", "Gravitational acceleration"],
        correct: 1,
        explanation: "Mass is the amount of matter and stays constant.",
      },
      {
        prompt: "What is the weight of a 2 kg object on Earth (g = 9.8 m/s²)?",
        options: ["2 N", "4.9 N", "19.6 N", "196 N"],
        correct: 2,
        explanation: "W = mg = 2 × 9.8 = 19.6 N.",
      },
    ],
  },
];

export function getModule(id: number): ModuleContent | undefined {
  return MODULES.find((m) => m.id === id);
}

export const TOTAL_MODULES = MODULES.length;
export const TOTAL_QUESTIONS = TOTAL_MODULES * QUESTIONS_PER_MODULE;
