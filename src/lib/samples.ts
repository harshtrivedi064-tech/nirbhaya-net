export interface SampleDigitalScenario {
  id: string;
  label: string;
  platform: string;
  message: string;
  tag: string;
}

export const DIGITAL_SAMPLE_SCENARIOS: SampleDigitalScenario[] = [
  {
    id: "stalking-commute",
    label: "Coercive Stalking DM",
    platform: "Instagram DM",
    tag: "Kanpur Commute + Stalking",
    message:
      "I saw you leave Kakadeo Coaching Lane at 8:45 pm again in that maroon coat. Stop ignoring my DMs or I will wait right outside Rawatpur Crossing tomorrow night. Better reply before your cab arrives.",
  },
  {
    id: "impersonation-deepfake",
    label: "Impersonation / Deepfake Threat",
    platform: "Telegram",
    tag: "Impersonation + Blackmail",
    message:
      "We already made a backup account @ananya.sharma_private using your photos and morphed deepfake clips. Send ₹15,000 or reply within 1 hour, otherwise we send this link to your office HR and family group.",
  },
  {
    id: "hinglish-coercion",
    label: "Hinglish Threat & Doxxing",
    platform: "WhatsApp",
    tag: "Hinglish + Lucknow Cue",
    message:
      "Agar block kiya toh teri photos viral kar dunga aur ghar ke bahar Hazratganj Crossing pe milunga aaj raat. Flat number sabke group mein daal diya hai.",
  },
  {
    id: "safe-normal",
    label: "Safe Normal Message",
    platform: "Slack / Team Chat",
    tag: "Benign Baseline",
    message:
      "Hey Ananya! Quick reminder that our design review moved to 4:30 PM at Bandra West main lobby cafe. Let me know if you want to share a cab back toward Andheri West Metro afterwards.",
  },
];
