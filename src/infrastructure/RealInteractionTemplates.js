export const REAL_INTERACTION_TEMPLATES = Object.freeze([
  // Voicemail Transcripts
  {
    category: "Voicemail Transcript",
    title: "Overdue hygiene request - Maya Chen",
    message: "Hi, this is Maya Chen. I'm calling because I think I'm overdue for my six-month cleaning. I haven't been in for over a year. Can someone call me back to schedule? I'm available mornings.",
    patient: { name: "Maya Chen", phone: "(555) 018-2042", email: "maya.chen@example.com", isExistingPatient: true },
    channel: "phone"
  },
  {
    category: "Voicemail Transcript",
    title: "Toothache emergency - Sofia Garcia",
    message: "Hello, this is Sofia Garcia. I have a really bad toothache on the bottom right side. It started yesterday and now it's throbbing and my cheek is swollen. Please call me back as soon as you open.",
    patient: { name: "Sofia Garcia", phone: "(555) 015-4190", email: "sofia.garcia@example.com", isExistingPatient: true },
    channel: "phone"
  },
  {
    category: "Voicemail Transcript",
    title: "Cancel and reschedule - Robert Hill",
    message: "Hey, this is Robert Hill. I have a checkup scheduled for tomorrow at 2 PM, but I have to travel out of town for work. Can we cancel that and reschedule for sometime next week instead?",
    patient: { name: "Robert Hill", phone: "(555) 017-9102", email: "robert.hill@example.com", isExistingPatient: true },
    channel: "phone"
  },

  // Intake Requests
  {
    category: "Intake Request",
    title: "New patient consultation - Eli Brooks",
    message: "Hello, I am looking to establish care with a new dentist in the area. I haven't been seen in about 18 months. I would like to schedule a comprehensive exam, x-rays, and cleaning.",
    patient: { name: "Eli Brooks", phone: "(555) 011-7701", email: "eli.brooks@example.com", isExistingPatient: false },
    channel: "web"
  },
  {
    category: "Intake Request",
    title: "Family of three checkups - Sarah Connor",
    message: "Hi, I want to book checkups for myself and my two children. We just moved to the area. Do you have any blocks where we can get all three of us seen on the same afternoon?",
    patient: { name: "Sarah Connor", phone: "(555) 021-9988", email: "sarah.connor@example.com", isExistingPatient: false },
    channel: "web"
  },
  {
    category: "Intake Request",
    title: "Wisdom teeth consult - Lucas Miller",
    message: "Hi, my general dentist recommended I get my wisdom teeth evaluated. I'm experiencing some pressure in the back. Do you do consultations for wisdom tooth extractions?",
    patient: { name: "Lucas Miller", phone: "(555) 019-3344", email: "lucas.miller@example.com", isExistingPatient: false },
    channel: "web"
  },

  // Appointment Requests
  {
    category: "Appointment Request",
    title: "Crown prep scheduling - Ana Patel",
    message: "Hello, Dr. Smith recommended a crown on tooth #19 at my checkup last week. I want to look at available dates. Do you have any morning openings this Friday or next Monday?",
    patient: { name: "Ana Patel", phone: "(555) 014-8830", email: "ana.patel@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Appointment Request",
    title: "Night guard fitting - David Kim",
    message: "Hi, I received my night guard but it feels a bit tight. I'd like to schedule a quick 15-minute appointment to have the dentist check and adjust the fit.",
    patient: { name: "David Kim", phone: "(555) 022-1144", email: "david.kim@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Appointment Request",
    title: "Second opinion consultation - Elena Rostova",
    message: "Hello, I was told I need three root canals and crowns, which is very expensive. I want to get a second opinion consultation at your office to review my options.",
    patient: { name: "Elena Rostova", phone: "(555) 023-8877", email: "elena.rostova@example.com", isExistingPatient: false },
    channel: "web"
  },

  // Scheduling Conversations
  {
    category: "Scheduling Conversation",
    title: "Reschedule request - Jack Dawson",
    message: "Hi, I have a filling appointment on Wednesday morning but I got called into a client meeting. Can we push it to Thursday afternoon or Friday morning instead?",
    patient: { name: "Jack Dawson", phone: "(555) 024-5566", email: "jack.dawson@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Scheduling Conversation",
    title: "Confirming hygiene spot - Rose DeWitt",
    message: "Hello! I got your text about the opening tomorrow at 10 AM. Yes, I can take that slot for my hygiene cleaning. Please lock it in and confirm my appointment.",
    patient: { name: "Rose DeWitt", phone: "(555) 024-8899", email: "rose.dewitt@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Scheduling Conversation",
    title: "Urgent cancellation - Tom Miller",
    message: "Sorry, I woke up with a fever and sore throat today. I need to cancel my appointment at 11 AM. I don't want to get anyone sick. I'll call back when I'm feeling better.",
    patient: { name: "Tom Miller", phone: "(555) 025-1122", email: "tom.miller@example.com", isExistingPatient: true },
    channel: "phone"
  },

  // Recall Outreach Responses
  {
    category: "Recall Outreach Response",
    title: "Overdue cleaning - Robert Hill",
    message: "Hi, yes! I got your postcard/text. I realize I am way past my cleaning. Can you check if you have any Friday hygiene appointments open next week or the week after?",
    patient: { name: "Robert Hill", phone: "(555) 017-9102", email: "robert.hill@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Recall Outreach Response",
    title: "hygiene booking after 2 years - Laura Croft",
    message: "Hello, I haven't been back in about 2 years since I changed jobs. I would like to schedule a cleaning and checkup. Do you have any slots late in the day, around 4 PM?",
    patient: { name: "Laura Croft", phone: "(555) 026-3388", email: "laura.croft@example.com", isExistingPatient: true },
    channel: "sms"
  },
  {
    category: "Recall Outreach Response",
    title: "Recall rejection - John Connor",
    message: "Please remove me from your recall list. I have moved out of state and will be finding a new dentist closer to my new home. Thanks.",
    patient: { name: "John Connor", phone: "(555) 027-4499", email: "john.connor@example.com", isExistingPatient: true },
    channel: "email"
  },

  // Insurance Inquiries
  {
    category: "Insurance Inquiry",
    title: "Aetna PPO network check - Bruce Wayne",
    message: "Hi there. I have a new dental plan through work, Aetna PPO. Can you verify if your practice is an in-network provider under this plan before I schedule my exam?",
    patient: { name: "Bruce Wayne", phone: "(555) 028-1122", email: "bruce.wayne@example.com", isExistingPatient: false },
    channel: "email"
  },
  {
    category: "Insurance Inquiry",
    title: "Pre-auth check for crown - Ana Patel",
    message: "Hello, has the pre-authorization for my crown on tooth #19 been approved by Delta Dental yet? I want to make sure I know my out-of-pocket share before scheduling.",
    patient: { name: "Ana Patel", phone: "(555) 014-8830", email: "ana.patel@example.com", isExistingPatient: true },
    channel: "email"
  },
  {
    category: "Insurance Inquiry",
    title: "Medicaid coverage question - Peter Parker",
    message: "Hello, do you accept State Medicaid or DentaQuest plans for adults? I need a routine cleaning and checkup but want to ensure my plan is accepted first.",
    patient: { name: "Peter Parker", phone: "(555) 029-7755", email: "peter.parker@example.com", isExistingPatient: false },
    channel: "web"
  },

  // Billing Inquiries
  {
    category: "Billing Inquiry",
    title: "Double charge dispute - Tony Stark",
    message: "Hi, I checked my bank statement and I was charged twice ($180 each) for my copay on May 15. Can you please check your records and issue a refund for the duplicate charge?",
    patient: { name: "Tony Stark", phone: "(555) 030-9988", email: "tony.stark@example.com", isExistingPatient: true },
    channel: "phone"
  },
  {
    category: "Billing Inquiry",
    title: "Statement error - Clark Kent",
    message: "Hello, I received a statement saying I owe $420 for my cleaning, but insurance was supposed to cover it 100%. Did you submit the claim, or did insurance reject it?",
    patient: { name: "Clark Kent", phone: "(555) 031-1122", email: "clark.kent@example.com", isExistingPatient: true },
    channel: "email"
  },
  {
    category: "Billing Inquiry",
    title: "Payment plan query - Diana Prince",
    message: "Hello, I have a recommended treatment plan for a bridge that is about $3,200. Do you offer monthly payment plans or interest-free options like CareCredit?",
    patient: { name: "Diana Prince", phone: "(555) 032-4455", email: "diana.prince@example.com", isExistingPatient: true },
    channel: "web"
  },

  // General Office Communications
  {
    category: "General Office Comm",
    title: "Parking/Location directions - Arthur Dent",
    message: "Hi, I have an appointment at 3 PM today. Where is the best place to park, and is your building located next to the bank or across the street?",
    patient: { name: "Arthur Dent", phone: "(555) 033-6677", email: "arthur.dent@example.com", isExistingPatient: true },
    channel: "phone"
  },
  {
    category: "General Office Comm",
    title: "X-ray transfer request - Walter White",
    message: "Hello, I am seeing an oral surgeon next week. Can you please email my recent digital x-rays and panoramic scan to their office? Their email is referrals@oralsurgeon.com.",
    patient: { name: "Walter White", phone: "(555) 034-9988", email: "walter.white@example.com", isExistingPatient: true },
    channel: "email"
  },
  {
    category: "General Office Comm",
    title: "Antibiotics clinical question - Sofia Garcia",
    message: "Hi, I had an extraction on Monday. My face is swelling up and I am in severe pain. Is it safe to take antibiotics, or should I come back in to let the doctor check it?",
    patient: { name: "Sofia Garcia", phone: "(555) 015-4190", email: "sofia.garcia@example.com", isExistingPatient: true },
    channel: "phone"
  }
]);
