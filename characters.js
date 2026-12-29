/* ============================================================
   CHARACTER DATA — public launch roster
   Visuals referenced by ASSET SLOT ID only; never by path.
   Only studio-approved facts and biographies appear here.
   ============================================================ */
window.CHARACTERS = [
  {
    id:"adam", name:"Adam", role:"Elite Underground Fighter",
    accent:"#9b5cff", accent2:"#2a1150", fx:"shadow",
    tags:["Meta","Muay Thai"],
    ability:{ name:"Shadow Step",
      line:"The ability to disappear and instantaneously reappear a short distance away." },
    facts:[["Age","27"],["Height","5'11\""],["Classification","Meta"],["Discipline","Muay Thai"]],
    bio:"Long before his mutation, Adam was already an exceptional underground fighter. Calm, calculated and dangerously observant, he built his reputation on his ability to read opponents and exploit the smallest openings.\n\nHis mutation allows him to disappear and instantaneously reappear a short distance away. What happens between those two moments remains a mystery.",
    thumb:"char.adam.thumb",
    actionLabel:"Activate Shadow Step",
    activeLabel:"Shadow Step active",
    outfits:[
      { id:"civilian", label:"Civilian", body:"char.adam.civilian.body", face:"char.adam.civilian.face",
        bodyAct:"char.adam.civilian.bodyAct", faceAct:"char.adam.civilian.faceAct",
        faceActAlt:"char.adam.civilian.faceActShadow" },
      { id:"fighter", label:"Fighter", body:"char.adam.fighter.body", face:"char.adam.fighter.face",
        bodyAct:"char.adam.fighter.bodyAct", faceAct:"char.adam.fighter.faceAct" }
    ],
    slots:{ cutout:"char.adam.cutout" },
    media:{ faceLoop:"char.adam.faceLoop", bodyLoop:"char.adam.bodyLoop", bodyLoopAct:"char.adam.bodyLoopAct", abilityVid:"char.adam.abilityVid", clip:"char.adam.clip" },
    turntable:[ "char.adam.turn.full", "char.adam.turn.upper", "char.adam.turn.face" ],
    demo:"shadowstep"
  },

  {
    id:"titan", name:"Titan", role:"Adam's Companion",
    accent:"#e0a254", accent2:"#2e2013", fx:"warm",
    tags:[],
    ability:null,
    facts:[],
    bio:"Away from the crowds, the money and the violence, there is Titan.\n\nImposing in size and fiercely loyal, Titan is Adam's closest companion and one of the few constants in his life.\n\nTo everyone else, he might look intimidating. To Adam, he's family.",
    thumb:"char.titan.thumb",
    turntable:[ "char.titan.turn.full" ],
    media:{ faceLoop:"char.titan.faceLoop", bodyLoop:"char.titan.bodyLoop", bodyLoopAct:"char.titan.bodyLoopAct", clip:"char.titan.clip", scene2:"char.titan.scene2" },
    outfits:[
      { id:"solo",  label:"Titan",   body:"char.titan.alone" },
      { id:"scale", label:"Alongside Adam", body:"char.titan.scale" }
    ]
  },

  {
    id:"darius", name:"Darius", role:"Technical Boxer",
    accent:"#d9a441", accent2:"#33260b", fx:"metal",
    tags:["Meta","Boxing"],
    ability:{ name:"Organic Metal",
      line:"The ability to transform the body into organic metal." },
    facts:[["Height","6'2\""],["Classification","Meta"],["Discipline","Boxing"],["Mutation","Organic Metal"]],
    bio:"A technically gifted boxer with devastating punching power, Darius combines precision, reach and physical strength with a mutation capable of transforming his body into organic metal.\n\nEvery exchange becomes more dangerous as the metal spreads. Against Darius, even blocking a punch carries a price.",
    thumb:"char.darius.thumb",
    slots:{ face:"char.darius.face", stages:"char.darius.stages" },
    turntable:[ "char.darius.turn.full", "char.darius.turn.face" ],
    media:{ faceLoop:"char.darius.faceLoop", bodyLoop:"char.darius.bodyLoop", bodyLoopAct:"char.darius.bodyLoopAct", abilityVid:"char.darius.abilityVid", clip:"char.darius.clip" },
    demo:"mutation"
  },

  {
    id:"zero", name:"ZERO", role:"Technology Specialist",
    accent:"#43e06a", accent2:"#2a0f14", fx:"code",
    tags:["Meta"],
    ability:{ name:"Technopathy",
      line:"The ability to mentally interface with technology through physical contact, manipulate digital systems and generate software at extraordinary speed." },
    facts:[["Classification","Meta"],["Mutation","Technopathy"]],
    bio:"For ZERO, technology is an extension of thought.\n\nThrough physical contact, he can interface directly with digital devices, manipulate code and control connected systems at extraordinary speed.\n\nAn existing friend of Adam, ZERO possesses a very different kind of power. His abilities extend far beyond the confines of a fighting arena.",
    thumb:"char.zero.thumb",
    actionLabel:"Activate Technopathy",
    activeLabel:"Technopathy active",
    turntable:[ "char.zero.turn.full" ],
    media:{ faceLoop:"char.zero.faceLoop", bodyLoop:"char.zero.bodyLoop", bodyLoopAct:"char.zero.bodyLoopAct", abilityVid:"char.zero.abilityVid", clip:"char.zero.clip" },
    outfits:[ { id:"default", label:"", body:"char.zero.body", face:"char.zero.face",
                bodyAct:"char.zero.bodyAct", faceAct:"char.zero.faceAct" } ]
  },

  {
    id:"echo", name:"Echo", role:"Telepath",
    accent:"#b057e8", accent2:"#2b1033", fx:"psi",
    tags:["Meta"],
    ability:{ name:"Telepathy",
      line:"The ability to perceive the thoughts of others and communicate directly through the mind without speaking aloud." },
    facts:[["Classification","Meta"],["Mutation","Telepathy"]],
    bio:"Some conversations never need to be spoken.\n\nEcho possesses the ability to read minds and project thoughts directly into the minds of others.\n\nAn existing friend of Adam, she experiences a world where silence rarely means the absence of a conversation.",
    thumb:"char.echo.thumb",
    actionLabel:"Activate Telepathy",
    activeLabel:"Telepathy active",
    turntable:[ "char.echo.turn.full" ],
    media:{ faceLoop:"char.echo.faceLoop", bodyLoop:"char.echo.bodyLoop", bodyLoopAct:"char.echo.bodyLoopAct", abilityVid:"char.echo.abilityVid", clip:"char.echo.clip" },
    outfits:[ { id:"default", label:"", body:"char.echo.body", face:"char.echo.face",
                bodyAct:"char.echo.bodyAct", faceAct:"char.echo.faceAct" } ]
  },

  {
    id:"mazada", name:"Mazada", role:"Underground Fight Promoter",
    accent:"#d9b25f", accent2:"#33260f", fx:"gold",
    tags:["Promoter"],
    ability:null,
    facts:[],
    bio:"Behind every underground fight is someone who knows what it's worth.\n\nMazada is a powerful promoter with deep connections throughout the underground fighting circuit. He understands the business of violence, the value of exceptional talent and exactly how much money can be made when the two collide.\n\nHis latest proposition could change everything for Adam.",
    thumb:"char.mazada.thumb",
    turntable:[ "char.darius.turn.full", "char.darius.turn.face" ],
    media:{ faceLoop:"char.darius.faceLoop", bodyLoop:"char.darius.bodyLoop", bodyLoopAct:"char.darius.bodyLoopAct", abilityVid:"char.darius.abilityVid", clip:"char.darius.clip" },
    turntable:[ "char.mazada.turn.full" ],
    media:{ faceLoop:"char.mazada.faceLoop", bodyLoop:"char.mazada.bodyLoop", bodyLoopAct:"char.mazada.bodyLoopAct", clip:"char.mazada.clip" },
    outfits:[ { id:"default", label:"", body:"char.mazada.body", face:"char.mazada.face" } ]
  },

  {
    id:"yuki", name:"Yuki Nakamora", role:"Executive Assistant",
    accent:"#d8c290", accent2:"#2c2514", fx:"gold",
    tags:["Mazada"],
    ability:null,
    facts:[],
    bio:"Composed, observant and exceptionally capable, Yuki Nakamora works alongside Mazada as his executive assistant.\n\nSurrounded by powerful personalities and unpredictable fighters, she maintains a level of composure few others can match.\n\nBehind the spectacle of the underground fighting world, Yuki keeps things moving.",
    thumb:"char.yuki.thumb",
    turntable:[ "char.yuki.turn.full" ],
    media:{ faceLoop:"char.yuki.faceLoop", bodyLoop:"char.yuki.bodyLoop", bodyLoopAct:"char.yuki.bodyLoopAct", clip:"char.yuki.clip" },
    outfits:[ { id:"default", label:"", body:"char.yuki.body", face:"char.yuki.face" } ]
  },

  { id:"classified-1", name:"Classified", role:"Unrevealed", accent:"#6b6b78", accent2:"#15151b",
    tags:[], ability:null, facts:[], bio:"", classified:true },

  { id:"classified-2", name:"Classified", role:"Unrevealed", accent:"#6b6b78", accent2:"#15151b",
    tags:[], ability:null, facts:[], bio:"", classified:true },

  { id:"classified-3", name:"Classified", role:"Unrevealed", accent:"#6b6b78", accent2:"#15151b",
    tags:[], ability:null, facts:[], bio:"", classified:true }
];
