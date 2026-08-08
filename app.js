/**
 * FinQuest — Gamified Financial Life Simulator for Indian Teens
 * Core Application Logic & State Management
 */

// ==================== APP STATE ====================
const gameState = {
  player: {
    name: "Aarav",
    age: 14,
    stageIndex: 0, // Active level (0 to 8)
    completedStageIndices: new Set([0]),
    financialGoal: "savings",
    streak: 12,
    coins: 2840,
    xp: 680,
    energy: 5,
    maxEnergy: 5,
    isMobileView: false,
    
    // Live Indian Financial Vitals
    savings: 4500, // ₹4,500
    happiness: 88,
    stress: 18,
    creditScore: 750, // CIBIL (300-900)
    knowledgeIQ: 72,
    discipline: 82, // %

    // Persistent Financial Memory (Choices made over time)
    financialMemory: [],

    // Progression tracking
    completedLessonIds: new Set(),
    currentLesson: null,
    currentStepIndex: 0,
    selectedChoice: null,
    unlockedSkills: new Set(['budgeting_basics', 'needs_wants'])
  }
};

// ==================== SKILL TREE DEFINITION (11 GAME-LIKE SKILLS) ====================
const SKILL_TREE_DATA = [
  { id: 'budgeting_basics', title: 'Budgeting Basics', stageReq: 0, desc: 'Master separating needs from wants.', perk: '+10% Bonus Coins on lessons' },
  { id: 'needs_wants', title: 'Needs vs Wants', stageReq: 0, desc: 'Identify essential expenses vs optional treats.', perk: 'Highlights low-cost smart alternatives' },
  { id: 'saving_habit', title: 'UPI Savings Habit', stageReq: 1, desc: 'Automate weekly piggy bank transfers.', perk: '+5% Interest bonus on savings' },
  { id: 'emergency_fund', title: 'Emergency Cushion', stageReq: 3, desc: 'Build a 3-month safety buffer.', perk: '50% Stress reduction in Boss Events' },
  { id: 'investing_sip', title: 'Mutual Fund SIP', stageReq: 5, desc: 'Equity index funds and compounding.', perk: 'Unlocks compounding growth calculator' },
  { id: 'term_insurance', title: 'Term Insurance', stageReq: 5, desc: 'Risk management and family protection.', perk: 'Protects savings against health crises' },
  { id: 'tax_regime', title: 'Tax Planning', stageReq: 6, desc: 'New vs Old Tax regime optimization.', perk: 'Reduces tax deduction on stipend' },
  { id: 'credit_mastery', title: 'Credit Card Mastery', stageReq: 7, desc: 'Pay 100% full before due date.', perk: 'Accelerates CIBIL growth (+15 pts)' },
  { id: 'emi_calculator', title: 'EMI & Interest Math', stageReq: 7, desc: 'Calculate total loan repayment costs.', perk: 'Unlocks EMI Interest Comparison tool' },
  { id: 'bank_loans', title: 'Smart Low-Rate Loans', stageReq: 8, desc: 'Leverage 780+ CIBIL score for cheap loans.', perk: 'Lowers loan interest rate offers' },
  { id: 'retirement', title: 'Financial Freedom', stageReq: 8, desc: 'Achieve FIRE (Financial Independence).', perk: 'Unlocks Master Crorepathi Badge 👑' }
];

// ==================== LIFE STAGES DATA (NEUTRAL CHOICES & DELAYED CONSEQUENCES) ====================
const LIFE_STAGES = [
  {
    id: "stage_8",
    title: "Grade 8",
    fullTitle: "Grade 8 — Pocket Money & Needs vs Wants",
    subtitle: "13–14 • Allowance & Daily Treats",
    desc: "Welcome to Grade 8! You receive a ₹500 monthly pocket money on UPI. Learn to balance fun street food with savings for school supplies.",
    rewardText: "+₹2,400",
    icon: "🏫",
    concepts: ["Needs vs Wants", "Piggy Bank Buffer", "Opportunity Cost"],
    lessons: [
      {
        id: "l_g8_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Friday, 4:30 PM",
        title: "The After-School Cafe Hangout",
        subtitle: "Needs vs. Wants (Indian Edition)",
        icon: "🧋",
        xpRewardBase: 40,
        coinRewardBase: 50,
        conceptUnlocked: "Needs vs Wants Distinction",
        proTip: "A 'Need' is essential (like notebook & bus fare). A 'Want' is optional (like ₹350 Boba Tea at an aesthetic cafe).",
        introText: "It's Friday afternoon! You just received your monthly ₹500 pocket money on UPI. On the way back from school, your friends invite you to an aesthetic cafe for Boba Tea & Gourmet Momos costing ₹350.",
        sceneGraphic: "🧋 🫓 👥",
        choices: [
          {
            id: "c_g8_1_cafe",
            label: "Go to the cafe & order Boba Tea + Momos — ₹350",
            cost: 350,
            xp: 35,
            narrative: "The Boba Tea was delicious! However, you spent ₹350 out of your ₹500 allowance on Day 1, leaving only ₹150 for the remaining 29 days of the month.",
            vitals: { savings: -350, happiness: +18, stress: +12, creditScore: 0, knowledgeIQ: +5 },
            whatIf: "If you had picked street food (₹50) instead: You would have ₹300 extra in your bank right now (Total: ₹4,800 instead of ₹4,150)!"
          },
          {
            id: "c_g8_1_street",
            label: "Join friends, but order street-side Nimbu Pani & Samosa — ₹50",
            cost: 50,
            xp: 50,
            narrative: "Great balance! You hung out with friends, enjoyed hot samosas, and kept ₹450 safe in your UPI bank account for upcoming school fees & savings.",
            vitals: { savings: -50, happiness: +14, stress: -2, creditScore: 0, knowledgeIQ: +15 },
            whatIf: "If you had gone all-out at the cafe (₹350): You would have only ₹150 left in pocket money for the rest of the month!"
          },
          {
            id: "c_g8_1_save",
            label: "Skip the cafe trip and transfer full ₹500 straight to Savings",
            cost: 0,
            xp: 55,
            narrative: "Your savings grew by ₹500! You missed cafe fun today, but you are now halfway to buying that sports bicycle you have been eyeing.",
            vitals: { savings: +500, happiness: -4, stress: -5, creditScore: 0, knowledgeIQ: +20 },
            whatIf: "If you had spent ₹350 at the cafe: You would have delayed your sports bicycle goal by 2 full months!"
          }
        ],
        explanation: "Every Rupee spent on expensive cafe trends is a Rupee you cannot save for long-term goals. Balancing small street-food treats with smart saving creates true financial confidence!"
      },
      {
        id: "l_g8_2",
        day: 3,
        dayLabel: "📅 DAY 3 — Monday, 10:00 AM",
        title: "The Mandatory Exam Formula Booklet Fee",
        subtitle: "Delayed Consequence & Buffer Test",
        icon: "📚",
        xpRewardBase: 45,
        coinRewardBase: 60,
        conceptUnlocked: "Opportunity Cost & Buffer Safety",
        proTip: "Without a small savings buffer, even routine school fees create panic and require borrowing.",
        introText: "Your Math tuition teacher announces a mandatory ₹400 fee for the annual exam formula booklet and test series due by tomorrow.",
        sceneGraphic: "📚 📐 ✏️",
        choices: [
          {
            id: "c_g8_2_pay",
            label: "Pay ₹400 from your UPI savings account",
            cost: 400,
            xp: 50,
            narrative: "You paid the ₹400 fee smoothly. Having a savings buffer from earlier decisions prevented any panic or need to ask for advance money!",
            vitals: { savings: -400, happiness: +5, stress: -10, creditScore: 0, knowledgeIQ: +18 },
            whatIf: "If you didn't have enough savings: You would have had to ask parents for an allowance deduction, leaving you with zero pocket money next month!"
          },
          {
            id: "c_g8_2_borrow",
            label: "Ask parents for an advance deduction from next month's allowance",
            cost: 0,
            xp: 30,
            narrative: "Your parents covered the fee, but deducted ₹400 from next month's allowance. You will have almost ₹0 allowance next month.",
            vitals: { savings: 0, happiness: -10, stress: +18, creditScore: 0, knowledgeIQ: +8 },
            whatIf: "If you had maintained a ₹500 savings buffer: You wouldn't owe your parents anything!"
          }
        ],
        explanation: "Opportunity cost means spending money today sacrifices future freedom. Earlier spending decisions directly dictate how easily you handle unexpected obligations."
      }
    ]
  },
  {
    id: "stage_9",
    title: "Grade 9",
    fullTitle: "Grade 9 — UPI Safety & Cyber Scams",
    subtitle: "14–15 • Digital Banking",
    desc: "You start making daily payments with UPI apps like PhonePe & GPay. Learn to spot QR code refund scams and protect your PIN.",
    rewardText: "+₹3,500",
    icon: "🔒",
    concepts: ["UPI PIN Security", "Cyber Fraud Prevention", "QR Code Rules"],
    lessons: [
      {
        id: "l_g9_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Tuesday, 3:15 PM",
        title: "The Fake Cashback QR Code SMS",
        subtitle: "Cyber Fraud & PIN Security",
        icon: "📲",
        xpRewardBase: 50,
        coinRewardBase: 70,
        conceptUnlocked: "UPI PIN Security Rule",
        proTip: "Golden Rule of UPI: You only enter your PIN to SEND money, NEVER to receive money!",
        introText: "You receive an SMS: 'Congratulations! You won ₹1,000 cashback from your last GPay transaction. Scan this QR code and enter your PIN to claim credit instantly.'",
        sceneGraphic: "📲 💸 🚨",
        choices: [
          {
            id: "c_g9_1_scan",
            label: "Scan the QR code & enter your 6-digit UPI PIN",
            cost: 1000,
            xp: 15,
            narrative: "Oh no! Entering your UPI PIN debited ₹1,000 from your savings account immediately! Scammers tricked you into approving a payment payload.",
            vitals: { savings: -1000, happiness: -22, stress: +32, creditScore: 0, knowledgeIQ: +5 },
            whatIf: "If you had ignored the SMS: Your ₹1,000 savings would be 100% safe in your bank account right now!"
          },
          {
            id: "c_g9_1_report",
            label: "Ignore the SMS & report the phone number as spam",
            cost: 0,
            xp: 65,
            narrative: "Superb cyber awareness! You remembered that receiving money NEVER requires entering your UPI PIN. Your savings stay completely safe!",
            vitals: { savings: 0, happiness: +12, stress: -5, creditScore: 0, knowledgeIQ: +30 },
            whatIf: "If you had fallen for the scam: You would have lost ₹1,000 instantly to cybercriminals!"
          }
        ],
        explanation: "Scammers exploit excitement with fake cashback links. Remember: You NEVER enter your UPI PIN to receive money!"
      }
    ]
  },
  {
    id: "stage_10",
    title: "Grade 10",
    fullTitle: "Grade 10 — Monthly Allowance & Impulse Control",
    subtitle: "15–16 • Board Exam Year",
    desc: "Manage a ₹2,000 monthly budget. Practice the 48-hour rule when faced with peer pressure for branded items.",
    rewardText: "+₹5,000",
    icon: "📱",
    concepts: ["48-Hour Impulse Rule", "Peer Pressure Control", "Budget Allocation"],
    lessons: [
      {
        id: "l_g10_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Saturday, 2:00 PM",
        title: "The Branded Sneakers Trend",
        subtitle: "Peer Pressure & 48-Hour Rule",
        icon: "👟",
        xpRewardBase: 55,
        coinRewardBase: 80,
        conceptUnlocked: "48-Hour Impulse Control Rule",
        proTip: "Apply the 48-Hour Rule: Wait 2 full days before buying non-essential expensive items. 80% of impulse urges fade away!",
        introText: "Your classmates are flexing limited edition ₹3,500 branded sneakers. You currently have ₹4,500 in your UPI bank account saved for your monthly expenses.",
        sceneGraphic: "👟 🛍️ 💬",
        choices: [
          {
            id: "c_g10_1_buy",
            label: "Buy the sneakers immediately on impulse — ₹3,500",
            cost: 3500,
            xp: 25,
            narrative: "The sneakers look stylish! But now you have only ₹1,000 left for food, recharge, and travel for the entire month.",
            vitals: { savings: -3500, happiness: +14, stress: +28, creditScore: 0, knowledgeIQ: +6 },
            whatIf: "If you had waited 48 hours: You would have saved ₹2,300 for your upcoming college emergency fund!"
          },
          {
            id: "c_g10_1_wait",
            label: "Wait 48 hours and buy high-quality standard shoes — ₹1,200",
            cost: 1200,
            xp: 70,
            narrative: "After waiting 2 days, the impulse hype cooled down. You bought durable, comfortable shoes for ₹1,200, saving ₹2,300 for your future goals!",
            vitals: { savings: -1200, happiness: +10, stress: -5, creditScore: 0, knowledgeIQ: +25 },
            whatIf: "If you had impulse-bought the ₹3,500 sneakers: You would be stressed about monthly travel & food expenses right now!"
          }
        ],
        explanation: "Peer pressure makes wants feel like urgent needs. Practicing impulse control preserves your capital for real life milestones."
      }
    ]
  },
  {
    id: "stage_11",
    title: "Grade 11",
    fullTitle: "Grade 11 — Coaching Fees & Opportunity Cost",
    subtitle: "16–17 • Entrance Exam Prep",
    desc: "Balancing tuition fees, entrance exam guidebooks, and emergency safety buffers.",
    rewardText: "+₹8,200",
    icon: "🎓",
    concepts: ["Emergency Reserves", "Opportunity Cost Math", "Goal Prioritization"],
    lessons: [
      {
        id: "l_g11_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Wednesday, 5:00 PM",
        title: "Building Your First Emergency Safety Cushion",
        subtitle: "Financial Safety Cushion 101",
        icon: "🛡️",
        xpRewardBase: 60,
        coinRewardBase: 90,
        conceptUnlocked: "Emergency Buffer Concept",
        proTip: "An emergency buffer protects you from taking high-interest loans when unexpected life crises strike.",
        introText: "With entrance exams approaching, your parents suggest setting aside ₹2,000 as a dedicated Emergency Safety Cushion in a separate bank account.",
        sceneGraphic: "🛡️ 🏦 💡",
        choices: [
          {
            id: "c_g11_1_lock",
            label: "Lock ₹2,000 into a liquid bank deposit as Emergency Cushion",
            cost: 2000,
            xp: 75,
            narrative: "Smart move! Having ₹2,000 reserved ensures sudden medical, laptop repair, or exam fee crises won't disrupt your studies.",
            vitals: { savings: +2000, happiness: +12, stress: -18, creditScore: 0, knowledgeIQ: +28 },
            whatIf: "Without an emergency buffer: Unexpected laptop repairs or medical bills will force you into high-interest debt!"
          }
        ],
        explanation: "Emergency funds act as an emotional and financial shield during unpredictable life events."
      }
    ]
  },
  {
    id: "stage_college",
    title: "College",
    fullTitle: "College — Hostel Budgeting & Student Credit Cards",
    subtitle: "18–21 • Campus Independence",
    desc: "Manage hostel room rent, mess food bills, and evaluate pre-approved student credit card offers.",
    rewardText: "+₹22,000",
    icon: "🏠",
    concepts: ["Credit Utilization", "CIBIL Score Mechanics", "Hostel Budgeting"],
    lessons: [
      {
        id: "l_col_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Monday, 11:00 AM",
        title: "The Campus Student Credit Card Offer",
        subtitle: "CIBIL Score & Credit Trap",
        icon: "💳",
        xpRewardBase: 70,
        coinRewardBase: 110,
        conceptUnlocked: "Credit Utilization & CIBIL Score",
        proTip: "Always pay 100% of your credit card statement balance in full before the due date. Never pay just the 'Minimum Amount Due'!",
        introText: "A bank kiosk on campus offers you a student credit card with a ₹25,000 credit limit and a 36% annual interest rate.",
        sceneGraphic: "💳 🏦 📈",
        choices: [
          {
            id: "c_col_1_max",
            label: "Max out the ₹25,000 credit limit buying a gaming smartphone",
            cost: 25000,
            xp: 25,
            narrative: "You got the phone, but high EMI interest added ₹1,200 extra per month. Missing a payment caused your CIBIL score to drop by 45 points!",
            vitals: { savings: -1500, happiness: +8, stress: +38, creditScore: -45, knowledgeIQ: +10 },
            whatIf: "If you used the card only for small recurring bills: Your CIBIL score would increase to 780+, saving lakhs on future car/home loans!"
          },
          {
            id: "c_col_1_smart",
            label: "Use card ONLY for ₹299 monthly OTT subscription & pay 100% in full via UPI",
            cost: 299,
            xp: 85,
            narrative: "Brilliant credit strategy! By utilizing less than 10% of your credit limit and paying on time every month, your CIBIL score shot up to 780!",
            vitals: { savings: -299, happiness: +6, stress: -12, creditScore: +35, knowledgeIQ: +35 },
            whatIf: "If you had maxed out the credit limit: You would be trapped paying 36% annual interest to the bank!"
          }
        ],
        explanation: "A credit card is not free cash—it's a short-term loan. Building a 750+ CIBIL score early unlocks low-interest adult loans."
      }
    ]
  },
  {
    id: "stage_intern",
    title: "Internship",
    fullTitle: "Internship — First Stipend & 50/30/20 Rule",
    subtitle: "21–22 • Corporate Exposure",
    desc: "Earn your first ₹25,000 monthly stipend. Learn the 50/30/20 rule to split needs, wants, and investments.",
    rewardText: "+₹45,000",
    icon: "💼",
    concepts: ["50/30/20 Rule", "SIP Mutual Funds", "Stipend Allocation"],
    lessons: [
      {
        id: "l_int_1",
        day: 1,
        dayLabel: "📅 DAY 1 — 1st of the Month",
        title: "The First Stipend Split",
        subtitle: "50/30/20 Budgeting Rule",
        icon: "💵",
        xpRewardBase: 80,
        coinRewardBase: 130,
        conceptUnlocked: "50/30/20 Budget Allocation",
        proTip: "50% Needs (Rent, Food), 30% Wants (Fun, Travel), and 20% directly into SIP Mutual Funds!",
        introText: "Your first monthly stipend of ₹25,000 landed in your bank account! How will you allocate this income?",
        sceneGraphic: "💵 📊 📈",
        choices: [
          {
            id: "c_int_1_rule",
            label: "Follow 50/30/20: ₹12.5k Needs, ₹7.5k Wants, ₹5k SIP Mutual Fund",
            cost: 25000,
            xp: 90,
            narrative: "Fantastic financial blueprint! You enjoyed life while starting your long-term compounding journey.",
            vitals: { savings: +5000, happiness: +16, stress: -10, creditScore: +10, knowledgeIQ: +35 },
            whatIf: "If you spent 100% of your stipend: You would lose out on compounding returns that turn ₹5,000/month into lakhs!"
          }
        ],
        explanation: "Automating 20% savings first (Pay Yourself First) builds financial freedom automatically over time."
      }
    ]
  },
  {
    id: "stage_job",
    title: "First Job",
    fullTitle: "First Job & SIP Compounding — Wealth Independence",
    subtitle: "23+ • Long-Term Freedom",
    desc: "Full-time salary of ₹60,000/month. Master equity index fund SIPs, tax planning, and financial freedom.",
    rewardText: "+₹1,20,000",
    icon: "📈",
    concepts: ["Power of Compounding", "Equity Index SIP", "FIRE Freedom"],
    lessons: [
      {
        id: "l_job_1",
        day: 1,
        dayLabel: "📅 DAY 1 — Career Milestone",
        title: "SIP Compounding & Equity Funds",
        subtitle: "Power of Compounding",
        icon: "🚀",
        xpRewardBase: 100,
        coinRewardBase: 200,
        conceptUnlocked: "Power of Compounding",
        proTip: "Investing ₹5,000/month at 12% annual return turns into over ₹50 Lakhs in 20 years!",
        introText: "You start your full-time job with a ₹60,000 monthly salary. Time to put compounding to work 24/7!",
        sceneGraphic: "🚀 💰 👑",
        choices: [
          {
            id: "c_job_1_sip",
            label: "Start an automated ₹10,000 monthly Nifty 50 Index Fund SIP",
            cost: 10000,
            xp: 100,
            narrative: "You have set your financial growth on autopilot! Compounding is working for you 24/7.",
            vitals: { savings: +10000, happiness: +25, stress: -20, creditScore: +20, knowledgeIQ: +40 },
            whatIf: "If you delayed investing by 5 years: You would lose over ₹18 Lakhs in potential compounding wealth!"
          }
        ],
        explanation: "Consistency and time are the two superpowers of long-term wealth creation!"
      }
    ]
  }
];

// ==================== DYNAMIC BOSS EVENTS POOL ====================
const EMERGENCY_EVENT_POOL = [
  {
    id: "emg_laptop",
    title: "🚨 BOSS EVENT: Laptop Screen Shattered!",
    desc: "You dropped your laptop while rushing to your coaching class. The display is broken. Repair cost: ₹8,000. Your current UPI savings: ₹6,500.",
    sceneGraphic: "💻 💥 🚨",
    options: [
      {
        id: "opt_fund",
        title: "Use ₹6,500 savings + ask parents for ₹1,500 balance",
        desc: "Uses your saved buffer cleanly. Zero high-interest loan created.",
        vitals: { savings: -6500, stress: -5, creditScore: 0 }
      },
      {
        id: "opt_emi",
        title: "Take high-interest 12-month credit EMI at 24% annual rate",
        desc: "Total repayment becomes ₹9,920 (₹1,920 extra paid in interest!).",
        vitals: { savings: 0, stress: +25, creditScore: -20 }
      }
    ]
  },
  {
    id: "emg_scam",
    title: "🚨 BOSS EVENT: Fake UPI Refund Scam SMS!",
    desc: "A scammer posing as a courier executive sent you a QR code claiming: 'Scan to receive ₹1,500 cashback refund for your parcel delay!'.",
    sceneGraphic: "📱 🚨 🛡️",
    options: [
      {
        id: "opt_report",
        title: "Refuse to scan QR code & report number on CyberCrime portal",
        desc: "Remember: You NEVER enter your UPI PIN to receive money!",
        vitals: { savings: 0, stress: -2, creditScore: +5 }
      },
      {
        id: "opt_panic",
        title: "Scan the QR code and enter your 6-digit UPI PIN",
        desc: "Scammed! ₹1,500 gets debited immediately from your bank account!",
        vitals: { savings: -1500, stress: +35, creditScore: -15 }
      }
    ]
  }
];

// ==================== INITIALIZATION ====================
window.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Load saved state or check onboarding
  const savedState = localStorage.getItem('finquest_state_v3');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      gameState.player = { ...gameState.player, ...parsed.player };
      gameState.player.completedStageIndices = new Set(parsed.player.completedStageIndices || [0]);
      gameState.player.completedLessonIds = new Set(parsed.player.completedLessonIds || []);
      gameState.player.unlockedSkills = new Set(parsed.player.unlockedSkills || ['budgeting_basics', 'needs_wants']);
      
      switchView('timeline');
      updateVitalsUI();
      renderStageNavList();
      renderLifeTimelineMap();
    } catch (e) {
      console.error("Failed to parse saved state", e);
      switchView('onboarding');
    }
  } else {
    switchView('onboarding');
  }

  console.log("FinQuest Game Loop Initialized Successfully.");
});

// Save game state
function saveGameState() {
  const serializable = {
    player: {
      ...gameState.player,
      completedStageIndices: Array.from(gameState.player.completedStageIndices),
      completedLessonIds: Array.from(gameState.player.completedLessonIds),
      unlockedSkills: Array.from(gameState.player.unlockedSkills)
    }
  };
  localStorage.setItem('finquest_state_v3', JSON.stringify(serializable));
}

// ==================== ONBOARDING HANDLERS ====================
function submitOnboardingForm(e) {
  if (e) e.preventDefault();
  
  const nameInput = document.getElementById('onboard-name').value.trim() || 'Aarav';
  const stageVal = parseInt(document.getElementById('onboard-stage').value) || 0;
  const goalVal = document.getElementById('onboard-goal').value || 'savings';

  // Reset player state from scratch
  gameState.player.name = nameInput;
  gameState.player.stageIndex = stageVal;
  gameState.player.financialGoal = goalVal;
  gameState.player.streak = 12;
  gameState.player.coins = 2840;
  gameState.player.xp = 680;
  gameState.player.energy = 5;
  gameState.player.savings = 4500;
  gameState.player.happiness = 88;
  gameState.player.stress = 18;
  gameState.player.creditScore = 750;
  gameState.player.knowledgeIQ = 72;
  gameState.player.discipline = 82;
  gameState.player.financialMemory = [];
  gameState.player.completedLessonIds = new Set();
  
  const unlocked = new Set();
  for (let i = 0; i <= stageVal; i++) {
    unlocked.add(i);
  }
  gameState.player.completedStageIndices = unlocked;

  document.getElementById('player-profile-subtitle').innerText = `${nameInput} • ${LIFE_STAGES[stageVal].title}`;

  saveGameState();
  updateVitalsUI();
  renderStageNavList();
  switchView('timeline');
  renderLifeTimelineMap();
}

function restartOnboarding() {
  switchView('onboarding');
}

// ==================== VIEW SWITCHER ====================
function switchView(viewName) {
  const views = ['onboarding', 'timeline', 'lesson', 'emergency', 'minigames', 'skilltree'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) {
      if (v === viewName) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  ['timeline', 'minigames', 'skilltree'].forEach(tab => {
    const btn = document.getElementById(`tab-${tab}`);
    if (btn) {
      if (tab === viewName) {
        btn.className = "px-4 py-2 rounded-xl text-xs font-black transition-all bg-white text-forest shadow-sm flex items-center gap-2";
      } else {
        btn.className = "px-4 py-2 rounded-xl text-xs font-black transition-all text-forest/70 hover:text-forest flex items-center gap-2";
      }
    }
  });

  if (viewName === 'timeline') {
    renderLifeTimelineMap();
  } else if (viewName === 'skilltree') {
    renderSkillTreeGraph();
  }
}



// ==================== PROGRESSIVE VITALS & HUD RENDERER ====================
function updateVitalsUI() {
  const p = gameState.player;
  
  document.getElementById('stat-streak').innerText = p.streak;
  document.getElementById('stat-coins').innerText = p.coins.toLocaleString('en-IN');
  document.getElementById('stat-xp').innerText = p.xp.toLocaleString('en-IN');

  document.getElementById('metric-savings').innerText = `₹${p.savings.toLocaleString('en-IN')}`;
  document.getElementById('bar-savings').style.width = `${Math.min(100, Math.max(5, (p.savings / 10000) * 100))}%`;

  document.getElementById('metric-happiness').innerText = `${p.happiness}%`;
  document.getElementById('bar-happiness').style.width = `${p.happiness}%`;

  document.getElementById('metric-iq').innerText = p.knowledgeIQ;
  document.getElementById('bar-iq').style.width = `${p.knowledgeIQ}%`;

  // Progressive metric unlocking based on stageIndex
  const progContainer = document.getElementById('progressive-vitals-container');
  if (progContainer) {
    progContainer.innerHTML = '';
    
    // Stage 3+ (Grade 11): Emergency Cushion
    if (p.stageIndex >= 3) {
      const emgDiv = document.createElement('div');
      emgDiv.className = "bg-white/5 rounded-xl p-2 border border-white/5";
      emgDiv.innerHTML = `
        <div class="flex justify-between text-[10px] text-mint font-bold mb-1">
          <span>🛡️ Emergency Cushion</span>
          <span class="text-lime font-black">₹${(p.savings * 0.4).toFixed(0)}</span>
        </div>
        <div class="h-1.5 bg-black/40 rounded-full overflow-hidden">
          <div class="h-full bg-lime rounded-full" style="width: 60%;"></div>
        </div>
      `;
      progContainer.appendChild(emgDiv);
    }

    // Stage 5+ (College): SIP Investments
    if (p.stageIndex >= 5) {
      const sipDiv = document.createElement('div');
      sipDiv.className = "bg-white/5 rounded-xl p-2 border border-white/5";
      sipDiv.innerHTML = `
        <div class="flex justify-between text-[10px] text-mint font-bold mb-1">
          <span>📈 SIP Mutual Funds</span>
          <span class="text-yellow-300 font-black">₹12,500</span>
        </div>
        <div class="h-1.5 bg-black/40 rounded-full overflow-hidden">
          <div class="h-full bg-yellow-400 rounded-full" style="width: 75%;"></div>
        </div>
      `;
      progContainer.appendChild(sipDiv);
    }

    // Stage 7+ (First Job): CIBIL Score
    if (p.stageIndex >= 7) {
      const cibilDiv = document.createElement('div');
      cibilDiv.className = "bg-white/5 rounded-xl p-2 border border-white/5";
      cibilDiv.innerHTML = `
        <div class="flex justify-between text-[10px] text-blue-300 font-bold mb-1">
          <span>💳 CIBIL Score</span>
          <span class="text-blue-300 font-black">${p.creditScore}</span>
        </div>
        <div class="h-1.5 bg-black/40 rounded-full overflow-hidden">
          <div class="h-full bg-blue-400 rounded-full" style="width: ${((p.creditScore - 300)/600)*100}%;"></div>
        </div>
      `;
      progContainer.appendChild(cibilDiv);
    } else {
      // Show locked info indicator in early stages
      const lockedDiv = document.createElement('div');
      lockedDiv.className = "bg-white/5 rounded-xl p-2 border border-white/5 text-[10px] text-white/50 font-bold text-center";
      lockedDiv.innerHTML = `🔒 Emergency Reserve & CIBIL Score unlock in Grade 11 & College`;
      progContainer.appendChild(lockedDiv);
    }
  }

  // Energy bolts
  const energyContainer = document.getElementById('energy-bolts');
  if (energyContainer) {
    energyContainer.innerHTML = '';
    for (let i = 0; i < p.maxEnergy; i++) {
      const active = i < p.energy;
      const bolt = document.createElement('div');
      bolt.className = `h-2.5 flex-1 rounded-full transition-all ${active ? 'bg-lime shadow-glow-lime' : 'bg-white/10'}`;
      energyContainer.appendChild(bolt);
    }
    document.getElementById('energy-counter').innerText = `${p.energy} / ${p.maxEnergy}`;
  }
}

function renderStageNavList() {
  const container = document.getElementById('stage-nav-list');
  if (!container) return;
  container.innerHTML = '';

  LIFE_STAGES.forEach((stage, idx) => {
    const isCurrent = idx === gameState.player.stageIndex;
    const isUnlocked = idx === 0 || gameState.player.completedStageIndices.has(idx) || gameState.player.completedStageIndices.has(idx - 1);

    const btn = document.createElement('button');
    btn.onclick = () => {
      if (isUnlocked) {
        clickMapStageNode(idx);
      } else {
        showLockedToast(`Complete ${LIFE_STAGES[idx - 1].title} first to unlock!`);
      }
    };

    btn.className = `w-full text-left p-2 rounded-xl transition-all border flex items-center gap-2 ${
      isCurrent
        ? 'bg-gradient-to-r from-sage to-forest text-white border-lime shadow-game-sm'
        : !isUnlocked
        ? 'opacity-50 border-white/5 bg-white/5 cursor-not-allowed'
        : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
    }`;

    btn.innerHTML = `
      <span class="text-base">${stage.icon}</span>
      <div class="flex-1 min-w-0">
        <span class="text-xs font-black block truncate">${stage.title}</span>
        <span class="text-[9px] text-mint/80 font-bold block truncate">${stage.subtitle.split('•')[0]}</span>
      </div>
      ${!isUnlocked ? '<i data-lucide="lock" class="w-3.5 h-3.5 text-white/40"></i>' : '<i data-lucide="chevron-right" class="w-4 h-4 text-lime"></i>'}
    `;
    container.appendChild(btn);
  });

  if (window.lucide) window.lucide.createIcons();
}

// ==================== WINDING LIFE TIMELINE MAP RENDERER ====================
function renderLifeTimelineMap() {
  const container = document.getElementById('life-map-container');
  if (!container) return;

  container.innerHTML = '';

  const totalStages = LIFE_STAGES.length;
  const nodeYSpacing = 130;
  const containerHeight = Math.max(1250, totalStages * nodeYSpacing + 160);
  container.style.minHeight = `${containerHeight}px`;

  const xPercentages = [65, 35, 65, 30, 70, 32, 68, 35, 50];

  const points = [];
  LIFE_STAGES.forEach((stage, idx) => {
    const xPct = xPercentages[idx % xPercentages.length];
    const yPx = 80 + idx * nodeYSpacing;
    points.push({ xPct, yPx, stage, idx });
  });

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "map-svg-path");
  svg.setAttribute("viewBox", `0 0 1000 ${containerHeight}`);
  svg.setAttribute("preserveAspectRatio", "none");

  let pathD = "";
  points.forEach((pt, i) => {
    const px = (pt.xPct / 100) * 1000;
    const py = pt.yPx;

    if (i === 0) {
      pathD += `M ${px} ${py}`;
    } else {
      const prevPt = points[i - 1];
      const prevX = (prevPt.xPct / 100) * 1000;
      const prevY = prevPt.yPx;

      const controlY1 = prevY + (py - prevY) * 0.5;
      const controlY2 = prevY + (py - prevY) * 0.5;

      pathD += ` C ${prevX} ${controlY1}, ${px} ${controlY2}, ${px} ${py}`;
    }
  });

  const roadBase = document.createElementNS(svgNS, "path");
  roadBase.setAttribute("d", pathD);
  roadBase.setAttribute("fill", "none");
  roadBase.setAttribute("stroke", "#C6E772");
  roadBase.setAttribute("stroke-width", "36");
  roadBase.setAttribute("stroke-linecap", "round");

  const roadInner = document.createElementNS(svgNS, "path");
  roadInner.setAttribute("d", pathD);
  roadInner.setAttribute("fill", "none");
  roadInner.setAttribute("stroke", "#66D47E");
  roadInner.setAttribute("stroke-width", "24");
  roadInner.setAttribute("stroke-linecap", "round");

  const roadCenter = document.createElementNS(svgNS, "path");
  roadCenter.setAttribute("d", pathD);
  roadCenter.setAttribute("fill", "none");
  roadCenter.setAttribute("stroke", "#FFFFFF");
  roadCenter.setAttribute("stroke-width", "3");
  roadCenter.setAttribute("stroke-dasharray", "10 10");

  svg.appendChild(roadBase);
  svg.appendChild(roadInner);
  svg.appendChild(roadCenter);
  container.appendChild(svg);

  let completedCount = 0;

  points.forEach(({ xPct, yPx, stage, idx }) => {
    const isCompleted = gameState.player.completedStageIndices.has(idx);
    const isActive = idx === gameState.player.stageIndex;

    if (isCompleted) completedCount++;

    const nodeWrapper = document.createElement('div');
    nodeWrapper.className = 'map-node-wrapper';
    nodeWrapper.style.left = `${xPct}%`;
    nodeWrapper.style.top = `${yPx}px`;

    const isRightSide = xPct < 50;
    const infoClass = isRightSide ? 'map-node-info pos-right' : 'map-node-info pos-left';

    nodeWrapper.innerHTML = `
      <div onclick="clickMapStageNode(${idx})" class="map-node-btn ${isCompleted ? 'completed' : isActive ? 'active' : 'locked'}">
        <span class="text-2xl">${stage.icon}</span>
      </div>

      <div class="${infoClass}">
        <div class="bg-white/95 backdrop-blur-md border-2 border-forest/15 rounded-2xl px-3.5 py-2 shadow-game-card">
          <span class="text-xs font-black text-forest block">${stage.title}</span>
          <span class="text-[10px] text-sage font-bold block">${stage.subtitle.split('•')[0]}</span>
          <span class="text-[10px] font-black text-mint bg-forest px-2 py-0.5 rounded-full inline-block mt-1">${stage.rewardText}</span>
        </div>
      </div>
    `;

    container.appendChild(nodeWrapper);
  });

  document.getElementById('map-header-streak').innerText = gameState.player.streak;
  document.getElementById('map-header-coins').innerText = gameState.player.coins.toLocaleString('en-IN');
  document.getElementById('map-header-stages-text').innerText = `${completedCount}/${totalStages} stages`;
  document.getElementById('map-header-progress-bar').style.width = `${Math.min(100, Math.round((completedCount / totalStages) * 100))}%`;
}

function clickMapStageNode(stageIdx) {
  const isUnlocked = stageIdx === 0 || gameState.player.completedStageIndices.has(stageIdx) || gameState.player.completedStageIndices.has(stageIdx - 1);

  if (!isUnlocked) {
    showLockedToast(`Complete ${LIFE_STAGES[stageIdx - 1].title} first to unlock!`);
    return;
  }

  gameState.player.stageIndex = stageIdx;
  saveGameState();
  renderStageNavList();
  renderLifeTimelineMap();

  const stage = LIFE_STAGES[stageIdx];
  if (stage && stage.lessons && stage.lessons.length > 0) {
    launchLesson(stage.lessons[0].id);
  }
}

function showLockedToast(msg) {
  const toast = document.getElementById('locked-toast');
  const msgEl = document.getElementById('locked-toast-msg');
  if (!toast || !msgEl) return;

  msgEl.innerText = msg;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('hidden');
  }, 2500);
}

// ==================== PACED LESSON & SCENARIO CONTROLLER ====================
function launchLesson(lessonId) {
  if (gameState.player.energy <= 0) {
    alert("⚡ Today's energy complete 🌙 You can explore Mini-Games, Skill Tree, or Ask FinFox to prepare for tomorrow!");
    return;
  }

  let foundLesson = null;
  LIFE_STAGES.forEach(s => {
    const l = s.lessons.find(x => x.id === lessonId);
    if (l) foundLesson = l;
  });

  if (!foundLesson) return;

  gameState.player.energy = Math.max(0, gameState.player.energy - 1);
  updateVitalsUI();

  gameState.player.currentLesson = foundLesson;
  gameState.player.currentStepIndex = 0;
  gameState.player.selectedChoice = null;

  document.getElementById('lesson-title').innerText = foundLesson.title;
  document.getElementById('lesson-subtitle').innerText = foundLesson.subtitle;
  document.getElementById('lesson-header-icon').innerText = foundLesson.icon;

  renderLessonStepperDots();
  showLessonStep(0);

  switchView('lesson');
}

function renderLessonStepperDots() {
  const container = document.getElementById('lesson-stepper-dots');
  if (!container) return;
  container.innerHTML = '';

  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('div');
    const isActive = i === gameState.player.currentStepIndex;
    const isPast = i < gameState.player.currentStepIndex;

    dot.className = `h-2.5 rounded-full transition-all ${
      isActive ? 'w-8 bg-lime shadow-glow-lime' : isPast ? 'w-2.5 bg-mint' : 'w-2.5 bg-white/20'
    }`;
    container.appendChild(dot);
  }
}

function showLessonStep(stepIdx) {
  gameState.player.currentStepIndex = stepIdx;
  renderLessonStepperDots();

  for (let i = 0; i < 4; i++) {
    const panel = document.getElementById(`step-panel-${i}`);
    if (panel) panel.classList.add('hidden');
  }

  const activePanel = document.getElementById(`step-panel-${stepIdx}`);
  if (activePanel) activePanel.classList.remove('hidden');

  const lesson = gameState.player.currentLesson;

  if (stepIdx === 0) {
    document.getElementById('lesson-day-badge').innerText = lesson.dayLabel || "📅 DAY 1";
    document.getElementById('step-intro-heading').innerText = lesson.title;
    
    // Check financial memory for delayed consequence narrative insert
    let memoryNotice = "";
    if (gameState.player.financialMemory.length > 0) {
      const pastChoice = gameState.player.financialMemory[gameState.player.financialMemory.length - 1];
      memoryNotice = `\n\n💡 Financial Memory: Earlier you chose "${pastChoice.label}". This choice impacts your remaining UPI balance today!`;
    }
    
    document.getElementById('step-intro-body').innerText = lesson.introText + memoryNotice;
    document.getElementById('scene-visual-graphic').innerHTML = `<span class="animate-bob text-4xl">${lesson.sceneGraphic || '🧋 🫓 👥'}</span>`;
    document.getElementById('fox-dialogue-text').innerText = `"Namaste! Analyze this situation carefully. Think about trade-offs before acting!"`;
  } else if (stepIdx === 1) {
    document.getElementById('fox-dialogue-text').innerText = `"Every choice has realistic life trade-offs. Pick what fits your strategy!"`;
    const choicesContainer = document.getElementById('choice-cards-container');
    choicesContainer.innerHTML = '';

    lesson.choices.forEach((choice) => {
      const card = document.createElement('div');
      card.className = "bg-white border-2 border-mint/40 hover:border-lime rounded-2xl p-4 shadow-game-card choice-card-item cursor-pointer transition-all flex items-center justify-between";
      card.onclick = () => selectChoice(choice);

      card.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-lime/20 flex items-center justify-center text-xl shrink-0">
            ${choice.label.includes('cafe') ? '🍔' : choice.label.includes('samosa') ? '🥤' : choice.label.includes('Save') ? '🏦' : '💳'}
          </div>
          <div>
            <h4 class="font-display font-extrabold text-sm text-forest">${choice.label}</h4>
            <span class="text-[11px] text-sage font-bold">Cash Impact: ${choice.cost > 0 ? `-₹${choice.cost}` : '₹0 (Saved)'}</span>
          </div>
        </div>
        <button class="px-4 py-2 rounded-xl text-xs font-black bg-forest text-lime shadow-game-sm hover:scale-105">
          Select →
        </button>
      `;
      choicesContainer.appendChild(card);
    });
  } else if (stepIdx === 2) {
    const choice = gameState.player.selectedChoice;
    document.getElementById('consequence-narrative').innerText = choice.narrative;
    document.getElementById('fox-dialogue-text').innerText = `"Here is how your decision shifted your life vitals!"`;

    const vitalsGrid = document.getElementById('consequence-vitals-grid');
    vitalsGrid.innerHTML = '';

    Object.entries(choice.vitals).forEach(([key, val]) => {
      if (val === 0) return;
      const isPos = val > 0;
      const item = document.createElement('div');
      item.className = `p-2.5 rounded-xl border text-center ${isPos ? 'bg-mint/10 border-mint text-forest' : 'bg-red-50 border-red-200 text-red-700'}`;
      
      let label = key;
      if (key === 'savings') label = 'UPI Bank';
      if (key === 'happiness') label = 'Joy';
      if (key === 'stress') label = 'Stress';
      if (key === 'creditScore') label = 'CIBIL';
      if (key === 'knowledgeIQ') label = 'FinIQ';

      item.innerHTML = `
        <span class="text-[9px] font-bold block uppercase opacity-80">${label}</span>
        <span class="text-sm font-black">${isPos ? '+' : ''}${val}${key === 'savings' ? '₹' : ''}</span>
      `;
      vitalsGrid.appendChild(item);
    });

    // Populate What-If description
    document.getElementById('whatif-description').innerText = choice.whatIf || "If you had picked an alternative choice, your savings and stress would be significantly different!";
  } else if (stepIdx === 3) {
    document.getElementById('concept-unlocked-badge').innerText = `Concept Mastered: ${lesson.conceptUnlocked}`;
    document.getElementById('concept-title').innerText = "What Did We Learn?";
    document.getElementById('concept-explanation-body').innerText = lesson.explanation;
    document.getElementById('concept-pro-tip').innerText = lesson.proTip;

    const choice = gameState.player.selectedChoice;
    document.getElementById('reward-earned-xp').innerText = `+${choice.xp} XP`;
    document.getElementById('reward-earned-coins').innerText = `+${lesson.coinRewardBase} Coins`;
    document.getElementById('reward-earned-badge').innerText = lesson.conceptUnlocked.split(' ')[0] + " Master";

    document.getElementById('fox-dialogue-text').innerText = `"Shabaash! You completed this life scenario with great reasoning! 🏆"`;

    if (window.confetti) {
      window.confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    }
  }
}

function selectChoice(choice) {
  gameState.player.selectedChoice = choice;
  
  // Log choice to financial memory
  gameState.player.financialMemory.push({
    stageIndex: gameState.player.stageIndex,
    lessonId: gameState.player.currentLesson.id,
    choiceId: choice.id,
    label: choice.label,
    cost: choice.cost,
    timestamp: new Date().toISOString()
  });

  const v = choice.vitals;
  gameState.player.savings = Math.max(0, gameState.player.savings + (v.savings || 0));
  gameState.player.happiness = Math.min(100, Math.max(0, gameState.player.happiness + (v.happiness || 0)));
  gameState.player.stress = Math.min(100, Math.max(0, gameState.player.stress + (v.stress || 0)));
  gameState.player.creditScore = Math.min(900, Math.max(300, gameState.player.creditScore + (v.creditScore || 0)));
  gameState.player.knowledgeIQ = Math.min(100, Math.max(0, gameState.player.knowledgeIQ + (v.knowledgeIQ || 0)));
  
  gameState.player.xp += choice.xp;
  
  updateVitalsUI();
  nextLessonStep();
}

function toggleWhatIfDrawer() {
  const card = document.getElementById('whatif-timeline-card');
  if (card) {
    card.classList.toggle('hidden');
  }
}

function nextLessonStep() {
  if (gameState.player.currentStepIndex < 3) {
    showLessonStep(gameState.player.currentStepIndex + 1);
  }
}

function finishLessonAndReturn() {
  const lesson = gameState.player.currentLesson;
  if (lesson) {
    gameState.player.completedLessonIds.add(lesson.id);
    gameState.player.coins += lesson.coinRewardBase;
    gameState.player.completedStageIndices.add(gameState.player.stageIndex);
  }

  saveGameState();
  updateVitalsUI();
  renderStageNavList();

  // Trigger End-of-Stage Summary Modal
  showEndStageSummaryModal(gameState.player.stageIndex);
}

function exitLesson() {
  switchView('timeline');
}

// ==================== END-OF-STAGE SUMMARY MODAL ====================
function showEndStageSummaryModal(stageIdx) {
  const stage = LIFE_STAGES[stageIdx];
  const modal = document.getElementById('end-stage-modal');
  if (!modal || !stage) {
    switchView('timeline');
    return;
  }

  document.getElementById('summary-stage-title').innerText = `${stage.title.toUpperCase()} COMPLETE`;
  
  // Calculate financial personality based on savings vs spending
  let personality = "BALANCED SPENDER ⚖️";
  if (gameState.player.savings > 4000) {
    personality = "CAUTIOUS SAVER 🛡️";
  } else if (gameState.player.savings < 2000) {
    personality = "SPENDTHRIFT RECOVERER 💸";
  }
  document.getElementById('summary-personality-badge').innerText = personality;

  document.getElementById('summary-stat-saved').innerText = `₹${gameState.player.savings.toLocaleString('en-IN')}`;
  document.getElementById('summary-stat-happiness').innerText = `${gameState.player.happiness}%`;
  document.getElementById('summary-stat-iq').innerText = gameState.player.knowledgeIQ;
  document.getElementById('summary-stat-discipline').innerText = `${gameState.player.discipline}%`;

  const conceptsList = document.getElementById('summary-concepts-list');
  conceptsList.innerHTML = '';
  (stage.concepts || ["Needs vs Wants", "Budgeting"]).forEach(c => {
    const item = document.createElement('div');
    item.className = "flex items-center gap-1.5 text-xs text-forest font-extrabold";
    item.innerHTML = `<span>✓</span> <span>${c}</span>`;
    conceptsList.appendChild(item);
  });

  document.getElementById('summary-strength-text').innerText = "Maintaining a UPI buffer for unexpected school fees!";
  document.getElementById('summary-improve-text').innerText = "Resisting impulse cafe visits on pocket money day.";

  modal.classList.remove('hidden');
}

function closeStageSummaryAndAdvance() {
  const modal = document.getElementById('end-stage-modal');
  if (modal) modal.classList.add('hidden');

  if (gameState.player.stageIndex < LIFE_STAGES.length - 1) {
    gameState.player.stageIndex++;
    gameState.player.completedStageIndices.add(gameState.player.stageIndex);
  }

  saveGameState();
  updateVitalsUI();
  renderStageNavList();
  switchView('timeline');
}

// ==================== SKILL TREE GRAPH RENDERER ====================
function renderSkillTreeGraph() {
  const container = document.getElementById('skill-tree-nodes');
  if (!container) return;
  container.innerHTML = '';

  SKILL_TREE_DATA.forEach((skill) => {
    const isUnlocked = gameState.player.unlockedSkills.has(skill.id);
    const canUnlock = gameState.player.stageIndex >= skill.stageReq;

    const nodeCard = document.createElement('div');
    nodeCard.className = `w-full max-w-lg p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${
      isUnlocked
        ? 'bg-gradient-to-r from-forest to-sage text-white border-lime shadow-game-card'
        : canUnlock
        ? 'bg-white border-mint text-forest shadow-sm hover:border-lime cursor-pointer'
        : 'bg-gray-100 border-gray-300 text-gray-400 opacity-70 cursor-not-allowed'
    }`;

    nodeCard.onclick = () => {
      if (!isUnlocked && canUnlock) {
        gameState.player.unlockedSkills.add(skill.id);
        gameState.player.coins -= 50;
        saveGameState();
        renderSkillTreeGraph();
        alert(`🎉 Unlocked Skill: ${skill.title}! Perk active: ${skill.perk}`);
      }
    };

    nodeCard.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl ${isUnlocked ? 'bg-lime text-forest' : 'bg-forest/10 text-forest'} font-black flex items-center justify-center text-lg">
          ${isUnlocked ? '✓' : canUnlock ? '🔓' : '🔒'}
        </div>
        <div>
          <h4 class="font-display font-extrabold text-sm ${isUnlocked ? 'text-white' : 'text-forest'}">${skill.title}</h4>
          <p class="text-[11px] ${isUnlocked ? 'text-mint' : 'text-forest/70'} font-semibold">${skill.desc}</p>
          <span class="text-[10px] font-black text-lime block mt-0.5">Perk: ${skill.perk}</span>
        </div>
      </div>
      <span class="text-[10px] font-extrabold ${isUnlocked ? 'bg-lime text-forest' : 'bg-forest text-lime'} px-3 py-1 rounded-full">
        ${isUnlocked ? 'UNLOCKED' : canUnlock ? 'UNLOCK (50 🪙)' : `Unlocks ${LIFE_STAGES[skill.stageReq].title}`}
      </span>
    `;

    container.appendChild(nodeCard);
  });
}

// ==================== DYNAMIC BOSS EVENT CONTROLLER ====================
function triggerEmergencyAI() {
  const randomEvent = EMERGENCY_EVENT_POOL[Math.floor(Math.random() * EMERGENCY_EVENT_POOL.length)];
  
  document.getElementById('emergency-event-title').innerText = randomEvent.title;
  document.getElementById('emergency-event-desc').innerText = randomEvent.desc;
  
  document.getElementById('emg-stat-cash').innerText = `₹${gameState.player.savings.toLocaleString('en-IN')}`;
  document.getElementById('emg-stat-fund').innerText = `₹${(gameState.player.savings * 0.4).toFixed(0)}`;
  document.getElementById('emg-stat-credit').innerText = gameState.player.creditScore;

  const grid = document.getElementById('emergency-options-grid');
  grid.innerHTML = '';

  randomEvent.options.forEach(opt => {
    const card = document.createElement('div');
    card.className = "bg-white border-2 border-red-200 hover:border-red-500 rounded-2xl p-4 shadow-sm cursor-pointer transition-all flex flex-col justify-between";
    card.onclick = () => selectEmergencyOption(opt);

    card.innerHTML = `
      <div>
        <h4 class="font-display font-extrabold text-sm text-forest mb-1">${opt.title}</h4>
        <p class="text-xs text-forest/70 font-semibold leading-relaxed">${opt.desc}</p>
      </div>
      <span class="text-xs font-black text-red-600 mt-3 block">Select Strategy →</span>
    `;
    grid.appendChild(card);
  });

  document.getElementById('emergency-ai-result').classList.add('hidden');
  switchView('emergency');
}

function selectEmergencyOption(opt) {
  const v = opt.vitals;
  gameState.player.savings = Math.max(0, gameState.player.savings + (v.savings || 0));
  gameState.player.stress = Math.min(100, Math.max(0, gameState.player.stress + (v.stress || 0)));
  gameState.player.creditScore = Math.min(900, Math.max(300, gameState.player.creditScore + (v.creditScore || 0)));
  updateVitalsUI();
  saveGameState();
}

function submitEmergencyAIJustification() {
  const reasoning = document.getElementById('emergency-user-reasoning').value.trim();
  if (!reasoning) {
    alert("Please enter a brief explanation of your decision reasoning for FinFox to grade!");
    return;
  }

  const resultCard = document.getElementById('emergency-ai-result');
  document.getElementById('emg-ai-score').innerText = "96 / 100";
  document.getElementById('emg-ai-feedback-text').innerText = `Excellent financial reasoning! "${reasoning.substring(0, 50)}..." shows strong emergency buffer awareness. You avoided high-interest debt traps!`;
  document.getElementById('emg-ai-xp-awarded').innerText = "+95 ⭐ XP";
  
  gameState.player.xp += 95;
  saveGameState();
  updateVitalsUI();

  resultCard.classList.remove('hidden');
}

function dismissEmergencyAndReturn() {
  switchView('timeline');
}

// ==================== FINFOX CONTEXTUAL FLOATING MODAL ====================
function openFinFoxModal() {
  const backdrop = document.getElementById('finfox-modal-backdrop');
  if (backdrop) backdrop.classList.add('active');
}

function closeFinFoxModal() {
  const backdrop = document.getElementById('finfox-modal-backdrop');
  if (backdrop) backdrop.classList.remove('active');
}

function toggleFinFoxModal() {
  const backdrop = document.getElementById('finfox-modal-backdrop');
  if (backdrop) backdrop.classList.toggle('active');
}

function sendAIChatMessage() {
  const input = document.getElementById('ai-chat-input');
  const msg = input.value.trim();
  if (!msg) return;

  appendUserChatMessage(msg);
  input.value = '';

  setTimeout(() => {
    const aiResponse = generateFinFoxAIResponse(msg);
    appendFinFoxChatMessage(aiResponse);
  }, 600);
}

function quickSendChat(promptText) {
  appendUserChatMessage(promptText);
  setTimeout(() => {
    const aiResponse = generateFinFoxAIResponse(promptText);
    appendFinFoxChatMessage(aiResponse);
  }, 600);
}

function appendUserChatMessage(text) {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;

  const div = document.createElement('div');
  div.className = "flex items-start justify-end gap-2.5";
  div.innerHTML = `
    <div class="bg-forest text-white rounded-2xl rounded-tr-xs p-3 text-xs shadow-sm max-w-[85%] font-semibold leading-relaxed">
      ${text}
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendFinFoxChatMessage(text) {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;

  const div = document.createElement('div');
  div.className = "flex items-start gap-2.5";
  div.innerHTML = `
    <div class="w-8 h-8 rounded-xl bg-forest flex items-center justify-center text-sm shrink-0 shadow-sm text-white">
      🦊
    </div>
    <div class="bg-white border border-mint/30 rounded-2xl rounded-tl-xs p-3 text-xs text-forest shadow-sm max-w-[85%] font-semibold leading-relaxed">
      <span class="text-[10px] font-black text-sage block mb-1">FinFox AI Coach 🦊✨</span>
      ${text}
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function generateFinFoxAIResponse(query) {
  const q = query.toLowerCase();
  const savings = gameState.player.savings;

  if (q.includes('opportunity cost')) {
    return `Opportunity cost is what you sacrifice when choosing one option over another! For example, spending ₹350 on Boba Tea means you give up ₹350 that could have been saved for your sports bicycle or emergency buffer.`;
  }
  if (q.includes('cibil')) {
    return `Your CIBIL score is your credit reputation (300 to 900). Paying credit card bills 100% in full before the due date keeps your score above 780, unlocking low-interest car & home loans in adulthood!`;
  }
  if (q.includes('emergency')) {
    return `An Emergency Fund is money set aside ONLY for unforeseen crises (like laptop repairs or medical bills). You currently have ₹${savings.toLocaleString('en-IN')} in your UPI bank account!`;
  }
  if (q.includes('sip') || q.includes('mutual fund')) {
    return `An SIP (Systematic Investment Plan) automatically invests a fixed amount (like ₹1,000/month) into index funds. Thanks to compounding, small monthly SIPs grow into lakhs over 15-20 years!`;
  }

  return `Great question, ${gameState.player.name}! Remember: every rupee you save in Grade 8 & 9 creates an emotional and financial safety net for your future college life!`;
}

function clearChatHistory() {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;
  container.innerHTML = `
    <div class="flex items-start gap-2.5">
      <div class="w-8 h-8 rounded-xl bg-forest flex items-center justify-center text-sm shrink-0 shadow-sm text-white">
        🦊
      </div>
      <div class="bg-white border border-mint/30 rounded-2xl rounded-tl-xs p-3 text-xs text-forest shadow-sm max-w-[88%] font-semibold leading-relaxed">
        <span class="text-[10px] font-black text-sage block mb-1">FinFox AI Coach 🦊✨</span>
        Namaste! Ask me anything about your pocket money budgeting, emergency funds, or CIBIL scores!
      </div>
    </div>
  `;
}

// ==================== DYNAMIC 10-QUESTION MINI-GAMES QUIZ ENGINE ====================

const MINI_GAME_DATA = {
  'needs-wants': {
    title: "🎯 MODULE 1: NEEDS VS WANTS SORTING",
    goal: "Teach students that needs/wants are contextual, and that opportunity cost matters.",
    badge: "Needs & Wants Master",
    questions: [
      {
        id: 1,
        question: "You have ₹1,000 left for the week. Your school requires a ₹300 calculator for an upcoming test. Your favourite creator's new merchandise costs ₹700.\n\nWhat should you prioritize?",
        options: [
          "A. Merchandise — it's limited edition",
          "B. Calculator — it's required for school",
          "C. Buy both using borrowed money",
          "D. Wait until the last day and decide"
        ],
        correct: 1,
        explanation: "A need is something necessary for an important responsibility. A want can still be valuable, but should come after essential expenses.",
        insight: "A budget isn't about saying NO to everything. It's about making sure essential responsibilities are covered before optional treats.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 2,
        question: "Your phone is working perfectly, but a new model has a better camera and is ₹45,000.\n\nIs the new phone a need?",
        options: [
          "A. Yes, because technology keeps improving",
          "B. Yes, if your friends have it",
          "C. No, if your current phone meets your needs",
          "D. Yes, because better technology is always worth buying"
        ],
        correct: 2,
        explanation: "A product doesn't become a need simply because a newer version exists.",
        insight: "Shiny new upgrades are wants. If your existing gear satisfies your functional need, save your hard-earned money for real goals.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 3,
        question: "You have ₹500. Your school bus pass costs ₹400. Your friends invite you for ₹100 worth of snacks.\n\nWhat is the best way to think about this?",
        options: [
          "A. Snacks are always a want",
          "B. Bus pass is a need, but ₹100 snacks may be affordable",
          "C. You should never spend money on wants",
          "D. Spend everything because ₹500 will come again"
        ],
        correct: 1,
        explanation: "Financially responsible spending doesn't mean eliminating wants. It means making sure wants fit within your available money.",
        insight: "Smart budgeting fits reasonable wants into what's left after securing your needs. Balance is key!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 4,
        question: "You need a laptop for college. Laptop A costs ₹45,000 and Laptop B costs ₹70,000. Laptop B has a better gaming GPU but both can handle your coursework.\n\nWhich statement is most accurate?",
        options: [
          "A. Laptop B is a need because college requires a laptop",
          "B. Laptop A is the need; the extra gaming performance is a want",
          "C. Laptop B is always the smarter purchase",
          "D. Laptop A is a want because laptops are expensive"
        ],
        correct: 1,
        explanation: "The same purchase can contain both a need and a want.",
        insight: "Separate the functional baseline (need) from premium upgrades (want). You can choose a want, but recognize it as one!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 5,
        question: "You planned to save ₹2,000 this month. Your friend convinces you to buy a ₹1,500 pair of shoes because they're \"70% off.\"\n\nWhat's the catch?",
        options: [
          "A. You saved 70%",
          "B. You only lose ₹450",
          "C. A discount doesn't make an unnecessary purchase free",
          "D. Discounts are always bad"
        ],
        correct: 2,
        explanation: "\"It's on sale\" isn't the same as \"I need it.\" Spending ₹1,500 is still spending ₹1,500.",
        insight: "You don't save money when you buy something on sale that you didn't need—you just spend 30% less on an unplanned expense!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 6,
        question: "Your ₹1,000 school bag is torn and cannot carry your books safely. A ₹2,500 branded bag looks much better.\n\nWhich is the best financial decision?",
        options: [
          "A. Buy the ₹2,500 bag because it lasts longer",
          "B. Buy the cheapest bag available",
          "C. Find a bag that solves the problem within your budget",
          "D. Don't buy anything"
        ],
        correct: 2,
        explanation: "Needs don't automatically justify the most expensive option.",
        insight: "Solve your functional need within your budget without inflating it into a luxury flex.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 7,
        question: "You have ₹800. You can either:\nA: Buy a ₹700 gaming accessory\nB: Spend ₹200 on a school project and save ₹600\n\nWhich concept is most relevant?",
        options: [
          "A. Inflation",
          "B. Opportunity cost",
          "C. Compound interest",
          "D. Credit score"
        ],
        correct: 1,
        explanation: "Choosing one option means giving up another. That sacrificed alternative is your opportunity cost.",
        insight: "Opportunity cost is the hidden price of every purchase—what you gave up to buy this today.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 8,
        question: "You already own five pairs of comfortable shoes. You see a new pair online and think, \"I deserve this after studying.\"\n\nWhat category is the purchase most likely?",
        options: [
          "A. Need",
          "B. Emergency",
          "C. Want",
          "D. Investment"
        ],
        correct: 2,
        explanation: "Emotional justification doesn't turn a want into a need.",
        insight: "Rewarding yourself is fine, but call it what it is: a treat (want), not a vital necessity.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 9,
        question: "Which statement is TRUE?",
        options: [
          "A. Wants are always irresponsible",
          "B. Needs have exactly the same meaning for everyone",
          "C. Something can be a need in one situation and a want in another",
          "D. Expensive things are usually needs"
        ],
        correct: 2,
        explanation: "Context matters. A ₹50 internet recharge may be a want for one person but essential for someone who needs internet for school.",
        insight: "Financial decisions are personal and contextual. Understand your own situation rather than copying others.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 10,
        tag: "TRICKY ⚡",
        question: "You have ₹2,000. You need ₹1,500 for your school trip next week. Your favourite restaurant offers a ₹1,500 meal for ₹750 today.\n\nWhat is the best decision?",
        options: [
          "A. Buy it because you're saving ₹750",
          "B. Buy it because food is a need",
          "C. Don't buy it because the ₹1,500 has already been committed",
          "D. Borrow ₹750 and buy it"
        ],
        correct: 2,
        explanation: "Money that is already needed for an upcoming obligation shouldn't be treated as freely available.",
        insight: "Committed funds are not surplus cash. Protect your obligations first to avoid panic later!",
        xp: 15,
        discipline: 10,
        coins: 25
      }
    ]
  },
  'spot-scam': {
    title: "🕵️ MODULE 2: SPOT THE UPI FRAUD SCAM",
    goal: "Teach students that UPI payments work differently from receiving money, and that urgency, fake support and QR codes can be dangerous.",
    badge: "Cyber Fraud Defender",
    questions: [
      {
        id: 1,
        question: "Someone says:\n\"I'll send you ₹2,000. Scan this QR code to receive it.\"\n\nWhat should you do?",
        options: [
          "A. Scan it immediately",
          "B. Scan it if they seem trustworthy",
          "C. Don't scan it; receiving money doesn't require paying through a QR code",
          "D. Send them your UPI PIN first"
        ],
        correct: 2,
        explanation: "A UPI PIN is used to authorize payments, not to receive money.",
        insight: "Golden Rule of UPI: You ONLY enter your PIN to SEND money, NEVER to receive money!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 2,
        question: "You receive a call:\n\"I'm from your bank. Your account will be blocked in 10 minutes unless you tell me your OTP.\"\n\nWhat should you do?",
        options: [
          "A. Give the OTP quickly",
          "B. Give only the last 3 digits",
          "C. Hang up and contact the bank through its official channel",
          "D. Ask the caller for their employee ID and then give it"
        ],
        correct: 2,
        explanation: "Never share OTPs, UPI PINs or passwords with callers.",
        insight: "Urgency is a trick used by fraudsters to stop you from thinking clearly. No legitimate bank asks for your OTP over phone calls.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 3,
        question: "A QR code says:\n\"Scan to receive your ₹500 cashback.\"\n\nAfter scanning, your UPI app asks for your UPI PIN.\n\nWhat is the biggest warning sign?",
        options: [
          "A. Cashback is always a scam",
          "B. QR codes never work",
          "C. Entering your PIN authorizes a transaction",
          "D. ₹500 is too little to matter"
        ],
        correct: 2,
        explanation: "If you're being asked to enter your UPI PIN, carefully check what transaction you're authorizing.",
        insight: "If your app asks for your PIN, money will leave your account. Never enter your PIN for cashback!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 4,
        question: "A seller says:\n\"Your payment failed. Send me a screenshot of your UPI screen.\"\n\nWhat should you avoid sharing?",
        options: [
          "A. Your name",
          "B. Transaction ID when needed for support",
          "C. UPI PIN, OTP or sensitive account information",
          "D. The payment amount"
        ],
        correct: 2,
        explanation: "Transaction details may be useful for legitimate support, but authentication secrets should remain private.",
        insight: "Transaction IDs and UTR numbers are safe to share for verification, but OTPs, passwords & PINs are strictly secret.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 5,
        question: "You get a message:\n\"Congratulations! You've won ₹25,000. Pay ₹499 processing fee to claim it.\"\n\nWhat is the strongest warning sign?",
        options: [
          "A. You didn't expect to win",
          "B. They're asking you to pay money to receive a prize",
          "C. ₹25,000 is a large amount",
          "D. The message contains emojis"
        ],
        correct: 1,
        explanation: "Unexpected prizes that require upfront payment are a common scam pattern.",
        insight: "Real prizes never ask for advance processing fees or 'tax payments' upfront.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 6,
        question: "A friend texts:\n\"URGENT! I lost my phone. Send ₹5,000 to this UPI ID.\"\n\nWhat should you do FIRST?",
        options: [
          "A. Send it immediately because it's your friend",
          "B. Call/video call your friend using a known contact method",
          "C. Ask for their UPI PIN",
          "D. Forward the message"
        ],
        correct: 1,
        explanation: "Verify unusual money requests through a trusted communication channel.",
        insight: "Hacked social media profiles and SIM swaps are rampant. Always verify emergency fund requests directly via voice call!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 7,
        question: "Someone says:\n\"I'm sending you ₹1. You need to enter your UPI PIN to accept it.\"\n\nWhat should you do?",
        options: [
          "A. Enter the PIN",
          "B. Ask them to send ₹10 instead",
          "C. Decline and verify the transaction",
          "D. Give them your OTP"
        ],
        correct: 2,
        explanation: "Never enter your UPI PIN simply because someone tells you it's necessary to receive money.",
        insight: "Scammers send ₹1 test transactions to trick victims into entering their PIN. Don't fall for it!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 8,
        question: "You accidentally approve a payment to a scammer. What should you do?",
        options: [
          "A. Ignore it because the amount is small",
          "B. Immediately report the transaction through your bank/official fraud reporting channels (National Cyber Crime 1930)",
          "C. Send the scammer another payment",
          "D. Post your UPI PIN online asking for help"
        ],
        correct: 1,
        explanation: "Acting quickly can improve your chances of getting help.",
        insight: "Report UPI fraud immediately on your banking app and dial 1930 (National Cyber Crime Helpline) within the golden hour!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 9,
        tag: "TRICKY ⚡",
        question: "Which is the SAFEST way to access your bank's customer support?",
        options: [
          "A. Number sent by an unknown WhatsApp account",
          "B. Number displayed in a random Google comment",
          "C. Official bank app/website or verified bank contact information",
          "D. Number provided by someone calling you"
        ],
        correct: 2,
        explanation: "Scammers often impersonate customer support. Use independently verified official channels.",
        insight: "Fake customer care numbers indexed on Google search & social media comments are major fraud traps!",
        xp: 15,
        discipline: 10,
        coins: 25
      },
      {
        id: 10,
        tag: "TRICKY ⚡",
        question: "You scan a QR code and your UPI app shows:\n\"Pay ₹9,999 to Rahul Traders\"\n\nThe person who sent it told you:\n\"This is just to verify your account.\"\n\nWhat should you do?",
        options: [
          "A. Pay because they said it's verification",
          "B. Pay and immediately change your PIN",
          "C. Cancel because the displayed transaction doesn't match the claimed purpose",
          "D. Ask them for an OTP"
        ],
        correct: 2,
        explanation: "Always check the recipient and amount before approving a UPI transaction. Never trust instructions over what your payment app actually shows.",
        insight: "Your screen display never lies. If it says 'Pay ₹9,999', money IS leaving your account!",
        xp: 15,
        discipline: 10,
        coins: 25
      }
    ]
  },
  'budget-allocator': {
    title: "💰 MODULE 3: BUDGET ALLOCATION CHALLENGE",
    goal: "Teach students to balance competing financial priorities, adapt when life happens, and preserve resilience.",
    badge: "Master Budget Allocator",
    questions: [
      {
        id: 1,
        question: "You receive ₹5,000 this month.\n\nYour planned expenses:\nNeeds: ₹2,500 | Wants: ₹1,500 | Savings: ₹1,000\n\nYou unexpectedly need ₹800 for a school project.\n\nWhat should you reconsider FIRST?",
        options: [
          "A. Savings",
          "B. Essential expenses",
          "C. Wants",
          "D. Borrow ₹800"
        ],
        correct: 2,
        explanation: "Flexible wants are usually the easiest category to reduce when an essential expense appears.",
        insight: "When unexpected essential costs arise, trim your optional 'wants' first to protect your savings & needs!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 2,
        question: "You earn ₹10,000.\n\nYou spend: ₹5,000 Needs | ₹3,000 Wants | ₹2,000 Savings\n\nYour friend says: \"You saved 20%, so you're financially responsible.\"\n\nIs that necessarily true?",
        options: [
          "A. Yes",
          "B. No, because saving percentage alone doesn't tell the whole story",
          "C. Yes, because 20% is always enough",
          "D. No, because saving is unnecessary"
        ],
        correct: 1,
        explanation: "A good budget depends on income, responsibilities, goals and circumstances—not one universal percentage.",
        insight: "Rule-of-thumb percentages are just starting guides. Personal context, debt obligations & emergency needs dictate true health.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 3,
        question: "You receive ₹6,000.\nYou must pay ₹3,500 for school expenses.\nYou want ₹1,500 for entertainment.\nYou also promised to save ₹1,000.\n\nYou now receive an unexpected ₹500 bonus.\nWhere is the most sensible place to put it?",
        options: [
          "A. Entertainment",
          "B. Savings/emergency fund",
          "C. Spend it immediately",
          "D. Borrow more money"
        ],
        correct: 1,
        explanation: "Putting unexpected bonuses into savings or an emergency buffer builds resilience for future surprise expenses.",
        insight: "Windfalls and bonuses are opportunity multipliers. Allocate them to savings to accelerate your major financial goals!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 4,
        question: "You planned: 50% Needs / 30% Wants / 20% Savings.\n\nBut this month your necessary expenses suddenly rise to 65% due to higher utility & travel costs.\n\nWhat should you do?",
        options: [
          "A. Keep the 50/30/20 rule exactly",
          "B. Borrow money to preserve the ratio",
          "C. Temporarily reduce wants and adjust savings based on priorities",
          "D. Stop paying needs"
        ],
        correct: 2,
        explanation: "Budget percentages are guidelines, not laws. A budget should adapt to reality.",
        insight: "Financial flexibility is a superpower. Adapt your spending categories without taking on unnecessary debt.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 5,
        question: "You have ₹4,000.\n\nChoices:\nA: Spend ₹3,000 today and save ₹1,000\nB: Spend ₹1,500 and save ₹2,500\n\nNext week you expect an unavoidable ₹2,000 expense.\n\nWhich choice is safer?",
        options: [
          "A. Choice A",
          "B. Choice B",
          "C. Both are equally safe",
          "D. Borrow next week"
        ],
        correct: 1,
        explanation: "Upcoming known expenses should influence today's spending decisions.",
        insight: "Forecasting known future liabilities stops you from spending money today that you will urgently need tomorrow.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 6,
        question: "Your monthly income is ₹20,000.\n\nYou allocate: ₹10,000 Needs | ₹6,000 Wants | ₹4,000 Savings\n\nThen your income falls to ₹15,000.\n\nWhich category should generally be reviewed first?",
        options: [
          "A. Essential needs",
          "B. Wants",
          "C. Savings only",
          "D. All categories must remain unchanged"
        ],
        correct: 1,
        explanation: "When income falls, flexible spending is usually adjusted before essential commitments.",
        insight: "When cash flow tightens, trim lifestyle wants first to keep basic survival and housing secure.",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 7,
        tag: "TRICKY ⚡",
        question: "You have ₹5,000 saved for an emergency.\nYou want to buy headphones for ₹4,500.\n\nYou tell yourself: \"I can rebuild the savings next month.\"\n\nWhat's the biggest problem?",
        options: [
          "A. Headphones are always bad",
          "B. Savings should never be spent",
          "C. You would leave yourself with almost no emergency buffer",
          "D. ₹4,500 is too much for headphones"
        ],
        correct: 2,
        explanation: "An emergency fund exists for unexpected needs. Spending nearly all of it on a want increases financial risk.",
        insight: "Draining your safety net for a want leaves you completely vulnerable to the next real emergency.",
        xp: 15,
        discipline: 10,
        coins: 25
      },
      {
        id: 8,
        question: "Your monthly allowance is ₹8,000.\nYou spend ₹3,000 on food, ₹2,000 on travel, ₹2,000 on entertainment and ₹1,000 on savings.\n\nYour friend suggests: \"Put the entire ₹1,000 into a risky investment because savings don't grow.\"\n\nWhat is the best response?",
        options: [
          "A. Invest everything",
          "B. Never invest",
          "C. Consider goals, emergency savings and risk before investing",
          "D. Borrow money to invest more"
        ],
        correct: 2,
        explanation: "Investing isn't automatically better than saving. Money needed soon or for emergencies should generally remain accessible and lower-risk.",
        insight: "High returns come with high risk. Money needed in the short term should stay safe in liquid bank savings!",
        xp: 10,
        discipline: 5,
        coins: 15
      },
      {
        id: 9,
        tag: "VERY TRICKY ⚡",
        question: "You have ₹10,000.\n\nOption A gives you ₹10,000 today.\nOption B gives you ₹12,000 after 12 months.\n\nYou know you will need ₹8,000 next month for an important expense.\n\nWhich option is more appropriate?",
        options: [
          "A. Option B because ₹12,000 is more",
          "B. Option A because the money is needed soon",
          "C. Option B because investments always win long-term",
          "D. Borrow ₹8,000 and choose B"
        ],
        correct: 1,
        explanation: "The best financial choice depends not only on the final amount but also on when you need the money.",
        insight: "Liquidity matters! A higher paper return is useless if your funds are locked when an urgent bill comes due.",
        xp: 15,
        discipline: 10,
        coins: 25
      },
      {
        id: 10,
        tag: "BOSS QUESTION 👑",
        question: "You receive ₹20,000.\n\nYou have:\n₹8,000 essential expenses\n₹3,000 upcoming school/college expense\n₹2,000 existing savings\n₹5,000 you want to spend on entertainment\n₹2,000 left\n\nThen your laptop suddenly needs ₹6,000 of repairs.\n\nWhat is the MOST financially responsible approach?",
        options: [
          "A. Spend the ₹5,000 and borrow ₹6,000 later",
          "B. Use the ₹2,000 available, reduce/reconsider entertainment spending, and use savings only if necessary",
          "C. Ignore the laptop repair",
          "D. Take an EMI immediately"
        ],
        correct: 1,
        explanation: "Good financial decisions prioritize essentials, preserve emergency resilience and reduce flexible spending before taking on unnecessary debt.",
        insight: "Master Budgeting Move: Combine available cash + trimmed wants to cover emergencies without taking on high-cost debt!",
        xp: 25,
        discipline: 15,
        coins: 40
      }
    ]
  }
};

const activeMiniGameState = {
  gameType: null,
  currentQIndex: 0,
  score: 0,
  totalXPEarned: 0,
  totalDisciplineEarned: 0,
  totalCoinsEarned: 0,
  answered: false,
  selectedOption: null
};

function launchMiniGame(gameType) {
  const moduleData = MINI_GAME_DATA[gameType];
  if (!moduleData) return;

  activeMiniGameState.gameType = gameType;
  activeMiniGameState.currentQIndex = 0;
  activeMiniGameState.score = 0;
  activeMiniGameState.totalXPEarned = 0;
  activeMiniGameState.totalDisciplineEarned = 0;
  activeMiniGameState.totalCoinsEarned = 0;
  activeMiniGameState.answered = false;
  activeMiniGameState.selectedOption = null;

  const playground = document.getElementById('minigame-playground');
  if (playground) {
    playground.classList.remove('hidden');
    playground.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  renderMiniGameQuestion();
}

function renderMiniGameQuestion() {
  const content = document.getElementById('minigame-content');
  if (!content) return;

  const moduleData = MINI_GAME_DATA[activeMiniGameState.gameType];
  const q = moduleData.questions[activeMiniGameState.currentQIndex];
  const totalQ = moduleData.questions.length;
  const progressPercent = Math.round(((activeMiniGameState.currentQIndex + 1) / totalQ) * 100);

  let optionsHTML = '';
  q.options.forEach((optText, idx) => {
    let cardStyle = "bg-white border-2 border-forest/15 hover:border-lime hover:bg-lime/5 text-forest cursor-pointer";
    let badge = "";

    if (activeMiniGameState.answered) {
      if (idx === q.correct) {
        cardStyle = "bg-emerald-500/10 border-2 border-emerald-600 text-emerald-950 font-black shadow-game-mint";
        badge = `<span class="text-xs bg-emerald-600 text-white font-black px-2.5 py-0.5 rounded-full float-right">✓ Correct</span>`;
      } else if (idx === activeMiniGameState.selectedOption) {
        cardStyle = "bg-rose-500/10 border-2 border-rose-500 text-rose-950 font-black";
        badge = `<span class="text-xs bg-rose-500 text-white font-black px-2.5 py-0.5 rounded-full float-right">✕ Your Pick</span>`;
      } else {
        cardStyle = "bg-gray-50 border-2 border-gray-200 text-gray-400 opacity-60 cursor-not-allowed";
      }
    }

    optionsHTML += `
      <div onclick="selectMiniGameOption(${idx})" 
        class="p-4 rounded-2xl transition-all shadow-sm flex items-center justify-between ${cardStyle}">
        <span class="text-sm font-extrabold leading-snug">${optText}</span>
        ${badge}
      </div>
    `;
  });

  // Explanation & FinFox Insight Drawer
  let feedbackDrawerHTML = '';
  if (activeMiniGameState.answered) {
    const isCorrect = activeMiniGameState.selectedOption === q.correct;
    feedbackDrawerHTML = `
      <div class="mt-6 bg-gradient-to-r from-cream to-creamDark border-2 ${isCorrect ? 'border-emerald-500' : 'border-amber-500'} rounded-3xl p-5 shadow-game-card space-y-4 animate-popIn">
        
        <!-- Result Banner -->
        <div class="flex items-center justify-between">
          <span class="text-xs font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full ${isCorrect ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}">
            ${isCorrect ? '🎉 Good thinking!' : '⚠️ Careful! Here\'s why:'}
          </span>
          <div class="flex items-center gap-2 text-xs font-black text-forest">
            <span>⭐ +${isCorrect ? q.xp : 2} XP</span>
            <span>•</span>
            <span>🛡️ +${isCorrect ? q.discipline : 0} Discipline</span>
            <span>•</span>
            <span>🪙 +${isCorrect ? q.coins : 0} Coins</span>
          </div>
        </div>

        <!-- Explanation -->
        <div>
          <h4 class="text-xs font-black uppercase tracking-wider text-sage mb-1">Why?</h4>
          <p class="text-sm font-extrabold text-forest leading-relaxed">${q.explanation}</p>
        </div>

        <!-- FinFox Insight Box -->
        <div class="bg-white border border-mint/40 rounded-2xl p-4 shadow-sm flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-lime to-mint flex items-center justify-center text-xl shrink-0 shadow-sm">
            🦊
          </div>
          <div>
            <span class="text-[10px] font-black text-sage uppercase tracking-widest block mb-0.5">🧠 FinFox Insight</span>
            <p class="text-xs font-bold text-forest leading-relaxed italic">"${q.insight}"</p>
          </div>
        </div>

        <!-- Action Button -->
        <div class="flex justify-end pt-1">
          <button onclick="selectNextMiniGameQuestion()" 
            class="py-3 px-8 rounded-2xl font-black text-forest bg-gradient-to-r from-lime to-mint shadow-game hover:scale-102 transition-all text-xs flex items-center gap-2">
            <span>${activeMiniGameState.currentQIndex < totalQ - 1 ? 'Next Question →' : 'View Module Completion Results 🏆'}</span>
          </button>
        </div>

      </div>
    `;
  }

  content.innerHTML = `
    <div class="space-y-5">
      <!-- Quiz Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between border-b border-forest/10 pb-3 gap-2">
        <div>
          <h3 class="font-display font-extrabold text-lg text-forest">${moduleData.title}</h3>
          <p class="text-xs text-sage font-semibold">${moduleData.goal}</p>
        </div>
        <div class="flex items-center gap-3 text-xs font-black">
          <span class="bg-lime/30 text-forest border border-lime/60 px-3 py-1 rounded-full">
            Score: ${activeMiniGameState.score} / ${activeMiniGameState.currentQIndex + (activeMiniGameState.answered ? 1 : 0)}
          </span>
          <span class="bg-forest text-lime px-3 py-1 rounded-full">
            ⭐ +${activeMiniGameState.totalXPEarned} XP
          </span>
        </div>
      </div>

      <!-- Visual Progress Bar -->
      <div class="space-y-1">
        <div class="flex justify-between text-[11px] font-extrabold text-forest">
          <span>Question ${activeMiniGameState.currentQIndex + 1} of ${totalQ}</span>
          <span class="text-mint font-black">${progressPercent}% Completed</span>
        </div>
        <div class="h-2.5 bg-black/10 rounded-full overflow-hidden p-0.5 border border-forest/10">
          <div class="h-full bg-gradient-to-r from-mint via-lime to-lime rounded-full transition-all duration-500" style="width: ${progressPercent}%;"></div>
        </div>
      </div>

      <!-- Question Box -->
      <div class="bg-cream/60 border-2 border-mint/30 rounded-3xl p-5 shadow-sm space-y-3">
        ${q.tag ? `<span class="inline-block text-[10px] font-black uppercase tracking-wider bg-accentOrange text-white px-3 py-0.5 rounded-full animate-pulse">${q.tag}</span>` : ''}
        <h4 class="font-display font-extrabold text-base lg:text-lg text-forest leading-snug whitespace-pre-line">
          ${q.question}
        </h4>
      </div>

      <!-- Options Grid -->
      <div class="grid grid-cols-1 gap-3">
        ${optionsHTML}
      </div>

      <!-- Feedback & Insight -->
      ${feedbackDrawerHTML}
    </div>
  `;
}

function selectMiniGameOption(optionIdx) {
  if (activeMiniGameState.answered) return;

  const moduleData = MINI_GAME_DATA[activeMiniGameState.gameType];
  const q = moduleData.questions[activeMiniGameState.currentQIndex];

  activeMiniGameState.answered = true;
  activeMiniGameState.selectedOption = optionIdx;

  const isCorrect = optionIdx === q.correct;

  if (isCorrect) {
    activeMiniGameState.score++;
    activeMiniGameState.totalXPEarned += q.xp;
    activeMiniGameState.totalDisciplineEarned += q.discipline;
    activeMiniGameState.totalCoinsEarned += q.coins;

    gameState.player.xp += q.xp;
    gameState.player.discipline = Math.min(100, gameState.player.discipline + q.discipline);
    gameState.player.coins += q.coins;

    // Trigger mini celebratory confetti
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.7 }
      });
    }
  } else {
    // Attempt bonus
    activeMiniGameState.totalXPEarned += 2;
    gameState.player.xp += 2;
  }

  saveGameState();
  updateVitalsUI();
  renderMiniGameQuestion();
}

function selectNextMiniGameQuestion() {
  const moduleData = MINI_GAME_DATA[activeMiniGameState.gameType];

  if (activeMiniGameState.currentQIndex < moduleData.questions.length - 1) {
    activeMiniGameState.currentQIndex++;
    activeMiniGameState.answered = false;
    activeMiniGameState.selectedOption = null;
    renderMiniGameQuestion();
  } else {
    renderMiniGameSummary();
  }
}

function renderMiniGameSummary() {
  const content = document.getElementById('minigame-content');
  if (!content) return;

  const moduleData = MINI_GAME_DATA[activeMiniGameState.gameType];
  const accuracy = Math.round((activeMiniGameState.score / 10) * 100);

  // Confetti celebration
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 }
    });
  }

  content.innerHTML = `
    <div class="text-center space-y-6 py-4 animate-popIn max-w-xl mx-auto">
      
      <!-- Trophy Badge -->
      <div class="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-tr from-lime to-mint p-3 shadow-2xl flex items-center justify-center animate-bob">
        <span class="text-5xl">🏆</span>
      </div>

      <div>
        <span class="text-xs font-black uppercase tracking-widest bg-forest text-lime px-4 py-1 rounded-full inline-block mb-2 shadow-sm">
          ${moduleData.badge} Unlocked!
        </span>
        <h3 class="font-display font-extrabold text-3xl text-forest">${moduleData.title}</h3>
        <p class="text-sm font-extrabold text-sage mt-1">Quiz Completed Successfully!</p>
      </div>

      <!-- Performance Stats Grid -->
      <div class="bg-cream/60 border-2 border-mint/40 rounded-3xl p-6 shadow-game-card grid grid-cols-3 gap-3">
        <div class="bg-white rounded-2xl p-3 border border-mint/20">
          <span class="text-[10px] font-black text-sage uppercase block">Final Score</span>
          <span class="text-2xl font-black text-forest">${activeMiniGameState.score} / 10</span>
          <span class="text-[10px] font-bold text-mint block">(${accuracy}% Accuracy)</span>
        </div>
        <div class="bg-white rounded-2xl p-3 border border-mint/20">
          <span class="text-[10px] font-black text-sage uppercase block">Total XP</span>
          <span class="text-2xl font-black text-lime">+${activeMiniGameState.totalXPEarned}</span>
          <span class="text-[10px] font-bold text-forest/70 block">FinIQ Mastery</span>
        </div>
        <div class="bg-white rounded-2xl p-3 border border-mint/20">
          <span class="text-[10px] font-black text-sage uppercase block">Discipline</span>
          <span class="text-2xl font-black text-forest">+${activeMiniGameState.totalDisciplineEarned}%</span>
          <span class="text-[10px] font-bold text-forest/70 block">Habit Boost</span>
        </div>
      </div>

      <!-- FinFox Closing Quote -->
      <div class="bg-white border-2 border-lime rounded-3xl p-5 text-left shadow-sm flex items-start gap-4">
        <div class="w-12 h-12 rounded-2xl bg-forest flex items-center justify-center text-2xl shrink-0 shadow-md">
          🦊
        </div>
        <div>
          <h4 class="text-xs font-black text-forest uppercase tracking-wider mb-1">FinFox Mastery Certificate 📜</h4>
          <p class="text-xs font-bold text-forest leading-relaxed">
            "Outstanding work, ${gameState.player.name}! You proved that practicing financial decisions before real money is on the line builds unbeatable real-world confidence!"
          </p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <button onclick="launchMiniGame('${activeMiniGameState.gameType}')" 
          class="py-3.5 px-6 rounded-2xl font-black text-xs text-forest bg-creamDark hover:bg-cream border-2 border-forest/10 shadow-sm transition-all">
          Replay Module 🔄
        </button>
        <button onclick="closeMiniGamePlayground()" 
          class="py-3.5 px-8 rounded-2xl font-black text-xs text-forest bg-gradient-to-r from-lime to-mint shadow-game hover:scale-102 transition-all">
          Return to Games Studio 🚀
        </button>
      </div>

    </div>
  `;
}

function closeMiniGamePlayground() {
  const playground = document.getElementById('minigame-playground');
  if (playground) playground.classList.add('hidden');
}

