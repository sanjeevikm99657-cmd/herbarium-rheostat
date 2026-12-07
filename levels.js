(function () {
  "use strict";

  const Herbarium = (window.Herbarium = window.Herbarium || {});

  Herbarium.LEVELS = [
    {
      id: 1,
      name: "Glasshouse Entry",
      subtitle: "Tutorial Conservatory",
      cardDesc: "Master basic rheostat alignment across one central crossing before spore-drift cycling begins.",
      targetDeliveries: 8,
      baseConveyorSpeed: 76,
      walkwayY: 402,
      sporeStartDelay: 13.5,
      intakeDelay: 1.0,
      lanes: [
        {
          id: 0,
          name: "Fern Track",
          flora: "fern",
          color: "#57d698",
          spawnInterval: 6.2,
          initialTimer: 0.6,
          points: [
            { x: 100, y: 145 },
            { x: 360, y: 145 },
            { x: 640, y: 230 },
            { x: 920, y: 315 },
            { x: 1180, y: 315 }
          ]
        },
        {
          id: 1,
          name: "Lotus Track",
          flora: "lotus",
          color: "#e8b95c",
          spawnInterval: 6.2,
          initialTimer: 0.6,
          points: [
            { x: 100, y: 315 },
            { x: 360, y: 315 },
            { x: 640, y: 230 },
            { x: 920, y: 145 },
            { x: 1180, y: 145 }
          ]
        }
      ],
      crossings: [
        { id: "alpha", label: "ALPHA", x: 640, y: 230, lanes: [0, 1] }
      ],
      rheostats: [
        {
          id: 0,
          keyLabel: "1",
          name: "Fern Coil",
          flora: "fern",
          laneId: 0,
          x: 360,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.1,
          color: "#57d698"
        },
        {
          id: 1,
          keyLabel: "2",
          name: "Lotus Coil",
          flora: "lotus",
          laneId: 1,
          x: 920,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.1,
          color: "#e8b95c"
        }
      ],
      sentries: [
        {
          id: 0,
          name: "Warden I",
          minX: 230,
          maxX: 1050,
          y: 402,
          startX: 640,
          dir: 1,
          speed: 74,
          hearingRadius: 215,
          sensitivity: 0.9,
          pauseEvery: 0,
          pauseDuration: 0
        }
      ],
      spores: [
        {
          id: 0,
          minX: 180,
          maxX: 1100,
          y: 545,
          startPhase: 0.0,
          cycleSpeed: 0.23,
          radius: 76,
          driftYAmplitude: 18
        }
      ],
      tutorialHints: [
        { until: 7, text: "Drag dials or press [1]/[2] + A/D to stagger speed so specimens clear ALPHA safely." },
        { until: 13.5, text: "Adjust dials gently when Warden I patrols away — loud turns spike its Alert meter!" },
        { until: 999, text: "Spore-Drift cycling active! Wait for teal spore clouds to drift off a dial before turning it." }
      ]
    },
    {
      id: 2,
      name: "Split-Lane Atrium",
      subtitle: "Dual-Target Challenge",
      cardDesc: "Modulate three split lanes across dual crossings with two patrolling sentries and tighter timing.",
      targetDeliveries: 12,
      baseConveyorSpeed: 84,
      walkwayY: 402,
      sporeStartDelay: 2.5,
      intakeDelay: 0.5,
      lanes: [
        {
          id: 0,
          name: "Fern Weave",
          flora: "fern",
          color: "#57d698",
          spawnInterval: 6.4,
          initialTimer: 0.5,
          points: [
            { x: 95, y: 130 },
            { x: 280, y: 130 },
            { x: 450, y: 225 },
            { x: 640, y: 315 },
            { x: 830, y: 225 },
            { x: 1010, y: 130 },
            { x: 1185, y: 130 }
          ]
        },
        {
          id: 1,
          name: "Lotus Weave",
          flora: "lotus",
          color: "#e8b95c",
          spawnInterval: 6.4,
          initialTimer: 0.5,
          points: [
            { x: 95, y: 315 },
            { x: 280, y: 315 },
            { x: 450, y: 225 },
            { x: 640, y: 130 },
            { x: 830, y: 225 },
            { x: 1010, y: 315 },
            { x: 1185, y: 315 }
          ]
        },
        {
          id: 2,
          name: "Orchid Split",
          flora: "orchid",
          color: "#d48bff",
          spawnInterval: 7.4,
          initialTimer: 2.4,
          points: [
            { x: 95, y: 225 },
            { x: 450, y: 225 },
            { x: 830, y: 225 },
            { x: 1185, y: 225 }
          ]
        }
      ],
      crossings: [
        { id: "alpha", label: "ALPHA", x: 450, y: 225, lanes: [0, 1, 2] },
        { id: "beta", label: "BETA", x: 830, y: 225, lanes: [0, 1, 2] }
      ],
      rheostats: [
        {
          id: 0,
          keyLabel: "1",
          name: "Fern Coil",
          flora: "fern",
          laneId: 0,
          x: 280,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.2,
          color: "#57d698"
        },
        {
          id: 1,
          keyLabel: "2",
          name: "Lotus Coil",
          flora: "lotus",
          laneId: 1,
          x: 640,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.2,
          color: "#e8b95c"
        },
        {
          id: 2,
          keyLabel: "3",
          name: "Orchid Coil",
          flora: "orchid",
          laneId: 2,
          x: 1000,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.2,
          color: "#d48bff"
        }
      ],
      sentries: [
        {
          id: 0,
          name: "Warden I",
          minX: 165,
          maxX: 605,
          y: 402,
          startX: 250,
          dir: 1,
          speed: 88,
          hearingRadius: 215,
          sensitivity: 1.0,
          pauseEvery: 0,
          pauseDuration: 0
        },
        {
          id: 1,
          name: "Warden II",
          minX: 675,
          maxX: 1115,
          y: 402,
          startX: 1020,
          dir: -1,
          speed: 92,
          hearingRadius: 215,
          sensitivity: 1.0,
          pauseEvery: 0,
          pauseDuration: 0
        }
      ],
      spores: [
        {
          id: 0,
          minX: 160,
          maxX: 740,
          y: 545,
          startPhase: 0.2,
          cycleSpeed: 0.31,
          radius: 74,
          driftYAmplitude: 16
        },
        {
          id: 1,
          minX: 540,
          maxX: 1120,
          y: 545,
          startPhase: 3.1,
          cycleSpeed: 0.34,
          radius: 74,
          driftYAmplitude: 18
        }
      ],
      tutorialHints: [
        { until: 10, text: "Dual targets ALPHA & BETA: keep all 3 lanes staggered without waking either Warden." }
      ]
    },
    {
      id: 3,
      name: "Orchid Rotunda",
      subtitle: "Acoustic Scan Wing",
      cardDesc: "Sentries pause to pulse wide acoustic scans while tri-junction lanes converge under spore plumes.",
      targetDeliveries: 15,
      baseConveyorSpeed: 90,
      walkwayY: 402,
      sporeStartDelay: 1.5,
      intakeDelay: 0.4,
      lanes: [
        {
          id: 0,
          name: "Fern Trunk",
          flora: "fern",
          color: "#57d698",
          spawnInterval: 5.8,
          initialTimer: 0.6,
          points: [
            { x: 95, y: 175 },
            { x: 430, y: 175 },
            { x: 850, y: 175 },
            { x: 1185, y: 175 }
          ]
        },
        {
          id: 1,
          name: "Lotus Arc",
          flora: "lotus",
          color: "#e8b95c",
          spawnInterval: 6.2,
          initialTimer: 1.2,
          points: [
            { x: 95, y: 105 },
            { x: 310, y: 105 },
            { x: 430, y: 175 },
            { x: 640, y: 295 },
            { x: 760, y: 335 },
            { x: 1185, y: 335 }
          ]
        },
        {
          id: 2,
          name: "Orchid Arc",
          flora: "orchid",
          color: "#d48bff",
          spawnInterval: 6.0,
          initialTimer: 2.1,
          points: [
            { x: 95, y: 335 },
            { x: 520, y: 335 },
            { x: 640, y: 295 },
            { x: 850, y: 175 },
            { x: 970, y: 105 },
            { x: 1185, y: 105 }
          ]
        }
      ],
      crossings: [
        { id: "alpha", label: "ALPHA", x: 430, y: 175, lanes: [0, 1] },
        { id: "beta", label: "BETA", x: 850, y: 175, lanes: [0, 2] },
        { id: "gamma", label: "GAMMA", x: 640, y: 295, lanes: [1, 2] }
      ],
      rheostats: [
        {
          id: 0,
          keyLabel: "1",
          name: "Fern Coil",
          flora: "fern",
          laneId: 0,
          x: 280,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.25,
          color: "#57d698"
        },
        {
          id: 1,
          keyLabel: "2",
          name: "Lotus Coil",
          flora: "lotus",
          laneId: 1,
          x: 640,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.25,
          color: "#e8b95c"
        },
        {
          id: 2,
          keyLabel: "3",
          name: "Orchid Coil",
          flora: "orchid",
          laneId: 2,
          x: 1000,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.25,
          color: "#d48bff"
        }
      ],
      sentries: [
        {
          id: 0,
          name: "Warden I",
          minX: 175,
          maxX: 620,
          y: 402,
          startX: 390,
          dir: 1,
          speed: 96,
          hearingRadius: 215,
          sensitivity: 1.12,
          pauseEvery: 7.5,
          pauseDuration: 1.8
        },
        {
          id: 1,
          name: "Warden II",
          minX: 660,
          maxX: 1105,
          y: 402,
          startX: 890,
          dir: -1,
          speed: 98,
          hearingRadius: 215,
          sensitivity: 1.12,
          pauseEvery: 8.2,
          pauseDuration: 1.8
        }
      ],
      spores: [
        {
          id: 0,
          minX: 155,
          maxX: 690,
          y: 545,
          startPhase: 0.7,
          cycleSpeed: 0.42,
          radius: 80,
          driftYAmplitude: 22
        },
        {
          id: 1,
          minX: 590,
          maxX: 1125,
          y: 545,
          startPhase: 2.6,
          cycleSpeed: 0.39,
          radius: 80,
          driftYAmplitude: 22
        }
      ],
      tutorialHints: [
        { until: 9, text: "Caution: Sentries pause periodically for golden Acoustic Scans (+45px hearing range!)." }
      ]
    },
    {
      id: 4,
      name: "Grand Herbarium Vault",
      subtitle: "Full Network Crisis",
      cardDesc: "Coordinate four rheostats across five crossings while three sentries and spore eddies sweep the hall.",
      targetDeliveries: 18,
      baseConveyorSpeed: 94,
      walkwayY: 402,
      sporeStartDelay: 1.0,
      intakeDelay: 0.3,
      lanes: [
        {
          id: 0,
          name: "Fern Upper",
          flora: "fern",
          color: "#57d698",
          spawnInterval: 6.0,
          initialTimer: 0.5,
          points: [
            { x: 95, y: 140 },
            { x: 370, y: 140 },
            { x: 910, y: 140 },
            { x: 1185, y: 140 }
          ]
        },
        {
          id: 1,
          name: "Lotus Lower",
          flora: "lotus",
          color: "#e8b95c",
          spawnInterval: 6.2,
          initialTimer: 1.4,
          points: [
            { x: 95, y: 295 },
            { x: 550, y: 295 },
            { x: 740, y: 295 },
            { x: 1185, y: 295 }
          ]
        },
        {
          id: 2,
          name: "Orchid Diagonal",
          flora: "orchid",
          color: "#d48bff",
          spawnInterval: 6.5,
          initialTimer: 0.8,
          points: [
            { x: 95, y: 95 },
            { x: 250, y: 95 },
            { x: 370, y: 140 },
            { x: 460, y: 220 },
            { x: 550, y: 295 },
            { x: 670, y: 340 },
            { x: 1185, y: 340 }
          ]
        },
        {
          id: 3,
          name: "Mandrake Cross",
          flora: "mandrake",
          color: "#ff8c6b",
          spawnInterval: 6.6,
          initialTimer: 2.2,
          points: [
            { x: 95, y: 220 },
            { x: 460, y: 220 },
            { x: 740, y: 295 },
            { x: 910, y: 140 },
            { x: 1030, y: 95 },
            { x: 1185, y: 95 }
          ]
        }
      ],
      crossings: [
        { id: "alpha", label: "ALPHA", x: 370, y: 140, lanes: [0, 2] },
        { id: "beta", label: "BETA", x: 460, y: 220, lanes: [2, 3] },
        { id: "gamma", label: "GAMMA", x: 550, y: 295, lanes: [1, 2] },
        { id: "delta", label: "DELTA", x: 740, y: 295, lanes: [1, 3] },
        { id: "epsilon", label: "EPSILON", x: 910, y: 140, lanes: [0, 3] }
      ],
      rheostats: [
        {
          id: 0,
          keyLabel: "1",
          name: "Fern Coil",
          flora: "fern",
          laneId: 0,
          x: 220,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.3,
          color: "#57d698"
        },
        {
          id: 1,
          keyLabel: "2",
          name: "Lotus Coil",
          flora: "lotus",
          laneId: 1,
          x: 500,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.3,
          color: "#e8b95c"
        },
        {
          id: 2,
          keyLabel: "3",
          name: "Orchid Coil",
          flora: "orchid",
          laneId: 2,
          x: 780,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.3,
          color: "#d48bff"
        },
        {
          id: 3,
          keyLabel: "4",
          name: "Mandrake Coil",
          flora: "mandrake",
          laneId: 3,
          x: 1060,
          y: 545,
          initialSpeed: 1.0,
          minSpeed: 0.2,
          maxSpeed: 2.3,
          color: "#ff8c6b"
        }
      ],
      sentries: [
        {
          id: 0,
          name: "Warden I",
          minX: 150,
          maxX: 460,
          y: 402,
          startX: 280,
          dir: 1,
          speed: 96,
          hearingRadius: 205,
          sensitivity: 1.15,
          pauseEvery: 7.0,
          pauseDuration: 1.6
        },
        {
          id: 1,
          name: "Warden II",
          minX: 485,
          maxX: 795,
          y: 402,
          startX: 640,
          dir: -1,
          speed: 104,
          hearingRadius: 205,
          sensitivity: 1.18,
          pauseEvery: 6.4,
          pauseDuration: 1.6
        },
        {
          id: 2,
          name: "Warden III",
          minX: 820,
          maxX: 1130,
          y: 402,
          startX: 980,
          dir: 1,
          speed: 100,
          hearingRadius: 205,
          sensitivity: 1.15,
          pauseEvery: 7.8,
          pauseDuration: 1.6
        }
      ],
      spores: [
        {
          id: 0,
          minX: 140,
          maxX: 560,
          y: 545,
          startPhase: 0.3,
          cycleSpeed: 0.45,
          radius: 76,
          driftYAmplitude: 20
        },
        {
          id: 1,
          minX: 440,
          maxX: 860,
          y: 545,
          startPhase: 2.2,
          cycleSpeed: 0.48,
          radius: 76,
          driftYAmplitude: 20
        },
        {
          id: 2,
          minX: 740,
          maxX: 1140,
          y: 545,
          startPhase: 4.1,
          cycleSpeed: 0.44,
          radius: 76,
          driftYAmplitude: 20
        }
      ],
      tutorialHints: [
        { until: 9, text: "Grand Vault: 4 rheostats, 5 crossings, 3 scanning sentries. Shift-turn for silent precision!" }
      ]
    }
  ];
})();
