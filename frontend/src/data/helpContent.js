// Questions and answers for the Help assistant.
// To add a question, copy one block and change the text. No other file needs to change.

const common = [
  {
    id: 'what-is',
    question: 'What is DemandX?',
    keywords: 'about platform idea purpose',
    answer:
      'DemandX lets founders test demand for a physical product before they make it. Customers react to the idea, and the founder sees real demand before spending money on manufacturing, packaging and marketing.',
  },
  {
    id: 'proof-levels',
    question: 'What do Interested, Would buy and Paid reservation mean?',
    keywords: 'levels proof interested would buy reserve',
    answer:
      'There are 3 levels of proof:\n1. Interested: a casual click.\n2. Would buy: stated intent, self-reported.\n3. Paid reservation: a real payment that the server has verified.\n\nOnly paid reservations count as confirmed demand.',
  },
  {
    id: 'demand-score',
    question: 'What is the Demand Score?',
    keywords: 'score 100 early signal calculate formula',
    answer:
      'The Demand Score is a number from 0 to 100. Paid reservations give up to 70 points, "Would buy" gives up to 20, and "Interested" gives up to 10. Each part is the count divided by the founder\'s reservation target, capped at 1. With fewer than 10 signals in total, it shows "Early signal".',
  },
  {
    id: 'payment-real',
    question: 'Is the payment real?',
    keywords: 'razorpay test money pay card netbanking upi',
    answer:
      'No. DemandX runs in Razorpay test mode, so no real money is charged. In the payment window choose Netbanking, pick any bank and click Success.',
  },
  {
    id: 'privacy',
    question: 'Who can see my personal details?',
    keywords: 'privacy email name data private',
    answer:
      'Founders never see your email. On their reservations list they see your first name, the amount and the date. Your comments show your name. Price votes and cities are shown to founders only as totals.',
  },
  {
    id: 'slow-first',
    question: 'Why is the first load slow?',
    keywords: 'slow loading wait sleep server delay',
    answer:
      'The backend runs on a free server that sleeps after 15 minutes without visitors. The first request can take about a minute. After that, everything is fast.',
  },
]

const visitor = [
  {
    id: 'create-account',
    question: 'How do I create an account?',
    keywords: 'register sign up join account',
    answer:
      'Click "Get Started", then choose Customer (to react and reserve) or Entrepreneur (to submit ideas). Admin accounts cannot be created from the website.',
    link: { label: 'Create account', to: '/register' },
  },
  {
    id: 'forgot-password',
    question: 'I forgot my password',
    keywords: 'forgot reset password login',
    answer:
      'Password reset by email is not available yet, because it needs an email service. Please email demandx2603@gmail.com for help.',
  },
]

const customer = [
  {
    id: 'react',
    question: 'How do I react to an idea?',
    keywords: 'interested would buy react click vote',
    answer:
      'Open an idea and click "Interested" or "Would buy". You can give each reaction once per idea, and you can remove it by clicking again.',
    link: { label: 'Explore ideas', to: '/explore' },
  },
  {
    id: 'reserve',
    question: 'How do I reserve a product?',
    keywords: 'reserve pay payment book order',
    answer:
      'Open an idea and click "Reserve for ₹...". The price comes from the database, so it cannot be changed. Pay in the Razorpay window (test mode): choose Netbanking, then Success.',
    link: { label: 'Explore ideas', to: '/explore' },
  },
  {
    id: 'my-reservations',
    question: 'Where can I see my reservations?',
    keywords: 'activity reservations history paid',
    answer: 'Open "My Activity" to see your paid reservations and the ideas you reacted to.',
    link: { label: 'Open My Activity', to: '/my-activity' },
  },
  {
    id: 'price-vote',
    question: 'What is "Which price would you pay?"',
    keywords: 'price vote test options',
    answer:
      'Some founders test 2 or 3 prices. Tap one to vote, and tap it again to remove your vote. Only the founder sees the results.',
  },
  {
    id: 'city',
    question: 'Why does it ask for my city?',
    keywords: 'city location place',
    answer:
      'Your city helps founders see where demand is. It is self-reported. Founders see only the number of people per city, never names. You can change it with the "Change" link on an idea.',
  },
  {
    id: 'account',
    question: 'How do I change my name or password?',
    keywords: 'account settings name password change profile',
    answer: 'Open Account settings to change your name or password.',
    link: { label: 'Account settings', to: '/account' },
  },
]

const entrepreneur = [
  {
    id: 'submit',
    question: 'How do I submit an idea?',
    keywords: 'submit new idea add create product form',
    answer:
      'Open Submit New Idea and fill the 5 steps: basics, details, price, audience and campaign. You can upload pictures and add 2 or 3 test prices. Your idea is saved as "Pending approval" until an admin reviews it.',
    link: { label: 'Submit an idea', to: '/dashboard/new-idea' },
  },
  {
    id: 'pending',
    question: 'Why is my idea "Pending approval"?',
    keywords: 'pending approval review waiting live',
    answer:
      'Every idea is reviewed by an admin before it goes public. Only Live ideas appear on Explore. You will see the status in My Products.',
    link: { label: 'My Products', to: '/dashboard/products' },
  },
  {
    id: 'rejected',
    question: 'My idea was rejected. What now?',
    keywords: 'rejected reason fix edit resubmit',
    answer:
      'Open My Products and read the reason. Click the edit (pencil) icon, fix the problem and save. Saving sends the idea back for review.',
    link: { label: 'My Products', to: '/dashboard/products' },
  },
  {
    id: 'edit-delete',
    question: 'Can I edit or delete a live idea?',
    keywords: 'edit delete remove live locked',
    answer:
      'Live ideas are locked, because customers already reacted to what they saw. You can edit ideas that are Pending or Rejected. An idea with paid reservations cannot be deleted.',
  },
  {
    id: 'price-testing',
    question: 'What is price testing?',
    keywords: 'price testing test options votes',
    answer:
      'In the idea form you can add 2 or 3 test prices. Customers vote for the price they would pay, and you see the totals on the Price Testing page.',
    link: { label: 'Price Testing', to: '/dashboard/pricing' },
  },
  {
    id: 'locations',
    question: 'What is Location Demand?',
    keywords: 'location city demand map',
    answer:
      'It shows how many customers per city reacted to your ideas. You see counts per city only, never names. Cities are self-reported, so treat them as a signal, not proof.',
    link: { label: 'Location Demand', to: '/dashboard/locations' },
  },
  {
    id: 'feedback',
    question: 'How do I read and reply to feedback?',
    keywords: 'feedback comments reply customers',
    answer: 'Open Customer Feedback to read comments on your ideas and write a reply.',
    link: { label: 'Customer Feedback', to: '/dashboard/feedback' },
  },
  {
    id: 'reservations',
    question: 'Where do I see reservations?',
    keywords: 'reservations paid money amount customers',
    answer:
      'The Reservations page lists paid reservations with the customer\'s first name, the amount and the date. Emails are never shown.',
    link: { label: 'Reservations', to: '/dashboard/reservations' },
  },
  {
    id: 'business-profile',
    question: 'What is the Business Profile?',
    keywords: 'business profile brand about founder public',
    answer:
      'It shows your brand name, city and a short "About" text on your live ideas. These 3 details are public. Your email is never shown.',
    link: { label: 'Business Profile', to: '/dashboard/profile' },
  },
]

const admin = [
  {
    id: 'review',
    question: 'How do I review ideas?',
    keywords: 'admin review approve reject pending',
    answer:
      'Open the review screen. In the Pending tab you can approve an idea (it goes live at once) or reject it. A rejection needs a reason of 5 to 300 characters, which the founder will see.',
    link: { label: 'Review ideas', to: '/admin' },
  },
]

export function questionsFor(role) {
  if (role === 'CUSTOMER') return [...customer, ...common]
  if (role === 'ENTREPRENEUR') return [...entrepreneur, ...common]
  if (role === 'ADMIN') return [...admin, ...common]
  return [...visitor, ...common]
}