# 📡 FRITZ!Box Device Monitor

A lightweight Node.js application that connects to your FRITZ!Box, periodically polls connected devices and displays them on a local webpage.

The application provides an overview of devices currently connected to your network, with configurable filters to exclude unwanted devices.

## Requirements

- [Node.js](https://nodejs.org/) (LTS recommended)
- A FRITZ!Box router
- FRITZ!Box login credentials

## Installation

**1. Clone the repository**

```bash
git clone <repository-url>
cd <project-folder>
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure the environment**

Create a `.env` file in the project root:

```env
FRITZ_HOST=fritz.box
FRITZ_PORT=49000

FRITZ_USER=your_username
FRITZ_PASSWORD=your_password

POLL_INTERVAL=900000
```

**4. Configure excluded devices**

Create `exclude.json` in /data folder to define which devices and connection types should be ignored.

**5. Start the application**

```bash
npm run start
```

Open the webpage in your browser to view the polled devices.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `FRITZ_HOST` | FRITZ!Box hostname or IP address | `fritz.box` |
| `FRITZ_PORT` | FRITZ!Box API port | `49000` |
| `FRITZ_USER` | FRITZ!Box username | – |
| `FRITZ_PASSWORD` | FRITZ!Box password | – |

## Exclude List

The `exclude.json` file defines which devices should be excluded from the displayed device list.

```json
{
    "hostnames": [
        "PC",
        "ESP",
        "Alexa",
        "Fire",
        "Mac",
        "Air"
    ],
    "connectionTypes": [
        "Ethernet",
        "Unknown"
    ]
}
```

**`hostnames`**

Contains hostname filters. Devices whose hostnames match these entries are excluded.

**`connectionTypes`**

Contains connection types that should be ignored, such as `Ethernet` or `Unknown`.

Both lists can be customized to suit your network. An empty array means no filtering for that category.

---

**Note:** Keep your `.env` file private and never commit your FRITZ!Box credentials to GitHub.