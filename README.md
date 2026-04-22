# OutfitAI

Your AI-powered personal stylist. Build perfect outfits from your own wardrobe using Google Gemini AI.

## Features

- 📷 **Clothing Scanner** — Take a photo or upload from gallery. AI identifies type, colors, pattern, season and style.
- 👗 **Digital Wardrobe** — Visual grid of all your clothing, auto-categorized (Tops, Bottoms, Shoes, etc).
- ✨ **AI Outfit Builder** — Select any item (or tap "Surprise Me") to get 3-5 complete outfit suggestions.
- 📅 **History & Favorites** — Save favorite outfits, log what you wore with a calendar view.
- 👤 **Style Profile** — AI-generated analysis of your personal style, wardrobe gaps, and shopping suggestions.

## Tech Stack

- **React Native** (Expo SDK 54)
- **Expo Router** (file-based navigation)
- **TypeScript**
- **Zustand** (state management)
- **expo-sqlite** (local database)
- **expo-file-system** (image storage)
- **Google Gemini 2.0 Flash** (AI vision + text)

## Setup

### 1. Install dependencies

```bash
cd OutfitAI
npm install
```

### 2. Get a Gemini API key

Visit [aistudio.google.com](https://aistudio.google.com) to get a free API key.

### 3. Configure environment

Copy the example env file and add your key:

```bash
cp .env.example .env
```

Edit `.env` and set your Gemini API key:

```
EXPO_PUBLIC_GEMINI_API_KEY=your_key_here
```

### 4. Run the app

```bash
# Start Expo dev server
npx expo start

# Or run directly on a platform
npm run android
npm run ios
npm run web
```

## Project Structure

```
OutfitAI/
├── app/                    # Expo Router screens
│   ├── (tabs)/             # Main tab screens
│   │   ├── index.tsx       # Scanner
│   │   ├── wardrobe.tsx    # Digital Wardrobe
│   │   ├── builder.tsx     # AI Outfit Builder
│   │   ├── history.tsx     # History & Favorites
│   │   └── profile.tsx     # Style Profile
│   ├── item-detail.tsx     # Item detail modal
│   ├── outfit-preview.tsx  # Outfit preview modal
│   ├── onboarding.tsx      # First-launch onboarding
│   └── _layout.tsx         # Root layout
├── services/
│   ├── database.ts         # SQLite database layer
│   ├── gemini.ts           # Gemini AI integration
│   └── imageUtils.ts       # Image file management
├── stores/
│   ├── wardrobeStore.ts    # Wardrobe Zustand store
│   ├── outfitStore.ts      # Outfit Zustand store
│   └── appStore.ts         # App settings store
├── constants/
│   └── Colors.ts           # Design system tokens
└── hooks/
    └── useTheme.ts         # Theme hook
```

## Design

- **Aesthetic**: Clean, editorial, fashion-forward (Vogue meets Pinterest)
- **Typography**: Playfair Display (headers) + Inter (body)
- **Palette**: Cream background, deep charcoal text, dusty rose accent

## Privacy

All clothing photos stay on-device. Images are only sent to Google Gemini API for analysis and are not stored externally.

## License

This project is for educational purposes.
