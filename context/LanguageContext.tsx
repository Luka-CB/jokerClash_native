import * as SecureStore from "expo-secure-store";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Locale = "en" | "ka" | "ru";

const LANGUAGE_KEY = "language";

const messages = {
  en: {
    getMore: {
      title: "Get More JCoins",
      subtitle: "Claim your daily free JCoins below.",
      warning: "Insufficient JCoins",
      rewardLabel: "Daily Free Claim",
      rewardAmount: "get {amount}",
      readyNow: "Ready to claim now",
      nextClaim: "Next claim in {time}",
      claimNow: "Claim Now",
      availableNow: "Available now",
      onlyBelow100: "Available only when your balance is below 100 JCoins.",
    },
    language: {
      label: "Language",
      en: "English",
      ka: "Georgian",
      ru: "Russian",
    },
    invite: {
      invalidToken: "Invalid invite link",
      notFound: "Invite not found or expired",
      roomFull: "Room is full",
      gameStarted: "Game already in progress",
    },
    navigation: {
      lobby: "Lobby",
      account: "Account",
      rules: "Rules",
      feedback: "Feedback",
      terms: "Terms",
      about: "About",
      privacy: "Privacy",
      more: "More",
      signIn: "Sign In",
      signOut: "Sign Out",
      guest: "Guest",
      createRoom: "Create Room",
    },
    bot: {
      title: "Bot Simulation",
      p1: "Since the platform is still growing, bot rooms are created to keep the lobby lively while few real players are online.",
      p2: "You can join bot rooms and play right away, or create your own room — bots will fill empty seats if real users don't join in time.",
      p3: "Private rooms are bot-free: no simulations will join, so you can share the link or password with friends.",
      p4: "Bot activity slows down automatically as more real users come online. You can also toggle it off at any time below.",
      active: "Simulation active",
      off: "Simulation off",
      activeSub: "Bot rooms are shown in the lobby",
      offSub: "Bot rooms are hidden from view",
    },
    auth: {
      tagline: "The classic card game, now on your device.",
      signIn: "Sign In",
      signUp: "Sign Up",
      guest: "Guest",
      close: "Close",
      welcome: "Welcome back",
      createAccount: "Create account",
      playGuest: "Play without an account",
      guestDescription:
        "Jump in instantly as a guest. You can browse and join public rooms, but betting rooms and room creation require a full account.",
      username: "Username",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm password",
      male: "Male",
      female: "Female",
      createAccountButton: "Create Account",
      continueGuest: "Continue as Guest",
      googleSignIn: "Sign in with Google",
      fillFields: "Please fill in all fields.",
      passwordsDoNotMatch: "Passwords do not match.",
      signInFailed: "Sign in failed. Try again.",
      signUpFailed: "Sign up failed. Try again.",
      guestFailed: "Could not continue as guest. Try again.",
      forgotPassword: "Forgot password?",
      forgotUsername: "Forgot username?",
      recoveryEmailRequired: "Please enter your email.",
      recoveryPasswordHint:
        "Enter your account email to receive password reset instructions.",
      recoveryUsernameHint:
        "Enter your account email to receive your username.",
      recoverySendEmail: "Send Email",
      recoveryCancel: "Cancel",
      recoveryPasswordSent:
        "Password recovery email sent. Check your inbox and spam folder.",
      recoveryUsernameSent:
        "Username recovery email sent. Check your inbox and spam folder.",
      recoverySendFailed: "Could not send recovery email.",
      verifyEmailFirstSent:
        "Please verify your email first. We sent you a verification email.",
      verifyEmailFirstUnconfirmed:
        "Please verify your email first. Your account was created, but verification email delivery is not confirmed yet. Please try signing in again later to resend it.",
      verifyEmailBeforeSignIn: "Please verify your email before signing in.",
      resendVerificationEmail: "Resend verification email",
      verifyEmailResent:
        "Verification email sent. Check your inbox and spam folder.",
      verifyEmailResendFailed:
        "Could not resend the verification email right now. Please try again shortly.",
      googleEmailAlreadyRegistered:
        "This email is already registered with a password account. Please sign in with your username/password.",
    },
    rooms: {
      busy: "ROOM'S BUSY",
      bet: "Bet:",
      chat: "Chat:",
      penalty: "Penalty:",
      on: "On",
      off: "Off",
      full: "Full",
      join: "Join",
      leave: "Leave",
      continuePlaying: "Continue Playing",
      players: "players",
      leaveRoom: "Leave Room?",
      gameInProgress: "The game is in progress. Are you sure?",
      cannotReturn: "If you leave, you won't be able to return to this room.",
      cancel: "Cancel",
      guestsCannotBet: "Guests cannot join betting rooms",
      connectionFailed: "Could not establish server connection.",
      classic: "Classic",
      nines: "Nines",
      searchRooms: "Search rooms...",
    },
    gameTable: {
      distribution: "Distributed by:",
      stuffing: "Stuffing:",
      tearing: "Tearing:",
    },
    createRoom: {
      title: "Create Room",
      gameType: "Game Type",
      roomStatus: "Room Status",
      public: "Public",
      private: "Private",
      roomName: "Room Name",
      optional: "(optional)",
      password: "Password",
      passwordPlaceholder: "Set a password...",
      bet: "Bet",
      betPlaceholder: "Enter bet amount...",
      minBet: "Min: 50",
      penaltyPoints: "Penalty Points (Hisht)",
      cardDeck: "Card Deck",
      enableChat: "Enable In-Game Chat",
      chatPrivate: "Available for private rooms",
      chatOnline: "Available ({count} online)",
      createButton: "Create Room",
      placeholder: "Room {number}",
      previewHint: "Swipe or tap to navigate",
      defaultDeck: "Default",
      errors: {
        guest: "Guests cannot create rooms",
        alreadyInRoom: "You are already in a room",
        passwordRequired: "Password is required for private rooms",
        minimumBet: "Minimum bet is 50 JCoins",
        notEnoughCoins: "Not enough JCoins",
        needCoins: "You need at least 100 JCoins to create a room",
        notConnected: "Not connected to server",
      },
    },
    gameChat: {
      title: "Chat",
      noMessages: "No messages yet. Start the conversation!",
      placeholder: "Type a message...",
      send: "Send",
    },
    pages: {
      account: "Account",
      feedback: "Feedback",
      terms: "Terms",
      about: "About",
      privacy: "Privacy",
      rules: "Rules",
    },
    accountScreen: {
      loading: "Loading account...",
      error: "Error",
      retry: "Retry",
      signOut: "Sign Out",
      header: {
        verified: "✓ Verified",
        notVerified: "⚠ Not Verified",
        edit: "✏ Edit",
        joined: "Joined",
        google: "Google",
        user: "User",
        levels: {
          novice: "Novice",
          amateur: "Amateur",
          competent: "Competent",
          promising: "Promising",
          professional: "Professional",
          diabolical: "Diabolical",
          legend: "Legend",
          joker: "Joker",
        },
        justNow: "Just now",
        minutesAgo: "{count}m ago",
        hoursAgo: "{count}h ago",
        daysAgo: "{count}d ago",
        monthsAgo: "{count}mo ago",
        yearsAgo: "{count}y ago",
      },
      profile: {
        title: "Profile Information",
        defaultBio: "Update your profile information below",
        firstName: "First Name",
        firstNamePlaceholder: "Enter first name",
        lastName: "Last Name",
        lastNamePlaceholder: "Enter last name",
        gender: "Gender",
        select: "Select",
        male: "Male",
        female: "Female",
        password: "Password",
        passwordPlaceholder: "Enter new password (optional)",
        bio: "Bio",
        bioPlaceholder: "Tell us about yourself",
        accountType: "Account Type",
        googleAccount: "Google Account",
        localAccount: "Local Account",
        save: "Save Changes",
        saving: "Saving...",
        discard: "Discard",
        successTitle: "Success",
        successMessage: "Profile updated successfully",
        errorTitle: "Error",
        errorMessage: "Failed to update profile",
        passwordError: "Password must be at least 6 characters",
      },
      stats: {
        title: "Statistics",
        loading: "Loading stats...",
        error: "Failed to load stats",
        gamesPlayed: "Games Played",
        firstPlace: "1st Place",
        secondPlace: "2nd Place",
        thirdPlace: "3rd Place",
        fourthPlace: "4th Place",
        gamesLeft: "Games Left",
        rating: "Rating",
        topScore: "Top Score",
        level: "Level",
        progression: "Progression",
      },
      activities: {
        title: "Recent Activities",
        loading: "Loading...",
        error: "Failed to load activities",
        empty: "No recent activities",
      },
      changeUsernameModal: {
        title: "Change Username",
        description:
          "Choose a new username. This will be visible to all players.",
        placeholder: "Enter new username",
        confirm: "Confirm",
        saving: "Saving...",
        cancel: "Cancel",
        successTitle: "Success",
        successMessage: "Username changed successfully",
      },
      deleteAccount: {
        title: "Delete Account",
        description:
          "Once you delete your account, there is no going back. Please be certain.",
        button: "Delete My Account",
      },
      deleteModal: {
        title: "Delete Account",
        description:
          "This action is permanent and cannot be undone. All your data will be permanently deleted.",
        reasonTitle: "Why are you leaving?",
        reasons: {
          privacy: "I have privacy concerns",
          emails: "I receive too many emails",
          newAccount: "I want to create a new account",
          notUseful: "I no longer find the service useful",
          bugs: "Platform has too many bugs",
          time: "I waste too much time on the platform",
        },
        feedbackLabel: "Additional Feedback (Optional)",
        feedbackPlaceholder: "Tell us more...",
        cancel: "Cancel",
        delete: "Delete Account",
        deleting: "Deleting...",
        selectReason: "Please select a reason",
        successTitle: "Success",
        successMessage: "Account deleted successfully",
      },
    },
    feedbackScreen: {
      title: "Feedback",
      description:
        "Help us improve JokerClash. All feedback is reviewed by our team.",
      categoryLabel: "Category",
      messageLabel: "Message",
      placeholder: "Describe your feedback...",
      success: "Thank you! Your feedback has been submitted.",
      error: "Something went wrong. Please try again.",
      submit: "Submit Feedback",
      categories: {
        bugReport: "Bug Report",
        suggestion: "Suggestion",
        complaint: "Complaint",
        other: "Other",
      },
    },
    termsScreen: {
      title: "Terms of Service",
      effectiveDateLabel: "Effective Date:",
      effectiveDate: "March 10, 2026",
      sections: {
        section1: {
          title: "Acceptance of Terms",
          body: "By accessing or using Joker Clash, users agree to these Terms of Service and any applicable laws and regulations.",
        },
        section2: {
          title: "Eligibility",
          body: "Users must be at least 13 years old, or the age required by local law. If under the required age, parental or guardian consent is required.",
        },
        section3: {
          title: "Accounts and Security",
          body: "Users are responsible for account activity and for maintaining confidentiality of login credentials. Unauthorized use must be reported immediately.",
        },
        section4: {
          title: "Acceptable Use",
          body: "Users must not:",
          bullets: [
            "Cheat, exploit bugs, or manipulate gameplay unfairly.",
            "Harass, abuse, threaten, or impersonate others.",
            "Attempt unauthorized access to systems or user accounts.",
            "Upload malicious code or interfere with service stability.",
          ],
        },
        section5: {
          title: "User Content",
          body: "Users are responsible for content they submit (e.g., chat, profile text, reports). Content that violates law or these Terms may be removed.",
        },
        section6: {
          title: "Virtual Items and In-Game Currency",
          body: "Virtual items/currency (if any) are licensed, not sold, and have no real-world monetary value unless explicitly stated.",
        },
        section7: {
          title: "Intellectual Property",
          body: "All trademarks, logos, graphics, code, and game content are owned by JOKERCLASH or licensors and are protected by applicable laws.",
        },
        section8: {
          title: "Suspension and Termination",
          body: "Access may be suspended or terminated for violations of these Terms, abuse, fraud, or actions that harm service integrity.",
        },
        section9: {
          title: "Disclaimers",
          body: "The Service is provided 'as is' and 'as available' without warranties of any kind, to the fullest extent allowed by law.",
        },
        section10: {
          title: "Limitation of Liability",
          body: "To the fullest extent permitted by law, Joker Clash is not liable for indirect, incidental, special, consequential, or punitive damages.",
        },
        section11: {
          title: "Governing Law",
          body: "These Terms are governed by the laws of Georgia, without regard to conflict of law principles.",
        },
        section12: {
          title: "Changes to Terms",
          body: "Terms may be updated from time to time. Continued use of the Service after updates means acceptance of the revised Terms.",
        },
        section13: {
          title: "Contact",
          body: "Questions about these Terms can be sent to our support channels.",
        },
      },
    },
    privacyScreen: {
      title: "Privacy Policy",
      lastUpdatedLabel: "Last Updated:",
      lastUpdated: "March 5, 2026",
      intro:
        "Welcome to Joker Clash. We value your privacy as much as a hidden ace up your sleeve. This policy explains how information is collected, used, and protected when you use our service.",
      sections: {
        section1: {
          title: "1. Information We Collect",
          intro:
            "To keep the leaderboard running and the cards dealing, we collect:",
          items: [
            {
              strong: "Account Data:",
              normal: "username, email address, and password.",
            },
            {
              strong: "Gameplay Data:",
              normal: "wins, losses, in-game currency, and deck preferences.",
            },
            {
              strong: "Technical Data:",
              normal: "IP address, browser type, and device information.",
            },
            {
              strong: "Cookies:",
              normal: "login session and preference data.",
            },
          ],
        },
        section2: {
          title: "2. How We Use Your Information",
          intro: "We do not sell personal data. Information is used to:",
          items: [
            "Maintain accounts and game progress.",
            "Improve game balance and fix bugs.",
            "Send important updates (new features, maintenance notices).",
            "Prevent cheating and keep gameplay fair.",
          ],
        },
        section3: {
          title: "3. Third-Party Services",
          items: [
            {
              strong: "Analytics:",
              normal: "to understand usage and improve performance.",
            },
            {
              strong: "Ads:",
              normal:
                "partners may use cookies for relevant content (if ads are shown).",
            },
            {
              strong: "Payments:",
              normal:
                "secure processors. Full card details are not stored by us.",
            },
          ],
        },
        section4: {
          title: "4. Children's Privacy",
          body: "Our service is intended for players aged 13+. We do not knowingly collect personal data from children under this age. If such data is discovered, it is deleted promptly.",
        },
        section5: {
          title: "5. Your Rights & Choices",
          items: [
            {
              strong: "Access or Update:",
              normal: "edit profile information in account settings.",
            },
            {
              strong: "Delete:",
              normal: "request account/data deletion by contacting support.",
            },
            {
              strong: "Opt-Out:",
              normal:
                "disable cookies in browser settings (some features may not work properly).",
            },
          ],
        },
        section6: {
          title: "6. Security",
          body: "We use industry-standard safeguards to protect data. No method is fully secure, but reasonable measures are continuously applied.",
        },
        section7: {
          title: "7. Contact Us",
          body: "Questions about this policy or your data can be sent to our support channels.",
        },
      },
    },
    aboutScreen: {
      badge: "About Joker Clash",
      heroTitle:
        "Built for players who love strategy, speed, and card game mastery.",
      heroBody:
        "Joker is an online multiplayer card experience where every hand matters. We combine classic card table energy with modern real-time gameplay.",
      whoWeAreTitle: "Who We Are",
      whoWeAreBody:
        "We are a small team focused on delivering a polished and competitive card game platform. Our goal is simple: make every match fair, engaging, and fun to replay.",
      featuresTitle: "What Makes Joker Different",
      valuesTitle: "Our Values",
      features: {
        realtime: "Real-time multiplayer card matches",
        classic: "Classic trick-taking mechanics with Joker twists",
        scoreboards: "Live scoreboards and round history",
        responsive: "Responsive experience for desktop and mobile",
        ui: "Sound, animations, and in-game UI controls",
      },
      values: {
        fairPlay: "Fair Play First",
        fairPlayText:
          "Every round is designed around clear rules, balanced gameplay, and transparent scoring.",
        smooth: "Fast, Smooth Matches",
        smoothText:
          "From room creation to final score, we focus on responsive and low-friction gameplay.",
        community: "Community Driven",
        communityText:
          "Joker is built around players. Feedback directly shapes features, balancing, and quality-of-life updates.",
      },
    },
    rulesScreen: {
      title: "Joker — Official Rules",
      subtitle: "Concise guide for Classic Joker and Nines Joker.",
      section1: "1) Game Modes",
      section2: "2) Hand Flow",
      section3: "3) Joker Rules",
      section4: "4) Scoring (Per Hand)",
      section5: "5) End-of-Game Coins",
      table: {
        round: "Round",
        hands: "Hands",
        cards: "Cards / hand",
      },
      classic: "Classic Joker",
      nines: "Nines Joker",
      classicRounds: {
        "0": { round: "Round 1", hands: "8 hands", cards: "1 → 8 cards" },
        "1": { round: "Round 2", hands: "4 hands", cards: "9 cards each hand" },
        "2": { round: "Round 3", hands: "8 hands", cards: "8 → 1 cards" },
        "3": { round: "Round 4", hands: "4 hands", cards: "9 cards each hand" },
      },
      ninesRounds: {
        "0": { round: "Round 1", hands: "4 hands", cards: "9 cards each hand" },
        "1": { round: "Round 2", hands: "4 hands", cards: "9 cards each hand" },
        "2": { round: "Round 3", hands: "4 hands", cards: "9 cards each hand" },
        "3": { round: "Round 4", hands: "4 hands", cards: "9 cards each hand" },
      },
      steps: [
        "Cards are dealt.",
        "Players place bids (expected tricks).",
        "Trump is set (if applicable).",
        "Players play tricks in turn.",
        "Hand points are calculated.",
        "Round score = sum of hand points.",
      ],
      jokerRules: [
        "There are 2 Jokers in the deck.",
        "Joker is the strongest/special control card.",
        "If played first in trick, player can request a suit (Need = win highest, Don't need = lose).",
        "If played later in trick, Joker can force win or avoid over-winning.",
        "A later Joker can override an earlier Joker.",
        "If player requests to win and someone has no requested suit, trump can be used and may beat the request.",
        "If player requests to lose and request cannot be satisfied, player may still take the trick.",
      ],
      scoring: [
        {
          title: "Case A — Exact bid",
          body: "0/0 = 50, 1/1 = 100 ... 8/8 = 450",
          formula: "50 + (bid × 50)",
        },
        {
          title: "Case B — Hand number = bid = win",
          body: "Hand 1: 100, Hand 2: 200 ... Hand 9: 900",
          formula: "hand × 100",
        },
        {
          title: "Case C — Spoiled (bid ≠ win, win > 0)",
          body: "0/1 = 10, 2/5 = 50",
          formula: "win × 10",
        },
        {
          title: "Case D — bid > 0 and win = 0",
          body: "Penalty: -200 / -500 / -900 (set by room creator)",
          formula: null,
        },
      ],
      coins: {
        normalTitle: "Normal room (no bet)",
        betTitle: "Bet room",
        normalItems: ["1st: +200", "2nd: +100", "3rd: -50", "4th: -100"],
        normalNote:
          "If a bot finishes 1st or 2nd, that slot gives -100 penalty instead.",
        betItems: [
          "To join, you must have at least the bet amount.",
          "1st place gets: bet × 4",
          "Other players get: -bet",
        ],
      },
    },
    community: {
      confirmed: "A subscription was confirmed on this device.",
      verifyTitle: "Confirm subscription",
      verifyDescription: "Confirm your email to receive your selected community notifications.",
      verifyButton: "Confirm subscription",
      verifySuccess: "Your subscription is confirmed.",
      unsubscribeTitle: "Unsubscribe",
      unsubscribeDescription: "Stop receiving JokerClash community emails?",
      unsubscribeButton: "Unsubscribe",
      unsubscribeSuccess: "You have unsubscribed successfully.",
      invalidToken: "This link is invalid, expired or already used.",
      retry: "Try again",
      backHome: "Back to JokerClash",

      bannerTitle: "Help us fill the table!",
      bannerDescription:
        "Our community is growing. Get notified when it's time to play.",
      bannerShort: "Get notified when it's time to play.",
      notify: "Notify me",
      dismiss: "Dismiss community banner",
      close: "Close",
      modalTitle: "Stay in the game",
      formDescription: "Choose what you'd like to hear about.",
      email: "Email address",
      preferencesTitle: "Notify me about:",
      playerAvailability: "Real-player availability",
      communityEvents: "Community game nights",
      platformUpdates: "Platform updates",
      consent: "I agree to receive the selected email notifications.",
      unsubscribeHint: "You can unsubscribe at any time.",
      successTitle: "Request received",
      successDescription:
        "If confirmation is needed, you will receive an email. If you've already confirmed, no further action is needed.",
      done: "Done",
      invalidEmail: "Please enter a valid email address.",
      consentRequired: "Please agree to receive email notifications.",
      invalidPreferences: "Select at least one notification preference.",
      rateLimited: "Too many requests. Please try again later.",
      unavailable: "Something went wrong. Please try again later.",
      emptyTitle: "No rooms open",
      emptyDescription:
        "Our community is growing. Create a room or get notified when it's time to play.",
      requested:
        "Subscription requested. Check your inbox if confirmation is needed.",
      anotherEmail: "Use another email",
    },
  },
  ka: {
    getMore: {
      title: "მიიღეთ მეტი JCoins",
      subtitle: "მოითხოვეთ თქვენი ყოველდღიური უფასო JCoins ქვემოთ.",
      warning: "JCoins არასაკმარისია",
      rewardLabel: "ყოველდღიური უფასო მოთხოვნა",
      rewardAmount: "მიიღეთ {amount}",
      readyNow: "მზადაა ახლავე მოსათხოვნად",
      nextClaim: "შემდეგი მოთხოვნა: {time}",
      claimNow: "მოთხოვნა ახლა",
      availableNow: "ხელმისაწვდომია ახლავე",
      onlyBelow100:
        "ხელმისაწვდომია მხოლოდ მაშინ, როცა ბალანსი 100 JCoins-ზე ნაკლებია.",
    },
    language: { label: "ენა", en: "ინგლისური", ka: "ქართული", ru: "რუსული" },
    invite: {
      invalidToken: "არასწორი მოწვევის ბმული",
      notFound: "მოწვევა ვერ მოიძებნა ან ვადა გაუვიდა",
      roomFull: "ოთახი სავსეა",
      gameStarted: "თამაში უკვე მიმდინარეობს",
    },
    navigation: {
      lobby: "ოთახები",
      account: "ანგარიში",
      rules: "წესები",
      feedback: "ფიდბექი",
      terms: "პირობები",
      about: "ჩვენს შესახებ",
      privacy: "კონფიდენციალურობა",
      more: "მეტი",
      signIn: "შესვლა",
      signOut: "გამოსვლა",
      guest: "სტუმარი",
      createRoom: "ოთახის შექმნა",
    },
    bot: {
      title: "ბოტების სიმულაცია",
      p1: "რადგან პლატფორმა ჯერ კიდევ ვითარდება, ბოტების ოთახები იქმნება ლობის გასაცოცხლებლად, სანამ ცოტა რეალური მოთამაშეა ონლაინ.",
      p2: "შეგიძლიათ შეუერთდეთ ბოტების ოთახებს და დაუყოვნებლივ ითამაშოთ, ან შექმნათ საკუთარი ოთახი — ბოტები შეავსებენ ცარიელ ადგილებს, თუ რეალური მომხმარებლები დროულად არ შემოუერთდებიან.",
      p3: "პირადი ოთახები ბოტებისგან თავისუფალია: სიმულაციები არ შემოუერთდება, ასე რომ შეგიძლიათ ბმული ან პაროლი მეგობრებს გაუზიაროთ.",
      p4: "ბოტების აქტივობა ავტომატურად ნელდება, რაც უფრო მეტი რეალური მომხმარებელი შემოდის ონლაინ. ასევე შეგიძლიათ ნებისმიერ დროს გამორთოთ ქვემოთ.",
      active: "სიმულაცია აქტიურია",
      off: "სიმულაცია გამორთულია",
      activeSub: "ბოტების ოთახები ჩანს ლობიში",
      offSub: "ბოტების ოთახები დამალულია",
    },
    auth: {
      tagline: "კლასიკური კარტის თამაში ახლა თქვენს მოწყობილობაზე.",
      signIn: "შესვლა",
      signUp: "რეგისტრაცია",
      guest: "სტუმარი",
      close: "დახურვა",
      welcome: "კეთილი დაბრუნება",
      createAccount: "ანგარიშის შექმნა",
      playGuest: "ითამაშეთ ანგარიშის გარეშე",
      guestDescription:
        "შედით მყისიერად სტუმრის სახელით. შეგიძლიათ დაათვალიეროთ და შეუერთდეთ საჯარო ოთახებს, მაგრამ ფსონიანი ოთახები და ოთახის შექმნა სრულ ანგარიშს მოითხოვს.",
      username: "მომხმარებლის სახელი",
      email: "ელფოსტა",
      password: "პაროლი",
      confirmPassword: "გაიმეორეთ პაროლი",
      male: "კაცი",
      female: "ქალი",
      createAccountButton: "ანგარიშის შექმნა",
      continueGuest: "სტუმრად გაგრძელება",
      googleSignIn: "Google-ით შესვლა",
      fillFields: "გთხოვთ, შეავსოთ ყველა ველი.",
      passwordsDoNotMatch: "პაროლები არ ემთხვევა.",
      signInFailed: "შესვლა ვერ მოხერხდა. სცადეთ თავიდან.",
      signUpFailed: "რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.",
      guestFailed: "სტუმრად გაგრძელება ვერ მოხერხდა. სცადეთ თავიდან.",
      forgotPassword: "დაგავიწყდათ პაროლი?",
      forgotUsername: "დაგავიწყდათ მომხმარებლის სახელი?",
      recoveryEmailRequired: "გთხოვთ, შეიყვანეთ თქვენი ელფოსტა.",
      recoveryPasswordHint:
        "შეიყვანეთ თქვენი ანგარიშის ელფოსტა პაროლის აღდგენის ინსტრუქციის მისაღებად.",
      recoveryUsernameHint:
        "შეიყვანეთ თქვენი ანგარიშის ელფოსტა მომხმარებლის სახელის მისაღებად.",
      recoverySendEmail: "ელფოსტის გაგზავნა",
      recoveryCancel: "გაუქმება",
      recoveryPasswordSent:
        "პაროლის აღდგენის ელფოსტა გაიგზავნა. შეამოწმეთ შემოსულები და სპამი.",
      recoveryUsernameSent:
        "მომხმარებლის სახელის აღდგენის ელფოსტა გაიგზავნა. შეამოწმეთ შემოსულები და სპამი.",
      recoverySendFailed: "აღდგენის ელფოსტის გაგზავნა ვერ მოხერხდა.",
      verifyEmailFirstSent:
        "გთხოვთ, ჯერ დაადასტუროთ ელფოსტა. ვერიფიკაციის ელფოსტა გამოგიგზავნეთ.",
      verifyEmailFirstUnconfirmed:
        "გთხოვთ, ჯერ დაადასტუროთ ელფოსტა. ანგარიში შეიქმნა, მაგრამ ელფოსტის მიწოდება ჯერ დადასტურებული არ არის. სცადეთ მოგვიანებით თავიდან შესვლა ხელახლა გასაგზავნად.",
      verifyEmailBeforeSignIn: "გთხოვთ, შესვლამდე დაადასტუროთ თქვენი ელფოსტა.",
      resendVerificationEmail: "ვერიფიკაციის ელფოსტის ხელახლა გაგზავნა",
      verifyEmailResent:
        "ვერიფიკაციის ელფოსტა გაიგზავნა. შეამოწმეთ შემოსულები და სპამი.",
      verifyEmailResendFailed:
        "ვერიფიკაციის ელფოსტის ხელახლა გაგზავნა ახლა ვერ მოხერხდა. სცადეთ ცოტა მოგვიანებით.",
      googleEmailAlreadyRegistered:
        "ეს ელფოსტა უკვე დაკავშირებულია პაროლით შექმნილ ანგარიშთან. გთხოვთ, შედით მომხმარებლის სახელით და პაროლით.",
    },
    rooms: {
      busy: "ოთახი დაკავებულია",
      bet: "ფსონი:",
      chat: "ჩატი:",
      penalty: "ჯარიმა:",
      on: "ჩართულია",
      off: "გამორთულია",
      full: "სავსეა",
      join: "შესვლა",
      leave: "გასვლა",
      continuePlaying: "თამაშის გაგრძელება",
      players: "მოთამაშე",
      leaveRoom: "დატოვოთ ოთახი?",
      gameInProgress: "თამაში მიმდინარეობს. დარწმუნებული ხართ?",
      cannotReturn: "გასვლის შემდეგ ამ ოთახში დაბრუნებას ვეღარ შეძლებთ.",
      cancel: "გაუქმება",
      guestsCannotBet: "სტუმრებს ფსონიან ოთახებში შესვლა არ შეუძლიათ",
      connectionFailed: "სერვერთან დაკავშირება ვერ მოხერხდა.",
      classic: "კლასიკური",
      nines: "ცხრიანები",
      searchRooms: "ოთახების ძებნა...",
    },
    gameTable: {
      distribution: "კარტის განაწილება:",
      stuffing: "შეტენვა:",
      tearing: "წაგლეჯვა:",
    },
    createRoom: {
      title: "ოთახის შექმნა",
      gameType: "თამაშის ტიპი",
      roomStatus: "ოთახის სტატუსი",
      public: "საჯარო",
      private: "პირადი",
      roomName: "ოთახის სახელი",
      optional: "(არასავალდებულო)",
      password: "პაროლი",
      passwordPlaceholder: "დააყენეთ პაროლი...",
      bet: "ფსონი",
      betPlaceholder: "შეიყვანეთ ფსონის რაოდენობა...",
      minBet: "მინ.: 50",
      penaltyPoints: "ჯარიმის ქულები (ხიშტი)",
      cardDeck: "კარტი",
      enableChat: "ჩართეთ ჩატი თამაშის დროს",
      chatPrivate: "მისაწვდომია პირად ოთახებში",
      chatOnline: "მისაწვდომია ({count} ონლაინ)",
      createButton: "ოთახის შექმნა",
      placeholder: "ოთახი {number}",
      previewHint: "გაუსვით ან დააწკაპუნეთ ნავიგაციისთვის",
      defaultDeck: "სტანდარტული",
      errors: {
        guest: "სტუმრებს ოთახის შექმნა არ შეუძლიათ",
        alreadyInRoom: "თქვენ უკვე იმყოფებით ოთახში",
        passwordRequired: "პირად ოთახებში პაროლი აუცილებელია",
        minimumBet: "მინიმალური ფსონი არის 50 JCoins",
        notEnoughCoins: "JCoins საკმარისი არაა",
        needCoins: "ოთახის შესაქმნელად გჭირდებათ მინიმუმ 100 JCoins",
        notConnected: "სერვერთან კავშირი არ არის",
      },
    },
    gameChat: {
      title: "ჩატი",
      noMessages: "ჯერ შეტყობინებები არ არის. დაიწყეთ საუბარი!",
      placeholder: "შეტყობინების დაწერა...",
      send: "გაგზავნა",
    },
    pages: {
      account: "ანგარიში",
      feedback: "ფიდბექი",
      terms: "პირობები",
      about: "ჩვენს შესახებ",
      privacy: "კონფიდენციალურობა",
      rules: "წესები",
    },
    accountScreen: {
      loading: "ანგარიშის ჩატვირთვა...",
      error: "შეცდომა",
      retry: "თავიდან ცდა",
      signOut: "გამოსვლა",
      header: {
        verified: "✓ დადასტურებულია",
        notVerified: "⚠ დადასტურებული არაა",
        edit: "✏ რედაქტირება",
        joined: "შემოვიდა",
        google: "Google",
        user: "მომხმარებელი",
        levels: {
          novice: "დამწყები",
          amateur: "ამატორი",
          competent: "კომპეტენტური",
          promising: "ვადიდებული",
          professional: "პროფესიონალი",
          diabolical: "დიაბოლური",
          legend: "ლეგენდა",
          joker: "Joker",
        },
        justNow: "ახალით",
        minutesAgo: "{count}წმ წინ",
        hoursAgo: "{count}სთ წინ",
        daysAgo: "{count}დღ წინ",
        monthsAgo: "{count}თვე წინ",
        yearsAgo: "{count}წლ წინ",
      },
      profile: {
        title: "პროფილის ინფორმაცია",
        defaultBio: "ქვემოთ განაახლეთ თქვენი პროფილის ინფორმაცია",
        firstName: "სახელი",
        firstNamePlaceholder: "შეიყვანეთ სახელი",
        lastName: "გვარი",
        lastNamePlaceholder: "შეიყვანეთ გვარი",
        gender: "სქესი",
        select: "არჩევა",
        male: "კაცი",
        female: "ქალი",
        password: "პაროლი",
        passwordPlaceholder: "შეიყვანეთ ახალი პაროლი (არასავალდებულო)",
        bio: "ბიო",
        bioPlaceholder: "განმარტეთ yourselves",
        accountType: "ანგარიშის ტიპი",
        googleAccount: "Google ანგარიში",
        localAccount: "ლოკალური ანგარიში",
        save: "ცვლილებების შენახვა",
        saving: "ინახება...",
        discard: "გაუქმება",
        successTitle: "წარმატება",
        successMessage: "პროფილი განახლდა",
        errorTitle: "შეცდომა",
        errorMessage: "პროფილის განახლება ვერ მოხერხდა",
        passwordError: "პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო",
      },
      stats: {
        title: "სტატისტიკა",
        loading: "სტატისტიკის ჩატვირთვა...",
        error: "სტატისტიკის ჩატვირთვა ვერ მოხერხდა",
        gamesPlayed: "თამაშები",
        firstPlace: "1-ლი ადგილი",
        secondPlace: "2-ლი ადგილი",
        thirdPlace: "3-ლი ადგილი",
        fourthPlace: "4-ლი ადგილი",
        gamesLeft: "დარჩენილი თამაშები",
        rating: "რეიტინგი",
        topScore: "უმაღლესი ქულა",
        level: "დონე",
        progression: "პროუექცია",
      },
      activities: {
        title: "ბოლო აქტივობები",
        loading: "იტვირთება...",
        error: "აქტივობების ჩატვირთვა ვერ მოხერხდა",
        empty: "ბოლო აქტივობები არ არის",
      },
      changeUsernameModal: {
        title: "მომხმარებლის სახელის შეცვლა",
        description:
          "აირჩიეთ ახალი მომხმარებლის სახელი. ყველა მოთამაშე შეძლებს მისი ნახვას.",
        placeholder: "შეიყვანეთ ახალი მომხმარებლის სახელი",
        confirm: "დაადასტურება",
        saving: "ინახება...",
        cancel: "გაუქმება",
        successTitle: "წარმატება",
        successMessage: "მომხმარებლის სახელი წარმატებით შეიცვალა",
      },
      deleteAccount: {
        title: "ანგარიშის წაშლა",
        description:
          "ანგარიშის წაშლის შემდეგ უკან დაბრუნება შეუძლებელია. გთხოვთ, დარწმუნდეთ.",
        button: "ჩემი ანგარიშის წაშლა",
      },
      deleteModal: {
        title: "ანგარიშის წაშლა",
        description:
          "ეს ქმედება მუდმივია და შეუქცევადია. მთელი თქვენი მონაცემი სამუდამოდ წაიშლება.",
        reasonTitle: "გთხოვთ, გვითხრათ დატოვების მიზეზი?",
        reasons: {
          privacy: "მაწუხებს კონფიდენციალურობის საკითხები",
          emails: "ძალიან ბევრ წერილს ვიღებ",
          newAccount: "მინდა ახალი ანგარიშის შექმნა",
          notUseful: "სერვისი აღარ მიმაჩნია გამოსადეგად",
          bugs: "პლატფორმას ბევრი ბაგი აქვს",
          time: "პლატფორმაზე ძალიან ბევრ დროს ვხარჯავ",
        },
        feedbackLabel: "დამატებითი ფიდბექი (არასავალდებულო)",
        feedbackPlaceholder: "მეტი მოგვწერეთ...",
        cancel: "გაუქმება",
        delete: "ანგარიშის წაშლა",
        deleting: "იწაშლება...",
        selectReason: "გთხოვთ, აირჩიოთ მიზეზი",
        successTitle: "წარმატება",
        successMessage: "ანგარიში წაიშალა",
      },
    },
    feedbackScreen: {
      title: "კონტაქტი / ფიდბექი",
      description:
        "დაგვეხმარეთ JokerClash-ის გაუმჯობესებაში. ყველა გამოხმაურებას ჩვენი გუნდი განიხილავს.",
      categoryLabel: "კატეგორია",
      messageLabel: "შეტყობინება",
      placeholder: "აღწერეთ თქვენი გამოხმაურება...",
      success: "გმადლობთ! თქვენი გამოხმაურება მიღებულია.",
      error: "ვერ მოხერხდა. სცადეთ თავიდან.",
      submit: "გამოხმაურების გაგზავნა",
      categories: {
        bugReport: "ბაგის მოხსენება",
        suggestion: "შემოთავაზება",
        complaint: "ჩივილი",
        other: "სხვა",
      },
    },
    rulesScreen: {
      title: "Joker — ოფიციალური წესები",
      subtitle:
        "კომპაქტური სახელმძღვანელო Classic Joker და Nines Joker-ისთვის.",
      section1: "1) თამაშის რეჟიმები",
      section2: "2) ხელის ნაკადი",
      section3: "3) Joker-ის წესები",
      section4: "4) ქულა (თითო ხელზე)",
      section5: "5) თამაშის ბოლოს ჯ Coins",
      table: {
        round: "რაუნდი",
        hands: "ხელები",
        cards: "ბარათები / ხელზე",
      },
      classic: "Classic Joker",
      nines: "Nines Joker",
      classicRounds: {
        "0": { round: "1-ლი რაუნდი", hands: "8 ხელი", cards: "1 → 8 ბარათი" },
        "1": {
          round: "2-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
        "2": { round: "3-ლი რაუნდი", hands: "8 ხელი", cards: "8 → 1 ბარათი" },
        "3": {
          round: "4-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
      },
      ninesRounds: {
        "0": {
          round: "1-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
        "1": {
          round: "2-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
        "2": {
          round: "3-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
        "3": {
          round: "4-ლი რაუნდი",
          hands: "4 ხელი",
          cards: "9 ბარათი თითო ხელზე",
        },
      },
      steps: [
        "ბარათები იშლება.",
        "მოთამაშეები დებენ bids-ს (მოლოდინებუ tricks).",
        "Trump ეწყობა (თუ საჭიროა).",
        "მოთამაშეები რიგრიგობით თამაშობენ tricks-ს.",
        "ხელის ქულები გამოითვლება.",
        "რაუნდის ქულა = ხელის ქულების ჯამი.",
      ],
      jokerRules: [
        "დეკაში არის 2 Joker.",
        "Joker ყველაზე ძლიერი/სპეციალური კონტროლის ბარათია.",
        "თუ trick-ში პირველი ითამაშა, მოთამაშეს შეუძლია მოითხოვოს კოსტუმი (Need = ყველაზე მაღალი, Don't need = წააგებს).",
        "თუ trick-ში მოგვიანებით ითამაშა, Joker შეუძლია ძალით მოიგოს ან თავიდან აიცილოს ზედმეტი წაგება.",
        "მოგვიანებით ითამაშებული Joker-ს შეუძლია გადააჭარბოს ადრე ითამაშებულ Joker-ს.",
        "თუ მოთამაშე მოითხოვს მოგებას და ვინმეს არ აქვს მოთხოვნილი კოსტუმი, trump შეიძლება გამოიყენოს და შეძლოს მოთხოვნის დამარცხება.",
        "თუ მოთამაშე მოითხოვს წაგებას და მოთხოვნა ვერ დაკმაყოფილდება, მოთამაშეს მაინც შეუძლია trick-ის აღება.",
      ],
      scoring: [
        {
          title: "Case A — ზუსტი bid",
          body: "0/0 = 50, 1/1 = 100 ... 8/8 = 450",
          formula: "50 + (bid × 50)",
        },
        {
          title: "Case B — ხელის ნომერი = bid = win",
          body: "ხელ 1: 100, ხელ 2: 200 ... ხელ 9: 900",
          formula: "ხელ × 100",
        },
        {
          title: "Case C — Spoiled (bid ≠ win, win > 0)",
          body: "0/1 = 10, 2/5 = 50",
          formula: "win × 10",
        },
        {
          title: "Case D — bid > 0 და win = 0",
          body: "ჯარიმა: -200 / -500 / -900 (სRooms creator-ის მიერ)",
          formula: null,
        },
      ],
      coins: {
        normalTitle: "საერთო ოთახი (ფსონის გარეშე)",
        betTitle: "ფსონიანი ოთახი",
        normalItems: ["1st: +200", "2nd: +100", "3rd: -50", "4th: -100"],
        normalNote:
          "თუ ბოტი დასრულდება 1st ან 2nd ადგილზე, ამ სლოტს -100 ჯარიმა აქვს.",
        betItems: [
          "შესვლას გჭირდებათ მინიმუმ ფსონის ოდენობა.",
          "1st ადგილი: bet × 4",
          "სხვა მოთამაშეები: -bet",
        ],
      },
    },
    termsScreen: {
      title: "მომსახურების პირობები",
      effectiveDateLabel: "მოქმედების თარიღი:",
      effectiveDate: "2026 წლის 10 მარტი",
      sections: {
        section1: {
          title: "მომსახურების მიღება",
          body: "Joker Clash-ის გამოყენებით ან წვდომით, მომხმარებლები ეთანხმებიან ამ მომსახურების პირობებს და შესაბამის კანონებსა და რეგლამენტებს.",
        },
        section2: {
          title: "მოსახერხებელი ასაკი",
          body: "მომხმარებლებმა უნდა შეუსრულონ მინიმუმ 13 წელი, ან ადგილობრივი კანონის მიხედვით საჭირო ასაკი. საჭირო ასაკის ქვემოთ მყოფი მომხმარებლებისთვის მშობლის ან მეურვის თანხმობაა საჭირო.",
        },
        section3: {
          title: "ანგარიშები და უსაფრთხოება",
          body: "მომხმარებლები პასუხისმგებელნი არიან ანგარიშის აქტივობაზე და შესვლის მონაცემების კონფიდენციალურობაზე. უკანონო გამოყენება დაუყოვნებლივ უნდა მოხდეს შეტყობინებით.",
        },
        section4: {
          title: "მიღწეული გამოყენება",
          body: "მომხმარებლები არ უნდა:",
          bullets: [
            "მოატყუონ, გამოიყენონ შეცდომები ან არათანაბრად შეცვალონ თამაში.",
            "დაუშვან შევიწროება, ძალადობა ან სხვა პირის იმიტაცია.",
            "გადაიტანონ უკანონო წვდომა სისტემებსა თუ მომხმარებლის ანგარიშებზე.",
            "ატვირთონ მავნე კოდი ან დააშალონ მომსახურების სტაბილურობა.",
          ],
        },
        section5: {
          title: "მომხმარებლის კონტენტი",
          body: "მომხმარებლები პასუხისმგებელნი არიან კონტენტზე, რომელსაც წარადგენენ (მაგ., ჩატი, პროფილის ტექსტი, მოხსენებები). კანონსა ან პირობებს ეწინააღმდეგება კონტენტი შეიძლება მოიხსნას.",
        },
        section6: {
          title: "ვირტუალური ნივთები და In-Game ვალუტა",
          body: "ვირტუალური ნივთები/ვალუტა (თუ არსებობს) ლიცენზირებულია, არაა გაყიდული და რეალურ ფულში არ აქვთ ღირებულება, თუ ეს სპეციალურად არ არის ნათქვამი.",
        },
        section7: {
          title: "ადვოკატთა საკუთრება",
          body: "ყველა სავაჭრო ნიშანი, ლოგო, გრაფიკა, კოდი და თამაშის შინაარსი JOKERCLASH-ს ან ლიცენზიის მფლობელებს ეკუთვნის და დაცულია შესაბამისი კანონებით.",
        },
        section8: {
          title: "მოწყობილობის შეჩერება და შეწყვეტა",
          body: "წვდომა შეიძლება შეჩერდეს ან შეწყდეს პირობების დარღვევის, ბულინგის, თაღლითობის ან სერვისის მთლიანობის დაზიანებისთვის.",
        },
        section9: {
          title: "პასუხისმგებლობის გამორიცხვა",
          body: "სერვისი მოწოდებულია 'როგორც არის' და 'როგორც არის ხელმისაწვდომი' რაიმე გარანტიის გარეშე, რაც შეიძლება კანონით დასაშვებია.",
        },
        section10: {
          title: "პასუხისმგებლობის შეზღუდვა",
          body: "კანონის მაქსიმალური ფარგლით, Joker Clash არ არის პასუხისმგებელი არაპირდაპირ, შემთხვევით, განსაკუთრებულ, თანმდევ ან სასჯელზე დაფუძნებულ ზარალზე.",
        },
        section11: {
          title: "კანონმდებლობა",
          body: "ეს პირობები governed by the laws of Georgia, without regard to conflict of law principles.",
        },
        section12: {
          title: "პირობების ცვლილებები",
          body: "პირობები შეიძლება შეიცვალოს დროთა განმავლობაში. განახლებული პირობების მიღება ნიშნავს, რომ თქვენ მიიღებთ განახლებულ პირობებს.",
        },
        section13: {
          title: "კონტაქტი",
          body: "პირობების შესახებ კითხვები შეგიძლიათ გამოგზავნოთ ჩვენი მხარდაჭერის წევრებს.",
        },
      },
    },
    privacyScreen: {
      title: "კონფიდენციალურობის პოლიტიკა",
      lastUpdatedLabel: "ბოლო განახლება:",
      lastUpdated: "2026 წლის 5 მარტი",
      intro:
        "მოგესალმებით Joker Clash-ში. ჩვენ კონფიდენციალურობას ისეთივე მნიშვნელობას ვანიჭებთ, როგორც ფარულ ტუზს გილოცავთ. ეს პოლიტიკა ასახავს, თუ როგორ შეგროვდება, გამოიყენება და დაცულია თქვენი ინფორმაცია, როცა ჩვენს სერვისს იყენებთ.",
      sections: {
        section1: {
          title: "1. რა ინფორმაციას ვაგროვებთ",
          intro: "ლიდერბორდის მუშაობისა და ბარათების გასამართად გროვდება:",
          items: [
            {
              strong: "ანგარიშის მონაცემები:",
              normal: "მომხმარებლის სახელი, ელფოსტა და პაროლი.",
            },
            {
              strong: "თამაშის მონაცემები:",
              normal:
                "გამარჯვებები, წაგებები, in-game ვალუტა და დეკის პრეფერენციები.",
            },
            {
              strong: "ტექნიკური მონაცემები:",
              normal:
                "IP მისამართი, ბრაუზერის ტიპი და მოწყობილობის ინფორმაცია.",
            },
            { strong: "ქუქიები:", normal: "შესვლის სესიები და პრეფერენციები." },
          ],
        },
        section2: {
          title: "2. როგორ ვიყენებთ ინფორმაციას",
          intro:
            "ჩვენ არ ვყიდით პერსონალურ მონაცემებს. ინფორმაცია გამოიყენება:",
          items: [
            "ანგარიშების და თამაშის პროგრესის შესანახად.",
            "თამაშის ბალანსის გასაუმჯობესებლად და ბაგების გამოსასწორებლად.",
            "მნიშვნელოვანი განახლებების განსახორციელებლად (ახალი ფუნქციები, ტექნიკური შეკეთება).",
            "თაღლითობის თავიდან ასაცილებლად და სათამაშო გარემოს სამართლიანი შესანარჩუნებლად.",
          ],
        },
        section3: {
          title: "3. მესამე მხარის სერვისები",
          items: [
            {
              strong: "ანალიტიკა:",
              normal: "გამოყენების გასაგებად და მუშაობის გასაუმჯობესებლად.",
            },
            {
              strong: "რეკლამები:",
              normal:
                "პარტნიორებს შეიძლება ჰქონდეთ ქუქიები შესაბამისი კონტენტისათვის (თუ რეკლამები ნაჩვენებია).",
            },
            {
              strong: "გადახდები:",
              normal:
                "უსაფრთხო დამუშავება. ჩვენ სრულად არ ვინახავთ ბარათის დეტალებს.",
            },
          ],
        },
        section4: {
          title: "4. ბავშვების კონფიდენციალურობა",
          body: "ჩვენი სერვისი შექმნილია 13+ ასაკის მოთამაშეებისთვის. ჩვენ მიზნად არავის ვაგროვებთ ბავშვების პერსონალურ მონაცემებს. თუ ასეთი მონაცემები იპოვება, ისინი დაუყოვნებლივ იშლება.",
        },
        section5: {
          title: "5. თქვენი უფლებები და არჩევანი",
          items: [
            {
              strong: "წვდომა ან განახლება:",
              normal:
                "პროფილის ინფორმაციის რედაქტირება ანგარიშის პარამეტრებში.",
            },
            {
              strong: "წაშლა:",
              normal: "ანგარიშის/მონაცემების წაშლა მხარდაჭერასთან კონტაქტით.",
            },
            {
              strong: "გამორთვა:",
              normal:
                "ქუქიების გამორთვა ბრაუზერის პარამეტრებში (ზოგი ფუნქცია შეიძლება აღარ იმუშაოს).",
            },
          ],
        },
        section6: {
          title: "6. უსაფრთხოება",
          body: "ჩვენ ვიყენებთ ინდუსტრიული სტანდარტის საგარანტიო ზომებს მონაცემების დასაცავად. სრული უსაფრთხოების მეთოდი არ არსებობს, მაგრამ ჩვენ მუდმივად ვატარებთ ზომებს.",
        },
        section7: {
          title: "7. დაგვიკავშირდით",
          body: "კონფიდენციალურობის პოლიტიკასთან ან მონაცემებთან დაკავშირებული კითხვები შეგიძლიათ გამოგზავნოთ ჩვენს მხარდაჭერის არხებზე.",
        },
      },
    },
    aboutScreen: {
      badge: "Joker Clash-ის შესახებ",
      heroTitle:
        "შექმნილია მოთამაშეთათვის, რომლებიც სტრატეგიას, სიჩქარეს და კარტის ჭიდს უყვართ.",
      heroBody:
        "Joker არის ონლაინ მრავალმოთამაშიანი კარტის გამოცდილება, სადაც თითოეული ხელი მნიშვნელოვანია. ჩვენ ვაერთებთ კლასიკურ მაგიდის ენერგიას და თანამედროვე რეალურ დროში თამაშს.",
      whoWeAreTitle: "ვინ ვართ ჩვენ",
      whoWeAreBody:
        "ჩვენ პატარა ჯგუფ ვართ, რომელიც ფოკუსირებულია აცილებული და კონკურენტუნარიანი კარტის პლატფორმის მიწოდებაზე. ჩვენი მიზანი მარტივია: თითოეული მატჩი იყოს სამართლიანი, მიმზიდველი და ხელახლა სათამაშოდ საინტერესო.",
      featuresTitle: "რა ხდის Joker-ს განსხვავებულს",
      valuesTitle: "ჩვენი ფასეულობები",
      features: {
        realtime: "რეალურ დროში მრავალმოთამაშიანი კარტის match-ები",
        classic:
          "კლასიკური tricks-taking მექანიკა Joker-ის დამატებითი ელემენტებით",
        scoreboards: "ცოცხალი ქულების ფორუმი და რაუნდის ისტორია",
        responsive: "რეაგირებადი გამოცდილება დესკტოპზე და მობილურზე",
        ui: "ხმა, ანიმაციები და In-game UI კონტროლები",
      },
      values: {
        fairPlay: "სამართლიანი თამაში პირველ ადგილზე",
        fairPlayText:
          "თითოეული რაუნდი შექმნილია მკაფიო წესებით, დაბალანსებული თამაშით და გამჭვირვალე ქულებით.",
        smooth: "სწრაფი და გლუვი მატჩები",
        smoothText:
          "ოთახის შექმნიდან ბოლო ქულამდე, ჩვენ ყურადღებას ვაქცევთ სწრაფ და problem-free გამოცდილებას.",
        community: "საზოგადოებაზე ორიენტირებული",
        communityText:
          "Joker მოთამაშეებზეა დაფუძნებული. გამოხმაურება პირდაპირ აზროვნებს ფუნქციებს, ბალანსს და quality-of-life განახლებებს.",
      },
    },
    community: {
      confirmed: "ამ მოწყობილობაზე გამოწერა დადასტურდა.",
      verifyTitle: "გამოწერის დადასტურება",
      verifyDescription: "დაადასტურეთ ელფოსტა არჩეული შეტყობინებების მისაღებად.",
      verifyButton: "გამოწერის დადასტურება",
      verifySuccess: "თქვენი გამოწერა დადასტურდა.",
      unsubscribeTitle: "გამოწერის გაუქმება",
      unsubscribeDescription: "გსურთ JokerClash-ის შეტყობინებების მიღების შეწყვეტა?",
      unsubscribeButton: "გამოწერის გაუქმება",
      unsubscribeSuccess: "გამოწერა გაუქმდა.",
      invalidToken: "ბმული არასწორია, ვადაგასულია ან უკვე გამოყენებულია.",
      retry: "თავიდან ცდა",
      backHome: "JokerClash-ზე დაბრუნება",

      bannerTitle: "ერთად შევავსოთ სათამაშო მაგიდა!",
      bannerDescription:
        "ჩვენი საზოგადოება იზრდება. მიიღე შეტყობინება, როცა თამაშის დრო დადგება.",
      bannerShort: "მიიღე შეტყობინება, როცა თამაშის დრო დადგება.",
      notify: "შემატყობინე",
      dismiss: "ბანერის დამალვა",
      close: "დახურვა",
      modalTitle: "დარჩი თამაშში",
      formDescription: "აირჩიე, რის შესახებ გსურს შეტყობინებების მიღება.",
      email: "ელფოსტის მისამართი",
      preferencesTitle: "შემატყობინე შემდეგის შესახებ:",
      playerAvailability: "რეალური მოთამაშეების ხელმისაწვდომობა",
      communityEvents: "ერთობლივი თამაშის საღამოები",
      platformUpdates: "პლატფორმის სიახლეები",
      consent: "ვეთანხმები არჩეული შეტყობინებების ელფოსტით მიღებას.",
      unsubscribeHint: "გამოწერის გაუქმება ნებისმიერ დროს შეგიძლია.",
      successTitle: "მოთხოვნა მიღებულია",
      successDescription:
        "თუ დადასტურება საჭიროა, მიიღებ წერილს ელფოსტაზე. თუ გამოწერა უკვე დადასტურებული გაქვს, დამატებითი მოქმედება საჭირო არ არის.",
      done: "დასრულება",
      invalidEmail: "გთხოვ, შეიყვანე სწორი ელფოსტის მისამართი.",
      consentRequired: "გთხოვ, დაადასტურე შეტყობინებების მიღებაზე თანხმობა.",
      invalidPreferences: "აირჩიე მინიმუმ ერთი ტიპის შეტყობინება.",
      rateLimited: "ძალიან ბევრი მოთხოვნაა. გთხოვ, მოგვიანებით სცადო.",
      unavailable: "დაფიქსირდა შეცდომა. გთხოვ, მოგვიანებით სცადო.",
      emptyTitle: "ღია ოთახები არ არის",
      emptyDescription:
        "ჩვენი საზოგადოება იზრდება. შექმენი ოთახი ან მიიღე შეტყობინება, როცა თამაშის დრო დადგება.",
      requested:
        "გამოწერის მოთხოვნა მიღებულია. თუ დადასტურება საჭიროა, შეამოწმე ელფოსტა.",
      anotherEmail: "სხვა ელფოსტის გამოყენება",
    },
  },
  ru: {
    getMore: {
      title: "Получить больше JCoins",
      subtitle: "Заберите свои ежедневные бесплатные JCoins ниже.",
      warning: "Недостаточно JCoins",
      rewardLabel: "Ежедневная бесплатная заявка",
      rewardAmount: "Получить {amount}",
      readyNow: "Доступно для получения сейчас",
      nextClaim: "Следующая заявка через {time}",
      claimNow: "Забрать сейчас",
      availableNow: "Доступно сейчас",
      onlyBelow100: "Доступно, только если на балансе меньше 100 JCoins.",
    },
    language: {
      label: "Язык",
      en: "Английский",
      ka: "Грузинский",
      ru: "Русский",
    },
    invite: {
      invalidToken: "Неверная ссылка-приглашение",
      notFound: "Приглашение не найдено или срок его действия истёк",
      roomFull: "Комната заполнена",
      gameStarted: "Игра уже идёт",
    },
    navigation: {
      lobby: "Лобби",
      account: "Аккаунт",
      rules: "Правила",
      feedback: "Обратная связь",
      terms: "Условия",
      about: "О нас",
      privacy: "Конфиденциальность",
      more: "Еще",
      signIn: "Войти",
      signOut: "Выйти",
      guest: "Гость",
      createRoom: "Создать комнату",
    },
    bot: {
      title: "Симуляция ботов",
      p1: "Поскольку платформа еще развивается, создаются комнаты с ботами, чтобы лобби оставалось активным, пока в сети мало реальных игроков.",
      p2: "Вы можете присоединиться к комнатам с ботами и играть сразу, или создать свою комнату — боты заполнят пустые места, если реальные пользователи не присоединятся вовремя.",
      p3: "Приватные комнаты свободны от ботов: симуляции не будут присоединяться, так что вы можете поделиться ссылкой или паролем с друзьями.",
      p4: "Активность ботов автоматически замедляется по мере увеличения числа реальных пользователей онлайн. Вы также можете отключить ее в любое время ниже.",
      active: "Симуляция активна",
      off: "Симуляция выключена",
      activeSub: "Комнаты с ботами отображаются в лобби",
      offSub: "Комнаты с ботами скрыты",
    },
    auth: {
      tagline: "Классическая карточная игра теперь на вашем устройстве.",
      signIn: "Войти",
      signUp: "Регистрация",
      guest: "Гость",
      close: "Закрыть",
      welcome: "С возвращением",
      createAccount: "Создать аккаунт",
      playGuest: "Играть без аккаунта",
      guestDescription:
        "Войдите мгновенно как гость. Вы можете просматривать и присоединяться к публичным комнатам, но комнаты со ставками и создание комнат требуют полного аккаунта.",
      username: "Имя пользователя",
      email: "Электронная почта",
      password: "Пароль",
      confirmPassword: "Подтвердите пароль",
      male: "Мужчина",
      female: "Женщина",
      createAccountButton: "Создать аккаунт",
      continueGuest: "Продолжить как гость",
      googleSignIn: "Войти через Google",
      fillFields: "Пожалуйста, заполните все поля.",
      passwordsDoNotMatch: "Пароли не совпадают.",
      signInFailed: "Не удалось войти. Попробуйте снова.",
      signUpFailed: "Не удалось зарегистрироваться. Попробуйте снова.",
      guestFailed: "Не удалось продолжить как гость. Попробуйте снова.",
      forgotPassword: "Забыли пароль?",
      forgotUsername: "Забыли имя пользователя?",
      recoveryEmailRequired: "Пожалуйста, введите вашу электронную почту.",
      recoveryPasswordHint:
        "Введите электронную почту аккаунта, чтобы получить инструкции по сбросу пароля.",
      recoveryUsernameHint:
        "Введите электронную почту аккаунта, чтобы получить имя пользователя.",
      recoverySendEmail: "Отправить письмо",
      recoveryCancel: "Отмена",
      recoveryPasswordSent:
        "Письмо для восстановления пароля отправлено. Проверьте входящие и спам.",
      recoveryUsernameSent:
        "Письмо для восстановления имени пользователя отправлено. Проверьте входящие и спам.",
      recoverySendFailed: "Не удалось отправить письмо для восстановления.",
      verifyEmailFirstSent:
        "Сначала подтвердите электронную почту. Мы отправили вам письмо для подтверждения.",
      verifyEmailFirstUnconfirmed:
        "Сначала подтвердите электронную почту. Аккаунт создан, но доставка письма подтверждения пока не подтверждена. Попробуйте снова войти позже, чтобы отправить письмо повторно.",
      verifyEmailBeforeSignIn:
        "Пожалуйста, подтвердите электронную почту перед входом.",
      resendVerificationEmail: "Отправить письмо подтверждения повторно",
      verifyEmailResent:
        "Письмо подтверждения отправлено. Проверьте входящие и спам.",
      verifyEmailResendFailed:
        "Сейчас не удалось повторно отправить письмо подтверждения. Попробуйте немного позже.",
      googleEmailAlreadyRegistered:
        "Этот адрес электронной почты уже связан с аккаунтом на пароле. Пожалуйста, войдите с помощью имени пользователя и пароля.",
    },
    rooms: {
      busy: "КОМНАТА ЗАНЯТА",
      bet: "Ставка:",
      chat: "Чат:",
      penalty: "Штраф:",
      on: "Вкл.",
      off: "Выкл.",
      full: "Полна",
      join: "Войти",
      leave: "Выйти",
      continuePlaying: "Продолжить игру",
      players: "игроков",
      leaveRoom: "Покинуть комнату?",
      gameInProgress: "Игра продолжается. Вы уверены?",
      cannotReturn: "После выхода вы не сможете вернуться в эту комнату.",
      cancel: "Отмена",
      guestsCannotBet: "Гости не могут входить в комнаты со ставками",
      connectionFailed: "Не удалось подключиться к серверу.",
      classic: "Классика",
      nines: "Девятки",
      searchRooms: "Поиск комнат...",
    },
    gameTable: {
      distribution: "Распределение карт:",
      stuffing: "Начинка:",
      tearing: "Разрыв:",
    },
    createRoom: {
      title: "Создать комнату",
      gameType: "Тип игры",
      roomStatus: "Статус комнаты",
      public: "Публичная",
      private: "Приватная",
      roomName: "Название комнаты",
      optional: "(необязательно)",
      password: "Пароль",
      passwordPlaceholder: "Установите пароль...",
      bet: "Ставка",
      betPlaceholder: "Введите сумму ставки...",
      minBet: "Мин.: 50",
      penaltyPoints: "Штрафные очки (Хишт)",
      cardDeck: "Колодa карт",
      enableChat: "Включить чат в игре",
      chatPrivate: "Доступно для приватных комнат",
      chatOnline: "Доступно ({count} онлайн)",
      createButton: "Создать комнату",
      placeholder: "Комната {number}",
      previewHint: "Проведите или нажмите для навигации",
      defaultDeck: "По умолчанию",
      errors: {
        guest: "Гости не могут создавать комнаты",
        alreadyInRoom: "Вы уже находитесь в комнате",
        passwordRequired: "Для приватных комнат нужен пароль",
        minimumBet: "Минимальная ставка — 50 JCoins",
        notEnoughCoins: "Недостаточно JCoins",
        needCoins: "Для создания комнаты нужно как минимум 100 JCoins",
        notConnected: "Нет подключения к серверу",
      },
    },
    gameChat: {
      title: "Чат",
      noMessages: "Пока нет сообщений. Начните разговор!",
      placeholder: "Введите сообщение...",
      send: "Отправить",
    },
    pages: {
      account: "Аккаунт",
      feedback: "Обратная связь",
      terms: "Условия",
      about: "О нас",
      privacy: "Конфиденциальность",
      rules: "Правила",
    },
    accountScreen: {
      loading: "Загрузка аккаунта...",
      error: "Ошибка",
      retry: "Повторить",
      signOut: "Выйти",
      header: {
        verified: "✓ Подтвержден",
        notVerified: "⚠ Не подтвержден",
        edit: "✏ Изменить",
        joined: "Присоединился",
        google: "Google",
        user: "Пользователь",
        levels: {
          novice: "Новичок",
          amateur: "Любитель",
          competent: "Компетентный",
          promising: "Перспективный",
          professional: "Профессионал",
          diabolical: "Дьявольский",
          legend: "Легенда",
          joker: "Joker",
        },
        justNow: "Только что",
        minutesAgo: "{count} мин назад",
        hoursAgo: "{count} ч назад",
        daysAgo: "{count} д назад",
        monthsAgo: "{count} мес назад",
        yearsAgo: "{count} г назад",
      },
      profile: {
        title: "Информация профиля",
        defaultBio: "Обновите информацию профиля ниже",
        firstName: "Имя",
        firstNamePlaceholder: "Введите имя",
        lastName: "Фамилия",
        lastNamePlaceholder: "Введите фамилию",
        gender: "Пол",
        select: "Выбрать",
        male: "Мужчина",
        female: "Женщина",
        password: "Пароль",
        passwordPlaceholder: "Введите новый пароль (необязательно)",
        bio: "Биография",
        bioPlaceholder: "Расскажите о себе",
        accountType: "Тип аккаунта",
        googleAccount: "Google аккаунт",
        localAccount: "Локальный аккаунт",
        save: "Сохранить изменения",
        saving: "Сохранение...",
        discard: "Отменить",
        successTitle: "Успешно",
        successMessage: "Профиль обновлён",
        errorTitle: "Ошибка",
        errorMessage: "Не удалось обновить профиль",
        passwordError: "Пароль должен быть не менее 6 символов",
      },
      stats: {
        title: "Статистика",
        loading: "Загрузка статистики...",
        error: "Не удалось загрузить статистику",
        gamesPlayed: "Сыграно игр",
        firstPlace: "1-е место",
        secondPlace: "2-е место",
        thirdPlace: "3-е место",
        fourthPlace: "4-е место",
        gamesLeft: "Осталось игр",
        rating: "Рейтинг",
        topScore: "Лучший счёт",
        level: "Уровень",
        progression: "Прогресс",
      },
      activities: {
        title: "Недавняя активность",
        loading: "Загрузка...",
        error: "Не удалось загрузить активность",
        empty: "Нет недавней активности",
      },
      changeUsernameModal: {
        title: "Изменить имя пользователя",
        description:
          "Выберите новое имя пользователя. Оно будет видно всем игрокам.",
        placeholder: "Введите новое имя пользователя",
        confirm: "Подтвердить",
        saving: "Сохранение...",
        cancel: "Отмена",
        successTitle: "Успешно",
        successMessage: "Имя пользователя успешно изменено",
      },
      deleteAccount: {
        title: "Удалить аккаунт",
        description:
          "После удаления аккаунта вернуть его будет невозможно. Пожалуйста, убедитесь.",
        button: "Удалить мой аккаунт",
      },
      deleteModal: {
        title: "Удалить аккаунт",
        description:
          "Это действие постоянно и необратимо. Все ваши данные будут удалены навсегда.",
        reasonTitle: "Почему вы уходите?",
        reasons: {
          privacy: "У меня есть опасения по поводу конфиденциальности",
          emails: "Мне приходит слишком много писем",
          newAccount: "Я хочу создать новый аккаунт",
          notUseful: "Сервис мне больше не полезен",
          bugs: "Платформа слишком багованная",
          time: "Я трачу слишком много времени на платформе",
        },
        feedbackLabel: "Дополнительный отзыв (необязательно)",
        feedbackPlaceholder: "Расскажите подробнее...",
        cancel: "Отмена",
        delete: "Удалить аккаунт",
        deleting: "Удаление...",
        selectReason: "Пожалуйста, выберите причину",
        successTitle: "Успешно",
        successMessage: "Аккаунт удалён",
      },
    },
    feedbackScreen: {
      title: "Обратная связь",
      description:
        "Помогите улучшить JokerClash. Все отзывы рассматриваются нашей командой.",
      categoryLabel: "Категория",
      messageLabel: "Сообщение",
      placeholder: "Опишите ваш отзыв...",
      success: "Спасибо! Ваш отзыв отправлен.",
      error: "Что-то пошло не так. Попробуйте ещё раз.",
      submit: "Отправить отзыв",
      categories: {
        bugReport: "Сообщение об ошибке",
        suggestion: "Предложение",
        complaint: "Жалоба",
        other: "Другое",
      },
    },
    rulesScreen: {
      title: "Joker — официальные правила",
      subtitle: "Краткое руководство для Classic Joker и Nines Joker.",
      section1: "1) Режимы игры",
      section2: "2) Поток рук",
      section3: "3) Правила Joker",
      section4: "4) Счёт (за раздачу)",
      section5: "5) Монеты в конце игры",
      table: {
        round: "Раунд",
        hands: "Руки",
        cards: "Карт / рука",
      },
      classic: "Classic Joker",
      nines: "Nines Joker",
      classicRounds: {
        "0": { round: "Раунд 1", hands: "8 рук", cards: "1 → 8 карт" },
        "1": {
          round: "Раунд 2",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
        "2": { round: "Раунд 3", hands: "8 рук", cards: "8 → 1 карта" },
        "3": {
          round: "Раунд 4",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
      },
      ninesRounds: {
        "0": {
          round: "Раунд 1",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
        "1": {
          round: "Раунд 2",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
        "2": {
          round: "Раунд 3",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
        "3": {
          round: "Раунд 4",
          hands: "4 руки",
          cards: "9 карт в каждой руке",
        },
      },
      steps: [
        "Карты раздаются.",
        "Игроки делают ставки (ожидаемые взятки).",
        "Козырь определяется (если применимо).",
        "Игроки по очереди разыгрывают взятки.",
        "Подсчитываются очки за раздачу.",
        "Счёт раунда = сумма очков за раздачи.",
      ],
      jokerRules: [
        "В колоде 2 Джокера.",
        "Джокер — самая сильная/специальная контрольная карта.",
        "Если сыгран первым в взятке, игрок может запросить масть (Need = взять самую высокую, Don't need = проиграть).",
        "Если сыгран позже в взятке, Джокер может принудительно выиграть или избежать перебора.",
        "Позже сыгранный Джокер может перебить ранее сыгранного.",
        "Если игрок просит выиграть и у кого-то нет запрошенной масти, козырь может перебить запрос.",
        "Если игрок просит проиграть и запрос не может быть выполнен, игрок всё равно может забрать взятку.",
      ],
      scoring: [
        {
          title: "Case A — Точная ставка",
          body: "0/0 = 50, 1/1 = 100 ... 8/8 = 450",
          formula: "50 + (bid × 50)",
        },
        {
          title: "Case B — Номер руки = ставка = выигрыш",
          body: "Рука 1: 100, Рука 2: 200 ... Рука 9: 900",
          formula: "рука × 100",
        },
        {
          title: "Case C — Spoiled (ставка ≠ выигрыш, выигрыш > 0)",
          body: "0/1 = 10, 2/5 = 50",
          formula: "win × 10",
        },
        {
          title: "Case D — ставка > 0 и выигрыш = 0",
          body: "Штраф: -200 / -500 / -900 (по решению создателя комнаты)",
          formula: null,
        },
      ],
      coins: {
        normalTitle: "Обычная комната (без ставки)",
        betTitle: "Комната со ставкой",
        normalItems: ["1st: +200", "2nd: +100", "3rd: -50", "4th: -100"],
        normalNote:
          "Если бот занимает 1-е или 2-е место, за это место даётся штраф -100.",
        betItems: [
          "Чтобы войти, у вас должна быть хотя бы ставка.",
          "1-е место: bet × 4",
          "Остальные игроки: -bet",
        ],
      },
    },
    termsScreen: {
      title: "Условия предоставления услуг",
      effectiveDateLabel: "Дата вступления в силу:",
      effectiveDate: "10 марта 2026 года",
      sections: {
        section1: {
          title: "Принятие условий",
          body: "Получая доступ к Joker Clash или используя его, пользователи соглашаются с настоящими Условиями обслуживания и применимыми законами и правилами.",
        },
        section2: {
          title: "Право на участие",
          body: "Пользователи должны быть не моложе 13 лет либо возраста, требуемого местным законодательством. Для лиц младше требуемого возраста требуется согласие родителей или опекуна.",
        },
        section3: {
          title: "Аккаунты и безопасность",
          body: "Пользователи несут ответственность за активность аккаунта и сохранность данных для входа. Неавторизованное использование необходимо сообщать немедленно.",
        },
        section4: {
          title: "Приемлемое использование",
          body: "Пользователи не должны:",
          bullets: [
            "Мошенничать, использовать баги или манипулировать геймплеем.",
            "Оскорблять, угрожать, преследовать или выдавать себя за других.",
            "Пытаться получить несанкционированный доступ к системам или аккаунтам.",
            "Загружать вредоносный код или мешать стабильности сервиса.",
          ],
        },
        section5: {
          title: "Пользовательский контент",
          body: "Пользователи несут ответственность за контент, который они публикуют (например, чат, текст профиля, жалобы). Контент, нарушающий закон или настоящие Условия, может быть удалён.",
        },
        section6: {
          title: "Виртуальные предметы и внутриигровая валюта",
          body: "Виртуальные предметы/валюта (если они есть) лицензируются, а не продаются, и не имеют реальной денежной ценности, если это явно не указано.",
        },
        section7: {
          title: "Интеллектуальная собственность",
          body: "Все товарные знаки, логотипы, графика, код и игровое содержимое принадлежат JOKERCLASH или лицензиарам и защищены применимыми законами.",
        },
        section8: {
          title: "Приостановка и прекращение",
          body: "Доступ может быть приостановлен или прекращён за нарушение Условий, злоупотребления, мошенничество или действия, наносящие вред целостности сервиса.",
        },
        section9: {
          title: "Отказ от гарантий",
          body: "Сервис предоставляется 'как есть' и 'как доступен' без каких-либо гарантий в максимально допустимой законом степени.",
        },
        section10: {
          title: "Ограничение ответственности",
          body: "В максимально допустимой законом степени Joker Clash не несёт ответственности за косвенный, случайный, специальные, последующие или штрафные убытки.",
        },
        section11: {
          title: "Применимое право",
          body: "Настоящие Условия регулируются законодательством Грузии, без учёта норм коллизии права.",
        },
        section12: {
          title: "Изменения условий",
          body: "Условия могут время от времени обновляться. Продолжение использования сервиса после обновления означает принятие пересмотренных Условий.",
        },
        section13: {
          title: "Контакты",
          body: "Вопросы об этих Условиях можно направлять через наши каналы поддержки.",
        },
      },
    },
    privacyScreen: {
      title: "Политика конфиденциальности",
      lastUpdatedLabel: "Последнее обновление:",
      lastUpdated: "5 марта 2026 года",
      intro:
        "Добро пожаловать в Joker Clash. Мы ценим вашу конфиденциальность так же, как скрытый туз в рукаве. Эта политика объясняет, как собирается, используется и защищается ваша информация при использовании нашего сервиса.",
      sections: {
        section1: {
          title: "1. Информация, которую мы собираем",
          intro: "Чтобы лидерборд работал и карты раздавались, мы собираем:",
          items: [
            {
              strong: "Данные аккаунта:",
              normal: "имя пользователя, адрес электронной почты и пароль.",
            },
            {
              strong: "Игровые данные:",
              normal:
                "победы, поражения, внутриигровая валюта и настройки колоды.",
            },
            {
              strong: "Технические данные:",
              normal: "IP-адрес, тип браузера и информация об устройстве.",
            },
            {
              strong: "Файлы cookie:",
              normal: "сессии входа и данные настроек.",
            },
          ],
        },
        section2: {
          title: "2. Как мы используем информацию",
          intro:
            "Мы не продаём персональные данные. Информация используется для:",
          items: [
            "Поддержания аккаунтов и игрового прогресса.",
            "Улучшения баланса игры и исправления багов.",
            "Отправки важных обновлений (новые функции, уведомления о техобслуживании).",
            "Предотвращения мошенничества и сохранения честной игры.",
          ],
        },
        section3: {
          title: "3. Сторонние сервисы",
          items: [
            {
              strong: "Аналитика:",
              normal:
                "чтобы понимать использование и улучшать производительность.",
            },
            {
              strong: "Реклама:",
              normal:
                "партнёры могут использовать cookies для релевантного контента (если реклама показывается).",
            },
            {
              strong: "Платежи:",
              normal:
                "безопасные процессоры. Полные данные карты у нас не хранятся.",
            },
          ],
        },
        section4: {
          title: "4. Конфиденциальность детей",
          body: "Наш сервис предназначен для игроков старше 13 лет. Мы не сознательно собираем персональные данные детей младше этого возраста. Если такие данные обнаруживаются, они быстро удаляются.",
        },
        section5: {
          title: "5. Ваши права и выбор",
          items: [
            {
              strong: "Просмотр или обновление:",
              normal: "редактировать информацию профиля в настройках аккаунта.",
            },
            {
              strong: "Удаление:",
              normal: "запросить удаление аккаунта/данных через поддержку.",
            },
            {
              strong: "Отказ:",
              normal:
                "отключить cookies в настройках браузера (некоторые функции могут работать некорректно).",
            },
          ],
        },
        section6: {
          title: "6. Безопасность",
          body: "Мы используем стандартные меры защиты данных. Полностью безопасного метода не существует, но разумные меры постоянно применяются.",
        },
        section7: {
          title: "7. Свяжитесь с нами",
          body: "Вопросы об этой политике или ваших данных можно направлять через наши каналы поддержки.",
        },
      },
    },
    aboutScreen: {
      badge: "О Joker Clash",
      heroTitle:
        "Для игроков, которые любят стратегию, скорость и мастерство карточной игры.",
      heroBody:
        "Joker — это онлайн-опыт в многопользовательской карточной игре, где каждая рука имеет значение. Мы сочетаем энергетику классического карточного стола с современным геймплеем в реальном времени.",
      whoWeAreTitle: "Кто мы",
      whoWeAreBody:
        "Мы небольшая команда, сосредоточенная на создании качественной и конкурентной карточной платформы. Наша цель проста: сделать каждую партию честной, увлекательной и интересной для повторной игры.",
      featuresTitle: "Чем Joker отличается",
      valuesTitle: "Наши ценности",
      features: {
        realtime: "Многопользовательские карточные матчи в реальном времени",
        classic: "Классическая механика взяток с элементами Joker",
        scoreboards: "Живые таблицы результатов и история раундов",
        responsive: "Адаптивный опыт для десктопа и мобильных устройств",
        ui: "Звуки, анимации и элементы интерфейса в игре",
      },
      values: {
        fairPlay: "Честная игра прежде всего",
        fairPlayText:
          "Каждый раунд строится на понятных правилах, сбалансированном геймплее и прозрачном подсчёте очков.",
        smooth: "Быстрые и плавные матчи",
        smoothText:
          "От создания комнаты до финального счёта мы делаем упор на быстрый и беспроблемный геймплей.",
        community: "Ориентированность на сообщество",
        communityText:
          "Joker строится вокруг игроков. Обратная связь напрямую влияет на функции, баланс и улучшения качества жизни.",
      },
    },
    community: {
      confirmed: "На этом устройстве была подтверждена подписка.",
      verifyTitle: "Подтверждение подписки",
      verifyDescription: "Подтвердите email, чтобы получать выбранные уведомления.",
      verifyButton: "Подтвердить подписку",
      verifySuccess: "Ваша подписка подтверждена.",
      unsubscribeTitle: "Отписка",
      unsubscribeDescription: "Прекратить получение писем JokerClash?",
      unsubscribeButton: "Отписаться",
      unsubscribeSuccess: "Вы успешно отписались.",
      invalidToken: "Ссылка недействительна, просрочена или уже использована.",
      retry: "Повторить",
      backHome: "Вернуться в JokerClash",

      bannerTitle: "Помогите нам заполнить игровой стол!",
      bannerDescription:
        "Наше сообщество растёт. Получайте уведомления, когда придёт время играть.",
      bannerShort: "Получайте уведомления, когда придёт время играть.",
      notify: "Уведомить меня",
      dismiss: "Скрыть баннер",
      close: "Закрыть",
      modalTitle: "Оставайтесь в игре",
      formDescription: "Выберите, о чём вы хотите получать уведомления.",
      email: "Электронная почта",
      preferencesTitle: "Уведомлять меня о:",
      playerAvailability: "Доступности реальных игроков",
      communityEvents: "Совместных игровых вечерах",
      platformUpdates: "Обновлениях платформы",
      consent:
        "Я согласен получать выбранные уведомления по электронной почте.",
      unsubscribeHint: "Вы можете отписаться в любое время.",
      successTitle: "Запрос получен",
      successDescription:
        "Если требуется подтверждение, вы получите письмо. Если подписка уже подтверждена, дополнительных действий не требуется.",
      done: "Готово",
      invalidEmail: "Введите действительный адрес электронной почты.",
      consentRequired: "Подтвердите согласие на получение уведомлений.",
      invalidPreferences: "Выберите хотя бы один тип уведомлений.",
      rateLimited: "Слишком много запросов. Попробуйте позже.",
      unavailable: "Произошла ошибка. Попробуйте позже.",
      emptyTitle: "Нет открытых комнат",
      emptyDescription:
        "Наше сообщество растёт. Создайте комнату или получайте уведомления, когда придёт время играть.",
      requested:
        "Запрос на подписку получен. Проверьте почту, если требуется подтверждение.",
      anotherEmail: "Использовать другой адрес",
    },
  },
} as const;

type Messages = (typeof messages)[Locale];

export type Translator = (
  section: keyof Messages,
  key: string,
  params?: Record<string, string | number>,
) => string;

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translator;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    SecureStore.getItemAsync(LANGUAGE_KEY)
      .then((value) => {
        if (value === "en" || value === "ka" || value === "ru") {
          setLocaleState(value);
        }
      })
      .catch(() => {});
  }, []);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    void SecureStore.setItemAsync(LANGUAGE_KEY, nextLocale);
  };

  const t = (
    section: keyof Messages,
    key: string,
    params?: Record<string, string | number>,
  ) => {
    const sectionValue = messages[locale][section] as Record<string, unknown>;
    const value = key.split(".").reduce<unknown>((acc, part) => {
      if (acc && typeof acc === "object" && part in acc) {
        return (acc as Record<string, unknown>)[part];
      }
      return undefined;
    }, sectionValue);

    if (typeof value !== "string") {
      return key;
    }

    return value.replace(/\{(\w+)\}/g, (_, placeholder) => {
      const replacement = params?.[placeholder];
      return replacement === undefined
        ? `{${placeholder}}`
        : String(replacement);
    });
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
