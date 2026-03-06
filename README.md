# BeadCraft - NPM Deployable Version

Perler Bead Pattern Generator - Full-Stack Node.js Application

## Features

- ✅ Upload images and generate bead patterns
- ✅ 221 Artkal color palette
- ✅ Adjustable grid size and parameters
- ✅ Color statistics and export (PNG)
- ✅ Fully responsive UI (Vanilla JS)
- ✅ Multi-language support (Chinese/English)

## Tech Stack

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla JavaScript + HTML5 + CSS3
- **Image Processing**: Jimp + Sharp
- **Styling**: CSS3 Grid/Flexbox

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Server runs at `http://localhost:8000`

## Production

```bash
npm start
```

## Docker Deployment

```bash
docker build -t beadcraft .
docker run -p 8000:8000 beadcraft
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Main UI |
| GET | `/api/palette` | Palette data |
| POST | `/api/generate` | Generate pattern |
| POST | `/api/export/png` | Export PNG |
| POST | `/api/export/pdf` | Export PDF |
| GET | `/api/health` | Health check |

## Structure

```
beadcraft-npm/
├── server.js              # Express app entry
├── package.json           # Dependencies
├── public/                # Static assets
│   ├── css/              # Stylesheets
│   └── static/           # JS files
├── views/                # HTML templates
├── src/                  # Backend modules
│   ├── palette.js        # Color palette manager
│   └── imageProcessor.js # Image processing
├── data/                 # Color data (JSON)
└── logs/                 # Application logs
```

## License

MIT
