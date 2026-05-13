# RenovationOS Frontend

Next.js frontend for the RenovationOS application.

## Structure

```
src/
├── app/              # Next.js App Router pages
│   ├── login/        # Login page
│   ├── projects/     # Project pages
│   ├── tasks/        # Task pages
│   ├── photos/       # Photo pages
│   ├── issues/       # Issue pages
│   └── checklists/   # Checklist pages
├── components/       # React components
│   ├── AppLayout.tsx # Main layout
│   └── ClientLayout.tsx
├── lib/              # Utilities
│   ├── api.ts        # API client
│   ├── store.ts      # Zustand store
│   └── constants.ts  # Constants
└── app/
    ├── globals.css   # Global styles
    └── layout.tsx    # Root layout
```

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Features

- Mobile-first responsive design
- Dark mode support
- PWA ready
- Offline-capable
- Touch-optimized UI
